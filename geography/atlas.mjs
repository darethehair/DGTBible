import {Z,extent,local,contextExtent,clampAtlas,centeredAtlas,scaleBarKm,latitudeAt,tileRange,elevation,kmPerPixel} from './geometry.mjs';
const data=await fetch('./galilee.json').then(r=>{if(!r.ok)throw Error('Map data unavailable');return r.json()});
const $=id=>document.getElementById(id),svg=$('map'),NS='http://www.w3.org/2000/svg',b=extent(data.bounds);
const context=await fetch('./context.json').then(r=>{if(!r.ok)throw Error('Context unavailable');return r.json()}).catch(()=>null);
const outer=context?contextExtent([9,24,51,46],b):{x:0,y:0,w:b.w,h:b.h};
const params=new URLSearchParams(location.search),embedded=params.get('embed')==='1';
const requestedRef=params.get('ref')||'',validRef=/^(matthew|mark|luke|john)\.\d+\.\d+$/.test(requestedRef);
const returnLink=document.getElementById('returnReader');
if(validRef){returnLink.href='../#'+requestedRef;returnLink.textContent='Return to verse'}
if(embedded){returnLink.hidden=true;document.body.classList.add('embedded');for(const a of document.querySelectorAll('a')){a.target='_blank';a.rel='noopener'}}
let view={x:0,y:0,w:b.w,h:b.h}, selected=0, active=0, drag=null, moved=false;
function el(tag,attrs={},parent=svg){const e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);parent.append(e);return e}
function txt(parent,x,y,t,attrs={}){const e=el('text',{x,y,...attrs},parent);e.textContent=t;return e}
function path(rings){return rings.map(r=>r.map((p,i)=>{const [x,y]=local(p,b);return (i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)}).join(' ')+' Z').join(' ')}
el('rect',{x:outer.x,y:outer.y,width:outer.w,height:outer.h,fill:'#9fc3c6'});
if(context){
 for(const rings of context.land)el('path',{d:path(rings),fill:'#e7e4cf','fill-rule':'evenodd'});
 for(const rings of context.lakes)el('path',{d:path(rings),fill:'#9fc3c6','fill-rule':'evenodd'});
}
const localLand=el('rect',{x:0,y:0,width:b.w,height:b.h,fill:'#e7e4cf'});
const relief=el('image',{x:0,y:0,width:b.w,height:b.h,preserveAspectRatio:'none'});
el('path',{d:path(data.lake.coordinates),fill:'#9fc3c6',stroke:'#6a999e','stroke-width':1.3,'fill-rule':'evenodd','vector-effect':'non-scaling-stroke'});
const labels=el('g'),markers=el('g'),ornaments=el('g');
function apply(){svg.setAttribute('viewBox',[view.x,view.y,view.w,view.h].join(' '));const localScale=view.w<=b.w*2.5;localLand.style.display=localScale?'':'none';relief.style.display=localScale?'':'none';$('mapScale').textContent=view.w<=b.w*2.5?'Local · Galilee':view.w<=b.w*15?'Regional · Levant':'Wider biblical world';$('plus').disabled=view.w<=b.w/4*1.001;$('minus').disabled=view.w>=outer.w*.999;$('regional').disabled=!context;$('wide').disabled=!context;draw()}
function draw(){labels.replaceChildren();markers.replaceChildren();ornaments.replaceChildren();const s=view.w/b.w;
const zoomRatio=view.w/b.w;
if(context&&zoomRatio>2.5){
 for(const city of context.cities){
  if(zoomRatio<12&&city.scale!=='regional')continue;
  if(zoomRatio>=22&&city.scale==='regional'&&city.name!=='Jerusalem'&&city.name!=='Damascus')continue;
  const [x,y]=local(city.coordinates,b);if(x<view.x||x>view.x+view.w||y<view.y||y>view.y+view.h)continue;
  el('circle',{cx:x,cy:y,r:2.5*s,fill:'#52665b'},labels);
  txt(labels,x+5*s,y-4*s,city.name,{'font-size':11*s,fill:'#425b50','stroke-width':2.5*s});
 }
 const waters=[['Mediterranean Sea', [25,34]],['Black Sea',[34,43]],['Red Sea',[38,23.5]],['Persian Gulf',[50.5,27]]];
 for(const [name,p] of waters){const [x,y]=local(p,b);txt(labels,x,y,name,{'font-family':'Georgia,serif','font-style':'italic','font-size':14*s,'text-anchor':'middle',fill:'#315b65','stroke-width':2*s})}
}
const [lx,ly]=local([35.59,32.82],b);
if(zoomRatio<=2.5){
txt(labels,lx,ly-5*s,'Sea of Galilee',{fill:'#315b65','font-family':'Georgia,serif','font-style':'italic','font-size':19*s,'text-anchor':'middle'});
txt(labels,lx,ly+13*s,'Lake Tiberias',{fill:'#4d777e','font-family':'Georgia,serif','font-size':10*s,'text-anchor':'middle'});
}
for(const [i,p] of data.places.entries()){
 if(zoomRatio>2.5&&i!==selected)continue;
 const candidates=i===selected?(zoomRatio>2.5?[p.candidates[active]]:p.candidates):p.candidates.slice(0,1);
 candidates.forEach((c,index)=>{
 const j=zoomRatio>2.5&&i===selected?active:index;
 const [x,y]=local(c.coordinates,b),on=i===selected&&j===active,alt=j>0;
 const g=el('g',{class:'place',role:'button',tabindex:'0','aria-label':p.name+' — '+c.label},markers);
 const title=el('title',{},g);title.textContent=p.name+' — '+c.label+' ('+c.confidence+')';
 if(on)el('circle',{cx:x,cy:y,r:11*s,fill:'none',stroke:'#a34d37','stroke-width':1.5*s},g);
 el('circle',{cx:x,cy:y,r:(on?5.6:4.1)*s,fill:alt?'#fffdf4':on?'#a34d37':'#344d45',stroke:alt?'#a34d37':'#f9f5e7','stroke-width':1.7*s},g);
 if(!alt||on){const right=p.name==='Bethsaida';let dx=right?9:-9,dy=p.name==='Capernaum'?-10:4;
 if(on&&alt){dx=10;dy=14}
 txt(g,x+dx*s,y+dy*s,alt?c.label:p.name+(p.name==='Bethsaida'?' ?':''),{'font-family':'Georgia,serif','font-size':(on?16:13)*s,'font-weight':on?'bold':'normal',fill:on?'#863b27':'#263e38','text-anchor':dx>0?'start':'end','stroke-width':3*s})}
 g.addEventListener('click',()=>{if(!moved)select(i,j)});g.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(i,j)}})
 });
}
const x=view.x+16*s,y=view.y+view.h-20*s,lat=latitudeAt(b.y+y),km=scaleBarKm(view.w,lat),len=km/kmPerPixel(lat);
el('path',{d:'M '+x+' '+(y-4*s)+' V '+y+' H '+(x+len)+' V '+(y-4*s),stroke:'#324b43','stroke-width':1.5*s,fill:'none'},ornaments);
txt(ornaments,x+len/2,y-7*s,km+' km',{'font-size':10*s,'text-anchor':'middle',fill:'#324b43','stroke-width':2*s});
const nx=view.x+view.w-21*s,ny=view.y+19*s;
txt(ornaments,nx,ny,'N',{'font-size':12*s,'text-anchor':'middle',fill:'#324b43'});
el('path',{d:'M '+nx+' '+(ny+5*s)+' l '+(-5*s)+' '+(16*s)+' '+(5*s)+' '+(-4*s)+' '+(5*s)+' '+(4*s)+' Z',fill:'#324b43'},ornaments);
}
function select(i,j=0,focus=false){selected=i;active=j;renderDetails();if(focus){const [x,y]=local(data.places[i].candidates[j].coordinates,b);view=centeredAtlas([x,y],view.w,b,outer)}apply()}
function dom(tag,text,parent,cls){const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;parent.append(n);return n}
function renderDetails(){const list=$('places');list.replaceChildren();data.places.forEach((p,i)=>{const q=dom('button',p.name,list);q.setAttribute('aria-pressed',String(i===selected));q.onclick=()=>select(i,0,true);if(p.candidates.length>1)dom('span','?',q,'small')});
const p=data.places[selected],d=$('detail');d.replaceChildren();dom('div','Ancient place',d,'eyebrow');dom('h2',p.name,d);if(p.greek)dom('div',p.greek,d,'greek');
dom('p',p.candidates.length>1?'Multiple possible modern identifications. Select a candidate to see its position.':'The source dataset reports high agreement on this location.',d);
for(const [j,c] of p.candidates.entries()){const row=dom('div','',d,'candidate'),left=dom('div','',row);dom('strong',c.label,left);dom('div',c.confidence+' confidence',left,'note');const q=dom('button',j===active?'Selected':'Locate',row);q.onclick=()=>select(selected,j,true)}
if(p.refs.length){dom('div','Selected NT references',d,'eyebrow');for(const ref of p.refs){const a=dom('a',ref,d,'ref');const m=ref.match(/^(\w+) (\d+):(\d+)$/);a.href=m?'../#'+m[1].toLowerCase()+'.'+m[2]+'.'+m[3]:'../';if(embedded){a.target='_blank';a.rel='noopener'}a.title='Open '+ref+' in the Bible reader'}}
else dom('p','Regional context marker; no direct NT place-name verse association is assigned in this pilot.',d,'note');
const a=dom('a','OpenBible.info identification details ↗',d,'small');a.href='https://www.openbible.info/geo/ancient/'+p.id;if(embedded){a.target='_blank';a.rel='noopener'}
}
function zoom(k,fx=.5,fy=.5){const w=Math.max(b.w/4,Math.min(outer.w,view.w*k)),h=w*b.h/b.w;view=clampAtlas({x:view.x+(view.w-w)*fx,y:view.y+(view.h-h)*fy,w},b,outer);apply()}
$('plus').onclick=()=>zoom(.7);$('minus').onclick=()=>zoom(1/.7);$('reset').onclick=()=>{view=centeredAtlas(local(data.places[selected].candidates[active].coordinates,b),b.w,b,outer);apply()};$('regional').onclick=()=>{view=centeredAtlas(local([35.4,31.8],b),b.w*9,b,outer);apply()};$('wide').onclick=()=>{view={...outer};apply()};$('locate').onclick=()=>{view=centeredAtlas(local(data.places[selected].candidates[active].coordinates,b),Math.min(view.w,b.w),b,outer);apply()};$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await $('panel').requestFullscreen()}catch{ $('terrain').textContent='Full-screen display not supported.' }};
svg.addEventListener('wheel',e=>{e.preventDefault();const r=svg.getBoundingClientRect();zoom(e.deltaY>0?1.15:1/1.15,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)},{passive:false});
svg.addEventListener('pointerdown',e=>{if(e.button!==0)return;moved=false;drag={x:e.clientX,y:e.clientY,v:{...view},id:e.pointerId};if(!e.target.closest('.place'))svg.setPointerCapture(e.pointerId)});
svg.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>4)moved=true;if(!moved)return;svg.classList.add('drag');const r=svg.getBoundingClientRect();view=clampAtlas({x:drag.v.x-dx/r.width*drag.v.w,y:drag.v.y-dy/r.height*drag.v.h,w:drag.v.w},b,outer);apply()});
for(const event of ['pointerup','pointercancel','pointerleave'])svg.addEventListener(event,()=>{drag=null;svg.classList.remove('drag');if(event!=='pointerup')moved=false});
select(Math.max(0,data.places.findIndex(p=>p.id===params.get('place'))));
async function terrain(){
 const t=tileRange(b),w=(t.x1-t.x0+1)*256,h=(t.y1-t.y0+1)*256,c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d',{willReadFrequently:true}),jobs=[];
 for(let x=t.x0;x<=t.x1;x++)for(let y=t.y0;y<=t.y1;y++)jobs.push(new Promise((resolve,reject)=>{const img=new Image();img.crossOrigin='anonymous';img.onload=()=>{ctx.drawImage(img,(x-t.x0)*256,(y-t.y0)*256);resolve()};img.onerror=()=>reject(Error('Terrain tile unavailable'));img.src='https://s3.amazonaws.com/elevation-tiles-prod/terrarium/'+Z+'/'+x+'/'+y+'.png'}));
 await Promise.race([Promise.all(jobs),new Promise((_,reject)=>setTimeout(()=>reject(Error('Terrain timeout')),15000))]);
 const im=ctx.getImageData(0,0,w,h),a=im.data,z=new Float32Array(w*h);for(let i=0;i<z.length;i++)z[i]=elevation(a[4*i],a[4*i+1],a[4*i+2]);
 const meters=kmPerPixel(32.83)*1000;
 const palette=[[-220,[224,218,180]],[0,[218,222,181]],[250,[195,204,161]],[550,[200,190,150]],[950,[190,166,134]],[1600,[225,214,192]]];
 function color(v){let j=1;while(j<palette.length-1&&v>palette[j][0])j++;const [l,c1]=palette[j-1],[r,c2]=palette[j],f=Math.max(0,Math.min(1,(v-l)/(r-l)));return c1.map((x,k)=>x+(c2[k]-x)*f)}
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,dx=(z[y*w+Math.min(w-1,x+1)]-z[y*w+Math.max(0,x-1)])/(2*meters),dy=(z[Math.min(h-1,y+1)*w+x]-z[Math.max(0,y-1)*w+x])/(2*meters),light=(.55*dx+.55*dy+.78)/Math.hypot(1,dx*1.7,dy*1.7),shade=Math.max(.68,Math.min(1.22,1+(light-.78)*.75)),rgb=color(z[i]);for(let k=0;k<3;k++)a[4*i+k]=Math.min(255,rgb[k]*shade);a[4*i+3]=255}
 ctx.putImageData(im,0,0);const crop=document.createElement('canvas');crop.width=Math.ceil(b.w);crop.height=Math.ceil(b.h);crop.getContext('2d').drawImage(c,b.x-t.x0*256,b.y-t.y0*256,b.w,b.h,0,0,crop.width,crop.height);relief.setAttribute('href',crop.toDataURL('image/png'));$('terrain').textContent='Galilee shaded elevation · wider views use Natural Earth';
}
terrain().catch(()=>{$('terrain').textContent='Local elevation unavailable · showing source water and land geometry.'});
