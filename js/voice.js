// 語音輸入。瀏覽器不支援,或 iPhone 加到主畫面後收不到字(WebKit 321436)時,改用鍵盤上的麥克風。
const SR = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition; let rec = null, off = false;
export const can = () => !!SR && !off && globalThis.isSecureContext;
export const active = () => !!rec;
export const stop = () => rec?.stop();
export function start({ lang, onText, onEnd, onFail }) {
  let quiet, heard = false, done = false; const r = rec = new SR(); r.lang = lang; r.interimResults = true; r.continuous = true;
  const end = fail => { if (done) return; done = true; clearTimeout(quiet); clearTimeout(dog); rec = null; if (fail) { try { r.abort(); } catch {} onFail(fail); } else onEnd(); };
  const dog = setTimeout(() => heard || end('silent'), 8000);
  r.onresult = e => { if (done) return; heard = true; onText([...e.results].map(x => x[0].transcript).join('')); clearTimeout(quiet); quiet = setTimeout(() => r.stop(), 2200); };
  r.onerror = e => { if (e.error === 'no-speech') return end('silent'); if (e.error === 'aborted') return; off = true; end('blocked'); };
  r.onend = () => end(heard ? '' : 'silent'); try { r.start(); } catch { off = true; end('blocked'); }
}
