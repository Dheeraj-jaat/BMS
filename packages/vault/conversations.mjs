import {createHash, randomUUID} from 'node:crypto';

export const MAX_CONVERSATIONS = 20;
export const currentId = state => state.conversation?.id || 'legacy';
export const currentTitle = state => state.conversation?.title ||
  state.messages.find(message => message.role === 'user')?.content.replace(/[\x00-\x1f\x7f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || 'New conversation';
export const chatRevision = state => createHash('sha256').update(JSON.stringify([currentId(state), state.messages])).digest('hex');
export const libraryRevision = state => createHash('sha256').update(JSON.stringify([state.conversation, state.messages, state.conversations || []])).digest('hex');
export function conversationList(state) {
  return [{id:currentId(state), title:currentTitle(state), messages:state.messages}, ...(state.conversations || [])]
    .map(({id,title,messages}) => ({id,title,answers:messages.filter(m => m.role === 'assistant').length}));
}
export function validateConversations(state, validateMessages) {
  const validMeta = c => c && typeof c.id === 'string' && /^[a-zA-Z0-9-]{1,80}$/.test(c.id) &&
    typeof c.title === 'string' && c.title.trim().length > 0 && c.title.length <= 80 && !/[\x00-\x1f\x7f]/.test(c.title);
  if (state.conversation !== undefined && !validMeta(state.conversation)) throw new Error('Invalid conversation name.');
  if (state.conversations === undefined) return;
  if (!Array.isArray(state.conversations) || state.conversations.length >= MAX_CONVERSATIONS) throw new Error('Conversation limit exceeded.');
  const ids = new Set([currentId(state)]);
  let count = state.messages.length;
  for (const c of state.conversations) {
    if (!validMeta(c) || ids.has(c.id)) throw new Error('Invalid saved conversation.');
    ids.add(c.id); validateMessages(c.messages); count += c.messages.length;
  }
  if (count > 1000 || Buffer.byteLength(JSON.stringify(state)) > 8 * 1024 * 1024) throw new Error('Conversation storage is full. Export and remove an older conversation before continuing.');
}
// Mutate a detached candidate only. The caller commits it atomically afterwards.
export function changeConversation(next, action, {id,title} = {}) {
  next.conversations ||= [];
  const current = currentId(next);
  const archive = () => next.conversations.unshift({id:current, title:currentTitle(next), messages:next.messages});
  if (action === 'new') {
    if (next.conversations.length >= MAX_CONVERSATIONS - 1) throw new Error('You have 20 conversations. Export and remove one before starting another.');
    archive(); next.conversation = {id:randomUUID(),title:'New conversation'}; next.messages = [];
  } else if (action === 'open') {
    if (id === current) return;
    const index = next.conversations.findIndex(c => c.id === id);
    if (index < 0) throw new Error('Conversation not found. Refresh the list.');
    const [target] = next.conversations.splice(index, 1);
    archive(); next.conversation = {id:target.id,title:target.title}; next.messages = target.messages;
  } else if (action === 'rename') {
    if (typeof title !== 'string' || !title.trim() || title.trim().length > 80 || /[\x00-\x1f\x7f]/.test(title)) throw new Error('Use a conversation name of 1–80 characters on one line.');
    if (id === current) next.conversation = {id:current,title:title.trim()};
    else {
      const target = next.conversations.find(c => c.id === id);
      if (!target) throw new Error('Conversation not found. Refresh the list.');
      target.title = title.trim();
    }
  } else if (action === 'delete') {
    if (id === current) {
      const target=next.conversations.shift();
      next.conversation = target ? {id:target.id,title:target.title} : {id:randomUUID(),title:'New conversation'};
      next.messages = target?.messages || [];
    }
    else {
      const index = next.conversations.findIndex(c => c.id === id);
      if (index < 0) throw new Error('Conversation not found. Refresh the list.');
      next.conversations.splice(index, 1);
    }
  } else throw new Error('Unsupported conversation action.');
}
export function clearDocumentConversations(next) {
  // No stored answer may retain the old note text after editing/removing a note.
  next.messages = []; next.conversations = [];
  next.conversation = {id:randomUUID(),title:'New conversation'};
}
