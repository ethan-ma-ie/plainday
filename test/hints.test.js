import test from 'node:test'; import assert from 'node:assert/strict'; import { place, drag, READY } from '../js/hints.js';
test('圖示的說明不會超出畫面,上面放不下就放下面', () => {
  const s = { width: 100, height: 30 }, b = (left, top) => ({ left, top, width: 44, height: 44, bottom: top + 44 });
  assert.deepEqual(place(b(200, 200), s, 400), { x: 172, y: 164 }); assert.equal(place(b(0, 200), s, 400).x, 8); assert.equal(place(b(356, 200), s, 400).x, 292); assert.equal(place(b(200, 10), s, 400).y, 60);
});
test('下拉同步:輕輕碰到不算,拉夠遠才會同步,有上限', () => { assert.equal(drag(10), 0); assert.ok(drag(80) < READY); assert.ok(drag(140) >= READY); assert.equal(drag(2000), 96); });
