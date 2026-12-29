// 兩種同步,都不經過別人的伺服器:
//   gist  使用者自己的 GitHub Gist。上傳前先壓縮、再用密碼加密(PBKDF2 + AES-GCM),GitHub 上只看得到密文。
//   hub   自己電腦上的 server.js。同一個 Wi-Fi 裡的手機直接跟電腦同步。
import { R, LS, kv, absorb } from './store.js';
const API = 'https://api.github.com', FILE = 'plainday.enc.json', NAME = 'Plainday sync (encrypted)', ROUNDS = 600000;
const b64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
const un64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const pipe = async (u, s) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(s)).arrayBuffer());
export async function makeKey(pass, salt) { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']); return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: un64(salt), iterations: ROUNDS }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); }
export const newSalt = () => b64(crypto.getRandomValues(new Uint8Array(16)));
export async function seal(obj, key, salt) { const iv = crypto.getRandomValues(new Uint8Array(12)), z = await pipe(new TextEncoder().encode(JSON.stringify(obj)), new CompressionStream('gzip')); return JSON.stringify({ app: 'plainday', v: 1, salt, iv: b64(iv), data: b64(new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, z))) }); }
export async function unseal(text, key) { const j = JSON.parse(text); let z; try { z = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(j.iv) }, key, un64(j.data)); } catch { throw Error('pass'); } return JSON.parse(new TextDecoder().decode(await pipe(new Uint8Array(z), new DecompressionStream('gzip')))); }

async function gh(path, token, o = {}) {
  let r; try { r = await fetch(API + path, { cache: 'no-store', ...o, headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + token, ...(o.body ? { 'Content-Type': 'application/json' } : {}) } }); } catch { throw Error('offline'); }
  if (r.status === 401) throw Error('token'); if (r.status === 404) throw Error('gone'); if (r.status === 403 || r.status === 429) throw Error('limit'); if (!r.ok) throw Error('http ' + r.status); return r.json();
}
const content = async g => { const f = g.files[FILE]; if (!f) throw Error('gone'); return f.truncated ? (await fetch(f.raw_url, { cache: 'no-store' })).text() : f.content; };
export const cfg = () => LS.get('sync', null);
export async function connect(token, pass) {
  if (!globalThis.crypto?.subtle) throw Error('secure'); let g = null;
  for (let p = 1; p <= 5 && !g; p++) { const L = await gh(`/gists?per_page=100&page=${p}`, token); g = L.find(x => x.files[FILE]); if (L.length < 100) break; }
  let salt, key;
  if (g) { const text = await content(await gh('/gists/' + g.id, token)); salt = JSON.parse(text).salt; key = await makeKey(pass, salt); await unseal(text, key); }
  else { salt = newSalt(); key = await makeKey(pass, salt); g = await gh('/gists', token, { method: 'POST', body: JSON.stringify({ description: NAME, public: false, files: { [FILE]: { content: await seal({}, key, salt) } } }) }); }
  await kv.put('key', { key, salt }); LS.set('sync', { kind: 'gist', token, gist: g.id }); return sync();
}
export const disconnect = async () => { LS.set('sync', null); await kv.put('key', null); };
/** 跟 server.js 說話。自訂標頭讓別的網站沒辦法偷偷呼叫這台電腦。 */
export async function local(path, body, code = cfg()?.code || '') {
  let r; try { r = await fetch('api/' + path, { method: body ? 'POST' : 'GET', cache: 'no-store', headers: { 'X-Plainday': '1', ...(code ? { 'X-Plainday-Code': code } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) }); } catch { throw Error('offline'); }
  if (r.status === 401) throw Error('code'); if (r.status === 429) throw Error('limit'); if (!r.ok || !/json/.test(r.headers.get('content-type'))) throw Error('nohub'); return r.json();
}
export async function pair(code) { await local('sync', null, code); LS.set('sync', { kind: 'hub', code }); return sync(); }
async function hub() {
  const j = await local('sync'), { forB, got } = absorb(j.docs); if (forB) await local('sync', { docs: Object.fromEntries(R) }); LS.set('syncAt', Date.now()); return { got, sent: forB };
}
let busy = null;
export function sync() {
  if (!cfg()) return Promise.resolve(null); return busy ||= (async () => {
    if (cfg().kind === 'hub') return hub();
    const { token, gist } = cfg(), k = await kv.get('key'); if (!k) throw Error('pass');
    const { forB, got } = absorb(await unseal(await content(await gh('/gists/' + gist, token)), k.key));
    if (forB) await gh('/gists/' + gist, token, { method: 'PATCH', body: JSON.stringify({ files: { [FILE]: { content: await seal(Object.fromEntries(R), k.key, k.salt) } } }) });
    LS.set('syncAt', Date.now()); return { got, sent: forB };
  })().finally(() => busy = null);
}
