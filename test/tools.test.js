import test from 'node:test'; import assert from 'node:assert/strict';
import { all, get, put, patch, del, upsert } from '../js/store.js';
import { BASE, TOOLS, blocks, uses, withBlock, moveBlock, nextDate, startFix, runFixed, doses, thirsty, spent } from '../js/rules.js';
test('今天頁:預設和原本一樣,開關和移動', () => {
  assert.deepEqual(blocks(), BASE); let L = withBlock(BASE, 'cd', 1); assert.deepEqual(L, ['tasks', 'habits', 'cd', 'timeline', 'three', 'daylog']); L = withBlock(L, 'water', 1); assert.deepEqual(L.slice(0, 4), ['tasks', 'habits', 'cd', 'water']);
  assert.deepEqual(withBlock(withBlock(L, 'cd', 0), 'water', 0), BASE); assert.deepEqual(withBlock(L, 'tasks', 0), L); assert.deepEqual(moveBlock(BASE, 'tasks', -1), BASE); assert.deepEqual(moveBlock(BASE, 'habits', -1).slice(0, 2), ['habits', 'tasks']); assert.deepEqual(BASE.length, 5);
  for (const k of TOOLS) assert.ok(withBlock(['tasks'], k, 1).includes(k)); upsert('menu', { k: 'menu', L: ['money'], B: ['junk', 'water', 'water'] }); assert.deepEqual(blocks(), ['tasks', 'water']); assert.deepEqual(get('menu').L, ['money']); upsert('menu', { k: 'menu', B: null }); assert.deepEqual(blocks(), BASE);
});
test('倒數日:每年重複、2/29', () => { assert.equal(nextDate({ d: '2020-03-01', y: 1 }, '2026-12-29'), '2027-03-01'); assert.equal(nextDate({ d: '2020-12-29', y: 1 }, '2026-12-29'), '2026-12-29'); assert.equal(nextDate({ d: '2024-02-29', y: 1 }, '2026-01-01'), '2026-02-28'); assert.equal(nextDate({ d: '2020-03-01' }, '2026-12-29'), '2020-03-01'); });
test('固定支出:到期才記、只記一次、刪了不會再出現、小月排最後一天', () => {
  put('f1', { k: 'fix', t: '房租', amt: 8000, day: 31, c: 'home', m: startFix(31, '2026-01-15') }); assert.equal(runFixed('2026-01-31'), 0, '沒開就不記'); upsert('menu', { k: 'menu', B: ['tasks', 'fix'] }); assert.ok(uses('fix'));
  assert.equal(runFixed('2026-01-30'), 0); assert.equal(runFixed('2026-01-31'), 1); assert.equal(runFixed('2026-01-31'), 0); assert.equal(runFixed('2026-03-05'), 1); assert.deepEqual(all('exp').map(x => x.d).sort(), ['2026-01-31', '2026-02-28']); assert.equal(spent('2026-01-01', '2026-02-31').out, 16000);
  const gone = all('exp')[0].id; del(gone); patch('f1', { m: '2025-12' }); assert.equal(runFixed('2026-03-05'), 0); assert.ok(!all('exp').some(x => x.id === gone)); assert.equal(startFix(5, '2026-01-05'), '2025-12', '當天新增,當天就記'); assert.equal(startFix(5, '2026-01-09'), '2026-01'); assert.equal(startFix(5, '2026-01-02'), '2025-12');
});
test('吃藥和喝水', () => {
  put('m1', { k: 'med', t: '維他命', s: ['20:00', '08:00'], tk: { '2026-01-01 08:00': 1 } }); assert.deepEqual(doses('2026-01-01').map(x => [x.s, x.on]), [['08:00', true], ['20:00', false]]); assert.ok(!doses('2026-01-02').some(x => x.on));
  const at = h => new Date(2026, 0, 1, h), ago = (h, n) => +at(h) - n * 36e5; assert.ok(thirsty(3, 8, 2, ago(12, 2), at(12))); assert.ok(!thirsty(3, 8, 2, ago(12, 1), at(12))); assert.ok(!thirsty(8, 8, 2, 0, at(12))); assert.ok(!thirsty(0, 8, 0, 0, at(12))); assert.ok(!thirsty(0, 8, 1, 0, at(8))); assert.ok(!thirsty(0, 8, 1, 0, at(21)));
});
