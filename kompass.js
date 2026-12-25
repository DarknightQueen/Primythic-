'use strict';
(()=>{
const animals='Ratte Ochse Tiger Hase Drache Schlange Pferd Ziege Affe Hahn Hund Schwein'.split(' ');
const lunar=new Intl.DateTimeFormat('en-u-ca-chinese',{year:'numeric',timeZone:'Asia/Shanghai'});
const animal=d=>{
 const y=lunar.formatToParts(dateAtNoon(d)).find(p=>p.type==='relatedYear');
 return y?((Number(y.value)-4)%12+12)%12:null;
};
const relation=(a,b)=>a===null||b===null?'Unbekannt':['Gleiches Zeichen','Neutral','Neutral','Neutral','Freundeszeichen','Neutral','Gegenzeichen','Neutral','Freundeszeichen','Neutral','Neutral','Neutral'][(b-a+12)%12];
const sum=s=>String(s).replace(/\D/g,'').split('').reduce((a,b)=>a+Number(b),0);
const reduce=n=>n<10||[11,22,33].includes(n)?n:reduce(sum(n));
const root=n=>1+(n-1)%9;
function cycle(b,d){
 const y=reduce(sum(b.slice(5))+sum(d.slice(0,4)));
 const m=reduce(y+Number(d.slice(5,7)));
 return {y,m,t:reduce(m+Number(d.slice(8))),u:reduce(sum(d))};
}
const meanings=[
 ['Neuanfang','Heute steht Eigeninitiative im Vordergrund. Fang mit einem Schritt an, für den du keine Zusage brauchst.','Kurze Jacke, klare Linien und ein roter Akzent','Sportliches Coupé'],
 ['Verbindung','Ein Gespräch könnte dir mehr Klarheit bringen. Frag nach, bevor du eine Antwort vorwegnimmst.','Weicher Strick mit Perlmutt und Creme','Leiser Kompaktwagen'],
 ['Ausdruck','Deine Ideen wollen sichtbar werden. Schreib einen kurzen Text oder zeig jemandem ein unfertiges Projekt.','Schwarzes Oberteil mit Goldschmuck und einem auffälligen Muster','Farbiges Cabrio'],
 ['Struktur','Heute passt es, Ordnung zu schaffen. Nimm dir eine Aufgabe vor, die du häufig aufschiebst.','Gerader Blazer, dunkle Hose und feste Schuhe','Praktischer Kombi'],
 ['Abwechslung','Ein kleiner Wechsel kann neue Ideen bringen. Probier einen anderen Weg oder ein neues Werkzeug aus.','Jeans, leichte Jacke und bewegliche Sneaker','Wendiger Dreitürer'],
 ['Fürsorge','Plane bewusst Zeit für eine vertraute Person oder für dein Zuhause ein.','Warme Erdtöne und weiche Stoffe','Geräumiger Familienwagen'],
 ['Vertiefung','Eine offene Frage verdient heute Ruhe. Lies eine Originalquelle und halte deine Beobachtungen fest.','Tiefblau, Silber und schlichte Formen','Dezente Limousine'],
 ['Verantwortung','Ein konkretes Ergebnis zählt. Prüfe, welche Zusage du zuverlässig einhalten kannst.','Schwarzer Hosenanzug mit goldenen Details','Klassische Businesslimousine'],
 ['Abschluss','Bring etwas Begonnenes zu Ende. Was möchtest du danach nicht wieder aufnehmen?','Bordeaux, lange Schnitte und Vintage Accessoires','Restaurierter Klassiker']
];
const title=n=>({11:'Intuition',22:'Aufbau',33:'Begleitung'})[n]||meanings[root(n)-1][0];
const aims={'Erstes Date':[2,6],'Vertrag unterzeichnen':[4,8],'Aussprache':[2,3],'Hochzeit':[6,2],'Unternehmen gründen':[1,8],'Projekt starten':[1,3],'Umzug':[5,4],'Vorstellungsgespräch':[3,8],'Kreative Arbeit':[3,5],'Lernen und Forschen':[7,4]};
function rank(b,other,start,end,goal,weekend,skip,full=false){
 const wanted=aims[goal],people=[b,...(other?[other]:[])],signs=people.map(animal),list=[];
 const date=dateAtNoon(start);
 for(let i=0;i<366;i++,date.setDate(date.getDate()+1)){
  const d=dateKey(date);if(d>end) break;
  if(weekend&&![0,6].includes(date.getDay()))continue;
  if(skip&&signs.some(a=>relation(a,animal(d))==='Gegenzeichen'))continue;
  const days=people.map(p=>cycle(p,d).t),u=reduce(sum(d));
  const points=n=>wanted.includes(root(n))?2:0;
  const score=days.reduce((s,n)=>s+points(n),0)+(points(u)?1:0);
  list.push({d,score,days,u});
 }
 return list.sort((a,b)=>b.score-a.score||a.d.localeCompare(b.d)).slice(0,full?list.length:8);
}
function sun(d){
 const md=Number(d.slice(5).replace('-',''));
 return [120,219,321,420,521,621,723,823,923,1023,1122,1222].filter(x=>md>=x).length%12;
}
function compareDates(a,b){
 const x=lifeNumber(a).number,y=lifeNumber(b).number;
 const pair=[x,y].sort((a,b)=>a-b).join('/');
 const r=relation(animal(a),animal(b));
 const points=[x===y||pair==='7/11',r==='Gleiches Zeichen'||r==='Freundeszeichen',sun(a)%4===sun(b)%4];
 return {x,y,r,pair,points,total:points.filter(Boolean).length};
}
function letters(s){
 const chars=s.normalize('NFD').toUpperCase().replace(/[^A-Z]/g,'');
 let v=0,c=0;
 for(const ch of chars){
  const n=root(ch.charCodeAt(0)-64);
  if('AEIOU'.includes(ch))v+=n;else c+=n;
 }
 return [v+c,v,c];
}
function numberDays(b,start,target,kind,weekend){
 const out=[],date=dateAtNoon(start);
 for(let i=0;i<366;i++,date.setDate(date.getDate()+1)){
  const d=dateKey(date);
  if(d>'3999-12-31')break;
  if(weekend&&![0,6].includes(date.getDay()))continue;
  const {t,u}=cycle(b,d);
  if(({t,u,both:t===u?t:0,raw:sum(d)})[kind]===target)out.push({d,t,u});
 }
 return out;
}
function yearPath(b,start){
 return Array.from({length:Math.min(9,4000-start)},(_,i)=>{
  const year=start+i,d=year+'-07-01';
  return {year,n:cycle(b,d).y,z:animal(d)};
 });
}
if(typeof document==='undefined')return {cycle,rank,animal,relation,reduce,compareDates,letters,sun,numberDays,yearPath};
const today=()=>dateKey(new Date());
const key='primythic-birthday';
let birth='',focus=today(),mode='Tagesblick';
try{birth=localStorage.getItem(key)||''}catch{}
const validBirth=d=>validDate(d)&&d>='1800-01-01'&&d<=today();
const area=$('reading'),hint=s=>el('p','hint',s);
function box(...nodes){const p=el('div','panel');p.append(...nodes);area.append(p);return p}
function row(...nodes){const r=el('div','row');r.append(...nodes);return r}
function input(label,type='date',value=''){
 const l=el('label','',label),i=el('input');i.type=type;i.value=value;
 if(type==='date'){i.min='1800-01-01';i.max='3999-12-31'}
 l.append(i);return l;
}
function check(label,on=false){
 const l=input(label,'checkbox');l.className='check';l.control.checked=on;return l;
}
function profile(){
 const b=input('Dein Geburtsdatum','date',birth);b.control.max=today();
 const remember=check('In diesem Browser merken',true);
 const warning=hint('Nur lokal gespeichert. Dein Geburtsdatum ist nicht in der Sicherung enthalten.');
 const f=el('form'),go=button('Profil anwenden',null,'primary');go.type='submit';
 f.onsubmit=e=>{
  e.preventDefault();
  if(!validBirth(b.control.value))return error('Bitte gib ein gültiges Geburtsdatum ab 1800 ein.');
  birth=b.control.value;
  try{if(remember.control.checked)localStorage.setItem(key,birth);else localStorage.removeItem(key)}catch{notice('Profil nur bis zum Neuladen verfügbar.')}
  modal.close();renderCompass();
 };
 f.append(b,remember,warning,go);
 if(birth)f.append(button('Profil entfernen',()=>{try{localStorage.removeItem(key)}catch{return error('Speicher nicht erreichbar.')} birth='';modal.close();renderCompass()},'plain danger'));
 show('Mein Profil',f);
}
$('profile').onclick=profile;
function daily(){
 const dt=input('','date',focus).control;dt.setAttribute('aria-label','Tag auswählen');
 const change=d=>{if(validDate(d)&&d>='1800-01-01'&&d<'4000'){focus=d;renderCompass()}};
 const advance=n=>{let d=dateAtNoon(focus);d.setDate(d.getDate()+n);change(dateKey(d))};
 dt.onchange=()=>change(dt.value);
 const bar=row(iconButton('Vortag',()=>advance(-1),'left'),dt,iconButton('Folgetag',()=>advance(1),'right'),button('Heute',()=>change(today())));
 bar.className='datebar';area.append(bar);
 const {y,m,t,u}=cycle(birth,focus),z=animal(focus);
 const sky=box(el('span','category',dateLabel(focus,{weekday:'long',day:'numeric',month:'long'})),el('h2','',t+' · '+title(t)),el('p','',meanings[root(t)-1][1]));
 sky.classList.add('sky');sky.append(row(button('Monat',()=>goDay(focus,'Monat')),button('Journal',()=>goDay(focus,'Journal'))));
 if(['11','29','28'].includes(focus.slice(-2)))sky.append(button(focus.endsWith('28')?'GG33 · Die 28 und Geld':'GG33 · Reisen und Auftritte',()=>{mode='GG33';renderCompass()}));
 const stats=el('div','metrics');
 for(const [label,n] of [['Dein Jahr',y],['Dein Monat',m],['Dein Tag',t],['Weltjahr',reduce(sum(focus.slice(0,4)))],['Weltmonat',reduce(sum(focus.slice(0,7)))],['Welttag',u]]){
  const tile=el('div');tile.append(el('strong','',String(n)),hint(label));stats.append(tile);
 }
 area.append(stats);
 box(el('h3','',animals[z]||'Jahreszeichen unbekannt'),hint(relation(animal(birth),z)+' · '+(t===u?'Dein Tag und der Welttag haben dieselbe Zahl.':'Der Welttag steht für '+title(u)+'.')),el('p','','Outfit für heute · '+meanings[root(t)-1][2]));
 const rules=el('details');rules.append(el('summary','','Rechenweg anzeigen'),hint('Lebenszahl · '+lifeNumber(birth).steps.join(' → ')),hint('Persönliches Jahr · '+sum(birth.slice(5))+' aus Geburtstag und Monat + '+sum(focus.slice(0,4))+' aus dem Jahr → '+y),hint('Monat · '+y+' + '+Number(focus.slice(5,7))+' → '+m+' · Tag · '+m+' + '+Number(focus.slice(8))+' → '+t),hint('Weltzahlen verwenden alle Ziffern bis zur jeweiligen Datumsebene. Die Quersumme endet bei 11, 22 oder 33. Für Alltagstipps zählt deren Grundzahl.'));box(rules);
}
function compatibility(){
 const a=animal(birth);
 if(a!==null){
 const opposite=(a+6)%12;
 const years=[];for(let y=new Date().getFullYear();years.length<3;y++)if(animal(y+'-07-01')===opposite)years.push(y);
 box(el('h3','','Freundeszeichen'),el('p','gold',animals[(a+4)%12]+' und '+animals[(a+8)%12]),el('h3','','Gegenzeichen · '+animals[opposite]),hint('Oft als „Feindzeichen“ bezeichnet. Daraus lässt sich keine Feindschaft zwischen Menschen ableiten.'),hint('Jahre mit diesem Zeichen ab dem jeweiligen chinesischen Neujahr · '+years.join(', ')));
 }
 const other=input('Geburtstag der anderen Person');other.control.max=today();
 const output=el('div','stack');
 other.control.onchange=()=>{
  const d=other.control.value;output.replaceChildren();if(!validBirth(d))return;
  const n=lifeNumber(d).number,m=lifeNumber(birth).number;
  output.append(el('h3','', (animals[animal(d)]||'Unbekannt')+' · '+relation(a,animal(d))),hint('Du · '+m+' '+title(m)+'   /   Gegenüber · '+n+' '+title(n)),el('p','',root(n)===root(m)?'Ihr teilt dieselbe Grundzahl. Wo wünscht ihr euch trotzdem unterschiedliche Dinge?':'Was braucht ihr jeweils, damit sowohl '+title(m)+' als auch '+title(n)+' Platz haben?'));
 };
 box(el('h3','','Zwei Profile vergleichen'),other,output,hint('Der chinesische Kalender bestimmt das Geburtsjahr. Vier oder acht Zeichen Abstand gelten hier als befreundet, sechs als Gegenzeichen. Das zweite Datum wird nicht gespeichert.'));
}
const brands=[
 ['Mode','adidas','1949-08-18','Gründung','https://report.adidas-group.com/2019/de/auf-einen-blick/stories-2019/70-jahre-adidas-neue-arbeitswelten.html'],
 ['Mode','UNIQLO','1984-06-02','Erste Filiale','https://www.uniqlo.com/eu/en/news/topics/2024051601/'],
 ['Mode','Levi’s Jeans','1873-05-20','Jeanspatent','https://www.levistrauss.com/wp-content/uploads/2014/01/History-of-Levis-501-Jeans.pdf'],
 ['Auto','BMW','1916-03-07','Historisches Gründungsdatum','https://www.press.bmwgroup.com/global/article/attachment/T0257819EN/354550#page=30'],
 ['Auto','Toyota','1937-08-28','Gründung','https://global.toyota/en/company/profile/overview/']
];
function styleGuide(){
 const life=lifeNumber(birth).number,theme=meanings[root(life)-1];
 box(el('h3','','Dein Stil · '+title(life)),el('p','',theme[2]),el('p','',theme[3]),hint('Spielerische Zuordnung zur Lebenszahl. Der Markenvergleich bewertet ein historisches Datum, keine Produktqualität.'));
 function compare(d){
  const n=lifeNumber(d).number,rel=relation(animal(birth),animal(d));
  return (animals[animal(d)]||'Unbekannt')+' · '+rel+' · Zahl '+n+(root(n)===root(life)?' · Gleiche Grundzahl':' · '+title(n));
 }
 for(const type of ['Mode','Auto']){
  const panel=box(el('h3','',type==='Mode'?'Kleidermarken':'Automarken'));
  for(const [,name,d,event,url] of brands.filter(b=>b[0]===type)){
   const link=el('a','',event+' · '+dateLabel(d));link.href=url;link.target='_blank';link.rel='noopener noreferrer';
   panel.append(el('strong','gold',name),hint(compare(d)),link);
  }
 }
 const custom=input('Gründung, Modellstart oder Erstzulassung'),result=el('p','gold');
 custom.control.onchange=()=>result.textContent=custom.control.validity.valid&&validDate(custom.control.value)?compare(custom.control.value):'';
 box(el('h3','','Eigenes Datum vergleichen'),custom,result);
}
function finder(){
 const goal=el('select');goal.setAttribute('aria-label','Anlass');
 for(const k of Object.keys(aims))goal.append(new Option(k,k));
 const from=input('Von','date',today()),to=input('Bis','date',shiftedMonth(today(),3));
 const partner=input('Zweiter Geburtstag (optional)');partner.control.max=today();
 const weekend=check('Nur Samstag und Sonntag'),skip=check('Gegenjahre auslassen');
 const results=el('div','stack'),rules=hint('');
 function search(){
  results.replaceChildren();
  const b=partner.control.value,s=from.control.value,e=to.control.value;
  if(!validDate(s)||!validDate(e)||s>e||!from.control.validity.valid||!to.control.validity.valid||(b&&!validBirth(b)))return results.append(hint('Prüfe Zeitraum und Geburtstag.'));
  if((Date.parse(e)-Date.parse(s))/86400000>365)return results.append(hint('Bitte wähle höchstens 366 Kalendertage.'));
  const list=rank(birth,b,s,e,goal.value,weekend.control.checked,skip.control.checked);
  if(!list.length)results.append(hint('Keine passenden Tage. Ändere Zeitraum oder Filter.'));
  for(const {d,score,days,u} of list){
   const item=el('div','panel');
   item.append(row(el('h3','',dateLabel(d,{weekday:'short',day:'numeric',month:'short',year:'numeric'})),el('strong','gold',score+' von '+(b?5:3)+' Punkten')),hint('Dein Tag '+days[0]+(b?' · Zweite Person '+days[1]:'')+' · Welttag '+u),button('Tagesblick öffnen',()=>{focus=d;mode='Tagesblick';renderCompass();window.scrollTo(0,0)}));
   results.append(item);
  }
 }
 function update(){const [a,b]=aims[goal.value];rules.textContent='Zielzahlen '+a+' für '+title(a)+' und '+b+' für '+title(b)+'. Jeder passende persönliche Tag zählt zwei Punkte, der Welttag einen. Es gilt die Grundzahl. Bei Gleichstand kommt das frühere Datum zuerst.';results.replaceChildren()}
 const form=el('form'),submit=button('Beste Tage finden',null,'primary');submit.type='submit';
 form.append(goal,row(from,to),partner,weekend,skip,rules,submit);
 form.oninput=update;form.onsubmit=e=>{e.preventDefault();search()};update();
 box(el('h3','','Termin finden'),form);area.append(results);search();
}
const circleKey='primythic-circle';
let people=[],selected='';
try{people=JSON.parse(localStorage.getItem(circleKey)||'[]').filter(p=>p&&typeof p.name==='string'&&typeof p.d==='string'&&validBirth(p.d))}catch{}
function saveCircle(next){
 try{localStorage.setItem(circleKey,JSON.stringify(next))}catch{return notice('Lokales Speichern ist blockiert.')}
 people=next;renderCompass();
}
function circle(){
 const name=input('Spitzname','text'),date=input('Geburtsdatum');
 name.control.maxLength=30;date.control.max=today();
 box(el('h2','','Mein Kreis'),hint('Nur in diesem Browser gespeichert. Die Profile sind in der Sicherung nicht enthalten.'),row(name,date),button('Zum Kreis hinzufügen',()=>{
  const alias=name.control.value.trim(),d=date.control.value;
  if(!alias||!validBirth(d))return notice('Bitte Spitzname und gültigen Geburtstag eingeben.');
  if(people.some(p=>p.name===alias&&p.d===d))return notice('Profil bereits vorhanden.');
  saveCircle([...people,{name:alias,d}]);
 },'primary'));
 if(people.length)box(hint('Sortiert nach gemeinsamen Merkmalen mit dir. Tippe auf Vergleichen für die Erklärung.'));
 for(const {p,m} of people.map(p=>({p,m:compareDates(birth,p.d)})).sort((a,b)=>b.m.total-a.m.total)){
  box(el('h3','',p.name),hint(dateLabel(p.d)+' · '+m.total+' von 3 · '+m.r),row(button('Vergleichen',()=>{selected=p.d;mode='Matcher';renderCompass()}),button('Entfernen',()=>{if(confirm('Profil entfernen?'))saveCircle(people.filter(q=>q!==p))})));
 }
}
function matcher(){
 const out=el('div','panel');
 function field(label,value){
  const date=input(label,'date',value),list=el('select');
  list.setAttribute('aria-label',label+' auswählen');
  list.append(new Option('Freies Datum',''),new Option('Mein Profil',birth));
  for(const p of people)list.append(new Option(p.name,p.d));
  for(const [,name,d] of brands)list.append(new Option(name,d));
  list.value=value;
  list.onchange=()=>{date.control.value=list.value;update()};
  date.control.oninput=()=>{list.value='';update()};
  const wrap=el('div','stack');wrap.append(list,date);wrap.control=date.control;return wrap;

 }
 const a=field('Erstes Datum',birth),b=field('Zweites Datum',selected);
 selected='';
 function update(){
  const l=a.control.value,r=b.control.value;
  out.replaceChildren();
  if(![l,r].every(d=>validDate(d)&&d>='1800-01-01'&&d<'4000'))return out.append(hint('Wähle zwei Daten, Profile oder Marken aus.'));
  const m=compareDates(l,r),signs='Steinbock Wassermann Fische Widder Stier Zwillinge Krebs Löwe Jungfrau Waage Skorpion Schütze'.split(' ');
  const western=d=>signs[sun(d)]+' · '+['Erde','Luft','Wasser','Feuer'][sun(d)%4];
  out.append(el('h2','',m.total+' von 3 Treffern'));
  const rows=[
   ['Lebenszahl',m.x+' und '+m.y,m.pair==='7/11'?'Seelenpaar laut GG33':m.pair==='1/9'?'Gegensatz laut GG33':m.x===m.y?'Gleiche Zahl':'Verschiedene Zahlen'],
   ['Chinesisches Jahr',[l,r].map(d=>animals[animal(d)]||'?').join(' und '),m.r],
   ['Sonnenzeichen',western(l)+' / '+western(r),m.points[2]?'Gleiches Element':'Verschiedene Elemente']
  ];
  rows.forEach(([name,values,reason],i)=>out.append(el('strong','gold',name+' · '+Number(m.points[i])+'/1'),el('p','',values),hint(reason)));
  out.append(hint('Primythic vergibt je einen Punkt für gleiche Lebenszahlen oder 7 und 11, gleiche oder befreundete Tierzeichen und gleiche Elemente. Feste Grenzen der Sonnenzeichen sind an Übergangstagen ungenau. Die Punkte sagen nichts über die Qualität einer Beziehung aus.'));
 }
 box(el('h2','','Kompatibilität'),a,b);area.append(out);update();
}
function names(){
 compareNames();
 const name=input('Person, Marke oder Ort','text'),out=el('div','stack');
 name.control.maxLength=100;
 name.control.oninput=()=>{
  const nums=letters(name.control.value);out.replaceChildren();
  if(!nums[0])return out.append(hint('Gib einen Namen mit lateinischen Buchstaben ein.'));
  nums.forEach((n,i)=>out.append(el('strong','gold',['Ausdruck','Seelenwunsch','Persönlichkeit'][i]),el('p','',n?n+' → '+reduce(n)+' · '+title(reduce(n)):'Keine passenden Buchstaben')));
  out.append(hint('Deine Lebenszahl '+lifeNumber(birth).number+' · Namenszahl '+reduce(nums[0])));
 };
 box(el('h2','','Namensanalyse'),name,out,hint('A bis I zählen von 1 bis 9, dann beginnt die Reihe erneut. Akzente entfallen. Alle Buchstaben ergeben den Ausdruck, AEIOU den Seelenwunsch und die übrigen Buchstaben die Persönlichkeit. 11, 22 und 33 bleiben erhalten.'));
}
function sources(){
 box(el('h2','','GG33 im Gespräch'),hint('Numerologische Deutungen von Gary Grinberg im Interview mit Jack Neel. Die Wertung im Matcher stammt von Primythic.'));
 box(el('h3','','11. und 29. · Reisen und Auftritte'),el('p','','Grinberg meidet diese Flugtage und verbindet sie zugleich mit Podcasts und öffentlicher Wirkung. Ein erhöhtes Flugrisiko ist dafür nicht belegt. Nutze für Reiseentscheidungen aktuelle Hinweise deiner Airline.'));
 box(el('h3','','Zahlenpaare'),el('p','','7 und 11 gelten bei ihm als Seelenpaar, 1 und 9 als Gegensätze. Daraus lässt sich keine Feindschaft ableiten.'));
 box(el('h3','','28 · Wohlstand'),el('p','','Grinberg verbindet die 28 mit Geld. Ein Gründungsdatum garantiert keinen wirtschaftlichen Erfolg.'));
 for(const [label,url] of [['Interview mit Jack Neel','https://rosetta.to/u/jackneel/nothing-is-random-numerologist-exposes-hidden-code-elites-use-to-gain-power-gary'],['Flugsicherheit bei der IATA','https://www.iata.org/en/publications/safety-report/executive-summary'],['CUE im Schweizer App Store','https://apps.apple.com/ch/app/cue-numerology-astrology/id6499107303']]){
  const link=el('a','gold',label);link.href=url;link.target='_blank';link.rel='noopener noreferrer';box(link);
 }
}
let goalName='Projekt starten',partnerDate='',onlyWeekend=false;
const journalId=d=>'journal:'+d;
const entryFor=d=>state.own.find(x=>x.id===journalId(d));
function goDay(d,target){
 focus=d;mode=target;renderCompass();
 area.scrollIntoView({block:'start'});
}
function monthly(){
 const grid=monthGrid(focus),dates=grid.filter(Boolean);
 const move=n=>{
  const d=shiftedMonth(focus,n);
  if(d>='1800-01-01'&&d<'4000'){focus=d;renderCompass()}
 };
 const prev=iconButton('Voriger Monat',()=>move(-1),'left'),next=iconButton('Nächster Monat',()=>move(1),'right');
 prev.disabled=focus.startsWith('1800-01');next.disabled=focus.startsWith('3999-12');
 const goal=el('select'),other=el('select'),week=check('Nur Wochenenden',onlyWeekend);
 goal.setAttribute('aria-label','Vorhaben');other.setAttribute('aria-label','Mit wem planen');
 for(const k of Object.keys(aims))goal.append(new Option(k,k));
 goal.value=goalName;
 other.append(new Option('Für mich',''));
 for(const p of people)other.append(new Option(p.name,p.d));
 if(!people.some(p=>p.d===partnerDate))partnerDate='';
 other.value=partnerDate;
 const board=el('div','orbit'),detail=el('div','stack'),best=el('div','stack');
 box(row(prev,el('strong','gold',dateLabel(focus,{month:'long',year:'numeric'})),next),goal,other,week,board,
 hint('Oben steht das Datum, darunter deine Tageszahl. Gold markiert passende Tage. Ein Punkt steht für einen Journaleintrag.'),detail);
 box(el('h3','','Passende Tage im Monat'),best);
 if(!people.length)box(hint('Für gemeinsame Vorschläge kannst du eine Person in deinem Kreis speichern.'),button('Mein Kreis',()=>goDay(focus,'Mein Kreis')));
 function drawMonth(){
  goalName=goal.value;partnerDate=other.value;onlyWeekend=week.control.checked;
  const list=rank(birth,partnerDate,dates[0],dates[dates.length-1],goalName,onlyWeekend,false,true);
  const hits=list.filter(x=>x.score>=(partnerDate?4:2));
  board.replaceChildren();best.replaceChildren();detail.replaceChildren();
  for(const day of ['Mo','Di','Mi','Do','Fr','Sa','So'])board.append(el('span','',day));
  for(const d of grid){
   if(!d){board.append(el('span'));continue}
   const n=cycle(birth,d).t,hit=hits.some(x=>x.d===d),saved=!!entryFor(d);
   const cell=button(String(Number(d.slice(-2))),()=>{focus=d;drawMonth()},hit?'aligned':'');
   cell.append(el('small','',String(n)));
   if(saved)cell.classList.add('logged');
   cell.setAttribute('aria-label',dateLabel(d)+', Tageszahl '+n+(hit?', passend':'')+(saved?', Journal':''));
   pressed(cell,d===focus);board.append(cell);
  }
  const nums=[birth,...(partnerDate?[partnerDate]:[])].map(b=>cycle(b,focus).t);
  detail.append(el('strong','',dateLabel(focus)),hint(nums.map(n=>n+' · '+title(n)).join(' / ')),
   row(button('Tagesblick',()=>goDay(focus,'Tagesblick')),button(entryFor(focus)?'Eintrag lesen':'Ins Journal',()=>goDay(focus,'Journal')),button('Heute',()=>goDay(today(),'Monat'))));
  best.append(hint('Zielzahlen '+aims[goalName].join(' und ')+'. '+(partnerDate?'Beide Tageszahlen müssen passen.':'Deine Tageszahl muss passen.')+' Meisterzahlen zählen mit ihrer Grundzahl. Passende Welttage stehen zuerst.'));
  if(!hits.length)best.append(hint('Keine Treffer. Versuche einen anderen Anlass oder Monat.'));
  for(const x of hits)best.append(button(dateLabel(x.d,{weekday:'short',day:'numeric',month:'short'})+' · '+x.days.join(' & ')+' · Welt '+x.u,()=>goDay(x.d,'Tagesblick')));
 }
 goal.onchange=other.onchange=week.control.onchange=drawMonth;drawMonth();
}
function journal(){
 const date=input('Datum','date',focus);
 date.control.onchange=()=>{if(date.control.checkValidity()&&validDate(date.control.value))goDay(date.control.value,'Journal')};
 const n=cycle(birth,focus).t;
 const prompts=['Was hast du heute zum ersten Mal ausprobiert?','Wann hast du dich verstanden gefühlt?','Welche Idee möchtest du festhalten?','Was hat dir heute Struktur gegeben?','Was lief anders als erwartet?','Wem hast du heute etwas Gutes getan?','Welche Frage lässt dich nicht los?','Was war dir deine Zeit wert?','Was kannst du jetzt loslassen?'];
 const current=entryFor(focus);
 function write(){
  const d=focus,id=journalId(d);
  const [form,submit]=formFor(({body})=>{
   if(!body.trim())return error('Schreibe zuerst einen Gedanken auf.');
   const item=current?{...current,body:body.trim()}:{id,title:'Journal · '+dateLabel(d),cat:'Numerologie',body:body.trim(),source:'Eigenes Journal'};
   const own=current?state.own.map(x=>x.id===id?item:x):[item,...state.own];
   if(save({...state,own},'Journal gespeichert')){modal.close();renderCompass()}
  });
  form.append(field('Deine Gedanken','body',current?.body||'','textarea',true),submit);
  show(dateLabel(d),form);
 }
 const panel=box(date,el('h2','',n+' · '+title(n)),el('p','',prompts[root(n)-1]));
 if(current){const body=el('p','',current.body);body.style.whiteSpace='pre-wrap';panel.append(body)}
 panel.append(row(button(current?'Bearbeiten':'Gedanken festhalten',write,'primary'),button('Zum Monat',()=>goDay(focus,'Monat'))),hint('Lokal gespeichert, unter Entdecken sichtbar und in deiner Sicherung enthalten. Dort kannst du Einträge auch löschen.'));
 const history=state.own.filter(x=>/^journal:\d{4}-\d{2}-\d{2}$/.test(x.id)&&validDate(x.id.slice(8))&&x.id.slice(8)>='1800-01-01'&&x.id.slice(8)<'4000'&&x.id!==journalId(focus)).sort((a,b)=>b.id.localeCompare(a.id));
 if(!history.length)return;
 const filter=check('Nur Tageszahl '+n),list=el('div','stack');
 box(el('h3','','Andere Einträge'),filter,list);
 function refresh(){
  list.replaceChildren();
  for(const x of history){
   const d=x.id.slice(8),num=cycle(birth,d).t;
   if(filter.control.checked&&num!==n)continue;
   list.append(button(dateLabel(d)+' · '+num,()=>goDay(d,'Journal')),hint(x.body.slice(0,90)));
  }
  if(!list.childElementCount)list.append(hint('Bisher kein weiterer Eintrag mit dieser Tageszahl.'));
 }
 filter.control.onchange=refresh;refresh();
}
function numberFinder(){
 const from=input('Ab Datum','date',focus),target=input('Wunschzahl','number',String(lifeNumber(birth).number));
 target.control.min=1;target.control.max=999999999;target.control.step=1;
 const kind=el('select'),week=check('Nur Wochenenden'),out=el('div','stack');
 kind.setAttribute('aria-label','Zahlenart');
 for(const [k,label] of [['t','Persönlicher Tag'],['u','Welttag'],['both','Beide gleichzeitig'],['raw','Exakte Ziffernsumme']])kind.append(new Option(label,k));
 function search(){
  out.replaceChildren();
  const n=Number(target.control.value),d=from.control.value;
  if(!validDate(d)||!from.control.checkValidity()||!n||!target.control.checkValidity())return out.append(hint('Wähle ein Datum und eine positive ganze Zahl mit bis zu neun Ziffern.'));
  const exact=kind.value==='raw',v=exact?n:reduce(n);
  if(!exact)out.append(el('strong','gold',(v===n?'':n+' → ')+v+' · '+title(v)));
  const hits=numberDays(birth,d,v,kind.value,week.control.checked);
  out.append(hint(hits.length?'Gefundene Tage · '+hits.length:'Keine passenden Tage in diesem Zeitraum.'));
  const list=el('div','stack');out.append(list);
  let i=0;
  const more=button('Weitere Tage',page);
  function page(){
   for(const x of hits.slice(i,i+8))list.append(button(dateLabel(x.d,{weekday:'short',day:'numeric',month:'short',year:'numeric'})+' · Du '+x.t+' · Welt '+x.u,()=>goDay(x.d,'Tagesblick')));
   i+=8;more.hidden=i>=hits.length;
  }
  page();out.append(more);
 }
 box(el('h2','','Zahlenfinder'),hint('Suche ab deinem Startdatum bis zu 366 Tage. 11, 22 und 33 bleiben erhalten. Die exakte Summe zählt alle Ziffern des Datums ohne Reduktion.'),row(from,target),kind,week,out);
 for(const c of [from.control,target.control,kind,week.control])c.oninput=search;
 search();
}
function years(){
 let start=Number(focus.slice(0,4));
 const list=el('div','stack'),label=el('strong','gold');
 const prev=iconButton('Neun Jahre zurück',()=>draw(start-9),'left'),next=iconButton('Neun Jahre weiter',()=>draw(start+9),'right');
 box(el('h2','','Deine Jahreszyklen'),row(prev,label,next),hint('Dein persönliches Jahr beginnt hier im Januar. Das chinesische Zeichen gilt jeweils für den 1. Juli. Tippe auf ein Jahr für die Monatszahlen.'),button('Aktuelles Jahr',()=>draw(Number(today().slice(0,4)))),list);
 function draw(y){
  start=Math.max(1800,Math.min(3999,y));list.replaceChildren();
  const path=yearPath(birth,start);
  label.textContent=start+' bis '+path.at(-1).year;
  prev.disabled=start===1800;next.disabled=start>=3991;
  for(const {year,n,z} of path){
   const card=el('details'),months=el('div','cyclemonths');
   card.append(el('summary','',year+' · '+n+' · '+title(n)),hint((animals[z]||'?')+' · '+relation(animal(birth),z)));
   for(let m=1;m<=12;m++){
    const d=year+'-'+String(m).padStart(2,'0')+'-01';
    months.append(button(dateLabel(d,{month:'short'})+' '+cycle(birth,d).m,()=>goDay(d,'Monat')));
   }
   card.append(months);card.open=year===start;list.append(card);
  }
 }
 draw(start);
}
function compareNames(){
 const l=el('label','','Namen vergleichen'),text=el('textarea'),out=el('div','stack');
 text.rows=4;text.maxLength=800;text.placeholder='Ein Name pro Zeile';l.append(text);
 const life=lifeNumber(birth).number;
 text.oninput=()=>{
  out.replaceChildren();
  const lines=[...new Set(text.value.split(/\n/).map(x=>x.trim()).filter(Boolean))];
  for(const name of lines){
   const values=letters(name),n=reduce(values[0]);
   out.append(el('strong','gold',name+(n===life?' · Deine Lebenszahl':'')),hint(n?'Ausdruck '+n+' · '+title(n)+' · Seele '+(reduce(values[1])||'∅')+' · Persönlichkeit '+(reduce(values[2])||'∅'):'Keine lateinischen Buchstaben'));
  }
 };
 box(l,hint('Vergleiche Schreibweisen oder Firmennamen. ∅ bedeutet, dass passende Buchstaben fehlen.'),out);
}
const modes={'Tagesblick':daily,'Monat':monthly,'Jahre':years,'Zahlenfinder':numberFinder,'Journal':journal,'Matcher':matcher,'Mein Kreis':circle,'Namen':names,'GG33':sources,'Termine':finder,'Zeichen':compatibility,'Mode & Autos':styleGuide};
function renderCompass(){
 area.replaceChildren();$('modes').replaceChildren();
 if(!validBirth(birth)){
  $('signature').textContent='Für deine persönliche Deutung genügt dein Geburtsdatum.';
  box(el('h3','','Tagesblick, Termine, Zeichen und Stil'),hint('Vergleiche Geburtstage, entdecke passende Marken oder suche ein Datum für eine Hochzeit oder Gründung.'),button('Geburtsdatum eingeben',profile,'primary'));return;
 }
 $('signature').textContent='Lebenszahl '+lifeNumber(birth).number+' · Geburtstag '+Number(birth.slice(-2))+' · '+(animals[animal(birth)]||'Jahreszeichen nicht verfügbar');
 for(const name of Object.keys(modes)){
  const b=button(name,()=>{mode=name;renderCompass()});pressed(b,name===mode);$('modes').append(b);
 }
 modes[mode]();
}
window.addEventListener('hashchange',()=>{if(location.hash==='#kompass'&&['Journal','Monat'].includes(mode))renderCompass()});
let last=today();
function rollover(){const now=today();if(now!==last){if(focus===last&&mode==='Tagesblick'){focus=now;renderCompass()}last=now}}
document.addEventListener('visibilitychange',rollover);setInterval(rollover,60000);
renderCompass();
})();
