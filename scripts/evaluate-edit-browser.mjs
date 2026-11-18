import fs from 'node:fs';import path from 'node:path';import os from 'node:os';import assert from 'node:assert/strict';import {createRequire} from 'node:module';
import {createApp} from '../apps/command-center/server.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'aicore-edit-ui-'));
const app=createApp({dataRoot:root,mediaInfer:async(prompt,signal,selected,kind,settings)=>({kind,...settings,seed:42,mime:kind==='music'?'audio/wav':'video/mp4',data:fs.readFileSync(kind==='music'?'runtime/test-media/musicgen-small-long.wav':'runtime/test-media/video.mp4').toString('base64'),duration:kind==='music'?15.3:2,elapsedSeconds:0,...(kind==='video'?{width:256,height:256}:{} )})});
await new Promise(r=>app.server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true});const page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));const checks=[];
try{
 await page.goto(`http://127.0.0.1:${app.server.address().port}/#${app.token}`);await page.locator('#try-guest').click();
 for(const kind of ['music','video']){
  await page.locator('#model-select').selectOption(kind==='music'?'studio:musicgen-small':'studio:modelscope-t2v');
  await page.locator('#image-prompt').fill('Synthetic preview editing test');await page.locator('#generate-image').click();
  const id=kind==='music'?'generated-audio':'generated-video';await page.waitForFunction(id=>document.getElementById(id).readyState>=2,id);
  const before=await page.locator('#'+id).getAttribute('src');
  await page.locator('#trim-start').fill('0.5');await page.locator('#trim-end').fill('1.5');await page.locator('[data-media-edit="trim"]').click();
  await page.waitForFunction(id=>document.getElementById(id).readyState>=2 && !document.getElementById('undo-media').disabled && document.getElementById('stop-image').hidden,id);
  const duration=await page.locator('#'+id).evaluate(e=>e.duration);assert.ok(duration>=0.9 && duration<=1.3);
  await page.locator('#undo-media').click();await page.waitForFunction(({id,before})=>document.getElementById(id).getAttribute('src')===before,{id,before});
  if(kind==='music'){
   await page.locator('#normalize-audio').click();await page.waitForFunction(()=>!document.querySelector('#undo-media').disabled && document.querySelector('#stop-image').hidden);assert.notEqual(await page.locator('#'+id).getAttribute('src'),before);
  }
  await page.locator('#export-image').click();await page.waitForFunction(()=>document.querySelector('#notice').textContent.startsWith('Unencrypted media saved:'));
  const exported=fs.readdirSync(path.join(root,'exports')).find(n=>n.includes(kind));assert.ok(exported);checks.push(`${kind}: native playback, trim, undo, ${kind==='music'?'normalize, ':''}export`);console.log('PASS',checks.at(-1));
 }
 await page.locator('.nav-item[data-view="files"]').click();await page.locator('#new-note').click();await page.locator('#note-text').fill('Unsaved note remains intact.');
 await page.locator('#import-file').setInputFiles({name:'broken.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.7 broken')});
 await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('could not be read'));
 assert.equal(await page.locator('#note-text').inputValue(),'Unsaved note remains intact.');assert.equal(app.vault.state.documents.length,0);checks.push('failed PDF import preserves unsaved note and saves nothing');
 assert.deepEqual(errors,[]);fs.writeFileSync('project/evidence/browser-edit-controls.json',JSON.stringify({at:new Date().toISOString(),checks,errors,environment:'Headless Chromium; isolated profile; previously generated real media artifacts injected as previews, real edit workers and parser. This is not a new generation benchmark.'},null,2));
} catch(error){console.error('Edit UI failed:',error.message.replace(/http:\/\/127\.0\.0\.1:[^\s]+/g,'[local app]'));process.exitCode=1;}
finally{await browser.close();app.lock();app.server.closeAllConnections();await new Promise(r=>app.server.close(r));fs.rmSync(root,{recursive:true,force:true});}
