import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {validateImport} from '../packages/documents/import.mjs';

test('document importer rejects unsupported names, oversized and noncanonical input',()=>{
  assert.equal(validateImport({name:'Trip.PDF',data:Buffer.from('%PDF').toString('base64')}),'pdf');
  for(const input of [null,{name:'a.exe',data:'aaaa'},{name:'a.pdf',data:'!'}, {name:'a.pdf',data:'a'.repeat(7*1024**2)},{name:'a\0.pdf',data:'aaaa'}])assert.throws(()=>validateImport(input));
});

for(const mode of ['cancel','overflow'])test(`document worker ${mode} reaps parser before releasing slot`,async t=>{
  const root=fs.mkdtempSync(path.join(os.tmpdir(),'aicore-parser-'));
  t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
  for(const folder of ['packages/documents','scripts','runtime/media-venv/bin'])fs.mkdirSync(path.join(root,folder),{recursive:true});
  fs.copyFileSync(new URL('../packages/documents/import.mjs',import.meta.url),path.join(root,'packages/documents/import.mjs'));
  fs.symlinkSync(process.execPath,path.join(root,'runtime/media-venv/bin/python'));
  fs.writeFileSync(path.join(root,'scripts/extract-document.py'),`const fs=require('node:fs');fs.writeFileSync('worker.pid',String(process.pid));${mode==='overflow'?"process.stdout.write('x'.repeat(2*1024*1024));":''}setInterval(()=>{},1000);`);
  const {extractDocument}=await import(pathToFileURL(path.join(root,'packages/documents/import.mjs')));
  const controller=new AbortController();const pending=extractDocument({name:'a.pdf',data:'YWJj'},controller.signal);
  const rejected=assert.rejects(pending,mode==='cancel'?/cancelled/:/200,000/);
  let pid;
  for(let n=0;n<100;n++){
    if(fs.existsSync(path.join(root,'worker.pid'))){pid=Number(fs.readFileSync(path.join(root,'worker.pid'),'utf8'));break;}
    await new Promise(r=>setTimeout(r,10));
  }
  assert.ok(pid);if(mode==='cancel')controller.abort();await rejected;
  assert.throws(()=>process.kill(pid,0),{code:'ESRCH'});
});
