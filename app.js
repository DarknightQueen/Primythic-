'use strict';
const $ = id => document.getElementById(id);
const el = (tag,cls='',txt='') => {
  const node = document.createElement(tag);
  if (cls) node.className=cls;
  if (txt) node.textContent=txt;
  return node;
};
const icons = {
  compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M16 8l-2 6-6 2 2-6z',
  folder:'M3 6a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  calendar:'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2 M7 3v4m10-4v4M3 10h18',
  settings:'M20 12l2 2-2 4-3-1-2 1-1 3h-4l-1-3-2-1-3 1-2-4 2-2v-1L2 9l2-4 3 1 2-1 1-3h4l1 3 2 1 3-1 2 4-2 2z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6',
  star:'M12 2l3 6.7 7 1-5 5 1.2 7.1L12 18.4l-6.2 3.4L7 14.7l-5-5 7-1z',
  shuffle:'M3 6h3c5 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3',
  plus:'M12 4v16M4 12h16',close:'M6 6l12 12M18 6L6 18',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',edit:'M4 15L17 2l5 5L9 20l-7 2z M14 5l5 5'
};
function draw(node,key) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('aria-hidden','true');
  const path = document.createElementNS(svg.namespaceURI,'path');
  for (const [key,value] of Object.entries({fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round'})) path.setAttribute(key,value);
  path.setAttribute('d',icons[key]);
  svg.append(path);node.append(svg);
}
document.querySelectorAll('[data-icon]').forEach(i=>draw(i,i.dataset.icon));
function button(label,fn,cls='',symbol='') {
  const b=el('button',cls,label);
  b.type='button';b.onclick=fn;
  if (symbol) {
    const icon=el('i');icon.dataset.icon=symbol;draw(icon,symbol);b.prepend(icon);
  }
  return b;
}
function iconButton(label,fn,symbol,cls='') {
  const b=button('',fn,'icon '+cls,symbol);
  b.title=label;b.setAttribute('aria-label',label);
  return b;
}
const pressed = (node,on) => node.setAttribute('aria-pressed',String(on));
const newId = () => crypto.randomUUID?.() || 'entry'+Date.now()+Math.random().toString(36).slice(2);
const modal=$('modal'),content=$('content');
let timer;
function notice(msg) {
  clearTimeout(timer);
  $('status').textContent=msg;
  timer=setTimeout(()=>{$('status').textContent=''},3400);
}
function show(title,...parts) {
  $('modalTitle').textContent=title;
  content.replaceChildren(...parts);
  if (!modal.open) modal.showModal();
  modal.scrollTop=0;
  $('close').focus({preventScroll:true});
}
$('close').onclick=()=>modal.close();
modal.addEventListener('click',e=>{
  if(e.target===modal && !e.target.closest('#content')) {
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) modal.close();
  }
});
function readLibrary() {
  const data = blank();
  for (const [key,storageKey] of Object.entries(keys)) {
    const saved = localStorage.getItem(storageKey);
    if(saved!==null) data[key]=JSON.parse(saved);
  }
  return validate({...data,version:3});
}
let state, available=true;
try { state=readLibrary() }
catch {
  state=blank();available=false;
  $('status').textContent='Die persönlichen Daten konnten nicht geladen werden. Sie wurden nicht überschrieben.';
}
function save(next,msg) {
  if (!available) return error('Der Speicher ist nicht verfügbar. Bitte prüfe deine Browsereinstellungen.');
  const before=state;
  const changed=Object.keys(keys).filter(k=>JSON.stringify(next[k])!==JSON.stringify(state[k]));
  try {
    for (const key of changed) localStorage.setItem(keys[key],JSON.stringify(next[key]));
  } catch {
    try {
      for (const key of changed) localStorage.setItem(keys[key],JSON.stringify(before[key]));
    } catch { available=false }
    return error('Speichern nicht möglich. Prüfe den freien Speicher im Browser.');
  }
  state=next;render();
  if(msg) notice(msg);
  return true;
}
function error(msg) {
  if (modal.open) {
    let problem=content.querySelector('[role=alert]');
    if (!problem) {problem=el('p','danger');problem.setAttribute('role','alert');content.append(problem)}
    problem.textContent=msg;problem.scrollIntoView({block:'nearest'});
  } else notice(msg);
  return false;
}
const all=()=>[...state.own,...initial];
const entry=id=>all().find(x=>x.id===id);
const isOwn=x=>state.own.some(n=>n.id===x.id);
const cover=x=>{
  const img=el('img','cover');
  const template=initial.find(n=>n.cat===x.cat);
  img.src='assets/'+(isOwn(x)?template.id:x.id)+'.webp';img.alt='';
  return img;
};
let category='Alles', mine=false, selected=null, day=dateKey(new Date());
const filters=['Alles','Favoriten',...categories];
function filterBy(name) {
  category=name;
  renderCards();
}
for (const name of filters) {
  const b=button(name,()=>filterBy(name),'',name==='Favoriten'?'star':'');
  $('filters').append(b);
}
function visible() {
  return all().filter(x=>(!mine||isOwn(x)) &&
    (category==='Alles'||x.cat===category||category==='Favoriten'&&state.fav.includes(x.id)) &&
    matches(x,$('search').value));
}
function resetSearch() {
  $('search').value='';category='Alles';mine=false;
}
function toggleFav(x,b) {
  const saved=state.fav.includes(x.id);
  const fav=saved?state.fav.filter(i=>i!==x.id):[...state.fav,x.id];
  if (save({...state,fav})) {
    if(b.isConnected) pressed(b,!saved);
    else document.getElementById('fav-'+x.id)?.focus({preventScroll:true});
  }
}
function card(x) {
  const a=el('article','card');
  const pic=cover(x);pic.loading='lazy';
  const read=button('',()=>openEntry(x),'read');
  read.append(el('span','category',x.cat+(isOwn(x)?' · Eigen':'') ),el('span','name',x.title),el('span','blurb',x.body));
  const star=iconButton('Favorit · '+x.title,()=>toggleFav(x,star),'star','star');
  star.id='fav-'+x.id;
  pressed(star,state.fav.includes(x.id));
  a.append(pic,read,star);
  return a;
}
function renderCards() {
  const list=visible();
  [...$('filters').children].forEach((b,i)=>pressed(b,filters[i]===category));
  pressed($('mine'),mine);
  $('count').textContent=list.length+(list.length===1?' Eintrag':' Einträge');
  $('random').disabled=!list.length;
  $('cards').replaceChildren(...list.map(card));
  if(!list.length) {
    const empty=el('div','empty','Keine passenden Einträge.');
    empty.append(button('Filter zurücksetzen',()=>{resetSearch();renderCards()},'plain gold'));
    $('cards').append(empty);
  }
}
$('mine').onclick=()=>{mine=!mine;renderCards()};
$('search').oninput=renderCards;
$('random').onclick=()=>{
  const list=visible();
  if(list.length) openEntry(list[Math.floor(Math.random()*list.length)]);
};
function sourceLine(x) {
  const p=el('p','source',isOwn(x)?'Quelle · ':customs.some(c=>c[0]===x.title)?'Bundesamt für Kultur · ':'Lesehinweis · ');
  if (/^https?:\/\//i.test(x.source)) {
    try {
      const u=new URL(x.source), a=el('a','',isOwn(x)?x.source:'Lebendige Traditionen · '+x.title);
      a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';p.append(a);
      return p;
    } catch {}
  }
  p.append(x.source||'Eigene Notiz');
  return p;
}
function openEntry(x) {
  const actions=el('div','buttons');
  const fav=button('Favorit',()=>toggleFav(x,fav),'fav','star');
  pressed(fav,state.fav.includes(x.id));
  actions.append(fav,button('Sammlung',()=>assign(x),'','folder'),button('Planen',()=>planFor(x),'','calendar'));
  if (isOwn(x)) actions.append(button('Bearbeiten',()=>editor(x),'','edit'));
  show(x.title,cover(x),el('span','category',x.cat),el('p','story',x.body),sourceLine(x),actions);
}
function field(label,name,value='',type='text',required=false) {
  const control=el(type==='textarea'||type==='select'?type:'input');
  if(control.tagName==='INPUT') control.type=type;
  control.name=name;control.required=required;
  if(type==='textarea') control.rows=8;
  if(type==='select') for(const cat of categories) control.append(new Option(cat,cat));
  control.value=value;
  const row=el('label','',label);
  row.append(control);
  return row;
}
function formFor(submit,btnText='Speichern') {
  const form=el('form');
  const submitButton=button(btnText,null,'primary');submitButton.type='submit';
  form.onsubmit=e=>{
    e.preventDefault();
    submit(Object.fromEntries(new FormData(form)));
  };
  return [form,submitButton];
}
function editor(x) {
  const [form,submit]=formFor(values=>{
    const data=Object.fromEntries(Object.entries(values).map(([k,v])=>[k,v.trim()]));
    if(!data.title||!data.body) return error('Bitte gib einen Titel und einen Text ein.');
    const item={...data,id:x?.id||newId()};
    const own=x?state.own.map(n=>n.id===x.id?item:n):[item,...state.own];
    if(save({...state,own},'Eintrag gespeichert')) {
      modal.close();
      if(!x){resetSearch();renderCards();navigate('entdecken');window.scrollTo(0,0)}
    }
  });
  const title=field('Titel','title',x?.title,'text',true);
  const cat=field('Thema','cat',x?.cat || (categories.includes(category)?category:categories[0]),'select');
  const body=field('Notiz oder Transkript','body',x?.body,'textarea',true);
  const source=field('Quelle oder Link (optional)','source',x?.source);
  form.append(title,cat,body,source);
  if(!x) {
    const paste=button('Zeitstempel entfernen',()=>{
      const area=form.elements.body;
      area.value=area.value.replace(/\(\d{1,2}:\d{2}(?::\d{2})?\)\s*/g,' ').replace(/ {2,}/g,' ').trim();
      area.focus();
    },'plain gold');
    form.insertBefore(paste,source);
  }
  form.append(el('p','hint','Dein Text bleibt in diesem Browser.'),submit);
  if(x) form.append(button('Eintrag löschen',()=>confirmDelete(x),'plain danger'));
  show(x?'Eintrag bearbeiten':'Neuer Eintrag',form);
}
$('add').onclick=()=>editor();
function confirmDelete(x) {
  show('Eintrag löschen?',el('p','story','«'+x.title+'» wird auch aus Favoriten, Sammlungen und Kalender entfernt.'),
    button('Löschen',()=>{
      const own=state.own.filter(n=>n.id!==x.id);
      const fav=state.fav.filter(id=>id!==x.id);
      const folders=state.folders.map(f=>({...f,ids:f.ids.filter(id=>id!==x.id)}));
      const plans=state.plans.filter(p=>p.id!==x.id);
      if(save({...state,own,fav,folders,plans},'Eintrag gelöscht')) modal.close();
    },'danger'),button('Abbrechen',()=>editor(x),'plain'));
}
function folderForm(folder,x) {
  const [form,submit]=formFor(({name})=>{
    name=name.trim();
    if(!name) return error('Bitte gib der Sammlung einen Namen.');
    if(state.folders.some(f=>f.id!==folder?.id && normalize(f.name)===normalize(name))) return error('Diesen Namen gibt es schon.');
    const item={id:folder?.id||newId(),name,ids:folder?.ids || (x?[x.id]:[])};
    const folders=folder?state.folders.map(f=>f.id===folder.id?item:f):[...state.folders,item];
    if(save({...state,folders},'Sammlung gespeichert')) {
      if(x) assign(x);
      else {selected=item.id;renderFolders();modal.close()}
    }
  });
  const name=field('Name','name',folder?.name,'text',true);
  name.querySelector('input').maxLength=64;
  form.append(name,submit);
  if(folder) form.append(button('Sammlung löschen',()=>{
    show('Sammlung löschen?',el('p','story','Nur die Sammlung «'+folder.name+'» wird gelöscht. Alle Beiträge bleiben erhalten.'),
      button('Löschen',()=>{
        if(save({...state,folders:state.folders.filter(f=>f.id!==folder.id)},'Sammlung gelöscht')) modal.close();
      },'danger'),button('Abbrechen',()=>folderForm(folder),'plain'));
  },'plain danger'));
  show(folder?'Sammlung bearbeiten':'Neue Sammlung',form);
  name.querySelector('input').focus();
}
$('create').onclick=()=>folderForm();
function assign(x) {
  const stack=el('div','stack');
  if(!state.folders.length) stack.append(el('p','hint','Erstelle eine Sammlung für «'+x.title+'».'));
  for(const f of state.folders) {
    const row=el('label','check');
    const check=el('input');check.type='checkbox';check.checked=f.ids.includes(x.id);
    check.onchange=()=>{
      const folders=state.folders.map(n=>n.id===f.id?{...n,ids:check.checked?unique([...n.ids,x.id]):n.ids.filter(id=>id!==x.id)}:n);
      if(!save({...state,folders})) check.checked=!check.checked;
    };
    row.append(check,el('span','',f.name));stack.append(row);
  }
  stack.append(button('Neue Sammlung',()=>folderForm(null,x),'','plus'),button('Fertig',()=>openEntry(x),'primary'));
  show('Sammlungen',stack);
}
function renderFolders() {
  const container=$('folders');
  container.replaceChildren();
  const current=state.folders.find(f=>f.id===selected);
  if(current) {
    const row=el('div','row');
    row.append(button('Alle Sammlungen',()=>{selected=null;renderFolders()},'plain gold','left'),
      iconButton('Sammlung bearbeiten',()=>folderForm(current),'edit'));
    const grid=el('div','grid');
    grid.append(...current.ids.map(entry).filter(Boolean).map(card));
    if(!grid.children.length) grid.append(el('p','empty','Öffne einen Beitrag und tippe auf «Sammlung», um ihn hier abzulegen.'));
    container.append(row,el('h2','headline',current.name),grid);
    return;
  }
  if (!state.folders.length) container.append(el('p','empty','Öffne einen Beitrag und tippe auf «Sammlung», um deine erste Sammlung anzulegen.'));
  for(const f of state.folders) {
    const row=el('div','folder');
    const open=button('',()=>{selected=f.id;renderFolders()},'plain','folder');
    const text=el('div');
    text.append(el('div','name',f.name),el('div','hint',f.ids.length+(f.ids.length===1?' Beitrag':' Beiträge')));
    open.append(text);
    row.append(open,iconButton('Bearbeiten · '+f.name,()=>folderForm(f),'edit'));
    container.append(row);
  }
}
function addPlan(id,date) {
  if(!validDate(date)) return error('Bitte wähle ein gültiges Datum.');
  if(state.plans.some(p=>p.day===date && p.id===id)) return error('Dieser Beitrag ist für diesen Tag bereits eingeplant.');
  if(save({...state,plans:[...state.plans,{id,day:date}]},'Eingeplant für den '+dateLabel(date))) {
    day=date;renderCalendar();modal.close();navigate('kalender');
  }
}
function planFor(x) {
  const [form,submit]=formFor(({date})=>addPlan(x.id,date),'Einplanen');
  form.append(field('Datum','date',day,'date',true),submit);
  show(x.title,form);
}
function pickForDay() {
  const stack=el('div','stack');
  const search=el('input');
  search.type='search';search.placeholder='Beitrag suchen';search.setAttribute('aria-label','Beitrag suchen');
  const list=el('div','stack');
  function refresh(){
    list.replaceChildren();
    const options=all().filter(x=>matches(x,search.value)&&!state.plans.some(p=>p.id===x.id&&p.day===day));
    if(!options.length) list.append(el('p','hint','Keine weiteren passenden Beiträge.'));
    for(const x of options) list.append(button(x.title,()=>addPlan(x.id,day),'','plus'));
  }
  search.oninput=refresh;refresh();
  stack.append(search,list);
  show(dateLabel(day),stack);
}
function setDay(d) {
  if(validDate(d)) {day=d;renderCalendar()}
}
$('prev').onclick=()=>setDay(shiftedMonth(day,-1));
$('next').onclick=()=>setDay(shiftedMonth(day,1));
$('today').onclick=()=>setDay(dateKey(new Date()));
function renderCalendar() {
  const today=dateKey(new Date());
  $('month').textContent=dateLabel(day,{month:'long',year:'numeric'});
  const dates=$('dates');
  dates.replaceChildren();
  for(const date of monthGrid(day)) {
    if(!date){dates.append(el('span'));continue}
    const b=button(String(Number(date.slice(-2))),()=>{setDay(date);$('dates').querySelector('[aria-pressed=true]').focus({preventScroll:true})});
    const plan=state.plans.some(p=>p.day===date);
    const idea=ideasFor(date).length>0;
    if(plan) b.dataset.plan='';
    if(idea) b.dataset.idea='';
    if(date===today) b.setAttribute('aria-current','date');
    pressed(b,date===day);
    b.setAttribute('aria-label',dateLabel(date)+(plan?' · Termin':'')+(idea?' · Vorschlag':''));
    dates.append(b);
  }
  const agenda=$('agenda');
  const planned=state.plans.filter(p=>p.day===day).map(p=>entry(p.id)).filter(Boolean);
  const ideas=ideasFor(day).map(entry).filter(x=>x&&!planned.some(p=>x.id===p.id));
  agenda.replaceChildren(el('h2','',dateLabel(day,{weekday:'long',day:'numeric',month:'long'})));
  if(planned.length) agenda.append(el('p','gold','Geplant'));
  else agenda.append(el('p','hint','Du hast noch nichts geplant.'));
  for(const x of planned) {
    const row=el('div','row agendaItem');
    row.append(button(x.title,()=>openEntry(x),'plain'),iconButton('Termin entfernen · '+x.title,()=>{
      save({...state,plans:state.plans.filter(p=>p.day!==day||p.id!==x.id)},'Termin entfernt');
    },'close'));
    agenda.append(row);
  }
  if(ideas.length) agenda.append(el('p','hint','Vorschläge für diesen Tag'));
  for(const x of ideas) {
    const row=el('div','row agendaItem');
    row.append(button(x.title,()=>openEntry(x),'plain'),iconButton('Einplanen · '+x.title,()=>addPlan(x.id,day),'plus'));
    agenda.append(row);
  }
  agenda.append(button('Beitrag einplanen',pickForDay,'primary','plus'));
  if(ideas.some(x=>x.id==='seed0')) agenda.append(el('p','hint','Für die Rauhnächte verwende ich hier die zwölf Abende vom 25. Dezember bis 5. Januar. Die Daten variieren je nach Tradition.'));
}
function calculator() {
  const fieldRow=field('Geburtsdatum','birth','','date');
  const birth=fieldRow.querySelector('input');birth.max=dateKey(new Date());
  const result=el('div','stack');
  result.setAttribute('aria-live','polite');
  const meanings={1:'Eigenständigkeit',2:'Zusammenarbeit',3:'Kreativität',4:'Struktur',5:'Freiheit',6:'Verantwortung',7:'Erkenntnis',8:'Gestaltungskraft',9:'Mitgefühl',11:'Inspiration',22:'Aufbau',33:'Fürsorge'};
  birth.oninput=()=>{
    result.replaceChildren();
    if(!validDate(birth.value)||!birth.validity.valid) return;
    const {number,steps}=lifeNumber(birth.value);
    result.append(el('h2','gold','Lebenszahl '+number),el('p','',meanings[number]),el('p','hint',steps.join(' → ')));
  };
  const stack=el('div','stack');
  stack.append(fieldRow,result,el('p','hint','Symbolische Deutung. Die Rechnung endet bei einer einstelligen Zahl oder bei 11, 22 und 33.'));
  show('Numerologie',stack);
}
function download() {
  if(!available) return error('Die Daten konnten nicht geladen werden.');
  const blob=new Blob([JSON.stringify({version:3,...state},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob);
  const a=el('a');a.href=url;a.download='primythic-'+dateKey(new Date())+'.json';
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
function toolsMenu() {
  const stack=el('div','stack');
  stack.append(button('Lebenszahl berechnen',calculator),
    el('p','hint','Die Sicherung enthält deine eigenen Beiträge, Favoriten, Sammlungen, Träume und Termine. Die Datei ist nicht verschlüsselt.'),
    button('Sicherung herunterladen',download,'primary'),
    button('Sicherung importieren',()=>$('backup').click()),
    el('p','hint','Beim Import ergänzt Primythic deine Sammlung. Bestehende Einträge werden nicht überschrieben.'));
  show('Werkzeuge und Sicherung',stack);
}
$('settings').onclick=toolsMenu;
$('backupLink').onclick=toolsMenu;
$('backup').onchange=async()=>{
  const file=$('backup').files[0];
  if(!file) return;
  try {
    const imported=JSON.parse(await file.text());
    const next=merge(state,imported);
    if(save(next,'Sicherung importiert')) {modal.close();resetSearch();renderCards()}
  } catch(e) {
    error(e instanceof SyntaxError?'Diese Datei ist keine gültige Sicherung.':e.message);
  } finally { $('backup').value='' }
};
function render() {
  renderCards();renderFolders();renderCalendar();document.dispatchEvent(new Event('librarychange'));
}
const views=['traeume','frequenzen','kompass','entdecken','sammlungen','kalender'];
function view() {
  const hash=location.hash.slice(1);
  const current=views.includes(hash)?hash:'entdecken';
  for(const name of views) {
    $(name).hidden=name!==current;
    const a=document.querySelector('[data-view="'+name+'"]');
    if(name===current) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  if(current==='sammlungen') {selected=null;renderFolders()}
  if(current==='kalender') renderCalendar();
  window.scrollTo(0,0);
}
function navigate(name) {
  if(location.hash==='#'+name) view();
  else location.hash=name;
}
window.addEventListener('hashchange',view);
window.addEventListener('storage',e=>{
  if(e.key!==null && !Object.values(keys).includes(e.key)) return;
  try {
    state=readLibrary();available=true;render();
    if(modal.open) {modal.close();notice('Daten in einem anderen Tab geändert. Bitte öffne den Beitrag erneut.')}
  } catch {available=false;error('Daten konnten nicht geladen werden.')}
});
render();view();
