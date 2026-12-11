import {encodePhonemes,wavBlob} from './phonemes.mjs';
const $=id=>document.getElementById(id);
const samples={Greek:[['λόγος','Word','ˈloɣos'],['θεός','God','θeˈos'],['ἀγάπη','Love','aˈɣapi'],['Ἰησοῦς','Jesus','ieˈsus'],['ἐποίησεν','Made','eˈpiisen']],Hebrew:[['בְּרֵאשִׁית','Beginning','bəreˈʃit'],['אֱלֹהִים','God','ʔeloˈhim'],['בָּרָא','Created','baˈraʔ'],['שָׁלוֹם','Peace','ʃaˈlom'],['יִשְׂרָאֵל','Israel','jisraˈʔel']],Aramaic:[['מַלְכָּא','King','malˈka'],['אֱלָהּ','God','ʔeˈlah'],['דִּי','Who / that','di'],['שְׁמַיָּא','Heavens','ʃəmaˈja'],['מַלְכוּ','Kingdom','malˈku']]};
const HF='https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/resolve/1939ad2a8e416c0acfeecc08a694d14ef25f2231/';
const cacheName='dgt-pronunciation-model-v1',modelPath='onnx/model_quantized.onnx';
let worker,ready=false,busy=false,audioURL=null;
function select(row){$('word').value=row[0];$('phonemes').value=row[2];$('result').textContent='';}
function language(name){
 for(const b of $('languages').children)b.setAttribute('aria-pressed',String(b.textContent===name));
 $('samples').replaceChildren();
 for(const row of samples[name]){const b=document.createElement('button'),s=document.createElement('strong'),c=document.createElement('small');s.textContent=row[0];c.textContent=row[1];b.append(s,c);b.onclick=()=>select(row);$('samples').append(b)}
 select(samples[name][0]);
}
for(const name of Object.keys(samples)){const b=document.createElement('button');b.textContent=name;b.onclick=()=>language(name);$('languages').append(b)}language('Greek');
$('speed').oninput=()=>{$('rate').textContent=Number($('speed').value).toFixed(2)};
function setBusy(value){busy=value;$('load').disabled=value||ready;$('clear').disabled=value;$('speak').disabled=value||!ready}
function status(s){$('status').textContent=s}
async function shell(){
 if(!('serviceWorker' in navigator)){ $('offline').textContent='Offline shell unavailable in this browser.';return;}
 try{const reg=await navigator.serviceWorker.register('./sw.js',{scope:'./'});if(reg.scope!==new URL('./',location.href).href)throw Error('Wrong worker scope');await navigator.serviceWorker.ready;$('offline').textContent='Offline page registered; voice cache is separate.'}catch(e){$('offline').textContent='Offline shell registration failed: '+e.message}
}
void shell();
$('load').onclick=async()=>{
 if(busy||ready)return;setBusy(true);status('Initializing local engine…');$('progress').hidden=false;
 try{
  worker=new Worker(new URL('./engine.js',import.meta.url));
  worker.onmessage=e=>{
   const m=e.data;
   if(m.type==='status')status(m.text);
   if(m.type==='ready'){ready=true;setBusy(false);$('progress').hidden=true;status(m.text)}
   if(m.type==='audio'){if(audioURL)URL.revokeObjectURL(audioURL);audioURL=URL.createObjectURL(wavBlob(new Float32Array(m.samples),24000));$('audio').src=audioURL;$('result').textContent='Generated in '+m.ms.toFixed(0)+' ms · '+(m.samples.byteLength/4/24000).toFixed(2)+' seconds. No audio sent to a server.';setBusy(false);$('audio').play().catch(()=>{})}
   if(m.type==='error'){const wasReady=ready;setBusy(false);$('progress').hidden=true;if(wasReady)$('result').textContent=m.text;else{status(m.text);worker.terminate();worker=null}}
  };
  worker.onerror=e=>{ready=false;setBusy(false);$('progress').hidden=true;status('Engine error: '+e.message);worker?.terminate();worker=null};
  worker.postMessage({type:'load',base:HF,cacheName,modelPath});
 }catch(e){setBusy(false);$('progress').hidden=true;status(e.message)}
};
$('speak').onclick=()=>{if(!ready||busy)return;setBusy(true);$('result').textContent='Generating…';worker.postMessage({type:'speak',phonemes:$('phonemes').value,speed:Number($('speed').value)})};
$('clear').onclick=async()=>{if(busy)return;worker?.terminate();worker=null;ready=false;setBusy(false);try{await caches.delete(cacheName);status('Voice cache removed. Runtime and lab page retained.')}catch(e){status(e.message)}};
