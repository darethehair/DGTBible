// Run the exact existing browser detector on Pillow-resized RGBA pixels.
// The tiny canvas adapter only provides the pixels; no browser or AI.
import {readFileSync} from 'node:fs';
import {detectInk} from '../manuscript-engine/ink.mjs';
const [id,w,h,file]=process.argv.slice(2);
const pixels=readFileSync(file);
if(+w!==800||pixels.length!==+w*+h*4)throw Error('Invalid RGBA input');
globalThis.document={createElement:()=>({getContext:()=>({drawImage(){},getImageData(){return {data:pixels}}})})};
const start=performance.now();
try{
 const geometry=detectInk({naturalWidth:+w,naturalHeight:+h},id);
 console.log(JSON.stringify({geometry,detector_ms:performance.now()-start,full_rows:geometry.columns.filter(c=>c.rows?.length===49).length}));
}catch(e){console.log(JSON.stringify({error:e.message,detector_ms:performance.now()-start}));}
