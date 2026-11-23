import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {createApp} from '../apps/command-center/server.mjs';
import {MODEL} from '../packages/model-router/router.mjs';
const {chromium}=createRequire(import.meta.url)('playwright');
const root=fs.mkdtempSync(path.join(os.tmpdir(),'aicore-chats-ui-'));
let calls=0;
const app=createApp({dataRoot:root,status:async()=>({available:true,connected:true,model:MODEL}),infer:async messages=>{calls++;return 'Synthetic answer for '+messages.at(-1).content;},imageHealth:()=>null,mediaHealth:()=>[]});
await new Promise(r=>app.server.listen(0,'127.0.0.1',r));
const base=`http://127.0.0.1:${app.server.address().port}`;
const browser=await chromium.launch({headless:true}),page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[],checks=[];
page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
const passed=name=>{checks.push(name);console.log('PASS',name);};
const password='synthetic browser conversation passphrase';
try {
 await page.goto(base+'/#'+app.token);await page.locator('#explore').click();
 await page.locator('#locked-banner').waitFor();assert.equal(await page.locator('#runtime-pill').textContent(),'Workspace locked');
 await page.locator('#unlock-workspace').click();await page.locator('#try-guest').click();
 await page.locator('#locked-banner').waitFor({state:'hidden'});assert.equal(await page.locator('#locked-banner').isVisible(),false);passed('locked workspace has an explicit open action and accurate status');
 await page.locator('#message-input').fill('Research in Kyoto 🌸');await page.locator('#send').click();await page.locator('.message.assistant').waitFor();
 const first=await page.locator('#conversation-select').inputValue();
 await page.locator('#rename-conversation').click();await page.locator('#conversation-name').fill('Research <b>🌸</b>');await page.getByRole('button',{name:'Save name',exact:true}).click();await page.locator('#rename-form').waitFor({state:'hidden'});
 await page.locator('#message-input').fill('First unsent draft');await page.locator('#new-conversation').click();await page.waitForFunction(()=>document.querySelectorAll('#conversation-select option').length===2);
 assert.equal(await page.locator('#message-input').inputValue(),'');assert.equal(await page.locator('.message.assistant').count(),0);
 const second=await page.locator('#conversation-select').inputValue();
 await page.locator('#message-input').fill('A different coding topic');await page.locator('#send').click();await page.locator('.message.assistant').waitFor();
 await page.locator('#message-input').fill('Second unsent draft');await page.locator('#conversation-select').selectOption(first);
 await page.waitForFunction(()=>document.querySelector('.message.assistant')?.textContent.includes('Research in Kyoto'));
 assert.equal(await page.locator('#message-input').inputValue(),'First unsent draft');assert.equal(await page.locator('#conversation-select b').count(),0);
 await page.locator('#conversation-select').selectOption(second);await page.waitForFunction(()=>document.querySelector('.message.assistant')?.textContent.includes('coding topic'));
 assert.equal(await page.locator('#message-input').inputValue(),'Second unsent draft');passed('new/rename/switch keep separate histories and per-tab drafts; titles render literally');
 await page.locator('#profile-button').click();await page.locator('#password').fill(password);await page.locator('#password-confirm').fill(password);await page.locator('#unlock-submit').click();await page.waitForFunction(()=>document.querySelector('#profile-status').textContent==='Unlocked · encrypted storage');
 await page.reload();await page.locator('.nav-item[data-view="chat"]').click();await page.locator('.message.assistant').waitFor();assert.equal(await page.locator('#conversation-select option').count(),2);assert.equal(await page.locator('#message-input').inputValue(),'');passed('saved library reloads with active conversation; unsent drafts are not persisted');
 // A request completes at the server but its response is lost: reconnect must not repeat it.
 await page.locator('#message-input').fill('Completed during a connection interruption');
 let interrupted=false;
 await page.route('**/api/**',async route=>{
  if(route.request().url().endsWith('/api/chat')&&!interrupted){await route.fetch();interrupted=true;return route.abort();}
  if(interrupted)return route.abort();
  return route.continue();
 });
 const before=calls;await page.locator('#send').click();await page.locator('#connection-banner').waitFor();
 await page.waitForFunction(()=>!document.querySelector('#send').disabled);
 assert.equal(await page.locator('#message-input').inputValue(),'Completed during a connection interruption');assert.equal(calls,before+1);
 await page.unroute('**/api/**');await page.locator('#retry-connection').click();await page.locator('#connection-banner').waitFor({state:'hidden'});
 assert.equal(await page.locator('.message.assistant').count(),2);assert.equal(calls,before+1);passed('lost response preserves draft and reconnect reconciles saved answer without resubmitting');
 // Hold a read request. The frontend must time it out and remain usable.
 let release;const blocked=new Promise(r=>release=r);
 await page.route('**/api/state',async route=>{await blocked;await route.abort().catch(()=>{});});
 await page.locator('#retry-connection').evaluate(button=>button.click());
 await page.locator('#connection-banner').waitFor({state:'visible',timeout:12000});
 assert.equal(await page.locator('#message-input').inputValue(),'Completed during a connection interruption');release();await page.unroute('**/api/state');
 await page.locator('#retry-connection').click();await page.locator('#connection-banner').waitFor({state:'hidden'});passed('stalled status read times out and a later read recovers');
 await page.route('**/api/state',async route=>{const response=await route.fetch();const data=await response.json();data.version='0.1.6-dev';await route.fulfill({response,json:data});});
 await page.locator('#retry-connection').evaluate(button=>button.click());await page.waitForFunction(()=>document.querySelector('#connection-title').textContent==='Finish updating your workspace');
 assert.match(await page.locator('#connection-detail').textContent(),/Save or export temporary work/);await page.unroute('**/api/state');await page.locator('#retry-connection').click();await page.locator('#connection-banner').waitFor({state:'hidden'});passed('older running build is detected with save-before-restart instructions');
 const stale=await browser.newPage();await stale.goto(base+'/');await stale.locator('#connection-banner').waitFor();assert.match(await stale.locator('#connection-title').textContent(),/fresh workspace/);assert.equal(await stale.locator('#unlock-dialog').isVisible(),false);await stale.close();passed('unauthenticated address explains launcher recovery without a broken passphrase dialog');
 // Freeze the first tab's state while another tab changes the active chat.
 await page.clock.install();
 const other=await browser.newPage();await other.goto(base+'/#'+app.token);await other.locator('.nav-item[data-view="chat"]').click();await other.locator('#conversation-select').selectOption(first);await other.waitForFunction(()=>document.querySelector('.message.assistant')?.textContent.includes('Research in Kyoto'));
 const count=calls;await page.locator('#message-input').fill('Draft from a stale tab');await page.locator('#send').click();await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('conversation changed'));
 assert.equal(calls,count);assert.equal(await page.locator('#conversation-select').inputValue(),first);
 await page.locator('#conversation-select').selectOption(second);await page.waitForFunction(()=>document.querySelector('#message-input').value==='Draft from a stale tab');await other.close();passed('stale-tab send is rejected and its draft returns with its original conversation');
 for(const width of [1440,700,390]){await page.setViewportSize({width,height:950});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow at '+width);}
 passed('conversation controls fit desktop/tablet/mobile');
 await page.locator('#delete-conversation').click();await page.waitForFunction(()=>document.querySelectorAll('#conversation-select option').length===1);assert.equal(await page.locator('#conversation-select').inputValue(),first);passed('delete removes only selected conversation and opens remaining chat');
 await page.locator('#lock').click();await page.locator('#unlock-dialog').waitFor();assert.equal(await page.locator('#conversation-select option').count(),0);assert.equal(await page.locator('#message-input').inputValue(),'');
 await page.locator('#password').fill(password);await page.locator('#unlock-submit').click();await page.locator('#unlock-dialog').waitFor({state:'hidden'});assert.equal(await page.locator('#conversation-select option').count(),1);passed('lock clears library/drafts; correct unlock restores saved remaining chat');
 assert.deepEqual(errors,[]);
 fs.writeFileSync('project/evidence/browser-conversations-recovery.json',JSON.stringify({at:new Date().toISOString(),checks,errors,environment:'Headless Chromium; synthetic local answers; real service, vault encryption and browser interactions'},null,2));
} catch(e) {console.error('Conversation/recovery check:',e.message.replace(/http:\/\/127\.0\.0\.1:[^\s]+/g,'[local app]'));process.exitCode=1;}
finally {await browser.close();app.lock();app.server.closeAllConnections();await new Promise(r=>app.server.close(r));fs.rmSync(root,{recursive:true,force:true});}
