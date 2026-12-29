#!/usr/bin/env node
// 在自己的電腦上開 Plainday。零相依,只需要 Node 20 以上。
//   node server.js              只有這台電腦能開
//   node server.js --lan        同一個 Wi-Fi 的手機也能開、也能同步(需要配對碼)
//   --open 開好後打開瀏覽器,--port 4173 換連接埠
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import crypto from 'node:crypto';
import { execFile, exec } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { mergeAll } from './js/merge.js'; import { invoices, decode } from './js/money.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const TYPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const PUBLIC = /^(index\.html|sw\.js|manifest\.webmanifest|(css|js|lang|icons|vendor)\/[\w.-]+)$/; // 只給得出網頁本身的檔案
const lanIps = () => Object.values(os.networkInterfaces()).flat().filter(a => a && a.family === 'IPv4' && !a.internal).map(a => a.address).sort((a, b) => b.startsWith('192.168.') - a.startsWith('192.168.')); // 家用網路排前面,虛擬網卡排後面
const loopback = a => /^(127\.|::1$|::ffff:127\.)/.test(a || '');
const isObj = v => v && typeof v === 'object' && !Array.isArray(v);

/** trustLocal:這台電腦自己的瀏覽器不用配對碼。測試時會關掉。 */
export function createServer({ home = process.env.PLAINDAY_HOME || path.join(os.homedir(), '.plainday'), downloads = process.env.PLAINDAY_DOWNLOADS || path.join(os.homedir(), 'Downloads'), lan = false, trustLocal = true } = {}) {
  fs.mkdirSync(home, { recursive: true });
  const DATA = path.join(home, 'planner.json'), CODE = path.join(home, 'pair-code');
  let code = ''; try { code = fs.readFileSync(CODE, 'utf8').trim(); } catch {} if (!/^[a-z0-9]{10}$/.test(code)) { code = Array.from(crypto.randomBytes(10), b => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join(''); fs.writeFileSync(CODE, code, { mode: 0o600 }); }
  let docs = {}; try { docs = JSON.parse(fs.readFileSync(DATA, 'utf8')).docs; } catch (e) { if (e.code !== 'ENOENT') fs.renameSync(DATA, DATA + '.broken-' + Date.now()); }
  const save = () => { const tmp = DATA + '.tmp'; fs.writeFileSync(tmp, JSON.stringify({ app: 'plainday', v: 1, docs }), { mode: 0o600 }); fs.renameSync(tmp, DATA); };
  let fails = [], cached = null, reading = null;
  const status = () => cached && Date.now() - cached.at < 6e4 ? Promise.resolve(cached) : reading ||= new Promise((ok, no) => execFile(process.execPath, [path.join(ROOT, 'monitor', 'collector.cjs')], { env: { ...process.env, PLAINDAY_HOME: home }, timeout: 12e4, maxBuffer: 1 << 24, windowsHide: true }, (e, out) => { reading = null; if (e) return no(e); try { ok(cached = JSON.parse(out)); } catch (x) { no(x); } }));

  /** 「下載」資料夾裡最近的發票檔。只看最上層的 CSV,不是發票的檔案不會回傳任何內容。 */
  const found = () => { let L = []; try { L = fs.readdirSync(downloads, { withFileTypes: true }); } catch { return []; }
    return L.filter(e => e.isFile() && /\.csv$/i.test(e.name)).map(e => { const f = path.join(downloads, e.name); try { const s = fs.statSync(f); return { f, id: e.name + '|' + Math.round(s.mtimeMs), at: s.mtimeMs, size: s.size }; } catch { return null; } }).filter(x => x && x.size < 5e6 && Date.now() - x.at < 120 * 864e5).sort((a, b) => b.at - a.at).slice(0, 20).map(x => { try { const list = invoices(decode(fs.readFileSync(x.f))); return list?.length ? { id: x.id, list } : null; } catch { return null; } }).filter(Boolean); };

  const server = http.createServer(async (req, res) => {
    const send = (s, body, type = 'application/json', more = {}) => { res.writeHead(s, { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY', 'Cache-Control': 'no-cache', ...more }); res.end(req.method === 'HEAD' ? undefined : type === 'application/json' ? JSON.stringify(body) : body); };
    try {
      // 只認得自己的位址,擋掉假網域指到這台電腦的手法(DNS rebinding)
      const host = (req.headers.host || '').replace(/:\d+$/, ''); if (!['localhost', '127.0.0.1', '[::1]', ...(lan ? lanIps() : [])].includes(host)) return send(403, { error: 'host' });
      const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (!url.startsWith('/api/')) {
        if (!['GET', 'HEAD'].includes(req.method)) return send(405, { error: 'method' });
        const f = url === '/' ? 'index.html' : url.slice(1); if (!PUBLIC.test(f) || f.includes('..')) return send(404, 'Not found', 'text/plain');
        const file = path.join(ROOT, f); if (!fs.existsSync(file)) return send(404, 'Not found', 'text/plain'); return send(200, fs.readFileSync(file), TYPE[path.extname(f)] || 'application/octet-stream');
      }
      const origin = req.headers.origin; if (req.headers['x-plainday'] !== '1' || (origin && origin !== 'http://' + req.headers.host)) return send(403, { error: 'origin' });
      const mine = trustLocal && loopback(req.socket.remoteAddress);
      if (!mine) {
        fails = fails.filter(x => Date.now() - x < 6e4); if (fails.length >= 10) return send(429, { error: 'limit' });
        const got = Buffer.from(String(req.headers['x-plainday-code'] || '')), want = Buffer.from(code); if (got.length !== want.length || !crypto.timingSafeEqual(got, want)) { fails.push(Date.now()); return send(401, { error: 'code' }); }
      }
      if (url === '/api/hello') return send(200, { app: 'plainday', lan, mine, urls: mine && lan ? lanIps().map(ip => `http://${ip}:${server.address().port}/#pair=${code}`) : [] });
      if (url === '/api/invoices') return mine ? send(200, { files: found() }) : send(403, { error: 'local' });
      if (url === '/api/status') return send(200, await status());
      if (url === '/api/sync' && req.method === 'GET') return send(200, { docs });
      if (url === '/api/sync' && req.method === 'POST') {
        let size = 0; const chunks = []; for await (const c of req) { if ((size += c.length) > 32e6) return send(413, { error: 'size' }); chunks.push(c); }
        const j = JSON.parse(Buffer.concat(chunks).toString('utf8')); if (!isObj(j?.docs) || !Object.values(j.docs).every(r => isObj(r) && isObj(r.d) && isObj(r.t))) return send(400, { error: 'format' });
        const { out, forA } = mergeAll(docs, j.docs); docs = out; if (forA.length) save(); return send(200, { ok: true, changed: forA.length });
      }
      send(404, { error: 'path' });
    } catch (e) { if (!res.headersSent) send(e instanceof SyntaxError || e instanceof URIError ? 400 : 500, { error: 'server' }); }
  });
  return Object.assign(server, { code });
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const arg = process.argv.slice(2), lan = arg.includes('--lan'), i = arg.indexOf('--port'), port = i >= 0 ? +arg[i + 1] : +process.env.PORT || 4173, server = createServer({ lan }), url = `http://localhost:${port}/`;
  server.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Port ${port} is in use. Try: node server.js --port ${port + 1}` : e.message); process.exit(1); });
  server.listen(port, lan ? '0.0.0.0' : '127.0.0.1', () => {
    console.log(`\n  Plainday  ${url}\n`);
    if (lan) { console.log('  On your phone (same Wi-Fi), open:'); for (const ip of lanIps()) console.log(`    http://${ip}:${port}/#pair=${server.code}`); console.log('\n  The link contains your pairing code. Only share it with your own devices.\n'); }
    console.log('  Press Ctrl+C to stop.\n');
    if (arg.includes('--open')) exec(process.platform === 'win32' ? `start "" "${url}"` : process.platform === 'darwin' ? `open "${url}"` : `xdg-open "${url}"`);
  });
}
