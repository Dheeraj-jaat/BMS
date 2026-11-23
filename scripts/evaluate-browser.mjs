import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createApp} from '../apps/command-center/server.mjs';
const require=createRequire(import.meta.url);
const {chromium}=require('playwright');
// Synthetic fixtures only; no user file or profile is read.
execFileSync('runtime/media-venv/bin/python',['-c',"from pathlib import Path; import runpy; f=runpy.run_path('tests/documents_test.py'); p=Path('runtime/test-documents'); p.mkdir(exist_ok=True); (p/'Cedar.pdf').write_bytes(f['pdf']()); (p/'Unicode.docx').write_bytes(f['docx']())"]);
const root=fs.mkdtempSync(path.join(os.tmpdir(),'aicore-real-browser-'));
const app=createApp({dataRoot:root});
await new Promise(r=>app.server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true});const page=await browser.newPage({viewport:{width:1440,height:1000}});
const errors=[];page.on('pageerror',e=>errors.push(e.message));const checks=[];
const passed=name=>{checks.push(name);console.log('PASS',name);};
try{
 await page.goto(`http://127.0.0.1:${app.server.address().port}/#${app.token}`);
 await page.locator('#try-guest').click();
 await page.locator('#message-input').fill('Draft survives model switching.');
 await page.locator('#model-select').selectOption('qwen3.5:4b-q4_K_M');
 await page.waitForFunction(()=>!document.querySelector('#model-select').disabled);
 assert.equal(await page.locator('#message-input').inputValue(),'Draft survives model switching.');passed('typing and model switch retain draft');
 await page.locator('#message-input').fill('What is 17 + 25? Reply with the number only.');
 await page.locator('#send').click();await page.locator('#message-input').fill('Next draft');
 await page.waitForSelector('.message.assistant',{timeout:120000});
 assert.match(await page.locator('.message.assistant').textContent(),/42/);assert.equal(await page.locator('#message-input').inputValue(),'Next draft');passed('Qwen3.5 real answer preserves next draft');
 await page.locator('.nav-item[data-view="files"]').click();
 for(const file of ['Cedar.pdf','Unicode.docx']){
  await page.locator('#import-file').setInputFiles(path.resolve('runtime/test-documents/'+file));
  await page.waitForFunction(name=>document.querySelector('#documents').textContent.includes(name),file+'.txt');
 }
 passed('real PDF and DOCX import through file chooser');
 await page.locator('#note-query').fill('Osaka');await page.locator('#search-notes button[type=submit]').click();
 await page.waitForFunction(()=>document.querySelector('#search-summary').textContent==='2 matching notes');passed('search extracted document content');
 await page.locator('.nav-item[data-view="chat"]').click();await page.locator('#message-input').fill('Where is the Cedar destination? Answer from the imported document with its citation.');await page.locator('#send').click();
 await page.waitForFunction(()=>document.querySelectorAll('.message.assistant').length===2,{},{timeout:120000});
 assert.match(await page.locator('.message.assistant').last().textContent(),/Osaka/);assert.match(await page.locator('.message.assistant').last().textContent(),/\[1\]/);passed('real cited answer from imported PDF');
 await page.locator('#export-format').selectOption('md');await page.locator('#export-chat').click();await page.waitForFunction(()=>document.querySelector('#notice').textContent.startsWith('Unencrypted conversation saved:'));
 const exported=fs.readdirSync(path.join(root,'exports')).find(n=>n.endsWith('.md'));assert.ok(exported);const transcript=fs.readFileSync(path.join(root,'exports',exported),'utf8');for(const source of app.vault.state.messages.at(-1).sources)assert.ok(transcript.includes(source.text));assert.ok(transcript.includes(app.vault.state.messages.at(-1).model));passed('real cited answer exports its exact source snapshot and model');

 await page.locator('#model-select').selectOption('studio:flux2-klein-4b');
 await page.locator('#media-preset').selectOption('fast');await page.locator('#media-seed').fill('42');
 await page.locator('#image-prompt').fill('A red ceramic mug on a blue wooden table, natural window light');
 const mediaResponse=page.waitForResponse(r=>r.url().endsWith('/api/media'),{timeout:180000}).catch(()=>null);
 const mediaRequest=page.waitForRequest(r=>r.url().endsWith('/api/media'),{timeout:10000});
 await page.locator('#generate-image').click();await mediaRequest;console.log('FLUX generation request received');
 const response=await mediaResponse;if(!response)throw new Error('FLUX response deadline exceeded');
 if(!response.ok())throw new Error('FLUX API: '+(await response.json()).error);
 await page.locator('#image-result').waitFor({state:'visible',timeout:180000});
 await page.waitForFunction(()=>document.querySelector('#generated-image').naturalWidth===512);passed('real FLUX preview in app');
 const original=await page.locator('#generated-image').getAttribute('src');
 await page.locator('[data-media-edit="rotate"]').click();
 await page.waitForFunction(()=>!document.querySelector('#undo-media').disabled);
 assert.notEqual(await page.locator('#generated-image').getAttribute('src'),original);
 await page.locator('#undo-media').click();await page.waitForFunction(src=>document.querySelector('#generated-image').getAttribute('src')===src,original);passed('real image rotate and undo');
 await page.locator('#model-select').selectOption('studio:z-image-turbo');assert.equal(await page.locator('#media-model').inputValue(),'z-image-turbo');assert.equal(await page.locator('#media-preset option:disabled').count(),0);passed('both verified Z-Image presets selectable');
 await page.screenshot({path:path.resolve('runtime/test-media/browser-creative-controls.png'),fullPage:true});
 await page.locator('#lock').click();await page.waitForFunction(()=>document.querySelector('#unlock-dialog').open);assert.equal(await page.locator('#generated-image').getAttribute('src'),null);passed('lock clears preview');
 assert.deepEqual(errors,[]);passed('no browser JavaScript errors');
 fs.writeFileSync('project/evidence/browser-creative-document-upgrade.json',JSON.stringify({at:new Date().toISOString(),checks,errors,environment:'Headless Chromium, isolated temporary profile, actual local models and parsers'},null,2));
} catch(error){console.log('Synthetic test status:',await page.locator('#notice').textContent());console.log('Controls:',await page.evaluate(()=>({kind:document.querySelector('#media-kind').value,model:document.querySelector('#media-model').value,preset:document.querySelector('#media-preset').value,valid:document.querySelector('#image-form').checkValidity(),disabled:document.querySelector('#generate-image').disabled})));console.error('UI verification failed:',error.message.replace(/http:\/\/127\.0\.0\.1:[^\s]+/g,'[local app]'));process.exitCode=1;}
finally{await browser.close();app.lock();app.server.closeAllConnections();await new Promise(r=>app.server.close(r));fs.rmSync(root,{recursive:true,force:true});}
