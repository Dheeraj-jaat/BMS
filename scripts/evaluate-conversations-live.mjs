import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import assert from 'node:assert/strict';import {createRequire} from 'node:module';
import {createApp} from '../apps/command-center/server.mjs';
const {chromium}=createRequire(import.meta.url)('playwright'),root=fs.mkdtempSync(path.join(os.tmpdir(),'aicore-live-chats-'));
const app=createApp({dataRoot:root});await new Promise(r=>app.server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({headless:true}),page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[],checks=[];
page.on('pageerror',e=>errors.push(e.message));
async function ask(prompt,expected) {
 const count=await page.locator('.message.assistant').count();await page.locator('#message-input').fill(prompt);
 const response=page.waitForResponse(r=>r.url().endsWith('/api/chat'),{timeout:130000});const started=Date.now();await page.locator('#send').click();assert.equal((await response).status(),200);
 await page.waitForFunction(n=>document.querySelectorAll('.message.assistant').length===n,count+1);
 const answer=await page.locator('.message.assistant .message-body').last().textContent();assert.match(answer.trim(),expected);checks.push({prompt,answer,elapsedMs:Date.now()-started});
}
try {
 await page.goto(`http://127.0.0.1:${app.server.address().port}/#${app.token}`);await page.locator('#try-guest').click();
 await ask('Remember this synthetic project code: ORBIT-742. Reply with the code only.',/^ORBIT-742[.!]?$/);const first=await page.locator('#conversation-select').inputValue();
 await page.locator('#rename-conversation').click();await page.locator('#conversation-name').fill('College demo · Project context');await page.getByRole('button',{name:'Save name',exact:true}).click();await page.locator('#rename-form').waitFor({state:'hidden'});
 await page.locator('#new-conversation').click();await page.waitForFunction(()=>document.querySelectorAll('#conversation-select option').length===2);
 await ask('What is 9 times 7? Reply with the number only.',/^63[.!]?$/);
 await page.locator('#conversation-select').selectOption(first);await page.waitForFunction(()=>document.querySelector('.message.assistant')?.textContent.includes('ORBIT-742'));
 await ask('What project code did I ask you to remember? Reply with the code only.',/^ORBIT-742[.!]?$/);
 assert.equal(await page.locator('.message.assistant').count(),2);assert.deepEqual(errors,[]);
 const screenshot=path.resolve('../../work/aicore-0.1.7-conversations.png');await page.screenshot({path:screenshot,fullPage:true});
 fs.writeFileSync('project/evidence/browser-conversations-live.json',JSON.stringify({at:new Date().toISOString(),checks,errors,environment:'Actual local Qwen3 4B inference in headless Chromium; isolated temporary session; two conversations'},null,2));
 console.log('PASS actual local model: new conversation has independent context; reopening restores the original history; no JavaScript errors');
} catch(e){console.error('Live conversations:',e.message.replace(/http:\/\/127\.0\.0\.1:[^\s]+/g,'[local app]'));process.exitCode=1;}
finally{await browser.close();app.lock();app.server.closeAllConnections();await new Promise(r=>app.server.close(r));fs.rmSync(root,{recursive:true,force:true});}
