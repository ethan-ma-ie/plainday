// 各地的國定假日和節日。放假日期照官方公布的抄,一年更新一次;節日用規則算。這裡不碰畫面。
// 來源:台灣 dgpa.gov.tw 辦公日曆表、中國 gov.cn 國務院辦公廳通知、香港 1823.gov.hk、日本 cao.go.jp、英國 gov.uk(英格蘭和威爾斯)、美國 opm.gov 的規則。
import { day, addDays, pad } from './parse.js';
import { lunar } from './lunar.js';
export const REGIONS = ['TW', 'CN', 'HK', 'JP', 'US', 'GB'];
/** 月日:名稱。前面有 - 的是調休上班日,10:01-07 是連續幾天。 */
const DAYS = {
  TW: { 2026: '0101:found 0215:eve0 0216:eve 0217-0219:cny 0220:mk 0227:mk 0228:peace 0403:mk 0404:child 0405:qm 0406:mk 0501:labor 0619:db 0925:ma 0928:teacher 1009:mk 1010:nd 1025:retro 1026:mk 1225:const', 2027: '0101:found 0204:eve0 0205:eve 0206-0208:cny 0209-0210:mk 0228:peace 0301:mk 0404:child 0405:qm 0406:mk 0430:mk 0501:labor 0609:db 0915:ma 0928:teacher 1010:nd 1011:mk 1025:retro 1224:mk 1225:const 1231:mk' },
  CN: { 2026: '0101-0103:ny -0104 -0214 0215-0223:cny -0228 0404-0406:qm 0501-0505:labor -0509 0619-0621:db -0920 0925-0927:ma 1001-1007:nd -1010', 2027: '0101-0103:ny -0131 0205-0213:cny -0214 0403-0405:qm 0501-0505:labor -0508 0609:db 0915:ma -0926 1001-1007:nd -1009' },
  HK: { 2026: '0101:ny 0217-0219:cny 0403:gf 0404:gf2 0406:qm2 0407:em2 0501:labor 0525:bud2 0619:db 0701:hksar 0926:ma2 1001:nd 1019:cy2 1225:xmas 1226:box2', 2027: '0101:ny 0206:cny 0208-0209:cny 0326:gf 0327:gf2 0329:em 0405:qm 0501:labor 0513:bud 0609:db 0701:hksar 0916:ma2 1001:nd 1008:cy 1225:xmas 1227:box2' },
  JP: { 2026: '0101:jny 0112:adult 0211:jfound 0223:emperor 0320:vernal 0429:showa 0503:jconst 0504:green 0505:jchild 0506:jk 0720:marine 0811:mount 0921:aged 0922:jk 0923:autumn 1012:sports 1103:culture 1123:thanks', 2027: '0101:jny 0111:adult 0211:jfound 0223:emperor 0321:vernal 0322:jk 0429:showa 0503:jconst 0504:green 0505:jchild 0719:marine 0811:mount 0920:aged 0923:autumn 1011:sports 1103:culture 1123:thanks' },
  GB: { 2026: '0101:ny 0403:gf 0406:em 0504:may 0525:spring 0831:summer 1225:xmas 1228:sub', 2027: '0101:ny 0326:gf 0329:em 0503:may 0531:spring 0830:summer 1227-1228:sub', 2028: '0103:sub 0414:gf 0417:em 0501:may 0529:spring 0828:summer 1225:xmas 1226:box', 2029: '0101:ny 0330:gf 0402:em 0507:may 0528:spring 0827:summer 1225:xmas 1226:box' },
};
/** 名稱:英文、繁中、簡中、日文。 */
const NAME = {
  ny: ['New Year’s Day', '元旦', '元旦', '元日'], found: ['Founding Day', '開國紀念日', '开国纪念日', '開国記念日'], eve0: ['Day before Lunar New Year’s Eve', '小年夜', '小年夜', '小年夜'], eve: ['Lunar New Year’s Eve', '除夕', '除夕', '旧暦の大晦日'], cny: ['Lunar New Year', '春節', '春节', '旧正月'], mk: ['Day off (substitute)', '補假', '补假', '振替休日'], peace: ['Peace Memorial Day', '和平紀念日', '和平纪念日', '和平記念日'], child: ['Children’s Day', '兒童節', '儿童节', '児童節'], qm: ['Tomb-Sweeping Day', '清明節', '清明节', '清明節'], qm2: ['Day after Ching Ming', '清明節翌日', '清明节翌日', '清明節の翌日'], labor: ['Labour Day', '勞動節', '劳动节', 'メーデー'], db: ['Dragon Boat Festival', '端午節', '端午节', '端午節'], ma: ['Mid-Autumn Festival', '中秋節', '中秋节', '中秋節'], ma2: ['Day after Mid-Autumn', '中秋節翌日', '中秋节翌日', '中秋節の翌日'], teacher: ['Teachers’ Day', '教師節', '教师节', '教師節'], nd: ['National Day', '國慶日', '国庆节', '国慶節'], retro: ['Retrocession Day', '臺灣光復節', '台湾光复节', '台湾光復節'], const: ['Constitution Day', '行憲紀念日', '行宪纪念日', '憲法施行記念日'],
  gf: ['Good Friday', '耶穌受難日', '耶稣受难日', '聖金曜日'], gf2: ['Day after Good Friday', '耶穌受難日翌日', '耶稣受难日翌日', '聖金曜日の翌日'], em: ['Easter Monday', '復活節星期一', '复活节星期一', 'イースターマンデー'], em2: ['Day after Easter Monday', '復活節星期一翌日', '复活节星期一翌日', 'イースターマンデーの翌日'], bud: ['Buddha’s Birthday', '佛誕', '佛诞', '仏誕節'], bud2: ['Day after Buddha’s Birthday', '佛誕翌日', '佛诞翌日', '仏誕節の翌日'], hksar: ['HKSAR Establishment Day', '香港特區成立紀念日', '香港特区成立纪念日', '香港特別行政区設立記念日'], cy: ['Double Ninth Festival', '重陽節', '重阳节', '重陽節'], cy2: ['Day after Double Ninth', '重陽節翌日', '重阳节翌日', '重陽節の翌日'], xmas: ['Christmas Day', '聖誕節', '圣诞节', 'クリスマス'], box: ['Boxing Day', '節禮日', '节礼日', 'ボクシングデー'], box2: ['First weekday after Christmas', '聖誕節後第一個周日', '圣诞节后第一个周日', 'クリスマス後の最初の平日'],
  jny: ['New Year’s Day', '元旦', '元旦', '元日'], adult: ['Coming of Age Day', '成人之日', '成人之日', '成人の日'], jfound: ['National Foundation Day', '建國紀念日', '建国纪念日', '建国記念の日'], emperor: ['Emperor’s Birthday', '天皇誕生日', '天皇诞生日', '天皇誕生日'], vernal: ['Vernal Equinox Day', '春分之日', '春分之日', '春分の日'], showa: ['Showa Day', '昭和之日', '昭和之日', '昭和の日'], jconst: ['Constitution Memorial Day', '憲法紀念日', '宪法纪念日', '憲法記念日'], green: ['Greenery Day', '綠之日', '绿之日', 'みどりの日'], jchild: ['Children’s Day', '兒童之日', '儿童之日', 'こどもの日'], jk: ['Public holiday', '休假日', '休假日', '休日'], marine: ['Marine Day', '海之日', '海之日', '海の日'], mount: ['Mountain Day', '山之日', '山之日', '山の日'], aged: ['Respect for the Aged Day', '敬老之日', '敬老之日', '敬老の日'], autumn: ['Autumnal Equinox Day', '秋分之日', '秋分之日', '秋分の日'], sports: ['Sports Day', '運動之日', '运动之日', 'スポーツの日'], culture: ['Culture Day', '文化之日', '文化之日', '文化の日'], thanks: ['Labor Thanksgiving Day', '勤勞感謝之日', '勤劳感谢之日', '勤労感謝の日'],
  may: ['Early May bank holiday', '五月初銀行假日', '五月初银行假日', '5月初めの祝日'], spring: ['Spring bank holiday', '春季銀行假日', '春季银行假日', '春の祝日'], summer: ['Summer bank holiday', '夏季銀行假日', '夏季银行假日', '夏の祝日'], sub: ['Bank holiday (substitute day)', '銀行假日（補假）', '银行假日（补假）', '振替の祝日'], mlk: ['Martin Luther King Jr. Day', '馬丁路德金恩日', '马丁·路德·金日', 'キング牧師記念日'], pres: ['Presidents’ Day', '總統日', '总统日', '大統領の日'], mem: ['Memorial Day', '陣亡將士紀念日', '阵亡将士纪念日', '戦没将兵追悼記念日'], june: ['Juneteenth', '六月節', '六月节', 'ジューンティーンス'], ind: ['Independence Day', '獨立紀念日', '独立日', '独立記念日'], lab: ['Labor Day', '勞動節', '劳动节', 'レイバーデー'], col: ['Columbus Day', '哥倫布日', '哥伦布日', 'コロンブスデー'], vet: ['Veterans Day', '退伍軍人節', '退伍军人节', '退役軍人の日'], tg: ['Thanksgiving', '感恩節', '感恩节', '感謝祭'], obs: ['Federal holiday (observed)', '聯邦假日（補假）', '联邦假日（补假）', '連邦の祝日（振替）'],
  val: ['Valentine’s Day', '西洋情人節', '情人节', 'バレンタインデー'], white: ['White Day', '白色情人節', '白色情人节', 'ホワイトデー'], women: ['Women’s Day', '婦女節', '妇女节', '国際女性デー'], mother: ['Mother’s Day', '母親節', '母亲节', '母の日'], father: ['Father’s Day', '父親節', '父亲节', '父の日'], hal: ['Halloween', '萬聖夜', '万圣夜', 'ハロウィン'], xe: ['Christmas Eve', '平安夜', '平安夜', 'クリスマスイブ'], easter: ['Easter Sunday', '復活節', '复活节', 'イースター'], stp: ['St Patrick’s Day', '聖派翠克節', '圣帕特里克节', 'セントパトリックスデー'], guy: ['Bonfire Night', '篝火之夜', '篝火之夜', 'ガイ・フォークス・ナイト'], lantern: ['Lantern Festival', '元宵節', '元宵节', '元宵節'], qixi: ['Qixi Festival', '七夕', '七夕', '旧暦の七夕'], ghost: ['Ghost Festival', '中元節', '中元节', '中元節'], ws: ['Winter Solstice', '冬至', '冬至', '冬至'], hina: ['Hinamatsuri', '女兒節', '女儿节', 'ひな祭り'], tana: ['Tanabata', '七夕', '七夕', '七夕'], shichi: ['Shichi-Go-San', '七五三', '七五三', '七五三'], work: ['Working day', '補班', '调休上班', '振替出勤日'],
};
export const holidayName = (n, lang) => (NAME[n] || [n])[['en', 'zh-TW', 'zh-CN', 'ja'].indexOf(lang)] || NAME[n]?.[0] || n;

const at = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
const nth = (y, m, w, n) => { const f = day(at(y, m, 1)).getDay(); return at(y, m, 1 + (w - f + 7) % 7 + (n - 1) * 7); };
const lastMon = (y, m) => { const e = new Date(y, m, 0); return at(y, m, e.getDate() - (e.getDay() + 6) % 7); };
export function easter(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = b >> 2, e = b % 4, g = Math.floor((8 * b + 13) / 25), h = (19 * a + b - d - g + 15) % 30, i = c >> 2, k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return at(y, Math.floor(n / 31), n % 31 + 1); }
const MOON = [['cny', 1, 1], ['lantern', 1, 15], ['db', 5, 5], ['qixi', 7, 7], ['ghost', 7, 15], ['ma', 8, 15], ['cy', 9, 9]];
function festivals(r, y) {
  const E = easter(y), sun = (m, n) => nth(y, m, 0, n), L = [[at(y, 2, 14), 'val']], add = (d, n) => L.push([d, n]);
  if (r === 'GB') add(addDays(E, -21), 'mother'); else add(sun(5, 2), 'mother');
  add(r === 'TW' ? at(y, 8, 8) : sun(6, 3), 'father'); if (r !== 'CN') { add(at(y, 12, 24), 'xe'); add(at(y, 12, 25), 'xmas'); } if (['US', 'GB', 'JP', 'HK'].includes(r)) add(at(y, 10, 31), 'hal');
  if (['US', 'GB'].includes(r)) { add(E, 'easter'); add(at(y, 3, 17), 'stp'); } if (r === 'GB') { add(at(y, 11, 5), 'guy'); add(at(y, 12, 26), 'box'); }
  if (r === 'JP') { add(at(y, 3, 3), 'hina'); add(at(y, 3, 14), 'white'); add(at(y, 7, 7), 'tana'); add(at(y, 11, 15), 'shichi'); }
  if (r === 'TW' || r === 'CN') add(at(y, 3, 8), 'women'); if (r === 'CN') { add(at(y, 6, 1), 'child'); add(at(y, 9, 10), 'teacher'); }
  if (['TW', 'CN', 'HK'].includes(r)) {
    for (let d = at(y, 1, 15); d < at(y, 11, 20); d = addDays(d, 1)) { const x = lunar(d); if (!x) break; for (const [n, m, dd] of MOON) if (!x.leap && x.m === m && x.d === dd) { add(d, n); if (n === 'cny') add(addDays(d, -1), 'eve'); } }
    add(at(y, 12, Math.floor(y % 100 * .2422 + 21.94) - Math.floor(y % 100 / 4) - (y === 2021)), 'ws');
  }
  return L;
}
function federal(y) {
  const L = [[at(y, 1, 1), 'ny'], [nth(y, 1, 1, 3), 'mlk'], [nth(y, 2, 1, 3), 'pres'], [lastMon(y, 5), 'mem'], [at(y, 6, 19), 'june'], [at(y, 7, 4), 'ind'], [nth(y, 9, 1, 1), 'lab'], [nth(y, 10, 1, 2), 'col'], [at(y, 11, 11), 'vet'], [nth(y, 11, 4, 4), 'tg'], [at(y, 12, 25), 'xmas']];
  for (const [d] of [...L, [at(y + 1, 1, 1)]]) { const w = day(d).getDay(), o = w === 6 ? addDays(d, -1) : w === 0 ? addDays(d, 1) : ''; if (o.startsWith(y)) L.push([o, 'obs']); } return L;
}
/** 有官方放假日期的年份。美國照規則算,每年都有。 */
export const years = r => r === 'US' ? [] : Object.keys(DAYS[r] || {});
const memo = new Map();
function year(r, y) {
  const k = r + y; if (memo.has(k)) return memo.get(k); const M = {}, add = (d, n, off) => { const L = M[d] ||= []; if (!L.some(x => x.n === n)) L.push({ n, off }); };
  if (r === 'US') for (const [d, n] of federal(y)) add(d, n, 1);
  for (const s of (DAYS[r]?.[y] || '').split(' ').filter(Boolean)) { const f = x => at(y, +x.slice(0, 2), +x.slice(2)); if (s[0] === '-') { add(f(s.slice(1)), 'work', -1); continue; } const [a, n] = s.split(':'), [p, q = p] = a.split('-'); for (let d = f(p); d <= f(q); d = addDays(d, 1)) add(d, n, 1); }
  for (const [d, n] of festivals(r, y)) add(d, n, 0); memo.set(k, M); return M;
}
/** 這一天的節日:[{ n: 名稱代號, off: 1 放假 / 0 不放假 / -1 要上班 }]。 */
export const holidays = (r, d, fest = true) => REGIONS.includes(r) ? (year(r, +d.slice(0, 4))[d] || []).filter(x => x.off || fest) : [];
