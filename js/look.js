// 在畫面出現之前就套好外觀,避免閃一下白色。淡紫色和自訂色號都是從一個底色算出其他顏色,文字一定看得清楚。
const LILAC = '#efe9fc', PAPER = '#f8f3e9', SIZES = [1, 1.12, 1.25], EDGES = [1, .35, 1.35];
/** 'abc'、'#abc'、'#aabbcc' 都轉成 '#aabbcc',不是色號就回傳 null。 */
function hexOf(s) { const m = String(s || '').normalize('NFKC').trim().toLowerCase().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/); return m ? '#' + (m[1].length === 3 ? [...m[1]].map(c => c + c).join('') : m[1]) : null; }
function palette(hex) {
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), lum = c => c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((n, v, i) => n + v * [.2126, .7152, .0722][i], 0);
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); }, bg = rgb(hex), dark = ratio(bg, [255, 255, 255]) > ratio(bg, [0, 0, 0]), end = dark ? [255, 255, 255] : [0, 0, 0];
  const mix = k => bg.map((v, i) => Math.round(v + (end[i] - v) * k)), css = c => '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
  // 中間色調的底色對比本來就低,淺底塊改往反方向走,字才不會更難讀
  let soft = mix(dark ? .07 : .05); if (ratio(end, soft) < 4.6) soft = bg.map((v, i) => Math.round(v + (255 - end[i] - v) * .1));
  let k = .55; while (k < 1 && Math.min(ratio(mix(k), bg), ratio(mix(k), soft)) < 4.5) k += .03; let j = .88; while (j < 1 && ratio(mix(j), bg) < 7) j += .03;
  return { dark, bg: hex, soft: css(soft), line: css(mix(dark ? .2 : .13)), mid: css(mix(.34)), mute: css(mix(Math.min(k, 1))), ink: css(mix(Math.min(j, 1))), inv: hex };
}
function applyLook() {
  const get = k => { try { return JSON.parse(localStorage.getItem('plainday.' + k)); } catch { return null; } }, l = get('look') || 'white', root = document.documentElement;
  const v = l === 'auto' ? (matchMedia('(prefers-color-scheme:dark)').matches ? 'gray' : 'white') : l, p = v === 'purple' ? palette(LILAC) : v === 'paper' ? palette(PAPER) : v === 'custom' ? palette(hexOf(get('hue')) || LILAC) : null;
  root.style.setProperty('--z', SIZES[get('size')] || 1); root.style.setProperty('--k', EDGES[get('edge')] || 1); root.dataset.look = p ? (p.dark ? 'gray' : 'white') : v; for (const k of ['bg', 'soft', 'line', 'mid', 'mute', 'ink', 'inv']) p ? root.style.setProperty('--' + k, p[k]) : root.style.removeProperty('--' + k);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', p ? p.bg : { white: '#ffffff', gray: '#242424', black: '#000000' }[v]);
}
try { document.documentElement.classList.toggle('calm', localStorage.getItem('plainday.motion') === '0'); } catch {}
applyLook(); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', applyLook);
