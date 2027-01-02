import test from 'node:test'; import assert from 'node:assert/strict'; import { place, stretch } from '../js/drag.js';
test('拖到別的時間:對齊 15 分鐘,長度不變', () => {
  const x = { s: '10:30', e: '12:00' }; assert.deepEqual(place(x, 13 * 60 + 8), { s: '13:15', e: '14:45' }); assert.deepEqual(place(x, -50), { s: '00:00', e: '01:30' });
  const z = place(x, 1439); assert.ok(z.e > z.s && z.e <= '23:59'); assert.deepEqual(place({ s: null, e: null }, 605), { s: '10:00', e: null }); assert.deepEqual(place({ s: '09:00', e: null }, 5000), { s: '23:45', e: null });
});
test('拉長短:最短 15 分鐘,不會超過當天', () => { const x = { s: '10:30', e: '12:00' }; assert.equal(stretch(x, 11 * 60 + 5).e, '11:00'); assert.equal(stretch(x, 0).e, '10:45'); assert.equal(stretch(x, 2000).e, '23:59'); });
test('一句話:期限寫「前」、吃的只寫數字', async () => {
  const { quick } = await import('../js/parse.js'), { money } = await import('../js/money.js'), T = '2026-12-29';
  for (const [s, n, d, due] of [['週五前交報告', '交報告', '2027-01-01', 1], ['明天下午三點前寄信', '寄信', '2026-12-30', 1], ['1/5之前繳費', '繳費', '2027-01-05', 1], ['明天前端會議', '前端會議', '2026-12-30', 0], ['明天前往台北', '前往台北', '2026-12-30', 0]]) { const q = quick(s, T, 1); assert.deepEqual([q.t, q.d, q.due || null], [n, d, due ? d : null], s); }
  assert.deepEqual([money('午餐 120', T).t, money('午餐 120', T).amt, money('咖啡 65', T).amt], ['午餐', 120, 65]); for (const s of ['看書 30', '搭公車 307', '午餐', '做菜 30', '午餐 12:30', '跑步 20']) assert.equal(money(s, T), null, s);
});
