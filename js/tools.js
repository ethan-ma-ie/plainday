// 今天頁的小工具、調整今天頁的視窗、GitHub 同步教學。寫法和 views.js 一樣。
import { all, get } from './store.js';
import { t, today, nice, gap, NAME } from './i18n.js';
import { BASE, TOOLS, blocks, nextDate, doses } from './rules.js';
import { CATS } from './money.js';
import { cash } from './cash.js';
import { BLOCK, I, esc, num, seq, btn, ico, adder, seg, foot } from './views.js';

const ICON = { cd: 'glass', water: 'drop', med: 'pill', shop: 'cart', tpl: 'proj', fix: 'loop', tasks: 'check', habits: 'grid', timeline: 'timer', three: 'note', daylog: 'book' };
const NAMES = { tasks: 'tasks', habits: 'habits', timeline: 'timeline', three: 'three', daylog: 'daylog' };
export const label = id => t(NAMES[id] || 'w_' + id);
const box = (id, body, add) => `<section><div class="row sp"><h2>${label(id)}</h2>${add || ''}</div>${body}</section>`, blank = `<p class="none">`;
const more = (a, name) => ico(a, 'plus', name);
export const water = () => ({ goal: num(get('tools').goal) || 8, every: num(get('tools').every) });

BLOCK.cd = d => box('cd', all('cd').map(x => ({ x, at: nextDate(x, d) })).sort((a, b) => (a.at < d) - (b.at < d) || a.at.localeCompare(b.at)).map(({ x, at }) => { const n = Math.round((new Date(at + 'T00:00') - new Date(d + 'T00:00')) / 864e5); return `<div class="t"><button class="tx" data-a="cdf" data-id="${esc(x.id)}"><span>${esc(x.t)}</span><small>${nice(at)}${x.y ? ' · ' + t('yearly') : ''}</small></button><b>${n > 0 ? t('cdLeft', { n }) : n ? t('cdPast', { n: -n }) : t('today')}</b></div>`; }).join('') || `${blank}${t('cdNone')}</p>`, more('cdf', t('cdNew')));
BLOCK.water = d => { const n = num(get('day-' + d).wat), { goal } = water(); return box('water', `<div class="wat"><div class="cups" role="img" aria-label="${t('watN', { n, goal })}">${seq(Math.min(20, Math.max(goal, n)), i => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div><span>${t('watN', { n, goal })}</span><button type="button" class="round" data-a="wat" data-d="${d}" data-n="-1" aria-label="${t('watLess')}" ${n ? '' : 'disabled'}>−</button><button type="button" class="round ink" data-a="wat" data-d="${d}" data-n="1" aria-label="${t('watMore')}">${I.plus}</button></div>`, ico('watf', 'set', t('watSet'))); };
BLOCK.med = d => box('med', doses(d).map(x => `<div class="t ${x.on ? 'done' : ''}"><button class="ck" role="checkbox" aria-checked="${x.on}" aria-label="${esc(x.s + ' ' + x.t)}" data-a="dose" data-id="${esc(x.id)}" data-d="${d}" data-s="${esc(x.s)}"></button><button class="tx" data-a="medf" data-id="${esc(x.id)}"><span>${esc(x.t)}</span><small>${esc(x.s)}</small></button></div>`).join('') || `${blank}${t('medNone')}</p>`, more('medf', t('medNew')));
BLOCK.shop = () => { const L = all('buy').sort((a, b) => num(a.ok) - num(b.ok) || num(a.at) - num(b.at)); return box('shop', L.map(x => `<div class="t ${x.ok ? 'done' : ''}" data-id="${esc(x.id)}"><button class="ck" role="checkbox" aria-checked="${!!x.ok}" aria-label="${esc(x.t)}" data-a="buy"></button><span class="tx"><span>${esc(x.t)}</span></span>${ico('kill', 'del', t('remove'), '', 'hov')}</div>`).join('') + adder('buy', 'nb', t('shopPh')), L.some(x => x.ok) ? btn('buyClear', t('shopClear')) : ''); };
BLOCK.tpl = d => box('tpl', all('tpl').sort((a, b) => num(a.at) - num(b.at)).map(x => `<div class="t" data-id="${esc(x.id)}"><button class="tx" data-a="tplf"><span>${esc(x.t)}</span><small>${esc((x.L || []).join('、'))}</small></button>${btn('tplGo', t('tplGo'), `data-d="${d}"`)}</div>`).join('') || `${blank}${t('tplNone')}</p>`, more('tplf', t('tplNew')));
BLOCK.fix = () => { const L = all('fix').sort((a, b) => num(a.day) - num(b.day)); return box('fix', L.map(x => `<div class="t"><button class="tx" data-a="fixf" data-id="${esc(x.id)}"><span>${esc(x.t)}</span><small>${t('fixDay', { n: num(x.day) })} · ${t('cat_' + x.c)}</small></button><b class="amt">${cash(num(x.amt))}</b></div>`).join('') + (L.length ? `<p class="mute" style="margin-top:8px">${t('fixSum', { n: cash(L.reduce((n, x) => n + num(x.amt), 0)) })}</p>` : `${blank}${t('fixNone')}</p>`), more('fixf', t('fixNew'))); };

/* ---------- 小視窗 ---------- */
const kill = id => id ? ico('kill', 'del', t('remove'), `data-id="${esc(id)}"`) : '', head = (form, id, title) => `<form class="f" data-form="${form}" data-id="${esc(id || '')}"><h2>${title}</h2>`;
const name = (x, ph) => `<label>${t('name')}<input id="k-t" value="${esc(x.t || '')}" placeholder="${esc(ph)}" maxlength="200" autocomplete="off" required></label>`;
export const FORM = {
  cdf: id => { const x = id ? get(id) : {}; return head('cdf', id, t(id ? 'editTask' : 'cdNew')) + name(x, t('cdPh')) + `<label>${t('date')}<input id="k-d" type="date" value="${esc(x.d || '')}" required></label><label class="row chk"><input id="k-y" type="checkbox" ${x.y ? 'checked' : ''}>${t('yearly')}</label>${foot(kill(id))}</form>`; },
  medf: id => { const x = id ? get(id) : {}; return head('medf', id, t(id ? 'editTask' : 'medNew')) + name(x, t('medPh')) + `<fieldset><legend>${t('medTimes')}</legend><div class="pair">${seq(4, i => `<input type="time" name="k-s" aria-label="${t('medTimes')} ${i + 1}" value="${esc((x.s || [])[i] || (id || i ? '' : '08:00'))}">`).join('')}</div></fieldset><p class="mute">${t('medTip')}</p>${foot(kill(id))}</form>`; },
  tplf: id => { const x = id ? get(id) : {}; return head('tplf', id, t(id ? 'editTask' : 'tplNew')) + name(x, t('tplPh')) + `<label>${t('tplList')}<textarea id="k-l" rows="6" placeholder="${esc(t('tplListPh'))}" required>${esc((x.L || []).join('\n'))}</textarea></label>${foot(kill(id))}</form>`; },
  fixf: id => { const x = id ? get(id) : { c: 'home', day: 1 }; return head('fixf', id, t(id ? 'editTask' : 'fixNew')) + name(x, t('fixPh')) + `<div class="pair"><label>${t('amount')}<input id="k-a" inputmode="decimal" value="${esc(x.amt || '')}" required></label><label>${t('fixOn')}<select id="k-n">${seq(31, i => `<option ${num(x.day) === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join('')}</select></label></div><label>${t('category')}<select id="k-c">${CATS.map(c => `<option value="${c}" ${x.c === c ? 'selected' : ''}>${t('cat_' + c)}</option>`).join('')}</select></label><p class="mute">${t('fixTip')}</p>${foot(kill(id))}</form>`; },
  watf: () => { const w = water(); return head('watf', '', t('watSet')) + `<div class="pair"><label>${t('watGoal')}<input id="k-g" type="number" min="1" max="20" value="${w.goal}" required></label><label>${t('watEvery')}<select id="k-e">${[0, 1, 2, 3].map(n => `<option value="${n}" ${n === w.every ? 'selected' : ''}>${n ? t('hourN', { n }) : t('off')}</option>`).join('')}</select></label></div><p class="mute">${t('watTip')}</p>${foot()}</form>`; },
};
/** 調整今天頁:開關和順序。 */
export function arrange() {
  const on = blocks(), off = [...BASE, ...TOOLS].filter(x => !on.includes(x));
  const row = (id, i) => `<div class="ar" data-m="${id}">${I[ICON[id]]}<span><b>${label(id)}</b><small>${t('wd_' + id)}</small></span>${i < 0 ? '' : ico('up', 'up', t('moveUp') + ' ' + label(id), `data-m="${id}" ${i ? '' : 'disabled'}`) + ico('down', 'down', t('moveDown') + ' ' + label(id), `data-m="${id}" ${i < on.length - 1 ? '' : 'disabled'}`)}${id === 'tasks' ? '<span class="sw0"></span>' : `<button type="button" class="tog" role="switch" aria-checked="${i >= 0}" aria-label="${label(id)}" data-a="block" data-m="${id}"></button>`}</div>`;
  return `<div class="f"><h2 tabindex="-1" autofocus>${t('arrange')}</h2><div><h3>${t('shownNow')}</h3>${on.map(row).join('')}</div>${off.length ? `<div><h3>${t('canAdd')}</h3>${off.map(x => row(x, -1)).join('')}</div>` : ''}<div class="row sp">${btn('blockReset', t('resetLook'))}${btn('close', t('done'), '', 'ink')}</div></div>`;
}
/** 第一次打開和「加減功能」裡的小工具,收起來放,想看再打開。 */
export const toolPicks = () => { const on = blocks(); return `<details class="mt"><summary>${t('moreTools')}</summary><div class="picks">${TOOLS.map(k => `<label><input type="checkbox" name="wg" value="${k}" ${on.includes(k) ? 'checked' : ''}>${I[ICON[k]]}<span><b>${label(k)}</b><small>${t('wd_' + k)}</small></span></label>`).join('')}</div></details>`; };

/* ---------- 同步教學 ---------- */
export const TOKEN = `https://github.com/settings/tokens/new?scopes=gist&description=${NAME}`;
export const syncGuide = () => `<div class="f"><h2 tabindex="-1" autofocus>${t('syHow')}</h2><p class="mute">${t('syOnce')}</p><ol>${[1, 2, 3, 4].map(i => `<li>${t('sy_' + i)}</li>`).join('')}</ol><h3>${t('syNote')}</h3><ul>${['syPass', 'syToken', 'syEnd', 'syPhoto'].map(k => `<li>${t(k)}</li>`).join('')}</ul><h3>${t('syWhere')}</h3><p class="mute">${t('syWhereL')}</p><h3>${t('syBk')}</h3><p class="mute">${t('syBkL')}</p><div class="row sp">${btn('close', t('done'))}<a class="btn ink" href="${TOKEN}" target="_blank" rel="noopener">${t('gistToken')}</a></div></div>`;
