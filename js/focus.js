// 專注計時的規則:往上計時或倒數、暫停、記成幾分鐘。這裡不碰畫面,所以可以單獨測試。
import { get, upsert } from './store.js';
import { iso } from './parse.js';
import { wall } from './zone.js';
export const MAX = 12 * 36e5, FULL = 25; // 忘了停的往上計時,到 12 小時就結束;往上計時 25 分鐘畫完一張圖
/** 舊版存的計時沒有暫停和模式,補成現在的樣子。len 是 0 就是往上計時。 */
export const norm = f => f && { gone: 0, on: f.at, tint: 'plain', t: '', ...f };
export const elapsed = (f, now = Date.now()) => Math.max(0, f.gone + (f.on ? now - f.on : 0));
export const limit = f => f.len ? f.len * 6e4 : MAX;
export const isOver = (f, now) => elapsed(f, now) >= limit(f);
export const progress = (f, now) => Math.min(1, elapsed(f, now) / ((f.len || FULL) * 6e4));
/** 畫面上的秒數:倒數顯示剩下多久,往上計時顯示已經多久。 */
export const shown = (f, now) => f.len ? Math.ceil(Math.max(0, limit(f) - elapsed(f, now)) / 1000) : Math.floor(elapsed(f, now) / 1000);
export const pause = (f, now = Date.now()) => ({ ...f, gone: elapsed(f, now), on: 0 });
export const resume = (f, now = Date.now()) => ({ ...f, on: now });
export const minutes = (f, now) => Math.floor(Math.min(elapsed(f, now), limit(f)) / 6e4);
/** 記進那一天。不到一分鐘不記;時間夠了才有圖。回傳記了幾分鐘。 */
export function record(f, now) {
  const m = minutes(f, now); if (m < 1) return 0; const d = iso(wall(f.at)), D = get('day-' + d);
  upsert('day-' + d, { k: 'day', d, foc: (+D.foc || 0) + m, fl: { [f.at]: { t: f.t, m, c: f.tint } }, ...(progress(f, now) >= 1 ? { art: [...(D.art || []), f.art].slice(-24) } : {}) }); return m;
}
/** 那一天專注過的事,由早到晚。 */
export const sessions = d => Object.entries(get('day-' + d).fl || {}).map(([at, x]) => ({ at: +at, ...x })).sort((a, b) => a.at - b.at);
