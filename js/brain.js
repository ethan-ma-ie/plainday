// 在背景執行的開源模型。用到才載入 WebLLM(Apache-2.0,放在 vendor/)。
let W, engine, now = ''; const lib = async () => W ||= await import('../vendor/web-llm.js');
/** 工作一件一件做,不會同時跑兩個回答。 */
let line = Promise.resolve();
async function load(id, model) {
  if (engine && now === model) return; await lib(); await engine?.unload(); now = '';
  engine = await W.CreateMLCEngine(model, { logLevel: 'ERROR', initProgressCallback: p => postMessage({ id, step: p.progress }) }, { context_window_size: 8192 }); now = model;
}
const jobs = {
  load: ({ id, model }) => load(id, model),
  async have({ models }) { await lib(); const out = []; for (const m of models) if (await W.hasModelInCache(m)) out.push(m); return out; },
  async drop({ model }) { await lib(); await W.deleteModelAllInfoInCache(model); },
  async ask({ id, model, messages, max }) {
    await lib(); if (now !== model && !await W.hasModelInCache(model)) throw Error('gone_model'); // 被瀏覽器清掉了,不要自己重新下載
    await load(id, model); await engine.resetChat(); const r = await engine.chat.completions.create({ messages, temperature: .3, max_tokens: max, extra_body: { enable_thinking: false } }); return r.choices[0].message.content;
  },
};
onmessage = ({ data }) => { line = line.then(async () => { try { postMessage({ id: data.id, out: await jobs[data.op](data) }); } catch (e) { postMessage({ id: data.id, error: /memory|device|lost/i.test(e?.message) ? 'memory' : String(e?.message || e) }); } }); };
