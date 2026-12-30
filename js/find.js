// 搜尋所有內容:待辦、專案、目標、習慣、重要日子、筆記、日記、花費。只在這台裝置上找。
import { all, get } from './store.js';
import { t, nice, today } from './i18n.js';
import { NOTES } from './rules.js';
import { cash } from './cash.js';
import { I, esc, shown } from './views.js';

const low = s => String(s ?? '').normalize('NFKC').toLowerCase();
/** 每個字都要找得到。標題符合的排前面,再來是日期離今天近的。 */
export function find(q, now = today()) {
  const W = low(q).split(/\s+/).filter(Boolean); if (!W.length) return [];
  const L = [], add = (type, x, title, more, d, icon) => { const a = low(title), b = low(more); if (title && W.every(w => a.includes(w) || b.includes(w))) L.push({ type, id: x.id, k: x.k, b: x.b, t: String(title), more: W.every(w => a.includes(w)) ? '' : String(more), d, icon, r: a.startsWith(W[0]) ? 0 : W.every(w => a.includes(w)) ? 1 : 2, far: d ? Math.abs(new Date(d) - new Date(now)) : 1e13 }); };
  for (const x of all('task')) add('task', x, x.t, x.note, x.d || x.due, 'check');
  for (const x of all('proj')) add('proj', x, x.t, [x.note, ...(x.steps || []).map(s => s.t)].filter(Boolean).join(' · '), x.due, 'proj');
  for (const x of all('goal')) add('goal', x, x.t, x.plan, '', 'goal');
  for (const x of all('habit')) add('habit', x, x.t, '', '', 'loop');
  for (const x of all('cd')) add('cd', x, x.t, [x.loc, x.note].filter(Boolean).join(' · '), x.d, 'star');
  for (const k of [...NOTES, 'note']) for (const x of all(k)) add('note', x, x.t, '', '', 'note');
  for (const x of all('day')) add('day', x, x.diary, '', x.d || x.id?.slice(4), 'book');
  for (const x of all('exp')) add('exp', x, x.t, '', x.d, 'coin');
  return L.sort((a, b) => a.r - b.r || a.far - b.far);
}
const row = x => `<button type="button" class="fd" data-a="found" data-k="${x.type}" data-id="${esc(x.id)}" data-d="${esc(x.d || '')}" data-b="${esc(x.k === 'note' ? x.b : x.k)}">${I[x.icon]}<span><b>${esc(x.t.slice(0, 120))}</b><small>${[x.d && nice(x.d), x.type === 'exp' && cash(get(x.id).amt), x.more && esc(x.more.slice(0, 80))].filter(Boolean).join(' · ')}</small></span></button>`;
export const findList = q => { if (!q.trim()) return shown().map(([h, k, i]) => `<button type="button" class="fd" data-a="jump" data-h="${h}">${I[i]}<span><b>${t(k)}</b></span></button>`).join(''); const L = find(q); return L.slice(0, 40).map(row).join('') || `<p class="none">${t('noMatch')}</p>`; };
export const findForm = () => `<div class="f find"><div class="row"><input id="fq" type="search" aria-label="${t('search')}" placeholder="${t('findPh')}" autocomplete="off" enterkeyhint="search"><button type="button" class="btn" data-a="close">${t('close')}</button></div><div id="fr" aria-live="polite">${findList('')}</div></div>`;
/** 快速鍵一覽。 */
export const keyList = () => { const ctrl = /Mac/.test(globalThis.navigator?.platform || '') ? '⌘' : 'Ctrl'; return `<div class="f"><h2>${t('keys')}</h2><dl class="ks">${[[ctrl + ' K', 'search'], ['N', 'newTask'], ['/', 'cmdLabel'], ['T', 'backToday'], ['1 – 9', 'kPages'], ['← →', 'kTurn'], [ctrl + ' Z', 'undo'], ['Esc', 'close'], ['?', 'keys']].map(([k, s]) => `<div><dt>${t(s)}</dt><dd><kbd>${k}</kbd></dd></div>`).join('')}</dl><div class="row end"><button type="button" class="btn ink" data-a="close">${t('close')}</button></div></div>`; };
