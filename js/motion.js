// 翻頁、清單移動、滑動手勢。系統設定成「減少動態效果」,或在設定裡關掉時,全部直接跳到結果。
import { LS } from './store.js';
const less = globalThis.matchMedia?.('(prefers-reduced-motion:reduce)');
export const calm = () => !!less?.matches || !LS.get('motion', 1) || document.hidden;
const EASE = 'cubic-bezier(.32,.72,0,1)', el = (cls, html = '') => { const e = document.createElement('div'); e.className = cls; e.innerHTML = html; return e; };
const slow = k => k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2, out = k => 1 - (1 - k) ** 3;

/** 折線在哪裡。p 從 0(還沒翻)到 1(翻過去了);頁角先被掀起來,所以折線會斜一點。 */
export function fold(p, w, h) { p = Math.max(0, Math.min(1, p)); const tilt = .15 * Math.sin(Math.PI * p), k = Math.tan(tilt) * h / 2, x = w * (1 - p); return { x, tilt, clip: [[0, 0], [x + k, 0], [x - k, h], [0, h]], flap: Math.min((w - x) * .85, w * .24, 210), shade: Math.sin(Math.PI * p) }; }
let now = null;
/** 疊一層紙在 main 上面。dir 1 是往後翻,-1 是往前翻。這層只是畫面,資料已經換好了也沒關係。 */
export function turn(main, dir, from, to, y = 0) {
  now?.done(); const r = main.getBoundingClientRect(), box = el('turn'), sheet = (html, top) => { const s = el('sheet', html); s.querySelectorAll('[id]').forEach(n => n.removeAttribute('id')); box.append(s); s.scrollTop = top; return s; };
  box.inert = true; box.setAttribute('aria-hidden', 'true'); box.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; document.body.append(box);
  dir > 0 ? sheet(to, 0) : sheet(from, y); const cast = el('cast'); box.append(cast); const leaf = dir > 0 ? sheet(from, y) : sheet(to, 0), flap = el('flap'); box.append(flap); let q = 0, raf, safe;
  const set = v => { q = Math.max(0, Math.min(1, v)); const f = fold(dir > 0 ? q : 1 - q, r.width, r.height); leaf.style.clipPath = `polygon(${f.clip.map(([a, b]) => a.toFixed(1) + 'px ' + b + 'px').join()})`; const at = `translateX(${f.x}px) rotate(${f.tilt}rad)`; flap.style.transform = `${at} scaleX(${f.flap / 100})`; cast.style.transform = at; cast.style.opacity = f.shade; };
  const done = () => { cancelAnimationFrame(raf); clearTimeout(safe); box.remove(); if (now === me) now = null; };
  const run = (goal, ms, ease) => { const a = q; let t0; ms *= Math.max(.35, Math.abs(goal - a)); safe = setTimeout(done, ms + 400); const step = t => { t0 ??= t; const k = Math.min(1, (t - t0) / ms); set(a + (goal - a) * ease(k)); k < 1 ? raf = requestAnimationFrame(step) : done(); }; raf = requestAnimationFrame(step); };
  const me = now = { set, done, play: () => run(1, 640, slow), end: go => run(go ? 1 : 0, 460, out) }; set(0); return me;
}

/** 記下每一列在哪裡,重畫之後從舊位置滑到新位置。 */
const rows = root => root.querySelectorAll('.t[data-id],.nt[data-id],.pj[data-id],.hb[data-id]'), title = s => s.querySelector('h2')?.textContent || '';
export function snap(main) {
  if (calm()) return null; const m = new Map(), sec = new Map(); for (const s of main.querySelectorAll('section')) sec.set(title(s), s.getBoundingClientRect().top);
  for (const r of rows(main)) { const b = r.getBoundingClientRect(), s = r.closest('section'); m.set(r.dataset.id, { top: b.top, rel: b.top - (s ? s.getBoundingClientRect().top : 0), box: b, done: r.classList.contains('done'), node: r }); }
  return { m, sec, pg: [...main.querySelectorAll('.pg i')].map(i => i.style.width), ring: main.querySelector('.ring')?.style.getPropertyValue('--p'), seg: [...main.querySelectorAll('.seg')].map(s => [s.dataset.k, s.style.getPropertyValue('--n')]) };
}
export function play(main, was) {
  if (!was) return; const go = (e, f, ms = 420) => e.animate(f, { duration: ms, easing: EASE }), h = innerHeight, near = y => y > -200 && y < h + 200;
  for (const s of main.querySelectorAll('section')) { const a = was.sec.get(title(s)), b = s.getBoundingClientRect().top; if (a != null && Math.abs(a - b) > 1 && near(b)) go(s, [{ transform: `translateY(${a - b}px)` }, { transform: 'none' }]); }
  for (const r of rows(main)) {
    const o = was.m.get(r.dataset.id), b = r.getBoundingClientRect(), s = r.closest('section'), rel = b.top - (s ? s.getBoundingClientRect().top : 0); was.m.delete(r.dataset.id); if (!near(b.top)) continue;
    if (!o) go(r, [{ opacity: 0, transform: 'translateY(-10px) scale(.98)' }, { opacity: 1, transform: 'none' }]); else { if (Math.abs(o.rel - rel) > 1) go(r, [{ transform: `translateY(${o.rel - rel}px)` }, { transform: 'none' }]); if (!o.done && r.classList.contains('done')) r.classList.add('just'); }
  }
  for (const o of was.m.values()) if (near(o.top) && !o.node.dataset.gone) { const g = o.node.cloneNode(true); g.className += ' ghost'; g.inert = true; g.style.cssText = `left:${o.box.left}px;top:${o.box.top}px;width:${o.box.width}px`; document.body.append(g); go(g, [{ opacity: 1 }, { opacity: 0, transform: 'scale(.97)' }], 200).finished.finally(() => g.remove()); }
  const pg = [...main.querySelectorAll('.pg i')]; if (pg.length === was.pg.length) pg.forEach((i, n) => was.pg[n] !== i.style.width && go(i, [{ width: was.pg[n] }, { width: i.style.width }], 600));
  const rg = main.querySelector('.ring'), p = rg?.style.getPropertyValue('--p'); if (rg && was.ring != null && was.ring !== p) { go(rg.querySelector('.rg'), [{ strokeDashoffset: 1 - was.ring }, { strokeDashoffset: 1 - p }], 500); if (+p === 1) { rg.classList.add('pop'); main.querySelector('.dayart')?.classList.add('cheer'); } }
  for (const s of main.querySelectorAll('.seg')) { const o = was.seg.find(x => x[0] === s.dataset.k), n = s.style.getPropertyValue('--n'); if (o && o[1] !== n) go(s.firstElementChild, [{ transform: `translateX(${o[1] * 100}%)` }, { transform: `translateX(${n * 100}%)` }], 340); }
}
/** 換到別的頁面:內容一段一段浮上來。 */
let inT; export function enter(main) { main.classList.remove('in'); if (calm()) return; void main.offsetWidth; main.classList.add('in'); count(main); clearTimeout(inT); inT = setTimeout(() => main.classList.remove('in'), 1600); }
/** 選單換一項時,底色從舊的那一項滑過去。 */
const spot = nav => [...nav.querySelectorAll('a[aria-current]')].find(a => a.offsetWidth);
export const navAt = nav => { const a = spot(nav), b = a?.getBoundingClientRect(); return b && { h: a.getAttribute('href'), x: b.left, y: b.top }; };
export function navGo(nav, was) { const a = spot(nav); if (!a || !was || calm() || a.getAttribute('href') === was.h) return; const b = a.getBoundingClientRect(); a.animate([{ transform: `translate(${was.x - b.left}px,${was.y - b.top}px)` }, { transform: 'none' }], { duration: 380, easing: EASE, pseudoElement: '::before' }); }
/** 大數字從少數到多。結束時一定放回原本的字。 */
export const tally = (text, k) => text.replace(/\d[\d,]*(\.\d+)?/, m => { const f = (m.split('.')[1] || '').length, v = +m.replace(/,/g, '') * k; return m.includes(',') || v >= 1000 ? v.toLocaleString('en-US', { minimumFractionDigits: f, maximumFractionDigits: f }) : v.toFixed(f); });
function count(main) { for (const e of main.querySelectorAll('.sum strong')) { const s = e.textContent; let t0; e.style.minWidth = e.offsetWidth + 'px'; const step = n => { t0 ??= n; const k = Math.min(1, (n - t0) / 600); if (!e.isConnected) return; e.textContent = k < 1 ? tally(s, out(k)) : s; if (k < 1) requestAnimationFrame(step); else e.style.minWidth = ''; }; requestAnimationFrame(step); } }
/** 從月曆的一格放大成那一天。 */
export function zoom(main, from, fn) {
  if (calm() || !document.startViewTransition || !from) return fn(); from.style.viewTransitionName = 'page';
  const v = document.startViewTransition(() => { from.style.viewTransitionName = ''; fn(); main.style.viewTransitionName = 'page'; }); v.finished.finally(() => main.style.viewTransitionName = ''); v.ready.catch(() => {});
}
/** 打開本子:封面往左掀開。 */
export function cover(main, from, fn) {
  if (calm() || !from) return fn(); const a = from.getBoundingClientRect(), g = from.cloneNode(true); fn(); const b = main.getBoundingClientRect(); g.className += ' lift'; g.inert = true; g.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`; document.body.append(g);
  const k = Math.min(b.height / a.height, b.width / a.width, 3.2), at = `perspective(1400px) translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px)`;
  g.animate([{ transform: 'perspective(1400px)', opacity: 1 }, { transform: `${at} scale(${k * .8}) rotateY(-18deg)`, opacity: 1, offset: .45 }, { transform: `${at} scale(${k}) rotateY(-98deg)`, opacity: .2 }], { duration: 760, easing: 'cubic-bezier(.45,.05,.2,1)' }).finished.finally(() => g.remove());
}

/* ---------- 手勢 ---------- */
const point = e => [e.touches[0].clientX, e.touches[0].clientY, e.timeStamp];
/** 左右滑翻頁。pages.can() 決定這頁能不能翻,open(dir) 給一張紙,commit(dir) 真的換過去。 */
export function swipe(main, pages) {
  let g = null; const stop = go => { if (!g) return; const { t, dir } = g; g = null; if (!t) return; if (go) pages.commit(dir); t.end(go); };
  main.addEventListener('touchstart', e => { const [x, y, at] = point(e); if (g || e.touches.length > 1) return stop(false); if (x < 22 || !pages.can() || calm() || e.target.closest('.t[data-d],input,textarea,select,aside,.hb .d7')) return; g = { x, y, at, last: [x, at], v: 0 }; }, { passive: true });
  main.addEventListener('touchmove', e => {
    if (!g) return; const [x, y, at] = point(e), dx = x - g.x; if (!g.t) { if (Math.abs(y - g.y) > 12 && Math.abs(y - g.y) > Math.abs(dx)) return g = null; if (Math.abs(dx) < 12) return; g.dir = dx < 0 ? 1 : -1; g.x = x; g.t = pages.open(g.dir); return; }
    g.v = (x - g.last[0]) / Math.max(1, at - g.last[1]); g.last = [x, at]; g.q = Math.max(0, -(x - g.x) * g.dir / (main.clientWidth * .82)); g.t.set(g.q);
  }, { passive: true });
  main.addEventListener('touchend', () => g && stop(g.q > .4 || (g.q > .04 && -g.v * g.dir > .35))); main.addEventListener('touchcancel', () => stop(false));
}
/** 一列往左滑刪除,往右滑完成。 */
export function slide(main, icons, act) {
  let g = null; const back = s => { s.r.style.setProperty('--x', '0px'); s.r.classList.add('back'); setTimeout(() => { s.r.classList.remove('sw', 'back'); s.r.querySelector('.un')?.remove(); }, 260); };
  main.addEventListener('touchstart', e => { const r = e.target.closest('.t[data-d]'), [x, y] = r ? point(e) : []; g = r && e.touches.length === 1 ? { r, x, y, dx: 0 } : null; }, { passive: true });
  main.addEventListener('touchmove', e => {
    if (!g) return; const [x, y] = point(e); if (!g.on) { if (Math.abs(y - g.y) > 10) return g = null; if (Math.abs(x - g.x) < 10) return; g.on = 1; g.x = x; g.r.classList.add('sw'); const u = document.createElement('i'); u.className = 'un'; u.innerHTML = `<b>${g.r.dataset.one ? '' : icons.done}</b><b>${icons.del}</b>`; g.r.append(u); }
    let d = x - g.x; if (d > 0 && g.r.dataset.one) d = 0; g.dx = Math.abs(d) > 120 ? Math.sign(d) * (120 + (Math.abs(d) - 120) * .35) : d; g.r.style.setProperty('--x', g.dx + 'px'); const hot = Math.abs(g.dx) > 88; if (hot !== g.hot) { g.hot = hot; g.r.classList.toggle('hot', hot); if (hot) navigator.vibrate?.(8); }
  }, { passive: true });
  const end = ok => { if (!g) return; const s = g; g = null; if (!s.on) return; s.r.classList.remove('hot'); if (!ok || Math.abs(s.dx) <= 88) return back(s); if (s.dx > 0) { back(s); return act('done', s.r); } s.r.classList.add('back'); s.r.dataset.gone = 1; s.r.style.setProperty('--x', '-110%'); setTimeout(() => act('del', s.r), calm() ? 0 : 160); };
  main.addEventListener('touchend', () => end(true)); main.addEventListener('touchcancel', () => end(false));
}
/** 手機上的視窗可以往下拉關掉。內容改過就不會,免得手滑把寫好的東西弄丟。 */
export function sheet(dlg) {
  let g = null, dirty = false; dlg.addEventListener('input', () => dirty = true); dlg.addEventListener('close', () => { dirty = false; dlg.style.translate = ''; });
  dlg.addEventListener('click', e => { if (e.target !== dlg || dirty) return; const b = dlg.getBoundingClientRect(); if (e.clientY < b.top || e.clientY > b.bottom || e.clientX < b.left || e.clientX > b.right) dlg.close(); });
  dlg.addEventListener('touchstart', e => { g = innerWidth <= 820 && dlg.scrollTop <= 0 && !dirty && !e.target.closest('input,textarea,select') ? { y: point(e)[1], d: 0 } : null; }, { passive: true });
  dlg.addEventListener('touchmove', e => { if (!g) return; g.d = Math.max(0, point(e)[1] - g.y); dlg.classList.add('drag'); dlg.style.translate = `0 ${g.d}px`; }, { passive: true });
  dlg.addEventListener('touchend', () => { if (!g) return; const d = g.d; g = null; dlg.classList.remove('drag'); if (d > 110) dlg.close(); else dlg.style.translate = ''; });
}
