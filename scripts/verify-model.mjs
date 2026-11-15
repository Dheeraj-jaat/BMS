// Verify the downloaded model against the pinned manifest and each layer digest.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {MODEL,MODEL_DIGEST,getModel} from '../packages/model-router/router.mjs';
const root=path.resolve('runtime/models');
const selected=getModel(process.argv[2] || MODEL);
const [name,tag]=selected.id.split(':');
const manifestPath=path.join(root,'manifests/registry.ollama.ai/library',name,tag);
const raw=fs.readFileSync(manifestPath);
const digest=createHash('sha256').update(raw).digest('hex');
if(digest!==selected.digest)throw new Error('Downloaded manifest does not match the pinned version.');
const manifest=JSON.parse(raw),verified=[];
for(const layer of [manifest.config,...manifest.layers]){
  if(!/^sha256:[a-f0-9]{64}$/.test(layer.digest))throw new Error('Invalid layer digest.');
  const file=path.join(root,'blobs',layer.digest.replace(':','-'));
  const hash=createHash('sha256');
  for await(const chunk of fs.createReadStream(file))hash.update(chunk);
  const actual='sha256:'+hash.digest('hex');
  if(actual!==layer.digest||fs.statSync(file).size!==layer.size)throw new Error('Model layer failed verification.');
  verified.push({digest:actual,size:layer.size,mediaType:layer.mediaType});
  if(layer.mediaType==='application/vnd.ollama.image.license'){
    const license=fs.readFileSync(file,'utf8');
    if(!license.includes('Apache License')||!license.includes('Version 2.0'))throw new Error('Review the model license before using this model.');
    fs.writeFileSync(`LICENSES/${name}-${tag}-Apache-2.0.txt`,license);
  }
}
fs.writeFileSync(`project/evidence/${name}-${tag}-integrity.json`,JSON.stringify({verifiedAt:new Date().toISOString(),model:selected.id,manifestDigest:digest,layers:verified},null,2)+'\n');
console.log('Pinned manifest and '+verified.length+' layers verified for '+selected.id);
