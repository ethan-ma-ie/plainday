import test from 'node:test'; import assert from 'node:assert/strict';
import { S, all, get, put, patch, del, group, back, backup, restore, absorb } from '../js/store.js'; import { occurs, apply, newTask, toggle, isDone, deadlines, progress, streak } from '../js/rules.js'; import { iso, addDays } from '../js/parse.js';
const T = iso(new Date());
test('重複的待辦', () => {
  assert.ok(occurs({ d: '2026-01-31', rep: 'monthly' }, '2026-02-28')); assert.ok(occurs({ d: '2026-01-31', rep: 'monthly' }, '2026-03-31')); assert.ok(!occurs({ d: '2026-01-31', rep: 'monthly' }, '2026-03-28')); assert.ok(!occurs({ d: '2026-01-02', rep: 'weekday' }, '2026-01-03')); assert.ok(occurs({ d: '2026-01-02', rep: 'weekly' }, '2026-01-09')); assert.ok(!occurs({ d: '2026-01-02', rep: 'daily' }, '2026-01-01'));
  const id = newTask({ t: '吃藥', d: T, rep: 'daily' }); toggle(id, T); assert.ok(isDone(get(id), T)); assert.ok(!isDone(get(id), addDays(T, 1))); toggle(id, T); assert.ok(!isDone(get(id), T)); del(id);
});
test('AI 的動作:正常的會做,亂來的會跳過', () => {
  const n = apply([{ op: 'add', kind: 'task', title: '開會', date: T, start: '15:00', end: '25:99' }, { op: 'add', kind: 'project', title: '論文', steps: ['大綱'] }, { op: 'delete', id: 'no-such' }, { op: 'update', id: 'no-such', set: { title: 'x' } }, null, 'junk', { op: 'format-disk' }, { op: 'add', kind: 'task', title: '' }]); assert.equal(n, 2);
  const x = all('task')[0], p = all('proj')[0]; assert.deepEqual([x.s, x.e], ['15:00', null]); assert.equal(apply([{ op: 'update', id: x.id, set: { done: true, project: p.id, due: T, start: 'soon' } }]), 1); assert.equal(get(x.id).done, true); assert.equal(get(x.id).p, p.id); assert.equal(get(x.id).s, null);
  apply([{ op: 'steps', id: p.id, add: ['寫第一章'], done: ['大綱'] }]); assert.equal(progress(get(p.id)), 50); assert.equal(apply('nope'), 0); assert.equal(apply([{ op: 'update', id: p.id, set: 5 }]), 0);
});
test('復原會把一整步退回去', () => { const before = JSON.stringify([...S]); group(() => { newTask({ t: 'a', d: T }); newTask({ t: 'b', d: T }); patch(all('proj')[0].id, { t: '改名' }); }); assert.equal(all('proj')[0].t, '改名'); assert.ok(back()); assert.equal(all('proj')[0].t, '論文'); assert.equal(S.size, JSON.parse(before).length); });
test('期限和連續天數', () => { const id = newTask({ t: '繳費', d: null, due: addDays(T, 3) }); assert.ok(deadlines(T).some(x => x.id === id)); assert.ok(!deadlines(T, 2).some(x => x.id === id)); assert.equal(streak({ days: { [T]: 1, [addDays(T, -1)]: 1, [addDays(T, -3)]: 1 } }, T), 2); assert.equal(streak({ days: { [addDays(T, -1)]: 1 } }, T), 1); });
test('備份可以匯回來,舊版資料也讀得進去,壞檔會拒絕', () => {
  const b = backup(), n = S.size; for (const id of [...S.keys()]) del(id); assert.equal(S.size, 0); restore(b); assert.equal(S.size, 0, '刪除比備份新,所以不會復活');
  assert.equal(restore(JSON.stringify({ 'p-a': { k: 'proj', t: '舊專案', steps: [] }, pc: { k: 'pc' }, bad: 5 })), 1); assert.equal(get('p-a').t, '舊專案'); assert.ok(n > 0);
  for (const x of ['', '[]', '{}', '{"a":1}', 'null']) assert.throws(() => restore(x));
});
test('從別台收到的紀錄會更新畫面用的資料', () => { const far = Date.now() + 5; const r = absorb({ 't-z': { d: { k: 'task', t: 'from phone', d: T }, t: { k: far, t: far, d: far } } }); assert.equal(get('t-z').t, 'from phone'); assert.equal(r.forB, true); });
