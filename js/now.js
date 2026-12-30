// 給助理看的現況。剩幾天都在這裡算好,小模型自己算會錯。
import { all } from './store.js';
import { addDays, day, iso, pad } from './parse.js';
import { t, lang, today, hm, nice, gap } from './i18n.js';
import { tasksOn, isDone, progress, upcoming, weekStart } from './rules.js';
import { holidayName } from './holidays.js';

/** 離今天幾天,寫成文字。 */
export const left = d => { const n = gap(d); return n > 0 ? t('cdLeft', { n }) : n === 0 ? t('today') : t('cdPast', { n: -n }); };
const real = (y, m, d) => { const x = new Date(y, m - 1, d); return x.getMonth() === m - 1 && x.getDate() === +d ? iso(x) : null; };
const MON = 'jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec', WD = { 日: 0, 天: 0, 一: 1, 月: 1, 二: 2, 火: 2, 三: 3, 水: 3, 四: 4, 木: 4, 五: 5, 金: 5, 六: 6, 土: 6 }, EN = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
/** 問題裡提到的日期。沒寫年份就當成接下來的那一次。 */
export function dates(text, now = today(), names = []) {
  const s = text.normalize('NFKC').toLowerCase(), y = +now.slice(0, 4), out = new Set(), next = (m, d) => { const a = real(y, m, d); return a && a >= now ? a : real(y + 1, m, d) || a; };
  let rest = s.replace(/(\d{4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})/g, (_, a, b, c) => { out.add(real(a, b, c)); return ' '; });
  rest = rest.replace(/(\d{1,2})\s*月\s*(\d{1,2})/g, (_, a, b) => { out.add(next(a, b)); return ' '; }).replace(/(?<![\d/.])(\d{1,2})\/(\d{1,2})(?![\d/])/g, (_, a, b) => { out.add(+a > 12 ? next(b, a) : next(a, b)); return ' '; });
  const month = m => MON.split('|').indexOf(m.slice(0, 3)) + 1, year = (m, d, yy) => out.add(yy ? real(yy, m, d) : next(m, d));
  for (const m of rest.matchAll(RegExp(`\\b(${MON})[a-z]*\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?:,?\\s*(\\d{4}))?`, 'g'))) year(month(m[1]), m[2], m[3]);
  for (const m of rest.matchAll(RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?(${MON})[a-z]*\\b(?:\\s*(\\d{4}))?`, 'g'))) year(month(m[2]), m[1], m[3]);
  for (const m of rest.matchAll(/(?:下個?月|来月)の?\s*(\d{1,2})\s*[號号日]/g)) { const x = new Date(y, +now.slice(5, 7), 1); out.add(real(x.getFullYear(), x.getMonth() + 1, m[1])); }
  const wk = (k, n) => { const a = addDays(weekStart(now), 7 * k); for (let i = 0; i < 7; i++) if (day(addDays(a, i)).getDay() === n) out.add(addDays(a, i)); };
  for (const m of rest.matchAll(/(下下|下|来)(?:個|个)?(?:週|周|星期|禮拜|礼拜)の?([日天一月二火三水四木五金六土])/g)) wk(m[1] === '下下' ? 2 : 1, WD[m[2]]);
  for (const m of rest.matchAll(/\bnext (sun|mon|tue|wed|thu|fri|sat)/g)) wk(1, EN.indexOf(m[1]));
  for (const m of rest.matchAll(/(\d{1,4})\s*(?:天|日)\s*(?:後|后)|\bin (\d{1,4}) days\b/g)) out.add(addDays(now, +(m[1] || m[2])));
  for (const [n, d] of names) if (n && s.includes(n.toLowerCase())) out.add(d);
  out.delete(null); return [...out].slice(0, 5);
}
/** 短一點,小模型才讀得完。問到的日期放最前面,太長被切掉的是後面。 */
export function context(q = '') {
  const d = today(), sep = t('sepList'), c = t('colon'), L = (x, n) => x.slice(0, n).join(sep) || '-', at = (s, x) => `${s} (${x} ${left(x)})`, T = all('task').filter(x => !x.done && !x.rep), late = T.filter(x => x.d && x.d < d).sort((a, b) => b.d.localeCompare(a.d)), end = addDays(d, 6), day1 = x => x ? `${nice(x)} (${left(x)})` : nice(x);
  const later = T.filter(x => x.d > end).sort((a, b) => a.d.localeCompare(b.d)), due = T.filter(x => x.due).sort((a, b) => a.due.localeCompare(b.due)), some = T.filter(x => !x.d), P = all('proj').filter(p => !p.off).sort((a, b) => (a.due || '9').localeCompare(b.due || '9')), big = upcoming(d, 366, 60).map(v => [v.x ? v.x.t : holidayName(v.n, lang), v.d]), ask = dates(q, d, big);
  const weekday = x => day(x).toLocaleDateString(lang, { weekday: 'long' });
  return [t('cxNow', { d: `${d} ${weekday(d)} ${hm()}` }), ask.length && t('cxAsk') + c + ask.map(x => `${x} ${weekday(x)} ${left(x)}`).join(sep),
    ...Array.from({ length: 7 }, (_, i) => addDays(d, i)).map(x => [x, tasksOn(x).filter(v => !isDone(v, x))]).filter(x => x[1].length).map(([x, V]) => (x === d ? nice(x) : day1(x)) + c + L(V.map(v => (v.s ? v.s + ' ' : '') + v.t), 8)),
    later.length && t('cxLater') + c + L(later.map(x => at(x.t, x.d)), 8), due.length && t('due') + c + L(due.map(x => at(x.t, x.due)), 6), late.length && t('late') + c + L(late.map(x => at(x.t, x.d)), 8), some.length && t('someday') + c + L(some.map(x => x.t), 5),
    t('projects') + c + L(P.map(p => `${p.t} ${progress(p)}%` + (p.due ? ` (${t('due')} ${p.due} ${left(p.due)})` : '')), 6), t('goals') + c + L(all('goal').map(g => `${g.t} ${+g.pct || 0}%`), 6), ...big.slice(0, 4).map(([n, x]) => at(n, x))].filter(Boolean).join('\n').slice(0, 2800);
}
