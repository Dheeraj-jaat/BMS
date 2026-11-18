import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const ROOT=path.join(process.env.AI_CORE_RUNTIME || fileURLToPath(new URL('../../runtime/',import.meta.url)),'install-status');
export function installationStatus(id){
  if(typeof id!=='string'||!/^[a-z0-9:._-]+$/i.test(id))return null;
  try{
    const state=JSON.parse(fs.readFileSync(path.join(ROOT,id.replaceAll(':','_')+'.json'),'utf8'));
    if(state.status==='downloading') {
      if(Number.isSafeInteger(state.pid) && state.pid>0) {
        try{process.kill(state.pid,0);}catch(error){if(error.code==='ESRCH')state.status='interrupted';}
      } else if(Date.now()-state.updatedAt>10*60*1000)state.status='interrupted';
    }
    return {status:state.status,percent:Math.max(0,Math.min(100,Math.round(state.percent))),updatedAt:state.updatedAt};
  }catch{return null;}
}
