"""Build a lab-only player from the reviewed reader and shared streaming source.
Fail on upstream drift instead of silently publishing a partial integration.
"""
from pathlib import Path
import sys

root = Path(__file__).resolve().parents[1]
web = Path(sys.argv[1])
lab = root / 'gui-lab'


def change(source, before, after, count=1):
    if source.count(before) != count:
        raise ValueError(f"Review PocketTTS adapter for changed source: {before}")
    return source.replace(before, after)


# Keep the standalone lab's own document and model URL when it runs directly.
entry = web / 'src/dgt-stream.js'
stream = (root / 'streaming-lab-src/dgt-stream.js').read_text()
stream = change(stream, 'id=>document.getElementById(id)',
                'id=>(document.getElementById("pocketHost")?.shadowRoot ?? document).getElementById(id)')
stream = change(stream, "new URL('./ort/',location.href)",
                "new URL(document.getElementById('pocketHost')?'./streaming-lab/ort/':'./ort/',location.href)")
entry.write_text(stream + '\n' + (lab/'pocket-bridge.js').read_text())

# Only the experimental page loads this derived file. The production player,
# registry, plan and audio download catalogues keep their existing behaviour.
s = (root/'audio-player.js').read_text()
# Dynamic imports resolve against the generated player, one directory below
# the original. Both model initialization and verse synthesis import this file.
s = change(s, "const {greekSpeech}=await import('./live-greek.mjs');",
           """const {greekSpeech}=await import('../live-greek.mjs').catch(()=>{
     throw Error('Greek speech module unavailable. Reload the reader and try again.');
    });""", 2)
s = change(s, 'const liveFiles=new Map();', 'const liveFiles=new Map(), englishFiles=new Map();')
s = change(s, 'if(id===LIVE_GREEK.id){','if(isLabLive(id)){')
s = change(s, "liveFiles.set(key,'live:'+key);", "liveFiles.set(key,'live:'+key);englishFiles.set(key,'english:'+key);")
s = change(s, 'files:slot=>slot===LIVE_GREEK.id?', 'files:slot=>slot===POCKET_ID?englishFiles:slot===LIVE_GREEK.id?')
s = change(s, "if(file.startsWith('live:')){","const english=file.startsWith('english:');if(english||file.startsWith('live:')){")
s = change(s, "file.slice(5)", "file.slice(file.indexOf(':')+1)")
s = change(s, '?.greek;', "?.[english?'dgt':'greek'];")
s = change(s, "if(!text)throw Error('Greek verse unavailable');",
           """if(!text)throw Error('Verse unavailable');
    if(english)return {kind:'ready',blob:await pocketReader.speak(text,controller.signal)};""")
s = change(s, 'Greek chapter unavailable', 'Chapter unavailable')
s = change(s, "const preferred=narrator.value||localStorage.getItem('dgt-audio-narrator');",
           "const preferred=narrator.value||localStorage.getItem('lab-narrator')||localStorage.getItem('dgt-audio-narrator');")
s = change(s, "narrator.value=registry.get(preferred)?preferred:'02';",
           """narrator.add(new Option('English — live PocketTTS',POCKET_ID));
  narrator.value=preferred===POCKET_ID||registry.get(preferred)?preferred:'02';""")
s = change(s,"localStorage.setItem('dgt-audio-narrator'", "localStorage.setItem('lab-narrator'")
s = change(s, 'if(narrator.value===LIVE_GREEK.id)availability',
           """if(narrator.value===POCKET_ID)availability.textContent=count.toLocaleString()+' verses · live English · first download ~179 MB';
   else if(narrator.value===LIVE_GREEK.id)availability""")
s = change(s, 'const format=narrator.value===LIVE_GREEK.id?', 'const format=isLabLive(narrator.value)?')
s = change(s, 'const live=narrator.value===LIVE_GREEK.id;', 'const live=isLabLive(narrator.value);')
s = change(s, "if(live){message='Loading Greek speech model…';",
           """if(narrator.value===POCKET_ID){
    await pocketReader.ready(text=>{if(tick===request){message=text;render()}},()=>tick===request);
    if(tick!==request)return;
   }else if(live){message='Loading Greek speech model…';""")
s = change(s, 'Greek synthesis failed.', 'Speech synthesis failed.')
s = change(s,'[0.5,0.75,1,1.25,1.5,1.75,2]', '[0.5,0.65,0.75,0.8,0.9,1,1.1,1.25,1.5,1.75,2]')
s = change(s,"localStorage.setItem('dgt-audio-rate',rate.value);",
           "localStorage.setItem(labRateKey(narrator.value),rate.value);")
s = change(s, 'autoScroll.checked=localStorage', '''function applyLabRate(){
  const saved=localStorage.getItem(labRateKey(narrator.value))||localStorage.getItem('dgt-audio-rate');
  rate.value=rates.includes(Number(saved))?saved:'1';
  element('pocketSettings').hidden=narrator.value!==POCKET_ID;
 }
 applyLabRate();
 autoScroll.checked=localStorage''')
s = change(s, 'narrator.onchange=()=>{', 'narrator.onchange=()=>{applyLabRate();')
s = change(s, 'narrator.value=slot;', 'narrator.value=slot;applyLabRate();')
s = change(s, 'narratorOptions();\n  if(previous', 'narratorOptions();applyLabRate();\n  if(previous')
(lab/'player.generated.js').write_text(s)
