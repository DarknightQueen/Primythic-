(()=>{
const spells=[
 [4,'Traum','Mondfaden','Lege eine Hand auf dein Kissen.','Mond, zieh deinen Silberfaden','durch das Dunkel dieser Nacht.','Was ich träume, soll mir bleiben,','wenn der erste Vogel wacht.'],
 [1,'Schutz','An der Schwelle','Zeichne mit dem Finger einen Kreis in die Luft.','Kreis aus Licht um dieses Haus,','lass die schwere Unruh raus.','Wer in Frieden kommt, tritt ein.','Hier darf meine Stille sein.'],
 [8,'Loslassen','Der letzte Knoten','Öffne langsam deine geschlossene Hand.','Faden, den ich festgehalten,','gleite sacht aus meiner Hand.','Was sich löst, darf sich entfalten,','frei vom alten, engen Band.'],
 [0,'Neubeginn','Winternacht','Stell dir eine Spur im frischen Schnee vor.','Schnee bedeckt die alten Wege,','noch ist keine Spur zu sehn.','Wo ich meinen Fuss hinlege,','wird ein neuer Pfad entstehn.'],
 [9,'Wandel','Weiches Wachs','Reibe deine Handflächen aneinander.','Wachs wird weich in warmer Hand.','Was so starr wie Stein erschien,','findet eine neue Form.','Lass die alten Muster ziehn.'],
 [10,'Klarheit','Das Zeichen','Male ein einfaches Zeichen auf deine Handfläche.','Strich für Strich und Stein für Stein,','eine Frage lass ich ein.','Alles Laute darf verwehn,','bis ich sehe, was mir fehlt.'],
 [5,'Mut','Nachtflug','Ziehe die Schultern hoch und lass sie sinken.','Breite deine Flügel, Herz.','Über Dächern liegt der Wind.','Trag mich bis zum ersten Stern,','wo die weiten Wege sind.'],
 [15,'Freundlichkeit','Honigwort','Denk an jemanden, dem du etwas sagen möchtest.','Goldner Honig, Tropfen Licht,','wärme, was die Stimme spricht.','Meine Worte seien klar,','sanft im Klang und dennoch wahr.'],
 [12,'Wachstum','Smaragd','Stell dir einen grünen Keim unter der Erde vor.','Tief im Dunkeln ruht die Saat.','Keine Wurzel wächst in Eile.','Was ich heute angefangen,','nähre ich noch eine Weile.'],
 [13,'Erinnerung','Die leere Seite','Halte einen Gedanken in deinem Journal fest.','Tinte, fang den Augenblick,','hol ihn mir beim Lesen zurück.','Was im Strom der Zeit verrinnt,','findet hier ein Blatt und bleibt.'],
 [14,'Ruhe','Vier Ecken','Lass deinen Blick durch den Raum wandern.','Eine Ecke für die Stille,','eine für den Atemzug,','eine für das sanfte Licht.','In der vierten ruht der Tag.'],
 [19,'Abend','Abendsegen','Lege beide Hände locker in den Schoss.','Tag, ich gebe dich zurück,','deine Sorgen, auch dein Glück.','Sterne hüten nun die Zeit.','Für die Nacht bin ich bereit.']
];
const root=el('section','spellStage'),rail=el('div','spellRail'),top=el('div','spellTop'),bar=el('div','spellBar');
root.hidden=true;root.setAttribute('aria-label','Zaubersprüche');
rail.tabIndex=0;
const synth=window.speechSynthesis;
let index=0,enabled=false,utterance=null,timer,origin,prior,frame;
const count=el('span'),status=el('span','spellStatus');
status.setAttribute('role','status');
const speak=button('▶ Vorlesen',()=>{enabled=!enabled;read()},'primary');
const replay=button('↻',()=>{enabled=true;read()});
replay.setAttribute('aria-label','Nochmal vorlesen');
const next=button('↓ Weiter',()=>jump((index+1)%spells.length));
const prev=button('↑',()=>jump(index-1));prev.setAttribute('aria-label','Voriger Spruch');
const close=button('✕',()=>{location.hash=origin||'entdecken'});close.setAttribute('aria-label','Zurück zur Bibliothek');
top.append(close,el('strong','','PRIMYTHIC'),count);
bar.append(status,prev,speak,replay,next);
root.append(rail,top,bar);document.body.append(root);
const cards=spells.map(([id,theme,name,action,...lines],i)=>{
 const card=el('article','spellPage'),img=el('img'),copy=el('div','spellCopy');
 img.alt='';img.loading=i<2?'eager':'lazy';img.src='assets/seed'+id+'.webp';
 copy.append(el('span','spellTheme','✧  '+theme),el('h2','',name),el('p','spellAction',action),el('p','spellVerse',lines.join('\n')),el('small','','Primythic · Eigener Spruch'));
 card.append(img,copy);rail.append(card);return card;
});
function stop(){
 clearTimeout(timer);
 if(utterance){utterance=null;synth.cancel()}
}
function read(){
 stop();
 if(!synth||!window.SpeechSynthesisUtterance){
  enabled=false;speak.disabled=replay.disabled=true;status.textContent='Vorlesen ist in diesem Browser nicht verfügbar.';return;
 }
 speak.textContent=enabled?'■ Ton aus':'▶ Vorlesen';
 speak.setAttribute('aria-pressed',String(enabled));
 status.textContent='Nach oben wischen für den nächsten Spruch';
 if(!enabled||root.hidden)return;
 const u=new window.SpeechSynthesisUtterance(spells[index].slice(2).join(' '));
 utterance=u;u.lang='de-DE';u.rate=.9;
 const voice=synth.getVoices().find(v=>v.lang.toLowerCase().startsWith('de')&&v.localService);
 if(voice)u.voice=voice;
 function fail(){
  if(utterance!==u)return;
  enabled=false;read();status.textContent='Keine Stimme gestartet. Prüfe die deutsche Sprachausgabe.';
 }
 u.onerror=fail;
 u.onstart=()=>{if(utterance===u){clearTimeout(timer);status.textContent='Wische weiter, um den Spruch zu wechseln'}};
 u.onend=()=>{if(utterance===u){clearTimeout(timer);utterance=null;status.textContent='Wische weiter oder tippe auf ↻'}};
 timer=setTimeout(fail,6500);
 try{synth.speak(u)}catch{fail()}
}
function update(){
 count.textContent=(index+1)+' / '+cards.length;prev.disabled=index===0;
 next.textContent=index===cards.length-1?'Anfang':'↓ Weiter';
 read();
}
function jump(i){
 if(!cards[i])return;
 rail.scrollTo({top:cards[i].offsetTop,behavior:'instant'});
 index=i;update();
}
rail.onscroll=()=>{
 cancelAnimationFrame(frame);
 frame=requestAnimationFrame(()=>{
  if(root.hidden)return;
  const y=rail.scrollTop+rail.clientHeight/2;
  const i=cards.findIndex(c=>c.offsetTop+c.offsetHeight>y);
  if(i>=0&&i!==index){index=i;update()}
 });
};
root.onkeydown=e=>{
 if(e.key==='Escape')close.click();
 if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();jump(index+(e.key==='ArrowDown'?1:-1))}
};
function sync(e){
 if(location.hash==='#zauber'){
  if(!root.hidden)return;
  origin=e?new URL(e.oldURL).hash.slice(1):'';
  prior=document.activeElement;
  root.hidden=false;document.body.classList.add('watchSpells');
  jump(index);rail.focus({preventScroll:true});
 }else if(!root.hidden){
  enabled=false;stop();root.hidden=true;document.body.classList.remove('watchSpells');
  if(prior?.isConnected)prior.focus({preventScroll:true});
 }
}
function silence(){if(!root.hidden){enabled=false;read()}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()});
window.addEventListener('pagehide',silence);
window.addEventListener('hashchange',sync);sync();
})();
