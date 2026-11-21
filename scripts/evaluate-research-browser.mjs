import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createApp} from '../apps/command-center/server.mjs';
import {MODELS,MODEL} from '../packages/model-router/router.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'aicore-research-ui-'));
const code='  print("🌸")\n<img src="https://invalid.test/pixel">\n';
const answer='Osaka [1].\n```python\n'+code+'```\nReview this code before using it.';
const app=createApp({dataRoot:root,status:async(_,id=MODEL)=>({available:true,connected:true,model:id,models:MODELS.map(m=>({...m,available:true}))}),infer:async()=>answer,imageHealth:()=>null,mediaHealth:()=>[]});
await new Promise(r=>app.server.listen(0,'127.0.0.1',r));
const base=`http://127.0.0.1:${app.server.address().port}`;
const browser=await chromium.launch({headless:true}),context=await browser.newContext({permissions:['clipboard-read','clipboard-write'],viewport:{width:1440,height:1000}}),page=await context.newPage();
const errors=[],checks=[];page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
const passed=name=>{checks.push(name);console.log('PASS',name);};
const exports=()=>fs.existsSync(path.join(root,'exports'))?fs.readdirSync(path.join(root,'exports')):[];
async function exported(click){const before=exports();await click();await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('Unencrypted'));for(let i=0;i<50;i++){const found=exports().find(n=>!before.includes(n));if(found)return fs.readFileSync(path.join(root,'exports',found),'utf8');await new Promise(r=>setTimeout(r,20));}throw new Error('Export did not create a file');}
try{
 await page.goto(base+'/#'+app.token);await page.locator('#try-guest').click();
 await page.locator('.nav-item[data-view="files"]').click();await page.locator('#new-note').click();await page.locator('#note-name').fill('Cedar.md');
 const note='Cedar destination: Osaka 🌸.\n<script>throw new Error("bad")</script>\n';await page.locator('#note-text').fill(note);
 assert.equal(await page.locator('#export-note').isDisabled(),true);await page.locator('#save-note').click();await page.waitForFunction(()=>!document.querySelector('#export-note').disabled);
 assert.equal(await exported(()=>page.locator('#export-note').click()),note);passed('saved note export preserves exact UTF-8 text');
 await page.locator('#note-text').fill(note+'unsaved draft');assert.equal(await page.locator('#export-note').isDisabled(),true);
 await page.locator('#close-note').click();await page.locator('.nav-item[data-view="chat"]').click();await page.locator('#message-input').fill('What is the Cedar destination?');await page.locator('#send').click();await page.locator('.message.assistant').waitFor();
 assert.equal(await page.locator('.message.assistant img').count(),0);assert.equal(await page.locator('.code-block code').textContent(),code);passed('code displays literally; embedded HTML never renders');
 await page.getByRole('button',{name:'Copy code',exact:true}).click();assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),code);
 await page.getByRole('button',{name:'Copy answer',exact:true}).click();assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),answer);passed('answer and code copy preserve Unicode and indentation');
 await page.evaluate(()=>Object.defineProperty(navigator.clipboard,'writeText',{configurable:true,value:()=>Promise.reject(new Error('denied'))}));await page.getByRole('button',{name:'Copy code',exact:true}).click();await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('Clipboard access was blocked'));assert.equal(await page.locator('.code-block code').textContent(),code);passed('clipboard denial leaves answer available');
 await page.locator('#message-input').fill('Keep this draft');
 for(const format of ['md','txt']){await page.locator('#export-format').selectOption(format);const text=await exported(()=>page.locator('#export-chat').click());assert.ok(text.includes('Osaka'));assert.ok(text.includes(MODEL));assert.ok(text.includes('Retrieved source [1]'));assert.ok(text.includes(note.trim()));}
 assert.equal(await page.locator('#message-input').inputValue(),'Keep this draft');passed('both transcript exports contain model and exact source without losing draft');
 // A second tab edits the saved note; the first tab must not export its stale snapshot.
 await page.locator('.nav-item[data-view="files"]').click();await page.getByRole('button',{name:'Cedar.md',exact:true}).click();
 const tab=await context.newPage();await tab.goto(base+'/#'+app.token);await tab.locator('.nav-item[data-view="files"]').click();await tab.getByRole('button',{name:'Cedar.md',exact:true}).click();tab.on('dialog',d=>d.accept());await tab.locator('#note-text').fill('Updated destination: Kyoto.');await tab.locator('#save-note').click();await tab.waitForFunction(()=>!document.querySelector('#export-note').disabled);
 await page.locator('#export-note').click();await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('Saved note changed'));assert.equal(await page.locator('#note-text').inputValue(),note);passed('cross-tab stale export fails visibly and preserves editor');await tab.close();
 for(const width of [1440,700,390]){await page.setViewportSize({width,height:950});for(const view of ['chat','files']){await page.locator(`.nav-item[data-view="${view}"]`).click();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),view+' width '+width);}}passed('chat and note export controls fit desktop/tablet/mobile');
 await page.locator('#lock').click();await page.waitForFunction(()=>document.querySelector('#unlock-dialog').open);assert.equal(await page.locator('#message-input').inputValue(),'');assert.equal(await page.locator('#note-text').inputValue(),'');assert.equal(await page.locator('.copy-button').count(),0);passed('lock clears drafts, code and copy controls');
 assert.deepEqual(errors,[]);passed('no browser JavaScript errors');
 fs.writeFileSync('project/evidence/browser-research-export.json',JSON.stringify({at:new Date().toISOString(),checks,errors,environment:'Headless Chromium; isolated synthetic profile and model response, real API/filesystem/clipboard'},null,2));
}catch(e){console.error('Research browser check failed:',e.message.replace(/http:\/\/127\.0\.0\.1:[^\s]+/g,'[local app]'));process.exitCode=1;}
finally{await browser.close();app.lock();app.server.closeAllConnections();await new Promise(r=>app.server.close(r));fs.rmSync(root,{recursive:true,force:true});}
