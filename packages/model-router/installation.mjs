import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
const ROOT=fileURLToPath(new URL('../../runtime/install-status/',import.meta.url));
export function installationStatus(id){
  if(typeof id!=='string'||!/^[a-z0-9:._-]+$/i.test(id))return null;
  try{
    const state=JSON.parse(fs.readFileSync(ROOT+id.replaceAll(':','_')+'.json','utf8'));
    return {status:state.status,percent:Math.max(0,Math.min(100,Math.round(state.percent))),updatedAt:state.updatedAt};
  }catch{return null;}
}
