(()=>{
const search=$('dreamSearch'),only=$('lucidOnly'),list=$('dreamList');
function edit(d){
 const [form,submit]=formFor(v=>{
  if(!validDate(v.day)||!v.body.trim())return error('Bitte Datum und Traum eingeben.');
  const item={id:d?.id||newId(),day:v.day,title:v.title.trim(),body:v.body.trim(),tags:v.tags.trim(),lucid:lucid.checked};
  const dreams=d?state.dreams.map(x=>x.id===d.id?item:x):[item,...state.dreams];
  if(save({...state,dreams},'Traum gespeichert')){
   modal.close();search.value='';only.checked=false;renderDreams();
  }
 });
 const label=el('label','nightCheck'),lucid=el('input');
 lucid.type='checkbox';lucid.checked=!!d?.lucid;label.append(lucid,'Ich wusste, dass ich träume');
 form.append(field('Aufgewacht am','day',d?.day||dateKey(new Date()),'date',true),
 field('Was ist passiert?','body',d?.body,'textarea',true),field('Titel (optional)','title',d?.title),
 field('Symbole mit Komma trennen','tags',d?.tags),label,submit);
 if(d)form.append(button('Traum löschen',()=>{
  if(confirm('Diesen Traum wirklich löschen?')&&save({...state,dreams:state.dreams.filter(x=>x.id!==d.id)},'Traum gelöscht'))modal.close();
 },'danger'));
 show(d?'Traum bearbeiten':'Traum notieren',form);
}
function renderDreams(){
 list.replaceChildren();
 const tags=$('dreamTags'),counts=new Map();
 tags.replaceChildren();
 for(const d of state.dreams){
  for(const tag of new Set(d.tags.split(',').map(x=>x.trim().toLowerCase()).filter(Boolean)))counts.set(tag,(counts.get(tag)||0)+1);
 }
 for(const [tag,n] of [...counts].sort((a,b)=>b[1]-a[1]).slice(0,8)){
  tags.append(button(tag+' · '+n,()=>{search.value=search.value===tag?'':tag;renderDreams()}));
 }
 const q=normalize(search.value.trim());
 const results=state.dreams.filter(d=>(!only.checked||d.lucid)&&normalize([d.title,d.body,d.tags,d.day].join(' ')).includes(q)).sort((a,b)=>b.day.localeCompare(a.day));
 list.append(el('p','hint',!state.dreams.length?'Schon ein einziges Bild reicht für deinen ersten Eintrag.':results.length+' von '+state.dreams.length+' Einträgen'));
 for(const d of results){
  const card=el('details','panel'),summary=el('summary','',d.title||'Traum');
  summary.append(el('div','hint',dateLabel(d.day)+(d.lucid?' · Klartraum':'')));
  card.append(summary,el('p','',d.body));
  if(d.tags)card.append(el('p','gold',d.tags));
  card.append(button('Bearbeiten',()=>edit(d)));list.append(card);
 }
}
$('dreamAdd').onclick=()=>edit();$('dreamBackup').onclick=toolsMenu;
search.oninput=only.onchange=renderDreams;
document.addEventListener('librarychange',renderDreams);renderDreams();

const hz=$('toneHz'),mode=$('toneMode'),vol=$('toneVol'),duration=$('toneTime'),play=$('tonePlay'),status=$('toneState');
let active=null,starting=false;
const presetButtons=[174,285,396,417,432,528,639,741,852,963].map(n=>{
 const b=button(n+' Hz',()=>{hz.value=String(n);describe()});
 $('presets').append(b);return b;
});
function describe(){
 const n=Number(hz.value),delta=Number(mode.value);
 presetButtons.forEach(b=>pressed(b,b.textContent===n+' Hz'));
 $('toneInfo').textContent=!n||!hz.checkValidity()?'Wähle 40 bis 1500 Hz.':delta?'Links '+n+' Hz · Rechts '+Number((n+delta).toFixed(1))+' Hz · Differenz '+delta+' Hz':'Beide Ohren · '+n+' Hz';
}
function volume(){
 $('volText').textContent=vol.value+' %';
 if(active)active.level.gain.setTargetAtTime(Number(vol.value)*.001,active.ctx.currentTime,.035);
}
function lock(on){
 for(const control of [hz,mode,duration,...presetButtons])control.disabled=on;
 play.textContent=on?'Stopp':'Abspielen';
}
function stop(message='Gestoppt'){
 const a=active;active=null;
 if(a){
  clearInterval(a.tick);clearTimeout(a.limit);
  const now=a.ctx.currentTime;
  a.level.gain.setTargetAtTime(0,now,.012);
  setTimeout(()=>a.ctx.close().catch(()=>{}),90);
 }
 status.textContent=message;lock(false);
}
async function start(){
 if(active)return stop();
 if(starting)return;
 if(!hz.value||!hz.reportValidity()){describe();hz.focus();return}
 let ctx;
 try{
  starting=true;play.disabled=true;
  const Audio=window.AudioContext||window.webkitAudioContext;
  ctx=new Audio();
  await ctx.resume();
  if(location.hash!=='#frequenzen'){ctx.close();return}
  const seconds=Number(duration.value)*60,end=ctx.currentTime+seconds;
  const level=ctx.createGain(),envelope=ctx.createGain(),stereo=ctx.createChannelMerger(2);
  level.gain.value=Number(vol.value)*.001;
  envelope.gain.value=0;envelope.gain.setValueAtTime(0,ctx.currentTime);
  envelope.gain.linearRampToValueAtTime(1,ctx.currentTime+.4);
  envelope.gain.setValueAtTime(1,end-2);envelope.gain.linearRampToValueAtTime(0,end);
  stereo.connect(level);level.connect(envelope);envelope.connect(ctx.destination);
  const a={ctx,level};active=a;
  for(let i=0;i<2;i++){
   const osc=ctx.createOscillator();osc.frequency.value=Number(hz.value)+i*Number(mode.value);
   osc.connect(stereo,0,i);osc.start();osc.stop(end);
   osc.onended=()=>{if(active===a)stop('Timer beendet')};
  }
  lock(true);
  const until=Date.now()+seconds*1000;
  function tick(){
   if(active!==a)return;
   const s=Math.ceil((until-Date.now())/1000);
   if(s<=0)return stop('Timer beendet');
   status.textContent='Noch '+Math.floor(s/60)+' min '+pad(s%60)+' s';
  }
  a.tick=setInterval(tick,500);a.limit=setTimeout(()=>{if(active===a)stop('Timer beendet')},seconds*1000);tick();
 }catch{
  if(ctx&&!active)ctx.close().catch(()=>{});
  stop('Ton konnte nicht gestartet werden. Öffne Primythic in einem aktuellen Browser.');
 }finally{starting=false;play.disabled=false}
}
hz.oninput=mode.onchange=describe;vol.oninput=volume;play.onclick=start;describe();volume();
window.addEventListener('hashchange',()=>{if(active&&location.hash!=='#frequenzen')stop()});
window.addEventListener('pagehide',()=>{if(active)stop()});
})();
