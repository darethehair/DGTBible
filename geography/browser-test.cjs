const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const index=JSON.parse(fs.readFileSync('geography/generated/nt-index.json'));
const romeLink=index.verseLinks['acts.28.16'].find(l=>index.places[l.id].name==='Rome');
assert(romeLink);
const base='http://127.0.0.1:8765/';
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({serviceWorkers:'block'});
  await page.route('https://s3.amazonaws.com/**',r=>r.abort());
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'#acts.28.16');
  const mapLink=page.getByRole('link',{name:'Map: Rome',exact:true});
  await mapLink.waitFor({timeout:30000});
  const href=await mapLink.getAttribute('href');
  assert(href.includes(romeLink.id)&&href.includes('acts.28.16'));
  await mapLink.click();
  const frame=page.frameLocator('#geographyFrame');
  await frame.locator('#map[data-place-name="Rome"]').waitFor({timeout:20000});
  assert.equal(await frame.locator('#detail h2').textContent(),'Rome');
  assert(await frame.locator('#map .place').count()>0,'Rome marker must be in view');
  await frame.locator('#wideRelief[data-loaded="true"]').waitFor({state:'attached',timeout:20000});
  await frame.getByRole('button',{name:'Wide',exact:true}).click();
  assert(await frame.locator('#wideRelief').isVisible(),'Wide relief must be visible');
  assert(await frame.locator('#map .place').count()>0,'Rome marker must remain visible in wide view');
  await page.goto(base+'#acts.19.40');
  await page.waitForFunction(()=>document.querySelector('#studyPosition')?.textContent.includes('19:40'));
  assert.equal(await page.getByRole('link',{name:'Map: Rome',exact:true}).count(),0);
  await page.goto(base+'#revelation.1.11');
  const all=page.getByRole('link',{name:'Map: All places (7)',exact:true});await all.waitFor({timeout:30000});await all.click();
  await frame.locator('#map[data-place-name]').waitFor();
  await frame.locator('#wideRelief[data-loaded="true"]').waitFor({state:'attached',timeout:20000});
  const ids=await frame.locator('#map .place').evaluateAll(nodes=>[...new Set(nodes.map(n=>n.dataset.placeId))]);
  assert.equal(ids.length,7,'All seven churches should be visible together');
  assert.deepEqual(errors,[]);
  // Deterministic browser-level tile fixtures: exercise rendering without
  // burdening public map servers or relying on their availability in CI.
  const tile=await browser.newPage({viewport:{width:1200,height:900},serviceWorkers:'block'});
  const tileErrors=[];tile.on('pageerror',e=>tileErrors.push(e.message));
  // Generate a real 256x256 PNG with a constant Terrarium elevation.
  const terrainPng=await tile.evaluate(()=>{
    const c=document.createElement('canvas');c.width=c.height=256;
    const ctx=c.getContext('2d');ctx.fillStyle='rgb(128,100,0)';ctx.fillRect(0,0,256,256);
    return c.toDataURL('image/png').split(',')[1];
  });
  let allowTiles=true,terrainRequests=0,modernRequests=0;
  await tile.route('https://s3.amazonaws.com/**',async r=>{
    terrainRequests++;
    if(!allowTiles)return r.abort();
    await r.fulfill({status:200,contentType:'image/png',headers:{'access-control-allow-origin':'*'},body:Buffer.from(terrainPng,'base64')});
  });
  await tile.route('https://tile.openstreetmap.org/**',async r=>{
    modernRequests++;
    if(!allowTiles)return r.abort();
    await r.fulfill({status:200,contentType:'image/png',body:Buffer.from(terrainPng,'base64')});
  });
  await tile.goto(base+'geography/nt.html?place='+romeLink.id+'&ref=acts.28.16&name=Rome');
  await tile.locator('#map[data-place-name="Rome"]').waitFor();
  await tile.locator('#mapStyle').selectOption('terrain');
  await tile.getByRole('button',{name:'Local',exact:true}).click();
  await tile.waitForFunction(()=>document.querySelector('#terrain').textContent.includes('Detailed shaded terrain'),{},{timeout:30000});
  assert(terrainRequests>0,'Detailed terrain tiles must be requested');
  assert(await tile.locator('#map image[href^="data:image/png"]').count()>0,'Shaded tiles must be painted');
  const before=await tile.locator('#map').getAttribute('viewBox');
  await tile.getByRole('button',{name:'Zoom in'}).click();
  assert.notEqual(await tile.locator('#map').getAttribute('viewBox'),before);
  await tile.locator('#mapStyle').selectOption('modern');
  await tile.waitForFunction(()=>document.querySelector('#terrain').textContent.startsWith('Modern map ·'),{},{timeout:30000});
  assert(modernRequests>0,'Modern tiles must be requested');
  assert(await tile.locator('#map image[href^="https://tile.openstreetmap.org/"]').count()>0);
  const bounds=await tile.locator('#map').boundingBox();
  const priorPan=await tile.locator('#map').getAttribute('viewBox');
  await tile.mouse.move(bounds.x+bounds.width*.65,bounds.y+bounds.height*.4);
  await tile.mouse.down();await tile.mouse.move(bounds.x+bounds.width*.55,bounds.y+bounds.height*.45,{steps:5});await tile.mouse.up();
  assert.notEqual(await tile.locator('#map').getAttribute('viewBox'),priorPan,'Dragging must change the view');
  // Force a new modern zoom level while tile requests fail.
  allowTiles=false;
  await tile.getByRole('button',{name:'Wide',exact:true}).click();
  await tile.waitForFunction(()=>document.querySelector('#terrain').textContent.includes('fallback'),{},{timeout:30000});
  assert(await tile.locator('#wideRelief').isVisible(),'Bundled regional relief remains available after tile failure');
  await tile.setViewportSize({width:390,height:844});
  assert(await tile.locator('#map').isVisible(),'Atlas remains visible on mobile viewport');
  assert(await tile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Mobile atlas must not overflow horizontally');
  assert.deepEqual(tileErrors,[]);
  await tile.close();
  console.log('Detailed terrain, modern tiles, zoom, dragging, network fallback and mobile layout browser tests passed.');
  // Simulate unavailable full atlas data. Never display Bethsaida or another place.
  const fallback=await browser.newPage({serviceWorkers:'block'});
  await fallback.route('**/geography/generated/context.json',r=>r.abort());
  await fallback.goto(base+'geography/nt.html?place='+romeLink.id+'&ref=acts.28.16&name=Rome');
  await fallback.getByRole('heading',{name:'Rome — map unavailable'}).waitFor({timeout:15000});
  assert(await fallback.locator('#panel').isHidden());
  console.log('Browser regression passed: reader opens Rome; wide zoom keeps Rome and regional elevation; missing data never substitutes a Galilee place');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
