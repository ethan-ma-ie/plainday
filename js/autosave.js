// 自動備份到電腦資料夾(電腦版 Chrome 和 Edge)。寫入前先跟檔案裡的內容合併,所以重選舊資料夾會把計劃讀回來,不會被空白的蓋掉。
import * as store from './store.js';
import { LS } from './store.js';
export const FILE = 'Plainday-backup.json';
const ua = () => globalThis.navigator?.userAgent || '';
/** iPad 的 Safari 會自稱 Mac,所以另外看觸控點數。 */
export const device = () => /iPhone|iPad|iPod/.test(ua()) || (/Macintosh/.test(ua()) && navigator.maxTouchPoints > 1) ? 'ios' : globalThis.navigator?.userAgentData?.mobile || /Android|Mobile/i.test(ua()) ? 'android' : 'pc';
export const can = () => typeof globalThis.showDirectoryPicker === 'function' && device() === 'pc';
const WEEK = 7 * 864e5;
/** 今天頁要不要提醒備份:'' 不用、none 沒備份過、old 上次備份超過 7 天而且之後有改、paused 自動備份停住了。 */
export function need(synced, now = Date.now()) {
  if (now - LS.get('bkLater', 0) < WEEK) return '';
  if (['ask', 'err', 'bad'].includes(status.s)) return 'paused';
  if (status.s === 'ok' || synced || [...store.S.values()].filter(d => d.k !== 'menu').length < 5) return '';
  const at = LS.get('bkMan', 0); if (!at) return 'none';
  return now - at > WEEK && [...store.R.values()].some(r => Object.values(r.t).some(x => x > at)) ? 'old' : '';
}
/** s:off 沒開、ok 正常、ask 要重新允許、err 寫不進去、bad 檔案讀不懂 */
export const status = { s: 'off', name: '', at: 0 };
let dir = null, mark = null, timer = 0, queue = Promise.resolve(), tell = () => {};
const set = (s, more) => { Object.assign(status, { s }, more); tell(); };
/** 兩個分頁不要同時寫。有些隱私設定會擋掉鎖,那就直接寫。 */
async function locked(f) { let began = false; const run = () => { began = true; return f(); }; if (!globalThis.navigator?.locks) return f(); try { return await navigator.locks.request('plainday-backup', run); } catch (e) { if (began) throw e; return f(); } }

/** 回傳從檔案讀回幾筆。 */
async function write(d) {
  const f = await d.getFileHandle(FILE, { create: true }), old = await f.getFile(); let got = 0;
  if (old.size && old.lastModified !== mark) {
    const text = await old.text(); let ok = false; try { ok = JSON.parse(text).app === 'plainday'; } catch {}
    if (!ok) throw Error('bad'); got = store.restore(text);
  }
  const w = await f.createWritable(); await w.write(store.backup()); await w.close(); mark = (await f.getFile()).lastModified; return got;
}
const failed = async (e, d) => set(e.message === 'bad' ? 'bad' : await d.queryPermission({ mode: 'readwrite' }).catch(() => '') === 'prompt' ? 'ask' : 'err');
export function save() {
  clearTimeout(timer); timer = 0;
  return queue = queue.then(async () => { const d = dir; if (!d || status.s === 'ask') return; try { await locked(() => write(d)); const at = Date.now(); LS.set('bkAt', at); set('ok', { at }); } catch (e) { await failed(e, d); } });
}
const later = () => { if (dir) { clearTimeout(timer); timer = setTimeout(save, 2000); } };

/** 選資料夾。取消就回傳 null。 */
export async function pick() {
  let d; try { d = await showDirectoryPicker({ id: 'plainday', mode: 'readwrite', startIn: 'documents' }); } catch (e) { if (e.name === 'AbortError') return null; throw e; }
  await queue; const was = mark; mark = null; let got; try { got = await locked(() => write(d)); } catch (e) { mark = was; throw e; }
  dir = d; await store.kv.put('dir', d).catch(() => {}); const at = Date.now(); LS.set('bkAt', at); set('ok', { name: d.name, at }); return got;
}
/** 瀏覽器重開後可能要再允許一次,只能在使用者按下按鈕時問。 */
export async function allow() { if (!dir) return; if (await dir.requestPermission({ mode: 'readwrite' }).catch(() => 'denied') === 'granted') { set('ok'); await save(); } return status.s === 'ok'; }
/** 停止備份,資料夾裡的檔案留著。 */
export async function stop() { clearTimeout(timer); await queue; dir = null; mark = null; await store.kv.put('dir', null); set('off', { name: '', at: 0 }); }
export async function start(changed) {
  tell = changed; if (!can()) return; dir = await store.kv.get('dir').catch(() => null) || null; if (!dir) return;
  Object.assign(status, { name: dir.name, at: LS.get('bkAt', 0) });
  const p = await dir.queryPermission({ mode: 'readwrite' }).catch(() => 'prompt'); set(p === 'granted' ? 'ok' : 'ask'); if (p === 'granted') save();
}
store.onChange(w => { if (w === 'edit' || w === 'sync') later(); });
globalThis.document?.addEventListener('visibilitychange', () => { if (document.hidden && timer) save(); });
