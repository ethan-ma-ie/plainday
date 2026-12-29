import test from 'node:test'; import assert from 'node:assert/strict'; import { setRec, patchRec, delRec, mergeRec, mergeAll, alive } from '../js/merge.js';
const base = setRec(null, { k: 'day', d: '2026-01-01', diary: 'a', days: { x: 1 } }, 10);
test('兩台改不同欄位,兩邊都留下', () => { const a = patchRec(base, { diary: 'phone' }, 20), b = patchRec(base, { r1: 'laptop', days: { y: 1 } }, 21), m = mergeRec(a, b); assert.deepEqual(m.d, { k: 'day', d: '2026-01-01', diary: 'phone', days: { x: 1, y: 1 }, r1: 'laptop' }); assert.deepEqual(mergeRec(b, a).d, m.d); });
test('同一欄位,較新的贏', () => { const a = patchRec(base, { diary: 'old' }, 20), b = patchRec(base, { diary: 'new' }, 30); assert.equal(mergeRec(a, b).d.diary, 'new'); assert.equal(mergeRec(b, a).d.diary, 'new'); });
test('同一毫秒的衝突,兩台會得到一樣的結果', () => { const a = patchRec(base, { diary: 'p' }, 20), b = patchRec(base, { diary: 'q' }, 20); assert.deepEqual(mergeRec(a, b), mergeRec(b, a)); });
test('刪除會傳過去,刪除後才改的會回來', () => { const gone = delRec(base, 20); assert.equal(alive(mergeRec(base, gone)), false); assert.equal(alive(mergeRec(patchRec(base, { diary: 'late' }, 30), gone)), true); });
test('拿掉的欄位不會復活', () => { const a = setRec(base, { k: 'day', d: '2026-01-01' }, 20); assert.equal('diary' in mergeRec(a, base).d, false); });
test('一樣的內容不會一直來回上傳', () => { const r = mergeAll({ a: base }, { a: base }); assert.deepEqual([r.forA, r.forB], [[], false]); });
test('九十天前的刪除記號會清掉', () => { const r = mergeAll({ a: delRec(base, 20) }, { a: delRec(base, 20) }, 20 + 91 * 864e5); assert.deepEqual(Object.keys(r.out), []); assert.equal(r.forB, true); assert.deepEqual(r.forA, []); });
test('隨機操作,三台不管合併順序,結果都一樣', () => {
  let seed = 7; const rnd = n => (seed = seed * 48271 % 2147483647) % n;
  for (let k = 0; k < 300; k++) { const R = [0, 1, 2].map(() => ({ a: base })); for (let i = 0; i < 12; i++) { const who = R[rnd(3)], ts = 11 + rnd(9), o = rnd(4); who.a = o === 0 ? delRec(who.a, ts) : o === 1 ? setRec(who.a, { k: 'day', diary: 's' + rnd(5) }, ts) : patchRec(who.a, o === 2 ? { diary: 'v' + rnd(5) } : { days: { ['d' + rnd(3)]: rnd(2) } }, ts); } const j = ids => ids.reduce((m, i) => mergeAll(m, R[i], 100).out, {}), norm = x => { const s = o => o && typeof o === 'object' ? Object.fromEntries(Object.entries(o).sort().map(([a, b]) => [a, s(b)])) : o; return JSON.stringify(s(x)); }; assert.equal(norm(j([0, 1, 2])), norm(j([2, 0, 1]))); }
});
