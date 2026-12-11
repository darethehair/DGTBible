import assert from 'node:assert/strict';
import {encodePhonemes,wavBlob} from './phonemes.mjs';
assert.deepEqual(encodePhonemes('ˈlo',{ 'ˈ':156,l:54,o:57}),[0,156,54,57,0]);
assert.throws(()=>encodePhonemes('ħ',{h:50}),/Unsupported symbols/);
const b=await wavBlob(Float32Array.of(.25,-.25),24000).arrayBuffer();
assert.equal(b.byteLength,48);assert.equal(new DataView(b).getUint32(24,true),24000);
console.log('Phoneme validation and WAV encoding passed');
