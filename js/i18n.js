// 介面文字放在 lang/。要加語言:複製 lang/en.js 翻譯,再加進下面的 LANGS。
import en from '../lang/en.js';
import zh from '../lang/zh-TW.js';
import cn from '../lang/zh-CN.js';
import ja from '../lang/ja.js';
import { LS } from './store.js';
import { day, iso, addDays } from './parse.js';
import { wall } from './zone.js';

export const NAME = 'Plainday';
export const LANGS = { 'zh-TW': zh, 'zh-CN': cn, en, ja };
const guess = () => { for (const l of globalThis.navigator?.languages || ['en']) { if (LANGS[l]) return l; if (/^zh/i.test(l)) return /hans|cn|sg|my/i.test(l) ? 'zh-CN' : 'zh-TW'; if (/^en/i.test(l)) return 'en'; if (/^ja/i.test(l)) return 'ja'; } return 'en'; };
export let lang = 'en';
let cache = {};
export function setLang(l) { lang = LANGS[l] ? l : guess(); cache = {}; if (globalThis.document) document.documentElement.lang = lang; }
setLang(LS.get('lang', null));

/** t('key', { n: 2 })。字串裡的「單數 | 複數」會依 n 選一個。 */
export function t(key, v) {
  let s = LANGS[lang][key] ?? en[key] ?? key;
  if (s.includes(' | ')) s = s.split(' | ')[v?.n === 1 ? 0 : 1];
  return s.replace(/\{(\w+)\}/g, (_, k) => v?.[k] ?? '');
}
const F = o => cache[new Date().getTimezoneOffset() + JSON.stringify(o)] ||= new Intl.DateTimeFormat(lang, o);
export const fmt = (d, o) => F(o).format(day(d));
export const today = () => iso(wall());
/** 某一刻的時:分,照使用者選的時區。 */
export const hm = (x = Date.now()) => { const w = wall(+x); return String(w.getHours()).padStart(2, '0') + ':' + String(w.getMinutes()).padStart(2, '0'); };
export const md = d => fmt(d, { month: 'short', day: 'numeric' });
export const wd = d => fmt(d, { weekday: /^(zh|ja)/.test(lang) ? 'narrow' : 'short' });
export const nice = d => d === today() ? t('today') : d === addDays(today(), 1) ? t('tomorrow') : d === addDays(today(), -1) ? t('yesterday') : fmt(d, { month: 'short', day: 'numeric', weekday: 'short', ...(d.slice(0, 4) === today().slice(0, 4) ? {} : { year: 'numeric' }) });
export const gap = d => Math.round((day(d) - day(today())) / 864e5);
export const big = n => new Intl.NumberFormat(lang, { notation: 'compact', maximumFractionDigits: 1 }).format(+n || 0);
export function ago(ts) { const m = Math.round((Date.now() - ts) / 6e4), r = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' }); return m < 1 ? t('justNow') : m < 60 ? r.format(-m, 'minute') : m < 1440 ? r.format(-Math.round(m / 60), 'hour') : r.format(-Math.round(m / 1440), 'day'); }
