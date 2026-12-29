// 計劃本的規則:哪天有哪些事、怎麼算完成、AI 可以改什麼。這裡不碰畫面,所以可以單獨測試。
import { S, R, LS, all, get, put, patch, del, upsert } from './store.js';
import { day, iso, addDays, pad } from './parse.js';
import { CATS, guess } from './money.js';
import { lunar, isLunar } from './lunar.js';
import { holidays } from './holidays.js';
const today = () => iso(new Date());

export const REPEAT = ['daily', 'weekday', 'weekly', 'monthly'];
export const NOTES = ['memo', 'quote', 'decision', 'insight'];
export const newId = k => k + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const monthEnd = d => new Date(+d.slice(0, 4), +d.slice(5, 7), 0).getDate();
export function occurs(x, d) {
  if (!x.d || d < x.d) return false; if (!x.rep) return x.d === d;
  if (x.rep === 'daily') return true; if (x.rep === 'weekday') return day(d).getDay() % 6 !== 0; if (x.rep === 'weekly') return day(d).getDay() === day(x.d).getDay();
  return +d.slice(8) === Math.min(+x.d.slice(8), monthEnd(d)); // 每月 31 日的事,在小月排到最後一天
}
export const isDone = (x, d) => x.rep ? !!(x.dn || {})[d] : !!x.done;
export const tasksOn = d => all('task').filter(x => occurs(x, d)).sort((a, b) => (a.s || '99').localeCompare(b.s || '99') || (b.pri || 0) - (a.pri || 0) || (a.at || 0) - (b.at || 0));
export const doneCount = d => all('task').filter(x => x.rep ? (x.dn || {})[d] : x.done && (x.fin || x.d) === d).length + all('habit').filter(h => (h.days || {})[d]).length;
export const weekStart = d => addDays(d, -((day(d).getDay() - LS.get('ws', 1) + 7) % 7));
export const progress = p => { const s = p.steps || []; return s.length ? Math.round(100 * s.filter(x => x.done).length / s.length) : p.off ? 100 : 0; };
export function streak(h, d) { const on = h.days || {}; let n = 0, c = on[d] ? d : addDays(d, -1); while (on[c]) { n++; c = addDays(c, -1); } return n; }
/* 記帳 */
export const learned = (name, shop) => all('exp').filter(x => x.c && ((name && x.t === name) || (shop && x.shop === shop))).sort((a, b) => (b.at || 0) - (a.at || 0))[0]?.c; // 上次改成哪一類,這次就照著分
export const newSpend = q => put(newId('x'), { k: 'exp', t: str(q.t, 200), amt: q.amt, d: q.d, inc: q.inc ? 1 : 0, c: q.inc ? 'other' : q.c || learned(q.t) || guess(q.t), at: Date.now() });
export function spent(a, b) { const L = all('exp').filter(x => x.d >= a && x.d <= b), r = { list: L, out: 0, inc: 0, cats: {} }; for (const x of L) { const n = +x.amt || 0; if (x.inc) r.inc += n; else { r.out += n; r.cats[x.c] = (r.cats[x.c] || 0) + n; } } return r; }
/** 匯入發票。同一張只會進來一次;自己先記過同一天、同金額的,就把發票併進那一筆,不會重複算。 */
export function addInvoices(L) {
  const veil = n => n.includes('*'), sum = s => [...s].reduce((h, c) => (h * 31 + c.charCodeAt()) >>> 0, 7).toString(36), key = x => x.inv + x.d + (veil(x.inv) ? x.shop : ''), have = new Set(all('exp').filter(x => x.inv).map(key)); let n = 0, merged = 0, skip = 0;
  for (const v of L) {
    const f = { inv: v.no, shop: v.shop, it: v.it }, k = key({ ...f, d: v.d }); if (have.has(k)) { skip++; continue; } have.add(k); const mine = all('exp').find(x => !x.inv && !x.inc && x.d === v.d && +x.amt === v.amt);
    if (mine) { patch(mine.id, f); merged++; } else { const what = v.it.map(i => i[0]).join(' '); put('x-' + v.no.replace(/\W/g, '_') + '-' + v.d + (veil(v.no) ? '-' + sum(v.shop) : ''), { k: 'exp', t: v.shop || v.it[0]?.[0] || v.no, amt: v.amt, d: v.d, inc: 0, c: learned('', v.shop) || [guess(v.shop), guess(what)].find(c => c !== 'other') || 'other', at: Date.now(), ...f }); n++; }
  }
  return { n, merged, skip };
}
/** 有期限、還沒做完的待辦和專案,由近到遠。 */
export const deadlines = (d, within = 14) => [...all('task').filter(x => x.due && !x.done && !x.rep), ...all('proj').filter(x => x.due && !x.off)].filter(x => x.due <= addDays(d, within)).sort((a, b) => a.due.localeCompare(b.due));

export const newTask = q => put(newId('t'), { k: 'task', t: q.t, d: q.d ?? null, s: q.s || null, e: q.e || null, due: q.due || null, note: q.note || '', rep: q.rep || null, pri: q.pri ? 1 : 0, p: q.p || null, done: false, at: Date.now() });
export const toggle = (id, d) => { const x = get(id); return x.rep ? patch(id, { dn: { [d]: isDone(x, d) ? 0 : 1 } }) : patch(id, { done: !x.done, fin: x.done ? null : today() }); };

export const OPS = `"ops" is an array. Each item is one of:
{"op":"add","kind":"task","title":"","date":"YYYY-MM-DD, or null for someday","start":"HH:MM or null","end":null,"due":"deadline YYYY-MM-DD or null","repeat":"daily|weekday|weekly|monthly or null","important":false,"project":"project id or null","note":""}
{"op":"add","kind":"project","title":"","due":null,"note":"","steps":["step"]}
{"op":"add","kind":"goal","title":"","year":2027}
{"op":"add","kind":"habit|memo|quote|decision|insight","title":"text"}
{"op":"add","kind":"expense","title":"","amount":120,"category":"food|move|shop|home|fun|health|learn|other","date":"YYYY-MM-DD","income":false}
{"op":"update","id":"id of a task, project or goal","set":{"title":"","date":"","start":"","end":"","due":"","done":true,"important":true,"project":"","note":"","pct":50}} (include only the fields that change)
{"op":"steps","id":"project id","add":["new step"],"done":["exact text of a finished step"]}
{"op":"habit","id":"habit id","date":"YYYY-MM-DD","done":true}
{"op":"diary","date":"YYYY-MM-DD","text":"text to append to the diary, in the user's own words"}
{"op":"reflect","date":"YYYY-MM-DD","r1":"what got done","r2":"what got stuck","r3":"first thing tomorrow"}
{"op":"week","date":"any day in that week","goal":"goal for the week"}
{"op":"delete","id":"id"}`;

const okDate = d => /^\d{4}-\d\d-\d\d$/.test(d || '') && !isNaN(day(d)), okTime = x => /^([01]\d|2[0-3]):[0-5]\d$/.test(x || '');
export const str = (s, n = 2000) => String(s ?? '').slice(0, n);
const steps = a => (Array.isArray(a) ? a : []).slice(0, 40).map(s => ({ t: str(s, 300), done: false }));
/** 執行 AI 給的動作。格式不對或 id 不存在就跳過,回傳實際做了幾件。 */
export function apply(ops) {
  let n = 0;
  for (const o of (Array.isArray(ops) ? ops : []).slice(0, 60)) {
    if (!o || typeof o !== 'object') continue;
    const d = okDate(o.date) ? o.date : today(), title = str(o.title).trim(), x = S.get(o.id), project = id => get(id).k === 'proj' ? id : null; n++;
    if (o.op === 'add' && title) {
      if (o.kind === 'task') newTask({ t: title, d: o.date === null ? null : d, s: okTime(o.start) ? o.start : null, e: okTime(o.end) ? o.end : null, due: okDate(o.due) ? o.due : null, note: str(o.note), rep: REPEAT.includes(o.repeat) ? o.repeat : null, pri: o.important === true, p: project(o.project) });
      else if (o.kind === 'project') put(newId('p'), { k: 'proj', t: title, due: okDate(o.due) ? o.due : null, note: str(o.note), steps: steps(o.steps), off: 0, at: Date.now() });
      else if (o.kind === 'goal') put(newId('g'), { k: 'goal', t: title, y: +o.year || +today().slice(0, 4), pct: 0 });
      else if (o.kind === 'habit') put(newId('h'), { k: 'habit', t: title, days: {} });
      else if (o.kind === 'expense') { const amt = Math.round(100 * o.amount) / 100; amt > 0 && amt < 1e9 ? newSpend({ t: title, amt, d, inc: o.income === true, c: CATS.includes(o.category) ? o.category : null }) : n--; }
      else if (NOTES.includes(o.kind)) put(newId('n'), { k: o.kind, t: title, at: Date.now() }); else n--;
    } else if (o.op === 'update' && x && ['task', 'proj', 'goal'].includes(x.k)) {
      const s = o.set && typeof o.set === 'object' ? o.set : {}, f = {}; if (s.title) f.t = str(s.title);
      if (x.k !== 'goal') { if ('note' in s) f.note = str(s.note); if ('due' in s) f.due = okDate(s.due) ? s.due : null; } else if ('pct' in s) f.pct = Math.max(0, Math.min(100, +s.pct || 0));
      if (x.k === 'proj' && 'done' in s) f.off = s.done ? 1 : 0;
      if (x.k === 'task') {
        if ('important' in s) f.pri = s.important ? 1 : 0; if ('date' in s && (s.date === null || okDate(s.date))) f.d = s.date; if ('start' in s) f.s = okTime(s.start) ? s.start : null; if ('end' in s) f.e = okTime(s.end) ? s.end : null; if ('project' in s) f.p = project(s.project);
        if ('done' in s) { if (x.rep) f.dn = { [d]: s.done ? 1 : 0 }; else { f.done = !!s.done; f.fin = s.done ? today() : null; } }
      }
      Object.keys(f).length ? patch(o.id, f) : n--;
    } else if (o.op === 'steps' && x?.k === 'proj') patch(o.id, { steps: [...(x.steps || []).map(s => (o.done || []).includes(s.t) ? { ...s, done: true } : s), ...steps(o.add)] });
    else if (o.op === 'habit' && x?.k === 'habit') patch(o.id, { days: { [d]: o.done === false ? 0 : 1 } });
    else if (o.op === 'diary' && o.text) { const old = get('day-' + d).diary; upsert('day-' + d, { k: 'day', d, diary: (old ? old + '\n' : '') + str(o.text) }); }
    else if (o.op === 'reflect') { const f = {}; for (const r of ['r1', 'r2', 'r3']) if (o[r]) f[r] = str(o[r]); Object.keys(f).length ? upsert('day-' + d, { k: 'day', d, ...f }) : n--; }
    else if (o.op === 'week' && o.goal) upsert('week-' + weekStart(d), { k: 'week', d: weekStart(d), goal: str(o.goal) });
    else if (o.op === 'delete' && x && !['pc', 'wallet', 'menu', 'tools'].includes(x.k)) del(o.id); else n--;
  }
  return n;
}

/* ---------- 今天頁的區塊 ---------- */
/** 原本就有的區塊,順序和手機上一樣。 */
export const BASE = ['tasks', 'habits', 'timeline', 'three', 'daylog'];
/** 可以自己加的小工具,預設都沒開。 */
export const TOOLS = ['cd', 'water', 'med', 'shop', 'tpl', 'fix'];
/** 今天頁要顯示哪些、照什麼順序。沒改過就是原本的樣子;待辦一定在。 */
export function blocks() { const B = get('menu').B; if (!Array.isArray(B)) return BASE; const L = [...new Set(B)].filter(x => BASE.includes(x) || TOOLS.includes(x)); return L.includes('tasks') ? L : ['tasks', ...L]; }
export const uses = id => blocks().includes(id);
/** 開一個區塊:小工具放在習慣後面(沒有習慣就放在待辦後面),原本的區塊放最後。 */
export function withBlock(L, id, on) {
  if (id === 'tasks') return L; const rest = L.filter(x => x !== id); if (!on) return rest; if (L.includes(id)) return L; if (BASE.includes(id)) return [...rest, id];
  const last = Math.max(rest.indexOf('tasks'), rest.indexOf('habits'), ...TOOLS.map(x => rest.indexOf(x)).filter(i => i < (rest.includes('timeline') ? rest.indexOf('timeline') : 99))); return [...rest.slice(0, last + 1), id, ...rest.slice(last + 1)];
}
export function moveBlock(L, id, n) { const i = L.indexOf(id), j = i + n; if (i < 0 || j < 0 || j >= L.length) return L; const M = [...L]; [M[i], M[j]] = [M[j], M[i]]; return M; }

const inMonth = (m, dd) => m + '-' + pad(Math.min(dd, monthEnd(m + '-01'))), nextMonth = m => { const [y, n] = m.split('-').map(Number); return n === 12 ? y + 1 + '-01' : y + '-' + pad(n + 1); }, prevMonth = m => addDays(m + '-01', -1).slice(0, 7);
/** 倒數日下一次是哪一天。每年重複的,2/29 在平年算 2/28。 */
export function nextDate(x, d) {
  if (!x.y || x.d >= d) return x.d; if (x.y === 2) { const L = lunar(x.d); if (L) for (let i = 0, v = d; i < 400; i++, v = addDays(v, 1)) if (isLunar(v, L.m, L.d)) return v; return x.d; }
  const at = y => inMonth(y + x.d.slice(4, 7), +x.d.slice(8)), y = +d.slice(0, 4); return at(y) >= d ? at(y) : at(y + 1);
}
/** 重要日子的種類。 */
export const KINDS = ['birth', 'anniv', 'plan', 'other'];
/** 落在這一天的重要日子。 */
export function datesOn(d) { const L = all('cd'); return L.filter(x => { if (x.d === d) return true; if (!x.y || x.d > d) return false; if (x.y === 2) { const o = lunar(x.d); return !!o && isLunar(d, o.m, o.d); } return nextDate(x, d) === d; }); }
/** 使用者選的地區和要不要顯示不放假的節日。 */
export const region = () => get('tools').reg || '';
export const daysOff = d => holidays(region(), d, get('tools').fest !== 0);
/** 從這一天起,接下來的節日和重要日子。連續放假只列第一天。 */
export function upcoming(d, within = 90, max = 8) { const out = []; let was = new Set(daysOff(addDays(d, -1)).map(x => x.n)); for (let i = 0, v = d; i < within && out.length < max; i++, v = addDays(v, 1)) { const H = daysOff(v); for (const x of datesOn(v)) out.push({ d: v, x }); for (const x of H) if (!was.has(x.n) && x.off >= 0) out.push({ d: v, n: x.n, off: x.off }); was = new Set(H.map(x => x.n)); } return out.slice(0, max); }

/** 固定支出最近一次已經到期的月份。新增時從下一次開始記,不補以前的。 */
export const lastDue = (dd, d) => inMonth(d.slice(0, 7), dd) <= d ? d.slice(0, 7) : prevMonth(d.slice(0, 7));
export const startFix = (dd, d) => inMonth(d.slice(0, 7), dd) === d ? prevMonth(d.slice(0, 7)) : lastDue(dd, d);
/** 到期的固定支出記進帳裡。id 固定,兩台裝置同時記也只有一筆;記過又被刪掉的不會再出現。 */
export function runFixed(d) {
  let n = 0; if (!uses('fix')) return n;
  for (const x of all('fix')) {
    let m = nextMonth(x.m || prevMonth(d.slice(0, 7))), made = 0, end = x.m;
    for (; made < 24 && inMonth(m, x.day) <= d; m = nextMonth(m), made++) { const id = `x-fix-${x.id}-${m}`; if (!R.has(id)) { put(id, { k: 'exp', t: x.t, amt: x.amt, d: inMonth(m, x.day), inc: 0, c: x.c, at: Date.now() }); n++; } end = m; }
    if (end !== x.m) patch(x.id, { m: end });
  }
  return n;
}
/** 今天要吃的藥,一個時間一列。 */
export const doses = d => all('med').flatMap(x => (x.s || []).map(s => ({ id: x.id, t: x.t, s, on: !!(x.tk || {})[d + ' ' + s] }))).sort((a, b) => a.s.localeCompare(b.s) || a.t.localeCompare(b.t));
/** 該不該提醒喝水:早上 9 點到晚上 9 點、還沒喝到目標、離上次喝或上次提醒夠久。 */
export const thirsty = (cups, goal, every, last, now = new Date()) => every > 0 && cups < goal && now.getHours() >= 9 && now.getHours() < 21 && now - last >= every * 36e5;
