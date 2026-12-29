// 產生 icons/*.png(不需要任何套件):node tools/icons.js
import fs from 'node:fs'; import zlib from 'node:zlib';
const crc = b => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = c & 1 ? c >>> 1 ^ 0xedb88320 : c >>> 1; } return ~c >>> 0; };
const chunk = (type, d) => { const b = Buffer.concat([Buffer.from(type), d]), o = Buffer.alloc(b.length + 8); o.writeUInt32BE(d.length); b.copy(o, 4); o.writeUInt32BE(crc(b), b.length + 4); return o; };
const seg = (x, y, [a, b], [c, d]) => { const u = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return Math.hypot(x - a - u * (c - a), y - b - u * (d - b)); };
const P = [[152, 264], [228, 340], [368, 180]], clamp = v => Math.max(0, Math.min(1, v));
function png(size, full) { // full:滿版底色,給 iOS 和 Android 自己裁圓角
  const row = size * 4 + 1, raw = Buffer.alloc(row * size), k = 512 / size;
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    let x = (i + .5) * k, y = (j + .5) * k; const q = Math.hypot(Math.max(0, Math.abs(x - 256) - 132), Math.max(0, Math.abs(y - 256) - 132)) - 108, bg = full ? 1 : clamp(.5 - q / k);
    if (full) { x = (x - 256) * 1.15 + 256; y = (y - 256) * 1.15 + 256; } const ink = clamp(.5 - (Math.min(seg(x, y, P[0], P[1]), seg(x, y, P[1], P[2])) - 20) / k), v = Math.round(13 + 242 * ink); raw.set([v, v, v, Math.round(255 * bg)], j * row + 1 + i * 4);
  }
  const h = Buffer.alloc(13); h.writeUInt32BE(size); h.writeUInt32BE(size, 4); h.set([8, 6], 8); return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', h), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
for (const [f, s, full] of [['180', 180, 1], ['192', 192, 0], ['512', 512, 0], ['maskable', 512, 1]]) fs.writeFileSync(new URL(`../icons/${f}.png`, import.meta.url), png(s, full));
