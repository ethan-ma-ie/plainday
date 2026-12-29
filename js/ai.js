// 自己帶金鑰,可以同時接好幾個。金鑰只留在這台裝置,直接連到使用者選的服務,中間沒有別的伺服器。
import { LS } from './store.js';
export const PRESET = {
  anthropic: { name: 'Claude (Anthropic)', s: 'Claude', base: 'https://api.anthropic.com/v1', model: 'claude-opus-5-6', keys: 'https://platform.claude.com/settings/keys' },
  openai: { name: 'GPT (OpenAI)', s: 'GPT', base: 'https://api.openai.com/v1', keys: 'https://platform.openai.com/api-keys' },
  gemini: { name: 'Gemini (Google)', s: 'Gemini', base: 'https://generativelanguage.googleapis.com/v1beta/openai', keys: 'https://aistudio.google.com/apikey' },
  xai: { name: 'Grok (xAI)', s: 'Grok', base: 'https://api.x.ai/v1', keys: 'https://console.x.ai' },
  mistral: { name: 'Mistral', base: 'https://api.mistral.ai/v1', keys: 'https://console.mistral.ai/api-keys' },
  deepseek: { name: 'DeepSeek', base: 'https://api.deepseek.com/v1', keys: 'https://platform.deepseek.com/api_keys' },
  groq: { name: 'Groq', base: 'https://api.groq.com/openai/v1', keys: 'https://console.groq.com/keys' },
  openrouter: { name: 'OpenRouter', base: 'https://openrouter.ai/api/v1', keys: 'https://openrouter.ai/keys' },
  ollama: { name: 'Ollama', base: 'http://localhost:11434/v1', local: true },
  custom: { name: 'OpenAI API', base: '' },
};
/** 已經接好的 AI,排第一個的是主要的。舊版只能接一個,存在 ai 這個欄位。 */
export const list = () => LS.get('ais', null) || (LS.get('ai', null) ? [{ id: 'a1', ...LS.get('ai') }] : []);
export const keep = L => { LS.set('ais', L); LS.set('ai', null); };
export const conf = id => { const L = list(); return L.find(c => c.id === id) || L[0] || null; };
export const ready = () => list().length > 0;
export const label = c => { const P = PRESET[c.kind] || PRESET.custom, n = P.s || P.name; return list().filter(x => x.kind === c.kind).length > 1 || c.kind === 'custom' ? `${n} · ${c.model}` : n; };
/** 一段對話裡可能有好幾個 AI 的回答,要接著問哪一個,就只給它看自己說過的(沒說過就看第一個)。 */
export function thread(ms, by) { const out = []; for (let i = 0; i < ms.length;) { if (ms[i].r === 'u') { out.push(ms[i++]); continue; } const g = []; while (ms[i]?.r === 'a') g.push(ms[i++]); out.push(g.findLast(m => m.by === by) || g[0]); } return out; }
const head = c => c.kind === 'anthropic' ? { 'x-api-key': c.key, 'anthropic-version': '2026-10-21', 'anthropic-dangerous-direct-browser-access': 'true' } : c.key ? { Authorization: 'Bearer ' + c.key } : {};
async function call(c, path, body) {
  let r; try { r = await fetch(c.base.replace(/\/+$/, '') + path, { method: body ? 'POST' : 'GET', headers: { ...head(c), ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) }); } catch { throw Error('offline'); }
  if (r.status === 401 || r.status === 403) throw Error('key'); if (r.status === 404) throw Error('model'); if (r.status === 429) throw Error('limit');
  const j = await r.json().catch(() => ({})); if (!r.ok) throw Error(j.error?.message || 'http ' + r.status); return j;
}
export const models = async c => ((await call(c, '/models')).data || []).map(m => String(m.id).replace(/^models\//, ''));
/** messages: [{ role: 'user' | 'assistant', content }],回傳純文字。 */
export async function ask(messages, c = conf()) {
  if (!c) throw Error('none'); if (typeof messages === 'string') messages = [{ role: 'user', content: messages }];
  if (c.kind === 'anthropic') {
    const j = await call(c, '/messages', { model: c.model, max_tokens: 16000, messages });
    if (j.stop_reason === 'refusal') throw Error('refusal'); return (j.content || []).filter(b => b.type === 'text').map(b => b.text).join('').trim();
  }
  const j = await call(c, '/chat/completions', { model: c.model, messages }); return String(j.choices?.[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim();
}
export function pickJson(t) { const a = t.indexOf('{'), b = t.lastIndexOf('}'); if (a < 0 || b < a) throw Error('format'); try { return JSON.parse(t.slice(a, b + 1)); } catch { throw Error('format'); } }
/** 聊天時模型把要改的內容放在 ```ops 區塊,這裡拆成給人看的文字和要執行的動作。 */
export function splitOps(t) { let ops = []; const text = t.replace(/```(?:ops|json)?\s*(\[[\s\S]*?\])\s*```/g, (m, j) => { try { const v = JSON.parse(j); if (v.every(x => x?.op)) { ops = ops.concat(v); return ''; } } catch {} return m; }).trim(); return { text, ops }; }
