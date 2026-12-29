// 週、月、年的總結。數字都在這裡算好,AI 只負責寫成文字,不會算錯件數和金額。
import { all, get } from './store.js';
import { addDays } from './parse.js';
import { t, today } from './i18n.js';
import { progress, spent } from './rules.js';
import { cash } from './cash.js';
/** 'week-2026-12-28' → 種類、起日、迄日。 */
export function span(key) { const k = key.split('-')[0], v = key.slice(k.length + 1); return { k, v, ...(k === 'day' ? { a: v, b: v } : k === 'week' ? { a: v, b: addDays(v, 6) } : k === 'month' ? { a: v + '-01', b: v + '-31' } : { a: v + '-01-01', b: v + '-12-31' }) }; }
const names = (L, max) => { const m = new Map(); for (const x of L) m.set(x, (m.get(x) || 0) + 1); const A = [...m].sort((a, b) => b[1] - a[1]); return A.slice(0, max).map(([s, n]) => s.slice(0, 40) + (n > 1 ? ' ×' + n : '')).join(t('sepList')) + (A.length > max ? '…' : ''); };
/** 事實。shown 顯示在畫面上;more 是日記這類長的內容,只給 AI 看。 */
export function facts(key) {
  const { k, a, b } = span(key), on = d => d >= a && d <= b, shown = [], more = [], T = all('task');
  const done = [...T.filter(x => !x.rep && x.done && on(x.fin || x.d || '')).map(x => x.t), ...T.filter(x => x.rep).flatMap(x => Object.keys(x.dn || {}).filter(d => x.dn[d] && on(d)).map(() => x.t))], left = T.filter(x => !x.rep && !x.done && x.d && on(x.d)), now = today(), open = left.filter(x => x.d < now).map(x => x.t), next = left.filter(x => x.d >= now).map(x => x.t); // 還沒到的不算沒完成
  if (done.length) shown.push(t('rcDone', { n: done.length, l: names(done, 8) })); if (open.length) shown.push(t('rcOpen', { n: open.length, l: names(open, 6) }));
  const H = all('habit').map(h => [h.t, Object.keys(h.days || {}).filter(d => h.days[d] && on(d)).length]).filter(x => x[1]); if (H.length) shown.push(t('rcHabit', { l: H.map(([s, n]) => t('rcDays', { t: s, n })).join(t('sepList')) }));
  const tell = shown.map(s => s.replace(/ ×\d+/g, '')); // 分鐘數、分數和金額不給 AI,小模型會抄錯
  const D = all('day').filter(x => on(x.d)).sort((x, y) => x.d.localeCompare(y.d)), foc = D.reduce((n, x) => n + (+x.foc || 0), 0), M = D.map(x => +x.mood || 0).filter(Boolean); if (foc) shown.push(t('rcFocus', { n: foc })); if (M.length) shown.push(t('rcMood', { n: (M.reduce((x, y) => x + y, 0) / M.length).toFixed(1) }));
  const S = spent(a, b), top = Object.entries(S.cats).sort((x, y) => y[1] - x[1])[0]; if (S.out) shown.push(t('rcSpent', { n: cash(S.out), c: t('cat_' + top[0]), m: cash(top[1]) }));
  if (next.length) more.push(t('rcNext', { l: names(next, 6) }));
  if (k !== 'day') { const P = all('proj').filter(p => (p.steps || []).length && !p.off).slice(0, 6); if (P.length) more.push(t('rcProj', { l: P.map(p => `${p.t} ${progress(p)}%`).join(t('sepList')) })); }
  if (k === 'year') { const G = all('goal').filter(g => String(g.y) === a.slice(0, 4)); if (G.length) more.push(t('rcGoal', { l: G.map(g => `${g.t} ${+g.pct || 0}%`).join(t('sepList')) })); }
  // 一年的日記太長,先用每個月寫好的總結
  const months = k === 'year' ? all('month').filter(x => x.sum && on(x.d + '-01')).sort((x, y) => x.d.localeCompare(y.d)) : []; for (const x of months) more.push(`${x.d}${t('colon')}${x.sum.replace(/\s+/g, ' ').slice(0, 160)}`);
  if (!months.length) { const W = D.filter(x => x.diary || x.r2), step = Math.max(1, Math.ceil(W.length / 12)); for (const x of W.filter((_, i) => i % step === 0)) more.push(`${x.d.slice(5)}${t('colon')}${[x.diary, x.r2 && t('r2') + t('colon') + x.r2].filter(Boolean).join(' / ').replace(/\s+/g, ' ').slice(0, k === 'day' ? 1200 : 110)}`); }
  const g = k === 'week' && get(key).goal; if (g) more.unshift(t('weekGoal') + t('colon') + g.slice(0, 200)); return { shown, more, tell };
}
export const prompt = key => { const { tell, more } = facts(key), { k, a, b } = span(key); return [{ role: 'system', content: t('rcAsk', { k: t(k), n: { day: 80, week: 140, month: 180, year: 260 }[k] }) }, { role: 'user', content: `${a}${k === 'day' ? '' : ' – ' + b}\n${[...tell, ...more].join('\n')}` }]; };
/** 上一週、上個月、去年還沒有總結、而且有記錄的,自動產生時用。 */
export function missing(today, weekStart) { const p = new Date(+today.slice(0, 4), +today.slice(5, 7) - 2, 1), m = `${p.getFullYear()}-${String(p.getMonth() + 1).padStart(2, '0')}`; return ['week-' + addDays(weekStart, -7), 'month-' + m, 'year-' + (+today.slice(0, 4) - 1)].filter(key => !get(key).sum && facts(key).shown.length); }
