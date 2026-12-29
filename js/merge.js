// 每件事是一筆紀錄 { d: 資料, t: { 欄位路徑: 時間 }, x: 刪除時間 }。
// 兩台裝置合併時逐欄位比時間,新的贏,所以手機勾習慣、電腦寫日記不會互相蓋掉。
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
export const flat = d => Object.entries(d).flatMap(([k, v]) => isObj(v) ? Object.keys(v).map(j => k + '.' + j) : [k]);
const read = (d, p) => { const i = p.indexOf('.'); return i < 0 ? d[p] : d[p.slice(0, i)]?.[p.slice(i + 1)]; };
const write = (d, p, v) => { if (v === undefined) return; const i = p.indexOf('.'); if (i < 0) d[p] = v; else (d[p.slice(0, i)] ||= {})[p.slice(i + 1)] = v; };
export const deepMerge = (a, b) => { const o = { ...a }; for (const k in b) o[k] = isObj(b[k]) && isObj(o[k]) ? { ...o[k], ...b[k] } : b[k]; return o; };
const last = r => Math.max(0, ...Object.values(r.t || {}));
export const alive = r => !!r && last(r) > (r.x || 0);

/** 整筆取代。原本有、現在沒有的欄位也要記時間,別台才知道它被拿掉了。 */
export function setRec(old, d, ts) { const t = {}; for (const p of Object.keys(old?.t || {})) t[p] = ts; for (const p of flat(d)) t[p] = ts; return { d, t, ...(old?.x ? { x: old.x } : {}) }; }
export function patchRec(old, f, ts) { const t = { ...old.t }; for (const p of flat(f)) t[p] = ts; return { ...old, d: deepMerge(old.d, f), t }; }
export const delRec = (old, ts) => ({ d: {}, t: {}, x: ts });

export function mergeRec(a, b) {
  if (!a || !b) return a || b; const x = Math.max(a.x || 0, b.x || 0), d = {}, t = {};
  for (const p of new Set([...Object.keys(a.t), ...Object.keys(b.t)])) {
    const ta = a.t[p] || 0, tb = b.t[p] || 0, va = read(a.d, p), vb = read(b.d, p);
    const useA = ta !== tb ? ta > tb : (JSON.stringify(va) ?? '') >= (JSON.stringify(vb) ?? '');
    t[p] = Math.max(ta, tb); if (t[p] > x) write(d, p, useA ? va : vb); else delete t[p];
  }
  const r = { d, t, ...(x ? { x } : {}) }; return alive(r) ? r : { d: {}, t: {}, x };
}
const same = (a, b) => !!a && !!b && (a.x || 0) === (b.x || 0) && JSON.stringify(Object.entries(a.t).sort()) === JSON.stringify(Object.entries(b.t).sort()) && JSON.stringify(Object.entries(a.d).sort()) === JSON.stringify(Object.entries(b.d).sort());
/** 合併兩邊全部的紀錄,回報哪一邊需要更新。 */
export function mergeAll(A, B, now = Date.now()) {
  const out = {}, forA = []; let forB = false;
  for (const id of new Set([...Object.keys(A), ...Object.keys(B)])) {
    const m = mergeRec(A[id], B[id]); if (!alive(m) && now - m.x > 90 * 864e5) { if (B[id]) forB = true; continue; }
    out[id] = m; if (!same(m, A[id])) forA.push(id); if (!same(m, B[id])) forB = true;
  }
  return { out, forA, forB };
}
