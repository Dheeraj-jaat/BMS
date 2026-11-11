import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { modelStatus } from '../packages/model-router/router.mjs';
const root=fileURLToPath(new URL('../runtime/',import.meta.url));
const health=await modelStatus();
if(health.connected){console.log('A runtime already occupies port 11439. No settings were changed. Close it before starting this managed runtime.');process.exit(1);}
for(const dir of ['models','ollama-home'])fs.mkdirSync(path.join(root,dir),{recursive:true,mode:0o700});
const env={...process.env,HOME:path.join(root,'ollama-home'),OLLAMA_HOST:'127.0.0.1:11439',OLLAMA_MODELS:path.join(root,'models'),OLLAMA_NO_CLOUD:'1',OLLAMA_NOHISTORY:'1'};
const log=fs.openSync(path.join(root,'ollama.log'),'a',0o600);
const child=spawn('ollama',['serve'],{env,stdio:['ignore',log,log]});
child.on('error',()=>{console.error('Ollama was not found. Install it on this host first.');process.exitCode=1;});
let stopping=false;
const stop=()=>{stopping=true;child.kill('SIGTERM');};
process.on('SIGINT',stop);process.on('SIGTERM',stop);
child.on('exit',code=>{fs.closeSync(log);process.exitCode=stopping?0:(code??1);});
console.log('AI_CORE local runtime starting. Cloud features disabled. Close this terminal with Ctrl+C to stop.');
