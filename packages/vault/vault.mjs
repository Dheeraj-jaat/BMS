import { randomBytes, scryptSync, createCipheriv, createDecipheriv } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {validateConversations} from './conversations.mjs';

const AAD = Buffer.from('AI_CORE_VAULT_V1');
const OPTIONS = { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };
export function derive(password, salt) {
  if (typeof password !== 'string' || password.length < 12 || password.length > 1024)
    throw new Error('Use a passphrase of 12–1024 characters.');
  return scryptSync(password, salt, 32, OPTIONS);
}
export function seal(data, key, salt) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(AAD);
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(data), 'utf8'), cipher.final()]);
  return JSON.stringify({ version: 1, kdf: 'scrypt-N32768-r8-p1', salt: salt.toString('base64'), iv: iv.toString('base64'), tag: cipher.getAuthTag().toString('base64'), ciphertext: ciphertext.toString('base64') });
}
export function parseEnvelope(raw) {
  if (Buffer.byteLength(raw) > 12 * 1024 * 1024) throw new Error('Vault exceeds the prototype size limit.');
  const e = JSON.parse(raw);
  if (e.version !== 1 || e.kdf !== 'scrypt-N32768-r8-p1') throw new Error('Unsupported vault format.');
  for (const [field, length] of [['salt', 16], ['iv', 12], ['tag', 16]]) {
    if (typeof e[field] !== 'string' || Buffer.from(e[field], 'base64').length !== length) throw new Error('Invalid vault envelope.');
  }
  if (typeof e.ciphertext !== 'string') throw new Error('Invalid vault ciphertext.');
  return e;
}
export function openEnvelope(raw, password) {
  const e = parseEnvelope(raw), salt = Buffer.from(e.salt, 'base64');
  const key = derive(password, salt);
  try {
    const decipher = createDecipheriv('aes-256-gcm', key, Buffer.from(e.iv, 'base64'));
    decipher.setAAD(AAD); decipher.setAuthTag(Buffer.from(e.tag, 'base64'));
    const plaintext = Buffer.concat([decipher.update(Buffer.from(e.ciphertext, 'base64')), decipher.final()]);
    let data;
    try { data = JSON.parse(plaintext.toString('utf8')); } finally { plaintext.fill(0); }
    validateState(data);
    return { key, salt, data };
  } catch { key.fill(0); throw new Error('Incorrect passphrase or damaged vault.'); }
}
export function validateState(d) {
  if (!d || d.version !== 1 || typeof d.profile !== 'string' || d.profile.length > 80 || !Array.isArray(d.documents) || !Array.isArray(d.messages) || !Array.isArray(d.audit)) throw new Error('Invalid profile data.');
  if (d.documents.length > 30 || d.messages.length > 200 || d.audit.length > 100) throw new Error('Profile limits exceeded.');
  for (const doc of d.documents) if (typeof doc.id !== 'string' || typeof doc.name !== 'string' || typeof doc.text !== 'string' || doc.text.length > 200000) throw new Error('Invalid document.');
  validateMessages(d.messages);
  validateConversations(d, validateMessages);
}
function validateMessages(messages) {
  if (!Array.isArray(messages) || messages.length > 200) throw new Error('Invalid conversation.');
  for (const m of messages) if (!m || !['user','assistant'].includes(m.role) || typeof m.content !== 'string' || m.content.length > 50000 || (m.sources !== undefined && !Array.isArray(m.sources))) throw new Error('Invalid conversation.');
}
export function atomicWrite(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  if (fs.existsSync(file) && fs.lstatSync(file).isSymbolicLink()) throw new Error('Refusing a symlink vault target.');
  const temp = `${file}.${randomBytes(8).toString('hex')}.tmp`;
  let fd;
  try {
    fd = fs.openSync(temp, 'wx', 0o600);
    fs.writeFileSync(fd, content); fs.fsyncSync(fd); fs.closeSync(fd); fd = undefined;
    fs.renameSync(temp, file);
    const dir = fs.openSync(path.dirname(file), 'r');
    try { fs.fsyncSync(dir); } finally { fs.closeSync(dir); }
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
    if (fs.existsSync(temp)) fs.unlinkSync(temp);
  }
}
export class Vault {
  constructor(root) { this.root = root; this.file = path.join(root, 'profile.aicore'); this.state = null; this.key = null; this.salt = null; this.ephemeral = false; }
  get exists() { return fs.existsSync(this.file); }
  get unlocked() { return this.key !== null; }
  startGuest() {
    if (this.unlocked) throw new Error('Lock the current workspace before starting a temporary session.');
    this.ephemeral=true; this.key=randomBytes(32);
    this.state={version:1,profile:'Guest',documents:[],messages:[],audit:[]};
  }
  create(password, profile = 'Personal') {
    if (this.exists) throw new Error('A vault already exists. Unlock it instead.');
    const salt = randomBytes(16), key = derive(password, salt);
    const data = this.ephemeral ? {...structuredClone(this.state),profile:String(profile).slice(0,80)||'Personal'} : { version: 1, profile: String(profile).slice(0,80) || 'Personal', documents: [], messages: [], audit: [] };
    try {
      validateState(data);
      const raw=seal(data, key, salt);
      if (Buffer.byteLength(raw) > 12 * 1024 * 1024) throw new Error('Vault storage limit reached.');
      atomicWrite(this.file, raw);
    } catch (e) { key.fill(0); throw e; }
    this.key?.fill(0); this.ephemeral=false; this.key = key; this.salt = salt; this.state = data;
  }
  unlock(password) {
    if (this.unlocked) throw new Error('Profile is already unlocked.');
    const result = openEnvelope(fs.readFileSync(this.file, 'utf8'), password);
    this.key = result.key; this.salt = result.salt; this.state = result.data;
  }
  commit(next) {
    if (!this.unlocked) throw new Error('Unlock your profile first.');
    validateState(next);
    if(this.ephemeral){this.state=next;return;}
    const raw = seal(next, this.key, this.salt);
    if (Buffer.byteLength(raw) > 12 * 1024 * 1024) throw new Error('Vault storage limit reached.');
    // Never recreate a missing data root after an external drive disappears.
    if (!fs.existsSync(this.file)) { this.lock(); throw new Error('Vault storage disappeared. Profile locked.'); }
    atomicWrite(this.file, raw);
    this.state = next;
  }
  lock() { this.key?.fill(0); this.key = null; this.salt = null; this.state = null; this.ephemeral=false; }
  restore(raw, password) {
    if (this.exists) throw new Error('Restore only into an empty data directory to protect existing data.');
    const result = openEnvelope(raw, password);
    try { atomicWrite(this.file, raw); } finally { result.key.fill(0); }
  }
}
