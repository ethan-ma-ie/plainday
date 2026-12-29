// 資料放在這台裝置的 IndexedDB。S 是畫面直接讀的內容,R 是帶時間的完整紀錄。
import { setRec, patchRec, delRec, mergeAll, mergeRec, alive, flat } from './merge.js';
export const S = new Map(), R = new Map();
export const LS = { get(k, d) { try { return JSON.parse(localStorage.getItem('plainday.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('plainday.' + k, JSON.stringify(v)); } catch {} } };
let idb = null, last = 0, batch = null; const undo = [], subs = new Set();
const bus = typeof window === 'undefined' || typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('plainday');
const tick = () => last = Math.max(Date.now(), last + 1);
const see = r => { for (const t of Object.values(r.t)) if (t > last && t < Date.now() + 864e5) last = t; };
const show = id => { const r = R.get(id); alive(r) ? S.set(id, r.d) : S.delete(id); };
const emit = why => subs.forEach(f => f(why));
export const onChange = f => subs.add(f);
const tx = (store, mode, fn) => idb ? new Promise((ok, no) => { const t = idb.transaction(store, mode), q = fn(t.objectStore(store)); t.oncomplete = () => ok(q?.result); t.onerror = t.onabort = () => no(t.error); }) : Promise.resolve();
const keep = ids => tx('docs', 'readwrite', s => { for (const id of ids) R.has(id) ? s.put(R.get(id), id) : s.delete(id); }).then(() => bus?.postMessage(ids)).catch(() => emit('full'));

export async function open() {
  try {
    idb = await new Promise((ok, no) => { const q = indexedDB.open('plainday', 1); q.onupgradeneeded = () => ['docs', 'blobs', 'kv'].forEach(n => q.result.createObjectStore(n)); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); });
    await new Promise((ok, no) => { const q = idb.transaction('docs').objectStore('docs').openCursor(); q.onsuccess = () => { const c = q.result; if (!c) return ok(); R.set(c.key, c.value); see(c.value); show(c.key); c.continue(); }; q.onerror = () => no(q.error); });
  } catch { idb = null; }
  navigator.storage?.persist?.().catch(() => {});
  if (bus) bus.onmessage = async e => { for (const id of e.data) { const r = await tx('docs', 'readonly', s => s.get(id)); if (r) { R.set(id, mergeRec(R.get(id), r)); see(r); } show(id); } emit('tab'); };
  return !!idb;
}
export const blob = { put: (id, b) => tx('blobs', 'readwrite', s => s.put(b, id)), get: id => tx('blobs', 'readonly', s => s.get(id)), del: id => tx('blobs', 'readwrite', s => s.delete(id)), keys: () => tx('blobs', 'readonly', s => s.getAllKeys()).then(k => k || []) };
export const kv = { put: (k, v) => tx('kv', 'readwrite', s => s.put(v, k)), get: k => tx('kv', 'readonly', s => s.get(k)) };

const commit = (id, r) => { if (batch && !(id in batch)) batch[id] = S.get(id) || null; R.set(id, r); show(id); keep([id]); emit('edit'); return id; };
export const get = id => S.get(id) || {};
export const all = k => [...S].filter(([, v]) => v.k === k).map(([id, v]) => ({ id, ...v }));
export const put = (id, d) => commit(id, setRec(R.get(id), d, tick()));
export const patch = (id, f) => S.has(id) ? commit(id, patchRec(R.get(id), f, tick())) : null;
export const del = id => S.has(id) ? commit(id, delRec(R.get(id), tick())) : null;
export const upsert = (id, f) => S.has(id) ? patch(id, f) : put(id, f);
/** 把 fn 裡的修改記成一步,之後可以整批復原。回傳改了幾筆。 */
export function group(fn) { const outer = batch; batch = {}; try { fn(); } finally { const b = batch; batch = outer; const n = Object.keys(b).length; if (n) { undo.push(b); if (undo.length > 50) undo.shift(); } return n; } }
export function back() { const b = undo.pop(); if (!b) return false; for (const id in b) b[id] ? put(id, b[id]) : del(id); return true; }

/** 跟別台的紀錄合併,回傳對方是否也需要更新。 */
export function absorb(remote) { const { out, forA, forB } = mergeAll(Object.fromEntries(R), remote); for (const id of forA) { R.set(id, out[id]); see(out[id]); show(id); } if (forA.length) { keep(forA); emit('sync'); } return { forB, out, got: forA.length }; }
export const backup = () => JSON.stringify({ app: 'plainday', v: 1, at: Date.now(), docs: Object.fromEntries(R) });
/** 可以讀自己的備份,也可以讀舊版「我的計劃本」複製出來的內容。 */
export function restore(text) {
  const j = JSON.parse(text), ok = v => v && typeof v === 'object' && !Array.isArray(v);
  if (!ok(j)) throw Error('format');
  if (j.app === 'plainday') { const good = Object.fromEntries(Object.entries(j.docs || {}).filter(([, r]) => ok(r) && ok(r.d) && ok(r.t))); return absorb(good).got; }
  const ts = tick(), old = Object.entries(j).filter(([id, d]) => ok(d) && typeof d.k === 'string' && !['pc', 'plan', 'img'].includes(d.k) && /^[\w-]{1,80}$/.test(id)); if (!old.length) throw Error('format');
  return absorb(Object.fromEntries(old.map(([id, d]) => [id, { d, t: Object.fromEntries(flat(d).map(p => [p, d.at && d.at < ts ? d.at : ts])) }]))).got;
}
export async function wipe() { const ids = [...R.keys()]; R.clear(); S.clear(); undo.length = 0; await keep(ids); await tx('blobs', 'readwrite', s => s.clear()); }
