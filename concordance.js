/* Derived concordance; does not modify verse data or hover alignment. */
(() => {
 const panel=document.getElementById('wordStudy');
 const form=panel.querySelector('form'), query=panel.querySelector('#wordQuery'), kind=panel.querySelector('#wordKind');
 const status=panel.querySelector('#wordStatus'), choices=panel.querySelector('#wordChoices'), results=panel.querySelector('#wordResults'), more=panel.querySelector('#wordMore'), back=panel.querySelector('#wordBack');
 let indexPromise, searchGeneration=0, rows=[], offset=0, origin=null, catalog=null;
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/ς/g,'σ').trim();
 const word=s=>norm(s).match(/[^\W\d_]+/u); // Unicode token extraction uses the explicit letter class below.
 const tokens=s=>norm(s).match(/\p{L}+(?:[’']\p{L}+)*/gu)||[];
 function load(){
  if(!indexPromise) indexPromise=fetch('concordance-index.json').then(r=>{if(!r.ok)throw Error('Concordance index unavailable. Open the latest hosted version while online.');return r.json()}).then(d=>{if(d.schema!==1)throw Error('Unsupported concordance index');return d}).catch(e=>{indexPromise=null;throw e});
  return indexPromise;
 }
 function appendPage(){
  const end=Math.min(offset+40,rows.length);
  for(;offset<end;offset++){
   const [i,n]=rows[offset],[slug,ch,v,text]=catalog.refs[i];
   const li=document.createElement('li'), a=document.createElement('a');
   a.href='#'+slug+'.'+ch+'.'+v;a.textContent=(books.find(b=>b.slug===slug)?.name||slug)+' '+ch+':'+v;
   a.addEventListener('click',async e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();if(!origin)origin={slug:state.slug,ch:state.chapter,v:state.verse,mode:state.mode};back.hidden=false;setMode('study',false);await selectBook(slug,ch,v);document.getElementById('verseCard').scrollIntoView({block:'start'})});
   const p=document.createElement('p');p.textContent=text;
   li.append(a,document.createTextNode(n>1?' ('+n+' occurrences)':''),p);results.append(li);
  }
  more.hidden=offset>=rows.length;
 }
 function showRows(found,label){
  rows=found||[];offset=0;results.replaceChildren();status.textContent=label+' — '+rows.reduce((sum,r)=>sum+r[1],0)+' occurrences in '+rows.length+' verses.';appendPage();
 }
 async function search(){
  const generation=++searchGeneration, raw=query.value.trim(), mode=kind.value;
  choices.replaceChildren();results.replaceChildren();more.hidden=true;rows=[];offset=0;
  if(!raw){status.textContent='Enter a word or lexical ID.';return}
  status.textContent='Loading concordance…';
  try {
   const d=await load();if(generation!==searchGeneration)return;catalog=d;
   const parts=tokens(raw), key=parts.join('');
   if(mode!=='lexical'){
    if(parts.length!==1){status.textContent='Enter one word at a time.';return}
    showRows(d.indexes[mode][parts[0]],raw);return;
   }
   const code=raw.toUpperCase().match(/^G(\d{1,4})([A-Z]?)$/);
   let ids=[];
   if(code){const base='G'+code[1].padStart(4,'0');ids=Object.keys(d.lexical).filter(x=>code[2]?x.toUpperCase()===base+code[2]:x.toUpperCase()===base||x.toUpperCase().startsWith(base)&&x.length===6)}
   else if(parts.length===1)ids=[...new Set([...(d.greekIds[key]||[]),...(d.romanIds[key]||[])])];
   if(!ids.length){status.textContent='No verified lexical ID for this form. Try exact Greek or transliteration search.';return}
   const coverage=d.coverage, detail=' Lexical matches use verified source tokens only ('+coverage.lexical_tokens.toLocaleString()+' of '+coverage.greek_tokens.toLocaleString()+' Greek alignment tokens indexed).';
   for(const id of ids){
    const info=d.lexical[id],button=document.createElement('button');button.type='button';
    button.textContent=id+' · '+info.forms.slice(0,3).join(', ')+' — '+info.glosses.join(', ');
    button.onclick=()=>{showRows(d.indexes.lexical[id],id);status.textContent+=detail};choices.append(button);
   }
   if(ids.length===1){showRows(d.indexes.lexical[ids[0]],ids[0]);status.textContent+=detail}
   else status.textContent='Choose a lexical identifier; distinct identifiers are not automatically merged.'+detail;
  }catch(e){if(generation===searchGeneration)status.textContent=e.message}
 }
 form.addEventListener('submit',e=>{e.preventDefault();void search()});
 more.onclick=appendPage;
 back.onclick=async()=>{if(!origin)return;const o=origin;origin=null;back.hidden=true;setMode(o.mode,false);await selectBook(o.slug,o.ch,o.v)};
 // Explicit right-click / keyboard shortcut leaves ordinary hover and tap unchanged.
 function useToken(el){
  const container=el.closest('#greek,#translit,#english,#literal,.cv-greek,.cv-translit,.cv-dgt,.cv-literal');
  if(!container)return false;
  kind.value=container.matches('#greek,.cv-greek')?'greek':container.matches('#translit,.cv-translit')?'roman':'english';
  const words=tokens(el.textContent);if(words.length!==1)return false;
  query.value=el.textContent.trim();panel.open=true;panel.scrollIntoView({block:'start'});void search();return true;
 }
 document.addEventListener('contextmenu',e=>{const el=e.target.closest?.('.align-token,.unaligned-token');if(el&&useToken(el))e.preventDefault()});
 document.addEventListener('keydown',e=>{if(e.altKey&&e.key.toLowerCase()==='w'){const el=document.activeElement.closest?.('.align-token,.unaligned-token');if(el&&useToken(el))e.preventDefault()}});
 document.addEventListener('click',e=>{const el=e.target.closest?.('.align-token,.unaligned-token');if(e.shiftKey&&el)useToken(el)});
})();
