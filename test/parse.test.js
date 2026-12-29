import test from 'node:test'; import assert from 'node:assert/strict'; import { quick, many } from '../js/parse.js';
const T = '2026-12-29'; // 星期二
const zh = [['明天下午三點半開會', '2026-12-30', '15:30', '開會'], ['後天早上10點去看牙醫', '2026-12-31', '10:00', '去看牙醫'], ['下週一晚上八點到九點半跑步', '2027-01-04', '20:00', '跑步'], ['1月5日交論文', '2027-01-05', null, '交論文'], ['提醒我今晚九點倒垃圾', '2026-12-29', '21:00', '倒垃圾'], ['每天早上七點吃維他命', '2026-12-29', '07:00', '吃維他命'], ['每週三下午兩點 meeting', '2026-12-30', '14:00', 'meeting'], ['週五交作業', '2027-01-01', null, '交作業'], ['中午12點吃飯', '2026-12-29', '12:00', '吃飯'], ['明天早上買早餐', '2026-12-30', null, '早上買早餐'], ['三天後 14:20 剪頭髮', '2027-01-01', '14:20', '剪頭髮'], ['12/30 9:00-10:30 改論文', '2026-12-30', '09:00', '改論文'], ['明天 15：30，開會。', '2026-12-30', '15:30', '開會'], ['花時間讀書', '2026-12-29', null, '花時間讀書'],
  ['后天下午两点开会', '2026-12-31', '14:00', '开会'], ['下周一早上九点交报告', '2027-01-04', '09:00', '交报告'], ['这周五看电影', '2027-01-01', null, '看电影']];
const en = [['Meeting tomorrow at 3:30pm', '2026-12-30', '15:30', 'Meeting'], ['call mom tonight at 8', '2026-12-29', '20:00', 'Call mom'], ['dentist next monday 10am', '2027-01-04', '10:00', 'Dentist'], ['submit report on Jan 5', '2027-01-05', null, 'Submit report'], ['gym friday 6-7:30pm', '2027-01-01', '18:00', 'Gym'], ['lunch 11am to 1pm', '2026-12-29', '11:00', 'Lunch'], ['take vitamins every day at 7am', '2026-12-29', '07:00', 'Take vitamins'], ['buy milk', '2026-12-29', null, 'Buy milk'], ['remind me to pay rent in 3 days', '2027-01-01', null, 'Pay rent'], ['call 12 people', '2026-12-29', null, 'Call 12 people'], ['buy sun cream', '2026-12-29', null, 'Buy sun cream'], ['market 5 apples', '2026-12-29', null, 'Market 5 apples']];
for (const [t, d, s, n] of [...zh, ...en]) test('quick: ' + t, () => { const r = quick(t, T, 1); assert.ok(r); assert.deepEqual([r.d, r.s, r.t], [d, s, n]); });
for (const t of ['把明天的會議改到後天', '今天寫日記說很累', '明天開會然後後天交報告', '明天要做什麼？', 'move the meeting to friday', 'what do I have tomorrow?', '13月40日開會', '删除明天的会议']) test('left for AI: ' + t, () => assert.equal(quick(t, T, 1), null));
test('time ranges', () => { assert.equal(quick('下週一晚上八點到九點半跑步', T).e, '21:30'); assert.equal(quick('gym friday 6-7:30pm', T).e, '19:30'); assert.equal(quick('lunch 11am to 1pm', T).e, '13:00'); });
test('several things in one sentence', () => {
  const f = x => many(x, T, 1)?.map(r => [r.d, r.s, r.t]);
  assert.deepEqual(f('明天下午三點開會，四點去銀行，然後後天交報告'), [['2026-12-30', '15:00', '開會'], ['2026-12-30', '16:00', '去銀行'], ['2026-12-31', null, '交報告']]);
  assert.deepEqual(f('dentist tomorrow at 9am, buy milk'), [['2026-12-30', '09:00', 'Dentist, buy milk']]);
  assert.deepEqual(f('dentist tomorrow at 9am then call mom at 2pm'), [['2026-12-30', '09:00', 'Dentist'], ['2026-12-30', '14:00', 'Call mom']]);
  assert.equal(f('把會議改到後天，然後買牛奶'), undefined);
});
