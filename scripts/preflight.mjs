import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
// Read the session token privately; never print a URL, token or profile content.
try {
 const session=JSON.parse(fs.readFileSync(path.join(root,'runtime/user/session.json'),'utf8'));
 const url=new URL(session.url);
 if(url.protocol!=='http:' || url.hostname!=='127.0.0.1' || !url.port || !/^#[a-f0-9]{64}$/.test(url.hash))throw new Error('Invalid local session.');
 const response=await fetch(url.origin+'/api/state',{headers:{Authorization:'Bearer '+url.hash.slice(1)},signal:AbortSignal.timeout(15000)});
 if(!response.ok)throw new Error('Local service unavailable.');
 const state=await response.json(),expected=JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8')).version;
 let ready=state.version===expected && state.model.connected;
 console.log('AI_CORE presentation preflight');console.log(`App ${state.version}${state.version===expected?'':' — restart with Stop/Start AI_CORE.command to load the latest build'}`);
 console.log('Text runtime: '+(state.model.connected?'connected':'not connected'));
 for(const model of state.model.models || []){console.log(`${model.available?'READY':'UNAVAILABLE'}  ${model.label}`);ready &&= model.available;}
 for(const model of state.media || []){const presets=model.presets || [];console.log(`${model.available?'READY':'UNAVAILABLE'}  ${model.label} (${presets.filter(p=>p.available).length}/${presets.length} tested presets available)`);ready &&= model.available;}
 const disk=fs.statfsSync(path.join(root,'runtime'));console.log('Available storage: '+(disk.bavail*disk.bsize/1024**3).toFixed(1)+' GiB');
 console.log(state.busy?'A generation is active. Let it finish before presenting.':'No generation is active in the app.');
 console.log('This checks service/model readiness, not a new generation. See docs/demo/COLLEGE_DEMO.md for the live walkthrough.');
 if(!ready)process.exitCode=1;
} catch {console.error('Preflight could not reach a valid local service. Open Start AI_CORE.command and retry. No profile was changed.');process.exitCode=1;}
