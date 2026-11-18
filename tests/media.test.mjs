import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {MEDIA_MODELS} from '../packages/media/image.mjs';

test('media readiness uses the configured workspace and requires matching tested weights and runtime',t=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'aicore-media-status-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const inspect=()=>JSON.parse(execFileSync(process.execPath,['--input-type=module','-e',"import {mediaStatus} from './packages/media/image.mjs'; console.log(JSON.stringify(mediaStatus().map(m=>({id:m.id,available:m.available,installation:m.installation,presets:m.presets}))))"],{cwd:path.resolve(import.meta.dirname,'..'),env:{...process.env,AI_CORE_RUNTIME:root},encoding:'utf8'}));
  assert.ok(inspect().every(m=>!m.available));
  const model=MEDIA_MODELS[0],folder=path.join(root,model.folder);fs.mkdirSync(folder);
  const marker=record=>fs.writeFileSync(path.join(folder,'verified.json'),JSON.stringify(record));
  marker({revision:model.revision,tested:true});
  assert.equal(inspect()[0].available,false,'Python must exist in the selected workspace');
  fs.mkdirSync(path.join(root,'media-venv/bin'),{recursive:true});fs.writeFileSync(path.join(root,'media-venv/bin/python'),'');
  marker({revision:model.revision,tested:false});assert.equal(inspect()[0].available,false);
  marker({revision:'changed',tested:true});assert.equal(inspect()[0].available,false);
  marker({revision:model.revision,tested:true});assert.equal(inspect()[0].available,true);
  assert.equal(inspect()[0].presets[1].available,false,'untested quality stays disabled');
  marker({revision:model.revision,tested:true,testedPresets:['fast'],testedSettings:{fast:{...model.presets[0],steps:999}}});
  assert.equal(inspect()[0].available,false,'changed preset parameters require a new test');
  marker({revision:model.revision,tested:true,testedPresets:['fast'],testedSettings:{fast:model.presets[0]}});
  assert.equal(inspect()[0].available,true);
  fs.mkdirSync(path.join(root,'install-status'));fs.writeFileSync(path.join(root,'install-status',model.id+'.json'),JSON.stringify({status:'downloading',percent:37.6,updatedAt:1000}));
  assert.deepEqual(inspect()[0].installation,{status:'interrupted',percent:38,updatedAt:1000});
  fs.writeFileSync(path.join(root,'install-status',model.id+'.json'),JSON.stringify({status:'downloading',percent:40,updatedAt:1000,pid:process.pid}));
  assert.equal(inspect()[0].installation.status,'downloading','A live installer remains active during long hash checks');
  assert.ok(inspect().slice(1).every(m=>!m.available),'Other model markers are required independently');
});

test('media settings have compatible defaults and bounded presets',async()=>{
  const {mediaSettings,CATALOG}=await import('../packages/media/settings.mjs');
  assert.deepEqual(mediaSettings('image'),{model:'flux2-klein-4b',preset:'fast'});
  assert.deepEqual(mediaSettings('video',{model:'ltx-video-2b',preset:'long',seed:0}),{model:'ltx-video-2b',preset:'long',seed:0});
  for(const model of CATALOG)for(const preset of model.presets)assert.equal(mediaSettings(model.kind,{model:model.id,preset:preset.id}).preset,preset.id);
  for(const input of [null,[],{seed:'42'},{seed:Infinity},{model:'musicgen-small'},{preset:'100-hour'}])assert.throws(()=>mediaSettings('image',input));
});

for(const mode of ['cancel','overflow'])test(`real worker ${mode} releases its process before rejecting`,async t=>{
  const {default:http}=await import('node:http');
  const {pathToFileURL}=await import('node:url');
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'aicore-worker-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  const runtime=http.createServer((req,res)=>{res.setHeader('Content-Type','application/json');res.end('{"models":[]}');});
  await new Promise(r=>runtime.listen(0,'127.0.0.1',r));t.after(()=>runtime.close());
  for(const folder of ['packages/media','packages/model-router','scripts','runtime/media-venv/bin','runtime/image-model'])fs.mkdirSync(path.join(root,folder),{recursive:true});
  fs.copyFileSync(new URL('../packages/media/image.mjs',import.meta.url),path.join(root,'packages/media/image.mjs'));
  fs.copyFileSync(new URL('../packages/media/settings.mjs',import.meta.url),path.join(root,'packages/media/settings.mjs'));
  fs.writeFileSync(path.join(root,'packages/media/models.json'),JSON.stringify(MEDIA_MODELS));
  fs.writeFileSync(path.join(root,'packages/model-router/router.mjs'),`export const ENDPOINT='http://127.0.0.1:${runtime.address().port}';`);
  fs.writeFileSync(path.join(root,'packages/model-router/installation.mjs'),'export function installationStatus(){return null}');
  fs.symlinkSync(process.execPath,path.join(root,'runtime/media-venv/bin/python'));
  fs.writeFileSync(path.join(root,'runtime/image-model/verified.json'),JSON.stringify({revision:MEDIA_MODELS[0].revision,tested:true}));
  fs.writeFileSync(path.join(root,'scripts/generate-image.py'),`const fs=require('node:fs');fs.writeFileSync('worker.pid',String(process.pid));process.on('SIGTERM',()=>{});${mode==='overflow'?"process.stdout.write('x'.repeat(6*1024*1024));":''}setInterval(()=>{},1000);`);
  const {generateMedia}=await import(pathToFileURL(path.join(root,'packages/media/image.mjs')));
  const controller=new AbortController();const result=generateMedia('synthetic',controller.signal,'unused','image');
  const rejected=assert.rejects(result,mode==='cancel'?/cancelled/:/preview limit/);
  let pid;
  for(let n=0;n<100;n++){
    if(fs.existsSync(path.join(root,'worker.pid'))){pid=Number(fs.readFileSync(path.join(root,'worker.pid'),'utf8'));break;}
    await new Promise(r=>setTimeout(r,10));
  }
  assert.ok(pid,'worker started');
  if(mode==='cancel')controller.abort();
  await rejected;
  assert.throws(()=>process.kill(pid,0),{code:'ESRCH'},'generation promise must not reject before the worker is reaped');
});
