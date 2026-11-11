import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Vault, openEnvelope } from '../packages/vault/vault.mjs';
const password='test-only passphrase 1234';
function fixture(t) { const root=fs.mkdtempSync(path.join(os.tmpdir(),'aicore-test-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));return root; }
test('encrypted save, lock, reopen, and independent backup restore',t=>{
  const root=fixture(t),v=new Vault(path.join(root,'one'));v.create(password);
  const next=structuredClone(v.state);next.documents.push({id:'doc',name:'note.txt',text:'private sentinel secret'});v.commit(next);
  const raw=fs.readFileSync(v.file,'utf8');assert.ok(!raw.includes('private sentinel secret'));assert.ok(!raw.includes(password));
  v.lock();assert.equal(v.state,null);assert.equal(v.key,null);v.unlock(password);assert.equal(v.state.documents[0].text,'private sentinel secret');
  const restored=new Vault(path.join(root,'two'));restored.restore(raw,password);restored.unlock(password);assert.deepEqual(restored.state,v.state);
  assert.throws(()=>restored.restore(raw,password),/empty data directory/);
});
test('wrong passwords and authenticated ciphertext corruption are rejected',t=>{
  const v=new Vault(fixture(t));v.create(password);v.lock();const raw=fs.readFileSync(v.file,'utf8');
  assert.throws(()=>v.unlock('wrong password long enough'),/Incorrect/);assert.equal(v.unlocked,false);
  const e=JSON.parse(raw);const bytes=Buffer.from(e.ciphertext,'base64');bytes[0]^=1;e.ciphertext=bytes.toString('base64');
  assert.throws(()=>openEnvelope(JSON.stringify(e),password),/Incorrect/);
  e.version=999;assert.throws(()=>openEnvelope(JSON.stringify(e),password),/Unsupported/);
  assert.equal(fs.readFileSync(v.file,'utf8'),raw);
});
test('failed writes leave prior in-memory state and encrypted file intact',t=>{
  const root=fixture(t),v=new Vault(root);v.create(password);const raw=fs.readFileSync(v.file,'utf8');
  const original=v.file;v.file=path.join(root,'missing-parent','profile.aicore');
  assert.throws(()=>v.commit({...v.state,profile:'new'}),/disappeared/);assert.equal(v.unlocked,false);assert.equal(fs.readFileSync(original,'utf8'),raw);assert.ok(!fs.existsSync(path.dirname(v.file)));
});
test('short passphrases, duplicate vault creation and malformed backups fail safely',t=>{
  const v=new Vault(fixture(t));assert.throws(()=>v.create('short'),/passphrase/);assert.equal(v.exists,false);
  assert.throws(()=>v.restore('{}',password),/Unsupported/);assert.equal(v.exists,false);
  v.create(password);assert.throws(()=>v.create(password),/already exists/);
});
test('symlink vault writes are refused',t=>{
  const root=fixture(t),v=new Vault(root);v.create(password);const old=v.file+'.old';fs.renameSync(v.file,old);fs.symlinkSync(old,v.file);
  assert.throws(()=>v.commit({...v.state,profile:'modified'}),/symlink/);assert.equal(v.state.profile,'Personal');
});
