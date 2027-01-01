// 每日頭條。直接向公開的來源讀標題,不經過別的伺服器,也不會送出計劃內容。打開小工具才會連線。
import { LS, get } from './store.js';
export const TOPICS = ['world', 'ai', 'study'], KEEP = 3 * 36e5;
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
export const text = s => { const un = v => v.replace(/&(#x?[\da-f]+|\w+);/gi, (m, c) => { if (c[0] !== '#') return ENT[c] ?? m; const n = /^#x/i.test(c) ? parseInt(c.slice(2), 16) : +c.slice(1); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : ''; }); return un(un(String(s ?? '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')).replace(/<(style|sup|script)\b[\s\S]*?<\/\1>/gi, '').replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim(); };
export const link = u => { try { const x = new URL(u); return x.protocol === 'https:' ? x.href : ''; } catch { return ''; } };
/** 長文只留前面一兩句。 */
export const brief = (s, n = 180) => { s = text(s).replace(/^(abstract|background|summary|objectives?)[:.\s]+/i, ''); if (s.length <= n) return s; const cut = s.slice(0, n), i = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('。')); return i > n * .4 ? cut.slice(0, i + 1) : cut.replace(/\s+\S*$/, '') + '…'; };
const item = (src, t, u, s = '', at = 0) => ({ src, t: text(t).slice(0, 240), u: link(u), s: brief(s), at: at || 0 }), good = L => L.filter((x, i) => x.t && x.u && L.findIndex(y => y.u === x.u) === i);
export const rss = (xml, src) => good([...xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/g)].map(([, b]) => { const f = k => b.match(new RegExp(`<${k}\\b[^>]*>([\\s\\S]*?)</${k}>`))?.[1]; return item(src, f('title'), text(f('link')), f('description'), Date.parse(f('pubDate'))); }));
/** 維基百科「新聞動態」的第一份清單。 */
export function wiki(html, host, after = '') {
  const from = after ? html.indexOf(after) : 0; if (from < 0) return []; const ul = html.slice(from).match(/<ul>([\s\S]*?)<\/ul>/)?.[1] || '';
  return good([...ul.matchAll(/<li\b[^>]*>([\s\S]*?)(?=<\/li>|<li\b)/g)].map(([, b]) => { const h = (b.match(/<b>[\s\S]*?href="([^"]+)"/) || b.match(/href="([^"]+)" title="\d{4}年/) || b.match(/href="(\/wiki\/[^":]+)"/))?.[1] || ''; return item('Wikipedia', text(b).replace(/（圖）|（图）|\s*\([^)]*pictured\)/g, ''), h && new URL(text(h), `https://${host}`).href); }));
}
const ABOUT = /\b(A\.?I\.?|AGI|LLMs?|GPT|ChatGPT|OpenAI|Anthropic|Claude|Gemini|DeepMind|DeepSeek|Qwen|Llama|Mistral|Grok|neural|models?|agents?|machine learning)\b/i;
export const hn = j => good((j.hits || []).filter(h => ABOUT.test(h.title) && !/^(Ask|Show|Tell) HN/.test(h.title)).sort((a, b) => b.points - a.points).map(h => item('Hacker News', h.title, h.url || `https://news.ycombinator.com/item?id=${h.objectID}`, '', h.created_at_i * 1000)));
export const hf = j => good([...(Array.isArray(j) ? j : [])].sort((a, b) => (b.paper?.upvotes || 0) - (a.paper?.upvotes || 0)).map(x => item('Hugging Face', x.title || x.paper?.title, `https://huggingface.co/papers/${x.paper?.id}`, x.summary || x.paper?.summary, Date.parse(x.publishedAt))));
export const pmc = j => good((j.resultList?.result || []).filter(p => p.doi && (p.abstractText || '').length > 200).map(p => item((p.journalInfo?.journal?.title || '').replace(/\s*\(.*/, '').replace(/^The New England journal.*/i, 'NEJM').replace(/^Lancet$/, 'The Lancet') || 'Europe PMC', text(p.title).replace(/\.$/, ''), 'https://doi.org/' + p.doi, p.abstractText, Date.parse(p.firstPublicationDate))));
/** 兩個來源輪流放,同一本期刊不會佔滿。 */
export function mix(lists, n = 6) { const out = []; for (let i = 0; out.length < n && lists.some(L => i < L.length); i++) for (const L of lists) if (L[i] && out.length < n) out.push(L[i]); return out; }
export const spread = L => mix([...new Set(L.map(x => x.src))].map(s => L.filter(x => x.src === s)), L.length);

const grab = async (u, as = 'json') => { const r = await fetch(u, { signal: AbortSignal.timeout(15000), credentials: 'omit', referrerPolicy: 'no-referrer' }); if (!r.ok) throw Error('http ' + r.status); return r[as](); };
const WIKI = { en: ['en', 'Template:In the news'], ja: ['ja', 'Portal:最近の出来事', 'id="ヘッドライン"'], 'zh-TW': ['zh', 'Template:Itn'], 'zh-CN': ['zh', 'Template:Itn'] };
const wikiOf = async lang => { const [h, p, after] = WIKI[lang] || WIKI.en, host = h + '.wikipedia.org', q = new URLSearchParams({ action: 'parse', page: p, prop: 'text', format: 'json', formatversion: 2, origin: '*', ...(h === 'zh' && { variant: lang.toLowerCase() }) }); return wiki((await grab(`https://${host}/w/api.php?${q}`)).parse?.text || '', host, after); };
const HANS = /[陈宁罢资国华网报图书战军飞机员连运边风电脑亿银钱红绿组织结给统经济产业术语认设计访让议词试该调谈请误读课谁门压击维亚买开务坚续间实论题这么们说对时过还发现进状态头卫总结习惯专计划献长东车门问关闭]/;
const SRC = {
  world: lang => [wikiOf(lang), ...(lang === 'ja' ? [] : [grab('https://rss.dw.com/xml/rss-' + (lang === 'en' ? 'en-world' : 'chi-all'), 'text').then(x => { const L = rss(x, 'DW'); return lang === 'zh-TW' ? [...L.filter(v => !HANS.test(v.t)), ...L.filter(v => HANS.test(v.t))] : L; })])],
  ai: () => [grab(`https://hn.algolia.com/api/v1/search_by_date?tags=story&query=AI&numericFilters=points>60,created_at_i>${Math.floor(Date.now() / 1000) - 172800}&hitsPerPage=40`).then(hn)],
  study: () => { const d = n => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10), q = `(${['Nature', 'Science', 'Cell', 'N Engl J Med', 'Lancet'].map(x => `JOURNAL:"${x}"`).join(' OR ')}) AND HAS_ABSTRACT:Y AND FIRST_PDATE:[${d(14)} TO ${d(0)}] sort_date:y`; return [grab('https://huggingface.co/api/daily_papers?limit=30').then(hf), grab('https://www.ebi.ac.uk/europepmc/webservices/rest/search?' + new URLSearchParams({ query: q, resultType: 'core', format: 'json', pageSize: 40 })).then(pmc).then(spread)]; },
};
export const cache = () => LS.get('news', null) || { at: 0, L: {} };
export const topics = () => { const T = get('tools').news; return Array.isArray(T) && T.some(x => TOPICS.includes(x)) ? TOPICS.filter(x => T.includes(x)) : TOPICS; };
export const stale = (lang, now = Date.now()) => { const c = cache(); return c.lang !== lang || now - c.at > KEEP || topics().some(k => !c.L[k]); };
/** 讀最新的標題。某個來源讀不到時,用其他來源;整類都讀不到就留著上次的。 */
export async function load(lang) {
  const c = cache(), old = c.lang === lang ? c.L : {}, L = { ...old }; let ok = 0;
  await Promise.all(topics().map(async k => { const got = (await Promise.allSettled(SRC[k](lang))).filter(r => r.status === 'fulfilled' && r.value.length).map(r => r.value); if (got.length) { ok++; L[k] = mix(got.reverse()); } }));
  if (!ok) throw Error('news'); LS.set('news', { at: Date.now(), lang, L }); return L;
}
/** 一次只給模型一則,免得小模型把不同新聞混在一起。 */
export const ask = (x, rule) => [{ role: 'system', content: rule }, { role: 'user', content: x.t + (x.s ? '\n' + x.s : '') }];
/** 摘要會跟著計劃同步,所以在電腦產生後手機也看得到。 */
export const said = lang => { const n = get('news'); return n.lang === lang && n.M ? n.M : {}; };
