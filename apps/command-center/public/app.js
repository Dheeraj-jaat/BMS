import {messageParts} from './message.js';
const $ = id => document.getElementById(id);
let token = location.hash.slice(1), state = null, view = 'home', sending = false, stateFingerprint='', refreshInFlight=null, refreshAgain=false, activityAt=0;
if(token)sessionStorage.setItem('ai-core-session',token);else token=sessionStorage.getItem('ai-core-session')||'';
history.replaceState(null,'',location.pathname);
let connection = 'checking', conversationWorking = false;
const chatDrafts = new Map();
function connectionStatus(problem) {
  connection = problem || 'ready';
  $('connection-banner').hidden = !problem;
  if (!problem) return;
  $('connection-title').textContent = problem === 'version' ? 'Finish updating your workspace' : problem === 'auth' ? 'Open a fresh workspace window' : 'The local workspace is not responding';
  $('connection-detail').textContent = problem === 'version'
    ? 'This window and the running app use different builds. Save or export temporary work in your existing window, then lock it. Open Stop AI_CORE.command followed by Start AI_CORE.command to load the update.'
    : problem === 'auth'
    ? 'Open Start AI_CORE.command from your project folder. It opens the current private session. An old bookmark or copied address cannot reconnect by itself.'
    : 'Your unsent text stays in this tab. Use Check connection to retry. If the service stopped, open Start AI_CORE.command from your project folder, then use the new window.';
  if ($('unlock-dialog').open) { $('password').value=''; $('password-confirm').value=''; $('unlock-dialog').close(); }
}
async function api(route, payload) {
  let response;
  try {
    response = await fetch('/api/'+route,{method:payload===undefined?'GET':'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:payload===undefined?undefined:JSON.stringify(payload),signal:payload===undefined?AbortSignal.timeout(8000):undefined});
  } catch {
    connectionStatus('offline');
    throw new Error(payload===undefined ? 'Connection interrupted. Your drafts are still here.' : 'Connection interrupted. Check the workspace before retrying: the last action may have completed. Your drafts are still here.');
  }
  if(response.status===401){connectionStatus('auth');throw new Error('This window needs a fresh session. Open Start AI_CORE.command.');}
  const data = await response.json();
  if(!response.ok) throw new Error(data.error || 'Request failed.');
  return data;
}
let editingNote=null, editorDirty=false, editorSaving=false, noteRequest=0, searchRequest=0, searchResults=null;
let importing=false,importRequest=0;
function notice(message) { if($('unlock-dialog').open)$('unlock-error').textContent=message; $('notice').textContent=message; $('notice').hidden=!message; }
function element(tag,text,className) { const e=document.createElement(tag); if(text!==undefined)e.textContent=text; if(className)e.className=className; return e; }
function showView(name) {
  view=name;
  if(name==='features')guard(async()=>{const list=await api('features');$('feature-list').replaceChildren();for(const f of list){const row=element('article',undefined,'feature-row');row.append(element('h2',f.name),element('span',f.status,'feature-status'),element('p',f.detail));if(f.view){const button=element('button','Open →','text-button');button.onclick=()=>showView(f.view);row.append(button);}$('feature-list').append(row);}});
  document.querySelectorAll('.view').forEach(e=>e.hidden=e.id!==name);
  document.querySelectorAll('.nav-item').forEach(e=>e.classList.toggle('active',e.dataset.view===name));
  if(state){if(name==='studio')renderMediaStatus();else $('model-select').value=view==='studio'?'studio:'+$('media-kind').value:state.selectedModel || state.model.model;}
  if(state)updateRuntimePill();
  $('breadcrumb').textContent='Workspace / '+({home:'Overview',chat:'Ask AI',files:'Knowledge',studio:'Creative studio',models:'Models & runtime',security:'Privacy & recovery',features:'Feature checklist'}[name]);
}
function requireUnlock() { if(!state?.unlocked){openUnlock();return false;} return true; }
function openUnlock() {
  if(connection!=='ready'){notice('Reconnect using the message above before opening a profile.');return;}
  const exists=state?.exists;
  $('unlock-title').textContent=exists?'Welcome back.':'Create your personal space';
  $('unlock-description').textContent=exists?'Unlock your saved notes and conversations.':'Choose a strong passphrase for your encrypted profile.';
  $('unlock-submit').textContent=exists?'Unlock workspace →':'Create encrypted profile →';
  $('name-label').hidden=!!exists; $('confirm-label').hidden=!!exists; $('password-confirm').required=!exists;
  $('restore-label').hidden=!!exists; $('unlock-error').textContent='';
  if(!$('unlock-dialog').open)$('unlock-dialog').showModal();
}
function render() {
  $('locked-banner').hidden=state.unlocked;
  $('lock').replaceChildren(document.createTextNode(state.unlocked?'Lock workspace ':'Open workspace '),element('span','⌘ L'));
  const choices = state.model.models || [{id:state.model.model,label:'Qwen3 4B · Everyday chat',available:state.model.available}];
  $('model-select').replaceChildren(); $('model-catalog').replaceChildren();
  for (const model of choices) {
    const option=element('option',model.label+(model.available?'':' · '+installLabel(model.installation))); option.value=model.id;option.disabled=!model.available;$('model-select').append(option);
    const card=element('article',undefined,'detail-card vertical');card.append(element('h2',model.label),element('p',model.purpose),element('strong',model.available?'Installed · local':installLabel(model.installation)));
    if(model.source){const link=element('a','Model card · '+model.license);link.href=model.source;link.target='_blank';link.rel='noopener noreferrer';card.append(link);}
    $('model-catalog').append(card);
  }
  for(const media of state.media || [state.image].filter(Boolean)){
    const option=element('option',media.label+(media.available?'':' · '+installLabel(media.installation)));option.value='studio:'+media.id;option.disabled=!media.available;$('model-select').append(option);
    const card=element('article',undefined,'detail-card vertical');card.append(element('h2',media.label),element('p',media.description),element('strong',media.available?'Installed · local':installLabel(media.installation)));const link=element('a','Model card · '+media.license);link.href=media.source;link.target='_blank';link.rel='noopener noreferrer';card.append(link);$('model-catalog').append(card);
  }
  renderMediaStatus();
  $('model-select').value=view==='studio'?'studio:'+$('media-model').value:state.selectedModel || state.model.model;
  $('model-select').disabled=!state.unlocked || state.busy || sending || imageSending;
  $('selected-model-name').textContent=state.model.label || 'Qwen3 4B Instruct';
  $('profile-name').textContent=state.profile || 'Personal workspace';
  $('profile-status').textContent=state.guest?'Temporary · not saved':state.unlocked?'Unlocked · encrypted storage':'Locked · encrypted storage';
  updateRuntimePill();
  $('host-pill').textContent=state.host.arch+' / '+state.host.memoryGB+' GB';
  $('hardware').textContent=state.host.platform+' · '+state.host.arch+' · '+state.host.memoryGB+' GB RAM';
  $('model-detail').textContent=state.model.available?'Ready for local conversations':state.model.connected?'Runtime connected; the selected model is unavailable.':'Start the AI runtime using the project launcher.';
  $('pulse-title').textContent=state.unlocked?'Your workspace is open':'Your workspace is locked';
  $('pulse-text').textContent=state.unlocked?`${state.documents.length} documents · ${state.messages.filter(m=>m.role==='assistant').length} answers · ${state.guest?'temporary, not saved':'encrypted on disk'}`:'Unlock, create a profile, or try a temporary session.';
  $('messages').replaceChildren();
  if(!state.messages?.length)$('messages').append(element('p','A fresh page. Ask a question or bring in a note.','empty'));
  for(const m of state.messages||[]) {
    const box=element('article',undefined,'message '+m.role);box.append(element('span',m.role==='user'?'YOU':'AI_CORE · '+(m.model || 'Qwen3 4B'),'speaker'),messageBody(m.content,m.role==='assistant'));
    if(m.role==='assistant')box.append(copyButton('Copy answer',m.content));
    if(m.sources?.length){const sources=element('details',undefined,'sources');sources.append(element('summary','Retrieved source excerpts · verify model citations'));for(const s of m.sources){sources.append(element('strong',`[${s.citation}] ${s.name} · characters ${s.offset+1}–${s.offset+s.text.length}`),element('blockquote',s.text));const openSource=element('button','Open source note','text-button');openSource.onclick=()=>guard(async()=>{showView('files');await openNote(s.documentId);});sources.append(openSource);}box.append(sources);}
    $('messages').append(box);
  }
  updateExportControls();
  renderConversations();
  renderDocuments();
  $('audit').replaceChildren();
  for(const event of (state.audit||[]).slice().reverse().slice(0,12)){const row=element('div',undefined,'audit-row');row.append(element('span',event.event),element('time',new Date(event.at).toLocaleString()));$('audit').append(row);}
}
async function refresh(){
  if(refreshInFlight){refreshAgain=true;return refreshInFlight;}
  refreshInFlight=(async()=>{
    do {
      refreshAgain=false;
      const previous=state, wasUnlocked=state?.unlocked,next=await api('state');
      connectionStatus(next.version==='0.1.7-dev'?null:'version');
      if (wasUnlocked && next.unlocked && previous.conversationId !== next.conversationId) {
        chatDrafts.set(previous.conversationId,$('message-input').value);
        $('message-input').value=chatDrafts.get(next.conversationId)||'';
        $('rename-form').hidden=true;
      }
      const fingerprint=JSON.stringify(next);state=next;
      for (const id of chatDrafts.keys()) if (!next.conversations?.some(c=>c.id===id)) chatDrafts.delete(id);
      if(fingerprint!==stateFingerprint){stateFingerprint=fingerprint;render();}
      if(wasUnlocked&&!state.unlocked){chatDrafts.clear();$('rename-form').hidden=true;$('conversation-name').value='';importRequest++;clearImage();resetKnowledge();$('message-input').value='';$('quick-input').value='';notice('Your workspace locked. Unlock it to continue.');}
    } while(refreshAgain);
  })();
  try{await refreshInFlight;}finally{refreshInFlight=null;}
}
async function guard(fn){try{await fn();}catch(e){notice(e.message);}}
async function send(message){
  if(!message.trim()||sending||!requireUnlock())return;
  sending=true;updateExportControls();renderConversations();$('model-select').disabled=true;showView('chat');notice('');$('send').disabled=true;$('cancel').hidden=false;$('chat-hint').textContent='Preparing the local model…'; const startedAt=Date.now(); const progress=setInterval(()=>{$('chat-hint').textContent=`Working locally · ${Math.floor((Date.now()-startedAt)/1000)}s · Stop is available`;},1000);
  const pending=element('article',undefined,'message');pending.append(element('span','YOU · SENDING','speaker'),element('div',message));$('messages').append(pending);pending.scrollIntoView({block:'nearest'});
  try{await api('chat',{message,model:state.selectedModel || state.model.model,revision:state.chatRevision});if($('message-input').value===message)$('message-input').value='';if($('quick-input').value===message)$('quick-input').value='';await refresh();$('messages').scrollTop=$('messages').scrollHeight;}
  catch(e){pending.remove();notice(e.message);await refresh();}
  finally{clearInterval(progress);sending=false;updateExportControls();renderConversations();$('model-select').disabled=!state?.unlocked || !!state?.busy;$('send').disabled=false;$('cancel').hidden=true;$('chat-hint').textContent='Document excerpts are retrieved locally.';}
}
document.querySelectorAll('[data-view]').forEach(button=>button.addEventListener('click',()=>showView(button.dataset.view)));
document.querySelectorAll('[data-prompt]').forEach(button=>button.addEventListener('click',()=>{showView('chat');$('message-input').value=button.dataset.prompt;$('message-input').focus();}));
$('profile-button').onclick=()=>{if(state?.guest&&state?.exists){notice('Lock this temporary session before unlocking your saved profile. Locking discards temporary chats and imports.');return;}state?.unlocked&&!state?.guest?showView('security'):openUnlock();};
$('explore').onclick=()=>$('unlock-dialog').close();
$('try-guest').onclick=()=>guard(async()=>{await api('guest',{});$('password').value='';$('password-confirm').value='';$('unlock-dialog').close();await refresh();notice('Temporary session: chats and imported notes are not saved. Locking, idle timeout, or stopping the service discards them.');showView('chat');$('message-input').focus();});
$('unlock-form').onsubmit=async e=>{e.preventDefault();$('unlock-error').textContent='';const password=$('password').value;if(!state.exists&&password!==$('password-confirm').value){$('unlock-error').textContent='The passphrases do not match.';return;}$('unlock-submit').disabled=true;try{await api(state.exists?'unlock':'create',{password,profile:$('profile-input').value});$('password').value='';$('password-confirm').value='';$('unlock-dialog').close();notice('');await refresh();}catch(e){$('unlock-error').textContent=e.message;}finally{$('unlock-submit').disabled=false;}};
async function lock(){importRequest++;resetKnowledge();await api('lock',{});$('password').value='';$('password-confirm').value='';await refresh();openUnlock();}
$('lock').onclick=()=>state?.unlocked?guard(lock):openUnlock();
$('unlock-workspace').onclick=openUnlock;
document.addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='l'){e.preventDefault();guard(lock);}});
$('quick-form').onsubmit=e=>{e.preventDefault();guard(()=>send($('quick-input').value));};
$('chat-form').onsubmit=e=>{e.preventDefault();guard(()=>send($('message-input').value));};
$('cancel').onclick=()=>guard(async()=>{await api('cancel',{});notice('Stop requested.');});
$('clear-history').onclick=()=>guard(async()=>{if(!requireUnlock()||!confirm('Clear this conversation? Existing backups are not changed.'))return;await api('history/clear',{revision:state.libraryRevision});await refresh();});
$('import-file').onchange=e=>guard(async()=>{
  const file=e.target.files[0];e.target.value='';if(!file||importing||!requireUnlock())return;
  const rich=/\.(pdf|docx)$/i.test(file.name);
  if(file.size>(rich?5*1024*1024:800000))throw new Error(rich?'Choose a PDF or DOCX up to 5 MB.':'Choose a smaller text document.');
  const request=++importRequest;importing=true;$('import-file').disabled=true;$('cancel-import').hidden=false;notice('Reading document locally…');
  try {
    const bytes=await file.arrayBuffer();if(request!==importRequest||!state.unlocked)return;
    let result;
    if(rich){
      let binary='';const data=new Uint8Array(bytes);for(let i=0;i<data.length;i+=32768)binary+=String.fromCharCode(...data.subarray(i,i+32768));
      result=await api('document/import',{name:file.name,data:btoa(binary)});
    }else result=await api('document',{name:file.name,text:new TextDecoder('utf-8',{fatal:true}).decode(bytes)});
    await refresh();if(request!==importRequest||!state.unlocked)return;
    searchRequest++;searchResults=null;$('note-query').value='';$('search-summary').textContent='';renderDocuments();
    notice((rich?'Extracted text imported. ':'Document imported. ')+(state.guest?'Kept in this temporary session.':'Encrypted in your profile.')+(result.emptyPages?` ${result.emptyPages} page(s) had no readable text; check the original.`:''));
  }finally{importing=false;$('import-file').disabled=false;$('cancel-import').hidden=true;}
});
$('cancel-import').onclick=()=>guard(async()=>{importRequest++;await api('cancel',{});notice('Import cancellation requested.');});
$('backup').onclick=()=>guard(async()=>{if(!requireUnlock())return;const backup=await api('backup/create',{});notice(`Encrypted backup saved and verified by the server: ${backup.path}. Copy it to separate storage to protect against drive loss.`);});
$('restore-file').onchange=e=>guard(async()=>{const file=e.target.files[0];e.target.value='';if(!file)return;const password=$('password').value;if(password.length<12)throw new Error('Enter the backup passphrase first, then choose the backup.');if(file.size>12*1024*1024)throw new Error('Backup exceeds the prototype limit.');await api('restore',{backup:await file.text(),password});$('password').value='';await refresh();openUnlock();$('unlock-description').textContent='Backup restored. Unlock it using its original passphrase.';});
document.addEventListener('input',()=>{if(state?.unlocked&&Date.now()-activityAt>30000){activityAt=Date.now();guard(()=>api('activity',{}));}});
setInterval(()=>{if(!sending&&!document.hidden)guard(refresh);},15000);
$('retry-connection').onclick=()=>guard(async()=>{
  $('retry-connection').disabled=true;
  try { const first=!state;await refresh();if(connection==='ready'){notice('Connection restored.');if(first&&!state.unlocked)openUnlock();} }
  finally { $('retry-connection').disabled=false; }
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)guard(refresh);});
guard(async()=>{await refresh();if(!state.unlocked)openUnlock();});

function resetKnowledge() {
  noteRequest++;searchRequest++;editingNote=null;editorDirty=false;searchResults=null;
  $('note-editor').hidden=true;$('note-name').value='';$('note-text').value='';
  $('editor-error').textContent='';$('note-query').value='';$('search-summary').textContent='';
}
function canLeaveEditor() {
  return !editorSaving && (!editorDirty || confirm('Discard your unsaved note edits?'));
}
function renderDocuments() {
  const documents=state?.unlocked?(searchResults ?? state.documents ?? []):[];
  $('documents').replaceChildren();
  if(!documents.length)$('documents').append(element('p',state?.unlocked?(searchResults?'No matching notes. Try another search.':'No notes yet. Import a document or create your first note.'):'Unlock your workspace to read your notes.','empty'));
  for(const doc of documents){
    const row=element('div',undefined,'document'), copy=element('div',undefined,'document-copy');
    const open=element('button',doc.name,'text-button document-name');open.onclick=()=>guard(()=>openNote(doc.id));
    copy.append(open,element('small',doc.characters.toLocaleString()+(state.guest?' characters · temporary':' characters · encrypted')));
    if(doc.excerpt!==undefined)copy.append(element('p',doc.excerpt,'document-excerpt'));
    const actions=element('div',undefined,'document-actions'),remove=element('button','Remove','text-button');
    remove.setAttribute('aria-label','Remove '+doc.name);
    remove.onclick=()=>guard(async()=>{
      if(editorSaving)return;
      if(!confirm('Remove this document and clear all AI conversations and their saved source excerpts? Existing backup copies are not changed.'))return;
      await api('document/delete',{id:doc.id});
      if(editingNote?.id===doc.id)resetKnowledge();
      searchResults=null;await refresh();renderDocuments();
    });
    actions.append(remove);row.append(copy,actions);$('documents').append(row);
  }
}
function populateEditor(doc) {
  editingNote=doc;editorDirty=false;
  $('note-name').value=doc.name;$('note-text').value=doc.text;
  $('editor-title').textContent=doc.id?'Edit note':'New note';
  $('editor-status').textContent=doc.id?(state.guest?'Saved in this temporary session.':'Saved in your encrypted profile.'):'Not saved yet.';
  $('editor-error').textContent='';$('note-editor').hidden=false;updateExportControls();
}
async function openNote(id) {
  if(!requireUnlock()||!canLeaveEditor())return;
  const request=++noteRequest;
  const doc=await api('document/read',{id});
  if(request!==noteRequest||!state?.unlocked)return;
  populateEditor(doc);$('note-editor').scrollIntoView({block:'start'});$('note-text').focus();
}
$('new-note').onclick=()=>{
  if(!requireUnlock()||!canLeaveEditor())return;
  noteRequest++;populateEditor({name:'Untitled.md',text:''});
  $('note-editor').scrollIntoView({block:'start'});$('note-name').focus();
};
$('close-note').onclick=()=>{if(canLeaveEditor()){noteRequest++;editingNote=null;editorDirty=false;$('note-editor').hidden=true;$('note-text').value='';$('note-name').value='';}};
for(const id of ['note-name','note-text'])$(id).addEventListener('input',()=>{editorDirty=true;$('editor-status').textContent='Unsaved changes';updateExportControls();});
$('note-form').onsubmit=async event=>{
  event.preventDefault();if(editorSaving||!requireUnlock())return;
  if(editingNote?.id&&state.conversations?.some(c=>c.answers>0)&&!confirm('Save this edit and clear all AI conversations? This also removes saved source excerpts. Export any conversations you need first.'))return;
  const request=++noteRequest, draft={...editingNote,name:$('note-name').value,text:$('note-text').value};
  editorSaving=true;updateExportControls();$('save-note').disabled=true;$('note-name').disabled=true;$('note-text').disabled=true;$('editor-error').textContent='';
  try{
    const result=await api(draft.id?'document/update':'document',draft);
    if(request!==noteRequest||!state?.unlocked)return;
    populateEditor(result.document);searchRequest++;searchResults=null;$('note-query').value='';$('search-summary').textContent='';
    await refresh();renderDocuments();
  }catch(error){if(request===noteRequest)$('editor-error').textContent=error.message;}
  finally{editorSaving=false;updateExportControls();$('save-note').disabled=false;$('note-name').disabled=false;$('note-text').disabled=false;}
};
$('search-notes').onsubmit=event=>{event.preventDefault();guard(async()=>{
  if(!requireUnlock())return;const request=++searchRequest;
  const result=await api('document/search',{query:$('note-query').value});
  if(request!==searchRequest||!state?.unlocked)return;
  searchResults=result.results;$('search-summary').textContent=`${result.results.length} matching notes`;renderDocuments();
});};
$('reset-search').onclick=()=>{searchRequest++;searchResults=null;$('note-query').value='';$('search-summary').textContent='';renderDocuments();};
window.addEventListener('beforeunload',event=>{if(editorDirty){event.preventDefault();event.returnValue='';}});

$('model-select').onchange=()=>guard(async()=>{const model=$('model-select').value;if(model.startsWith('studio:')){const media=state.media.find(m=>m.id===model.slice(7));if(!media)return;$('media-kind').value=media.kind;renderMediaStatus();$('media-model').value=media.id;showView('studio');renderMediaStatus();return;}$('model-select').disabled=true;try{await api('model/select',{model});notice('Model changed. Your conversation stays available.');showView('chat');}finally{await refresh();render();}});

let imageSending=false, imagePreview=null;
function clearImage(){imagePreview=null;for(const id of ['generated-image','generated-audio','generated-video']){$(id).removeAttribute('src');$(id).hidden=true;}$('generated-audio').load();$('generated-video').load();$('image-result').hidden=true;$('image-prompt').value='';}
$('image-form').onsubmit=event=>{event.preventDefault();guard(async()=>{
  if(imageSending || !requireUnlock())return;
  const prompt=$('image-prompt').value,kind=$('media-kind').value,model=$('media-model').value,preset=$('media-preset').value,seed=$('media-seed').value===''?undefined:Number($('media-seed').value);imageSending=true;$('generate-image').disabled=true;$('stop-image').hidden=false;$('model-select').disabled=true;notice('Generating locally. This may take several minutes.');for(const id of ['media-kind','media-model','media-preset','media-seed'])$(id).disabled=true;
  const startedAt=Date.now();$('media-progress').hidden=false;$('media-progress').textContent='Starting local generation…';
  const progress=setInterval(()=>{$('media-progress').textContent=`Generating locally · ${Math.floor((Date.now()-startedAt)/1000)}s · Stop is available`;},1000);
  try{const result=await api('media',{prompt,kind,model,preset,seed});await refresh();if(!state.unlocked)return;displayMedia(result);notice('Preview ready. Save it before locking or reloading.');}
  finally{clearInterval(progress);$('media-progress').hidden=true;imageSending=false;for(const id of ['media-kind','media-model','media-preset','media-seed'])$(id).disabled=false;$('stop-image').hidden=true;await refresh();render();}
});};
$('stop-image').onclick=()=>guard(async()=>{await api('cancel',{});notice('Generation cancellation requested.');});
$('export-image').onclick=()=>guard(async()=>{if(!imagePreview)return;const result=await api('media/export',{id:imagePreview.id});notice('Unencrypted media saved: '+result.path);});

function updateRuntimePill(){
  if(!state?.unlocked){$('runtime-pill').textContent='Workspace locked';return;}
  const media=(state?.media || []).find(m=>m.id===$('media-model').value);
  $('runtime-pill').textContent=view==='studio'?(media?.available?'● '+$('media-kind').value+' model ready':'Media model not ready'):(state.model.available?'● Local model ready':state.model.connected?'Model not installed':'Runtime not running');
}

function renderMediaStatus(){
  const kind=$('media-kind').value;
  const models=(state?.media || [state?.image].filter(Boolean)).filter(m=>m.kind===kind);
  const selected=$('media-model').value,selectedPreset=$('media-preset').value;
  $('media-model').replaceChildren();for(const m of models){const option=element('option',m.label+(m.available?'':' · '+installLabel(m.installation)));option.value=m.id;option.disabled=!m.available;$('media-model').append(option);}
  const model=models.find(m=>m.id===selected) || (kind==='video' && models.find(m=>m.id==='ltx-video-2b' && m.available)) || models.find(m=>m.available) || models[0];
  if(model)$('media-model').value=model.id;
  $('media-preset').replaceChildren();for(const p of model?.presets || []){const option=element('option',p.label+(p.available?'':' · not verified'));option.value=p.id;option.disabled=!p.available;$('media-preset').append(option);}
  $('media-preset').value=model?.presets?.find(p=>p.id===selectedPreset && p.available)?.id || model?.presets?.find(p=>p.available)?.id || '';
  if(view==='studio')$('model-select').value='studio:'+model?.id;
  $('image-status').textContent=model?.available?model.description:installLabel(model?.installation)+' · generation stays disabled until verification passes.';
  $('media-license').replaceChildren();
  if(model){const link=element('a',model.license+' · model card');link.href=model.source;link.target='_blank';link.rel='noopener noreferrer';$('media-license').append(link);}
  if(state)updateRuntimePill();
  $('generate-image').disabled=!state?.unlocked || !model?.available || !$('media-preset').value || state?.busy || imageSending;
}
$('media-kind').onchange=()=>renderMediaStatus();
$('media-model').onchange=()=>renderMediaStatus();

function installLabel(progress){if(!progress)return 'Not installed / unverified';if(progress.status==='downloaded')return 'Downloaded · awaiting verification';if(['failed','interrupted'].includes(progress.status))return 'Download stopped · '+progress.percent+'% · resume installer';return (Date.now()-progress.updatedAt>120000?'Download paused / retrying · ':'Downloading · ')+progress.percent+'%';}

function displayMedia(result){
  imagePreview=result;
  for(const id of ['generated-image','generated-audio','generated-video']){$(id).removeAttribute('src');$(id).hidden=true;}
  const target=result.kind==='image'?'generated-image':result.kind==='music'?'generated-audio':'generated-video';
  $(target).src='data:'+result.mime+';base64,'+result.data;$(target).hidden=false;
  $('image-provenance').textContent=`${result.model} · ${result.preset} · seed ${result.seed} · ${result.width?result.width+' × '+result.height+' · ':''}${result.duration?result.duration.toFixed(1)+'s media · ':''}${result.elapsedSeconds}s ${result.edit?'edit: '+result.edit:'to generate'}`;
  $('image-result').hidden=false;$('image-edits').hidden=result.kind!=='image';$('timed-edits').hidden=result.kind==='image';$('normalize-audio').hidden=result.kind!=='music';
  $('trim-start').value=0;$('trim-end').value=result.duration?Math.floor(result.duration*10)/10:0;
  $('undo-media').disabled=!result.canUndo;
}
async function editCurrentMedia(action){
  if(imageSending||!imagePreview||!requireUnlock())return;
  imageSending=true;$('stop-image').hidden=false;$('media-progress').hidden=false;$('media-progress').textContent='Editing preview locally…';$('model-select').disabled=true;for(const id of ['media-kind','media-model','media-preset','media-seed'])$(id).disabled=true;renderMediaStatus();
  try{
    const result=await api(action==='undo'?'media/undo':'media/edit',{id:imagePreview.id,action,start:Number($('trim-start').value),end:Number($('trim-end').value)});
    await refresh();if(state.unlocked)displayMedia(result);notice('Preview updated. Save it to keep the edit.');
  }finally{imageSending=false;for(const id of ['media-kind','media-model','media-preset','media-seed'])$(id).disabled=false;$('stop-image').hidden=true;$('media-progress').hidden=true;await refresh();render();}
}
document.querySelectorAll('[data-media-edit]').forEach(button=>button.onclick=()=>guard(()=>editCurrentMedia(button.dataset.mediaEdit)));
$('undo-media').onclick=()=>guard(()=>editCurrentMedia('undo'));

function updateExportControls() {
  $('export-chat').disabled=!state?.unlocked || !state.messages?.length || !!state.busy || sending;
  $('export-note').disabled=!state?.unlocked || !editingNote?.id || editorDirty || editorSaving || !!state.busy || sending;
}
$('export-chat').onclick=()=>guard(async()=>{
  if(!requireUnlock())return;
  const revision=state.conversationRevision,format=$('export-format').value;
  $('export-chat').disabled=true;
  try{const result=await api('conversation/export',{revision,format});notice('Unencrypted conversation saved: '+result.path);}
  finally{updateExportControls();}
});
$('export-note').onclick=()=>guard(async()=>{
  if(!requireUnlock() || !editingNote?.id || editorDirty || editorSaving)return;
  const {id,revision}=editingNote;$('export-note').disabled=true;
  try{const result=await api('document/export',{id,revision});notice('Unencrypted saved note exported: '+result.path);}
  finally{updateExportControls();}
});
function copyButton(label,text) {
  const button=element('button',label,'secondary copy-button');button.type='button';
  button.onclick=()=>guard(async()=>{
    if(!requireUnlock())return;
    try{await navigator.clipboard.writeText(text);notice('Copied to your system clipboard.');}
    catch{throw new Error('Clipboard access was blocked. Select the text and use Copy from your browser instead.');}
  });return button;
}
function messageBody(text,codeBlocks) {
  const body=element('div',undefined,'message-body');
  for(const part of codeBlocks?messageParts(text):[{type:'text',text}]){
    if(part.type==='text'){body.append(element('div',part.text));continue;}
    const block=element('section',undefined,'code-block'),toolbar=element('div',undefined,'code-toolbar');
    toolbar.append(element('span',part.language || 'Code'),copyButton('Copy code',part.text));
    const pre=element('pre'),code=element('code',part.text);pre.append(code);block.append(toolbar,pre);body.append(block);
  }return body;
}


function renderConversations() {
  const rows=state?.conversations||[];
  $('conversation-select').replaceChildren();
  for(const row of rows){const option=element('option',row.title+' · '+row.answers+' answer'+(row.answers===1?'':'s'));option.value=row.id;$('conversation-select').append(option);}
  $('conversation-select').value=state?.conversationId||'';
  const blocked=!state?.unlocked || !state?.conversationId || !!state?.busy || sending || conversationWorking;
  for(const id of ['conversation-select','new-conversation','rename-conversation','delete-conversation'])$(id).disabled=blocked;
  $('new-conversation').disabled=blocked || rows.length>=20;
  $('conversation-storage').textContent=state?.unlocked ? `${rows.length}/20 conversations · ${state.guest?'Temporary: all chats disappear on lock.':'Saved in your encrypted profile and included in backups.'} Drafts stay in this tab until lock or reload.` : 'Unlock your workspace to open your conversations.';
}
async function conversationAction(action, extra={}) {
  if(conversationWorking || sending || !requireUnlock())return;
  conversationWorking=true;renderConversations();
  try {
    await api('conversation/'+action,{revision:state.libraryRevision,...extra});
    await refresh();$('rename-form').hidden=true;notice('');
    if(action==='new'||action==='open')$('message-input').focus();
  } catch(e) { await refresh().catch(()=>{});throw e; }
  finally { conversationWorking=false;renderConversations(); }
}
$('new-conversation').onclick=()=>guard(()=>conversationAction('new'));
$('conversation-select').onchange=e=>guard(()=>conversationAction('open',{id:e.target.value}));
$('rename-conversation').onclick=()=>{
  $('conversation-name').value=state.conversations.find(c=>c.id===state.conversationId).title;
  $('rename-form').hidden=false;$('conversation-name').focus();$('conversation-name').select();
};
$('cancel-rename').onclick=()=>{$('rename-form').hidden=true;};
$('rename-form').onsubmit=e=>{e.preventDefault();guard(()=>conversationAction('rename',{id:state.conversationId,title:$('conversation-name').value}));};
$('delete-conversation').onclick=()=>guard(async()=>{
  if(!confirm('Delete this conversation and its draft? Existing backups and exported copies are unchanged.'))return;
  await conversationAction('delete',{id:state.conversationId});
});
