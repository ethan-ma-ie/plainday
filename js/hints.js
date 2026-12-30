// 圖示的說明、下拉同步、邊打邊存的標記、看照片。都只碰畫面,不改資料。
import { calm } from './motion.js';

/* ---------- 圖示的說明 ---------- */
let tip, wait, last = 0, held = false;
const word = e => e?.getAttribute('aria-label');
export function hide() { clearTimeout(wait); if (tip?.matches(':popover-open')) { tip.hidePopover(); last = Date.now(); } }
function show(e) {
  if (!e.isConnected || !word(e)) return; if (!tip) { tip = document.createElement('div'); tip.id = 'tip'; tip.popover = 'manual'; tip.setAttribute('aria-hidden', 'true'); document.body.append(tip); }
  tip.textContent = word(e); if (!tip.matches(':popover-open')) tip.showPopover(); const p = place(e.getBoundingClientRect(), tip.getBoundingClientRect(), innerWidth); tip.style.left = p.x + 'px'; tip.style.top = p.y + 'px';
}
/** 說明放在按鈕上面,放不下就放下面,左右不超出畫面。 */
export const place = (b, s, w) => ({ x: Math.round(Math.max(8, Math.min(w - s.width - 8, b.left + b.width / 2 - s.width / 2))), y: Math.round(b.top - s.height - 6 < 8 ? b.bottom + 6 : b.top - s.height - 6) });
/** 滑鼠停一下、鍵盤移到、手機長按,都會顯示。長按只看說明,不會執行。 */
export function tips() {
  if (!HTMLElement.prototype.showPopover) return; const at = e => e.target.closest?.('.ico,button.round'); let from;
  document.addEventListener('pointerover', e => { const b = at(e); if (e.pointerType !== 'mouse' || !b || b.contains(e.relatedTarget)) return; clearTimeout(wait); wait = setTimeout(show, Date.now() - last < 400 ? 0 : 350, b); });
  document.addEventListener('pointerout', e => { const b = at(e); if (e.pointerType === 'mouse' && b && !b.contains(e.relatedTarget)) hide(); });
  document.addEventListener('focusin', e => { hide(); const b = at(e); if (b?.matches(':focus-visible')) wait = setTimeout(show, b.closest('dialog') ? 450 : 0, b); }); document.addEventListener('focusout', hide);
  document.addEventListener('pointerdown', e => { hide(); held = false; const b = e.target.closest?.('.ico'); if (e.pointerType === 'mouse' || !b) return; from = [e.clientX, e.clientY]; wait = setTimeout(() => { held = true; navigator.vibrate?.(8); show(b); }, 500); }, true);
  document.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' && from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 10) { from = null; hide(); } }, { passive: true });
  for (const x of ['pointerup', 'pointercancel']) document.addEventListener(x, e => { if (e.pointerType === 'mouse') return; from = null; clearTimeout(wait); if (held) wait = setTimeout(hide, 1200); });
  document.addEventListener('click', e => { if (held && e.detail) { held = false; e.preventDefault(); e.stopPropagation(); } }, true);
  document.addEventListener('contextmenu', e => { if (held) e.preventDefault(); }); document.addEventListener('scroll', hide, { capture: true, passive: true }); document.addEventListener('keydown', e => e.key === 'Escape' && hide());
}

/* ---------- 邊打邊存 ---------- */
let mk, mt;
export function mark(e, text) {
  if (!text) { if (mk) mk.hidden = true; return; } if (!e?.dataset?.save) return; const b = e.getBoundingClientRect(); if (b.bottom < 40 || b.bottom > innerHeight) return;
  if (!mk) { mk = document.createElement('span'); mk.id = 'mark'; mk.setAttribute('aria-hidden', 'true'); document.body.append(mk); addEventListener('scroll', () => mk.hidden = true, { capture: true, passive: true }); }
  mk.textContent = text; mk.hidden = false; mk.style.left = b.right - mk.offsetWidth - 8 + 'px'; mk.style.top = b.bottom - mk.offsetHeight - 6 + 'px'; clearTimeout(mt); mt = setTimeout(() => mk.hidden = true, 1500);
}

/* ---------- 下拉同步 ---------- */
/** 手指往下拉了 y,圖示要下來多少。越拉越重,到底就停。 */
export const drag = y => Math.round(Math.min(96, Math.max(0, y - 12) * .5)), READY = 60;
export function refresh(main, icon, can, go) {
  let g = null, on = false; const e = document.createElement('div'); e.id = 'ptr'; e.innerHTML = icon; e.setAttribute('aria-hidden', 'true'); document.body.append(e);
  const set = d => { e.style.translate = `-50% ${d}px`; e.style.opacity = Math.min(1, d / READY); e.firstElementChild.style.rotate = d * 3 + 'deg'; e.classList.toggle('hot', d >= READY); };
  main.addEventListener('touchstart', v => { g = !on && v.touches.length === 1 && main.scrollTop <= 0 && can() && !v.target.closest('input,textarea,select') ? { x: v.touches[0].clientX, y: v.touches[0].clientY, d: 0 } : null; }, { passive: true });
  main.addEventListener('touchmove', v => { if (!g) return; const dx = v.touches[0].clientX - g.x, dy = v.touches[0].clientY - g.y; if (!g.on) { if (main.scrollTop > 0 || dy < -6 || Math.abs(dx) > Math.max(10, dy)) return g = null; if (dy < 12) return; g.on = true; e.classList.add('pull'); } const was = g.d; g.d = drag(dy); set(g.d); if (was < READY && g.d >= READY) navigator.vibrate?.(8); }, { passive: true });
  const end = async ok => { const s = g; g = null; if (!s?.on) return; e.classList.remove('pull'); if (ok && s.d >= READY) { on = true; set(READY); e.classList.add('spin'); await Promise.all([go(), new Promise(r => setTimeout(r, 500))]).catch(() => {}); e.classList.remove('spin'); on = false; } set(0); };
  main.addEventListener('touchend', () => end(true)); main.addEventListener('touchcancel', () => end(false));
}

/* ---------- 看照片 ---------- */
/** 一張一張播,畫面慢慢拉近。關掉動畫時不拉近也不自動換,只能自己按。 */
export function photos(dlg, L, id, ui) {
  let i = Math.max(0, L.findIndex(x => x.id === id)), run = !calm() && L.length > 1, tm; const box = dlg.querySelector('.pvs'), btn = dlg.querySelector('[data-pv=run]');
  const put = () => { const im = new Image(); im.src = L[i].url; im.alt = ui.name(i + 1, L.length); im.className = calm() ? '' : 'kb' + i % 2; const old = [...box.children]; box.append(im); setTimeout(() => old.forEach(o => o.remove()), calm() ? 0 : 700); dlg.querySelector('.pvn').textContent = `${i + 1} / ${L.length}`; next(); };
  const next = () => { clearTimeout(tm); if (run) tm = setTimeout(() => step(1), 6000); }, step = n => { if (!dlg.open || !box.isConnected) return; i = (i + n + L.length) % L.length; put(); };
  const face = () => { if (btn) { btn.innerHTML = ui.icon[run ? 'pause' : 'play']; btn.setAttribute('aria-label', ui.label[run ? 'pause' : 'play']); } };
  const click = e => { const k = e.target.closest('[data-pv]')?.dataset.pv; if (k === 'run') { run = !run; face(); next(); } else if (k) step(k === 'l' ? -1 : 1); }, key = e => { const n = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (n && L.length > 1) { e.preventDefault(); step(n); } };
  dlg.addEventListener('click', click); dlg.addEventListener('keydown', key); dlg.addEventListener('close', () => { clearTimeout(tm); dlg.removeEventListener('click', click); dlg.removeEventListener('keydown', key); }, { once: true }); face(); put();
}
