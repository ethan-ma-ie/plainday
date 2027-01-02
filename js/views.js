// 每一頁的畫面。只負責把資料變成 HTML,按鈕寫 data-a="動作",表單寫 data-form="名稱",實際處理在 app.js。
import { S, LS, all, get } from './store.js';
import { day, addDays, pad } from './parse.js';
import { t, lang, LANGS, NAME, fmt, today, hm, md, wd, nice, gap, big, ago } from './i18n.js';
import { tasksOn, isDone, doneCount, weekStart, progress, streak, deadlines, REPEAT, BASE, blocks } from './rules.js';
import { doodle, face, NAMES, TINTS } from './doodles.js';
import { cur, dayFacts, monthDays } from './cash.js';
import { googleUrl } from './calendar.js';
import * as ai from './ai.js';
import { facts } from './recap.js';
import * as voice from './voice.js';
import { cfg } from './sync.js';
import * as auto from './autosave.js';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
export const num = x => +x || 0, seq = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export const I = Object.fromEntries(Object.entries({
  today: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', cal: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', proj: 'M4 6h9M4 12h16M4 18h12', goal: 'M12 3v18M12 4h7l-2 4 2 4h-7', book: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM9 9h6M9 13h4', note: 'M5 4h14v11l-5 5H5zM19 15h-5v5',
  chat: 'M4 5h16v11H10l-5 4v-4H4z', pc: 'M4 5h16v11H4zM9 20h6M12 16v4', set: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', more: 'M5 12h.01M12 12h.01M19 12h.01', mic: 'M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM6 11a6 6 0 0 0 12 0M12 17v4', send: 'M12 19V5M6 11l6-6 6 6',
  next: 'M5 12h13M13 7l5 5-5 5', del: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13', l: 'M14 6l-6 6 6 6', r: 'M10 6l6 6-6 6', x: 'M6 6l12 12M18 6L6 18', plus: 'M12 5v14M5 12h14', check: 'M5 12l5 5 9-10', coin: 'M4 7h16v11H4zM4 11h16M8 15h3', timer: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16M12 9v4l3 2M9 2h6',
  cake: 'M4 20h16v-8H4zM4 15c2 2 3 2 5 0 2 2 4 2 6 0 2 2 3 2 5 0M12 12V8M12 5v.01', star: 'M12 4l2.500 5 5.500.8-4 3.900.9 5.500L12 16.600 7.100 19.200l.9-5.500-4-3.900 5.500-.8z',
  glass: 'M7 3h10M7 21h10M8 3c0 6 8 6 8 9s-8 3-8 9M16 3c0 6-8 6-8 9s8 3 8 9', drop: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.500 6-11 6-11z', pill: 'M8.500 20a4.500 4.500 0 0 1-3.200-7.700l7-7a4.500 4.500 0 0 1 6.400 6.400l-7 7A4.500 4.500 0 0 1 8.500 20zM9 9l6 6', cart: 'M3 5h3l2 10h10l2-7H7M9 19h.01M17 19h.01', loop: 'M5 12a7 7 0 0 1 12-5l2 2M19 4v5h-5M19 12a7 7 0 0 1-12 5l-2-2M5 20v-5h5', grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM15 17l2 2 4-4', up: 'M6 14l6-6 6 6', down: 'M6 10l6 6 6-6',
  play: 'M8 5l11 7-11 7z', pause: 'M9 5v14M15 5v14',
  globe: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18',
  find: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM16 16l5 5',
  code: 'M4 6v12M7 6v12M11 6v12M14 6v12M17 6v12M20 6v12', file: 'M6 3h8l4 4v14H6zM14 3v4h4M12 11v6M9 14l3 3 3-3', scan: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M4 12h16',
}).map(([k, d]) => [k, `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`]));

export const ui = { d: today(), mode: 'week', note: null, q: '', who: null, ft: '', chat: null, busy: {}, imgs: [], state: '', pc: null, hello: null, install: null };
export const NAV = [['today', 'today', 'today'], ['calendar', 'calendar', 'cal'], ['projects', 'projects', 'proj'], ['money', 'money', 'coin'], ['focus', 'focus', 'timer'], ['goals', 'goals', 'goal'], ['journal', 'journal', 'book'], ['notes', 'notes', 'note'], ['assistant', 'assistant', 'chat'], ['computer', 'computer', 'pc'], ['prefs', 'prefs', 'set']];
export const V = {};
/** 「今天」和「設定」一定在,其他的由使用者挑。還沒挑過就全部顯示。 */
export const PICK = NAV.slice(1, -1).map(x => x[0]);
export const mine = () => { const L = get('menu').L; return Array.isArray(L) ? PICK.filter(h => L.includes(h)) : PICK; };
export const shown = () => { const L = mine(); return NAV.filter(([h]) => h === 'today' || h === 'prefs' || L.includes(h)); };
/** tools.js 補上的部分,這樣兩個檔案不用互相等。 */
export const extra = { picks: () => '', prefs: () => '', day: () => '', cell: () => ({ badge: '', html: '' }), next: () => '' };
/** 這台裝置要不要語音按鈕。關掉時,手機下面中間改成打字用的「＋」。 */
export const talks = () => !!LS.get('voice', 1);
/** 挑功能的視窗。on 是先打勾的那幾個。 */
export const menuForm = (on, first) => `<form class="f" data-form="menu"><h2>${t(first ? 'menuHello' : 'menuEdit')}</h2><p class="mute">${t('menuTip')}</p><div class="picks">${NAV.slice(1, -1).map(([h, k, i]) => `<label><input type="checkbox" name="pg" value="${h}" ${on.includes(h) ? 'checked' : ''}>${I[i]}<span><b>${t(k)}</b><small>${t('pg_' + h)}</small></span></label>`).join('')}<label><input type="checkbox" name="vo" ${talks() ? 'checked' : ''}>${I.mic}<span><b>${t('voice')}</b><small>${t('pg_voice')}</small></span></label></div>${extra.picks()}<div class="row sp">${first ? '<span></span>' : btn('close', t('cancel'))}<button class="btn ink">${t(first ? 'begin' : 'save')}</button></div></form>`;
export const page = () => { const h = location.hash.slice(1); return Object.hasOwn(V, h) ? h : 'today'; };
export function navHtml() {
  const v = page(), tab = (h, k, i, on) => `<a class="tab" href="#${h}" ${h === 'today' ? 'data-a="home"' : ''} ${on ? 'aria-current="page"' : ''}>${I[i]}${t(k)}</a>`;
  const L = shown(), two = L.slice(1, -1).slice(0, 2), slot = x => x ? tab(...x, v === x[0]) : '<span class="tab"></span>'; // 手機下面放得下兩個,其他的收在「更多」
  return `<button class="skip" data-a="skip">${t('skip')}</button><b>${NAME}</b><button class="plus look" data-a="find">${I.find}${t('search')}<kbd>${/Mac/.test(globalThis.navigator?.platform || '') ? '⌘' : 'Ctrl'} K</kbd></button>` + L.map(([h, k, i]) => `<a href="#${h}" ${h === 'today' ? 'data-a="home"' : ''} ${h === v ? 'aria-current="page"' : ''}>${I[i]}${t(k)}</a>`).join('') + `<button class="plus" data-a="menu">${I.plus}${t('menuAdd')}</button><span id="sync">${esc(ui.state)}</span>`
    + tab('today', 'today', 'today', v === 'today') + slot(two[0]) + (talks() ? `<button class="mic round ink" data-a="mic" aria-label="${t('speak')}">${I.mic}</button>` : `<button class="mic round ink" data-a="write" aria-label="${t('cmdLabel')}">${I.plus}</button>`) + slot(two[1]) + tab('more', 'more', 'more', v !== 'today' && !two.some(x => x[0] === v));
}

/* ---------- 共用的小塊 ---------- */
export const btn = (a, label, o = '', cls = '') => `<button type="button" class="btn ${cls}" data-a="${a}" ${o}>${label}</button>`;
export const ico = (a, icon, label, o = '', cls = '') => `<button type="button" class="ico ${cls}" data-a="${a}" aria-label="${esc(label)}" ${o}>${I[icon]}</button>`;
export const adder = (form, id, ph, extra = '', o = '') => `<form class="add" data-form="${form}" ${o}><input id="${id}" data-clear aria-label="${esc(ph)}" placeholder="${esc(ph)}" autocomplete="off" enterkeyhint="done">${extra}<button class="btn">${t('add')}</button></form>`;
export const bar = p => `<div class="pg" role="img" aria-label="${num(p)}%"><i style="width:${Math.max(0, Math.min(100, num(p)))}%"></i></div>`;
/** 一圈進度。全部做完時換成打勾。 */
export const ring = (a, b, label) => `<span class="ring ${b && a >= b ? 'full' : ''}" style="--p:${b ? Math.min(1, a / b) : 0}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><circle class="rg" cx="12" cy="12" r="9.5" pathLength="1"/><path d="m8 12.3 2.8 2.7 5.2-5.8"/></svg>${label}</span>`;
const save = (id, f, v, ph, tag = 'textarea', label = '') => `<${tag} id="${esc(id)}-${f}" data-save="${esc(id)}" data-f="${f}" aria-label="${esc(label || ph)}" placeholder="${esc(ph)}" ${tag === 'input' ? `value="${esc(v)}">` : `>${esc(v)}</textarea>`}`;
const dueText = d => { const n = gap(d); return n > 1 ? t('dueIn', { n }) : n === 1 ? t('dueTomorrow') : n === 0 ? t('dueToday') : t('dueLate', { n: -n }); };
/** 分段切換。底下那塊會滑到選到的那一格。 */
const bkLists = () => `<div class="bk2"><div><h3>${t('bkIn')}</h3><p class="mute">${t('bkInL')}</p></div><div><h3>${t('bkOut')}</h3><p class="mute">${t('bkOutL')}</p></div></div><p class="mute" style="margin-top:14px">${t('bkPlain')}</p>`;
const bkAuto = () => { const { s, name, at } = auto.status; return { off: t('bkTip'), ok: t('bkAt', { f: esc(name), ago: ago(at) }), ask: t('bkAsk'), err: t('bkErr'), bad: t('bkBad') }[s]; };
const bkPick = () => { const s = auto.status.s; return (s === 'ask' ? btn('bkAllow', t('bkAllow'), '', 'ink') : '') + btn('bkPick', t(s === 'off' ? 'bkPick' : 'bkChange'), '', s === 'off' ? 'ink' : ''); };
const bkHtml = () => {
  const at = LS.get('bkMan', 0), pc = auto.can(), now = btn('backup', t(pc ? 'backup' : 'bkNow'), '', pc ? '' : 'ink');
  return `<section><h2>${t('bkTitle')}</h2>${pc ? `<h3 style="margin-top:10px">${t('bk')}</h3><p class="mute">${bkAuto()}</p><div class="row" style="margin-top:8px">${bkPick()}${auto.status.s === 'off' ? '' : btn('bkStop', t('stop'))}</div><h3 style="margin-top:22px">${t('bkHand')}</h3>` : ''}<p class="mute">${at ? t('bkLast', { ago: ago(at) }) : t('bkNever')}</p><div class="row" style="margin-top:8px">${now}${btn('restore', t('restore'))}${btn('bkGuide', t('bkHow'))}</div>${bkLists()}</section>`;
};
/** 備份教學:依照裝置顯示步驟。 */
export const bkGuide = () => {
  const pc = auto.can(), kind = pc ? 'pc' : auto.device() === 'ios' ? 'ios' : auto.device() === 'android' ? 'and' : 'web';
  return `<div class="f"><h2>${t('bkHow')}</h2><ol>${[1, 2, 3].map(i => `<li>${t('bk_' + kind + i)}</li>`).join('')}</ol><h3>${t('bkBack')}</h3><p class="mute">${t(pc ? 'bkBackPc' : 'bkBackHand')}</p>${pc ? '' : `<h3>${t('bkWant')}</h3><p class="mute">${t('bkWantL')}</p>`}${bkLists()}<div class="row sp"><div></div><div class="row">${btn('close', t('done'))}${pc ? bkPick() : btn('backup', t('bkNow'), '', 'ink')}</div></div></div>`;
};
const bkCard = () => { if (ui.syncErr && cfg()?.kind === 'gist') return `<div class="bkc"><p>${t('syStop')}${t('err_' + ui.syncErr)}</p><div class="row"><a class="btn ink" href="#prefs">${t('openPrefs')}</a>${btn('syncGuide', t('syHow'))}</div></div>`; const n = auto.need(!!cfg()); return n ? `<div class="bkc"><p>${n === 'paused' ? bkAuto() : n === 'old' ? t('bkLast', { ago: ago(LS.get('bkMan', 0)) }) : t(auto.can() ? 'bkNeedPc' : 'bkNeed')}</p><div class="row">${btn('bkGuide', t('bkHow'), '', 'ink')}${btn('bkLater', t('bkLater'))}</div></div>` : ''; };
/** 使用者選了要不要跳通知。還沒選過時,以前允許過通知的人算開。 */
export const alerts = () => !!LS.get('alert', globalThis.Notification?.permission === 'granted' ? 1 : 0);
export const seg = (act, items, on) => `<div class="seg" data-k="${act}" style="--c:${items.length};--n:${Math.max(0, items.findIndex(x => x[0] === on))}"><i></i>${items.map(([k, label]) => `<button type="button" data-a="${act}" data-m="${k}" aria-pressed="${k === on}">${label}</button>`).join('')}</div>`;
/** 整列都能按的開關。 */
export const tog = (act, on, label) => `<button type="button" class="opt tgl" role="switch" aria-checked="${!!on}" data-a="${act}" data-m="${on ? 0 : 1}"><span>${label}</span><i></i></button>`;
const tint = x => TINTS.includes(x.c) && x.c !== 'plain' ? `data-tint="${x.c}"` : '';
export const pics = () => LS.get('pics', 1);
export const none = (text, art) => `<div class="none">${pics() ? doodle(art, 'mid') : ''}<p>${text}</p></div>`;
/** 程式算好的數字一直都有,下面再接 AI 寫的文字。 */
const review = (key, label, saved) => { const D = key.startsWith('day'), f = facts(key).shown, sh = D ? [] : f; return `${sh.length ? `<ul class="rc">${sh.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${saved ? `<div class="ai">${esc(saved)}</div>${get(key).by ? `<small>${t('aiBy', { n: esc(get(key).by) })}</small>` : ''}` : ''}${!f.length && !saved ? (D ? '' : `<p class="mute">${t('err_nodata')}</p>`) : `<div class="row" style="margin-top:10px">${ai.ready() ? btn('ai', ui.busy[key] ? t('writing') : saved ? t('rewrite') : label, `data-key="${key}" ${ui.busy[key] ? 'disabled' : ''}`) : ai.phone() ? '' : `<a class="btn" href="#prefs">${t('aiSetup')}</a>`}</div>`}`; };
function taskRow(x, d) {
  const done = isDone(x, d), info = [x.s && x.s + (x.e ? '–' + x.e : ''), x.rep && t(x.rep), !x.rep && x.d && x.d < today() && nice(x.d), x.p && get(x.p).t].filter(Boolean).map(esc);
  const due = x.due && !done ? `<small class="${gap(x.due) <= 1 ? 'hot' : ''}">${dueText(x.due)}</small>` : '';
  return `<div class="t ${done ? 'done' : ''} ${x.pri ? 'pri' : ''}" data-id="${esc(x.id)}" data-d="${d}"><button class="ck" role="checkbox" aria-checked="${done}" aria-label="${esc(x.t)}" data-a="tick"></button>
<button class="tx" data-a="edit"><span>${esc(x.t)}</span>${info.length ? `<small>${info.join(' · ')}</small>` : ''}${due}${x.note ? `<small>${esc(x.note.slice(0, 80))}</small>` : ''}</button>${tint(x) ? `<i class="dot" ${tint(x)}></i>` : ''}${x.rep ? '' : ico('later', 'next', d === today() ? t('toTomorrow') : t('toNext'))}${ico('kill', 'del', t('remove'), '', 'hov')}</div>`;
}

/** 做完的排到最下面。可以在「設定」關掉。 */
const sink = (L, done) => LS.get('sink', 1) ? [...L.filter(x => !done(x)), ...L.filter(done)] : L;
const long = n => n < 60 ? t('minN', { n }) : n % 60 ? t('hourMin', { h: Math.floor(n / 60), n: n % 60 }) : t('hrs', { h: n / 60 });
/** 今天正在進行和接下來的行程,每 20 秒更新一次。 */
export function upNow() {
  if (ui.d !== today()) return ''; const now = hm(), min = x => +x.slice(0, 2) * 60 + +x.slice(3), L = tasksOn(ui.d).filter(x => x.s && !isDone(x, ui.d)), on = L.findLast(x => x.s <= now && x.e > now), next = L.find(x => x.s > now), x = on || next; if (!x) return '';
  return `<button type="button" class="upb" data-a="edit" data-id="${esc(x.id)}"><small>${on ? t('upOn') : t('upNext')}</small><b>${esc(x.t)}</b><span>${on ? t('upLeft', { n: long(min(x.e) - min(now)) }) : x.s + ' · ' + t('upIn', { n: long(min(x.s) - min(now)) })}</span></button>${mine().includes('focus') ? ico('upfocus', 'timer', t('upFocus'), `data-id="${esc(x.id)}"`) : ''}`;
}

/* ---------- 今天 ---------- */
V.today = () => {
  const d = ui.d, now = today(), y = +d.slice(0, 4), m0 = +d.slice(5, 7) - 1, doy = Math.round((day(d) - new Date(y, 0, 1)) / 864e5) + 1, len = Math.round((new Date(y + 1, 0, 1) - new Date(y, 0, 1)) / 864e5), dim = new Date(y, m0 + 1, 0).getDate();
  const g = all('goal').find(x => x.pin), qs = all('quote'), q = qs[doy % (qs.length || 1)];
  return `<header><div class="head"><div class="num" aria-hidden="true">${+d.slice(8)}</div><div><h1>${t('dayHead', { m: fmt(d, { month: 'long' }), w: fmt(d, { weekday: 'long' }) })}</h1><p class="mute">${d === now ? '' : nice(d) + ' · '}${t('dayOf', { y, n: doy, left: len - doy })}</p></div>
${pics() ? doodle(NAMES[(doy * 7 + y) % NAMES.length], 'mid dayart') : ''}<div class="row">${ico('day', 'l', t('prevDay'), 'data-n="-1"')}${d === now ? '' : btn('day', t('backToday'), 'data-n="0"')}${ico('day', 'r', t('nextDay'), 'data-n="1"')}${ico('find', 'find', t('search'), '', 'ph')}</div></div>
<div class="yr">${seq(12, i => `<button data-a="month" data-d="${y}-${pad(i + 1)}-01" aria-label="${fmt(`${y}-${pad(i + 1)}-01`, { month: 'long' })}"><i style="--w:${i < m0 ? 100 : i > m0 ? 0 : Math.round(100 * +d.slice(8) / dim)}%"></i>${i + 1}</button>`).join('')}</div>
${d === now ? `<div id="up">${upNow()}</div>` : ''}${extra.day(d)}${g || q ? `<div class="say">${g ? `<p><b>${esc(g.t)}</b> <span class="mute">${num(g.pct)}%</span></p>` : ''}${q ? `<p class="mute">${esc(q.t)}</p>` : ''}</div>` : ''}
<div class="quick">${mine().includes('focus') ? `<a class="btn" href="#focus">${I.timer}${t('focus')}<span id="fmini"></span></a>` : ''}${mine().includes('money') ? btn('snew', I.coin + t('newSpend')) : ''}${mine().includes('money') && cur() === 'TWD' ? btn('carrier', I.code + t('carrier')) : ''}</div>${d === now && ui.syncErr ? bkCard() : ''}</header>
${layout(d)}${d === now && !ui.syncErr ? bkCard() : ''}`;
};
/** 今天頁的每個區塊。小工具在 tools.js 加進來。 */
export const BLOCK = {
  tasks: d => {
    const now = today(), list = tasksOn(d), fresh = !['task', 'proj', 'habit', 'goal', 'day'].some(k => all(k).length);
    const late = d === now ? all('task').filter(x => x.d && !x.rep && !x.done && x.d < now).sort((a, b) => b.d.localeCompare(a.d)) : [], some = d === now ? all('task').filter(x => !x.d && !x.done) : [], due = d === now ? deadlines(d).filter(x => x.d !== d) : [];
    return `<section><div class="row sp"><h2>${t('tasks')}</h2>${list.length ? (n => ring(n, list.length, t('doneOf', { a: n, b: list.length })))(list.filter(x => isDone(x, d)).length) : ''}</div>
${sink(list, x => isDone(x, d)).map(x => taskRow(x, d)).join('') || (fresh ? `<p class="none">${t('firstRun')}</p><div class="try">${['try1', 'try2', 'try3'].map(k => `<button data-a="try" data-k="${k}">${t(k)}</button>`).join('')}</div>` : none(t('noTasks'), 'sun'))}
${adder('task', 'nt', t('taskPh'))}</section>
${due.length ? `<section><h2>${t('deadlines')}</h2>${due.slice(0, 8).map(x => `<div class="t"><button class="tx" data-a="${x.k === 'proj' ? 'proj' : 'edit'}" data-id="${esc(x.id)}"><span>${esc(x.t)}</span><small class="${gap(x.due) <= 1 ? 'hot' : ''}">${dueText(x.due)}${x.k === 'proj' ? ' · ' + t('project') : ''}</small></button></div>`).join('')}</section>` : ''}
${late.length ? `<section><div class="row sp"><h2>${t('late')}</h2>${btn('pull', t('pullAll'))}</div>${late.slice(0, ui.lateAll ? 999 : 5).map(x => taskRow(x, d)).join('')}${late.length > 5 ? `<div class="row" style="margin-top:10px">${btn('lateAll', ui.lateAll ? t('showLess') : t('showAll', { n: late.length }))}</div>` : ''}</section>` : ''}
${some.length ? `<section><h2>${t('someday')}</h2>${some.map(x => taskRow(x, d)).join('')}</section>` : ''}`;
  },
  habits: d => `<section><h2>${t('habits')}</h2>${all('habit').map(h => { const n = streak(h, d); return `<div class="hb"><span>${esc(h.t)}<small class="mute"> ${n ? t('streak', { n }) : ''}</small></span><span class="d7">${seq(7, i => addDays(d, i - 6)).map(x => `<button data-a="hab" data-id="${esc(h.id)}" data-d="${x}" aria-pressed="${!!(h.days || {})[x]}" aria-label="${esc(h.t)} ${md(x)}" title="${md(x)}"><i>${wd(x)}</i></button>`).join('')}</span>${ico('kill', 'x', t('remove'), `data-id="${esc(h.id)}"`)}</div>`; }).join('')}
${adder('habit', 'nh', t('habitPh'))}</section>`,
  timeline: d => { const list = tasksOn(d); return `<section><div class="row sp"><h2>${t('timeline')}</h2><small class="ms">${t('timelineTip')}</small></div>${timeline(d, list)}</section>`; },
  three: d => { const D = get('day-' + d); return `<section><h2>${t('three')}</h2><div class="f">${['r1', 'r2', 'r3'].map(f => `<label>${t(f)}${save('day-' + d, f, D[f], '', 'input', t(f))}</label>`).join('')}</div></section>`; },
  daylog: d => { const D = get('day-' + d); return `<section><div class="row sp"><h2>${t('daylog')}</h2><small>${dayFacts(d, doneCount(d)).map(esc).join(' · ')}</small></div>${moods(d, D.mood)}${save('day-' + d, 'diary', D.diary, t('diaryPh'))}<div style="margin-top:10px">${review('day-' + d, t('reviewDay'), D.sum)}</div></section>`; },
};
/** 沒調整過就是原本的排法。調整過的,在電腦上依序放進比較短的那一欄,手機上照順序排成一欄。 */
function layout(d) {
  const L = blocks(), one = (id, i) => `<div class="bl" style="order:${i}">${BLOCK[id](d)}</div>`, tail = `<p class="arr">${btn('arrange', I.set + t('arrange'))}</p>`;
  if (L.join() === BASE.join()) return `<div class="two"><div>${BLOCK.tasks(d)}${BLOCK.habits(d)}</div>${BLOCK.timeline(d)}</div><div class="two">${BLOCK.three(d)}${BLOCK.daylog(d)}</div>` + tail;
  // 高度用固定的估計值,加減內容時區塊才不會左右跳
  const tall = { tasks: 420, habits: 220, timeline: 800, three: 290, daylog: 330, cd: 200, water: 130, med: 200, shop: 290, tpl: 200, fix: 230, news: 620 }, col = [[], []], h = [0, 0];
  L.forEach((id, i) => { const c = h[1] < h[0] ? 1 : 0; col[c].push(one(id, i)); h[c] += tall[id]; }); return `<div class="two free">${col.map(c => `<div>${c.join('')}</div>`).join('')}</div>` + tail;
}
const moods = (d, on) => `<div class="moods" role="group" aria-label="${t('mood')}">${seq(5, i => `<button data-a="mood" data-d="${d}" data-n="${i + 1}" aria-pressed="${on === i + 1}" aria-label="${t('mood' + (i + 1))}">${face(i + 1)}</button>`).join('')}</div>`;
function timeline(d, list) {
  const min = x => +x.slice(0, 2) * 60 + +x.slice(3), H = 44 * (SIZES[LS.get('size', 0)] || 1), ends = [], ev = list.filter(x => x.s).map(x => ({ x, a: min(x.s), b: x.e > x.s ? min(x.e) : min(x.s) + 45 })), h0 = Math.min(7, ...ev.map(e => Math.floor(e.a / 60)));
  for (const e of ev) { let c = ends.findIndex(z => z <= e.a); if (c < 0) c = ends.length; ends[c] = e.b; e.c = c; } const n = ends.length || 1, now = min(hm());
  return `<div class="tl" data-h="${h0}" data-d="${d}">${seq(24 - h0, i => `<button data-a="new" data-d="${d}" data-s="${pad(h0 + i)}:00" aria-label="${t('addAt', { s: pad(h0 + i) + ':00' })}">${pad(h0 + i)}:00</button>`).join('')}<div class="ev" style="top:0">${ev.map(e => `<button data-a="edit" data-id="${esc(e.x.id)}" ${tint(e.x)} class="${isDone(e.x, d) ? 'd' : ''}" style="top:${(e.a - h0 * 60) * H / 60}px;height:${Math.max(24, (Math.min(e.b, 1440) - e.a) * H / 60)}px;left:${e.c / n * 100}%;width:${100 / n}%"><b>${esc(e.x.t)}</b>${e.b - e.a >= 75 ? `<small>${e.x.s}${e.x.e ? '–' + e.x.e : ''}</small>` : ''}</button>`).join('')}</div>${d === today() && now >= h0 * 60 ? `<div class="now" style="top:${(now - h0 * 60) * H / 60}px"></div>` : ''}</div>`;
}

/* ---------- 月曆 ---------- */
V.calendar = () => {
  const d = ui.d, y = d.slice(0, 4), a = weekStart(d), cls = x => x === today() ? 'td' : '', first = d.slice(0, 8) + '01';
  const title = ui.mode === 'week' ? `${md(a)} – ${md(addDays(a, 6))}` : ui.mode === 'month' ? fmt(first, { year: 'numeric', month: 'long' }) : fmt(y + '-01-01', { year: 'numeric' });
  const head = `<header class="row sp"><h1>${title}</h1><div class="row">${ico('step', 'l', t('back'), 'data-n="-1"')}${btn('day', t('today'), 'data-n="0"')}${ico('step', 'r', t('forward'), 'data-n="1"')}${seg('mode', ['week', 'month', 'year'].map(m => [m, t(m)]), ui.mode)}</div></header>`;
  if (ui.mode === 'week') {
    const W = 'week-' + a, w = get(W), days = seq(7, i => addDays(a, i)), sum = f => days.reduce((n, x) => n + f(x), 0), now = sum(doneCount), was = sum(x => doneCount(addDays(x, -7)));
    return head + `<p class="mute">${t('weekDone', { a: now, b: was })}</p><div class="wk">${days.map(x => { const h = extra.cell(x, 'small'); return `<div class="${cls(x)}" data-a="new" data-d="${x}"><h2><button data-a="go" data-d="${x}">${wd(x)} <span class="mute">${+x.slice(8)}</span>${h.badge}</button></h2>${h.html}${tasksOn(x).map(v => `<button class="chip ${isDone(v, x) ? 'd' : ''}" ${tint(v)} data-a="edit" data-id="${esc(v.id)}">${v.s ? `<small>${esc(v.s)}</small>` : ''}${esc(v.t)}</button>`).join('')}</div>`; }).join('')}</div>${extra.next()}
<div class="two"><section><h2>${t('weekGoal')}</h2>${save(W, 'goal', w.goal, t('weekGoalPh'))}</section><section><h2>${t('weekRev')}</h2>${save(W, 'rev', w.rev, t('weekRevPh'))}<div style="margin-top:10px">${review(W, t('reviewWeek'), w.sum)}</div></section></div>`;
  }
  if (ui.mode === 'month') {
    const s = weekStart(first), n = Math.ceil((Math.round((day(first) - day(s)) / 864e5) + new Date(+y, +d.slice(5, 7), 0).getDate()) / 7) * 7, M = 'month-' + d.slice(0, 7);
    return head + `<div class="mo">${seq(7, i => `<span>${wd(addDays(a, i))}</span>`).join('')}${seq(n, i => addDays(s, i)).map(x => { const L = tasksOn(x), h = extra.cell(x, 'em'); return `<button class="${cls(x)} ${x.slice(0, 7) === d.slice(0, 7) ? '' : 'o'}" data-a="go" data-d="${x}" aria-label="${md(x)}, ${t('things', { n: L.length })}"><span class="dn"><b>${+x.slice(8)}</b>${h.badge}</span>${h.html}${L.slice(0, 3).map(v => `<em data-id="${esc(v.id)}" class="${isDone(v, x) ? 'd' : ''}" ${tint(v)}>${esc(v.t)}</em>`).join('')}${L.length > 3 ? `<small>+${L.length - 3}</small>` : ''}</button>`; }).join('')}</div>${extra.next()}<section><h2>${t('monthRev')}</h2>${review(M, t('reviewMonth'), get(M).sum)}</section>`;
  }
  return head + `<p class="mute">${t('yearTip')}</p><div class="ym">${seq(12, i => { const m = `${y}-${pad(i + 1)}`, off = Math.round((day(m + '-01') - day(weekStart(m + '-01'))) / 864e5); return `<div><button class="m" data-a="month" data-d="${m}-01">${fmt(m + '-01', { month: 'long' })}</button><div class="g7">${'<span></span>'.repeat(off)}${seq(new Date(+y, i + 1, 0).getDate(), j => { const x = m + '-' + pad(j + 1), c = doneCount(x), h = extra.cell(x, 'em'); return `<button data-a="go" data-d="${x}" class="${cls(x)} ${h.off ? 'ho' : ''} ${h.html.includes('"bd"') ? 'hb1' : ''} ${c ? 'h' + Math.min(3, Math.ceil(c / 2)) : ''}" aria-label="${md(x)}, ${t('doneN', { n: c })}">${j + 1}</button>`; }).join('')}</div></div>`; }).join('')}</div>${extra.next()}
<section><h2>${t('yearRev')}</h2>${review('year-' + y, t('reviewYear'), get('year-' + y).sum)}</section>`;
};

/* ---------- 專案與目標 ---------- */
/** 做完的步驟超過兩個就先收起來。 */
const many = s => LS.get('sink', 1) && s.filter(x => x.done).length > 2, hide = (p, s) => many(s) && !ui.dn?.[p.id];
V.projects = () => `<header class="row sp"><h1>${t('projects')}</h1><small>${t('active', { n: all('proj').filter(p => !p.off).length })}</small></header>${adder('proj', 'np', t('projPh'))}
<div style="margin-top:22px">${all('proj').sort((a, b) => (a.off || 0) - (b.off || 0) || (a.due || '9').localeCompare(b.due || '9') || (a.at || 0) - (b.at || 0)).map(p => { const s = p.steps || [], open = all('task').filter(x => x.p === p.id && !x.done && !x.rep), goal = p.g && get(p.g).t; return `<article class="pj" data-id="${esc(p.id)}"><div><h2><button data-a="proj">${esc(p.t)}</button></h2><p class="mute">${[p.off ? t('finished') : p.due ? `${nice(p.due)} · ${dueText(p.due)}` : t('noDue'), goal && esc(goal)].filter(Boolean).join(' · ')}</p>${s.length ? bar(progress(p)) + `<small>${t('stepsOf', { a: s.filter(x => x.done).length, b: s.length })}</small>` : ''}${p.note ? `<p style="margin-top:10px;white-space:pre-wrap">${esc(p.note)}</p>` : ''}</div>
<div>${sink(s.map((x, i) => ({ ...x, i })), x => x.done).filter(x => !x.done || !hide(p, s)).map(({ i, ...x }) => `<div class="t ${x.done ? 'done' : ''}"><button class="ck" role="checkbox" aria-checked="${!!x.done}" aria-label="${esc(x.t)}" data-a="stick" data-i="${i}"></button><span class="tx"><span>${esc(x.t)}</span></span>${x.done ? '' : ico('s2t', 'today', t('doToday'), `data-i="${i}"`)}${ico('sdel', 'x', t('remove'), `data-i="${i}"`)}</div>`).join('')}${many(s) ? `<button class="fold" data-a="doneAll" aria-expanded="${!hide(p, s)}">${t('doneN', { n: s.filter(x => x.done).length })}${I[hide(p, s) ? 'down' : 'up']}</button>` : ''}${open.map(x => `<div class="t"><button class="tx" data-a="edit" data-id="${esc(x.id)}"><span>${esc(x.t)}</span><small>${t('task')} · ${x.d ? nice(x.d) : t('someday')}</small></button></div>`).join('')}
${adder('step', 'st-' + esc(p.id), t('stepPh'), '', `data-id="${esc(p.id)}"`)}${ai.ready() ? `<div class="row" style="margin-top:8px">${btn('split', ui.busy[p.id] ? t('working') : t('aiSplit'), ui.busy[p.id] ? 'disabled' : '')}</div>` : ''}</div></article>`; }).join('') || none(t('noProj'), 'rocket')}</div>`;

V.goals = () => {
  const y = +today().slice(0, 4), sw = get('swot'), pick = ui.gy || (gap(y + '-12-31') < 31 ? y + 1 : y);
  return `<header><h1>${t('goals')}</h1><p class="mute">${t('yearPast', { y, n: Math.round(100 * (day(today()) - new Date(y, 0, 1)) / (new Date(y + 1, 0, 1) - new Date(y, 0, 1))) })}</p></header>
${adder('goal', 'ng', t('goalPh'), `<select id="gy" aria-label="${t('year')}" style="width:auto">${[y, y + 1, y + 2].map(v => `<option ${pick === v ? 'selected' : ''}>${v}</option>`).join('')}</select>`)}
${all('goal').sort((a, b) => num(a.y) - num(b.y)).map(g => { const P = all('proj').filter(p => p.g === g.id); return `<article class="nt" data-id="${esc(g.id)}"><div class="row sp"><h2>${esc(g.t)} <small>${esc(g.y)}</small></h2><div class="row">${btn('pin', g.pin ? t('pinned') : t('pin'), `aria-pressed="${!!g.pin}"`)}${ai.ready() ? btn('plan', ui.busy[g.id] ? t('working') : t('aiPlan'), ui.busy[g.id] ? 'disabled' : '') : ''}${ico('kill', 'del', t('remove'))}</div></div><label class="row"><input type="range" id="gp-${esc(g.id)}" min="0" max="100" step="5" value="${num(g.pct)}" aria-label="${t('progress')}" style="flex:1;accent-color:var(--ink);padding:0;background:none"><span>${num(g.pct)}%</span></label>${P.length ? `<p class="mute">${P.map(p => `${esc(p.t)} ${progress(p)}%`).join(' · ')}</p>` : ''}${g.plan ? `<div class="ai">${esc(g.plan)}</div>` : ''}</article>`; }).join('') || none(t('noGoal'), 'boat')}
<section><h2>SWOT</h2><p class="mute">${t('swotTip')}</p><div class="sw" style="margin-top:10px">${['sw_s', 'sw_w', 'sw_o', 'sw_t'].map(f => `<div class="f"><label>${t(f)}${save('swot', f, sw[f], '', 'textarea', t(f))}</label></div>`).join('')}</div></section>
<section><div class="row sp"><h2>${t('board')}</h2><label class="btn" style="min-height:44px;cursor:pointer">${t('addPhoto')}<input type="file" id="vf" accept="image/*" multiple hidden></label></div>${ui.imgs.length ? `<div class="vb">${ui.imgs.map((x, i) => `<figure data-id="${esc(x.id)}"><button class="pvo" data-a="photo" aria-label="${t('photoN', { n: i + 1, all: ui.imgs.length })}"><img src="${x.url}" alt="" loading="lazy"></button>${ico('photoDel', 'x', t('remove'))}</figure>`).join('')}</div>` : `<p class="none">${t('noPhoto')}</p>`}</section>`;
};

/* ---------- 日記與筆記 ---------- */
V.journal = () => {
  const now = today(), M = ui.jm || now.slice(0, 7), days = monthDays(M + '-01'), lead = (day(days[0]).getDay() - LS.get('ws', 1) + 7) % 7, W = weekStart(now), mood = d => num(get('day-' + d).mood);
  const L = all('day').filter(x => (ui.q || x.d.slice(0, 7) === M) && (x.diary || x.r1 || x.r2 || x.r3 || x.mood) && has(x, ui.q)).sort((a, b) => b.d.localeCompare(a.d)), old = all('day').filter(x => (x.diary || x.mood) && x.d.slice(5) === now.slice(5) && x.d < now);
  const count = seq(5, i => days.filter(d => mood(d) === 5 - i).length);
  return `<header class="row sp"><h1>${t('journal')}</h1>${btn('go', t('writeToday'), `data-d="${now}"`, 'ink')}</header><div class="add"><input id="jq" type="search" data-q aria-label="${t('search')}" placeholder="${t('search')}" value="${esc(ui.q)}"></div>${old.length ? `<div class="row" style="margin-top:14px"><span class="mute">${t('onThisDay', { y: old.map(x => x.d.slice(0, 4)).join(', ') })}</span>${old.map(x => btn('go', x.d.slice(0, 4), `data-d="${esc(x.d)}"`)).join('')}</div>` : ''}
${ui.q ? '' : `<section><div class="row sp"><h2>${t('moodMonth', { m: fmt(days[0], { year: 'numeric', month: 'long' }) })}</h2><div class="row">${ico('jmon', 'l', t('back'), 'data-n="-1"')}${btn('jmon', t('thisMonth'), `data-n="0" ${M === now.slice(0, 7) ? 'disabled' : ''}`)}${ico('jmon', 'r', t('forward'), `data-n="1" ${M >= now.slice(0, 7) ? 'disabled' : ''}`)}</div></div>
<div class="mc">${seq(7, i => `<span>${wd(addDays(W, i))}</span>`).join('')}${seq(lead, () => '<i></i>').join('')}${days.map(x => { const m = mood(x), D = get('day-' + x); return `<button data-a="go" data-d="${x}" class="${x === now ? 'td' : ''}" ${x > now ? 'disabled' : ''} aria-label="${md(x)}${m ? ', ' + t('mood' + m) : ''}${D.diary ? ', ' + t('journal') : ''}"><b>${+x.slice(8)}</b>${m ? face(m) : ''}${D.diary ? '<u></u>' : ''}</button>`; }).join('')}</div>
${count.some(Boolean) ? `<div class="row mn">${count.map((n, i) => n ? `<span>${face(5 - i, 'sm')}${t('mood' + (5 - i))} ${n}</span>` : '').join('')}</div>` : ''}</section>`}
<div style="margin-top:18px">${L.map(x => `<article class="nt jr">${x.mood ? face(x.mood, 'sm') : '<i></i>'}<div><h2>${nice(x.d)}</h2><small>${dayFacts(x.d, doneCount(x.d)).map(esc).join(' · ')}</small>${x.diary ? `<p>${esc(x.diary)}</p>` : ''}${['r1', 'r2', 'r3'].filter(f => x[f]).map(f => `<p class="mute">${t(f)}${t('colon')}${esc(x[f])}</p>`).join('')}</div>${btn('go', t('open'), `data-d="${esc(x.d)}"`)}</article>`).join('') || none(t(ui.q ? 'noMatch' : 'noJournal'), 'snail')}</div>`;
};

/* ---------- 助理 ---------- */
const groups = ms => ms.reduce((G, m, i) => { const l = G.at(-1); m.r === 'a' && l?.[0][0].r === 'a' ? l.push([m, i]) : G.push([[m, i]]); return G; }, []);
V.assistant = () => {
  if (!ai.ready()) return `<header><h1>${t('assistant')}</h1></header><div class="mt0">${none(t(ai.phone() ? 'aiPhone' : 'aiIntro'), 'dog')}${ai.phone() ? '' : `<a class="btn ink" href="#prefs">${t('aiSetup')}</a>`}</div>`;
  const C = all('chat').sort((a, b) => num(b.at) - num(a.at)), c = C.find(x => x.id === ui.chat) || C[0], small = (a, k, o) => btn(a, t(k), 'style="border:0" ' + o); ui.chat = c?.id || null;
  return `<header class="row sp"><h1>${t('assistant')}</h1>${btn('nchat', t('newChat'))}</header><div class="ch"><aside>${C.map(x => `<button data-a="ochat" data-id="${esc(x.id)}" ${x.id === ui.chat ? 'aria-current="true"' : ''}>${esc(x.t || t('newChat'))}</button>`).join('') || `<small>${t('noChat')}</small>`}</aside><div>
${c?.ms?.length ? groups(c.ms).map(g => g[0][0].r === 'u' ? `<div class="ms u">${esc(g[0][0].c)}</div>` : `<div class="mg">${g.map(([m, i]) => `<div class="ms">${m.who ? `<small>${esc(m.who)}</small>` : ''}<div>${esc(m.c)}</div><div class="row">${small('mcopy', 'copy', `data-i="${i}"`)}${small('msave', 'toNote', `data-m="memo" data-i="${i}"`)}${small('msave', 'toQuote', `data-m="quote" data-i="${i}"`)}${i === c.ms.length - 1 ? small('redo', 'redo', '') : ''}</div></div>`).join('')}</div>`).join('') : none(t('chatTip'), 'dog')}
${ui.busy.chat ? `<div class="ms mute typing" role="status">${t('writing')}<i></i><i></i><i></i></div>` : ''}<form data-form="chat" class="row" style="align-items:flex-end;flex-wrap:nowrap"><textarea id="ci" data-clear aria-label="${t('chatPh')}" placeholder="${t('chatPh')}" style="min-height:52px"></textarea><button class="btn ink" ${ui.busy.chat ? 'disabled' : ''}>${t('send')}</button></form>${c ? `<p style="margin-top:10px">${btn('kill', t('delChat'), `data-id="${esc(c.id)}"`)}</p>` : ''}</div></div>`;
};

/* ---------- 電腦與用量 ---------- */
V.computer = () => {
  const p = ui.pc || S.get('pc'), here = !!ui.hello;
  const head = `<header class="row sp"><div><h1>${t('computer')}</h1><p class="mute">${p ? t('pcAt', { ago: ago(num(p.at)) }) : t('pcNone')}</p></div>${here ? btn('collect', ui.busy.pc ? t('working') : t('refresh'), ui.busy.pc ? 'disabled' : '', 'ink') : ''}</header>`;
  if (!p) return head + (here ? '' : `<p style="margin-top:14px;max-width:60ch">${t('pcHow')}</p><ol><li>${t('pcStep1')}</li><li>${t('pcStep2')} <code>node server.js --open</code></li><li>${t('pcStep3')}</li></ol>`);
  const days = Object.entries(p.days || {}).sort(([a], [b]) => a.localeCompare(b)).slice(-14).map(([d, v]) => [d, [0, 1, 2].map(i => num(v?.[i]))]), T = days.at(-1)?.[1] || [0, 0, 0], top = Math.max(1, ...days.map(([, v]) => v[0] + v[1])), week = days.slice(-7).reduce((n, [, v]) => n + v[0] + v[1], 0), low = (p.disks || []).filter(x => num(x[1]) < 10), used = days.some(([, v]) => v[0] || v[2]), live = s => num(p.at) - num(s.at) < 3e5;
  const stat = (label, value, unit, pct) => `<div><small>${label}</small><strong>${value}${unit ? `<small>${unit}</small>` : ''}</strong>${pct == null ? '' : bar(pct)}</div>`;
  return head + low.map(x => `<p class="ai"><b>${t('diskLow', { d: esc(x[0]), n: num(x[1]) })}</b></p>`).join('') + `<div class="st">${stat(t('cpu'), num(p.cpu), '%', p.cpu)}${stat(t('memory'), num(p.mem?.[0]), ` / ${num(p.mem?.[1])} GB`, 100 * num(p.mem?.[0]) / (num(p.mem?.[1]) || 1))}${(p.disks || []).map(x => stat(t('diskFree', { d: esc(x[0]) }), num(x[1]), ` / ${num(x[2])} GB`, 100 - 100 * num(x[1]) / (num(x[2]) || 1))).join('')}</div>
${used ? `<section><div class="row sp"><h2>${t('tokens')}</h2><small>${t('tokensTip')}</small></div><div class="bars">${days.map(([d, v]) => `<div title="${md(d)} · ${t('tokenDay', { a: big(v[0]), b: big(v[1]), c: big(v[2]) })}"><i style="height:${v[1] / top * 75}%"></i><i style="height:${v[0] / top * 75}%"></i><span>${+d.slice(8)}</span></div>`).join('')}</div>
<div class="st">${stat(t('outToday'), big(T[0]))}${stat(t('inToday'), big(T[1]))}${stat(t('cacheToday'), big(T[2]))}${stat(t('week7'), big(week))}</div></section>` : `<section><h2>${t('tokens')}</h2><p class="none">${t('noTokens')}</p></section>`}
<div class="two">${p.sessions?.length ? `<section><h2>${t('sessions')}</h2>${p.sessions.map(s => `<div class="li"><span>${esc(s.t || t('untitled'))}</span><b>${live(s) ? t('running') : ''}</b><small>${esc(s.p)}</small><small>${live(s) ? '' : ago(num(s.at)) + ' · '}${t('todayN', { n: big(num(s.today?.[0]) + num(s.today?.[1])) })}</small></div>`).join('')}</section>` : ''}
<section><h2>${t('hungry')}</h2>${(p.procs || []).map(x => `<div class="li"><span>${esc(x[0])}</span><span>${(num(x[1]) / 1024).toFixed(1)} GB</span></div>`).join('')}<p class="mute" style="margin-top:12px">${t('uptime', { n: num(p.up) })}</p></section></div>`;
};

/* ---------- 設定 ---------- */
const aiCard = () => { const c = ai.conf(), g = ui.gpu, H = ui.have || [], o = ui.oll || (c?.kind === 'ollama' ? c : { base: ai.OLLAMA }), busy = ui.busy.aiGet;
  const row = m => { const on = c?.id === m.id, has = H.includes(m.id); return `<div class="li" data-id="${m.id}"><span><b>${m.name}</b><br><small>${t('aiSize', { d: (m.mb / 1000).toFixed(1), g: m.gb })}${on ? ' · ' + t('aiOn') : ''}</small></span><span class="row">${busy === m.id ? `<progress id="aip" max="1" value="${ui.step || 0}"></progress><small>${Math.round(100 * (ui.step || 0))}%</small>${btn('aiStop', t('cancel'))}` : has ? (on ? '' : btn('aiPick', t('aiUse'))) + ico('aiDrop', 'del', t('remove')) : btn('aiGet', t('aiGetIt'), busy ? 'disabled' : '', m === ai.MODELS[0] ? 'ink' : '')}</span></div>`; };
  return `<section id="aisec"><h2>AI</h2><p class="mute">${t('aiTip')}</p>${g === 'ok' ? `${ui.slow ? `<p class="notice">${t('aiSlow')}${/Windows/.test(navigator.userAgent) ? '<br>' + t('aiSlowFix') : ''}</p>` : ''}<div class="ais">${ai.MODELS.map(row).join('')}</div>` : `<p style="margin-top:8px">${t(g === 'phone' ? 'aiPhone' : g === 'gpu' ? 'aiGpu' : 'aiCheck')}</p>`}
${ai.ready() ? `${tog('aiAuto', LS.get('aiAuto', 0), t('aiAuto'))}` : ''}
${g === 'phone' ? '' : `<details class="more" ${ui.oll || c?.kind === 'ollama' ? 'open' : ''}><summary>${t('ollMore')}</summary><form class="set" data-form="olla" autocomplete="off"><p class="mute">${t('ollTip')} <a href="https://ollama.com/library" target="_blank" rel="noopener">ollama.com</a></p><p class="mute"><code>OLLAMA_ORIGINS=${esc(location.origin)}</code></p><label>${t('address')}<input id="o-b" type="url" value="${esc(o.base)}"></label><label>${t('model')}<input id="o-m" list="o-l" value="${esc(o.model || o.L?.[0] || '')}" placeholder="deepseek-r1:8b" autocomplete="off" spellcheck="false"><datalist id="o-l">${(o.L || []).map(m => `<option value="${esc(m)}">`).join('')}</datalist></label><div class="row"><button class="btn ink">${t('aiUse')}</button>${btn('ollList', ui.busy.ollList ? t('working') : t('listModels'))}${c?.kind === 'ollama' ? btn('ollOff', t('remove')) : ''}</div></form></details>`}</section>`; };
V.prefs = () => {
  const look = LS.get('look', 'white'), ws = LS.get('ws', 1), c = cfg(), onoff = (k, label) => tog(k, LS.get(k, 1), label), h = ui.hello;
  const phone = h?.mine ? (h.urls?.length ? `<p>${t('phoneOpen')}</p><p>${h.urls.map(u => `<code>${esc(u)}</code>`).join('<br>')}</p><p class="mute">${t('phoneWarn')}</p>` : `<p class="mute">${t('phoneLan')} <code>node server.js --lan</code></p>`) : '';
  return `<header><h1>${t('prefs')}</h1></header><div class="pf">
<section><h2>${t('look')}</h2><div class="looks">${['white', 'paper', 'gray', 'black', 'purple', 'custom', 'auto'].map(m => `<button type="button" data-a="look" data-m="${m}" aria-pressed="${m === look}"><i class="sw-${m}" ${m === 'custom' && LS.get('hue', null) ? `style="background:${esc(hexOf(LS.get('hue', '')) || '')}"` : ''}></i>${t('look_' + m)}</button>`).join('')}</div>${look === 'custom' ? `<div class="hue"><input type="color" id="hue" aria-label="${t('color')}" value="${esc(hexOf(LS.get('hue', '')) || LILAC)}"><input id="hex" aria-label="${t('colorCode')}" placeholder="#efe9fc" maxlength="7" autocomplete="off" spellcheck="false" value="${esc(hexOf(LS.get('hue', '')) || LILAC)}"></div>` : ''}<div class="opt"><span>${t('size')}</span>${seg('size', [0, 1, 2].map(n => [n, t('size' + n)]), LS.get('size', 0))}</div><div class="opt"><span>${t('edge')}</span>${seg('edge', [1, 0, 2].map(n => [n, t('edge' + n)]), LS.get('edge', 0))}</div>${onoff('pics', t('pics'))}${onoff('motion', t('motion'))}</section>
<section><h2>${t('language')}</h2>${seg('lang', Object.entries(LANGS).map(([k, L]) => [k, L._name]), lang)}</section>
<section><h2>${t('arrange')}</h2>${onoff('sink', t('sink'))}<p class="mute">${t('arrangeTip')}</p><div class="row" style="margin-top:8px">${btn('arrange', t('arrange'))}</div></section>
${extra.prefs()}
<section><h2>${t('weekFrom')}</h2>${seg('ws', [[1, t('monday')], [0, t('sunday')]], ws)}</section>
<section><h2>${t('sync')}</h2>${c ? `<p>${t(c.kind === 'hub' ? 'syncHub' : 'syncGist')}</p><p class="mute">${esc(ui.state)}</p><div class="row" style="margin-top:8px">${btn('syncNow', t('syncNow'))}${btn('syncOff', t('syncOff'))}${c.kind === 'gist' ? btn('syncGuide', t('syHow')) : ''}</div>${c.kind === 'gist' ? `<p class="mute" style="margin-top:10px">${t('syBkL')}</p>` : ''}${c.kind === 'hub' ? phone : ''}` : `<p class="mute">${t('syncNone')}</p>${phone}
<form class="set" data-form="gist" autocomplete="off"><p>${t('gistHow')}</p><p class="mute">${t('syWhereL')}</p><div class="row">${btn('syncGuide', t('syHow'))}<a class="btn" href="https://github.com/settings/tokens/new?scopes=gist&description=${NAME}" target="_blank" rel="noopener">${t('gistToken')}</a></div><label>${t('token')}<input id="g-t" type="password" autocomplete="off" spellcheck="false" placeholder="ghp_…"><small>${t('tokenTip')}</small></label><label>${t('pass')}<input id="g-p" type="password" autocomplete="new-password" minlength="8"><small>${t('passTip')}</small></label><p class="mute">${t('passWarn')}</p><div><button class="btn ink" ${ui.busy.gist ? 'disabled' : ''}>${ui.busy.gist ? t('working') : t('connect')}</button></div></form>`}</section>
${aiCard()}
<section><h2>${t('voice')}</h2>${onoff('voice', t('voiceBtn'))}${talks() ? `<p class="mute" style="margin-top:8px">${t(voice.can() ? 'voiceOn' : 'voiceKbd')}</p>` : ''}</section>
<section><h2>${t('remind')}</h2><p class="mute">${t('remindTip')}</p>${tog('alert', alerts(), t('alert'))}<div class="row" style="margin-top:12px">${btn('ics', t('icsAll'))}</div></section>
${matchMedia('(hover:hover)').matches ? `<section><h2>${t('keys')}</h2>${onoff('keys', t('keysOn'))}<div class="row" style="margin-top:8px">${btn('keyList', t('keysAll'))}</div></section>` : ''}
${ui.install ? `<section><h2>${t('install')}</h2><div class="row">${btn('install', t('installNow'))}</div></section>` : `<section><h2>${t('install')}</h2><p class="mute">${t('installTip')}</p></section>`}
${bkHtml()}<section><h2>${t('data')}</h2><div class="row" style="margin-top:8px">${btn('wipe', t('wipe'))}</div></section></div>`;
};
V.more = () => `<header class="row sp"><h1>${t('more')}</h1>${pics() ? doodle('whale', 'mid') : ''}</header>${btn('find', I.find + t('search'), '', 'wide')}<div class="tiles">${shown().slice(1).filter((x, i, L) => i > 1 || i === L.length - 1).map(([h, k, i]) => `<a href="#${h}">${I[i]}<span>${t(k)}</span></a>`).join('')}</div><p style="margin-top:16px">${btn('menu', I.plus + t('menuAdd'))}</p><p class="mute" style="margin-top:16px">${esc(ui.state)}</p>`;

/* ---------- 視窗 ---------- */
export const has = (x, q) => !q || JSON.stringify(x).toLowerCase().includes(q.toLowerCase());
const check = (id, on, label) => `<label class="row" style="display:flex;color:var(--ink);font-size:16px"><input id="${id}" type="checkbox" ${on ? 'checked' : ''} style="width:20px;min-height:20px;accent-color:var(--ink)">${label}</label>`;
export const foot = (left = '', ok = t('save')) => `<div class="row sp"><div class="row">${left}</div><div class="row">${btn('close', t('cancel'))}<button class="btn ink">${ok}</button></div></div>`;
export function taskForm(id, d, s) {
  const x = id ? { id, ...get(id) } : { d: d || today(), s: s || '' }, P = all('proj').filter(p => !p.off || p.id === x.p);
  return `<form class="f" data-form="edit" data-id="${esc(id || '')}"><h2>${t(id ? 'editTask' : 'newTask')}</h2><label>${t('what')}<input id="e-t" value="${esc(x.t)}" required autocomplete="off"></label><div class="pair"><label>${t('date')}<input id="e-d" type="date" value="${esc(x.d)}"></label><label>${t('repeat')}<select id="e-r"><option value="">${t('noRepeat')}</option>${REPEAT.map(k => `<option value="${k}" ${x.rep === k ? 'selected' : ''}>${t(k)}</option>`).join('')}</select></label><label>${t('start')}<input id="e-s" type="time" value="${esc(x.s)}"></label><label>${t('end')}<input id="e-e" type="time" value="${esc(x.e)}"></label><label>${t('due')}<input id="e-u" type="date" value="${esc(x.due)}"></label><label>${t('project')}<select id="e-p"><option value="">${t('none')}</option>${P.map(p => `<option value="${esc(p.id)}" ${x.p === p.id ? 'selected' : ''}>${esc(p.t)}</option>`).join('')}</select></label></div>
<label>${t('note')}<textarea id="e-n" style="min-height:56px">${esc(x.note)}</textarea></label><fieldset><legend>${t('color')}</legend><div class="row dots">${TINTS.map(n => `<label><input type="radio" name="e-c" value="${n}" ${n === (TINTS.includes(x.c) ? x.c : 'plain') ? 'checked' : ''} aria-label="${t('tint_' + n)}"><i data-tint="${n}" title="${t('tint_' + n)}"></i></label>`).join('')}</div></fieldset>${check('e-i', x.pri, t('important'))}${id && (x.d || x.due) ? `<div class="row"><a class="btn" href="${esc(googleUrl(x))}" target="_blank" rel="noopener">${t('toGoogle')}</a>${btn('icsOne', t('toIcs'), `data-id="${esc(id)}"`)}</div>` : ''}${foot(id ? ico('kill', 'del', t('remove'), `data-id="${esc(id)}"`) : '')}</form>`;
}
export function projForm(id) {
  const p = get(id); return `<form class="f" data-form="pedit" data-id="${esc(id)}"><h2>${t('project')}</h2><label>${t('name')}<input id="e-t" value="${esc(p.t)}" required></label><div class="pair"><label>${t('due')}<input id="e-d" type="date" value="${esc(p.due)}"></label><label>${t('goal')}<select id="e-g"><option value="">${t('none')}</option>${all('goal').map(g => `<option value="${esc(g.id)}" ${p.g === g.id ? 'selected' : ''}>${esc(g.t)}</option>`).join('')}</select></label></div><label>${t('note')}<textarea id="e-n">${esc(p.note)}</textarea></label>${check('e-i', p.off, t('projDone'))}${foot(ico('kill', 'del', t('remove'), `data-id="${esc(id)}"`))}</form>`;
}
export const restoreForm = () => `<form class="f" data-form="restore"><h2>${t('restore')}</h2><p class="mute">${t('restoreTip')}</p><input id="r-f" type="file" accept=".json,application/json" aria-label="${t('file')}"><label>${t('pasteHere')}<textarea id="r-t" spellcheck="false"></textarea></label>${foot('', t('restore'))}</form>`;
/** 全螢幕看願景板的照片。 */
export const photoView = () => { const b = (k, i, l) => `<button type="button" class="ico" data-pv="${k}" aria-label="${l}">${I[i]}</button>`; return `<div class="pvs"></div><div class="pvb"><span class="pvn"></span>${ui.imgs.length > 1 ? b('l', 'l', t('prevPic')) + b('run', 'play', t('playPic')) + b('r', 'r', t('nextPic')) : ''}${ico('close', 'x', t('close'))}</div>`; };
export const askForm = (title, body, act, ok) => `<div class="f"><h2>${title}</h2><p>${body}</p><div class="row" style="justify-content:flex-end">${btn('close', t('cancel'))}${btn(act, ok, '', 'ink')}</div></div>`;
