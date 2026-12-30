import test from 'node:test'; import assert from 'node:assert/strict';
globalThis.location = { hash: '', origin: '' }; globalThis.matchMedia = () => ({ matches: false, addEventListener() {} });
const { put } = await import('../js/store.js'), { find } = await import('../js/find.js');
put('a', { k: 'task', t: '牙醫', note: '帶健保卡', d: '2026-12-31' }); put('b', { k: 'task', t: '看牙醫', d: '2026-01-01' }); put('c', { k: 'proj', t: '搬家', steps: [{ t: '找牙醫附近的房子' }] }); put('d', { k: 'exp', t: 'Coffee', amt: 65, d: '2026-12-30' }); put('day-2026-12-01', { k: 'day', d: '2026-12-01', diary: '下雨' }); put('e', { k: 'memo', t: '下雨天的清單' });
test('標題開頭符合的排最前,內容符合的排最後', () => assert.deepEqual(find('牙醫', '2026-12-30').map(x => x.id), ['a', 'b', 'c']));
test('備註、大小寫、全形都找得到,多個字要全部符合', () => { assert.equal(find('健保', '2026-12-30')[0].id, 'a'); assert.equal(find('ＣＯＦＦＥＥ', '2026-12-30')[0].id, 'd'); assert.equal(find('牙醫 健保', '2026-12-30').length, 1); assert.equal(find('牙醫 咖啡', '2026-12-30').length, 0); assert.equal(find('  ', '2026-12-30').length, 0); });
test('日記和筆記分得開', () => assert.deepEqual(find('下雨', '2026-12-30').map(x => x.type).sort(), ['day', 'note']));
