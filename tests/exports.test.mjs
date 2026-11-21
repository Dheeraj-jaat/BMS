import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {saveExport,transcript,conversationRevision} from '../packages/documents/export.mjs';
import {messageParts} from '../apps/command-center/public/message.js';

test('research transcript preserves models and per-answer source snapshots as literal text',()=>{
 const source={citation:1,name:'<img src="https://invalid">.md',offset:8,text:'Osaka 🌸\n```\n<script>bad()</script>\n````'};
 const messages=[{role:'user',content:'Where?'},{role:'assistant',model:'local-model',content:'Osaka [1].',sources:[source]},{role:'assistant',model:'another-model',content:'Second [1].',sources:[{...source,text:'Second source'}]}];
 const md=transcript(messages,'md'),txt=transcript(messages,'txt');
 assert.ok(md.includes('`````text\n'+source.text+'\n`````'));
 assert.ok(md.includes('```text\n'+source.name+'\n```'));
 assert.ok(txt.includes(source.text));assert.ok(txt.includes('local-model'));assert.ok(txt.includes('another-model'));
 assert.equal(md.match(/Retrieved source \[1\]/g).length,2);
 assert.ok(md.includes(`Characters 9–${8+source.text.length}`));
 assert.notEqual(conversationRevision(messages),conversationRevision(messages.slice(1)));
 assert.throws(()=>transcript(messages,'html'),/Choose/);
});

test('exports are uniquely named and private, refuse links and missing roots, never use note names as paths',t=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'aicore-export-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 const first=saveExport(root,'note','md','one'),second=saveExport(root,'note','md','two');assert.notEqual(first,second);
 assert.equal(fs.readFileSync(first,'utf8'),'one');assert.equal(fs.statSync(first).mode&0o777,0o600);
 assert.throws(()=>saveExport(root,'../bad','txt','oops'));
 fs.rmSync(path.join(root,'exports'),{recursive:true});fs.mkdirSync(path.join(root,'outside'));fs.symlinkSync(path.join(root,'outside'),path.join(root,'exports'));
 assert.throws(()=>saveExport(root,'note','txt','secret'),/regular directory/);assert.deepEqual(fs.readdirSync(path.join(root,'outside')),[]);
 const missing=path.join(root,'missing');assert.throws(()=>saveExport(missing,'note','txt','secret'));assert.equal(fs.existsSync(missing),false);
 fs.symlinkSync(path.join(root,'outside'),path.join(root,'alias'));assert.throws(()=>saveExport(path.join(root,'alias'),'note','txt','secret'));
});

test('code fences preserve exact Unicode and indentation without interpreting markup',()=>{
 const source='Intro\n```python\n  print("🌸")\n<img src="x">\n```\nEnd';
 assert.deepEqual(messageParts(source),[{type:'text',text:'Intro\n'},{type:'code',language:'python',text:'  print("🌸")\n<img src="x">\n'},{type:'text',text:'End'}]);
 assert.deepEqual(messageParts('```python\nunclosed'),[{type:'text',text:'```python\nunclosed'}]);
 assert.equal(messageParts('````txt\n```\n````')[0].text,'```\n');
 assert.equal(messageParts('~~~js\r\nvalue\r\n~~~')[0].text,'value\r\n');
 assert.equal(messageParts('```js\nx\n```\n~~~txt\ny\n~~~').length,2);
});

test('interrupted export removes temporary plaintext instead of leaving a partial file',t=>{
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'aicore-export-full-'));t.after(()=>fs.rmSync(root,{recursive:true,force:true}));
 const write=fs.writeFileSync;
 try{
  fs.writeFileSync=(fd,content)=>{write(fd,String(content).slice(0,3));throw Object.assign(new Error('Simulated full disk'),{code:'ENOSPC'});};
  assert.throws(()=>saveExport(root,'note','txt','sensitive fixture'),{code:'ENOSPC'});
 }finally{fs.writeFileSync=write;}
 assert.deepEqual(fs.readdirSync(path.join(root,'exports')),[]);
 assert.equal(fs.readFileSync(saveExport(root,'note','txt','retry'),'utf8'),'retry');
});
