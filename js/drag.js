// 用滑鼠拖行程:放到時間表改時間,放到另一天改日期,拉下緣改長短。觸控要留給捲動和滑動,所以只收滑鼠。
// 不想拖的人,點開行程一樣能改。
const pad = n => String(n).padStart(2, '0'), hm = m => pad(Math.floor(m / 60)) + ':' + pad(m % 60), min = s => +s.slice(0, 2) * 60 + +s.slice(3), END = 1439;
const snap = m => Math.round(m / 15) * 15;
/** 移到 m 分鐘開始,長度不變。沒寫結束時間的還是不寫。 */
export function place(x, m) { const len = x.s && x.e > x.s ? min(x.e) - min(x.s) : 0, a = Math.max(0, Math.min(snap(m), len ? Math.floor((END - len) / 15) * 15 : 1425)); return { s: hm(a), e: len ? hm(a + len) : x.e && x.s ? null : x.e || null }; }
/** 把結束拉到 m 分鐘,最短 15 分鐘。 */
export function stretch(x, m) { const a = min(x.s); return { s: x.s, e: hm(Math.min(END, Math.max(a + 15, snap(m)))) }; }

const FROM = '.t[data-d][data-id],.ev button[data-id],.wk .chip[data-id],.mo em[data-id]';
/** look(id) 拿行程,drop(id, 要改的欄位) 存起來。 */
export function drag(main, { look, drop }) {
  let g = null;
  const clear = () => { main.querySelectorAll('.over').forEach(e => e.classList.remove('over')); g?.box?.remove(); };
  const end = ok => { if (!g) return; const { id, q, on, ghost } = g; clear(); ghost?.remove(); document.body.classList.remove('dg', 'rz'); g = null; if (!on) return; const no = e => { e.stopPropagation(); e.preventDefault(); }; addEventListener('click', no, { capture: true, once: true }); setTimeout(() => removeEventListener('click', no, true)); if (ok && q) drop(id, q); };
  function over(e) {
    clear(); g.q = null; const x = look(g.id), at = document.elementFromPoint(e.clientX, e.clientY), tl = g.size ? g.from.closest('.tl') : at?.closest('.tl');
    if (tl) {
      const H = tl.querySelector('button').offsetHeight, h0 = +tl.dataset.h, m = h0 * 60 + (e.clientY - g.dy - tl.getBoundingClientRect().top) / H * 60, q = g.size ? stretch(x, m) : place(x, Math.max(h0 * 60, m)), a = min(q.s), z = q.e ? min(q.e) : a + 45;
      const b = g.box = document.createElement('div'); b.className = 'slot'; b.style.top = (a - h0 * 60) * H / 60 + 'px'; b.style.height = Math.max(24, (z - a) * H / 60) + 'px'; b.textContent = q.s + (q.e ? '–' + q.e : ''); tl.append(b);
      if (q.s !== x.s || q.e !== (x.e || null) || (!x.rep && x.d !== tl.dataset.d)) g.q = { ...q, ...(x.rep ? {} : { d: tl.dataset.d }) };
    } else { const c = x.rep ? null : at?.closest('.wk>[data-d],.mo>[data-d]'); if (c) { c.classList.add('over'); if (c.dataset.d !== x.d) g.q = { d: c.dataset.d }; } }
  }
  main.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button || e.ctrlKey || e.target.closest('.ck,.ico')) return; const from = e.target.closest(FROM), x = from && look(from.dataset.id); if (!x?.k) return;
    const r = from.getBoundingClientRect(), ev = from.matches('.ev button'), size = ev && e.clientY > r.bottom - Math.min(8, r.height / 3);
    g = { id: from.dataset.id, from, size, x: e.clientX, y: e.clientY, dy: size ? e.clientY - r.bottom : ev ? e.clientY - r.top : 0, on: false };
  });
  addEventListener('pointermove', e => {
    if (!g) return; if (!e.buttons) return end(false);
    if (!g.on) { if (Math.hypot(e.clientX - g.x, e.clientY - g.y) < 6) return; g.on = true; getSelection()?.removeAllRanges(); document.body.classList.add('dg'); if (g.size) document.body.classList.add('rz'); else { g.ghost = document.createElement('div'); g.ghost.className = 'ghost'; g.ghost.textContent = look(g.id).t; document.body.append(g.ghost); } }
    const r = main.getBoundingClientRect(); if (e.clientY > r.bottom - 40) main.scrollTop += 12; else if (e.clientY < r.top + 40) main.scrollTop -= 12;
    if (g.ghost) g.ghost.style.transform = `translate(${e.clientX + 12}px,${e.clientY + 10}px)`; over(e);
  });
  addEventListener('pointerup', () => end(true)); addEventListener('pointercancel', () => end(false)); addEventListener('blur', () => end(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && g?.on) { e.stopPropagation(); end(false); } }, true);
  main.addEventListener('dragstart', e => { if (g) e.preventDefault(); });
}
