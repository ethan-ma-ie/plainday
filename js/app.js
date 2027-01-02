// 把畫面、資料、語音、AI 和同步接起來。
import * as store from './store.js';
import { S, LS, all, get, put, patch, del, upsert, group, back } from './store.js';
import { iso, day, addDays, quick, many } from './parse.js';
import { CATS, money, parts, spend, invoices, decode, qr, okCode } from './money.js';
import { TINTS, ART, strokes } from './doodles.js';
import { cash, CURS } from './cash.js';
import * as motion from './motion.js';
import * as hints from './hints.js';
import { drag } from './drag.js';
import { findForm, findList, keyList } from './find.js';
import { t, lang, LANGS, NAME, setLang, today, hm, nice, ago, wd } from './i18n.js';
import { tasksOn, isDone, weekStart, progress, newTask, toggle, newId, apply, str, newSpend, addInvoices, spent, blocks, withBlock, moveBlock, uses, doses, thirsty, runFixed, startFix, TOOLS, KINDS, nextDate, datesOn, upcoming } from './rules.js';
import { V, I, ui, esc, page, navHtml, taskForm, projForm, restoreForm, askForm, menuForm, mine, shown, NAV, PICK, alerts, bkGuide, talks, extra, photoView, upNow } from './views.js';
import { spendForm, walletForm, carrierCard, invoiceForm, bookForm, book, inBook, clock, nextArt, running, openTasks } from './pages.js';
import * as focus from './focus.js';
import { holidayName } from './holidays.js';
import { FORM, arrange, syncGuide, toolPicks, water, placeForm, zoneForm, cityForm } from './tools.js';
import { CITIES, device, picked, zone, cityName, shifts, travelled, offset, regionOf } from './zone.js';
import * as ai from './ai.js';
import * as recap from './recap.js';
import * as news from './news.js';
import { context, left } from './now.js';
import * as voice from './voice.js';
import * as sync from './sync.js';
import * as auto from './autosave.js';
import { ics } from './calendar.js';

const $ = s => document.querySelector(s), main = $('#main'), cmd = $('#cmd'), dlg = $('#dlg'), cbar = $('#bar');
const ws = () => LS.get('ws', 1), hint = s => $('#hint').textContent = s;
const why = e => { const k = 'err_' + e?.message, s = t(k); return s === k ? t('err_other', { e: str(e?.message || e, 160) }) : s; };

/* ---------- 重畫 ---------- */
let dirty = false, comp = false, ptr = false, tt;
/** 重畫會換掉整頁,用鍵盤操作的人要回到原本按的那一顆。 */
const sig = e => [e.dataset.a, e.classList.contains('tgl') ? '' : e.dataset.m, e.dataset.d, e.dataset.i, e.dataset.n, e.closest('[data-id]')?.dataset.id, e.getAttribute('href')].join('|');
function refocus(box, s) { if (s) [...box.querySelectorAll('[data-a],a[href]')].find(x => sig(x) === s && x.offsetParent)?.focus({ preventScroll: true }); }
/** move:清單裡的東西從舊位置滑到新位置。 */
function render(force, move) {
  const f = document.activeElement, inside = main.contains(f) && /INPUT|TEXTAREA|SELECT/.test(f.tagName);
  if (comp || (inside && !force)) { dirty = true; return; } // 正在打字就先不重畫
  dirty = false; flush(); const keep = inside && f.id ? [f.id, f.value, f.selectionStart] : null, y = main.scrollTop, was = move ? motion.snap(main) : null;
  const nv = $('#nav'), at = motion.navAt(nv), box = [nv, main].find(x => x !== f && x.contains(f) && !keep), old = box && f.matches('[data-a],a[href]') ? sig(f) : ''; nv.innerHTML = navHtml(); motion.navGo(nv, at); main.classList.remove('in'); main.innerHTML = V[page()](); main.scrollTop = y; motion.play(main, was); beat(); setTimeout(freshNews); refocus(box, old); document.title = page() === 'today' ? NAME : `${t(page())} · ${NAME}`;
  if (keep) { const n = document.getElementById(keep[0]); if (n) { n.focus({ preventScroll: true }); if (n.dataset.q != null) n.value = keep[1]; try { n.setSelectionRange(keep[2], keep[2]); } catch {} } }
}
function toast(text, act, ms) { const e = $('#toast'); e.innerHTML = `<span>${esc(text)}</span>${act ? `<button data-a="${act}">${t(act)}</button>` : ''}`; e.classList.remove('bye'); e.hidden = false; clearTimeout(tt); if (act !== 'reload') tt = setTimeout(() => { e.classList.add('bye'); tt = setTimeout(() => e.hidden = true, motion.calm() ? 0 : 200); }, ms || Math.max(act ? 8000 : 5000, text.length * 130)); }
/** 執行一步修改:記下來可以復原,然後重畫。 */
function act(label, fn) { const n = group(fn); if (n && label) toast(label, 'undo'); render(true, true); return n; }
const drop = () => { if ($('#toast [data-a=reopen]')) $('#toast').hidden = true; };
const show = html => { touched = false; kept = null; drop(); dlg.classList.remove('pv'); dlg.innerHTML = html; if (!dlg.open) dlg.showModal(); };
/* 視窗裡填到一半就關掉:先把整張表單留著,可以按「繼續編輯」拿回來。 */
let touched = false, kept = null; const leave = () => { if (touched && !ui.first) kept = [...dlg.childNodes]; };
const reopen = () => { if (!kept) return; const L = kept; kept = null; drop(); dlg.classList.remove('pv'); dlg.replaceChildren(...L); if (!dlg.open) dlg.showModal(); dlg.querySelector('form[data-form] input,form[data-form] textarea')?.dispatchEvent(new Event('input', { bubbles: true })); };
dlg.addEventListener('input', e => { if (e.target.closest('form[data-form]')) touched = true; }); dlg.addEventListener('cancel', leave); dlg.addEventListener('close', () => { if (kept && touched) toast(t('notSaved'), 'reopen'); touched = false; });
const go = (h, d) => { linked = true; if (d) ui.d = d; if (page() === h) render(true); else location.hash = h; };
/* 翻頁:今天翻一天,記帳翻一個月,月曆看現在是週、月還是年。 */
const unit = () => page() === 'calendar' ? ui.mode : page() === 'money' ? 'month' : 'day';
function near(d, n, u = unit()) { if (u === 'day') return addDays(d, n); if (u === 'week') return addDays(d, 7 * n); const x = day(d); u === 'month' ? x.setMonth(x.getMonth() + n, 1) : x.setFullYear(x.getFullYear() + n, 0, 1); return iso(x); }
const peek = d => { const keep = ui.d; ui.d = d; const h = V[page()](); ui.d = keep; return h; };
const opens = d => { flush(); return motion.turn(main, d > ui.d ? 1 : -1, V[page()](), peek(d), main.scrollTop); };
function leaf(d) { if (d === ui.d) return render(true); const p = motion.calm() ? null : opens(d); ui.d = d; render(true); main.scrollTop = 0; p?.play(); }
const busy = async (key, fn) => { if (ui.busy[key]) return; ui.busy[key] = 1; render(true); try { await fn(); } catch (e) { toast(why(e)); } ui.busy[key] = 0; render(true); };
const copy = s => (navigator.clipboard?.writeText(s) || Promise.reject()).then(() => toast(t('copied')), () => toast(t('noCopy')));
function download(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); }

/* ---------- 一句話輸入 ---------- */
/** 送出前先讓人看到會加成什麼、排在哪一天。停下來才顯示,讀螢幕的軟體才不會一直唸。 */
let lt; const look = () => { clearTimeout(lt); lt = setTimeout(() => { if (!voice.active() && !ui.busy.cmd) hint(foresee(cmd.value)); }, 250); };
function foresee(text) {
  text = text.trim(); if (!text) return ''; const one = q => q.amt ? `${q.t || t('newSpend')} ${cash(q.amt)}` : `${q.t} ${q.rep ? t(q.rep) : nice(q.d)}${q.s ? ' ' + q.s + (q.e ? '–' + q.e : '') : ''}`;
  const bits = parts(text), M = bits.map(p => money(p, today())); let L = null;
  if (M.some(Boolean)) { const T = bits.map((p, i) => M[i] || quick(p, today(), ws())); if (T.every(Boolean)) L = T; }
  L ||= many(text, today(), ws()) || [{ t: text, d: today() }]; return t('willAdd') + L.slice(0, 4).map(one).join(t('sepList')) + (L.length > 4 ? ' +' + (L.length - 4) : '');
}
const clean = () => { clearTimeout(lt); cmd.value = ''; LS.set('draft', ''); cbar.classList.remove('open'); hint(''); };
async function run(text) {
  text = text.trim(); if (!text || ui.busy.cmd) return;
  const bits = parts(text), M = bits.map(p => money(p, today())); // 有寫金額的記帳,其他的照常排進計劃
  if (M.some(Boolean)) { const T = bits.map((p, i) => M[i] ? null : quick(p, today(), ws())); if (T.every((q, i) => q || M[i])) { act(M.length > 1 ? t('addedN', { n: M.length }) : t('spentAdded', { t: M[0].t, n: cash(M[0].amt) }), () => { M.forEach(x => x && newSpend(x)); T.forEach(x => x && newTask(x)); }); return clean(); } }
  const L = many(text, today(), ws());
  if (L) { const q = L[0]; act(L.length > 1 ? t('addedN', { n: L.length }) : t('added', { t: q.t, when: (q.rep ? t(q.rep) : nice(q.d)) + (q.s ? ' ' + q.s : '') }), () => L.forEach(newTask)); return clean(); }
  act(t('addedRaw'), () => newTask({ t: text, d: today() })); clean();
}

/* ---------- AI ---------- */
/** 選繁體卻寫成簡體時,請模型改一次。 */
const write = async (ms, max, quick) => { const s = await ai.ask(ms, max, quick); if (lang !== 'zh-TW' || !ai.simplified(s)) return s; const r = await ai.ask([{ role: 'user', content: t('aiTrad') + '\n\n' + s }], max, quick); return r || s; };
const say = (sys, text, max) => write([{ role: 'system', content: sys + '\n' + t('aiStyle') }, { role: 'user', content: text }], max);
const review = key => busy(key, async () => { const f = recap.facts(key); if (!f.shown.length && !f.more.length) throw Error('nodata'); const { k, v } = recap.span(key), sum = await write(recap.prompt(key), 700); if (!sum) throw Error('format'); group(() => upsert(key, { k, d: v, sum, by: ai.label() })); });
const split = id => busy(id, async () => { const p = get(id), L = ai.lines(await say(t('askSplit'), [p.t, p.note, p.due && t('due') + t('colon') + p.due + ' ' + left(p.due), (p.steps || []).length && t('haveSteps') + t('colon') + p.steps.map(x => x.t).join(t('sepList'))].filter(Boolean).join('\n'), 300)).filter(x => !(p.steps || []).some(y => y.t === x)).slice(0, 6); if (!L.length) throw Error('format'); act(t('saved'), () => apply([{ op: 'steps', id, add: L.map(x => x.slice(0, 120)) }])); });
const plan = id => busy(id, async () => { const g = get(id), s = await say(t('askPlan', { y: g.y }), [g.t, `${Math.round(+g.pct || 0)}%`, today(), ...all('proj').filter(p => p.g === id).map(p => `${p.t} ${progress(p)}%`)].join('\n'), 500); group(() => patch(id, { plan: s })); });
async function chat(text, redo) {
  if (ui.busy.chat) return; let id = ui.chat, c = get(id), ms = [...(c.ms || [])]; if (redo) while (ms.length && ms.at(-1).r === 'a') ms.pop(); else ms.push({ r: 'u', c: text }); if (!ms.length) return;
  if (!c.k) id = ui.chat = put(newId('c'), { k: 'chat', t: str(text, 24), ms, at: Date.now() }); else patch(id, { ms, at: Date.now(), ...(c.t ? {} : { t: str(text, 24) }) });
  ui.busy.chat = 1; render(true); main.scrollTop = 1e9;
  try {
    let L = ms.slice(-8); while (L.length && L[0].r !== 'u') L = L.slice(1);
    const c = await write([{ role: 'system', content: `${t('aiRole')}\n${t('aiStyle')}\n\n${context(ms.findLast(m => m.r === 'u')?.c)}` }, ...L.map(m => ({ role: m.r === 'u' ? 'user' : 'assistant', content: str(m.c, 1200) }))], 600); if (!c) throw Error('format');
    if (S.has(id)) patch(id, { ms: [...ms, { r: 'a', c }].slice(-80), at: Date.now() });
  } catch (e) { toast(why(e)); }
  ui.busy.chat = 0; render(true); if (page() === 'assistant') main.scrollTop = 1e9;
}
/** 打開時補上一週、上個月、去年的總結。要自己在設定打開。 */
async function aiGet(id) { ui.busy.aiGet = id; ui.step = 0; render(true); try { await ai.install(id, n => { ui.step = n; const b = $('#aip'); if (b) { b.value = n; b.nextElementSibling.textContent = Math.round(n * 100) + '%'; } }); toast(t('aiGot')); } catch (e) { if (e.message !== 'stopped') toast(why(e)); } ui.busy.aiGet = 0; await aiState(); render(true); }
/* 每日頭條:小工具開著、停在今天頁、資料舊了才連線。讀不到就隔五分鐘再試。 */
let newsTry = 0;
async function freshNews(force) {
  if (ui.busy.news || page() !== 'today' || !blocks().includes('news') || (!force && (document.hidden || !navigator.onLine || !news.stale(lang) || Date.now() - newsTry < 3e5))) return;
  newsTry = Date.now(); ui.busy.news = 1; render(); try { await news.load(lang); ui.newsErr = 0; } catch { ui.newsErr = 1; } ui.busy.news = 0; render();
}
const newsAi = k => busy('newsAi', async () => {
  const all3 = Object.values(news.cache().L).flat().map(x => x.u), M = Object.fromEntries(Object.entries(news.said(lang)).filter(([u]) => all3.includes(u)));
  for (const x of news.cache().L[k] || []) if (!M[x.u]) { const s = (await write(news.ask(x, t('nwAsk')), 200, true)).replace(/\s+/g, ' ').trim(); if (s) M[x.u] = str(s, 300); upsert('news', { k: 'news', d: today(), lang, M: { ...M } }); render(); }
});
async function autoRecap() { if (!LS.get('aiAuto', 0) || !ai.ready() || document.hidden) return; const d = today(); if (LS.get('aiTold', '') === d) return; LS.set('aiTold', d); for (const key of recap.missing(d, weekStart(d))) await review(key); }
async function aiState() { ui.gpu = await ai.support(); ui.slow = ui.gpu === 'ok' && await ai.card(); if (ui.gpu === 'ok' && page() === 'prefs') try { ui.have = await ai.installed(); } catch { ui.have = []; } if (page() === 'prefs') render(true); }

/* ---------- 語音 ---------- */
function setVoice(on) { LS.set('voice', on); if (!on && voice.active()) voice.stop(); $('#mic').hidden = !talks(); }
const micUi = on => { document.querySelectorAll('.mic,#mic').forEach(b => b.classList.toggle('on', on)); if (on) hint(t('listening')); };
const keyboard = k => { micUi(false); cbar.classList.add('open'); cmd.focus(); hint(t(k)); };
function mic() {
  if (voice.active()) return voice.stop(); cbar.classList.add('open'); if (!voice.can()) return keyboard('kbdHint');
  cmd.value = ''; voice.start({ lang: LANGS[lang]._speech, onText: s => cmd.value = s, onEnd: () => { micUi(false); hint(''); run(cmd.value); }, onFail: k => keyboard(k === 'silent' ? 'micSilent' : 'micBlocked') }); if (voice.active()) micUi(true);
}

/* ---------- 同步 ---------- */
let later, lastErr = '';
const state = () => { const at = LS.get('syncAt', 0); ui.state = !sync.cfg() ? t('st_local') : lastErr || (at ? t('st_ok', { ago: ago(at) }) : t('st_busy')); const e = $('#sync'); if (e) e.textContent = ui.state; };
/** 要使用者處理的同步問題會顯示在今天頁。 */
const bad = k => { if ((ui.syncErr || '') === (k || '')) return; ui.syncErr = k; if (page() === 'today') render(); };
async function pull(loud) { if (!sync.cfg()) return state(); clearTimeout(later); try { await sync.sync(); lastErr = ''; bad(''); if (loud) toast(t('st_ok', { ago: t('justNow') })); } catch (e) { bad(['token', 'gone', 'pass'].includes(e.message) ? e.message : ui.syncErr); lastErr = e.message === 'offline' ? t('st_offline') : why(e); if (loud) toast(lastErr); } state(); }
store.onChange(w => { if (w === 'full') { hints.mark(); return toast(t('err_full')); } if (w === 'edit') { clearTimeout(later); later = setTimeout(pull, sync.cfg()?.kind === 'hub' ? 1200 : 5000); } else render(); });

/* ---------- 電腦狀態 ---------- */
async function collect() {
  if (!ui.hello || ui.busy.pc) return; ui.busy.pc = 1; if (page() === 'computer') render();
  try {
    const p = await sync.local('status'), old = ui.pc; for (const s of old?.sessions || []) { const n = p.sessions.find(x => x.t === s.t && x.p === s.p); if (n && old.at - s.at < 3e5 && p.at - n.at >= 3e5) notify(`${s.t || t('untitled')} · ${t('finished')}`); }
    ui.pc = p; if (ui.hello.mine && sync.cfg() && Date.now() - (get('pc').at || 0) > 6e5) put('pc', p); // 給手機看的那一份,十分鐘更新一次就好
  } catch (e) { if (page() === 'computer') toast(why(e)); }
  ui.busy.pc = 0; if (page() === 'computer') render();
}
async function hello() {
  try { const h = await sync.local('hello'); if (h.app !== 'plainday') return; ui.hello = h; } catch { return; }
  if (ui.hello.mine && ui.hello.lan && !sync.cfg() && !LS.get('syncOff', 0)) { LS.set('sync', { kind: 'hub' }); await pull(); }
  if (page() === 'prefs') render(); collect(); fetchInvoices(); setInterval(() => { if (!document.hidden) { collect(); fetchInvoices(); } }, 18e4);
}

/* ---------- 提醒 ---------- */
const told = new Set(); let last = today();
async function notify(s) { toast(s); if (!alerts() || !('Notification' in window) || Notification.permission !== 'granted') return; const reg = await navigator.serviceWorker?.getRegistration().catch(() => null); try { reg ? reg.showNotification(NAME, { body: s, icon: 'icons/192.png' }) : new Notification(NAME, { body: s }); } catch {} }
// 分頁在背景時瀏覽器可能一分鐘才叫一次,所以上一分鐘的也算
setInterval(() => { const n = hm(), d = today(), late = hm(new Date(Date.now() - 6e4)); for (const x of tasksOn(d)) if ((x.s === n || x.s === late) && !isDone(x, d) && !told.has(x.id + d)) { told.add(x.id + d); if (alerts()) notify(`${x.s} ${x.t}`); } nudge(n, late, d); if (last !== d) { if (ui.d === last) ui.d = d; last = d; fixed(); render(); } state(); if (page() === 'today' && !$('#up')?.contains(document.activeElement)) { const u = $('#up'), h = upNow(); if (u && u.dataset.h !== h) { u.innerHTML = h; u.dataset.h = h; } } }, 2e4);

/** 小工具的提醒:吃藥照時間,喝水照間隔。 */
function nudge(n, late, d) {
  if (!alerts()) return;
  if (n >= '09:00' && LS.get('dayTold', '') !== d) { LS.set('dayTold', d); for (const x of datesOn(d)) notify(`${t('today')} · ${x.t}`); for (const x of datesOn(addDays(d, 1))) notify(`${t('tomorrow')} · ${x.t}`); }
  if (uses('med')) for (const x of doses(d)) if (!x.on && (x.s === n || x.s === late) && !told.has(x.id + d + x.s)) { told.add(x.id + d + x.s); notify(`${x.s} ${x.t}`); }
  if (uses('water')) { const w = water(); if (thirsty(+get('day-' + d).wat || 0, w.goal, w.every, LS.get('watAt', 0))) { LS.set('watAt', Date.now()); notify(t('watTime')); } }
}
const fixed = () => { let n = 0; group(() => n = runFixed(today())); if (n) { toast(t('fixMade', { n }), 'undo'); render(); } };

/* ---------- 照片(只留在這台) ---------- */
const photos = async () => { for (const id of await store.blob.keys()) if (!ui.imgs.some(x => x.id === id)) { const b = await store.blob.get(id); if (b) ui.imgs.push({ id, url: URL.createObjectURL(b) }); } if (page() === 'goals') render(); };
async function addPhotos(files) { for (const f of files) { const b = await createImageBitmap(f), k = Math.min(1, 1400 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = b.width * k; c.height = b.height * k; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); await store.blob.put(newId('i'), await new Promise(r => c.toBlob(r, 'image/jpeg', .85))); } await photos(); render(true); }

/* ---------- 按鈕 ---------- */
/** 開關或移動今天頁的區塊。固定支出重新打開時,不補關掉那段時間的帳。 */
function setBlocks(L, id, dir) {
  const had = uses('fix'), y = dlg.scrollTop; group(() => { upsert('menu', { k: 'menu', B: L }); if (!had && uses('fix')) all('fix').forEach(x => patch(x.id, { m: startFix(x.day, today()) })); });
  render(true, true); show(arrange()); dlg.scrollTop = y; if (id) (dlg.querySelector(`[data-a="${dir || 'block'}"][data-m="${id}"]:not(:disabled)`) || dlg.querySelector(`[data-a="block"][data-m="${id}"]`))?.focus({ preventScroll: true });
}
const A = {
  skip: () => main.focus(), find: () => { show(findForm()); $('#fq').focus(); }, keyList: () => show(keyList()), keys: e => { LS.set('keys', +e.m); render(true); }, size: e => { LS.set('size', +e.m); applyLook(); render(true, true); }, edge: e => { LS.set('edge', +e.m); applyLook(); render(true, true); }, jump: e => { dlg.close(); go(e.h); },
  found: e => { dlg.close(); const f = { task: () => A.edit(e), proj: () => A.proj(e), cd: () => A.cdf(e), exp: () => A.sedit(e), habit: () => go('today', today()), day: () => go('today', e.d), goal: () => go('goals'), note: () => { if (page() !== 'notes') { quietNav = linked = true; location.hash = 'notes'; } ui.note = e.b; ui.q = get(e.id).t.slice(0, 60); render(true); main.scrollTop = 0; } }[e.k]; f?.(); },
  undo: () => { toast(t(back() ? 'undone' : 'noUndo')); render(true); }, mic, voice: e => { setVoice(+e.m); render(true, true); }, write: () => { if (cbar.classList.toggle('open')) cmd.focus(); }, reload: () => { ui.sw?.waiting ? ui.sw.waiting.postMessage('go') : location.reload(); },
  day: e => leaf(+e.n ? near(ui.d, +e.n, 'day') : today()), home: () => { if (page() === 'today') leaf(today()); else ui.d = today(); }, go: (e, b) => page() === 'calendar' ? motion.zoom(main, b.closest('.wk>div') || b, () => { ui.d = e.d; location.hash = 'today'; quietNav = true; render(true); main.scrollTop = 0; }) : go('today', e.d), month: (e, b) => { const f = () => { ui.mode = 'month'; go('calendar', e.d); }; page() === 'calendar' ? motion.zoom(main, b.parentElement, f) : f(); }, mode: e => { ui.mode = e.m; render(true, true); motion.enter(main); }, try: e => run(t(e.k)),
  jmon: e => { const n = +e.n, d = new Date(+(ui.jm || today()).slice(0, 4), +(ui.jm || today()).slice(5, 7) - 1 + n, 1); ui.jm = n && iso(d) <= today() ? iso(d).slice(0, 7) : null; render(true); }, lateAll: () => { ui.lateAll = !ui.lateAll; render(true); },
  step: e => leaf(near(ui.d, +e.n)), sink: e => { LS.set('sink', +e.m); render(true, true); }, doneAll: e => { (ui.dn ||= {})[e.id] = !ui.dn[e.id]; render(true); }, upfocus: e => { ui.ft = get(e.id).t; go('focus'); },
  tick: e => { const done = !isDone(get(e.id), e.d); act(null, () => toggle(e.id, e.d)); if (done) { navigator.vibrate?.(8); const L = tasksOn(today()); if (L.length > 1 && L.every(x => isDone(x, today()))) toast(t('allDone')); } },
  mood: e => act(null, () => upsert('day-' + e.d, { k: 'day', d: e.d, mood: get('day-' + e.d).mood === +e.n ? 0 : +e.n })),
  newsTab: e => { ui.news = e.m; render(true, true); }, newsGo: () => freshNews(1), newsf: () => show(FORM.newsf()), newsAi: e => newsAi(e.m), newsTodo: e => { const x = news.cache().L[e.m]?.[e.i]; if (x) act(t('planned'), () => newTask({ t: str(news.said(lang)[x.u] || x.t, 200), d: today(), note: x.u })); },
  cdf: e => show(FORM.cdf(e.id, page() === 'today' ? ui.d : today())), fest: e => act(null, () => upsert('tools', { k: 'tools', fest: +e.m })), medf: e => show(FORM.medf(e.id)), tplf: e => show(FORM.tplf(e.id)), fixf: e => show(FORM.fixf(e.id)), watf: () => show(FORM.watf()),
  wat: e => { LS.set('watAt', Date.now()); act(null, () => upsert('day-' + e.d, { k: 'day', d: e.d, wat: Math.max(0, Math.min(40, (+get('day-' + e.d).wat || 0) + +e.n)) })); },
  dose: e => act(null, () => patch(e.id, { tk: { [e.d + ' ' + e.s]: (get(e.id).tk || {})[e.d + ' ' + e.s] ? 0 : 1 } })),
  buy: e => act(null, () => patch(e.id, { ok: get(e.id).ok ? 0 : 1 })), buyClear: () => act(t('deleted'), () => all('buy').filter(x => x.ok).forEach(x => del(x.id))),
  tplGo: e => { const L = get(e.id).L || []; act(t('addedN', { n: L.length }), () => L.forEach(x => { const q = quick(x, today(), ws()); newTask({ t: q?.s && q.d === today() && !q.rep ? q.t : x, d: e.d, s: q?.s && q.d === today() && !q.rep ? q.s : null, e: q?.s && q.d === today() && !q.rep ? q.e : null }); })); },
  arrange: () => show(arrange()), block: e => setBlocks(withBlock(blocks(), e.m, !blocks().includes(e.m)), e.m), up: e => setBlocks(moveBlock(blocks(), e.m, -1), e.m, 'up'), down: e => setBlocks(moveBlock(blocks(), e.m, 1), e.m, 'down'), blockReset: () => setBlocks(null),
  sedit: e => show(spendForm(e.id)), snew: () => show(spendForm()), menu: () => show(menuForm(mine())), wallet: e => show(walletForm(e.focus)), carrier: () => show(okCode(get('wallet').code) ? carrierCard() : walletForm(1)), invform: () => show(invoiceForm()), dl: e => { LS.set('dl', +e.m); show(invoiceForm()); if (+e.m) { LS.set('dlSeen', []); fetchInvoices(true); } },
  flen: e => { LS.set('focusLen', +e.m); render(true, true); }, fmode: e => { LS.set('focusUp', +e.m); render(true, true); }, ftint: e => { LS.set('focusTint', e.m); render(true, true); }, fpick: e => { ui.ft = ui.ft === get(e.id).t ? '' : get(e.id).t; render(true, true); },
  fpause: () => { LS.set('focus', focus.pause(running())); render(true); }, fresume: () => { LS.set('focus', focus.resume(running())); render(true); }, fstop: () => endFocus(running()),
  obook: (e, b) => motion.cover(main, b.querySelector('.cov'), () => { ui.note = e.m; ui.q = ''; render(true); main.scrollTop = 0; motion.enter(main); }), shelf: () => { ui.note = null; ui.q = ''; render(true); motion.enter(main); }, nbook: () => show(bookForm()), ebook: e => show(bookForm(e.id)), kbook: e => show(askForm(t('delBook'), t('delBookAsk', { t: esc(get(e.id).t), n: inBook(e.id).length }), 'kbookYes', t('remove'))), kbookYes: () => { const id = ui.note; dlg.close(); ui.note = null; act(t('deleted'), () => { inBook(id).forEach(x => patch(x.id, { k: 'memo', b: null })); del(id); }); },
  later: e => act(t('moved'), () => patch(e.id, { d: addDays(e.d, 1) })), edit: e => show(taskForm(e.id)), new: e => { show(taskForm(null, e.d, e.s)); $('#e-t').focus(); }, close: () => { leave(); dlg.close(); }, reopen, photo: e => { show(photoView()); dlg.classList.add('pv'); hints.photos(dlg, ui.imgs, e.id, { name: (n, all) => t('photoN', { n, all }), icon: I, label: { play: t('playPic'), pause: t('pause') } }); }, proj: e => show(projForm(e.id)),
  kill: e => { if (dlg.open) dlg.close(); act(t('deleted'), () => del(e.id)); }, pull: () => act(t('pulled'), () => all('task').filter(x => x.d && !x.rep && !x.done && x.d < today()).forEach(x => patch(x.id, { d: today() }))),
  hab: e => act(null, () => patch(e.id, { days: { [e.d]: (get(e.id).days || {})[e.d] ? 0 : 1 } })), stick: e => act(null, () => patch(e.id, { steps: get(e.id).steps.map((s, i) => i === +e.i ? { ...s, done: !s.done } : s) })), sdel: e => act(t('deleted'), () => patch(e.id, { steps: get(e.id).steps.filter((_, i) => i !== +e.i) })), s2t: e => act(t('planned'), () => newTask({ t: get(e.id).steps[e.i].t, d: today(), p: e.id })),
  split: e => split(e.id), plan: e => plan(e.id), ai: e => review(e.key), pin: e => act(null, () => { const on = !get(e.id).pin; all('goal').forEach(g => g.pin && patch(g.id, { pin: false })); if (on) patch(e.id, { pin: true }); }), photoDel: async e => { await store.blob.del(e.id); const x = ui.imgs.find(v => v.id === e.id); if (x) URL.revokeObjectURL(x.url); ui.imgs = ui.imgs.filter(v => v !== x); render(true); },
  copy: e => copy(get(e.id).t), talk: e => { const s = get(e.id).t; A.nchat(); go('assistant'); chat(s); }, nchat: () => { ui.chat = put(newId('c'), { k: 'chat', t: '', ms: [], at: Date.now() }); render(true); $('#ci')?.focus(); }, ochat: e => { ui.chat = e.id; render(true); }, mcopy: e => copy(get(ui.chat).ms[e.i].c), msave: e => act(t('saved'), () => put(newId('n'), { k: e.m, t: get(ui.chat).ms[e.i].c, at: Date.now(), src: t('assistant') })), redo: () => chat('', true),
  collect, look: e => { LS.set('look', e.m); applyLook(); render(true, true); }, pics: e => { LS.set('pics', +e.m); render(true, true); }, motion: e => { LS.set('motion', +e.m); document.documentElement.classList.toggle('calm', !+e.m); render(true, true); }, lang: e => { LS.set('lang', e.m); setLang(e.m); words(); state(); render(true); }, ws: e => { LS.set('ws', +e.m); render(true, true); },
  syncNow: () => pull(true), syncGuide: () => show(syncGuide()), syncOff: async () => { await sync.disconnect(); LS.set('syncOff', 1); lastErr = ui.syncErr = ''; state(); render(true); }, place: () => show(placeForm()), placeSet: e => { dlg.close(); act(t('saved'), () => upsert('tools', { k: 'tools', reg: e.id })); }, placeOwn: () => { dlg.close(); upsert('tools', { k: 'tools', reg: '' }); toPlace(); }, citySet: e => { dlg.close(); setZone(e.id, 1); }, zoneShift: () => { const { z, L } = ui.zone; dlg.close(); putZone(z, L); }, zoneKeep: () => { dlg.close(); putZone(ui.zone.z, []); }, zoneNo: () => { dlg.close(); render(true); }, aiGet: e => { if (!ui.busy.aiGet) aiGet(e.id); }, aiStop: () => ai.stop(), aiPick: e => { ai.use({ kind: 'web', id: e.id }); render(true); }, aiDrop: async e => { if (!confirm(t('aiDropAsk'))) return; await ai.remove(e.id).catch(x => toast(why(x))); await aiState(); }, aiAuto: e => { LS.set('aiAuto', +e.m); render(true); autoRecap(); }, ollOff: () => { ai.use(null); render(true); }, ollList: () => { const base = $('#o-b').value.trim(); ui.oll = { base }; return busy('ollList', async () => { ui.oll.L = await ai.models(base); if (!ui.oll.L.length) throw Error('model'); }); },
  alert: async e => { const on = +e.m; LS.set('alert', on); render(true, true); if (!on) return; if (!('Notification' in window)) return toast(t('alertNone')); const p = Notification.permission === 'default' ? await Notification.requestPermission() : Notification.permission; if (p !== 'granted') { LS.set('alert', 0); render(true, true); if (p === 'denied') toast(t('alertBlocked')); } }, ics: () => download(NAME + '.ics', ics([...all('task').filter(x => !x.done), ...all('cd').map(x => ({ id: x.id, t: x.t, d: x.y === 2 ? nextDate(x, today()) : x.d, rep: x.y === 1 ? 'yearly' : null, place: x.loc, about: x.note }))], new Date(), picked()), 'text/calendar'), icsOne: e => download(NAME + '.ics', ics([{ id: e.id, ...get(e.id) }], new Date(), picked()), 'text/calendar'), install: async () => { const p = ui.install; ui.install = null; await p.prompt(); render(true); },
  bkPick: async () => { try { const n = await auto.pick(); if (n === null) return; dlg.close(); toast(n ? t('restored', { n }) : t('bkOn')); render(true); } catch (e) { toast(t(e.message === 'bad' ? 'bkBad' : 'bkErr')); } }, bkAllow: async () => { if (await auto.allow()) { dlg.close(); render(true); } else toast(t('bkAsk')); }, bkStop: () => auto.stop(),
  // iPhone 用分享選單存到「檔案」;其他裝置直接下載
  backup: async () => { const name = `${NAME}-${today()}.json`, text = store.backup(), f = new File([text], name, { type: 'application/json' }); let shared = false; if (auto.device() === 'ios' && navigator.canShare?.({ files: [f] })) try { await navigator.share({ files: [f] }); shared = true; } catch (e) { if (e.name === 'AbortError') return; } if (!shared) download(name, text, 'application/json'); LS.set('bkMan', Date.now()); dlg.close(); toast(t('bkMade')); render(true); },
  bkGuide: () => show(bkGuide()), bkLater: () => { LS.set('bkLater', Date.now()); render(true); }, restore: () => show(restoreForm()), wipe: () => show(askForm(t('wipe'), t('wipeAsk'), 'wipeYes', t('wipe'))), wipeYes: async () => { dlg.close(); await auto.stop(); await sync.disconnect(); LS.set('syncOff', 1); await store.wipe(); ui.imgs = []; state(); toast(t('wiped')); render(true); },
};
document.addEventListener('click', ev => { const b = ev.target.closest('[data-a]'); if (!b || b.disabled) return; const own = b.closest('[data-id]'); A[b.dataset.a]?.({ ...own?.dataset, ...b.dataset }, b); if (b.classList.contains('tgl') && !motion.calm()) document.querySelector(`.tgl[data-a="${b.dataset.a}"][aria-checked="${b.dataset.m === '1'}"] i`)?.animate([{ translate: b.dataset.m === '1' ? '-20px' : '20px' }, { translate: '0' }], { duration: 260, easing: 'cubic-bezier(.32,.72,0,1)', pseudoElement: '::before' }); });
dlg.addEventListener('input', e => { if (e.target.id === 'fq' && !e.isComposing) $('#fr').innerHTML = findList(e.target.value); }); dlg.addEventListener('compositionend', e => { if (e.target.id === 'fq') $('#fr').innerHTML = findList(e.target.value); });
dlg.addEventListener('keydown', e => { if (!$('#fq') || e.isComposing || e.keyCode === 229) return; const L = [$('#fq'), ...dlg.querySelectorAll('.fd')], i = L.indexOf(e.target); if (e.key === 'Enter' && i === 0) { e.preventDefault(); L[1]?.click(); } const n = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (n && i >= 0) { e.preventDefault(); L[Math.max(0, Math.min(L.length - 1, i + n))].focus(); } });
for (const x of ['pointerenter', 'focusin']) $('#toast').addEventListener(x, () => { if (!$('#toast [data-a=reload]')) clearTimeout(tt); }); for (const x of ['pointerleave', 'focusout']) $('#toast').addEventListener(x, () => { if (!$('#toast [data-a=reload]') && !$('#toast').hidden) { clearTimeout(tt); tt = setTimeout(() => $('#toast').hidden = true, 3000); } });
const F = {
  // 在某一天的頁面加事情:沒寫日期就排在那一天
  task: v => { const q = quick(v, today(), ws()), said = q && (q.d !== today() || q.rep || /今[天日早晚]|today|tonight/i.test(v)); act(null, () => newTask(said ? q : { ...(q || { t: v }), d: ui.d })); if (said && q.d !== ui.d && !q.rep) toast(t('movedTo', { when: nice(q.d) }), 'undo'); },
  buy: v => act(null, () => v.split(/[,，、;；\n]/).map(x => x.trim()).filter(Boolean).slice(0, 30).forEach((x, i) => put(newId('u') + i, { k: 'buy', t: x.slice(0, 200), ok: 0, at: Date.now() + i }))),
  habit: v => act(null, () => put(newId('h'), { k: 'habit', t: v, days: {} })), proj: v => act(null, () => put(newId('p'), { k: 'proj', t: v, due: null, note: '', steps: [], off: 0, at: Date.now() })), step: (v, f) => act(null, () => patch(f.dataset.id, { steps: [...(get(f.dataset.id).steps || []), { t: v, done: false }] })), goal: v => { ui.gy = +$('#gy').value; act(null, () => put(newId('g'), { k: 'goal', t: v, y: ui.gy, pct: 0 })); }, note: v => act(null, () => put(newId('n'), { ...(book(ui.note).k ? { k: 'note', b: ui.note } : { k: ui.note }), t: v, at: Date.now() })),
  spend: v => { const L = spend(v, today(), true); if (!L) return toast(t('noAmount')); if (L.some(x => x.d.slice(0, 7) !== ui.d.slice(0, 7))) ui.d = L[0].d; act(null, () => L.forEach(newSpend)); }, chat: v => chat(v),
};
const val = s => $(s)?.value || null;
const keepTool = (f, k, q) => { const id = f.dataset.id; dlg.close(); act(id ? t('saved') : null, () => id ? patch(id, q) : put(newId(k), { k, ...q, at: Date.now() })); };
const forms = {
  focus: () => {
    const x = $('#ft').value.trim(), up = LS.get('focusUp', 0), len = up ? 0 : Math.max(1, Math.min(600, Math.round(+$('#fmin').value) || 25)), now = Date.now(); if (len) LS.set('focusLen', len);
    if (x && $('#fadd').checked && !openTasks().some(v => v.t === x)) act(null, () => newTask({ t: x, d: today() })); LS.set('focus', { at: now, on: now, gone: 0, len, t: x, tint: LS.get('focusTint', 'plain'), art: nextArt() }); ui.ft = ''; ui.fadd = false; document.activeElement?.blur(); render(true); main.scrollTop = 0; motion.enter(main);
  },
  cdf: f => { const x = val('#k-t')?.trim(), d = val('#k-d'); if (x && d) keepTool(f, 'cd', { t: x, d, y: +val('#k-y') || 0, kind: KINDS.includes(val('#k-k')) ? val('#k-k') : 'other', loc: $('#k-p').value.trim(), note: $('#k-o').value.trim() }); },
  medf: f => { const x = val('#k-t')?.trim(), s = [...new Set([...f.querySelectorAll('[name=k-s]')].map(e => e.value).filter(Boolean))].sort(); if (!x) return; if (!s.length) return toast(t('err_fill')); keepTool(f, 'med', { t: x, s }); },
  tplf: f => { const x = val('#k-t')?.trim(), L = $('#k-l').value.split('\n').map(v => v.trim().slice(0, 200)).filter(Boolean).slice(0, 40); if (!x) return; if (!L.length) return toast(t('err_fill')); keepTool(f, 'tpl', { t: x, L }); },
  fixf: f => { const x = val('#k-t')?.trim(), amt = Math.round(100 * parseFloat($('#k-a').value.replace(/,/g, ''))) / 100, n = +val('#k-n'), old = f.dataset.id && get(f.dataset.id); if (!x) return; if (!(amt > 0 && amt < 1e9)) return toast(t('noAmount')); keepTool(f, 'fix', { t: x, amt, day: n, c: CATS.includes(val('#k-c')) ? val('#k-c') : 'other', ...(old && old.day === n ? {} : { m: old && old.m > startFix(n, today()) ? old.m : startFix(n, today()) }) }); fixed(); },
  newsf: f => { const T = [...f.querySelectorAll('[name=nw]:checked')].map(e => e.value); if (!T.length) return toast(t('err_fill')); dlg.close(); act(t('saved'), () => upsert('tools', { k: 'tools', news: T })); freshNews(); },
  watf: () => { const g = Math.max(1, Math.min(20, Math.round(+val('#k-g')) || 8)), e = +val('#k-e') || 0; dlg.close(); LS.set('watAt', Date.now()); act(t('saved'), () => upsert('tools', { k: 'tools', goal: g, every: e })); if (e && !alerts()) toast(t('watOff')); },
  edit: f => { const x = val('#e-t')?.trim(); if (!x) return; const id = f.dataset.id, q = { t: x, d: val('#e-d'), s: val('#e-s'), e: val('#e-e'), due: val('#e-u'), note: $('#e-n').value, rep: val('#e-r'), p: val('#e-p'), pri: $('#e-i').checked ? 1 : 0, c: (c => c && c !== 'plain' ? c : null)(f.querySelector('[name=e-c]:checked')?.value) }; dlg.close(); act(id ? null : t('saved'), () => id ? patch(id, q) : newTask(q)); },
  pedit: f => { const x = val('#e-t')?.trim(); if (!x) return; const q = { t: x, due: val('#e-d'), g: val('#e-g'), note: $('#e-n').value, off: $('#e-i').checked ? 1 : 0 }; dlg.close(); act(null, () => patch(f.dataset.id, q)); },
  restore: async () => { const file = $('#r-f').files[0], text = file ? await file.text() : $('#r-t').value; try { const n = store.restore(text); dlg.close(); toast(t('restored', { n })); render(true); pull(); } catch { toast(t('restoreBad')); } },
  olla: () => { const base = $('#o-b').value.trim(), model = $('#o-m').value.trim(); if (!base || !model) return toast(t('err_fill')); ai.use({ kind: 'ollama', base, model }); toast(t('saved')); render(true); },
  sedit: f => { const n = Math.round(100 * parseFloat($('#s-a').value.replace(/,/g, ''))) / 100; if (!(n > 0) || !val('#s-d')) return toast(t('noAmount')); const q = { t: $('#s-t').value.trim(), amt: n, d: val('#s-d'), inc: val('#s-i') ? 1 : 0, c: CATS.includes(val('#s-c')) ? val('#s-c') : f.dataset.id ? 'other' : null }; dlg.close(); if (!f.dataset.id) { act(t('saved'), () => newSpend(q)); return; } act(t('saved'), () => patch(f.dataset.id, { ...q, at: Date.now() })); },
  menu: f => { const L = [...f.querySelectorAll('[name=pg]:checked')].map(x => x.value), W = [...f.querySelectorAll('[name=wg]:checked')].map(x => x.value), B = TOOLS.reduce((b, k) => withBlock(b, k, W.includes(k)), blocks()), set = { k: 'menu', L, ...(B.join() === blocks().join() ? {} : { B }) }, first = ui.first, reg = f.querySelector('[name=rg]:checked')?.value ?? null; ui.first = null; setVoice(f.querySelector('[name=vo]').checked ? 1 : 0); dlg.close(); const tool = () => { if (reg !== null && reg !== get('tools').reg) { upsert('tools', { k: 'tools', reg }); if (!reg) setTimeout(toPlace); } }; if (first) { upsert('menu', set); tool(); render(true); motion.enter(main); } else act(t('saved'), () => { upsert('menu', set); tool(); }); if (page() !== 'today' && PICK.includes(page()) && !L.includes(page())) location.hash = 'today'; },
  wallet: () => { const code = ($('#w-k')?.value || '').trim().toUpperCase(), b = parseFloat($('#w-b').value.replace(/,/g, '')) || 0; if (code && !okCode(code)) return toast(t('badCarrier')); const first = code && !get('wallet').code; dlg.close(); act(t('saved'), () => upsert('wallet', { k: 'wallet', budget: Math.max(0, b), cur: CURS.includes(val('#w-c')) ? val('#w-c') : 'USD', ...($('#w-k') ? { code } : {}) })); if (first) show(carrierCard()); },
  book: f => { const x = val('#b-t')?.trim(); if (!x) return; const pick = n => f.querySelector(`[name=${n}]:checked`)?.value, q = { t: x, art: pick('art') in ART ? pick('art') : 'cat', tint: TINTS.includes(pick('tint')) ? pick('tint') : 'plain' }, id = f.dataset.id; dlg.close(); act(id ? t('saved') : null, () => id ? patch(id, q) : put(newId('b'), { k: 'book', ...q, at: Date.now() })); },
  gist: async () => { const tk = val('#g-t')?.trim(), ps = val('#g-p'); if (!tk || !ps) return toast(t('err_fill')); if (ps.length < 8) return toast(t('err_short')); await busy('gist', async () => { await sync.connect(tk, ps); LS.set('syncOff', 0); lastErr = ui.syncErr = ''; toast(t('syncGist')); }); state(); render(true); },
};
document.addEventListener('submit', ev => {
  ev.preventDefault(); const f = ev.target, k = f.dataset.form; if (f.id === 'cf') return run(cmd.value); if (forms[k]) return forms[k](f);
  const i = f.querySelector('[data-clear]'), v = i?.value.trim(); if (!v) return; i.value = ''; F[k]?.(v, f);
});

/* ---------- 邊打邊存 ---------- */
const pend = {}; let pt;
function flush() { clearTimeout(pt); const e = document.activeElement, own = pend[e?.dataset?.save]; for (const id in pend) { const f = pend[id]; delete pend[id]; const k = id.split('-')[0]; upsert(id, S.has(id) ? f : { k, d: id.slice(k.length + 1), ...f }); } if (own) hints.mark(e, t('saved')); }
document.addEventListener('compositionstart', () => comp = true); document.addEventListener('compositionend', ev => { comp = false; if (ev.target.dataset?.q != null) { ui.q = ev.target.value; render(true); } });
main.addEventListener('input', ev => { const e = ev.target; if (e.dataset.save) { (pend[e.dataset.save] ||= {})[e.dataset.f] = e.value; clearTimeout(pt); pt = setTimeout(flush, 700); } else if (e.dataset.q != null && !ev.isComposing) { ui.q = e.value; render(true); } else if (e.id === 'fmin') { $('#fshow').textContent = clock(Math.max(1, Math.min(600, Math.round(+e.value) || 25)) * 60); } else if (e.type === 'range') e.nextElementSibling.textContent = e.value + '%'; });
main.addEventListener('change', ev => { const e = ev.target; if (e.type === 'range') act(null, () => patch(e.closest('[data-id]').dataset.id, { pct: +e.value })); if (e.id === 'vf' && e.files.length) addPhotos([...e.files]).catch(x => toast(why(x))); if (e.id === 'qf' && e.files.length) scan(e.files[0]); });
const calm = () => setTimeout(() => { if (ptr) return; flush(); if (dirty) render(); }, 60);
addEventListener('pointerdown', () => ptr = true, true); for (const x of ['pointerup', 'pointercancel']) addEventListener(x, () => { ptr = false; calm(); }, true); main.addEventListener('focusout', calm);
document.addEventListener('keydown', ev => { const e = ev.target; if (ev.isComposing || ev.keyCode === 229) return; if (ev.key === 'Enter' && !ev.shiftKey && (e === cmd || e.id === 'ci')) { ev.preventDefault(); e.form.requestSubmit(); } if (ev.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(e.tagName) && !dlg.open) { ev.preventDefault(); cmd.focus(); } if (ev.key === 'Escape') { cbar.classList.remove('open'); if (voice.active()) voice.stop(); } });
/** 快速鍵。正在打字、開著視窗或在「設定」關掉時不作用。 */
document.addEventListener('keydown', ev => {
  if (ev.isComposing || ev.keyCode === 229 || ev.altKey || !LS.get('keys', 1)) return; const typing = /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName), k = ev.key.toLowerCase(), mod = ev.ctrlKey || ev.metaKey;
  if (mod && k === 'k') { ev.preventDefault(); if (!dlg.open) A.find(); return; } if (typing || dlg.open) return;
  if (mod) { if (k === 'z' && !ev.shiftKey) { ev.preventDefault(); A.undo(); } return; }
  const n = +k, p = n ? shown()[n - 1] : null, f = p ? () => go(p[0]) : { n: () => A.new({ d: page() === 'today' ? ui.d : today() }), t: () => { linked = true; ui.d = today(); go('today'); }, '?': A.keyList }[k]; if (f) { ev.preventDefault(); f(); }
});
cmd.addEventListener('input', e => { LS.set('draft', cmd.value); if (!e.isComposing) look(); }); cmd.addEventListener('compositionend', look);

/* ---------- 手勢 ---------- */
let quietNav = false, linked = false, seen = page(); const spots = {}; // 按上一頁時回到剛才看的位置
document.addEventListener('click', e => { if (e.target.closest?.('a[href^="#"]')) linked = true; }, true); main.addEventListener('scroll', () => { if (page() === seen) spots[seen] = main.scrollTop; }, { passive: true });
motion.swipe(main, { can: () => ['today', 'calendar', 'money'].includes(page()) && !dlg.open, open: n => opens(near(ui.d, n)), commit: n => { ui.d = near(ui.d, n); render(true); main.scrollTop = 0; } });
drag(main, { look: get, drop: (id, q) => act(q.s ? t('movedTo', { when: (q.d && q.d !== ui.d ? nice(q.d) + ' ' : '') + q.s + (q.e ? '–' + q.e : '') }) : t('movedTo', { when: nice(q.d) }), () => patch(id, q)) });
motion.slide(main, { done: I.check, del: I.del }, (what, r) => what === 'del' ? act(t('deleted'), () => del(r.dataset.id)) : A.tick({ id: r.dataset.id, d: r.dataset.d }));
motion.sheet(dlg); hints.tips(); hints.refresh(main, I.loop, () => !!sync.cfg() && !dlg.open, () => pull(true));
document.addEventListener('keydown', ev => { const n = { ArrowLeft: -1, ArrowRight: 1 }[ev.key]; if (!n || ev.altKey || ev.ctrlKey || ev.metaKey || dlg.open || /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName) || !['today', 'calendar', 'money'].includes(page())) return; ev.preventDefault(); leaf(near(ui.d, n)); });

/* ---------- 專注計時 ---------- */
let ft, lock; // 時間用開始的時刻算,所以關掉再打開也會接著走
function endFocus(f) { LS.set('focus', null); let m = 0; group(() => m = focus.record(f)); if (f.len && focus.isOver(f)) { navigator.vibrate?.([60, 80, 60]); notify(t('focusDone', { n: m })); } else toast(m ? t('focusDone', { n: m }) : t('focusShort')); render(true); motion.enter(main); }
/** 專注時讓手機螢幕不要自己關掉。不支援的瀏覽器就照平常。 */
async function awake(on) { try { if (!on) { const x = lock; lock = null; await x?.release(); } else if (!lock && !document.hidden) { lock = await navigator.wakeLock?.request('screen'); lock?.addEventListener('release', () => lock = null); } } catch { lock = null; } }
function beat() {
  clearTimeout(ft); const f = running(), here = page() === 'focus'; awake(!!f?.on && here); if (!f) return; if (focus.isOver(f)) return endFocus(f);
  const now = Date.now(), text = clock(focus.shown(f, now)), mini = $('#fmini'); if (mini) mini.textContent = text;
  if (here) {
    const c = $('#fclock'); if (c) { c.textContent = text; $('#fnow').textContent = hm(); $('#finfo').textContent = !f.on ? t('paused') : f.len ? t('focusEnd', { a: hm(new Date(f.at)), b: hm(new Date(now + focus.limit(f) - focus.elapsed(f, now))) }) : t('focusFrom', { a: hm(new Date(f.at)) }); }
    const p = strokes(f.art, focus.progress(f, now)); document.querySelectorAll('#fart .part .dl').forEach((e, i) => { e.style.strokeDasharray = p[i] ? `${p[i]} 2` : '0 2'; e.style.opacity = p[i] ? 1 : 0; });
  }
  if (f.on || here) ft = setTimeout(beat, Math.min(focus.limit(f) - focus.elapsed(f) + 50, here || mini ? 1000 : 15000));
}
main.addEventListener('input', e => { if (e.target.id === 'ft') ui.ft = e.target.value; if (e.target.id === 'fadd') ui.fadd = e.target.checked; });
main.addEventListener('change', e => { if (e.target.id === 'reg') setPlace(e.target.value); else if (e.target.id === 'tz') setZone(e.target.value); });
/* ---------- 地區和時區 ---------- */
const toPlace = () => { go('prefs'); setTimeout(() => $('#hol')?.scrollIntoView({ block: 'start' }), 350); };
/** 換地區。那裡的時間跟現在不同時,先問要不要連時區一起換。 */
function setPlace(reg) {
  act(null, () => upsert('tools', { k: 'tools', reg })); const L = CITIES[reg]?.map(c => c[0]) || [], now = Date.now(); if (!L.length || regionOf(zone()) === reg) return;
  if (regionOf(device()) === reg) return setZone('', 1);
  if (L.length > 1) return show(cityForm(reg));
  if (offset(now, L[0]) !== offset(now, zone())) setZone(L[0], 1);
}
/** 換時區。有寫時間的行程要不要跟著時差換算,由使用者決定。 */
function setZone(z, asked) { const from = zone(), to = z || device(), L = shifts(all('task'), from, to); if (!L.length && !asked) return putZone(z, []); ui.zone = { z, L }; show(zoneForm(from, to, L, asked)); }
function putZone(z, L) { act(t('zoneNow', { c: cityName(z || device(), lang), h: '' }), () => { upsert('tools', { k: 'tools', z, az: z || device() }); for (const x of L) patch(x.id, { d: x.d, s: x.s, e: x.e }); }); LS.set('devz', device()); }
/** 出國或回國時,裝置時區變了就問一次。 */
function trip() { if (dlg.open || ui.first) return; const was = travelled(); if (!was) return; const L = shifts(all('task'), was, device()); if (!L.length && offset(Date.now(), was) === offset(Date.now(), device())) { LS.set('devz', device()); return; } ui.zone = { z: '', L }; show(zoneForm(was, device(), L, 0, 1)); }
main.addEventListener('change', e => { if (e.target.id !== 'fmin') return; LS.set('focusLen', Math.max(1, Math.min(600, Math.round(+e.target.value) || 25))); render(true, true); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { beat(); trip(); } });

/* ---------- 發票 ---------- */
const took = r => { const n = r.n + r.merged; toast(n ? t('invDone', { n: r.n, m: r.merged, s: r.skip }) : t(r.skip ? 'invSame' : 'invNone'), n ? 'undo' : ''); };
async function readInvoices(files) { const L = []; for (const f of files) { const x = invoices(decode(new Uint8Array(await f.arrayBuffer()))); if (!x) return toast(t('invBad')); L.push(...x); } dlg.close(); let r; group(() => r = addInvoices(L)); if (L.length && !L.some(v => v.d.slice(0, 7) === ui.d.slice(0, 7))) ui.d = L.map(v => v.d).sort().at(-1); render(true, true); took(r); }
/** 打開「自動讀取」之後,電腦上的 Plainday 會看「下載」資料夾有沒有新的發票檔。看過的檔案不會再讀。 */
async function fetchInvoices(loud) {
  if (!ui.hello?.mine || !LS.get('dl', 0)) return; let files; try { ({ files } = await sync.local('invoices')); } catch (e) { return loud && toast(why(e)); }
  const seen = LS.get('dlSeen', []), fresh = files.filter(f => !seen.includes(f.id)); if (!fresh.length) return loud && toast(t('autoNone')); let r; group(() => r = addInvoices(fresh.flatMap(f => f.list))); LS.set('dlSeen', files.map(f => f.id)); render(); if (r.n + r.merged || loud) took(r);
}
async function scan(file) { try { const L = (await new BarcodeDetector({ formats: ['qr_code'] }).detect(await createImageBitmap(file))).map(x => qr(x.rawValue)).filter(Boolean); if (!L.length) return toast(t('scanNone')); let r; group(() => r = addInvoices(L)); ui.d = L[0].d; render(true, true); took(r); } catch { toast(t('scanNone')); } }
dlg.addEventListener('change', ev => { if (ev.target.id === 'if' && ev.target.files.length) readInvoices([...ev.target.files]).catch(e => toast(why(e))); });

/* ---------- 啟動 ---------- */
function words() { cbar.setAttribute('aria-label', t('cmdLabel')); cmd.placeholder = t('cmdPh'); cmd.setAttribute('aria-label', t('cmdLabel')); $('#mic').setAttribute('aria-label', t('speak')); $('#send').setAttribute('aria-label', t('send')); $('#nav').setAttribute('aria-label', t('menu')); }
$('#mic').innerHTML = I.mic; $('#mic').onclick = mic; $('#mic').hidden = !talks(); $('#send').innerHTML = I.send; words();
if (!await store.open()) toast(t('err_nostore'));
// 電腦上顯示的配對網址是 …/#pair=配對碼。用完就從網址列拿掉。
function pairing() { const m = location.hash.match(/^#pair=([a-z0-9]{10})$/); if (!m) return null; history.replaceState(null, '', location.pathname); return sync.pair(m[1]).then(() => { LS.set('syncOff', 0); lastErr = ''; state(); render(true); toast(t('st_ok', { ago: t('justNow') })); }, e => toast(why(e))); }
const shared = new URLSearchParams(location.search); if (shared.size) history.replaceState(null, '', location.pathname + location.hash);
state(); cmd.value = shared.get('text') || LS.get('draft', ''); if (shared.get('text')) cbar.classList.add('open'); render(true); motion.enter(main); if (LS.get('focus', null)) beat(); freshNews();
addEventListener('hashchange', () => { const y = linked ? 0 : spots[page()] || 0; linked = false; seen = page(); if (dlg.open) A.close(); if (page() === 'prefs') aiState(); if (pairing()) return; if (quietNav) return quietNav = false; ui.q = ''; if (page() === 'notes') ui.note = null; cbar.classList.remove('open'); render(true); main.scrollTop = y; motion.enter(main); }); addEventListener('pagehide', flush);
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ui.install = e; if (page() === 'prefs') render(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); else { pull(); fetchInvoices(); } }); addEventListener('online', () => pull()); setInterval(() => document.hidden || pull(), 6e4);
/** 第一次打開,先問要用哪些功能。會先同步,免得在別台裝置挑過了又問一次。直接關掉就用打勾的那幾個。 */
dlg.addEventListener('close', () => { if (ui.first) { const L = ui.first; ui.first = null; upsert('menu', { k: 'menu', L }); render(true); } });
(async () => { await (pairing() || pull()); await hello(); if (get('menu').L || lastErr || dlg.open) return trip(); ui.first = S.size > 2 ? PICK : ['calendar', 'money']; show(menuForm(ui.first, 1)); })();
photos().catch(() => {});
if ('serviceWorker' in navigator) {
  const had = !!navigator.serviceWorker.controller; navigator.serviceWorker.register('sw.js').then(r => { ui.sw = r; const ready = () => r.waiting && had && toast(t('newVersion'), 'reload'); ready(); r.addEventListener('updatefound', () => r.installing?.addEventListener('statechange', ready)); }).catch(() => {});
  let once; navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !once) { once = 1; flush(); location.reload(); } });
}
// 自訂色號:拖色盤時馬上看到,打色號則是按 Enter 或離開欄位才套用
const hue = v => { LS.set('hue', v); applyLook(); const s = document.querySelector('.sw-custom'); if (s) s.style.background = v; };
main.addEventListener('input', e => { if (e.target.id === 'hue') { hue(e.target.value); $('#hex').value = e.target.value; } });
main.addEventListener('change', e => { if (e.target.id !== 'hex') return; const v = hexOf(e.target.value); if (!v) return toast(t('badHex')); hue(v); e.target.value = $('#hue').value = v; });
main.addEventListener('keydown', e => { if (e.target.id === 'hex' && e.key === 'Enter' && !e.isComposing) { e.preventDefault(); e.target.blur(); } });
// 自動備份:瀏覽器重開後若要再允許,在第一次按畫面時問一次
const bkSeen = () => { if (page() === 'prefs' && !dlg.open && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) render(true, true); };
const bkStart = () => auto.start(bkSeen).then(() => { if (auto.status.s === 'ask') addEventListener('click', e => { if (!e.target.closest?.('[data-a^=bk]')) A.bkAllow(); }, { once: true, capture: true }); });
bkStart();
extra.picks = toolPicks; ai.tidy(); aiState(); setTimeout(autoRecap, 8000);
setTimeout(fixed, 3000); // 先讓同步跑完,別台記過的就不會再記一次
