// 金額怎麼顯示、這一天有哪些紀錄。views.js 和 pages.js 都會用到。
import { get } from './store.js';
import { day, iso } from './parse.js';
import { t, lang } from './i18n.js';
import { spent } from './rules.js';
const REGION = { TW: 'TWD', US: 'USD', GB: 'GBP', JP: 'JPY', CN: 'CNY', HK: 'HKD', SG: 'SGD', MY: 'MYR', KR: 'KRW', AU: 'AUD', CA: 'CAD', IN: 'INR', DE: 'EUR', FR: 'EUR', ES: 'EUR', IT: 'EUR', NL: 'EUR' };
export const CURS = ['TWD', 'USD', 'EUR', 'GBP', 'JPY', 'CNY', 'HKD', 'SGD', 'MYR', 'KRW', 'AUD', 'CAD', 'INR'];
export const cur = () => get('wallet').cur || REGION[(globalThis.navigator?.language || '').split('-').at(-1).toUpperCase()] || ({ 'zh-TW': 'TWD', 'zh-CN': 'CNY', ja: 'JPY' }[lang] || 'USD');
export const cash = n => new Intl.NumberFormat(lang, { style: 'currency', currency: cur(), currencyDisplay: 'narrowSymbol', minimumFractionDigits: 0, maximumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n);
/** 這一天做完幾件、專注多久、花了多少。 */
export function dayFacts(d, done) { const D = get('day-' + d), m = spent(d, d); return [done && t('doneN', { n: done }), +D.foc && t('focN', { n: +D.foc }), m.out && t('spentN', { n: cash(m.out) })].filter(Boolean); }
export const monthDays = d => { const x = day(d.slice(0, 8) + '01'), out = []; for (const m = x.getMonth(); x.getMonth() === m; x.setDate(x.getDate() + 1)) out.push(iso(x)); return out; };
