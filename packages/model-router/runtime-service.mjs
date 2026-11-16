import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { modelStatus } from './router.mjs';

export async function ensureRuntime(root) {
  if((await modelStatus()).connected)return {owned:false,stop(){}};
  const candidates=['/opt/homebrew/bin/ollama','/usr/local/bin/ollama'];
  const executable=candidates.find(p=>fs.existsSync(p));
  if(!executable)return {owned:false,stop(){}};
  for(const dir of ['models','ollama-home'])fs.mkdirSync(path.join(root,dir),{recursive:true,mode:0o700});
  const log=fs.openSync(path.join(root,'ollama.log'),'a',0o600);
  const child=spawn(executable,['serve'],{env:{...process.env,HOME:path.join(root,'ollama-home'),OLLAMA_HOST:'127.0.0.1:11439',OLLAMA_MODELS:path.join(root,'models'),OLLAMA_NO_CLOUD:'1',OLLAMA_NOPRUNE:'1',OLLAMA_NOHISTORY:'1',OLLAMA_NUM_PARALLEL:'1',OLLAMA_MAX_LOADED_MODELS:'1'},stdio:['ignore',log,log]});
  let exited=false;
  child.on('error',()=>{exited=true;});
  child.on('exit',()=>{exited=true;fs.closeSync(log);});
  return {owned:true,stop(){if(!exited)child.kill('SIGTERM');}};
}
