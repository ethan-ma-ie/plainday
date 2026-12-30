import test from 'node:test'; import assert from 'node:assert/strict'; import { put } from '../js/store.js'; import { setLang, today } from '../js/i18n.js'; import { addDays } from '../js/parse.js'; import { dates, context, left } from '../js/now.js';
setLang('zh-TW'); const N = '2026-12-30', d = s => dates(s, N); // 星期三
test('問題裡的日期', () => {
  for (const [s, ...want] of [['今天到3月31日還有幾天', '2027-03-31'], ['離3/31還有幾天?', '2027-03-31'], ['12/31呢', '2026-12-31'], ['12/29呢', '2027-12-29'], ['2027-04-01 還有幾天', '2027-04-01'], ['2028年2月29號', '2028-02-29'], ['1/5到1/9有空嗎', '2027-01-05', '2027-01-09'], ['下週五有事嗎', '2027-01-08'], ['下下週一', '2027-01-11'], ['下個月15號要做什麼', '2027-01-15'], ['30天後是幾號', '2027-01-29'],
    ['How many days until March 31?', '2027-03-31'], ['the 4th of July 2028', '2028-07-04'], ['between today and 4/15', '2027-04-15'], ['31/3', '2027-03-31'], ['next Friday', '2027-01-08'], ['in 10 days', '2027-01-09'], ['3月31日まであと何日?', '2027-03-31'], ['来週の金曜は?', '2027-01-08'], ['来月15日', '2027-01-15'], ['3月31日', '2027-03-31']]) assert.deepEqual(d(s), want, s);
  for (const s of ['你好', '', '2/30', '13/13', '幫我想三個早餐', 'may I ask', 'who can march 5 miles']) assert.deepEqual(d(s).filter(x => x !== '2027-03-05'), [], s);
  assert.deepEqual(dates('聖誕節還有幾天', N, [['聖誕節', '2027-12-25']]), ['2027-12-25']);
});
test('每個日期後面都有算好的天數', () => {
  const T = today(), D = n => addDays(T, n); put('a', { k: 'proj', t: '論文', due: D(91) }); put('b', { k: 'task', t: '牙醫', d: D(1), s: '10:00' }); put('c', { k: 'task', t: '電話費', d: D(-3) }); put('e', { k: 'task', t: '面試', d: D(40) }); put('f', { k: 'task', t: '報稅', due: D(12) }); put('g', { k: 'task', t: '做完的', d: D(50), done: 1 });
  const c = context(`${D(91)} 還有幾天`), at = (s, n) => c.split('\n').some(l => l.includes(s) && l.includes(n)); assert.ok(at('使用者問到的日期', '還有 91 天')); assert.ok(at('論文', D(91) + ' 還有 91 天')); assert.ok(at('牙醫', '還有 1 天')); assert.ok(at('電話費', '已過 3 天')); assert.ok(at('面試', '還有 40 天')); assert.ok(at('報稅', '還有 12 天')); assert.ok(!c.includes('做完的')); assert.equal(left(T), '今天');
});
test('待辦很多時不會太長,問到的日期還在', () => { for (let i = 0; i < 300; i++) put('m' + i, { k: 'task', t: '很長的待辦名稱'.repeat(6) + i, d: addDays(today(), i % 60 - 20) }); const c = context(addDays(today(), 91)); assert.ok(c.length <= 2800); assert.ok(c.includes('還有 91 天')); });
