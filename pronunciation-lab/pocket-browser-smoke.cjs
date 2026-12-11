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
  console.log('PASS: Firefox CPU synthesis, two speakers, persistent cache, offline model reload, new offline word and clear audio.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
