// 不用 AI 的快速輸入(中文、英文):「明天下午三點半開會」→ 一筆待辦。看不懂或太複雜就回傳 null,交給 AI。
export const pad = n => String(n).padStart(2, '0');
export const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
export const day = s => new Date(s + 'T00:00');
export const addDays = (s, n) => { const d = day(s); d.setDate(d.getDate() + n); return iso(d); };
const CN = '零一二三四五六七八九';
const num = s => {
  if (s == null || s === '') return NaN;
  if (/^\d+$/.test(s)) return +s;
  s = s.replace(/[兩两]/g, '二').replace(/〇/g, '零');
  if (s.includes('十')) { const [a, b] = s.split('十'); return (a ? CN.indexOf(a) : 1) * 10 + (b ? CN.indexOf(b) : 0); }
  return [...s].reduce((n, c) => n * 10 + CN.indexOf(c), 0);
};
const N = '[0-9零〇一二兩两三四五六七八九十]{1,3}';
const COMPLEX = /刪|删|取消|改成|改到|改期|延後|延后|延到|提前|挪|完成|做完|搞定|打勾|日記|日记|筆記|笔记|記錄|紀錄|记录|習慣|习惯|專案|项目|目標|目标|安排|規劃|规划|計劃一下|计划一下|整理|拆|幫我想|帮我想|金句|決策|心得|三省|然後|然后|接著|接着|還有|还有|另外|以及|順便|顺便|[;;??\n]/;
function quickZh(text, today, weekStart = 1) {
  let s = text.normalize('NFKC').trim().replace(/[。.!!]+$/, ''); if (!s || s.length > 40 || COMPLEX.test(s)) return null;
  const r = { d: today, s: null, e: null, rep: null, pri: 0 }; let m, dates = 0;
  const cut = re => { m = s.match(re); if (m) s = s.replace(m[0], ' '); return m; };
  if (/重要|緊急|紧急/.test(s)) { r.pri = 1; s = s.replace(/[((]?(很|超)?(重要|緊急|紧急)[))]?[,,]?/, ''); }
  if (cut(/每(天|日)/)) r.rep = 'daily'; else if (cut(/(每個?)?(平日|工作日)(每天)?/)) r.rep = 'weekday';
  else if (cut(/每(?:週|周|星期|(?:禮|礼)拜)([一二三四五六日天])/)) { r.rep = 'weekly'; const w = '日一二三四五六'.indexOf(m[1].replace('天', '日')); r.d = addDays(today, (w - day(today).getDay() + 7) % 7); }
  if (cut(/大[後后]天/)) { r.d = addDays(today, 3); dates++; }
  if (cut(/[後后]天/)) { r.d = addDays(today, 2); dates++; }
  const near = re => { m = s.match(re); if (m) { s = s.replace(m[0], /早|晚/.test(m[1]) ? m[1] + '上' : ' '); dates++; } return m; };
  if (near(/明(天|日|早|晚)(上)?/)) r.d = addDays(today, 1);
  near(/今(天|日|早|晚)(上)?/);
  if (cut(new RegExp('(' + N + ')\\s*天[後后]'))) { r.d = addDays(today, num(m[1])); dates++; }
  if (cut(/(下下|下|這|这|本)?(?:個|个)?(?:週|周|星期|(?:禮|礼)拜)([一二三四五六日天])/)) {
    const w = '日一二三四五六'.indexOf(m[2].replace('天', '日')), now = day(today).getDay(), off = x => (x - weekStart + 7) % 7;
    let k = off(w) - off(now) + ({ 下: 7, 下下: 14 }[m[1]] || 0); if (!m[1] && k < 0) k += 7; r.d = addDays(today, k); dates++;
  }
  if (cut(new RegExp('(?:(\\d{4})\\s*年)?\\s*(' + N + ')\\s*月\\s*(' + N + ')\\s*[日號号]?')) || cut(/(?:(\d{4})[/-])?(\d{1,2})[/-](\d{1,2})(?!\d)/)) {
    const y = m[1] ? +m[1] : day(today).getFullYear(), mo = num(m[2]), dd = num(m[3]);
    if (!(mo >= 1 && mo <= 12 && dd >= 1 && dd <= 31)) return null;
    r.d = y + '-' + pad(mo) + '-' + pad(dd); if (!m[1] && r.d < today) r.d = (y + 1) + r.d.slice(4); dates++;
  }
  if (dates > 1) return null;
  const P = '(凌晨|清晨|早上|上午|中午|下午|傍晚|晚上|半夜)?\\s*';
  const T = P + '(?:(\\d{1,2})[::](\\d{2})|(' + N + ')\\s*[點点時时](?![間间])\\s*(半|一刻|三刻|' + N + '(?=分))?\\s*分?)';
  const read = (g, prev) => {
    let h = g[2] != null ? +g[2] : num(g[4]), mi = g[3] != null ? +g[3] : g[5] === '半' ? 30 : g[5] === '一刻' ? 15 : g[5] === '三刻' ? 45 : g[5] ? num(g[5]) : 0;
    const p = g[1] || prev; if (/下午|傍晚|晚上/.test(p || '') && h < 12) h += 12; if (p === '中午' && h < 11) h += 12; if (/半夜|凌晨/.test(p || '') && h === 12) h = 0;
    return h <= 24 && mi < 60 ? [pad(h % 24) + ':' + pad(mi), p] : null;
  };
  if (cut(new RegExp(T + '\\s*(?:到|至|~|~|-)\\s*' + T))) { const a = read(m), b = read(m.slice(5), m[1]); if (!a || !b) return null; r.s = a[0]; r.e = b[0]; }
  else if (cut(new RegExp(T))) { const a = read(m); if (!a) return null; r.s = a[0]; if (new RegExp(T).test(s)) return null; }
  else if (cut(/早上|上午|中午|下午|傍晚|晚上/)) r.t0 = m[0];
  if (dates && cut(/(?<=^|\s)(?:之前|以前|前)(?![往面後后台臺端輩辈任線线])/)) r.due = r.d; // 「週五前交報告」
  s = s.replace(/^[\s,,、]*(請|请)?(幫我|帮我)?(新增|加入|加上|加|記得|记得|提醒我|提醒|我要|我得|要|去)?(一個|一个|一筆|一笔)?(待辦|待办|行程|事項|事项)?[\s::,,]*(要|去)?/, x => /去$/.test(x) ? '去' : '').replace(/\s+/g, ' ').replace(/^[的,,、\s]+|[,,、\s]+$/g, '');
  if (!s) return null; r.t = (r.t0 && !r.s ? r.t0 : '') + s.replace(/,/g, '，'); delete r.t0; return r;
}

const MON = 'jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?';
const DAYS = 'sunday|monday|tuesday|wednesday|thursday|friday|saturday', D3 = 'sun|mon|tues?|wed|thu(?:rs?)?|fri|sat';
const wdOf = x => 'sun mon tue wed thu fri sat'.split(' ').indexOf(x.slice(0, 3).toLowerCase());
const monOf = x => 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ').indexOf(x.slice(0, 3).toLowerCase()) + 1;
const EN_AI = /\b(delete|remove|cancel|move|reschedule|postpone|change|done|finished|completed|mark|diary|journal|note|habit|goal|project|plan my|organi[sz]e|then|and also|as well as)\b|[?;\n]/i;
function quickEn(text, today, weekStart = 0) {
  let s = ' ' + text.normalize('NFKC').trim().replace(/[.!]+$/, '') + ' ', m, dates = 0; if (!s.trim() || s.length > 90 || EN_AI.test(s)) return null;
  const r = { d: today, s: null, e: null, rep: null, pri: 0 }, cut = re => { m = s.match(re); if (m) s = s.replace(m[0], ' '); return m; }, off = x => (x - weekStart + 7) % 7, now = day(today).getDay();
  if (cut(/\b(important|urgent)\b\s*[:,]?/i)) r.pri = 1;
  if (cut(/\b(every ?day|daily)\b/i)) r.rep = 'daily'; else if (cut(/\b(every weekday|on weekdays|weekdays)\b/i)) r.rep = 'weekday';
  else if (cut(new RegExp('\\bevery (' + DAYS + '|' + D3 + ')\\b', 'i'))) { r.rep = 'weekly'; r.d = addDays(today, (wdOf(m[1]) - now + 7) % 7); }
  if (cut(/\b(the )?day after tomorrow\b/i)) { r.d = addDays(today, 2); dates++; } else if (cut(/\b(tomorrow|tmrw?|tmr)\b/i)) { r.d = addDays(today, 1); dates++; }
  let pm = false; if (cut(/\btonight\b/i)) { dates++; pm = true; } else if (cut(/\btoday\b/i)) dates++;
  if (cut(/\bin (\d{1,3}|a|two|three) (day|week)s?\b/i)) { const n = { a: 1, two: 2, three: 3 }[m[1].toLowerCase()] || +m[1]; r.d = addDays(today, n * (/week/i.test(m[2]) ? 7 : 1)); dates++; }
  // 「sun cream」這種字不能當成星期日,所以縮寫只在 on / next / this 後面才算
  if (cut(new RegExp('\\b(?:on )?(next |this )?(' + DAYS + ')\\b', 'i')) || cut(new RegExp('\\b(?:on )?(next |this )(' + D3 + ')\\b', 'i')) || cut(new RegExp('\\bon ()(' + D3 + ')\\b', 'i'))) {
    const w = wdOf(m[2]); let k; if (/next/i.test(m[1] || '')) k = off(w) - off(now) + 7; else { k = w - now; if (k < 0) k += 7; } r.d = addDays(today, k); dates++;
  }
  const put = (mo, dd, y) => { if (!(mo >= 1 && mo <= 12 && dd >= 1 && dd <= 31)) return false; r.d = (y || today.slice(0, 4)) + '-' + pad(mo) + '-' + pad(dd); if (!y && r.d < today) r.d = (+today.slice(0, 4) + 1) + r.d.slice(4); dates++; return true; };
  if (cut(new RegExp('\\b(?:on )?(' + MON + ') (\\d{1,2})(?:st|nd|rd|th)?(?:,? (\\d{4}))?\\b', 'i'))) { if (!put(monOf(m[1]), +m[2], m[3])) return null; }
  else if (cut(new RegExp('\\b(?:on )?(\\d{1,2})(?:st|nd|rd|th)? (' + MON + ')(?: (\\d{4}))?\\b', 'i'))) { if (!put(monOf(m[2]), +m[1], m[3])) return null; }
  else if (cut(/\b(?:on )?(\d{4})-(\d{1,2})-(\d{1,2})\b/)) { if (!put(+m[2], +m[3], m[1])) return null; } else if (cut(/\b(?:on )?(\d{1,2})\/(\d{1,2})\b/)) { if (!put(+m[1], +m[2])) return null; }
  if (dates > 1) return null;
  const clock = (h, mm, ap) => { h = +h; if (ap) h = h % 12 + (/p/i.test(ap) ? 12 : 0); else if (pm && h < 12) h += 12; return h < 24 && +(mm || 0) < 60 ? pad(h) + ':' + pad(+(mm || 0)) : null; };
  if (cut(/\b(?:from |at )?(\d{1,2})(?::(\d{2}))? ?(am|pm)? ?(?:-|–|to|until) ?(\d{1,2})(?::(\d{2}))? ?(am|pm)\b/i) || cut(/\b(?:from |at )?(\d{1,2}):(\d{2})() ?(?:-|–|to|until) ?(\d{1,2}):(\d{2})()\b/i)) {
    const [, a, b, c, d, e, f] = m; r.e = clock(d, e, f); r.s = clock(a, b, c || (/p/i.test(f) && +a % 12 > +d % 12 ? 'am' : f)); if (!r.s || !r.e) return null;
  } else if (cut(/\b(?:at )?(\d{1,2})(?::(\d{2}))? ?(am|pm)\b/i) || cut(/\b(?:at )?(\d{1,2}):(\d{2})\b/i)) { r.s = clock(m[1], m[2], m[3]); if (!r.s) return null; }
  else if (cut(/\bat (\d{1,2})\b(?! ?%)/i)) { r.s = clock(m[1], 0, +m[1] < 8 ? 'pm' : ''); if (!r.s) return null; } else if (cut(/\b(?:at )?noon\b/i)) r.s = '12:00';
  s = s.replace(/^\s*(please )?(add|remind me to|remember to|i need to|i have to)\b/i, ' ').replace(/\s+/g, ' ').replace(/ ,/g, ',').replace(/^[\s,:-]+|[\s,:-]+$/g, '').replace(/\s+(on|at|by)$/i, '');
  if (!s) return null; r.t = s[0].toUpperCase() + s.slice(1); return r;
}
const JA_AI = /削除|消して|取り消|キャンセル|変更|延期|完了|終わった|日記|メモして|習慣|プロジェクト|目標|整理|提案|それから|その[後あ]|そして|[?;\n]/;
/** 助詞。「にんじん」「のり」這種字的開頭不能當成助詞拿掉。 */
const JP = '(?:までに|に(?![んくわおしちほ])|の(?![りみんど])|は(?![がさなしこいみ]))?', JW = '日月火水木金土';
function quickJa(text, today, weekStart = 1) {
  let s = text.normalize('NFKC').trim().replace(/[。.!]+$/, ''), m, dates = 0; if (!s || s.length > 60 || JA_AI.test(s)) return null;
  const r = { d: today, s: null, e: null, rep: null, pri: 0 }, cut = re => { m = s.match(re); if (m) s = s.replace(m[0], ' '); return m; }, at = (re, n) => { if (cut(new RegExp('(?:' + re + ')' + JP))) { r.d = addDays(today, n); dates++; } }, now = day(today).getDay();
  if (cut(/(?:重要|至急|緊急)(?:な|の|で|に)?[::、]?/)) r.pri = 1;
  if (cut(new RegExp('毎週\\s*([' + JW + '])曜日?' + JP))) { r.rep = 'weekly'; r.d = addDays(today, (JW.indexOf(m[1]) - now + 7) % 7); } else if (cut(new RegExp('毎日' + JP))) r.rep = 'daily'; else if (cut(new RegExp('平日(?:毎日)?' + JP))) r.rep = 'weekday'; else if (/毎[朝晩]/.test(s)) { r.rep = 'daily'; s = s.replace('毎朝', '朝').replace('毎晩', '夜'); }
  at('しあさって|明々後日', 3); at('明後日|あさって', 2); if (/明[朝晩]/.test(s)) { s = s.replace(/明([朝晩])/, (_, x) => x === '朝' ? '朝' : '夜'); r.d = addDays(today, 1); dates++; } at('明日|あした|あす(?![かぱ])', 1); if (/今[朝晩夜]/.test(s)) { s = s.replace(/今([朝晩夜])/, (_, x) => x === '朝' ? '朝' : '夜'); dates++; } at('今日|本日|きょう(?!だい|うだい)', 0);
  if (cut(new RegExp('(' + N + ')\\s*(日|週間)後' + JP))) { r.d = addDays(today, num(m[1]) * (m[2] === '日' ? 1 : 7)); dates++; }
  if (cut(new RegExp('(再来週|来週|今週)?の?\\s*([' + JW + '])曜日?' + JP))) { const off = x => (x - weekStart + 7) % 7; let k = off(JW.indexOf(m[2])) - off(now) + ({ 来週: 7, 再来週: 14 }[m[1]] || 0); if (!m[1] && k < 0) k += 7; r.d = addDays(today, k); dates++; }
  if (/来週|来月/.test(s)) return null;
  const y = +today.slice(0, 4), date = (yy, mo, dd) => { if (!(mo >= 1 && mo <= 12 && dd >= 1 && dd <= 31)) return false; r.d = (yy || y) + '-' + pad(mo) + '-' + pad(dd); if (!yy && r.d < today) r.d = (y + 1) + r.d.slice(4); dates++; return true; };
  if (cut(new RegExp('(?:(\\d{4})年)?\\s*(' + N + ')月\\s*(' + N + ')日' + JP)) || cut(new RegExp('(?:(\\d{4})[/-])?(\\d{1,2})[/-](\\d{1,2})(?!\\d)' + JP))) { if (!date(+m[1] || 0, num(m[2]), num(m[3]))) return null; }
  else if (cut(new RegExp('(?<![\\d第])(\\d{1,2})日(?![後間目分])' + JP))) { const dd = +m[1], t = +today.slice(8), mo = +today.slice(5, 7); if (dd >= t ? !date(0, mo, dd) : !date(mo === 12 ? y + 1 : y, mo % 12 + 1, dd)) return null; }
  if (dates > 1) return null;
  const T = '(午前|午後|早朝|朝|お?昼|夕方|夜|深夜)?\\s*の?\\s*(?:(\\d{1,2}):(\\d{2})|(' + N + ')時(?!間)\\s*(半|' + N + '(?=分))?分?)';
  const read = (g, prev) => { let h = g[2] != null ? +g[2] : num(g[4]), mi = g[3] != null ? +g[3] : g[5] === '半' ? 30 : g[5] ? num(g[5]) : 0; const p = g[1] || prev; if (/午後|夕方|夜/.test(p || '') && p !== '深夜' && h < 12) h += 12; else if (/昼/.test(p || '') && h < 6) h += 12; else if (p === '深夜' && h > 8 && h < 12) h += 12; else if (!p && g[2] == null && h >= 1 && h <= 5) h += 12; return h <= 24 && mi < 60 ? [pad(h % 24) + ':' + pad(mi), p] : null; };
  if (cut(new RegExp(T + '\\s*(?:から|~|〜|-)\\s*' + T + '(?:まで)?' + JP))) { const a = read(m), b = read(m.slice(5), m[1]); if (!a || !b) return null; r.s = a[0]; r.e = b[0]; }
  else if (cut(new RegExp(T + '(?:から|頃|ごろ)?' + JP))) { const a = read(m); if (!a || new RegExp(T).test(s)) return null; r.s = a[0]; }
  s = s.replace(/\s+/g, ' ').trim().replace(/を?(?:追加|登録)(?:して)?(?:ください)?$/, '').replace(/^[、,\s]+|[、,\s]+$/g, '').replace(/^[をがで](?=[\u4e00-\u9fff\u30a0-\u30ff])/, '').replace(/([\u3040-\u30ff\u4e00-\u9fff]) (?=[\u3040-\u30ff\u4e00-\u9fff])/g, '$1');
  if (!s) return null; r.t = s; return r;
}
/** 有假名,或是只有日文才會這樣寫的詞。「明天」「點」「星期」出現就當中文。 */
export const isJa = s => !/[點点嗎吗這这]|[明後后]天|星期|禮拜|礼拜/.test(s) && /[\u3041-\u3096\u30a1-\u30fa]|毎|曜|明後日|午前|午後\s*\d|再来|会議|円/.test(s);
export const quick = (text, today, weekStart) => isJa(text) ? quickJa(text, today, weekStart) : /[\u4e00-\u9fff]/.test(text) ? quickZh(text, today, weekStart) : quickEn(text, today, weekStart);

/** 一句話講好幾件事:「明天下午三點開會,四點去銀行」。每一段都看得懂才回傳陣列,否則回傳 null。 */
export function many(text, today, weekStart) {
  const one = quick(text, today, weekStart); if (one) return [one];
  const parts = (isJa(text) ? text.normalize('NFKC').split(/[、,。\n]|それから|その後|そして/) : text.normalize('NFKC').split(/[,;。\n]|然[後后]|接[著着]|[還还]有|另外|以及|[順顺]便|\b(?:and )?then\b|\band also\b/i)).map(x => x.trim()).filter(Boolean); if (parts.length < 2 || parts.length > 12) return null;
  const out = []; let prev = null;
  for (const p of parts) {
    const r = quick(p, today, weekStart); if (!r) return null;
    if (prev && r.d === today && !r.rep && !/今[天日早晚朝夜晩]|本日|today|tonight/i.test(p)) r.d = prev.d;
    if (prev?.s >= '12:00' && r.s && r.s < '08:00' && r.d === prev.d && !/凌晨|清晨|早|上午|半夜|朝|午前|深夜|am\b/i.test(p)) { const up = x => x && pad(+x.slice(0, 2) + 12) + x.slice(2); r.s = up(r.s); if (r.e && r.e < '12:00') r.e = up(r.e); }
    out.push(prev = r);
  }
  return out;
}
