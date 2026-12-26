const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
const controls={},events={},tones=[];
const el=()=>({value:'',append(){},replaceChildren(){},checkValidity:()=>true,reportValidity:()=>true});
const $=id=>controls[id]??=el();
const listeners={};
class AudioContext{
 currentTime=0;
 async resume(){}
 async close(){}
 createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(){}},connect(){}}}
 createChannelMerger(){return {connect(){}}}
 createOscillator(){const osc={frequency:{},connect(m,out,i){this.channel=i},start(){},stop(t){this.end=t}};tones.push(osc);return osc}
}
const location={hash:'#frequenzen'};
for(const [k,v] of Object.entries({toneHz:432,toneVol:12,toneMode:6,toneTime:5}))$(k).value=String(v);
vm.runInNewContext(fs.readFileSync(__dirname+'/../nacht.js','utf8'),{location,window:{AudioContext,addEventListener(k,f){listeners[k]=f}},document:{addEventListener(){}},state:{dreams:[]},normalize:x=>x,button:el,el,$,toolsMenu(){},pressed(){},pad:String,setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){}});
(async()=>{
 await $('tonePlay').onclick();
 assert.deepEqual(tones.map(o=>[o.frequency.value,o.channel,o.end]),[[432,0,300],[438,1,300]]);
 assert.equal($('tonePlay').textContent,'Stopp');
 tones[0].onended();assert.equal($('toneState').textContent,'Timer beendet');
 $('toneMode').value='0';await $('tonePlay').onclick();
 assert.deepEqual(tones.slice(2).map(o=>o.frequency.value),[432,432]);
 location.hash='#traeume';listeners.hashchange();assert.equal($('tonePlay').textContent,'Abspielen');
 console.log('OK: stereo routing, frequency, timer, exit');
})();
