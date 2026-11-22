import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { randomBytes, timingSafeEqual, randomUUID, createHash } from 'node:crypto';
import { Vault, atomicWrite } from '../../packages/vault/vault.mjs';
import {currentId, currentTitle, chatRevision, libraryRevision, conversationList, changeConversation, clearDocumentConversations} from '../../packages/vault/conversations.mjs';
import { MODEL, getModel, retrieve, modelStatus, chatLocal } from '../../packages/model-router/router.mjs';
import { ensureRuntime } from '../../packages/model-router/runtime-service.mjs';
import { imageStatus, generateImage, mediaStatus, generateMedia } from '../../packages/media/image.mjs';
import { FEATURES } from '../../packages/shared-ui/features.mjs';
import {mediaSettings} from '../../packages/media/settings.mjs';
import {editMedia} from '../../packages/media/image.mjs';
import {extractDocument,validateImport} from '../../packages/documents/import.mjs';

import {conversationRevision, transcript, saveExport} from '../../packages/documents/export.mjs';

const PUBLIC = fileURLToPath(new URL('./public/', import.meta.url));
const MAX_BODY = 12 * 1024 * 1024;
async function body(req) {
  const chunks = []; let size = 0;
  for await (const chunk of req) { size += chunk.length; if (size > MAX_BODY) throw new Error('Request too large.'); chunks.push(chunk); }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); } catch { throw new Error('Invalid JSON request.'); }
}
function equal(a,b) { return typeof a === 'string' && Buffer.byteLength(a) === Buffer.byteLength(b) && timingSafeEqual(Buffer.from(a),Buffer.from(b)); }
const documentRevision = doc => createHash('sha256').update(JSON.stringify([doc.id,doc.name,doc.text])).digest('hex');
function validateDocument(doc) {
  if (typeof doc.name !== 'string' || !/\.(txt|md)$/i.test(doc.name) || doc.name.length>200 || typeof doc.text !== 'string' || !doc.text.trim() || doc.text.length>200000 || doc.text.includes('\0')) throw new Error('Choose a non-empty UTF-8 .txt or .md file, up to 200,000 characters.');
}
export function createApp({ dataRoot, infer = chatLocal, status = modelStatus, imageInfer = generateImage, imageHealth = imageStatus, mediaInfer = generateMedia, mediaHealth = mediaStatus, mediaEdit = editMedia, documentExtract = extractDocument, idleMs = 10 * 60 * 1000 } = {}) {
  const vault = new Vault(dataRoot), token = randomBytes(32).toString('hex');
  let preview = null, previewHistory=[];
  let lastActivity = Date.now(), active = null, generation = 0, mutation = false, failureCount = 0, retryAt = 0;
  const lock = () => { generation++; active?.abort(); preview=null; previewHistory=[]; vault.lock(); };
  const audit = (state,event) => { state.audit = [...state.audit, { at: new Date().toISOString(), event }].slice(-100); };
  const timer = setInterval(() => { if (vault.unlocked && (Date.now() - lastActivity > idleMs || (!vault.ephemeral && !vault.exists))) lock(); }, Math.min(idleMs,1000)); timer.unref();
  const server = http.createServer(async (req,res) => {
    const send = (code,data) => { if (!res.headersSent) { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(data)); } };
    res.setHeader('Cache-Control','no-store'); res.setHeader('X-Content-Type-Options','nosniff'); res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; media-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
    const expectedHost = `127.0.0.1:${server.address().port}`;
    if (req.headers.host !== expectedHost) return send(403,{ error: 'Host rejected.' });
    if (req.headers.origin && req.headers.origin !== `http://${expectedHost}`) return send(403,{ error: 'Origin rejected.' });
    const url = new URL(req.url, `http://${expectedHost}`);
    if (!url.pathname.startsWith('/api/')) {
      const files = { '/':'index.html', '/app.js':'app.js', '/message.js':'message.js', '/style.css':'style.css' };
      if (req.method !== 'GET' || !files[url.pathname]) return send(404,{ error: 'Not found.' });
      const name = files[url.pathname];
      res.setHeader('Content-Type',name.endsWith('.js') ? 'text/javascript' : name.endsWith('.css') ? 'text/css' : 'text/html');
      return res.end(fs.readFileSync(path.join(PUBLIC,name)));
    }
    if (!equal(req.headers.authorization,`Bearer ${token}`)) return send(401,{ error: 'Open AI_CORE using its launcher.' });
    if (!['GET','POST'].includes(req.method)) return send(405,{error:'Method not allowed.'});
    let held = false;
    try {
      if (req.method === 'GET' && url.pathname === '/api/health') return send(200,{service:'AI_CORE',version:'0.1.7-dev'});
      if (req.method === 'GET' && url.pathname === '/api/state') {
        const selectedModel = vault.state?.selectedModel || MODEL;
        const model = await status(undefined, selectedModel);
        return send(200,{ exists:vault.exists, unlocked:vault.unlocked, guest:vault.ephemeral, profile:vault.state?.profile, documents:vault.state?.documents.map(({id,name,text}) => ({id,name,characters:text.length})), messages:vault.state?.messages, conversationId:vault.state ? currentId(vault.state) : undefined, conversations:vault.state ? conversationList(vault.state) : undefined, libraryRevision:vault.state ? libraryRevision(vault.state) : undefined, chatRevision:vault.state ? chatRevision(vault.state) : undefined, conversationRevision:vault.state ? conversationRevision(vault.state.messages) : undefined, audit:vault.state?.audit, busy:!!active, selectedModel, model, image: imageHealth(), media: mediaHealth(), host:{ platform:os.platform(), arch:os.arch(), memoryGB:Math.round(os.totalmem()/1024**3) }, mode:'Local AI · network unrestricted', version:'0.1.7-dev' });
      }
      if (req.method === 'GET' && url.pathname === '/api/features') return send(200,FEATURES);
      if (req.method === 'GET' && url.pathname === '/api/backup') {
        if (!vault.unlocked) return send(423,{error:'Unlock your profile first.'});
        if (vault.ephemeral) return send(409,{error:'Temporary sessions have no saved vault. Create an encrypted profile before exporting a backup.'});
        res.setHeader('Content-Disposition','attachment; filename="AI_CORE-backup.aicore"'); res.setHeader('Content-Type','application/octet-stream');
        return res.end(fs.readFileSync(vault.file));
      }
      if (req.method !== 'POST') return send(404,{error:'Not found.'});
      if (url.pathname === '/api/shutdown') { lock();send(200,{ok:true});server.emit('shutdown');return; }
      if (url.pathname === '/api/lock') { lock(); return send(200,{ok:true}); }
      if (url.pathname === '/api/cancel') { generation++; active?.abort(); return send(200,{ok:true}); }
      if (url.pathname === '/api/activity') { if(vault.unlocked)lastActivity=Date.now(); return send(200,{ok:true}); }
      if (mutation) return send(409,{error:'Another change is in progress. Try again.'});
      mutation=true; held=true;
      if (!req.headers['content-type']?.startsWith('application/json')) return send(415,{error:'JSON content required.'});
      const requestGeneration = generation;
      const b = await body(req);
      if (requestGeneration !== generation) return send(409,{error:'Workspace changed while the request was arriving. Please retry.'});
      lastActivity = Date.now();
      if(url.pathname==='/api/guest') { if(active)return send(409,{error:'The previous generation is stopping. Try again in a moment.'});vault.startGuest();return send(200,{ok:true}); }
      if (['/api/create','/api/unlock','/api/restore'].includes(url.pathname)) {
        if(active)return send(409,{error:'Stop the current answer before changing your profile.'});
        if (Date.now() < retryAt) return send(429,{error:'Too many unlock attempts. Wait a moment before retrying.'});
        try {
          if (url.pathname === '/api/create') vault.create(b.password,b.profile);
          else if (url.pathname === '/api/restore') vault.restore(b.backup,b.password);
          else vault.unlock(b.password);
          failureCount=0; retryAt=0;
        } catch (e) { failureCount++; retryAt=Date.now()+Math.min(30000, Math.max(0,failureCount-2)*1000); throw e; }
        return send(200,{ok:true});
      }
      if (!vault.unlocked) return send(423,{error:'Unlock your profile first.'});
      if(['/api/image/export','/api/media/export'].includes(url.pathname)) {
        if(!preview || b.id!==preview.id)return send(409,{error:'Generate media in this session before saving it.'});
        const destination=saveExport(vault.root,preview.kind || 'image',preview.mime==='audio/wav'?'wav':preview.mime==='video/mp4'?'mp4':'png',Buffer.from(preview.data,'base64'));
        return send(200,{path:destination});
      }
      if(url.pathname==='/api/backup/create') {
        if(vault.ephemeral)return send(409,{error:'Save this temporary session as an encrypted profile before making a backup.'});
        const raw=fs.readFileSync(vault.file);
        const destination=path.join(vault.root,'backups',`AI_CORE-${new Date().toISOString().replace(/[:.]/g,'-')}-${randomBytes(4).toString('hex')}.aicore`);
        atomicWrite(destination,raw);
        if(!fs.readFileSync(destination).equals(raw))throw new Error('Backup verification failed. Keep the original profile and retry on healthy storage.');
        return send(200,{ok:true,path:destination,bytes:raw.length});
      }
      if (url.pathname === '/api/document/read') {
        const doc=vault.state.documents.find(d=>d.id===b.id);
        if(!doc)return send(404,{error:'Document not found. It may have been removed in another tab.'});
        return send(200,{...doc,revision:documentRevision(doc)});
      }
      if (url.pathname === '/api/document/search') {
        if(typeof b.query!=='string'||b.query.length>200)throw new Error('Search must be at most 200 characters.');
        const query=b.query.trim().toLowerCase();
        const results=vault.state.documents.flatMap(doc=>{
          const offset=doc.text.toLowerCase().indexOf(query);
          if(query&&!doc.name.toLowerCase().includes(query)&&offset<0)return [];
          const start=Math.max(0,offset-60);
          return [{id:doc.id,name:doc.name,characters:doc.text.length,excerpt:doc.text.slice(start,start+240)}];
        });
        return send(200,{results});
      }
      if (active) return send(409,{error:'Stop the current answer before changing your workspace.'});
      if(url.pathname==='/api/conversation/export') {
        if(!vault.state.messages.length)return send(409,{error:'Start a conversation before exporting it.'});
        if(b.revision!==conversationRevision(vault.state.messages))return send(409,{error:'Conversation changed. Refresh it before exporting.'});
        return send(200,{path:saveExport(vault.root,'conversation',b.format,transcript(vault.state.messages,b.format))});
      }
      if(url.pathname==='/api/document/export') {
        const doc=vault.state.documents.find(d=>d.id===b.id);
        if(!doc)return send(404,{error:'Document not found.'});
        if(b.revision!==documentRevision(doc))return send(409,{error:'Saved note changed. Reopen it before exporting.'});
        return send(200,{path:saveExport(vault.root,'note',/\.md$/i.test(doc.name)?'md':'txt',doc.text)});
      }
      const next = structuredClone(vault.state);
      if (['new','open','rename','delete'].some(action => url.pathname === '/api/conversation/'+action)) {
        if (b.revision !== libraryRevision(next)) return send(409,{error:'Conversations changed in another tab. Refresh the list before trying again.'});
        changeConversation(next, url.pathname.split('/').at(-1), b);
        audit(next,'Conversation '+({new:'created',open:'opened',rename:'renamed',delete:'removed'}[url.pathname.split('/').at(-1)]));
        vault.commit(next);
      } else if (url.pathname === '/api/model/select') {
        if (typeof b.model !== 'string') throw new Error('Choose a supported local model.');
        const chosen = getModel(b.model);
        const health = await status(undefined, chosen.id);
        if (requestGeneration !== generation || !vault.unlocked) return send(409,{error:'Workspace changed. Please retry.'});
        if (!health.available) return send(409,{error:'This model is not installed with its verified manifest.'});
        next.selectedModel = chosen.id; audit(next,'Local model changed'); vault.commit(next);
      } else if (url.pathname === '/api/document/import') {
        validateImport(b);
        if(next.documents.length>=30)throw new Error('This prototype supports up to 30 documents.');
        const controller=new AbortController(),epoch=generation;active=controller;
        mutation=false;held=false;
        try {
          const result=await documentExtract(b,controller.signal);
          if(epoch!==generation || !vault.unlocked || controller.signal.aborted)return send(409,{error:'Import cancelled or workspace locked. Nothing was saved.'});
          const doc={id:randomUUID(),name:b.name+'.txt',text:result.text};validateDocument(doc);
          next.documents.push(doc);audit(next,'Document text imported');vault.commit(next);
          return send(200,{ok:true,document:{...doc,revision:documentRevision(doc)},emptyPages:result.emptyPages || 0});
        }finally{if(active===controller)active=null;}
      } else if (url.pathname === '/api/document') {
        validateDocument(b);
        if (next.documents.length>=30) throw new Error('This prototype supports up to 30 documents.');
        const doc={id:randomUUID(),name:b.name,text:b.text};
        next.documents.push(doc); audit(next,'Document added'); vault.commit(next);
        return send(200,{ok:true,document:{...doc,revision:documentRevision(doc)}});
      } else if (url.pathname === '/api/document/update') {
        const index=next.documents.findIndex(d=>d.id===b.id);
        if(index<0)return send(404,{error:'Document not found. Your draft has not been saved.'});
        if(b.revision!==documentRevision(next.documents[index]))return send(409,{error:'This note changed in another tab. Your draft is still here. Copy it before reopening the saved note.'});
        validateDocument(b);
        const doc={id:b.id,name:b.name,text:b.text};
        next.documents[index]=doc;
        // Old source excerpts must not silently refer to revised text.
        clearDocumentConversations(next);audit(next,'Document edited and conversations cleared');vault.commit(next);
        return send(200,{ok:true,document:{...doc,revision:documentRevision(doc)}});
      } else if (url.pathname === '/api/document/delete') {
        if (!next.documents.some(d=>d.id===b.id)) throw new Error('Document not found.');
        next.documents=next.documents.filter(d=>d.id!==b.id);
        // Remove derived conversation excerpts as well as the original document.
        clearDocumentConversations(next); audit(next,'Document and conversation references removed'); vault.commit(next);
      } else if (url.pathname === '/api/history/clear') {
        if ((next.conversation || next.conversations?.length || b.revision !== undefined) && b.revision !== libraryRevision(next)) return send(409,{error:'Conversation changed. Refresh before clearing it.'});
        next.messages=[]; audit(next,'Conversation cleared'); vault.commit(next);
      } else if (['/api/media/edit','/api/media/undo'].includes(url.pathname)) {
        if(!preview || b.id!==preview.id)return send(409,{error:'This preview changed. Use its current editing controls.'});
        if(url.pathname==='/api/media/undo'){
          if(!previewHistory.length)return send(409,{error:'No edit to undo.'});
          preview={...previewHistory.pop(),id:randomUUID()};return send(200,{...preview,canUndo:previewHistory.length>0});
        }
        const original=preview,controller=new AbortController(),epoch=generation;active=controller;
        const timeout=setTimeout(()=>controller.abort(),45000);mutation=false;held=false;
        try{
          const result=await mediaEdit(original,{action:b.action,start:b.start,end:b.end},controller.signal);
          if(epoch!==generation || !vault.unlocked || controller.signal.aborted)return send(409,{error:'Edit cancelled or workspace locked.'});
          previewHistory=[...previewHistory,original].slice(-3);preview={...original,...result,id:randomUUID()};return send(200,{...preview,canUndo:true});
        }finally{clearTimeout(timeout);if(active===controller)active=null;}
      } else if (['/api/image','/api/media'].includes(url.pathname)) {
        if(typeof b.prompt !== 'string' || !b.prompt.trim() || b.prompt.length>1500) throw new Error('Enter a creative prompt of 1–1,500 characters.');
        const kind=url.pathname==='/api/image'?'image':b.kind;
        if(!['image','music','video'].includes(kind))throw new Error('Choose an available media type.');
        const settings=mediaSettings(kind,{model:b.model,preset:b.preset,seed:b.seed});
        const controller=new AbortController();active=controller;const epoch=generation;
        const timeout=setTimeout(()=>controller.abort(),540000);mutation=false;held=false;
        try {
          const selected=getModel(next.selectedModel || MODEL).id;
          const result=await (kind==='image'?imageInfer(b.prompt,controller.signal,selected,settings):mediaInfer(b.prompt,controller.signal,selected,kind,settings));
          if(epoch!==generation || !vault.unlocked || controller.signal.aborted)return send(409,{error:'Generation cancelled or workspace locked.'});
          preview={...result,id:randomUUID()};previewHistory=[];return send(200,{...preview,canUndo:false});
        } finally {clearTimeout(timeout);if(active===controller)active=null;}
      } else if (url.pathname === '/api/chat') {
        if ((next.conversation || next.conversations?.length || b.revision !== undefined) && b.revision !== chatRevision(next)) return send(409,{error:'The conversation changed in another tab. Your draft is still here. Check the conversation before sending again.'});
        if(b.model!==undefined && b.model!==(next.selectedModel || MODEL))return send(409,{error:'The model changed in another tab. Check the model picker and send again.'});
        if (typeof b.message !== 'string' || !b.message.trim() || b.message.length>8000) throw new Error('Enter a message of 1–8,000 characters.');
        const sources = retrieve(b.message,next.documents);
        const messages = [...next.messages,{role:'user',content:b.message}];
        const controller = new AbortController(); active=controller; const epoch=generation;
        const timeout=setTimeout(()=>controller.abort(),120000);
        mutation=false; held=false;
        try {
          const answer=await infer(messages,sources,controller.signal,undefined,getModel(next.selectedModel || MODEL).id);
          if (epoch !== generation || !vault.unlocked || controller.signal.aborted) return send(409,{error:'Answer cancelled or profile locked. Nothing was saved.'});
          next.messages=[...messages,{role:'assistant',content:answer,sources,model:next.selectedModel || MODEL}].slice(-200);
          if (next.conversation?.title === 'New conversation') next.conversation.title = currentTitle({...next,conversation:undefined});
          audit(next,'Local answer saved'); vault.commit(next);
        } finally { clearTimeout(timeout); if (active===controller) active=null; }
      } else return send(404,{error:'Not found.'});
      send(200,{ok:true});
    } catch (error) {
      const known = error.name === 'AbortError' || error.name === 'TimeoutError' ? 'The answer stopped or timed out. Nothing was saved. Try again with a shorter question.' : error.code ? 'Storage operation failed. Check that the data drive is connected and has free space.' : error.message;
      send(400,{error:known});
    } finally { if (held) mutation=false; }
  });
  server.on('close',()=>{clearInterval(timer);lock();});
  server.requestTimeout=150000; server.headersTimeout=10000;
  return {server,token,vault,lock};
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = path.resolve(process.env.AI_CORE_DATA || new URL('../../runtime/user/',import.meta.url).pathname);
  const runtimePromise=process.env.AI_CORE_RUNTIME ? ensureRuntime(path.resolve(process.env.AI_CORE_RUNTIME)) : Promise.resolve({stop(){}});
  const app=createApp({dataRoot:root});
  app.server.listen(0,'127.0.0.1',()=>{
    const url=`http://127.0.0.1:${app.server.address().port}/#${app.token}`;
    if(process.env.AI_CORE_LAUNCHER==='1') process.stdout.write(JSON.stringify({url})+'\n');
    else {
      fs.mkdirSync(root,{recursive:true,mode:0o700});
      fs.writeFileSync(path.join(root,'session.json'),JSON.stringify({url}),{mode:0o600});
      console.log('AI_CORE started. Open runtime/user/session.json locally for the private session URL.');
    }
  });
  app.server.on('shutdown',()=>{runtimePromise.then(r=>r.stop());app.server.close();setTimeout(()=>process.exit(0),1000).unref();});
  for(const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>{app.lock();runtimePromise.then(r=>r.stop());app.server.close();setTimeout(()=>process.exit(0),1000).unref();});
}
