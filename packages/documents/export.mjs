import fs from 'node:fs';
import path from 'node:path';
import {createHash, randomUUID} from 'node:crypto';
import {atomicWrite} from '../vault/vault.mjs';

export const conversationRevision = messages => createHash('sha256').update(JSON.stringify(messages)).digest('hex');

// Treat model output and imported material as literal text, including embedded HTML.
function literal(text) {
  let length=3;for(const match of text.matchAll(/`+/g))length=Math.max(length,match[0].length+1);
  const fence = '`'.repeat(length);
  return `${fence}text\n${text}${text.endsWith('\n')?'':'\n'}${fence}`;
}
export function transcript(messages, format) {
  if(!['md','txt'].includes(format))throw new Error('Choose Markdown or plain text.');
  const markdown=format==='md', heading=(text,level=2)=>markdown?'#'.repeat(level)+' '+text:text;
  const quote=text=>markdown?literal(text):text;
  const parts=[heading('AI_CORE conversation',1),'Local conversation export. Source numbers apply only to the answer immediately above them. Retrieved excerpts are not proof that an answer is correct.'];
  messages.forEach((message,index)=>{
    parts.push(heading(`${index+1}. ${message.role==='user'?'You':'AI_CORE answer'}`));
    if(message.model)parts.push('Model:\n'+quote(message.model));
    parts.push(quote(message.content));
    for(const source of message.sources || []){
      if(!Number.isSafeInteger(source.citation) || source.citation<1 || !Number.isSafeInteger(source.offset) || source.offset<0 || typeof source.name!=='string' || typeof source.text!=='string')throw new Error('This conversation contains an invalid source record and cannot be exported.');
      parts.push(heading(`Retrieved source [${source.citation}]`,3));
      parts.push('Document:\n'+quote(source.name));
      parts.push(`Characters ${source.offset+1}–${source.offset+source.text.length} (one-based, inclusive; JavaScript UTF-16 offsets).`);
      parts.push(quote(source.text));
    }
  });
  return parts.join('\n\n')+'\n';
}

export function saveExport(root, kind, extension, content) {
  if(!['conversation','note','image','music','video'].includes(kind) || !['md','txt','png','wav','mp4'].includes(extension))throw new Error('Unsupported export type.');
  // Never recreate a disappeared data root or follow an exports-directory symlink.
  if(!fs.lstatSync(root).isDirectory())throw new Error('Export storage is not a regular directory.');
  const dir=path.join(root,'exports');
  try { fs.mkdirSync(dir,{mode:0o700}); } catch(error) { if(error.code!=='EEXIST')throw error; }
  if(!fs.lstatSync(dir).isDirectory())throw new Error('Export folder must be a regular directory, not a link.');
  const destination=path.join(dir,`AI_CORE-${kind}-${randomUUID()}.${extension}`);
  atomicWrite(destination,content);
  return destination;
}
