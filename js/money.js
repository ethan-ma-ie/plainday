// 記帳:一句話變成一筆、讀發票檔和發票 QR code、畫手機條碼。這裡不碰畫面也不連網,可以單獨測試。
import { addDays, quick, iso, isJa } from './parse.js';
export const CATS = ['food', 'move', 'shop', 'home', 'fun', 'health', 'learn', 'other'];
const WORDS = {
  move: /電車|切符|タクシー|バス(?!ケ|タ)|駐車|ガソリン|新幹線|地下鉄|定期券|加油|中油|石油|停車|停车|高鐵|高铁|[台臺]鐵|捷運|地鐵|地铁|悠遊|計程車|出租车|打车|公車|公交|客運|[車车]票|[機机]票|火[車车]|\b(uber|taxi|bus|train|metro|subway|parking|fuel|gas|flight)\b/i,
  health: /薬|病院|歯医者|ジム|[藥药]|[診诊]所|[醫医]|掛號|挂号|牙|健身|\b(gym|doctor|dentist|pharmacy|medicine|clinic)\b/i,
  home: /家賃|電気代|水道代|ガス代|通信費|保険|房租|水[費费]|[電电][費费]|瓦斯|網路費|网费|電信|[話话][費费]|管理[費费]|保[險险]|房[貸贷]|\b(rent|electric\w*|water bill|internet|phone bill|insurance|utilit\w+)\b/i,
  fun: /映画|ゲーム|カラオケ|旅行|ライブ|[電电]影|[遊游][戲戏]|唱歌|KTV|旅[遊行館]|演唱|展覽|\b(netflix|spotify|steam|movies?|games?|concert)\b/i,
  learn: /本(?:代|を|$)|教科書|授業|講座|[書书](?!包)|[課课]|[學学][費费]|文具|補習|\b(books?|course|tuition|class)\b/i,
  food: /ランチ|ディナー|朝食|昼食|夕食|朝ごはん|昼ごはん|晩ごはん|弁当|コーヒー|カフェ|お茶|スーパー|コンビニ|居酒屋|ラーメン|お菓子|パン(?!ツ|フ)|早餐|午餐|晚餐|[宵消]夜|餐|[飯饭]|[麵面]|便[當当]|咖啡|茶|[飲饮]|奶|菜|肉|水果|零食|[點点]心|甜[點点]|蛋糕|超商|便利|全家|萊爾富|7-?11|7-ELEVEN|全聯|家樂福|超市|\b(coffee|lunch|dinner|breakfast|brunch|snacks?|tea|grocer\w+|food|restaurant|pizza|supermarket)\b/i,
  shop: /服|靴|シャツ|イヤホン|スマホ|衣|鞋|[褲裤]|包|手[機机]|[電电][腦脑]|耳[機机]|家[電电]|蝦皮|momo|pchome|淘宝|京东|\b(amazon|shirt|shoes|clothes|headphones|laptop|phone)\b/i,
};
export const guess = s => Object.keys(WORDS).find(k => WORDS[k].test(s || '')) || 'other';

const NUM = '(\\d{1,3}(?:,\\d{3})+|\\d+)(\\.\\d{1,2})?\\s*(萬|万|千|k\\b)?', SIGN = '(?:nt\\$|us\\$|hk\\$|[$¥€£])', UNIT = '(?:元|[塊块][錢钱]?|圓|円|(?:dollars?|bucks|euros?|pounds?|yen|usd|ntd|twd|eur|gbp|jpy)\\b)';
const PAID = /花了?|付了?|用了|用掉|(?:を|に|で)?(?:使った|買った|支払った|払った|かかった)|\b(spent|paid|cost)\b/gi, INC = /收入|薪水|薪[資资]|工[資资]|[獎奖]金|[領领]到|[進进][帳账]|[賺赚]|退款|給料|給与|収入|ボーナス|\b(income|salary|got paid|earned|refund)\b/i;
const SEVEN = '\ue711'; // 「7-11 早餐」是便利商店,不是七月十一日
const PLAN = /提醒|[記记]得|要[交付繳缴買买]|預計|预计|予定|忘れ|[払買]う|たい$|\b(remind|remember|need to|have to|going to)\b/i;
/** 「午餐 120」:吃的東西後面只寫數字,當成花費。其他種類容易跟頁數、公車號碼混在一起,要寫「元」。 */
const meal = s => /^[^\d:]{1,14}\s+\d{2,5}$/.test(s.trim()) && WORDS.food.test(s) && !/[做煮學学訂订]|\b(cook|make|book)\b/i.test(s);
/** 「午餐花了 120」→ { t, amt, d, inc }。loose 用在記帳頁:只有數字、沒寫「元」也算。看起來是還沒發生的事就回傳 null。 */
export function money(text, today, loose = false) {
  let s = ' ' + String(text).normalize('NFKC').trim().replace(/[。.!]+$/, '').replace(/7-11/g, SEVEN) + ' ', m, d = today; if (s.length > 82 || (!loose && PLAN.test(s))) return null;
  const cut = re => { m = s.match(re); if (m) s = s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length); return m; };
  const book = !!cut(/[記记](?:[帳账]|一[筆笔])/), paid = s.search(PAID) >= 0, inc = INC.test(s), sure = book || paid || inc || loose || meal(s);
  if (cut(/一昨日|おととい|前天|\b(the )?day before yesterday\b/i)) d = addDays(today, -2); else if (cut(/昨[天日晚夜]|きのう|\byesterday\b/i)) d = addDays(today, -1); else cut(/今[天日早晚朝夜晩]|\btoday\b/i);
  const hit = cut(new RegExp(SIGN + '\\s*' + NUM + '\\s*' + UNIT + '?', 'i')) || cut(new RegExp('(?<![\\d.])' + NUM + '\\s*' + UNIT, 'i'))
    || (sure && cut(new RegExp('(?:花了?|付了?|用了|spent|paid|cost)\\s*' + NUM, 'i'))) || (sure && cut(new RegExp('(?<![\\d.:/-])' + NUM + '(?![\\d:/-]|\\s*[月日號号點点時时])(?=[^\\d]*$)', 'i')));
  if (!hit) return null; const ja = isJa(s); const amt = Math.round(100 * parseFloat(hit[1].replace(/,/g, '') + (hit[2] || '')) * ({ 萬: 1e4, 万: 1e4, 千: 1e3, k: 1e3 }[hit[3]?.toLowerCase()] || 1)) / 100; if (!(amt > 0 && amt < 1e9)) return null;
  const tidy = x => x.replace(PAID, ' ').replace(/\s+/g, ' ').trim().replace(/^[,、:\s-]+|[,、:\s-]+$/g, '').replace(/^(?:[買买]了?|在|for|on|at|bought)\s*(?=.)/i, '').replace(/^收入\s+(?=.)/, '').replace(/了$/, '').trim().replace(/^.*$/, x => ja ? x.replace(/ (?=[\u3040-\u30ff\u4e00-\u9fff])/g, '').replace(/^[のにで](?=[\u4e00-\u9fff\u30a0-\u30ff])/, '').replace(/(?<=.)[をにでは]$/, '') : x);
  let name = tidy(s); const q = d === today && name ? quick(name, today) : null;
  if (q && (q.d !== today || q.s || q.rep)) {
    if (!loose && (q.rep || (q.s && !paid && !book))) return null;
    if (q.d > addDays(today, 180)) d = q.d.slice(0, 4) - 1 + q.d.slice(4); else if (q.d > today && !loose) return null; else if (q.d < today) d = q.d; name = tidy(q.t);
  }
  name = name.replaceAll(SEVEN, '7-11'); return { t: /^[a-z]/.test(name) ? name[0].toUpperCase() + name.slice(1) : name, amt, d, inc: inc ? 1 : 0 };
}
export const parts = text => String(text).normalize('NFKC').split(/[;。、\n]|,(?!\d{3}(?!\d))|[還还]有|然[後后]|\band\b(?=.*\d)/i).map(x => x.trim()).filter(Boolean);
export function spend(text, today, loose) { const one = parts(text).map(p => money(p, today, loose)); return one.length && one.length <= 20 && one.every(Boolean) ? one : null; }

/* ---------- 雲端發票 ---------- */
/** 財政部的檔案有 UTF-8 也有 Big5。 */
export function decode(bytes) { if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes); try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch { return new TextDecoder('big5').decode(bytes); } }
export function csv(text) {
  const rows = []; let row = [], cell = '', q = false; text = text.replace(/^\ufeff/, '');
  for (let i = 0; i < text.length; i++) { const c = text[i]; if (q) { if (c !== '"') cell += c; else if (text[i + 1] === '"') { cell += c; i++; } else q = false; } else if (c === '"' && !cell) q = true; else if (c === ',') { row.push(cell); cell = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; } else cell += c; }
  if (cell || row.length) { row.push(cell); rows.push(row); } return rows;
}
const amount = s => { const n = parseFloat(String(s ?? '').replace(/[,\s$]/g, '')); return Number.isFinite(n) ? n : 0; };
/** 20261229、2026/12/29、115/12/29、1151229 都轉成 2026-12-29。 */
export function when(s) { s = String(s).trim(); const m = s.match(/^\d{7}$/) ? [0, s.slice(0, 3), s.slice(3, 5), s.slice(5)] : s.match(/^(\d{4}|\d{3})[/-]?(\d{1,2})[/-]?(\d{1,2})(?!\d)/); if (!m) return null; const y = m[1].length === 3 ? +m[1] + 1911 : +m[1], d = `${y}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`, x = new Date(d + 'T00:00'); return !isNaN(x) && iso(x) === d ? d : null; }
const NO = /^[A-Z]{2}[\d*]{8}$/;
/** 三種格式都讀得懂:平台下載的「載具消費明細」、發票存摺匯出的檔案、舊版用 | 分隔的彙整檔。作廢的跳過。 */
export function invoices(text) {
  const by = new Map(), add = (no, d, seller, shop, total) => { const k = [no, d, seller].join(); if (!by.has(k)) by.set(k, { no, d, shop, total, it: [] }); return by.get(k); };
  if (/^\ufeff?(?:表頭=)?M\|/m.test(text)) {
    let cur = null; for (const l of text.replace(/^\ufeff/, '').split(/\r?\n/)) { const c = l.split('|').map(x => x.trim()); if (/M$/.test(c[0])) { const d = when(c[3]); cur = d && NO.test(c[6]) && !/作廢/.test(c[8] || '') ? add(c[6], d, c[4], c[5], amount(c[7])) : null; } else if (/D$/.test(c[0]) && cur && c[1] === cur.no) cur.it.push([c[3] || '', amount(c[2])]); }
  } else {
    const rows = csv(text), h = rows.findIndex(r => r.some(c => c.trim() === '發票號碼')); if (h < 0) return null; const head = rows[h].map(c => c.trim()), col = (...n) => n.map(x => head.indexOf(x)).find(i => i >= 0) ?? -1;
    const C = { no: col('發票號碼'), d: col('發票日期', '消費時間'), id: col('賣方統一編號', '賣方統編', '商店統編'), shop: col('賣方名稱', '店家名稱', '商店店名'), st: col('發票狀態'), name: col('消費明細_品名', '消費品項', '品項名稱'), sub: col('消費明細_金額', '小計'), total: col('總計', '總金額') }; if (C.d < 0 || (C.sub < 0 && C.total < 0)) return null;
    for (const r of rows.slice(h + 1)) { const g = k => (C[k] < 0 ? '' : r[C[k]] || '').trim(), no = g('no').toUpperCase(), d = when(g('d')); if (!NO.test(no) || !d || /作廢/.test(g('st'))) continue; const v = add(no, d, g('id'), g('shop'), C.total < 0 ? null : amount(g('total'))); if (C.sub >= 0) v.it.push([g('name'), amount(g('sub'))]); }
  }
  // 平台檔案的「發票金額」其實是單一品項的金額,所以總額要把品項加起來
  return [...by.values()].map(v => ({ no: v.no, d: v.d, shop: v.shop, amt: Math.round(100 * (v.total ?? v.it.reduce((n, x) => n + x[1], 0))) / 100, it: v.it.filter(x => x[0]).slice(0, 60).map(x => [x[0].slice(0, 80), x[1]]) })).filter(v => v.amt > 0);
}
/** 紙本發票左邊的 QR code:號碼 10、民國日期 7、隨機碼 4、銷售額 8、總額 8(十六進位)、買方 8、賣方 8、加密 24。 */
export function qr(raw) {
  const m = String(raw).match(/^([A-Z]{2}\d{8})(\d{7})\d{4}[0-9A-Fa-f]{8}([0-9A-Fa-f]{8})\d{8}(\d{8}).{24}(.*)$/s), d = m && when(m[2]); if (!d) return null; const f = m[5].split(':'), it = [];
  if (f[4] === '1') for (let i = 5; i + 2 < f.length; i += 3) if (f[i].trim()) it.push([f[i].trim().slice(0, 80), Math.round(100 * amount(f[i + 1]) * amount(f[i + 2])) / 100]);
  return { no: m[1], d, shop: '', amt: parseInt(m[3], 16), it };
}

/* ---------- 手機條碼(Code 39) ---------- */
export const okCode = s => /^\/[0-9A-Z+\-.]{7}$/.test(s || '');
// Code 39 的規則:五條黑線裡有兩條粗的,決定是這一組的第幾個字;哪個空白是粗的,決定是哪一組。
const BARS = ['04', '14', '01', '24', '02', '12', '34', '03', '13', '23'], GROUP = ['1234567890', 'ABCDEFGHIJ', 'KLMNOPQRST', 'UVWXYZ-. *'], GAP = [3, 5, 7, 1], SYM = { $: [1, 3, 5], '/': [1, 3, 7], '+': [1, 5, 7], '%': [3, 5, 7] };
export function wide(c) { if (SYM[c]) return SYM[c]; const g = GROUP.findIndex(x => x.includes(c)); return g < 0 ? null : [...[...BARS[GROUP[g].indexOf(c)]].map(b => b * 2), GAP[g]]; }
export function code39(text) {
  let x = 10, d = ''; for (const c of '*' + text + '*') { const w = wide(c); if (!w) return ''; for (let i = 0; i < 9; i++) { const n = w.includes(i) ? 3 : 1; if (i % 2 === 0) d += `M${x} 0h${n}v60h-${n}z`; x += n; } x++; }
  return `<svg class="c39" viewBox="0 0 ${x + 9} 60" preserveAspectRatio="none" shape-rendering="crispEdges" role="img" aria-label="${text}"><path d="${d}"/></svg>`;
}
