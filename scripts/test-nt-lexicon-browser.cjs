const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const ctx=await browser.newContext({viewport:{width:1200,height:900}});
  const page=await ctx.newPage();
  await page.goto('http://localhost:8765/#john.1.1');
  const word=page.locator('#greek .align-token[data-ids="w5"]'),box=page.locator('#quickWordInfo');
  await word.click();
  await box.locator('.lexicon-meaning').first().waitFor();
  assert.match(await box.locator('.lexicon-meaning').first().innerText(),/λ[όό]γος/i);
  const link=box.getByRole('link',{name:'Strong’s G3056',exact:true});
  assert.equal(await link.getAttribute('href'),'https://biblehub.com/greek/3056.htm');
  assert.equal(await link.getAttribute('target'),'_blank');
  await box.locator('.lexicon-definition summary').first().click();
  assert.ok(await box.locator('.lexicon-definition[open]>div').first().innerText());
  await box.getByRole('button',{name:'Close',exact:true}).click();
  // Ensure service worker completed the new cache, not merely in-memory fetch.
  await page.waitForFunction(async()=>!!navigator.serviceWorker.controller&&!!await caches.match(new URL('nt-lexicon.json',location.href).href)&&!!await caches.match(new URL('concordance-index.json',location.href).href),{},{timeout:90000});
  await ctx.setOffline(true);await page.reload({waitUntil:'domcontentloaded'});
  await word.click();await box.locator('.lexicon-meaning').first().waitFor();
  assert.match(await box.locator('.lexicon-meaning').first().innerText(),/λ[όό]γος/i);
  assert.ok(await box.getByRole('button',{name:'Find all related forms',exact:true}).count());
  console.log('Verified dictionary lookup, source attribution, external link and offline reload');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
