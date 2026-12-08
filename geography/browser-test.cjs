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
  // Simulate unavailable full atlas data. Never display Bethsaida or another place.
  const fallback=await browser.newPage({serviceWorkers:'block'});
  await fallback.route('**/geography/generated/context.json',r=>r.abort());
  await fallback.goto(base+'geography/nt.html?place='+romeLink.id+'&ref=acts.28.16&name=Rome');
  await fallback.getByRole('heading',{name:'Rome — map unavailable'}).waitFor({timeout:15000});
  assert(await fallback.locator('#panel').isHidden());
  console.log('Browser regression passed: reader opens Rome; wide zoom keeps Rome and regional elevation; missing data never substitutes a Galilee place');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
