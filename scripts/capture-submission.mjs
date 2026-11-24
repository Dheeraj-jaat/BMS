// Capture the real application with synthetic college-demo content and actual local inference.
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import assert from 'node:assert/strict';import {createRequire} from 'node:module';
import {createApp} from '../apps/command-center/server.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const out=path.resolve('../BMS_Submission/assets');fs.mkdirSync(out,{recursive:true});
const root=fs.mkdtempSync(path.join(os.tmpdir(),'bms-submission-'));const app=createApp({dataRoot:root});
await new Promise(r=>app.server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true});const page=await browser.newPage({viewport:{width:1440,height:1000},deviceScaleFactor:1.5});const errors=[],captures=[];page.on('pageerror',e=>errors.push(e.message));
async function shot(name,description){await page.evaluate(y=>window.scrollTo(0,y),/^(06|07)/.test(name)?500:0);await page.screenshot({path:path.join(out,name+'.png')});captures.push({file:name+'.png',description});console.log('Captured',name);}
try{
 await page.goto(`http://127.0.0.1:${app.server.address().port}/#${app.token}`);await page.locator('#try-guest').click();await page.locator('#locked-banner').waitFor({state:'hidden'});
 await page.locator('.nav-item[data-view="home"]').click();await shot('01-overview','Actual BMS overview in a synthetic temporary session.');
 await page.locator('.nav-item[data-view="files"]').click();
 await page.locator('#import-file').setInputFiles({name:'BMS Project Overview.md',mimeType:'text/markdown',buffer:Buffer.from('# BMS Project Overview\n\nBMS stands for Built in Management System. The project team is Divyan Choudhary (23bcon1995) and Nikhil Sharma (23bcon1996), Semester 7, JECRC University.\n\nThe local workspace combines AI chat, document research and a creative studio. Five text models support conversation, coding and creative writing. Five creative models support images, music and short videos.\n\nThe application supports named conversations, text and Markdown notes, plain-text extraction from PDF and DOCX, local search, cited answers, encrypted saved profiles and backup restore. Media exports are unencrypted. The project does not enforce network isolation or run generated code.')});
 await page.waitForFunction(()=>document.querySelector('#documents').textContent.includes('BMS Project Overview.md'));await shot('02-knowledge','Actual imported synthetic project note; no private student documents.');
 await page.locator('.nav-item[data-view="chat"]').click();await page.locator('#message-input').fill('From the imported project overview, what does BMS stand for, who built it and what are its three main capabilities? Keep the answer brief and cite the note.');await page.locator('#send').click();await page.locator('.message.assistant').waitFor({timeout:120000});
 assert.match(await page.locator('.message.assistant').textContent(),/\[1\]/);await shot('03-chat','Real Qwen response using the imported project note, with a source citation.');
 await page.locator('.nav-item[data-view="models"]').click();await shot('04-models','Actual installed model catalogue and runtime status.');
 await page.locator('.nav-item[data-view="security"]').click();await shot('05-privacy','Actual encryption, permission and recovery information; temporary guest has no backup.');
 for(const m of [{id:'flux2-klein-4b',preset:'fast',seed:'42',prompt:'A red ceramic mug on a blue wooden table, natural window light',file:'06-image',el:'generated-image'},{id:'ltx-video-2b',preset:'fast',seed:'17',prompt:'A paper boat floating on calm water',file:'07-video',el:'generated-video'}]){
  // Resolve the LTX catalogue ID rather than assuming a shortened alias.
  let id=m.id;if(m.file==='07-video'){id=await page.locator('#model-select option').evaluateAll(opts=>opts.find(o=>o.textContent.includes('LTX Video')).value.replace('studio:',''));}
  await page.locator('#model-select').selectOption('studio:'+id);await page.locator('#media-preset').selectOption(m.preset);await page.locator('#media-seed').fill(m.seed);await page.locator('#image-prompt').fill(m.prompt);
  const done=page.waitForResponse(r=>r.url().endsWith('/api/media'),{timeout:300000});await page.locator('#generate-image').click();console.log('Generating',m.file);const response=await done;assert.equal(response.status(),200);
  await page.locator('#image-result').waitFor({state:'visible',timeout:15000});await page.waitForFunction(id=>{let e=document.getElementById(id);return id==='generated-image'?e.naturalWidth>0:e.readyState>=2;},m.el);
  if(m.el==='generated-video'){await page.locator('#generated-video').evaluate(v=>{v.currentTime=1;});await page.waitForFunction(()=>document.querySelector('#generated-video').currentTime>=0.9);}
  await shot(m.file,'Actual '+id+' generation displayed by BMS; prompt and controls are unchanged.');
 }
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'screenshots.json'),JSON.stringify({at:new Date().toISOString(),method:'Unmodified page screenshots from isolated real BMS app; local inference, synthetic public demo content, no mocked responses',captures,errors},null,2));
}finally{await browser.close();app.lock();app.server.closeAllConnections();await new Promise(r=>app.server.close(r));fs.rmSync(root,{recursive:true,force:true});}
