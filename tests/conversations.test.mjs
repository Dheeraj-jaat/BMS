import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {createApp} from '../apps/command-center/server.mjs';
import {Vault, validateState} from '../packages/vault/vault.mjs';
import {libraryRevision, changeConversation, currentTitle} from '../packages/vault/conversations.mjs';
const password='synthetic conversation test passphrase';
async function fixture(t,options={}) {
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'aicore-conversations-'));
 const app=createApp({dataRoot:root,status:async()=>({available:true,connected:true}),infer:async(messages)=>'Answer: '+messages.at(-1).content,imageHealth:()=>null,mediaHealth:()=>[],...options});
 await new Promise(r=>app.server.listen(0,'127.0.0.1',r));
 const base=`http://127.0.0.1:${app.server.address().port}`;
 t.after(async()=>{app.lock();app.server.closeAllConnections();await new Promise(r=>app.server.close(r));fs.rmSync(root,{recursive:true,force:true});});
 const call=(route,payload)=>fetch(base+'/api/'+route,{method:payload===undefined?'GET':'POST',headers:{Authorization:'Bearer '+app.token,'Content-Type':'application/json'},body:payload===undefined?undefined:JSON.stringify(payload)});
 const state=async()=> (await call('state')).json();
 const change=async(action,payload={})=>call('conversation/'+action,{revision:(await state()).libraryRevision,...payload});
 const chat=async(message)=>call('chat',{message,revision:(await state()).chatRevision});
 return {...app,root,base,call,state,change,chat};
}
test('health is authenticated and independent of model status',async t=>{
 const {base,call}=await fixture(t,{status:()=>new Promise(()=>{})});
 assert.equal((await fetch(base+'/api/health')).status,401);
 const response=await call('health');assert.equal(response.status,200);assert.deepEqual(await response.json(),{service:'AI_CORE',version:'0.1.7-dev'});
});
test('legacy profile opens without a rewrite; named chats survive backup and restore',async t=>{
 const {vault,call,state,change,chat,root}=await fixture(t);await call('create',{password});
 await chat('First private topic');const legacy=fs.readFileSync(vault.file);
 await call('lock',{});await call('unlock',{password});assert.deepEqual(fs.readFileSync(vault.file),legacy);
 const first=await state();assert.equal(first.conversationId,'legacy');assert.match(first.conversations[0].title,/First private topic/);
 assert.equal((await change('rename',{id:first.conversationId,title:'Research 🌸'})).status,200);
 assert.equal((await change('new')).status,200);assert.equal((await state()).messages.length,0);
 await chat('Second private topic');let second=await state();assert.equal(second.conversations[0].title,'Second private topic');
 assert.equal((await change('open',{id:first.conversationId})).status,200);assert.equal((await state()).messages[0].content,'First private topic');
 assert.equal((await change('open',{id:second.conversationId})).status,200);assert.equal((await state()).messages[0].content,'Second private topic');
 const raw=await (await call('backup')).text();assert.ok(!raw.includes('private topic'));assert.ok(!raw.includes('Research'));
 const restored=new Vault(path.join(root,'restored'));restored.restore(raw,password);restored.unlock(password);assert.deepEqual(restored.state,vault.state);restored.lock();
 await call('lock',{});const locked=await state();for(const key of ['messages','conversations','conversationId','libraryRevision','chatRevision'])assert.equal(locked[key],undefined);
 await call('unlock',{password});assert.equal((await state()).conversations.length,2);
});
test('opening another conversation supplies only that conversation to inference',async t=>{
 const inputs=[];const f=await fixture(t,{infer:async messages=>{inputs.push(structuredClone(messages));return 'Synthetic answer';}});
 await f.call('guest',{});await f.chat('Original context');const old=(await f.state()).conversationId;
 await f.change('new');await f.chat('Separate context');assert.equal(inputs[1].length,1);
 await f.change('open',{id:old});await f.chat('Continue original');assert.equal(inputs[2].length,3);assert.ok(!JSON.stringify(inputs[2]).includes('Separate context'));
});
test('stale mutations and old-tab sends cannot change another conversation',async t=>{
 const f=await fixture(t);await f.call('guest',{});await f.chat('First topic');const before=await f.state();await f.change('new');const saved=structuredClone(f.vault.state);
 for(const action of ['new','open','rename','delete'])assert.equal((await f.call('conversation/'+action,{revision:before.libraryRevision,id:before.conversationId,title:'wrong'})).status,409);
 for(const revision of [before.chatRevision,undefined])assert.equal((await f.call('chat',{message:'Wrong context',revision})).status,409);
 assert.deepEqual(f.vault.state,saved);
 for(const revision of [before.libraryRevision,undefined])assert.equal((await f.call('history/clear',{revision})).status,409);
});
test('concurrent generation blocks conversation changes; cancellation retains all chats',async t=>{
 let release,start;const started=new Promise(r=>start=r);const f=await fixture(t,{infer:async()=>{start();return new Promise(r=>release=r);}});
 await f.call('guest',{});const before=await f.state(),pending=f.call('chat',{message:'Pending',revision:before.chatRevision});await started;
 try{for(const action of ['new','open','rename','delete'])assert.equal((await f.call('conversation/'+action,{revision:before.libraryRevision,id:before.conversationId,title:'Changed'})).status,409);}
 finally{await f.call('cancel',{});release('Late answer');}
 assert.equal((await pending).status,409);assert.equal((await f.state()).messages.length,0);
});
for(const operation of ['update','delete'])test(`document ${operation} removes archived source excerpts as well as current chat`,async t=>{
 const f=await fixture(t);await f.call('create',{password});
 const doc=(await (await f.call('document',{name:'private.md',text:'The expedition destination is Kyoto.'})).json()).document;
 await f.chat('What is the expedition destination?');assert.ok(f.vault.state.messages[1].sources.length);
 await f.change('new');await f.chat('Another conversation');assert.equal(f.vault.state.conversations.length,1);
 const response=await f.call('document/'+operation,{...doc,text:'The expedition destination is Osaka.'});assert.equal(response.status,200);
 assert.equal(f.vault.state.messages.length,0);assert.deepEqual(f.vault.state.conversations,[]);assert.ok(!JSON.stringify(f.vault.state).includes('Kyoto'));
});
test('failed storage leaves current and archived conversations and ciphertext intact',async t=>{
 const f=await fixture(t);await f.call('create',{password});await f.chat('Saved topic');await f.change('new');
 const before=structuredClone(f.vault.state),raw=fs.readFileSync(f.vault.file),old=f.vault.file+'.old';fs.renameSync(f.vault.file,old);fs.symlinkSync(old,f.vault.file);
 for(const action of ['new','rename','delete','open']) {
  const response=await f.change(action,{id:action==='open'?before.conversations[0].id:(await f.state()).conversationId,title:'Changed'});
  assert.equal(response.status,400);assert.deepEqual(f.vault.state,before);assert.deepEqual(fs.readFileSync(old),raw);
 }
 fs.unlinkSync(f.vault.file);fs.renameSync(old,f.vault.file);assert.equal((await f.change('new')).status,200);
});
test('guest chats convert together to an encrypted profile; guest lock discards them',async t=>{
 const f=await fixture(t);await f.call('guest',{});await f.chat('Guest first');await f.change('new');await f.chat('Guest second');
 assert.equal((await f.call('create',{password})).status,200);assert.equal((await f.state()).conversations.length,2);
 await f.call('lock',{});await f.call('guest',{});await f.change('new');await f.call('lock',{});await f.call('guest',{});assert.equal((await f.state()).conversations.length,1);
 await f.call('lock',{});await f.call('unlock',{password});assert.equal((await f.state()).conversations.length,2);
});
test('delete current opens the next chat; deleting the final chat leaves a fresh empty one',async t=>{
 const f=await fixture(t);await f.call('guest',{});await f.chat('Keep me');const old=(await f.state()).conversationId;await f.change('new');
 assert.equal((await f.change('delete',{id:(await f.state()).conversationId})).status,200);assert.equal((await f.state()).conversationId,old);assert.equal((await f.state()).conversations.length,1);
 await f.change('delete',{id:old});assert.equal((await f.state()).conversations.length,1);assert.equal((await f.state()).messages.length,0);
});
test('locked conversation operations and invalid names/IDs are rejected',async t=>{
 const f=await fixture(t);for(const action of ['new','open','rename','delete'])assert.equal((await f.call('conversation/'+action,{})).status,423);
 await f.call('guest',{});const id=(await f.state()).conversationId;
 for(const title of ['', 'x'.repeat(81), 'line\nbreak', '\0', null])assert.equal((await f.change('rename',{id,title})).status,400);
 for(const action of ['open','rename','delete'])assert.equal((await f.change(action,{id:'missing',title:'Name'})).status,400);
 assert.equal((await f.state()).conversations.length,1);
});
test('20-conversation bound, unique identities and restored content limits are validated',()=>{
 const state={version:1,profile:'Test',messages:[],documents:[],audit:[]};
 for(let i=0;i<19;i++)changeConversation(state,'new');validateState(state);assert.throws(()=>changeConversation(structuredClone(state),'new'),/20 conversations/);
 for(const altered of [null,{},[null],[{id:'legacy',title:'Bad',messages:[{role:'system',content:'bad'}]}]])assert.throws(()=>validateState({...state,conversations:altered}));
 const duplicate=structuredClone(state);duplicate.conversations[0].id=duplicate.conversation.id;assert.throws(()=>validateState(duplicate),/Invalid saved/);
 const large=structuredClone(state);large.conversations[0].messages=Array(201).fill({role:'user',content:'x'});assert.throws(()=>validateState(large),/Invalid conversation/);
 large.conversations[0].messages=Array(200).fill({role:'user',content:'x'.repeat(50000)});assert.throws(()=>validateState(large),/storage is full/);
 assert.notEqual(libraryRevision(state),libraryRevision({...state,messages:[{role:'user',content:'Changed'}]}));
 assert.equal(currentTitle({...state,conversation:undefined,messages:[{role:'user',content:'\0  Hello\nworld'}]}),'Hello world');
});

test('invalid guest conversion cannot create an unreadable saved profile or lose guest work',async t=>{
 const f=await fixture(t);await f.call('guest',{});await f.chat('Guest work to retain');
 const before=structuredClone(f.vault.state);f.vault.state.conversations=[{id:'bad',title:'Invalid',messages:[{role:'system',content:'invalid'}]}];
 assert.equal((await f.call('create',{password})).status,400);assert.equal(f.vault.exists,false);assert.equal(f.vault.ephemeral,true);assert.equal(f.vault.unlocked,true);
 assert.deepEqual(f.vault.state.messages,before.messages);f.vault.state=before;
 assert.equal((await f.call('create',{password})).status,200);await f.call('lock',{});assert.equal((await f.call('unlock',{password})).status,200);
});
