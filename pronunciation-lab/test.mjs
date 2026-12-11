import assert from 'node:assert/strict';
import {encodePhonemes,encodePiper,wavBlob} from './phonemes.mjs';
assert.deepEqual(encodePhonemes('ˈlo',{ 'ˈ':156,l:54,o:57}),[0,156,54,57,0]);
assert.throws(()=>encodePhonemes('ħ',{h:50}),/Unsupported symbols/);
const b=await wavBlob(Float32Array.of(.25,-.25),24000).arrayBuffer();
assert.equal(b.byteLength,48);assert.equal(new DataView(b).getUint32(24,true),24000);
const piper={'^':[1],'_':[0],'
:[2],'ˈ':[120],l:[24],o:[27]};
assert.deepEqual(encodePiper('ˈlo',piper),[1,0,120,0,24,0,27,0,2]);
assert.throws(()=>encodePiper('ħ',piper),/Unsupported symbols/);
assert.throws(()=>encodePiper('^',piper),/Unsupported symbols/);
console.log('Kokoro/Piper phoneme validation and WAV encoding passed');
