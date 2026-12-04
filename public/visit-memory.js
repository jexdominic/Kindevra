const prefix = 'kindevra.mode.v1.';
const week = 7 * 24 * 60 * 60 * 1000;
const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
const bytes = str => Uint8Array.from(str.match(/../g), pair => parseInt(pair,16));

async function openKey(code) {
  if (!/^[0-9a-f]{64}$/.test(code)) throw new Error('Invalid memory key');
  const raw = bytes(code);
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256',raw));
  const key = await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt']);
  return {id:prefix + hex(digest), key};
}
export function purgeExpired(storage, now = Date.now()) {
  for (let i = storage.length - 1; i >= 0; i--) {
    const id = storage.key(i);
    if (!id?.startsWith(prefix)) continue;
    try {
      const record = JSON.parse(storage.getItem(id));
      if (Number.isFinite(record.expires) && record.expires > now) continue;
    } catch {}
    storage.removeItem(id);
  }
}
export async function saveMode(storage, mode, now = Date.now()) {
  if (!['listen','steps'].includes(mode)) throw new Error('Unknown mode');
  const code = hex(crypto.getRandomValues(new Uint8Array(32)));
  const {id,key} = await openKey(code);
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const expires = now + week;
  const plaintext = new TextEncoder().encode(JSON.stringify({mode,expires}));
  const cipher = await crypto.subtle.encrypt({name:'AES-GCM',iv},key,plaintext);
  storage.setItem(id,JSON.stringify({iv:hex(iv),cipher:hex(new Uint8Array(cipher)),expires}));
  return code;
}
export async function restoreMode(storage, code, now = Date.now()) {
  const {id,key} = await openKey(code);
  const record = JSON.parse(storage.getItem(id));
  if (!record || record.expires <= now) {storage.removeItem(id);throw new Error('Memory unavailable');}
  const plain = await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes(record.iv)},key,bytes(record.cipher));
  const {mode,expires} = JSON.parse(new TextDecoder().decode(plain));
  if (expires !== record.expires || expires <= now || !['listen','steps'].includes(mode)) throw new Error('Invalid record');
  return mode;
}
export async function deleteMode(storage, code) {
  const {id} = await openKey(code);
  storage.removeItem(id);
}
