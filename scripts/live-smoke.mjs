import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { createApp } from '../apps/command-center/server.mjs';
import { MODEL, MODEL_DIGEST } from '../packages/model-router/router.mjs';
import { Vault } from '../packages/vault/vault.mjs';
const root=fs.mkdtempSync(path.join(os.tmpdir(),'aicore-live-'));
const app=createApp({dataRoot:path.join(root,'profile')});
await new Promise(r=>app.server.listen(0,'127.0.0.1',r));
const base=`http://127.0.0.1:${app.server.address().port}`;
const call=async(route,data)=>{
  const response=await fetch(base+'/api/'+route,{method:data===undefined?'GET':'POST',headers:{Authorization:'Bearer '+app.token,'Content-Type':'application/json'},body:data===undefined?undefined:JSON.stringify(data)});
  if(!response.ok)throw new Error(`${route}: ${(await response.json()).error}`);
  return route==='backup'?response.text():response.json();
};
const results=[];
try {
  const password='synthetic smoke test only 2026';
  await call('create',{password,profile:'Synthetic test'});
  let started=Date.now();
  await call('chat',{message:'What is 2 plus 2? Answer with just the number.'});
  let state=await call('state');assert.match(state.messages.at(-1).content.trim(),/^4[.!]?$/);
  results.push({check:'basic arithmetic',passed:true,elapsedMs:Date.now()-started});
  await call('history/clear',{});
  await call('document',{name:'synthetic-project.md',text:'Project Cedar has a launch date of 18 March 2031. Its project lead is Mira. The launch city is Kyoto.'});
  started=Date.now();await call('chat',{message:'According to the document, what is the launch city for Project Cedar? Include a source citation.'});
  state=await call('state');const answer=state.messages.at(-1);assert.match(answer.content,/Kyoto/i);assert.match(answer.content,/\[1\]/);assert.equal(answer.sources[0].name,'synthetic-project.md');
  results.push({check:'retrieval with source citation',passed:true,elapsedMs:Date.now()-started});
  const backup=await call('backup');assert.ok(!backup.includes('Kyoto'));
  const restored=new Vault(path.join(root,'restored'));restored.restore(backup,password);restored.unlock(password);assert.equal(restored.state.documents[0].text,state.messages.at(-1).sources[0].text);restored.lock();
  results.push({check:'encrypted backup restored to independent directory',passed:true});
  await call('lock',{});await call('unlock',{password});state=await call('state');assert.equal(state.messages.length,2);
  results.push({check:'lock and reopen preserves conversation',passed:true});
  const report={date:new Date().toISOString(),model:MODEL,digest:MODEL_DIGEST,results,limitations:'Small synthetic smoke set, not a general model quality or safety evaluation.'};
  fs.mkdirSync('project/evidence',{recursive:true});fs.writeFileSync('project/evidence/live-smoke.json',JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(report,null,2));
} finally { app.lock();app.server.closeAllConnections();await new Promise(r=>app.server.close(r));fs.rmSync(root,{recursive:true,force:true}); }
