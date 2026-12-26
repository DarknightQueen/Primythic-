'use strict';
const categories = ['Hexerei','Primal','Bewusstsein','Numerologie','Altes Wissen'];
const keys = {dreams:'primythic-dreams',own:'primythic-own',fav:'primythic-fav',folders:'primythic-folders',plans:'primythic-plans'};
const blank = () => ({dreams:[],own:[],fav:[],folders:[],plans:[]});
const unique = arr => [...new Set(arr)];
const isText = x => typeof x === 'string';
const hasText = x => isText(x) && x.trim().length > 0;
const validDate = x => isText(x) && /^\d{4}-\d{2}-\d{2}$/.test(x) && x >= '0001-01-01' &&
  !isNaN(Date.parse(x)) && new Date(x).toISOString().slice(0,10) === x;
const pad = n => String(n).padStart(2,'0');
const dateKey = d => [String(d.getFullYear()).padStart(4,'0'),pad(d.getMonth()+1),pad(d.getDate())].join('-');
const dateAtNoon = s => new Date(s+'T12:00:00');
const dateLabel = (s,options) => dateAtNoon(s).toLocaleDateString('de-CH',options || {day:'numeric',month:'long',year:'numeric'});
const normalize = s => s.toLocaleLowerCase('de-CH').replace(/ä/g,'ae').replace(/ü/g,'ue').replace(/ö/g,'oe').replace(/ß/g,'ss');
function matches(item, query) {
  const content = normalize([item.title,item.body,item.cat,item.source].join(' '));
  return normalize(query.trim()).split(/\s+/).every(word => content.includes(word));
}
function ideasFor(day) {
  const key = day.slice(5);
  const ideas = [];
  const local = dateAtNoon(day);
  const next = new Date(local); next.setDate(next.getDate()+1);
  const chlausDay = s => ["12-31","01-13"].includes(s.slice(5));
  if ((chlausDay(day) && local.getDay()!==0) || (local.getDay()===6 && chlausDay(dateKey(next)))) ideas.push("seed20");
  if (key==="03-01") ideas.push("seed21");
  if (key==="05-01") ideas.push("seed22");
  if (key==="11-11") ideas.push("seed23");
  if (key >= '12-25' || key <= '01-05') ideas.push('seed0');
  if (key === '12-31') ideas.push('seed9');
  if (key === '01-01') ideas.push('seed18');
  return ideas;
}
function lifeNumber(raw) {
  const steps = [];
  let digits = raw.replace(/\D/g,'').split('').map(Number);
  do {
    const total = digits.reduce((a,b)=>a+b,0);
    steps.push(digits.join(' + ')+' = '+total);
    if (total < 10 || [11,22,33].includes(total)) return {number:total,steps};
    digits = String(total).split('').map(Number);
  } while (true);
}
function monthGrid(day) {
  const date = dateAtNoon(day);
  date.setDate(1);
  const offset = (date.getDay()+6)%7;
  const month = date.getMonth();
  const days = Array(offset).fill(null);
  while (date.getMonth()===month) {
    days.push(dateKey(date));
    date.setDate(date.getDate()+1);
  }
  return days;
}
function shiftedMonth(day,offset) {
  const d = dateAtNoon(day), n = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth()+offset+1,0);
  d.setDate(Math.min(n,d.getDate()));
  return dateKey(d);
}
function validate(data) {
  const invalid = () => {throw Error('Die Datei enthält keine gültige Primythic Sicherung.')};
  if (!data || ![1,2,3].includes(data.version)) invalid();
  const {own,fav,folders=[],plans=[],dreams=[]} = data;
  if (![own,fav,folders,plans,dreams].every(Array.isArray)) invalid();
  const entries = new Set(initial.map(x=>x.id));
  for (const x of own) {
    if (!x || !hasText(x.id) || entries.has(x.id) || !hasText(x.title) || !hasText(x.body) ||
        !categories.includes(x.cat) || !isText(x.source)) invalid();
    entries.add(x.id);
  }
  if (!fav.every(hasText)) invalid();
  const folderIds = new Set();
  for (const folder of folders) {
    if (!folder || !hasText(folder.id) || folderIds.has(folder.id) || !hasText(folder.name) ||
        !Array.isArray(folder.ids) || !folder.ids.every(hasText)) invalid();
    folderIds.add(folder.id);
  }
  for (const p of plans) {
    if (!p || !validDate(p.day) || !hasText(p.id)) invalid();
  }
  const seen=new Set();
  for(const d of dreams){
    if(!d||!hasText(d.id)||seen.has(d.id)||!validDate(d.day)||!hasText(d.body)||!isText(d.title)||!isText(d.tags)||typeof d.lucid!=='boolean')invalid();
    seen.add(d.id);
  }
  return {dreams,own,fav:unique(fav),folders:folders.map(f=>({...f,ids:unique(f.ids)})),plans};
}
function merge(current, imported) {
  const data = validate(imported);
  const result = structuredClone(current);
  const archive=new Map(result.dreams.map(d=>[d.id,d]));
  for(const d of data.dreams){
    const old=archive.get(d.id);
    if(!old)result.dreams.push(d);
    else if(['day','body','title','tags','lucid'].some(k=>old[k]!==d[k]))throw Error('Ein Traum hat zwei verschiedene Fassungen. Die Sicherung wurde nicht importiert.');
  }
  const known = new Map(result.own.map(x=>[x.id,x]));
  for (const x of data.own) {
    const prev = known.get(x.id);
    if (!prev) {result.own.push(x);known.set(x.id,x)}
    else if (['title','cat','body','source'].some(k=>prev[k]!==x[k])) {
      throw Error('Ein Eintrag hat zwei verschiedene Fassungen. Deine Sammlung bleibt unverändert.');
    }
  }
  const ids = new Set([...known.keys(),...initial.map(x=>x.id)]);
  result.fav = unique([...result.fav,...data.fav]).filter(id=>ids.has(id));
  for (const f of data.folders) {
    const old = result.folders.find(x=>x.id===f.id || normalize(x.name)===normalize(f.name));
    if (old) old.ids = unique([...old.ids,...f.ids]).filter(id=>ids.has(id));
    else result.folders.push({...f,ids:f.ids.filter(id=>ids.has(id))});
  }
  for (const p of data.plans) {
    if (ids.has(p.id) && !result.plans.some(x=>p.id===x.id && p.day===x.day)) result.plans.push(p);
  }
  return result;
}
