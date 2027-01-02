import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
const css = readFileSync(new URL('../css/app.css', import.meta.url), 'utf8'), all = re => [...css.matchAll(re)].map(m => m[1]);
test('圓角只用 DESIGN.md 裡的五級', () => assert.deepEqual(all(/border-radius:([^;}]*)/g).filter(v => !v.split(' ').every(x => /^(var\(--r[1-5]\)|50%|99px|0)$/.test(x))), []));
test('浮起來的陰影只用三種', () => assert.deepEqual(all(/box-shadow:([^;}]*)/g).filter(v => /rgb/.test(v) && v !== '-8px 0 20px rgb(0 0 0/.16)'), [])); // 例外是翻頁時的紙張陰影
test('一般文字只用固定的幾種大小,而且不小於 13px', () => assert.deepEqual(all(/font-size:calc\(([\d.]+)px/g).map(Number).filter(n => n < 30 && ![13, 14, 15, 16, 17, 20, 24, 28].includes(n)), []));
