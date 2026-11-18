import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawn} from 'node:child_process';
import {installationStatus} from '../model-router/installation.mjs';
import {ENDPOINT} from '../model-router/router.mjs';
import {mediaSettings} from './settings.mjs';
const ROOT=fileURLToPath(new URL('../../',import.meta.url));
const RUNTIME=path.resolve(process.env.AI_CORE_RUNTIME || path.join(ROOT,'runtime'));
export const MEDIA_MODELS=JSON.parse(fs.readFileSync(ROOT+'packages/media/models.json','utf8')).map(m=>({...m,source:'https://huggingface.co/'+m.repo}));
export const IMAGE_MODEL=MEDIA_MODELS.find(m=>m.kind==='image');
const presetParameters=preset=>Object.fromEntries(Object.entries(preset).filter(([key])=>!['label','available'].includes(key)).sort(([a],[b])=>a.localeCompare(b)));
export function mediaStatus(){return MEDIA_MODELS.map(model=>{
  try {
    const marker=JSON.parse(fs.readFileSync(path.join(RUNTIME,model.folder,'verified.json'),'utf8'));
    const ready=marker.revision===model.revision && marker.tested===true && fs.existsSync(path.join(RUNTIME,'media-venv/bin/python'));
    const tested=marker.testedPresets || [model.presets[0].id];
    const presets=model.presets.map(p=>({...p,available:ready && tested.includes(p.id) && (!marker.testedSettings || JSON.stringify(presetParameters(marker.testedSettings[p.id] || {}))===JSON.stringify(presetParameters(p)))}));
    return {...model,installation:installationStatus(model.id),available:presets.some(p=>p.available),presets};
  }
  catch{return {...model,installation:installationStatus(model.id),available:false,presets:model.presets.map(p=>({...p,available:false}))};}
});}
export function imageStatus(){return mediaStatus().find(m=>m.kind==='image');}
export const generateImage=(prompt,signal,selected,options)=>generateMedia(prompt,signal,selected,'image',options);
export async function generateMedia(prompt,signal,selectedTextModel,kind,options={}){
  const settings=mediaSettings(kind,options);
  const model=mediaStatus().find(m=>m.id===settings.model);
  if(!model?.available)throw new Error('This media model has not finished installation and its generation test.');
  if(!model.presets.find(p=>p.id===settings.preset)?.available)throw new Error('This quality preset has not passed its local generation test.');
  // Release text model memory before loading image weights on the 16 GB host.
  const runtimeSignal=AbortSignal.any([signal,AbortSignal.timeout(15000)]);
  const running=await fetch(ENDPOINT+'/api/ps',{signal:runtimeSignal,redirect:'error'});
  if(!running.ok)throw new Error('Could not check text model memory. Please retry.');
  for(const item of (await running.json()).models || []){
    const unload=await fetch(ENDPOINT+'/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:item.name,keep_alive:0}),signal:runtimeSignal,redirect:'error'});
    if(!unload.ok)throw new Error('Could not release text model memory. Please retry.');
  }
  const seed=settings.seed ?? Math.floor(Math.random()*2147483647);
  return runMediaWorker(kind==='image'?'generate-image.py':'generate-media.py',{...settings,prompt,seed,kind},signal,{model:model.id,preset:settings.preset});
}
export function editMedia(preview,operation,signal){
  const allowed={image:['rotate','flip','square'],music:['trim','normalize'],video:['trim']};
  if(!allowed[preview.kind]?.includes(operation.action))throw new Error('Choose a supported edit for this preview.');
  if(operation.action==='trim' && (!Number.isFinite(operation.start)||!Number.isFinite(operation.end)||operation.start<0||operation.end<=operation.start||operation.end>preview.duration))throw new Error('Trim times must be inside the preview, with end after start.');
  return runMediaWorker('edit-media.py',{kind:preview.kind,data:preview.data,action:operation.action,start:operation.start,end:operation.end},signal,{model:preview.model,preset:preview.preset,seed:preview.seed,edit:operation.action});
}
function runMediaWorker(script,request,signal,metadata){
  const {kind}=request;
  signal.throwIfAborted();
  return new Promise((resolve,reject)=>{
    const started=performance.now();
    const child=spawn(path.join(RUNTIME,'media-venv/bin/python'),[ROOT+'scripts/'+script],{cwd:ROOT,detached:process.platform!=='win32',stdio:['pipe','pipe','pipe'],signal,env:{...process.env,HF_HUB_DISABLE_TELEMETRY:'1',AI_CORE_RUNTIME:RUNTIME}});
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
      try{const result=JSON.parse(output);const bytes=Buffer.from(result.data,'base64');const valid=kind==='image'?result.mime==='image/png' && bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])):kind==='music'?result.mime==='audio/wav' && bytes.toString('ascii',0,4)==='RIFF':result.mime==='video/mp4' && bytes.toString('ascii',4,8)==='ftyp';if(!valid)throw new Error();settled=true;resolve({...result,...metadata,kind,elapsedSeconds:Math.round((performance.now()-started)/100)/10});}
      catch{fail(new Error('The media worker returned an invalid result.'));}
    });
    child.stdin.end(JSON.stringify(request));
  });
}
