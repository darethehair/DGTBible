export function encodePhonemes(text,vocab){
 const chars=Array.from(String(text).trim().normalize('NFC'));
 if(!chars.length||chars.length>100)throw Error('Enter 1–100 phoneme symbols.');
 const unknown=[...new Set(chars.filter(c=>!Object.hasOwn(vocab,c)||vocab[c]===0))];
 if(unknown.length)throw Error('Unsupported symbols: '+unknown.join(' ')+'. Edit the phonemes; no silent substitution.');
 return [0,...chars.map(c=>vocab[c]),0];
}
// Piper uses its own vocabulary; start token and a pad, a pad after every
// phoneme, and an end token. Never silently replace or discard a phoneme.
export function encodePiper(text,map){
 const chars=Array.from(String(text).trim().normalize('NFD'));
 if(!chars.length||chars.length>100)throw Error('Enter 1–100 phoneme symbols.');
 const idsFor=c=>Array.isArray(map[c])&&map[c].length&&map[c].every(Number.isInteger);
 const missing=[...new Set(chars.filter(c=>!idsFor(c)||['_','^','
 const buf=new ArrayBuffer(44+samples.length*2),v=new DataView(buf);
 const str=(p,s)=>{for(let i=0;i<s.length;i++)v.setUint8(p+i,s.charCodeAt(i))};
 str(0,'RIFF');v.setUint32(4,buf.byteLength-8,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,samples.length*2,true);
 for(let i=0;i<samples.length;i++)v.setInt16(44+i*2,Math.round(Math.max(-1,Math.min(1,samples[i]))*32767),true);
 return new Blob([buf],{type:'audio/wav'});
}
].includes(c)))];
 if(missing.length)throw Error('Unsupported symbols: '+missing.join(' ')+'. Edit the phonemes; no silent substitution.');
 for(const c of ['_','^','
 const buf=new ArrayBuffer(44+samples.length*2),v=new DataView(buf);
 const str=(p,s)=>{for(let i=0;i<s.length;i++)v.setUint8(p+i,s.charCodeAt(i))};
 str(0,'RIFF');v.setUint32(4,buf.byteLength-8,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,samples.length*2,true);
 for(let i=0;i<samples.length;i++)v.setInt16(44+i*2,Math.round(Math.max(-1,Math.min(1,samples[i]))*32767),true);
 return new Blob([buf],{type:'audio/wav'});
}
])if(!idsFor(c))throw Error('Invalid Piper vocabulary.');
 const ids=[...map['^'],...map['_']];
 for(const c of chars)ids.push(...map[c],...map['_']);
 ids.push(...map['
 const buf=new ArrayBuffer(44+samples.length*2),v=new DataView(buf);
 const str=(p,s)=>{for(let i=0;i<s.length;i++)v.setUint8(p+i,s.charCodeAt(i))};
 str(0,'RIFF');v.setUint32(4,buf.byteLength-8,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,samples.length*2,true);
 for(let i=0;i<samples.length;i++)v.setInt16(44+i*2,Math.round(Math.max(-1,Math.min(1,samples[i]))*32767),true);
 return new Blob([buf],{type:'audio/wav'});
}
]);return ids;
}
export function wavBlob(samples,rate){
 const buf=new ArrayBuffer(44+samples.length*2),v=new DataView(buf);
 const str=(p,s)=>{for(let i=0;i<s.length;i++)v.setUint8(p+i,s.charCodeAt(i))};
 str(0,'RIFF');v.setUint32(4,buf.byteLength-8,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,samples.length*2,true);
 for(let i=0;i<samples.length;i++)v.setInt16(44+i*2,Math.round(Math.max(-1,Math.min(1,samples[i]))*32767),true);
 return new Blob([buf],{type:'audio/wav'});
}
