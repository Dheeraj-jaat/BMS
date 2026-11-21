import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {createApp} from '../apps/command-center/server.mjs';import {MODEL} from '../packages/model-router/router.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');const root=fs.mkdtempSync(path.join(os.tmpdir(),'aicore-refresh-'));
const app=createApp({dataRoot:root,status:async()=>({available:true,connected:true,model:MODEL}),infer:async()=> 'Completed answer.'});await new Promise(r=>app.server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true}),page=await browser.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));let release;
try{
 await page.clock.install();await page.goto(`http://127.0.0.1:${app.server.address().port}/#${app.token}`);await page.locator('#try-guest').click();await page.locator('#message-input').fill('Hello');
 let seen;const started=new Promise(r=>seen=r),pending=new Promise(r=>release=r);let armed=true;
 await page.route('**/api/state',async route=>{if(!armed)return route.continue();armed=false;const response=await route.fetch();seen();await pending;await route.fulfill({response});});
 await page.clock.fastForward(15000);await started;
 const answered=page.waitForResponse(r=>r.url().endsWith('/api/chat'));await page.locator('#send').click();await answered;
 await page.locator('#message-input').fill('Next draft');release();
 await page.locator('.message.assistant').waitFor({timeout:2500});assert.match(await page.locator('.message.assistant').textContent(),/Completed answer/);assert.equal(await page.locator('#message-input').inputValue(),'Next draft');
 await page.unroute('**/api/state');await page.reload();await page.locator('#explore').count();await page.locator('.nav-item[data-view="chat"]').click();await page.locator('.message.assistant').waitFor();assert.ok(await page.locator('#unlock-dialog').isHidden());
 assert.deepEqual(errors,[]);console.log('PASS delayed poll cannot hide completed answer; draft and reload session retained');
 fs.writeFileSync('project/evidence/browser-refresh.json',JSON.stringify({at:new Date().toISOString(),passed:true,checks:['Delayed pre-answer poll is followed by a fresh state before send completes','Next draft retained','Reload retains per-tab authentication and guest conversation'],errors},null,2));
}catch(e){console.error('Refresh regression:',e.message.replace(/http:\/\/127\.0\.0\.1:[^\s]+/g,'[local app]'));process.exitCode=1;}
finally{release?.();await browser.close();app.lock();app.server.closeAllConnections();await new Promise(r=>app.server.close(r));fs.rmSync(root,{recursive:true,force:true});}
