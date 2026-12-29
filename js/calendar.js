// 不用授權就能把待辦放進任何行事曆:Google 用預填網址,其他用標準 .ics 檔。
import { pad, addDays } from './parse.js';
import { instant } from './zone.js';
const RR = { daily: 'FREQ=DAILY', weekday: 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR', weekly: 'FREQ=WEEKLY', monthly: 'FREQ=MONTHLY', yearly: 'FREQ=YEARLY' };
const T = (d, s) => d.replace(/-/g, '') + 'T' + s.replace(':', '') + '00';
export function span(t) { const d = t.d || t.due; if (!t.s) return [d.replace(/-/g, ''), addDays(d, 1).replace(/-/g, ''), true]; if (t.e > t.s) return [T(d, t.s), T(d, t.e), false]; const h = +t.s.slice(0, 2) + 1; return [T(d, t.s), h > 23 ? T(addDays(d, 1), '00' + t.s.slice(2)) : T(d, pad(h) + t.s.slice(2)), false]; }
export function googleUrl(t, zone = '') { const [a, b] = span(t); return 'https://calendar.google.com/calendar/render?' + new URLSearchParams({ action: 'TEMPLATE', text: t.t, dates: a + '/' + b, ...(zone ? { ctz: zone } : {}), ...(RR[t.rep] ? { recur: 'RRULE:' + RR[t.rep] } : {}) }); }
const esc = s => String(s).replace(/([\\;,])/g, '\\$1').replace(/\r?\n/g, '\\n');
const fold = l => { const out = []; let cur = '', n = 0; for (const c of l) { const w = new TextEncoder().encode(c).length; if (n + w > 73) { out.push(cur); cur = ' '; n = 1; } cur += c; n += w; } return [...out, cur].join('\r\n'); };
const stamp = ms => new Date(ms).toISOString().replace(/[-:]|\.\d+/g, '');
/** 選了時區才寫進檔案,沒選就照行事曆自己的時區。 */
const local = (x, zone, rep) => !zone ? ':' + x : rep ? `;TZID=${zone}:${x}` : ':' + stamp(instant(`${x.slice(0, 4)}-${x.slice(4, 6)}-${x.slice(6, 8)}`, x.slice(9, 11) + ':' + x.slice(11, 13), zone));
export function ics(tasks, now = new Date(), zone = '') {
  const z = now.toISOString().replace(/[-:]|\.\d+/g, '');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Plainday//EN', ...tasks.filter(t => t.d || t.due).flatMap(t => { const [a, b, day] = span(t), v = x => day ? ';VALUE=DATE:' + x : local(x, zone, RR[t.rep]); return ['BEGIN:VEVENT', `UID:${t.id}@plainday`, 'DTSTAMP:' + z, 'DTSTART' + v(a), 'DTEND' + v(b), 'SUMMARY:' + esc(t.t), ...(t.place ? ['LOCATION:' + esc(t.place)] : []), ...(t.about ? ['DESCRIPTION:' + esc(t.about)] : []), ...(RR[t.rep] ? ['RRULE:' + RR[t.rep]] : []), ...(day ? [] : ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc(t.t), 'TRIGGER:-PT10M', 'END:VALARM']), 'END:VEVENT']; }), 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}
