const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const listeners={},spoken=[],buttons=[];
let cancelled=0,root;
function el(tag,cls,textContent){
 return {tag,cls,textContent,children:[],classList:{add(){},remove(){}},append(...nodes){this.children.push(...nodes)},setAttribute(){},focus(){},scrollTo(){}};
}
function button(text,click){const b=el('button','',text);b.click=click;buttons.push(b);return b}
const location={hash:'#zauber'};
const window={speechSynthesis:{speak(u){spoken.push(u);u.onstart()},getVoices(){return []},cancel(){cancelled++}},SpeechSynthesisUtterance:class{constructor(s){this.text=s}},addEventListener(k,f){listeners[k]=f}};
const document={body:{...el(),append(node){root=node}},addEventListener(k,f){listeners[k]=f}};
vm.runInNewContext(fs.readFileSync(__dirname+'/../zauber.js','utf8'),{window,document,location,button,el,setTimeout,clearTimeout,crypto:require("node:crypto").webcrypto});
assert.equal(spoken.length,0);
const cards=root.children[0].children;
assert.equal(cards.length,28);
for(const c of cards)assert(fs.existsSync(__dirname+'/../'+c.children[0].src));
buttons[0].click();assert.match(spoken[0].text,/Mondfaden/);
buttons[2].click();assert.match(spoken[1].text,/Schwelle/);assert.equal(cancelled,1);
spoken[0].onerror();assert.equal(buttons[0].textContent,'■ Ton aus');
buttons[1].click();assert.equal(spoken.length,3);
location.hash='#entdecken';listeners.hashchange();assert(root.hidden);assert.equal(cancelled,3);
console.log('OK: 28 cards, speech start, next, stale events, replay, exit');
location.hash='#tutorials';listeners.hashchange();
buttons[0].click();assert.match(spoken.at(-1).text,/Papierrad/);
const menu=root.children[1].children[1];
menu.value=menu.children.find(x=>x.textContent==='Grabovoi').value;
menu.onchange();assert.match(spoken.at(-1).text,/5, 2, 0, 7, 4, 1, 8/);
const draw=buttons.find(x=>x.textContent==='Ziel ziehen');
draw.click();assert.equal(draw.textContent,'Aufdecken');draw.click();assert.equal(draw.textContent,'Neu ziehen');
location.hash='#entdecken';listeners.hashchange();
