// 開源模型,在使用者自己的裝置上跑。計劃內容不會傳出去,只有第一次下載模型要連網。
import { LS } from './store.js';
/** mb 是下載大小,gb 是需要的顯示記憶體。 */
export const MODELS = [
  { id: 'Qwen3.5-4B-q4f16_1-MLC', name: 'Qwen3.5 4B', mb: 2390, gb: 4, page: 'https://huggingface.co/Qwen/Qwen3.5-4B' },
  { id: 'Qwen3.5-2B-q4f16_1-MLC', name: 'Qwen3.5 2B', mb: 1083, gb: 2.5, page: 'https://huggingface.co/Qwen/Qwen3.5-2B' },
];
export const OLLAMA = 'http://localhost:11434/v1';
/** 現在用哪個:{ kind: 'web', id } 或 { kind: 'ollama', base, model }。 */
export const conf = () => { const c = LS.get('aiUse', null); return c?.kind === 'ollama' ? c : MODELS.some(m => m.id === c?.id) ? c : null; };
export const use = c => { if (engine) stop(); LS.set('aiUse', c); };
export const ready = () => !!conf();
export const label = (c = conf()) => !c ? '' : c.kind === 'ollama' ? 'Ollama · ' + c.model : MODELS.find(m => m.id === c.id).name;
/** 舊版存在這台裝置的付費 AI 金鑰,功能拿掉了就一起刪掉。原本就用 Ollama 的留著。 */
export function tidy() { const L = LS.get('ais', null) || [LS.get('ai', null)].filter(Boolean); if (!L.length) return; const o = L.find(c => c.kind === 'ollama' && c.model); if (o && !conf()) LS.set('aiUse', { kind: 'ollama', base: o.base, model: o.model }); LS.set('ais', null); LS.set('ai', null); }
export const phone = (n = globalThis.navigator) => /iPhone|iPad|iPod|Android/i.test(n?.userAgent || '') || (/Mac/.test(n?.userAgent || '') && n.maxTouchPoints > 1);
/** 這台裝置能不能跑:ok、phone、gpu。 */
export async function support() { if (phone()) return 'phone'; try { const a = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' }); return a?.features.has('shader-f16') ? 'ok' : 'gpu'; } catch { return 'gpu'; } }

/** 瀏覽器是不是只給了 Intel 內建顯示卡。Windows 筆電有兩張顯示卡時常這樣,網頁不能自己換,要使用者去系統設定改。 */
export const slowCard = i => i?.vendor === 'intel' && /^(gen-|xe-lp)/.test(i.architecture || '');
export async function card() { try { const a = await navigator.gpu.requestAdapter({ powerPreference: 'high-performance' }); return slowCard(a.info || await a.requestAdapterInfo()); } catch { return false; } }

/* ---------- 瀏覽器裡的模型,放在 worker 裡跑,畫面不會卡住 ---------- */
let engine = null, seq = 0, idle = 0; const wait = new Map();
export function stop() { clearTimeout(idle); engine?.terminate(); engine = null; for (const { no } of wait.values()) no(Error('stopped')); wait.clear(); }
function send(op, data, onStep) {
  if (!engine) { engine = new Worker(new URL('./brain.js', import.meta.url), { type: 'module' }); engine.onmessage = ({ data: m }) => { const w = wait.get(m.id); if (!w) return; if (m.step != null) return w.onStep?.(m.step); wait.delete(m.id); m.error ? w.no(Error(m.error)) : w.ok(m.out); if (!wait.size) rest(); }; engine.onerror = () => { for (const { no } of wait.values()) no(Error('brain')); wait.clear(); stop(); }; }
  clearTimeout(idle); return new Promise((ok, no) => { wait.set(++seq, { ok, no, onStep }); engine.postMessage({ id: seq, op, ...data }); });
}
/** 五分鐘沒用就關掉,把顯示記憶體還給電腦。 */
const rest = () => { clearTimeout(idle); idle = setTimeout(() => { if (!wait.size) stop(); }, 3e5); };
/** 下載並試開。onStep 收到 0 到 1。 */
export async function install(id, onStep) {
  const m = MODELS.find(x => x.id === id), room = await navigator.storage?.estimate?.().catch(() => null); if (room?.quota && room.quota - room.usage < m.mb * 1.1e6) throw Error('room');
  await navigator.storage?.persist?.().catch(() => {}); stop(); await send('load', { model: id }, onStep);
  const s = plain(await send('ask', { model: id, messages: [{ role: 'user', content: 'Say hello and count from one to ten in words.' }], max: 40 })); if (!s || junk(s)) { stop(); throw Error('garbled'); } LS.set('aiUse', { kind: 'web', id }); // 舊瀏覽器可能只吐得出亂碼,先試一題
}
export async function remove(id) { stop(); await send('drop', { model: id }); stop(); if (conf()?.id === id) LS.set('aiUse', null); }
export const installed = async () => { const L = await send('have', { models: MODELS.map(m => m.id) }); return L; };

/* ---------- 問 ---------- */
const plain = s => String(s || '').replace(/<think>[\s\S]*?(<\/think>|$)/g, '').replace(/^\s*#{1,6}\s*/gm, '').replace(/\*\*(.+?)\*\*/g, '$1').trim();
async function call(c, path, body) {
  let r; try { r = await fetch(c.base.replace(/\/+$/, '') + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}); } catch { throw Error('ollama'); }
  if (r.status === 404) throw Error('model'); const j = await r.json().catch(() => ({})); if (!r.ok) throw Error(j.error?.message || 'http ' + r.status); return j;
}
export const models = async base => ((await call({ base }, '/models')).data || []).map(m => String(m.id));
/** 顯示卡算錯時,模型會一直吐同一個符號(常見是驚嘆號)。這種不能存。 */
export const junk = s => /^(.)\1{7,}/su.test(s) || /([!?.,。!])\1{19,}/.test(s);
/** quick:改寫一句話這種簡單的事,不讓模型先想很久。
 *  messages: [{ role: 'system' | 'user' | 'assistant', content }],回傳純文字。 */
export async function ask(messages, max = 600, quick = false) {
  const c = conf(); if (!c) throw Error('none');
  if (c.kind === 'ollama' && quick) try { return plain((await call(c, '/chat/completions', { model: c.model, messages, temperature: .3, reasoning_effort: 'none' })).choices?.[0]?.message?.content); } catch (e) { if (['ollama', 'model'].includes(e.message)) throw e; } // 不認得這個選項的,照一般方式問
  if (c.kind === 'ollama') return plain((await call(c, '/chat/completions', { model: c.model, messages, temperature: .3 })).choices?.[0]?.message?.content);
  const s = plain(await send('ask', { model: c.id, messages, max })); if (junk(s)) { stop(); throw Error('garbled'); } return s;
}
/** 有沒有只在簡體出現的字。模型偶爾會寫錯字體。 */
export const simplified = s => (String(s).match(/[买开务坚续间实论题这么们说对时过还发现进状态头卫总结习惯专计划献长东车门问关闭]/g) || []).length > 1;
/** 每行一項的回答拆成清單,前面的編號和符號拿掉。 */
export const lines = s => plain(s).split('\n').map(x => x.replace(/^\s*(?:[-*•・]|\(?\d+[.)、）．])\s*/, '').trim()).filter(Boolean);
