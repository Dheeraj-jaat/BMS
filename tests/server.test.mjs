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
test('PDF and DOCX text imports save only validated text and keep failed imports atomic',async t=>{
  let fail=false;
  const {call,vault}=await fixture(t,{documentExtract:async()=>{if(fail)throw new Error('Unreadable file');return {text:'The synthetic city is Osaka.',pages:1,emptyPages:0};}});
  await call('create',{password});
  assert.equal((await call('document/import',{name:'trip.pdf',data:'YWJj'})).status,200);
  const doc=vault.state.documents[0];assert.equal(doc.name,'trip.pdf.txt');assert.match(doc.text,/Osaka/);assert.equal(doc.data,undefined);
  const bytes=fs.readFileSync(vault.file);assert.equal(bytes.includes('Osaka'),false);
  fail=true;assert.equal((await call('document/import',{name:'bad.docx',data:'YWJj'})).status,400);
  assert.deepEqual(fs.readFileSync(vault.file),bytes);
  assert.equal((await call('document/import',{name:'x.exe',data:'YWJj'})).status,400);
});
for(const action of ['lock','cancel'])test(`${action} during document extraction discards late text and blocks concurrent writes`,async t=>{
  let release,start;const started=new Promise(r=>start=r);
  const {call,vault}=await fixture(t,{documentExtract:async()=>{start();return new Promise(r=>release=r);}});
  await call('create',{password});const pending=call('document/import',{name:'trip.pdf',data:'YWJj'});await started;
  assert.equal((await call('document',{name:'x.txt',text:'busy'})).status,409);
  await call(action,{});assert.equal((await call('guest',{})).status,409);
  release({text:'Late extracted text'});assert.equal((await pending).status,409);
  if(action==='lock')await call('unlock',{password});
  assert.equal(vault.state.documents.length,0);assert.equal((await (await call('state')).json()).busy,false);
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

test('notes can be opened, searched, edited, and reopened without changing the vault format',async t=>{
  const {call,vault}=await fixture(t);await call('create',{password});
  const added=await (await call('document',{name:'Field notes.md',text:'The observatory is in Kyoto. <script>alert(1)</script>'})).json();
  assert.ok(added.document.id);assert.equal(added.document.revision.length,64);
  const original=await (await call('document/read',{id:added.document.id})).json();
  assert.equal(original.text,added.document.text);
  const matches=await (await call('document/search',{query:'KYOTO'})).json();
  assert.equal(matches.results.length,1);assert.match(matches.results[0].excerpt,/Kyoto/);
  assert.equal((await (await call('document/search',{query:'not present'})).json()).results.length,0);
  assert.equal((await (await call('document/search',{query:'field notes'})).json()).results.length,1);
  await call('chat',{message:'Where is the observatory?'});
  const edited=await (await call('document/update',{...original,text:'The observatory is in Osaka.'})).json();
  assert.notEqual(edited.document.revision,original.revision);
  assert.equal((await (await call('state')).json()).messages.length,0);
  assert.ok(!fs.readFileSync(vault.file,'utf8').includes('Osaka'));
  await call('lock',{});
  for(const [route,payload] of [['document/read',{id:original.id}],['document/search',{query:'Osaka'}],['document/update',edited.document]])assert.equal((await call(route,payload)).status,423);
  await call('unlock',{password});
  assert.equal((await (await call('document/read',{id:original.id})).json()).text,'The observatory is in Osaka.');
});
test('stale or invalid note edits preserve both the saved note and conversation',async t=>{
  const {call,vault}=await fixture(t);await call('create',{password});
  const original=(await (await call('document',{name:'a.md',text:'Original note.'})).json()).document;
  const current=(await (await call('document/update',{...original,text:'Newer note.'})).json()).document;
  assert.equal((await call('chat',{message:'hello',revision:(await (await call('state')).json()).chatRevision})).status,200);const before=fs.readFileSync(vault.file);
  assert.equal((await call('document/update',{...original,text:'Stale overwrite.'})).status,409);
  assert.equal((await call('document/update',{...current,text:''})).status,400);
  assert.equal((await call('document/update',{...current,name:'invalid.html'})).status,400);
  assert.equal((await call('document/update',{...current,id:'missing'})).status,404);
  assert.equal((await call('document/read',{id:'missing'})).status,404);
  assert.equal((await call('document/search',{query:'x'.repeat(201)})).status,400);
  assert.deepEqual(fs.readFileSync(vault.file),before);
  assert.equal((await (await call('state')).json()).messages.length,2);
});
test('editing is blocked during inference but reading and searching remain available',async t=>{
  let release,start;const started=new Promise(r=>start=r);
  const {call}=await fixture(t,{infer:async()=>{start();return new Promise(r=>release=r);}});
  await call('guest',{});const doc=(await (await call('document',{name:'a.md',text:'Original note.'})).json()).document;
  const pending=call('chat',{message:'hello'});await started;
  assert.equal((await call('document/update',{...doc,text:'Changed.'})).status,409);
  assert.equal((await call('document/read',{id:doc.id})).status,200);
  assert.equal((await call('document/search',{query:'Original'})).status,200);
  await call('cancel',{});release('late answer');assert.equal((await pending).status,409);
  assert.equal((await call('document/update',{...doc,text:'Changed after stop.'})).status,200);
});
test('failed note save preserves prior content and permits retry after storage recovers',async t=>{
  const {call,vault}=await fixture(t);await call('create',{password});
  const doc=(await (await call('document',{name:'a.md',text:'Keep this note.'})).json()).document;
  const before=fs.readFileSync(vault.file), stored=vault.file+'.held';
  fs.renameSync(vault.file,stored);fs.symlinkSync(stored,vault.file);
  assert.equal((await call('document/update',{...doc,text:'Failed edit.'})).status,400);
  assert.equal(vault.state.documents[0].text,'Keep this note.');assert.deepEqual(fs.readFileSync(stored),before);
  fs.unlinkSync(vault.file);fs.renameSync(stored,vault.file);
  assert.equal((await call('document/update',{...doc,text:'Successful retry.'})).status,200);
});
test('saving a guest profile during generation is refused without losing the guest state',async t=>{
  let release,start;const started=new Promise(r=>start=r);
  const {call,vault}=await fixture(t,{infer:async()=>{start();return new Promise(r=>release=r);}});
  await call('guest',{});const pending=call('chat',{message:'hello'});await started;
  assert.equal((await call('create',{password,profile:'Saved'})).status,409);
  assert.equal(vault.exists,false);assert.equal(vault.ephemeral,true);
  release('Completed answer');assert.equal((await pending).status,200);
  assert.equal((await call('create',{password,profile:'Saved'})).status,200);
  assert.equal(vault.state.profile,'Saved');assert.equal(vault.state.messages.length,2);
});

test('model selection persists, is attributed to answers, and rejects unknown and unavailable models',async t=>{
  const {MODELS}=await import('../packages/model-router/router.mjs');
  let received;
  const {call}=await fixture(t,{status:async(_,id)=>({available:id!==MODELS[2].id,connected:true}),infer:async(_m,_s,_a,_e,id)=>{received=id;return 'Selected model answer';}});
  assert.equal((await call('model/select',{model:MODELS[1].id})).status,423);
  await call('create',{password});
  assert.equal((await call('model/select',{model:'untrusted:latest'})).status,400);
  assert.equal((await call('model/select',{model:MODELS[2].id})).status,409);
  assert.equal((await call('model/select',{model:MODELS[1].id})).status,200);
  await call('chat',{message:'Write a short function'});
  assert.equal(received,MODELS[1].id);
  let state=await (await call('state')).json();assert.equal(state.messages.at(-1).model,received);
  await call('lock',{});await call('unlock',{password});
  state=await (await call('state')).json();assert.equal(state.selectedModel,received);
});
test('model changes are blocked during inference and lock invalidates a pending selection',async t=>{
  const {MODELS}=await import('../packages/model-router/router.mjs');
  let release,start;const started=new Promise(r=>start=r);
  const {call}=await fixture(t,{infer:async()=>{start();return new Promise(r=>release=r);}});
  await call('guest',{});const pending=call('chat',{message:'hello'});await started;
  assert.equal((await call('model/select',{model:MODELS[1].id})).status,409);
  release('Done');await pending;
  let finish,checking;const checked=new Promise(r=>checking=r);
  const second=await fixture(t,{status:async()=>{checking();return new Promise(r=>finish=r);}});
  await second.call('guest',{});const selection=second.call('model/select',{model:MODELS[1].id});await checked;
  await second.call('lock',{});finish({available:true});assert.equal((await selection).status,409);
});

test('image previews export only on request, never enter profile backups, and are cleared by locking',async t=>{
  const png='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jGZkAAAAASUVORK5CYII=';
  const {call,vault}=await fixture(t,{imageInfer:async()=>({mime:'image/png',data:png,seed:42})});
  assert.equal((await call('image',{prompt:'A flower'})).status,423);
  await call('create',{password});
  assert.equal((await call('image',{prompt:''})).status,400);
  const result=await (await call('image',{prompt:'A flower'})).json();assert.equal(result.data,png);
  assert.equal(fs.existsSync(path.join(vault.root,'exports')),false);
  assert.equal(vault.state.messages.length,0);assert.ok(!JSON.stringify(vault.state).includes(png));
  assert.equal((await call('image/export',{seed:43})).status,409);
  const exported=await (await call('image/export',{id:result.id})).json();assert.deepEqual(fs.readFileSync(exported.path),Buffer.from(png,'base64'));
  await call('lock',{});await call('unlock',{password});assert.equal((await call('image/export',{id:result.id})).status,409);
});
test('cancel and lock discard late image results; image generation blocks chat and model changes',async t=>{
  for(const action of ['cancel','lock']){
    let release,start;const started=new Promise(r=>start=r);
    const {call}=await fixture(t,{imageInfer:async()=>{start();return new Promise(r=>release=r);}});
    await call('guest',{});const request=call('image',{prompt:'A flower'});await started;
    assert.equal((await call('chat',{message:'Hello'})).status,409);
    assert.equal((await call('model/select',{model:'qwen3:4b-instruct-2507-q4_K_M'})).status,409);
    await call(action,{});release({mime:'image/png',data:'late',seed:1});assert.equal((await request).status,409);
    if(action==='lock')await call('guest',{});
    assert.equal((await call('image/export',{seed:1})).status,409);
  }
});
test('image worker failures leave the workspace usable',async t=>{
  const {call}=await fixture(t,{imageInfer:async()=>{throw new Error('Model not installed');}});await call('guest',{});
  assert.equal((await call('image',{prompt:'A flower'})).status,400);
  assert.equal((await (await call('state')).json()).busy,false);
  assert.equal((await call('chat',{message:'Hello'})).status,200);
});

test('music and video route to the selected worker and export the right formats',async t=>{
  const seen=[];
  const {call,vault}=await fixture(t,{mediaInfer:async(prompt,signal,selected,kind)=>{seen.push(kind);return {mime:kind==='music'?'audio/wav':'video/mp4',kind,seed:1,data:Buffer.from('synthetic '+kind).toString('base64')};}});
  await call('guest',{});
  assert.equal((await call('media',{kind:'shell',prompt:'x'})).status,400);
  for(const kind of ['music','video']){
    const result=await (await call('media',{kind,prompt:'Synthetic test'})).json();assert.ok(result.id);
    const saved=await (await call('media/export',{id:result.id})).json();assert.ok(saved.path.endsWith(kind==='music'?'.wav':'.mp4'));
    assert.equal(fs.readFileSync(saved.path,'utf8'),'synthetic '+kind);
  }
  assert.deepEqual(seen,['music','video']);assert.equal(vault.state.messages.length,0);
});

test('creative model, quality and seed are validated and routed without accepting arbitrary sizes or paths',async t=>{
  const seen=[];
  const {call}=await fixture(t,{imageInfer:async(prompt,signal,selected,settings)=>{seen.push(settings);return {mime:'image/png',kind:'image',data:'eA=='};}});
  await call('guest',{});
  for(const options of [{model:'../../bad'},{model:'ltx-video-2b'},{model:'z-image-turbo',preset:'unlimited'},{seed:-1},{seed:1.5},{seed:2147483648}])assert.equal((await call('media',{kind:'image',prompt:'Synthetic',...options})).status,400);
  assert.equal(seen.length,0);
  assert.equal((await call('media',{kind:'image',prompt:'Synthetic',model:'z-image-turbo',preset:'detail',seed:42,width:99999})).status,200);
  assert.deepEqual(seen,[{model:'z-image-turbo',preset:'detail',seed:42}]);
});

test('preview edits preserve the original for undo, reject stale IDs, and clear on lock',async t=>{
  const {call}=await fixture(t,{imageInfer:async()=>({kind:'image',mime:'image/png',model:'fixture',seed:42,data:'b3JpZ2luYWw='}),mediaEdit:async(preview,operation)=>{if(operation.action==='fail')throw new Error('Edit failed');return {...preview,data:'ZWRpdGVk',edit:operation.action};}});
  await call('guest',{});const original=await (await call('image',{prompt:'Synthetic'})).json();
  assert.equal((await call('media/edit',{id:'stale',action:'rotate'})).status,409);
  assert.equal((await call('media/edit',{id:original.id,action:'fail'})).status,400);
  const edited=await (await call('media/edit',{id:original.id,action:'rotate'})).json();assert.equal(edited.data,'ZWRpdGVk');assert.equal(edited.canUndo,true);
  assert.equal((await call('media/undo',{id:original.id})).status,409);
  const restored=await (await call('media/undo',{id:edited.id})).json();assert.equal(restored.data,original.data);assert.equal(restored.canUndo,false);
  assert.equal((await call('media/undo',{id:restored.id})).status,409);
  await call('lock',{});await call('guest',{});assert.equal((await call('media/edit',{id:restored.id,action:'rotate'})).status,409);
});

test('lock during a pending edit discards the result and its undo history',async t=>{
  let release,started;const start=new Promise(r=>started=r);
  const {call}=await fixture(t,{imageInfer:async()=>({kind:'image',mime:'image/png',data:'eA=='}),mediaEdit:async()=>{started();return new Promise(r=>release=r);}});
  await call('guest',{});const preview=await (await call('image',{prompt:'Synthetic'})).json();
  const pending=call('media/edit',{id:preview.id,action:'rotate'});await start;
  assert.equal((await call('media',{kind:'image',prompt:'No overlap'})).status,409);
  await call('lock',{});release({data:'eQ=='});assert.equal((await pending).status,409);
  await call('guest',{});assert.equal((await call('media/undo',{id:preview.id})).status,409);
});

test('stale model selection cannot silently route a chat to another model',async t=>{
  let called=false;const {call}=await fixture(t,{infer:async()=>{called=true;return 'Unexpected';}});
  await call('guest',{});await call('model/select',{model:'qwen2.5-coder:1.5b-instruct-q4_K_M'});
  assert.equal((await call('chat',{message:'Hello',model:'qwen3:4b-instruct-2507-q4_K_M'})).status,409);
  assert.equal(called,false);assert.equal((await (await call('state')).json()).messages.length,0);
});

test('cancellation keeps the generation slot reserved until the worker exits',async t=>{
  let release,start;const started=new Promise(r=>start=r);
  const {call}=await fixture(t,{imageInfer:async()=>{start();return new Promise(r=>release=r);}});
  await call('guest',{});const pending=call('image',{prompt:'Synthetic image'});await started;await call('cancel',{});
  assert.equal((await (await call('state')).json()).busy,true);
  assert.equal((await call('chat',{message:'Do not overlap workers'})).status,409);
  release({});await pending;assert.equal((await (await call('state')).json()).busy,false);
});

test('conversation and saved-note export require exact current revisions and preserve encrypted profile',async t=>{
 const {call,vault}=await fixture(t);assert.equal((await call('conversation/export',{})).status,423);
 await call('create',{password});assert.equal((await call('conversation/export',{format:'md'})).status,409);
 const doc=(await (await call('document',{name:'../../lecture.md',text:'The expedition destination is Kyoto. 🌸\n'})).json()).document;
 await call('chat',{message:'What is the expedition destination?'});
 const state=await (await call('state')).json(),bytes=fs.readFileSync(vault.file);
 for(const format of ['md','txt']){
  const result=await call('conversation/export',{revision:state.conversationRevision,format});assert.equal(result.status,200);
  const file=(await result.json()).path;assert.equal(path.dirname(file),path.join(vault.root,'exports'));
  const content=fs.readFileSync(file,'utf8');assert.match(content,/Kyoto/);assert.match(content,/Retrieved source \[1\]/);assert.ok(content.includes(state.messages[1].model));
 }
 const note=await (await call('document/export',{id:doc.id,revision:doc.revision})).json();assert.equal(fs.readFileSync(note.path,'utf8'),doc.text);
 assert.deepEqual(fs.readFileSync(vault.file),bytes);
 assert.equal((await call('conversation/export',{revision:'stale',format:'md'})).status,409);
 assert.equal((await call('conversation/export',{revision:state.conversationRevision,format:'../../html'})).status,400);
 assert.equal((await call('document/export',{id:doc.id,revision:'stale'})).status,409);
 assert.equal((await call('document/export',{id:'missing',revision:doc.revision})).status,404);
 await call('history/clear',{});assert.equal((await call('conversation/export',{revision:state.conversationRevision,format:'md'})).status,409);
 await call('lock',{});assert.equal((await call('document/export',{id:doc.id,revision:doc.revision})).status,423);
});
test('export storage failure preserves vault and produces no partial exports',async t=>{
 const {call,vault}=await fixture(t);await call('create',{password});await call('chat',{message:'Hello'});
 const state=await (await call('state')).json(),bytes=fs.readFileSync(vault.file);
 fs.writeFileSync(path.join(vault.root,'exports'),'occupied');
 assert.equal((await call('conversation/export',{revision:state.conversationRevision,format:'md'})).status,400);
 assert.deepEqual(fs.readFileSync(vault.file),bytes);assert.equal(fs.readFileSync(path.join(vault.root,'exports'),'utf8'),'occupied');
 assert.deepEqual(fs.readdirSync(vault.root).sort(),['exports','profile.aicore']);
});
test('exports reject active generation rather than exporting a partial conversation',async t=>{
 let release,start;const started=new Promise(r=>start=r);
 const {call}=await fixture(t,{infer:async()=>{start();return new Promise(r=>release=r);}});
 await call('guest',{});const doc=(await (await call('document',{name:'a.txt',text:'Test'})).json()).document;
 const pending=call('chat',{message:'Hello'});await started;
 assert.equal((await call('conversation/export',{format:'txt'})).status,409);
 assert.equal((await call('document/export',{id:doc.id,revision:doc.revision})).status,409);
 release('Finished');assert.equal((await pending).status,200);
});
