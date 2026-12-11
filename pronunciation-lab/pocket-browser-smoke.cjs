const assert = require('node:assert/strict');
const {firefox} = require('playwright');
(async()=>{
 const browser=await firefox.launch({headless:true});
 const context=await browser.newContext();
 const page=await context.newPage();
 page.on('pageerror',e=>console.error('PAGE ERROR',e.message));
 page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(m.type(),m.text().slice(0,500));});
 page.on('requestfailed',r=>console.log('Request failed',r.url(),r.failure()?.errorText));
 const url='http://127.0.0.1:8765/pronunciation-lab/';
 async function ready(){
  await page.locator('#load').click();
  try{await page.waitForFunction(()=>document.querySelector('#speak').disabled===false,{},{timeout:240000});}
  catch(e){throw Error('Model load failed: '+await page.locator('#status').innerText()+' '+e.message)}
  assert.match(await page.locator('#status').innerText(),/Greek PocketTTS ready/);
 }
 async function speak(word,voice,cached=false){
  await page.locator('#word').fill(word);
  await page.locator('#pocket-voice').selectOption(voice);
  await page.locator('#speak').click();
  await page.waitForFunction(()=>!document.querySelector('#speak').disabled,{},{timeout:120000});
  const result=await page.locator('#result').innerText();
  assert.match(result,cached?/Cached recording/:/^\d+ ms · \d+\.\d+ seconds/);
  const data=await page.evaluate(async()=>{
   const u=document.querySelector('#audio').src;
   const b=await (await fetch(u)).arrayBuffer();
   const v=new DataView(b);
   return {bytes:b.byteLength,rate:v.getUint32(24,true),tag:new TextDecoder().decode(b.slice(0,4))};
  });
  assert.equal(data.tag,'RIFF');assert.equal(data.rate,24000);assert.ok(data.bytes>10000);
  console.log(JSON.stringify({word,voice,cached,result,...data}));
 }
 try{
  await page.goto(url);
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:30000});
  assert.equal(await page.locator('#engine').inputValue(),'pocket');
  await ready();
  await speak('ἀγάπη','eleni');
  assert.equal(await page.locator('#pocket-input').innerText(),'αγάπη');
  await speak('ἀγάπη','eleni',true);
  await speak('ἀγάπη','kostas');
  await page.waitForFunction(()=>document.querySelector('#audio-usage').textContent.includes('2 saved'));
  await context.setOffline(true);
  await page.reload({waitUntil:'load'});
  await ready();
  await speak('ἀγάπη','eleni',true);
  await page.locator('#remember-audio').uncheck();
  await speak('πνεῦμα','kostas');
  assert.equal(await page.locator('#pocket-input').innerText(),'πνεύμα');
  await page.locator('#clear-audio').click();
  await page.waitForFunction(()=>document.querySelector('#audio-usage').textContent.includes('0 saved'));
  async function verse(sampleIndex,rate){
   await page.locator('#verse-sample').selectOption(String(sampleIndex));
   await page.locator('#speak-verse').click();
   await page.waitForFunction(()=>!document.querySelector('#speak-verse').disabled,{},{timeout:180000});
   const result=await page.locator('#verse-result').innerText();
   assert.match(result,/Generated in \d+\.\d+ s · Audio \d+\.\d+ s · \d+\.\d+× real-time/);
   const data=await page.evaluate(async()=>{const b=await (await fetch(document.querySelector('#verse-audio').src)).arrayBuffer();const v=new DataView(b);return {rate:v.getUint32(24,true),seconds:(b.byteLength-44)/2/v.getUint32(24,true)}});
   assert.equal(data.rate,rate);assert.ok(data.seconds>2);
   console.log(JSON.stringify({verse:await page.locator('#verse-sample').locator('option:checked').innerText(),result,...data}));
   await page.waitForFunction(()=>document.querySelector('#audio-usage').textContent.includes('0 saved'));
  }
  await page.locator('#pocket-voice').selectOption('kostas');
  await verse(1,24000);
  await page.locator('#chapter-start').click();
  await page.waitForFunction(()=>document.querySelector('#chapter-status').textContent.includes('Playing 1 John 1:1'),{},{timeout:180000});
  await page.locator('#chapter-pause').click();
  await page.waitForFunction(()=>document.querySelector('#chapter-status').textContent.includes('Paused'));
  await page.locator('#chapter-pause').click();
  await page.locator('#chapter-next').click();
  await page.waitForFunction(()=>document.querySelector('#chapter-rows [aria-current=true] small')?.textContent==='1 John 1:2');
  await page.waitForFunction(()=>document.querySelector('#chapter-status').textContent.startsWith('Completed'),{},{timeout:300000});
  console.log('Greek chapter',await page.locator('#chapter-metrics').innerText());
  assert.match(await page.locator('#chapter-metrics').innerText(),/Played 9 \/ 10 · skipped 1/);
  await context.setOffline(false);
  await page.locator('#engine').selectOption('hebrew');
  await page.locator('#load').click();
  try{await page.waitForFunction(()=>!document.querySelector('#speak-verse').disabled,{},{timeout:240000});}catch(e){throw Error('Hebrew load failed: '+await page.locator('#status').innerText());}
  await verse(1,22050);
  await page.locator('#chapter-start').click();
  await page.waitForFunction(()=>document.querySelector('#chapter-status').textContent.startsWith('Completed'),{},{timeout:180000});
  console.log('Hebrew excerpt',await page.locator('#chapter-metrics').innerText());
  assert.match(await page.locator('#chapter-metrics').innerText(),/Played 4 \/ 4 · skipped 0/);
  await page.locator('#verse-text').fill('אוֹר');
  assert.equal(await page.locator('#verse-cue').inputValue(),'');
  console.log('PASS: Firefox words, two speakers, persistent cache, offline Greek reload and verse synthesis, Hebrew verse synthesis, uncached timing.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
