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
  const inspect=()=>JSON.parse(execFileSync(process.execPath,['--input-type=module','-e',"import {mediaStatus} from './packages/media/image.mjs'; console.log(JSON.stringify(mediaStatus().map(m=>({id:m.id,available:m.available,installation:m.installation}))))"],{cwd:path.resolve(import.meta.dirname,'..'),env:{...process.env,AI_CORE_RUNTIME:root},encoding:'utf8'}));
  assert.ok(inspect().every(m=>!m.available));
  const model=MEDIA_MODELS[0],folder=path.join(root,model.folder);fs.mkdirSync(folder);
  const marker=record=>fs.writeFileSync(path.join(folder,'verified.json'),JSON.stringify(record));
  marker({revision:model.revision,tested:true});
  assert.equal(inspect()[0].available,false,'Python must exist in the selected workspace');
  fs.mkdirSync(path.join(root,'media-venv/bin'),{recursive:true});fs.writeFileSync(path.join(root,'media-venv/bin/python'),'');
  marker({revision:model.revision,tested:false});assert.equal(inspect()[0].available,false);
  marker({revision:'changed',tested:true});assert.equal(inspect()[0].available,false);
  marker({revision:model.revision,tested:true});assert.equal(inspect()[0].available,true);
  fs.mkdirSync(path.join(root,'install-status'));fs.writeFileSync(path.join(root,'install-status',model.id+'.json'),JSON.stringify({status:'downloading',percent:37.6,updatedAt:1000}));
  assert.deepEqual(inspect()[0].installation,{status:'downloading',percent:38,updatedAt:1000});
  assert.ok(inspect().slice(1).every(m=>!m.available),'Other model markers are required independently');
});
