import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { createApp } from '../apps/command-center/server.mjs';
import { retrieve, chatLocal } from '../packages/model-router/router.mjs';
const password='test-only passphrase 1234';
async function fixture(t,options={}) {
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'aicore-http-'));
  const app=createApp({dataRoot:root,status:async()=>({available:true,connected:true}),infer:async()=> 'Test model answer [1].',...options});
  await new Promise(r=>app.server.listen(0,'127.0.0.1',r));
  t.after(async()=>{app.lock();app.server.closeAllConnections();await new Promise(r=>app.server.close(r));fs.rmSync(root,{recursive:true,force:true});});
  const base=`http://127.0.0.1:${app.server.address().port}`;
  const call=async(route,payload,headers={})=>fetch(base+'/api/'+route,{method:payload===undefined?'GET':'POST',headers:{Authorization:'Bearer '+app.token,'Content-Type':'application/json',...headers},body:payload===undefined?undefined:JSON.stringify(payload)});
  return {...app,base,call};
}
test('API denies unauthenticated, cross-origin, forged-host, and locked access',async t=>{
  const {base,call}=await fixture(t);
  assert.equal((await fetch(base+'/api/state')).status,401);
  assert.equal((await call('state',undefined,{Origin:'https://attacker.invalid'})).status,403);
  const forgedStatus=await new Promise((resolve,reject)=>{const req=http.get(base+'/api/state',{headers:{Host:'attacker.invalid'}},res=>{res.resume();resolve(res.statusCode);});req.on('error',reject);});
  assert.equal(forgedStatus,403);
  assert.equal((await call('document',{name:'a.txt',text:'x'})).status,423);
  assert.equal((await fetch(base+'/../../etc/passwd')).status,404);
});
test('create, document retrieval, local chat, export, lock, reopen, delete',async t=>{
  const {call}=await fixture(t);
  assert.equal((await call('create',{password})).status,200);
  assert.equal((await call('document',{name:'trip.md',text:'The expedition destination is Kyoto.'})).status,200);
  assert.equal((await call('chat',{message:'What is the expedition destination?'})).status,200);
  let state=await (await call('state')).json();assert.equal(state.messages.length,2);assert.equal(state.messages[1].sources[0].name,'trip.md');
  const backup=await (await call('backup')).text();assert.ok(!backup.includes('Kyoto'));
  await call('lock',{});state=await (await call('state')).json();assert.equal(state.unlocked,false);assert.equal(state.messages,undefined);
  await call('unlock',{password});state=await (await call('state')).json();assert.equal(state.messages.length,2);
  await call('document/delete',{id:state.documents[0].id});state=await (await call('state')).json();assert.equal(state.documents.length,0);assert.equal(state.messages.length,0);
});
test('invalid documents and empty messages never mutate the vault',async t=>{
  const {call}=await fixture(t);await call('create',{password});
  for(const d of [{name:'script.html',text:'<script>'},{name:'a.txt',text:'a\0b'},{name:'a.md',text:''}])assert.equal((await call('document',d)).status,400);
  assert.equal((await call('chat',{message:''})).status,400);
  const state=await (await call('state')).json();assert.equal(state.documents.length,0);assert.equal(state.messages.length,0);
});
test('locking during generation discards the late answer',async t=>{
  let release,start;const started=new Promise(r=>start=r);
  const {call}=await fixture(t,{infer:async()=>{start();return new Promise(r=>release=r);}});
  await call('create',{password});const pending=call('chat',{message:'hello'});await started;
  await call('lock',{});release('late answer');assert.equal((await pending).status,409);
  await call('unlock',{password});const state=await (await call('state')).json();assert.equal(state.messages.length,0);
});
test('cancel prevents late saves and concurrent edits are rejected',async t=>{
  let release,start;const started=new Promise(r=>start=r);
  const {call}=await fixture(t,{infer:async()=>{start();return new Promise(r=>release=r);}});
  await call('create',{password});const pending=call('chat',{message:'hello'});await started;
  assert.equal((await call('document',{name:'a.txt',text:'data'})).status,409);
  await call('cancel',{});release('cancelled answer');assert.equal((await pending).status,409);
  assert.equal((await (await call('state')).json()).messages.length,0);
});
test('failed runtime does not save a successful-looking conversation',async t=>{
  const {call}=await fixture(t,{infer:async()=>{throw new Error('Runtime unavailable.');}});await call('create',{password});
  assert.equal((await call('chat',{message:'hello'})).status,400);assert.equal((await (await call('state')).json()).messages.length,0);
});
test('idle timeout locks the vault without state polling extending it',async t=>{
  const {call}=await fixture(t,{idleMs:50});await call('create',{password});await new Promise(r=>setTimeout(r,120));assert.equal((await (await call('state')).json()).unlocked,false);
});
test('retrieval returns bounded cited excerpts and no hits for unrelated queries',()=>{
  assert.equal(retrieve('unrelated',[{id:'a',name:'a',text:'Kyoto'}]).length,0);
  const hits=retrieve('Kyoto',[{id:'a',name:'a',text:'Kyoto '.repeat(1000)}]);assert.equal(hits.length,3);assert.ok(hits.every(s=>s.text.length<=1200));
});
test('the actual adapter fails locally without an alternate provider',async()=>{
  await assert.rejects(chatLocal([{role:'user',content:'hi'}],[],AbortSignal.timeout(1000),'http://127.0.0.1:1'));
});
test('temporary session supports chat without a passphrase and never writes a vault',async t=>{
  const {call,vault}=await fixture(t);assert.equal((await call('guest',{})).status,200);
  assert.equal((await call('chat',{message:'hello'})).status,200);
  const state=await (await call('state')).json();assert.equal(state.guest,true);assert.equal(state.messages.length,2);assert.equal(vault.exists,false);
  assert.equal((await call('backup')).status,409);
  await call('lock',{});assert.equal(vault.state,null);assert.equal(vault.exists,false);
});
test('a temporary session can be saved into a new encrypted profile',async t=>{
  const {call,vault}=await fixture(t);await call('guest',{});await call('chat',{message:'hello'});
  await call('create',{password,profile:'Saved session'});assert.equal(vault.exists,true);assert.equal(vault.ephemeral,false);
  await call('lock',{});await call('unlock',{password});const state=await (await call('state')).json();assert.equal(state.profile,'Saved session');assert.equal(state.messages.length,2);
});
test('guest session never replaces an existing encrypted profile',async t=>{
  const {call,vault}=await fixture(t);await call('create',{password,profile:'Existing'});await call('lock',{});
  const before=fs.readFileSync(vault.file,'utf8');await call('guest',{});await call('chat',{message:'hello'});
  assert.equal((await call('create',{password,profile:'Replacement'})).status,400);assert.equal(fs.readFileSync(vault.file,'utf8'),before);
  await call('lock',{});await call('unlock',{password});assert.equal(vault.state.profile,'Existing');assert.equal(vault.state.messages.length,0);
});
test('backup creation writes a distinct encrypted copy and protects existing data',async t=>{
  const {call,vault}=await fixture(t);await call('create',{password});
  const before=fs.readFileSync(vault.file);
  const one=await (await call('backup/create',{})).json();const two=await (await call('backup/create',{})).json();
  assert.notEqual(one.path,two.path);assert.equal(path.dirname(one.path),path.join(vault.root,'backups'));
  assert.deepEqual(fs.readFileSync(one.path),before);assert.deepEqual(fs.readFileSync(vault.file),before);
  await call('lock',{});assert.equal((await call('backup/create',{})).status,423);
});
