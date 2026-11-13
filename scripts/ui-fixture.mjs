// Synthetic, temporary UI fixture. Never uses the user's profile directory.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createApp } from '../apps/command-center/server.mjs';
const root=fs.mkdtempSync(path.join(os.tmpdir(),'aicore-ui-fixture-'));
const slow=process.argv.includes('--slow-answer');
const app=createApp({dataRoot:root,...(slow?{status:async()=>({available:true,connected:true}),infer:async()=>{await new Promise(resolve=>setTimeout(resolve,5000));return 'Synthetic delayed test answer.';}}:{})});
const empty=process.argv.includes('--empty');
if(!empty){
app.vault.create('synthetic UI test passphrase','UI verification');
app.vault.commit({...app.vault.state,documents:[{id:'fixture',name:'synthetic-note.txt',text:'The synthetic verification city is Kyoto.'}]});
app.lock();
}
app.server.listen(0,'127.0.0.1',()=>{
  fs.mkdirSync('runtime',{recursive:true,mode:0o700});
  fs.writeFileSync(`runtime/ui-fixture-${empty?'empty':'saved'}-session.json`,JSON.stringify({url:`http://127.0.0.1:${app.server.address().port}/#${app.token}`,root}),{mode:0o600});
  console.log('Synthetic UI fixture ready; private connection file written.');
});
for(const signal of ['SIGTERM','SIGINT'])process.on(signal,()=>{
  app.lock();app.server.closeAllConnections();app.server.close(()=>{fs.rmSync(root,{recursive:true,force:true});process.exit(0);});
});
