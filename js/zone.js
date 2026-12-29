// 時區。計劃存的是「當地的日期和時間」,這裡負責現在幾點、換時區時怎麼換算。
import { LS, get } from './store.js';
import { pad, iso } from './parse.js';
/** 每個地區的城市:時區、英文、繁中、簡中、日文。第一個是預設。 */
export const CITIES = {
  TW: [['Asia/Taipei', 'Taipei', '台北', '台北', '台北']], CN: [['Asia/Shanghai', 'Beijing', '北京', '北京', '北京']], HK: [['Asia/Hong_Kong', 'Hong Kong', '香港', '香港', '香港']], JP: [['Asia/Tokyo', 'Tokyo', '東京', '东京', '東京']], KR: [['Asia/Seoul', 'Seoul', '首爾', '首尔', 'ソウル']],
  SG: [['Asia/Singapore', 'Singapore', '新加坡', '新加坡', 'シンガポール']], MY: [['Asia/Kuala_Lumpur', 'Kuala Lumpur', '吉隆坡', '吉隆坡', 'クアラルンプール']], TH: [['Asia/Bangkok', 'Bangkok', '曼谷', '曼谷', 'バンコク']], VN: [['Asia/Ho_Chi_Minh', 'Hanoi, Ho Chi Minh City', '河內、胡志明市', '河内、胡志明市', 'ハノイ、ホーチミン']],
  ID: [['Asia/Jakarta', 'Jakarta', '雅加達', '雅加达', 'ジャカルタ'], ['Asia/Makassar', 'Bali, Makassar', '峇里島、望加錫', '巴厘岛、望加锡', 'バリ島、マカッサル'], ['Asia/Jayapura', 'Jayapura', '查亞普拉', '查亚普拉', 'ジャヤプラ']],
  AU: [['Australia/Sydney', 'Sydney, Canberra', '雪梨、坎培拉', '悉尼、堪培拉', 'シドニー、キャンベラ'], ['Australia/Melbourne', 'Melbourne', '墨爾本', '墨尔本', 'メルボルン'], ['Australia/Brisbane', 'Brisbane', '布里斯本', '布里斯班', 'ブリスベン'], ['Australia/Adelaide', 'Adelaide', '阿得雷德', '阿德莱德', 'アデレード'], ['Australia/Darwin', 'Darwin', '達爾文', '达尔文', 'ダーウィン'], ['Australia/Perth', 'Perth', '伯斯', '珀斯', 'パース'], ['Australia/Hobart', 'Hobart', '荷巴特', '霍巴特', 'ホバート']],
  NZ: [['Pacific/Auckland', 'Auckland, Wellington', '奧克蘭、威靈頓', '奥克兰、惠灵顿', 'オークランド、ウェリントン']],
  US: [['America/New_York', 'New York', '紐約', '纽约', 'ニューヨーク'], ['America/Chicago', 'Chicago', '芝加哥', '芝加哥', 'シカゴ'], ['America/Denver', 'Denver', '丹佛', '丹佛', 'デンバー'], ['America/Phoenix', 'Phoenix', '鳳凰城', '菲尼克斯', 'フェニックス'], ['America/Los_Angeles', 'Los Angeles', '洛杉磯', '洛杉矶', 'ロサンゼルス'], ['America/Anchorage', 'Anchorage', '安克拉治', '安克雷奇', 'アンカレッジ'], ['Pacific/Honolulu', 'Honolulu', '檀香山', '檀香山', 'ホノルル']],
  CA: [['America/Toronto', 'Toronto, Ottawa', '多倫多、渥太華', '多伦多、渥太华', 'トロント、オタワ'], ['America/Vancouver', 'Vancouver', '溫哥華', '温哥华', 'バンクーバー'], ['America/Edmonton', 'Calgary, Edmonton', '卡加利、艾德蒙頓', '卡尔加里、埃德蒙顿', 'カルガリー、エドモントン'], ['America/Regina', 'Regina', '里賈納', '里贾纳', 'レジャイナ'], ['America/Winnipeg', 'Winnipeg', '溫尼伯', '温尼伯', 'ウィニペグ'], ['America/Halifax', 'Halifax', '哈利法克斯', '哈利法克斯', 'ハリファックス'], ['America/St_Johns', 'St. John’s', '聖約翰斯', '圣约翰斯', 'セントジョンズ']],
  GB: [['Europe/London', 'London', '倫敦', '伦敦', 'ロンドン']], DE: [['Europe/Berlin', 'Berlin', '柏林', '柏林', 'ベルリン']], FR: [['Europe/Paris', 'Paris', '巴黎', '巴黎', 'パリ']],
};
const OLD = { 'Asia/Saigon': 'Asia/Ho_Chi_Minh', 'Asia/Chongqing': 'Asia/Shanghai', 'Asia/Urumqi': 'Asia/Shanghai', 'Australia/Canberra': 'Australia/Sydney', 'America/Detroit': 'America/New_York', 'America/Boise': 'America/Denver', 'Asia/Calcutta': 'Asia/Kolkata', 'Asia/Rangoon': 'Asia/Yangon', 'Asia/Katmandu': 'Asia/Kathmandu', 'Europe/Kiev': 'Europe/Kyiv' };
const same = z => OLD[z] || z;
export const device = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch { return 'UTC'; } };
/** 使用者選的時區,空的就跟著裝置。 */
export const picked = () => get('tools').z || '';
export const zone = () => picked() || device();
export const regionOf = z => Object.keys(CITIES).find(r => CITIES[r].some(c => c[0] === same(z))) || '';
/** 沒選過地區時,先看裝置時區,再看語言設定的地區。 */
export const guessRegion = (z = device(), l = globalThis.navigator?.language || '') => regionOf(z) || (c => CITIES[c] ? c : '')(l.split('-').at(-1).toUpperCase());
const LANG = ['en', 'zh-TW', 'zh-CN', 'ja'];
export const cityName = (z, lang) => { const c = Object.values(CITIES).flat().find(c => c[0] === same(z)); return c ? c[1 + Math.max(0, LANG.indexOf(lang))] : same(z).split('/').at(-1).replace(/_/g, ' '); };
const F = new Map(), fmt = z => { if (!F.has(z)) F.set(z, new Intl.DateTimeFormat('en-US', { timeZone: z, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' })); return F.get(z); };
export const valid = z => { try { fmt(z); return true; } catch { return false; } };
const parts = (ms, z) => Object.fromEntries(fmt(z).formatToParts(ms).map(p => [p.type, +p.value]));
/** 那個時區比 UTC 快幾分鐘。 */
export const offset = (ms, z) => { const p = parts(ms, z); return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000) / 6e4); };
/** 某一刻在那個時區是幾月幾日幾點,用 Date 的本地欄位表示。 */
export function wall(ms = Date.now(), z = picked()) { if (!z || !valid(z) || z === device()) return new Date(ms); const p = parts(ms, z); return new Date(p.year, p.month - 1, p.day, p.hour, p.minute, p.second); }
/** 當地日期時間 → 那一刻。日光節約時間切換前後也對。 */
export function instant(d, s, z) { const u = Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8), +s.slice(0, 2), +s.slice(3)), a = u - offset(u, z) * 6e4; return u - offset(a, z) * 6e4; }
/** 同一刻換到另一個時區是哪天幾點。 */
export function convert(d, s, from, to) { const p = parts(instant(d, s, from), to); return { d: `${p.year}-${pad(p.month)}-${pad(p.day)}`, s: pad(p.hour) + ':' + pad(p.minute) }; }
/** 換時區時要換算的行程:有寫時間、還沒到、沒完成。重複的(吃早餐、上班)照當地時間,不換算。 */
export function shifts(tasks, from, to, now = Date.now()) {
  if (!valid(from) || !valid(to)) return [];
  return tasks.filter(x => x.d && x.s && !x.rep && !x.done && instant(x.d, x.s, from) >= now).map(x => { const a = convert(x.d, x.s, from, to), b = x.e && x.e > x.s ? convert(x.d, x.e, from, to) : null; return { id: x.id, t: x.t, was: x.s, d: a.d, s: a.s, e: b && b.d === a.d ? b.s : null, moved: a.d !== x.d || a.s !== x.s }; }).filter(x => x.moved);
}
export const utc = (ms, z) => { const o = offset(ms, z), a = Math.abs(o); return 'UTC' + (o < 0 ? '−' : '+') + Math.floor(a / 60) + (a % 60 ? ':' + pad(a % 60) : ''); };
/** 全部時區,由西到東。 */
export const allZones = (now = Date.now()) => (Intl.supportedValuesOf?.('timeZone') || []).map(z => [z, offset(now, z)]).sort((a, b) => a[1] - b[1] || a[0].localeCompare(b[0])).map(x => x[0]);
/** 裝置換了時區(出國、回國):回傳原本的時區,沒有要問的就回 ''。別台裝置已經換算過就不再問。 */
export function travelled(dev = device()) { const was = LS.get('devz', ''); if (picked() || !was || same(was) === same(dev)) { if (!was || !picked()) LS.set('devz', dev); return ''; } if (get('tools').az === dev) { LS.set('devz', dev); return ''; } return was; }
