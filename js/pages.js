// 記帳、專注、筆記本三頁,還有它們的小視窗。寫法和 views.js 一樣。
import { LS, all, get } from './store.js';
import { addDays, pad } from './parse.js';
import { t, lang, fmt, today, hm, nice, wd, ago } from './i18n.js';
import { NOTES, spent, weekStart, tasksOn, isDone } from './rules.js';
import * as focus from './focus.js';
import { CATS, code39, okCode } from './money.js';
import { NAMES, TINTS, doodle } from './doodles.js';
import { CURS, cur, cash } from './cash.js';
import { V, I, ui, esc, num, seq, btn, ico, adder, bar, seg, tog, none, foot, has } from './views.js';
import * as ai from './ai.js';

/* ---------- 記帳 ---------- */
const span = d => [d.slice(0, 7) + '-01', d.slice(0, 7) + '-31'], prev = d => addDays(d.slice(0, 7) + '-01', -1);
V.money = () => {
  const d = ui.d, m = spent(...span(d)), was = spent(...span(prev(d))), w = get('wallet'), left = num(w.budget) - m.out, days = [...new Set(m.list.map(x => x.d))].sort().reverse();
  const row = x => `<div class="t" data-id="${esc(x.id)}" data-d="${esc(x.d)}" data-one="1"><button class="tx" data-a="sedit"><span>${esc(x.t || t('cat_' + x.c))}</span><small>${[t(x.inc ? 'income' : 'cat_' + x.c), x.shop && x.shop !== x.t && x.shop, x.inv && t('invoice')].filter(Boolean).map(esc).join(' · ')}</small></button><b class="${x.inc ? '' : 'amt'}">${x.inc ? '+' : ''}${cash(num(x.amt))}</b></div>`;
  return `<header class="row sp"><h1>${fmt(span(d)[0], { year: 'numeric', month: 'long' })}</h1><div class="row">${ico('step', 'l', t('back'), 'data-n="-1"')}${btn('day', t('thisMonth'), 'data-n="0"')}${ico('step', 'r', t('forward'), 'data-n="1"')}</div></header>
<div class="sum"><div><small>${t('spent')}</small><strong>${cash(m.out)}</strong><p class="mute">${[m.inc && t('incomeN', { n: cash(m.inc) }), was.out && t(m.out > was.out ? 'moreThan' : 'lessThan', { n: cash(Math.abs(m.out - was.out)) })].filter(Boolean).join(' · ')}</p></div>${doodle('icecream', 'mid', 'plain')}</div>
${num(w.budget) ? `${bar(100 * m.out / num(w.budget))}<p class="mute" style="margin-top:6px">${left >= 0 ? t('budgetLeft', { n: cash(left), b: cash(num(w.budget)) }) : t('budgetOver', { n: cash(-left), b: cash(num(w.budget)) })}</p>` : ''}
${adder('spend', 'nx', t('spendPh'))}
<div class="row" style="margin-top:12px">${btn('snew', I.plus + t('newSpend'), '', 'ink')}${cur() === 'TWD' ? btn('carrier', I.code + t('carrier')) + btn('invform', I.file + t('importInv')) + ('BarcodeDetector' in globalThis ? `<label class="btn">${I.scan}${t('scanInv')}<input type="file" id="qf" accept="image/*" capture="environment" hidden></label>` : '') : ''}${btn('wallet', I.set + t('moneySet'))}</div>
<div class="two"><section><h2>${t('byDay')}</h2>${days.map(x => { const L = m.list.filter(v => v.d === x).sort((a, b) => num(b.at) - num(a.at)); return `<div class="dayh"><span>${nice(x)}</span><span>${cash(L.reduce((n, v) => n + (v.inc ? 0 : num(v.amt)), 0))}</span></div>${L.map(row).join('')}`; }).join('') || none(t('noSpend'), 'cup')}</section>
<section><h2>${t('byCat')}</h2>${CATS.filter(c => m.cats[c]).sort((a, b) => m.cats[b] - m.cats[a]).map(c => `<div class="cat"><span>${t('cat_' + c)}</span><b>${cash(m.cats[c])}</b>${bar(100 * m.cats[c] / m.out)}</div>`).join('') || `<p class="none">${t('noCat')}</p>`}</section></div>`;
};
export function spendForm(id) {
  const x = id ? get(id) : { t: '', amt: '', d: ui.d, c: '' }; return `<form class="f" data-form="sedit" data-id="${esc(id || '')}"><h2>${t(id ? 'editSpend' : 'newSpend')}</h2><label>${t('item')}<input id="s-t" value="${esc(x.t)}" autocomplete="off"></label><div class="pair"><label>${t('amount')}<input id="s-a" inputmode="decimal" value="${esc(x.amt)}" required></label><label>${t('date')}<input id="s-d" type="date" value="${esc(x.d)}" required></label><label>${t('type')}<select id="s-i"><option value="">${t('expense')}</option><option value="1" ${x.inc ? 'selected' : ''}>${t('income')}</option></select></label><label>${t('category')}<select id="s-c">${id ? '' : `<option value="">${t('catAuto')}</option>`}${CATS.map(c => `<option value="${c}" ${x.c === c ? 'selected' : ''}>${t('cat_' + c)}</option>`).join('')}</select></label></div>
${x.inv ? `<div class="ai" style="margin:0"><small>${esc(x.shop || '')} ${esc(x.inv)}</small>${(x.it || []).map(i => `<div class="li"><span>${esc(i[0])}</span><span>${cash(num(i[1]))}</span></div>`).join('')}</div>` : ''}${foot(id ? ico('kill', 'del', t('remove'), `data-id="${esc(id)}"`) : '')}</form>`;
}
export function walletForm(focus) {
  const w = get('wallet'), c = cur(); return `<form class="f" data-form="wallet"><h2>${t('moneySet')}</h2><label>${t('budget')}<input id="w-b" inputmode="decimal" value="${esc(w.budget || '')}" placeholder="${t('budgetPh')}"></label><label>${t('currency')}<select id="w-c">${CURS.map(k => `<option ${k === c ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
${c === 'TWD' ? `<label>${t('carrierCode')}<input id="w-k" value="${esc(w.code || '')}" placeholder="/ABC1234" maxlength="8" autocapitalize="characters" autocomplete="off" spellcheck="false" ${focus ? 'autofocus' : ''}></label><p class="mute">${t('carrierTip')}</p>` : ''}${foot()}</form>`;
}
export const carrierCard = () => { const c = get('wallet').code; return `<div class="f"><h2>${t('carrier')}</h2><div class="card">${code39(c)}<b>${esc(c)}</b></div><p class="mute">${t('carrierShow')}</p><div class="row sp">${btn('wallet', t('change'), 'data-focus="1"')}${btn('close', t('done'), '', 'ink')}</div></div>`; };
export const invoiceForm = () => `<div class="f"><h2>${t('importInv')}</h2><ol><li><a href="https://www.einvoice.nat.gov.tw/" target="_blank" rel="noopener">${t('inv1')}</a></li><li>${t('inv2')}</li><li>${t('inv3')}</li></ol><p class="mute">${t('invTip')}</p>${ui.hello?.mine ? `${tog('dl', LS.get('dl', 0), t('autoInv'))}<p class="mute">${t('autoInvTip')}</p>` : ''}<div class="row sp">${btn('close', t('cancel'))}<label class="btn ink">${t('pickFile')}<input type="file" id="if" accept=".csv,.txt,text/csv,text/plain" multiple hidden></label></div></div>`;

/* ---------- 專注 ---------- */
export const clock = s => (s >= 3600 ? Math.floor(s / 3600) + ':' : '') + pad(Math.floor(s % 3600 / 60)) + ':' + pad(Math.floor(s % 60));
export const nextArt = () => NAMES[all('day').reduce((n, x) => n + (x.art?.length || 0), 0) % NAMES.length];
export const running = () => focus.norm(LS.get('focus', null));
/** 可以直接點的待辦:今天的、沒排日期的、過期還沒做的。 */
export const openTasks = () => { const d = today(); return [...tasksOn(d).filter(x => !isDone(x, d)), ...all('task').filter(x => !x.done && !x.rep && (!x.d || x.d < d))].filter((x, i, L) => L.findIndex(y => y.t === x.t) === i); };
const live = f => `<div class="fs" data-tint="${esc(f.tint)}"><div class="row sp">${btn('go', I.down + t('focusHide'), `data-d="${today()}"`)}<small id="fnow"></small></div>
<div class="fo live"><h1>${esc(f.t || t('focusing'))}</h1><div id="fart">${doodle(f.art, 'big faint', f.tint)}${doodle(f.art, 'big part', f.tint)}</div><div class="clock" id="fclock" role="timer">${clock(focus.shown(f))}</div><p id="finfo"></p><div class="row">${btn(f.on ? 'fpause' : 'fresume', t(f.on ? 'pause' : 'resume'), '', 'wide')}${btn('fstop', t(f.len ? 'endEarly' : 'finish'), '', 'ink wide')}</div></div></div>`;
V.focus = () => {
  const f = running(); if (f) return live(f);
  const up = LS.get('focusUp', 0), len = LS.get('focusLen', 25), tint = LS.get('focusTint', 'plain'), D = get('day-' + today()), a = weekStart(today()), wk = seq(7, i => addDays(a, i)), mins = d => num(get('day-' + d).foc), top = Math.max(60, ...wk.map(mins)), open = openTasks(), L = focus.sessions(today());
  return `<header><h1>${t('focus')}</h1></header><form class="f fset" data-form="focus" data-tint="${esc(tint)}"><div class="fl">
<label>${t('focusOn')}<input id="ft" value="${esc(ui.ft)}" placeholder="${t('focusPh')}" maxlength="120" autocomplete="off"></label>
${open.length ? `<div class="row fpk" role="group" aria-label="${t('tasks')}">${open.slice(0, 6).map(x => `<button type="button" class="btn" data-a="fpick" data-id="${esc(x.id)}" aria-pressed="${ui.ft === x.t}"><span>${esc(x.t)}</span></button>`).join('')}</div>` : ''}
<label class="row chk"><input id="fadd" type="checkbox" ${ui.fadd ? 'checked' : ''}>${t('focusAdd')}</label>
<div><small>${t('color')}</small><div class="row dots">${TINTS.map(n => `<button type="button" data-a="ftint" data-m="${n}" data-tint="${n}" aria-pressed="${n === tint}" aria-label="${t('tint_' + n)}" title="${t('tint_' + n)}"></button>`).join('')}</div></div>
<div><small>${t('focusMode')}</small><div>${seg('fmode', [[0, t('modeDown')], [1, t('modeUp')]], up)}</div><p class="mute" style="margin-top:6px">${t(up ? 'modeUpTip' : 'modeDownTip')}</p></div>
${up ? '' : `<div class="row">${[15, 25, 45, 60].map(n => btn('flen', t('minN', { n }), `data-m="${n}" aria-pressed="${n === len}"`)).join('')}<label class="fmin"><input id="fmin" type="number" inputmode="numeric" min="1" max="600" value="${len}" aria-label="${t('focusMin')}"><span>${t('minUnit')}</span></label></div>`}
</div><div class="fgo">${doodle(nextArt(), 'big', tint)}<div class="clock" id="fshow" aria-hidden="true">${clock(up ? 0 : len * 60)}</div><button class="btn ink wide">${t('begin')}</button></div></form>
<div class="two"><section><h2>${t('focusToday')}</h2>${L.map(x => `<div class="t"><i class="dot" data-tint="${esc(x.c)}"></i><span class="tx"><span>${esc(x.t || t('focus'))}</span><small>${hm(new Date(x.at))}</small></span><b class="amt">${t('minN', { n: num(x.m) })}</b></div>`).join('') || `<p class="none">${t('noFocus')}</p>`}${D.art?.length ? `<div class="gal" style="margin-top:16px">${D.art.map(n => doodle(n, 'mid')).join('')}</div>` : ''}</section><section><div class="row sp"><h2>${t('thisWeek')}</h2><small>${t('minN', { n: wk.reduce((n, d) => n + mins(d), 0) })}</small></div><div class="wkb">${wk.map(d => `<div title="${t('minN', { n: mins(d) })}"><i style="height:${100 * mins(d) / top}%"></i><span>${wd(d)}</span></div>`).join('')}</div></section></div>`;
};

/* ---------- 筆記本 ---------- */
const OWN = { memo: 'pencil', quote: 'star', decision: 'sign', insight: 'bulb' };
export const book = id => NOTES.includes(id) ? { id, t: t(id), art: OWN[id] } : { id, ...get(id) };
export const inBook = id => NOTES.includes(id) ? all(id) : all('note').filter(x => x.b === id);
const coverOf = b => `<button class="bk" data-a="obook" data-m="${esc(b.id)}"><span class="cov" ${b.tint ? `data-tint="${esc(b.tint)}"` : ''}>${doodle(b.art, 'draw')}</span><b>${esc(b.t)}</b><small>${t('notesN', { n: inBook(b.id).length })}</small></button>`;
V.notes = () => {
  if (!ui.note || (!NOTES.includes(ui.note) && !get(ui.note).k)) {
    const q = ui.q, hit = q ? [...NOTES, ...all('book').map(b => b.id)].flatMap(id => inBook(id).filter(x => has(x, q)).map(x => [x, id])) : [];
    return `<header class="row sp"><h1>${t('notes')}</h1>${btn('nbook', t('newBook'), '', 'ink')}</header><div class="add"><input id="nq" type="search" data-q aria-label="${t('search')}" placeholder="${t('searchAll')}" value="${esc(q)}"></div>
${q ? `<div style="margin-top:18px">${hit.map(([x, id]) => `<article class="nt"><button class="tx" data-a="obook" data-m="${esc(id)}"><p>${esc(x.t)}</p><small>${esc(book(id).t)}</small></button></article>`).join('') || `<p class="none">${t('noMatch')}</p>`}</div>` : `<div class="shelf">${NOTES.map(k => coverOf(book(k))).join('')}${all('book').sort((a, b) => num(a.at) - num(b.at)).map(coverOf).join('')}</div>`}`;
  }
  const id = ui.note, own = NOTES.includes(id), b = book(id), ph = t(own ? id + 'Ph' : 'bookPh');
  return `<header class="row sp"><div><div class="crumb" role="navigation" aria-label="${t('crumbAt')}"><button data-a="shelf">${t('notes')}</button><i aria-hidden="true">›</i><span aria-current="page">${esc(b.t)}</span></div><h1>${esc(b.t)}</h1></div><div class="row">${doodle(b.art, 'mid', b.tint)}${own ? '' : btn('ebook', t('change'), `data-id="${esc(id)}"`)}</div></header>
<form data-form="note" class="f" style="margin-top:14px"><textarea id="nn" data-clear aria-label="${esc(b.t)}" placeholder="${ph}"></textarea><div class="row sp"><input id="nq" type="search" data-q aria-label="${t('search')}" placeholder="${t('search')}" value="${esc(ui.q)}" style="width:min(260px,55%)"><button class="btn ink">${t('save')}</button></div></form>
<div style="margin-top:18px">${inBook(id).filter(x => has(x, ui.q)).sort((a, b) => num(b.at) - num(a.at)).map(x => `<article class="nt" data-id="${esc(x.id)}"><p>${esc(x.t)}</p><div class="row"><small style="flex:1">${ago(num(x.at))}${x.src ? ' · ' + esc(x.src) : ''}</small>${id === 'decision' && ai.ready() ? btn('talk', t('talk')) : ''}${btn('copy', t('copy'))}${ico('kill', 'del', t('remove'))}</div></article>`).join('') || none(t(ui.q ? 'noMatch' : 'noNote'), b.art)}</div>`;
};
export function bookForm(id) {
  const b = id ? get(id) : { art: 'cat', tint: 'butter' }; return `<form class="f" data-form="book" data-id="${esc(id || '')}"><h2>${t(id ? 'editBook' : 'newBook')}</h2><label>${t('name')}<input id="b-t" value="${esc(b.t || '')}" required maxlength="40" autocomplete="off" placeholder="${t('bookNamePh')}"></label>
<fieldset><legend>${t('drawing')}</legend><div class="arts">${NAMES.map(n => `<label><input type="radio" name="art" value="${n}" ${n === b.art ? 'checked' : ''} aria-label="${n}">${doodle(n)}</label>`).join('')}</div></fieldset>
<fieldset><legend>${t('color')}</legend><div class="arts tints">${TINTS.map(n => `<label><input type="radio" name="tint" value="${n}" ${n === (b.tint || 'plain') ? 'checked' : ''} aria-label="${t('tint_' + n)}"><i data-tint="${n}"></i></label>`).join('')}</div></fieldset>${foot(id ? ico('kbook', 'del', t('remove'), `data-id="${esc(id)}"`) : '')}</form>`;
}
