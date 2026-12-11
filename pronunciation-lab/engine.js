let session,vocab,voice,encode;
const report=text=>postMessage({type:'status',text});
async function asset(cache,url){
 const hit=await cache.match(url);if(hit)return hit.arrayBuffer();
 report('Downloading '+url.split('/').at(-1)+' …');
 const response=await fetch(url);if(!response.ok)throw Error('Download failed: '+response.status);
 await cache.put(url,response.clone());return response.arrayBuffer();
}
onmessage=async e=>{
 try{const m=e.data;
  if(m.type==='load'){
   ({encodePhonemes:encode}=await import('./phonemes.mjs'));
   importScripts('./runtime/ort.wasm.min.js');
   ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=new URL('./runtime/',self.location.href).href;
   const cache=await caches.open(m.cacheName);
   const t=await asset(cache,m.base+'tokenizer.json');vocab=JSON.parse(new TextDecoder().decode(t)).model.vocab;
   voice=new Float32Array(await asset(cache,m.base+'voices/af_heart.bin'));
   const model=await asset(cache,m.base+m.modelPath);
   report('Loading model into WebAssembly…');
   session=await ort.InferenceSession.create(model,{executionProviders:['wasm']});
   if(!session.inputNames.includes('input_ids')||!session.inputNames.includes('style')||!session.inputNames.includes('speed'))throw Error('Unexpected model inputs');
   postMessage({type:'ready',text:'Neural model ready · cached locally · WASM CPU'});
  }else if(m.type==='speak'){
   if(!session)throw Error('Load voice first.');
   const ids=encode(m.phonemes,vocab),n=ids.length-2;
   if((n+1)*256>voice.length)throw Error('Voice style length out of range.');
   const start=performance.now();
   const result=await session.run({input_ids:new ort.Tensor('int64',BigInt64Array.from(ids,BigInt),[1,ids.length]),style:new ort.Tensor('float32',voice.slice(n*256,(n+1)*256),[1,256]),speed:new ort.Tensor('float32',Float32Array.of(m.speed),[1])});
   const samples=new Float32Array(result[session.outputNames[0]].data);
   if(!samples.length||!samples.every(Number.isFinite))throw Error('Invalid synthesized audio.');
   postMessage({type:'audio',samples:samples.buffer,ms:performance.now()-start},[samples.buffer]);
  }
 }catch(err){postMessage({type:'error',text:err.message||String(err)})}
};
