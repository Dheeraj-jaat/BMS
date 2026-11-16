import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {installationStatus} from '../model-router/installation.mjs';
import {ENDPOINT} from '../model-router/router.mjs';
const ROOT=fileURLToPath(new URL('../../',import.meta.url));
const RUNTIME=path.resolve(process.env.AI_CORE_RUNTIME || path.join(ROOT,'runtime'));
export const MEDIA_MODELS=JSON.parse(fs.readFileSync(ROOT+'packages/media/models.json','utf8')).map(m=>({...m,source:'https://huggingface.co/'+m.repo}));
export const IMAGE_MODEL=MEDIA_MODELS.find(m=>m.kind==='image');
export function mediaStatus(){return MEDIA_MODELS.map(model=>{
  try {const marker=JSON.parse(fs.readFileSync(path.join(RUNTIME,model.folder,'verified.json'),'utf8'));return {...model,installation:installationStatus(model.id),available:marker.revision===model.revision && marker.tested===true && fs.existsSync(path.join(RUNTIME,'media-venv/bin/python'))};}
  catch{return {...model,installation:installationStatus(model.id),available:false};}
});}
export function imageStatus(){return mediaStatus().find(m=>m.kind==='image');}
export const generateImage=(prompt,signal,selected)=>generateMedia(prompt,signal,selected,'image');
export async function generateMedia(prompt,signal,selectedTextModel,kind){
  const model=mediaStatus().find(m=>m.kind===kind);
  if(!model?.available)throw new Error('This media model has not finished installation and its generation test.');
  // Release text model memory before loading image weights on the 16 GB host.
  const runtimeSignal=AbortSignal.any([signal,AbortSignal.timeout(15000)]);
  const running=await fetch(ENDPOINT+'/api/ps',{signal:runtimeSignal,redirect:'error'});
  if(!running.ok)throw new Error('Could not check text model memory. Please retry.');
  for(const item of (await running.json()).models || []){
    const unload=await fetch(ENDPOINT+'/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:item.name,keep_alive:0}),signal:runtimeSignal,redirect:'error'});
    if(!unload.ok)throw new Error('Could not release text model memory. Please retry.');
  }
  signal.throwIfAborted();
  return new Promise((resolve,reject)=>{
    const seed=Math.floor(Math.random()*2147483647);
    const child=spawn(path.join(RUNTIME,'media-venv/bin/python'),[ROOT+(kind==='image'?'scripts/generate-image.py':'scripts/generate-media.py')],{cwd:ROOT,detached:process.platform!=='win32',stdio:['pipe','pipe','pipe'],signal,env:{...process.env,HF_HUB_DISABLE_TELEMETRY:'1',AI_CORE_RUNTIME:RUNTIME}});
    let output='',size=0,settled=false,workerFailure=null;
    const fail=error=>{if(!settled){settled=true;reject(error);}};
    child.on('error',error=>{if(error.name!=='AbortError')fail(error);});child.stdin.on('error',()=>{});
    // Do not persist library logs, which may contain the prompt.
    child.stderr.resume();
    child.stdout.on('data',chunk=>{size+=chunk.length;if(size>5*1024*1024){workerFailure=new Error('Media exceeded the preview limit.');killOnAbort();}else output+=chunk;});
    const killOnAbort=()=>{try{process.platform==='win32'?child.kill('SIGKILL'):process.kill(-child.pid,'SIGKILL');}catch{}};signal.addEventListener('abort',killOnAbort,{once:true});
    child.on('close',code=>{
      signal.removeEventListener('abort',killOnAbort);
      if(settled)return;
      if(signal.aborted)return fail(new Error('Media generation cancelled.'));
      if(workerFailure)return fail(workerFailure);
      if(code!==0)return fail(new Error('Local media generation failed. No result was saved.'));
      try{const result=JSON.parse(output);const bytes=Buffer.from(result.data,'base64');const valid=kind==='image'?result.mime==='image/png' && bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):kind==='music'?result.mime==='audio/wav' && bytes.toString('ascii',0,4)==='RIFF':result.mime==='video/mp4' && bytes.toString('ascii',4,8)==='ftyp';if(!valid)throw new Error();settled=true;resolve({...result,model:model.id,kind});}
      catch{fail(new Error('The media worker returned an invalid result.'));}
    });
    child.stdin.end(JSON.stringify({prompt,seed,kind}));
  });
}
