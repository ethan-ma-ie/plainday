import test from 'node:test'; import assert from 'node:assert/strict'; import { get } from '../js/store.js'; import { iso } from '../js/parse.js'; import * as F from '../js/focus.js';
const T = +new Date(2026, 0, 5, 10), M = 6e4, d = iso(new Date(T)), base = { at: T, on: T, gone: 0, t: '寫論文', tint: 'mint', art: 'cat' };
test('倒數:剩下的時間、暫停、時間到', () => {
  let f = { ...base, len: 25 }; assert.equal(F.shown(f, T), 1500); assert.equal(F.shown(f, T + 5 * M), 1200); f = F.pause(f, T + 5 * M); assert.equal(F.shown(f, T + 60 * M), 1200); assert.ok(!F.isOver(f, T + 60 * M)); f = F.resume(f, T + 60 * M); assert.ok(!F.isOver(f, T + 79 * M)); assert.ok(F.isOver(f, T + 80 * M));
  assert.equal(F.record(f, T + 200 * M), 25); assert.equal(get('day-' + d).foc, 25); assert.deepEqual(get('day-' + d).art, ['cat']);
});
test('往上計時:一直走到停,太短不記,忘了停有上限', () => {
  const f = { ...base, at: T + M, on: T + M, len: 0 }; assert.equal(F.shown(f, T + 91 * M), 5400); assert.equal(F.record(f, T + M + 59e3), 0); assert.equal(F.record(f, T + 11 * M + 5e3), 10); assert.equal(get('day-' + d).foc, 35); assert.equal(get('day-' + d).art.length, 1, '不到 25 分沒有圖'); assert.equal(F.minutes(f, T + 9e7), 720); assert.ok(F.isOver(f, T + 9e7));
  assert.deepEqual(F.sessions(d).map(x => [x.t, x.m, x.c]), [['寫論文', 25, 'mint'], ['寫論文', 10, 'mint']]);
});
test('舊版還在跑的計時可以接著走', () => { const f = F.norm({ at: T, len: 25, task: '', art: 'cat' }); assert.equal(F.shown(f, T + M), 1440); assert.equal(F.norm(null), null); });
