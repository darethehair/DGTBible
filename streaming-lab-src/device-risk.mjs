// Conservative heuristics, not a measurement of free WASM memory.
// DeviceMemory is coarse, rounded, and not supported by all browsers.
export function isMemoryError(message){return /bad_alloc|out of memory|memory allocation|cannot allocate|failed to allocate|memory access out of bounds|array buffer allocation|allocation failed/i.test(String(message));}
export function assessRisk({wasm=true,ram=null,ua='',cores=null,isolation=false,room=null,failed=false}={}){
 const reasons=[];let level='unknown';
 if(!wasm)return {level:'unsupported',heading:'Not supported — use prerecorded narration',reasons:['WebAssembly is unavailable.']};
 if(failed){level='high';reasons.push('This browser previously reported a memory allocation failure loading this model.');}
 if(ram!==null&&ram<=3){level='high';reasons.push('Reported RAM is 3 GB or less; this large neural model is at high risk of failing to initialize.');}
 // The SM-T500 is a tested failing device, when the browser still exposes
 // its model identifier. Reduced Android UA strings may hide that identifier.
 if(/\bSM-T500\b/i.test(ua)){level='high';reasons.push('This tablet model has failed our actual model-initialization test.');}
 if(room!==null&&room<300)reasons.push('Browser storage may be too limited to cache the model.');
 if(level!=='high'){
   if(ram!==null&&ram>=6&&isolation){level='promising';reasons.push('Reported memory and thread support look promising. Actual model loading and playback still need testing.');}
   else {level='unknown';reasons.push('The browser does not provide enough evidence to reliably predict available inference memory.');}
   if(!isolation)reasons.push('Without cross-origin isolation, inference is single-threaded and may be slower.');
   if(cores!==null&&cores<=2)reasons.push('Few reported logical CPUs; sustained speech generation may be slow.');
 }
 return {level,heading:level==='high'?'High risk of model initialization failure — prerecorded narration recommended':level==='promising'?'Looks promising — actual model test still required':'Uncertain suitability — actual model test needed',reasons};
}
