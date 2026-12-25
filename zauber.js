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
const gateway=['Gateway Bericht','https://theclassifiedrecord.com/documents/malech-patent/gateway-process'];
const cia=['CIA · Rückblick auf Stargate','https://www.cia.gov/stories/story/ask-molly-did-cia-really-study-psychic-powers/'];
const codes=['The Tab · Zahlen aus sozialen Medien','https://thetab.com/2021/05/07/people-on-tiktok-are-sharing-cheat-codes-for-the-universe-so-you-can-manifest-your-life-uk-204394'];
const lessons=[
 [14,'Telekinese','Das Papierrad','Experiment · 5 Minuten','Falte ein kleines Papierquadrat entlang beider Diagonalen. Öffne es und balanciere die Mitte auf einer stumpfen Bleistiftspitze.','Beobachte es eine Minute ohne Absicht. Versuche dann eine Minute lang, es im Uhrzeigersinn zu drehen, ohne es zu berühren.','Wiederhole beides unter einer grossen Glasschüssel. Warte vorher, bis die Luft ruht. Wärme, Atem und Erschütterungen können das Papier bewegen.'],
 [6,'Telekinese','Richtung vorhersagen','Kontrollversuch · 10 Runden','Stelle das abgedeckte Papierrad auf eine feste Fläche. Filme es von oben.','Wirf vor jeder Runde eine Münze. Kopf bedeutet rechts, Zahl links. Notiere das Ziel und konzentriere dich 20 Sekunden darauf.','Halte auch Stillstand und falsche Richtungen fest. Vergleiche mit zehn Runden ohne Konzentration. Bewegung allein belegt keine Telekinese.'],
 [5,'Telepathie','Bilder senden','Zu zweit · 12 Runden','Vereinbart vier Motive. Berg, Meer, Wald und Stadt. Geht in getrennte Räume.','Die sendende Person lost pro Runde ein Motiv aus und stellt es sich 30 Sekunden lang vor. Die andere notiert ihre Wahl.','Vergleicht erst am Ende alle Antworten. Beim Raten sind im Mittel drei von zwölf Treffern zu erwarten.'],
 [13,'Telepathie','Farben empfangen','Zu zweit · 5 Minuten','Schreibt Rot, Blau, Grün und Gelb auf vier gleiche Zettel. Vereinbart jede halbe Minute eine neue Runde.','Eine Person zieht verdeckt, betrachtet die Farbe und legt den Zettel zurück. Die andere notiert in einem anderen Raum eine Farbe.','Tauscht nach zehn Runden die Rollen. Zählt nur exakt gleiche Farben. Einzelne Treffer können Zufall sein.'],
 [5,'Astralreise','Das silberne Seil','Geführte Vorstellung · 3 Minuten','Setz dich bequem hin und spüre deine Füsse. Stell dir über dir ein silbernes Seil vor.','Stell dir vor, wie deine Hände abwechselnd nach dem Seil greifen. Bleib körperlich sitzen und atme normal.','Lass das Bild verblassen. Öffne die Augen und benenne drei Dinge im Raum. Bei Unwohlsein sofort aufhören.'],
 [4,'Astralreise','Die Tür im Traum','Vor dem Schlafen · 2 Minuten','Stell dir eine vertraute Tür vor. Welche Farbe hat sie? Wie fühlt sich die Klinke an?','Öffne sie in Gedanken. Stell dir dahinter einen stillen Garten vor. Wähle ein Detail, das du morgen erinnern möchtest.','Notiere morgens deine Traumbilder. Das ist eine Fantasiereise. Sie belegt kein Verlassen des Körpers.'],
 [7,'CIA Akten','Gedankenbox','Gateway · US Army · 1983','Stell dir eine schwere Kiste mit einem Deckel vor. Wähle Material, Farbe und Grösse.','Gib jedem störenden Gedanken die Form eines kleinen Gegenstands. Lege die Gegenstände einzeln hinein und schliesse den Deckel.','Wende dich für eine Minute deinem Atem zu. Öffne die Kiste danach wieder und wähle eine Aufgabe für heute.'],
 [17,'CIA Akten','Lichthülle','Gateway · US Army · 1983','Stell dir einen Lichtpunkt über deinem Scheitel vor. Atme ruhig weiter.','Lass das Licht in deiner Vorstellung um dich herum bis zu den Füssen fliessen. Forme daraus eine leuchtende Hülle.','Betrachte die Hülle für drei Atemzüge und lass sie verblassen. Sie ist ein inneres Bild und bietet keinen körperlichen Schutz.'],
 [11,'CIA Akten','Fernwahrnehmung','Stargate · eigener Blindversuch','Tippe auf Ziel ziehen. Ein zufälliges Motiv bleibt verdeckt.','Skizziere zuerst Linien, Helligkeit und Formen. Lege dich dann auf ein Motiv fest. Mond, Knoten, Honig oder Buch.','Decke das Ziel auf. Zähle nur vorher notierte Treffer. Die CIA bewertete Fernwahrnehmung als zu unzuverlässig für den Einsatz.'],
 [18,'CIA Akten','Die Akte lesen','Quellenübung · 5 Minuten','Öffne unten den Rückblick der CIA. Suche nach der Auswertung von 1995.','Schreibe getrennt auf, was untersucht wurde, welche Ergebnisse berichtet wurden und wofür sie brauchbar waren.','Eine freigegebene Akte dokumentiert die Untersuchung. Sie bestätigt nicht automatisch die untersuchte Behauptung.'],
 [15,'Grabovoi','520 741 8','Symbol für unerwartetes Geld','Schreibe die Folge in drei Gruppen auf. Lies jede Ziffer langsam.','Stell dir einen konkreten Wunsch vor. Notiere daneben, wofür du das Geld verwenden würdest.','Wähle eine kleine reale Handlung, etwa eine offene Rückerstattung zu prüfen. Die Zahlen versprechen keinen Geldgewinn.'],
 [12,'Grabovoi','3856794','Symbol für romantische Liebe','Schreibe die Ziffern in einen Kreis. Fahre die Reihe langsam mit dem Finger nach.','Denke an drei Eigenschaften, die dir in einer Beziehung wichtig sind.','Notiere eine davon und wie du sie selbst zeigen möchtest. Die Folge beeinflusst keine anderen Menschen.'],
 [10,'Grabovoi','960745288','Symbol für Lernerfolg','Schreibe die Ziffern oben auf ein Blatt. Lies sie einmal einzeln.','Schliesse deine Unterlagen. Schreibe aus dem Gedächtnis drei Dinge auf, die du gerade gelernt hast.','Prüfe deine Antworten. Nutze die Folge als Startsignal für die nächste Lernrunde.'],
 [19,'Grabovoi','487042169','Symbol für Glück','Schreibe die Zahlenfolge langsam auf. Nimm dir für jede Ziffer einen Moment.','Erinnere dich an einen schönen Augenblick und beschreibe ein Geräusch, eine Farbe und einen Geruch.','Halte fest, was du davon morgen wiederholen kannst. Eine Wirkung der Zahlen selbst ist nicht belegt.'],
 [4,'Klartraum','Traumzeichen','Jeden Morgen · 2 Minuten','Notiere direkt nach dem Aufwachen drei Details aus deinem Traum.','Markiere nach einer Woche wiederkehrende Orte, Tiere oder Situationen.','Stell dir vor dem Einschlafen eines dieser Zeichen vor und sage dir, dass du es im Traum wiedererkennen möchtest.'],
 [8,'Pendeln','Mikrobewegungen','Experiment · 3 Minuten','Halte einen Faden mit einem leichten Ring über ein Blatt. Stütze deinen Ellenbogen ab.','Stelle dir zuerst eine Kreisbewegung und dann eine gerade Linie vor. Beobachte die Richtung des Rings.','Hänge den Faden zum Vergleich an einen festen Haken. Unbewusste Muskelbewegungen können ein Pendel lenken.']
];
const firstLesson=spells.length;
spells.push(...lessons);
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
const menu=el('select','spellMenu');
menu.setAttribute('aria-label','Thema wählen');
for(let i=0;i<spells.length;i++){
 if(i===0||i>=firstLesson&&spells[i][1]!==spells[i-1][1]){
  const opt=el('option','',i===0?'Zaubersprüche':spells[i][1]);opt.value=String(i);menu.append(opt);
 }
}
menu.onchange=()=>jump(Number(menu.value));
top.append(close,menu,count);
function blindTest(copy){
 const choices=['Mond','Knoten','Honig','Buch'];
 let target;
 const result=el('strong','gold');
 const draw=button('Ziel ziehen',()=>{
  if(target===undefined){
   target=choices[crypto.getRandomValues(new Uint8Array(1))[0]%4];
   result.textContent='Verdeckt';draw.textContent='Aufdecken';
  }else{
   result.textContent=target;target=undefined;draw.textContent='Neu ziehen';
  }
 });
 copy.append(rowForTest(draw,result));
}
function rowForTest(...nodes){const r=el('div','row');r.append(...nodes);return r}

bar.append(status,prev,speak,replay,next);
root.append(rail,top,bar);document.body.append(root);
const cards=spells.map(([id,theme,name,action,...lines],i)=>{
 const card=el('article','spellPage'),img=el('img'),copy=el('div','spellCopy');
 img.alt='';img.loading=i<2?'eager':'lazy';img.src='assets/seed'+id+'.webp';
 if(i>=firstLesson){
  card.classList.add('lesson');
  copy.append(el('span','spellTheme',theme+' · '+action),el('h2','',name));
  lines.forEach((line,j)=>copy.append(el('p','lessonStep',(j+1)+'. '+line)));
  if(name==='Fernwahrnehmung')blindTest(copy);
  const source=theme==='Grabovoi'?codes:theme==='CIA Akten'?(action.startsWith('Gateway')?gateway:cia):null;
  if(source){
   const link=el('a','lessonLink','Quelle · '+source[0]+' ↗');link.href=source[1];link.target='_blank';link.rel='noopener noreferrer';copy.append(link);
  }
  copy.append(el('small','','Eigene Übung · Keine belegte übernatürliche Wirkung'));
 }else copy.append(el('span','spellTheme','✧  '+theme),el('h2','',name),el('p','spellAction',action),el('p','spellVerse',lines.join('\n')),el('small','','Primythic · Eigener Spruch'));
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
 const u=new window.SpeechSynthesisUtterance(spells[index].slice(2).map((s,i)=>i===0&&/^\d/.test(s)?s.replace(/ /g,'').split('').join(', ')+'.':s).join(' '));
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
 menu.value=String(index<firstLesson?0:spells.findIndex((s,i)=>i>=firstLesson&&s[1]===spells[index][1]));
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
 if(['#zauber','#tutorials'].includes(location.hash)){
  if(!root.hidden)return;
  origin=e?new URL(e.oldURL).hash.slice(1):'';
  prior=document.activeElement;
  root.hidden=false;document.body.classList.add('watchSpells');
  jump(location.hash==='#tutorials'?firstLesson:0);rail.focus({preventScroll:true});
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
