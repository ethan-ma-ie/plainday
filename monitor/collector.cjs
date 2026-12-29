// 電腦狀態與 Claude Code token 用量,印出一行 JSON。不連網。
// 只讀 Claude Code 自己的紀錄檔裡的時間、標題和 token 數;讀到哪裡記在 ~/.plainday/usage.json,下次只讀新增的部分。
const fs = require('fs'), os = require('os'), path = require('path');
const { execFile } = require('child_process');
const HOME = os.homedir(), ROOT = path.join(process.env.CLAUDE_CONFIG_DIR || path.join(HOME, '.claude'), 'projects');
const DIR = process.env.PLAINDAY_HOME || path.join(HOME, '.plainday'), STATE = path.join(DIR, 'usage.json');
const KEEP = 14, DAY = 864e5, NL = 10;
const iso = t => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const wait = ms => new Promise(r => setTimeout(r, ms));

function load() {
  try { return JSON.parse(fs.readFileSync(STATE, 'utf8')); } catch { return { files: {}, days: {}, ids: {} }; }
}

function readNew(file, st, S, since) {
  const size = fs.statSync(file).size;
  if (st.at > size) st.at = 0;
  if (st.at === size) return;
  const fd = fs.openSync(file, 'r'), buf = Buffer.allocUnsafe(1 << 24);
  const A = Buffer.from('"type":"assistant"'), T = Buffer.from('"type":"custom-title"'), C = Buffer.from('"cwd":"');
  let rest = null, pos = st.at;
  const line = b => {
    if (!st.cwd) { const i = b.indexOf(C); if (i > 0) { const m = b.subarray(i, i + 600).toString('utf8').match(/^"cwd":"((?:[^"\\]|\\.)*)"/); if (m) st.cwd = JSON.parse('"' + m[1] + '"'); } }
    if (b.length < 600 && b.indexOf(T) >= 0) { try { st.title = JSON.parse(b.toString('utf8')).customTitle || st.title; } catch {} return; }
    if (b.length > 4e6 || b.indexOf(A) < 0) return;
    let o; try { o = JSON.parse(b.toString('utf8')); } catch { return; }
    const u = o.type === 'assistant' && o.message && o.message.usage; if (!u || !o.timestamp) return;
    const t = Date.parse(o.timestamp); if (t > (st.last || 0)) st.last = t; if (!(t >= since)) return;
    const id = String(o.message.id || o.uuid).slice(-12), d = iso(t), seen = S.ids[d] || (S.ids[d] = {});
    if (seen[id]) return; seen[id] = 1;
    const v = [u.output_tokens || 0, (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0), u.cache_read_input_tokens || 0];
    for (const box of [S.days[d] || (S.days[d] = [0, 0, 0]), (st.days || (st.days = {}))[d] || (st.days[d] = [0, 0, 0])]) v.forEach((n, i) => box[i] += n);
  };
  for (;;) {
    const n = fs.readSync(fd, buf, 0, buf.length, pos); if (!n) break; pos += n;
    let s = 0, i; const part = buf.subarray(0, n);
    while ((i = part.indexOf(NL, s)) >= 0) {
      if (rest) { line(Buffer.concat([...rest, part.subarray(s, i)])); rest = null; } else line(part.subarray(s, i));
      s = i + 1;
    }
    if (s < n) (rest || (rest = [])).push(Buffer.from(part.subarray(s)));
  }
  fs.closeSync(fd);
  st.at = pos - (rest ? rest.reduce((a, b) => a + b.length, 0) : 0);
}

const cpuTimes = () => os.cpus().reduce((a, c) => { const t = c.times; a[0] += t.idle; a[1] += t.user + t.nice + t.sys + t.idle + t.irq; return a; }, [0, 0]);
const WIN = process.platform === 'win32';
const tasks = () => new Promise(r => execFile(WIN ? 'tasklist' : 'ps', WIN ? ['/fo', 'csv', '/nh'] : ['-axo', 'rss=,comm='], { maxBuffer: 1 << 24, windowsHide: true }, (e, out) => {
  const m = {}, add = (n, k) => { if (n && k) m[n] = (m[n] || 0) + k; };
  if (!e) for (const l of out.split(/\r?\n/)) {
    if (WIN) { const c = l.split('","'); if (c.length > 4) add(c[0].replace(/^"|\.exe$/gi, ''), Number(c[4].replace(/\D/g, ''))); }
    else { const c = l.match(/^\s*(\d+)\s+(.+)$/); if (c) add(path.basename(c[2]), +c[1]); }
  }
  r(Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([n, k]) => [n, Math.round(k / 1024)]));
}));

(async () => {
  const a = cpuTimes(), S = load(), now = Date.now(), since = new Date(iso(now - (KEEP - 1) * DAY) + 'T00:00').getTime();
  const procs = tasks(), sessions = []; let logBytes = 0;
  if (fs.existsSync(ROOT)) for (const dir of fs.readdirSync(ROOT, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    const walk = p => { for (const f of fs.readdirSync(p, { withFileTypes: true })) {
      const full = path.join(p, f.name); if (f.isDirectory()) { walk(full); continue; } if (!f.name.endsWith('.jsonl')) continue;
      const s = fs.statSync(full); logBytes += s.size; if (s.mtimeMs < since) continue;
      const key = path.relative(ROOT, full), st = S.files[key] || (S.files[key] = { at: 0 });
      try { readNew(full, st, S, since); } catch {}
      if (p === path.join(ROOT, dir.name) && st.last >= since) sessions.push({ t: st.title || '', p: st.cwd ? path.basename(st.cwd) : '', at: st.last, today: (st.days || {})[iso(now)] || [0, 0, 0] });
    } };
    try { walk(path.join(ROOT, dir.name)); } catch {}
  }
  for (const d of Object.keys(S.ids)) if (Date.parse(d + 'T00:00') < since) { delete S.ids[d]; delete S.days[d]; }
  fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(STATE, JSON.stringify(S));
  if (Date.now() - now < 900) await wait(900);
  const b = cpuTimes(), disks = [];
  for (const L of WIN ? 'CDEF' : '/') { try { const f = fs.statfsSync(WIN ? L + ':\\' : L); if (f.blocks) disks.push([L, Math.round(f.bavail * f.bsize / 1e8) / 10, Math.round(f.blocks * f.bsize / 1e8) / 10]); } catch {} }
  const days = {}; for (let i = KEEP - 1; i >= 0; i--) { const d = iso(now - i * DAY); days[d] = S.days[d] || [0, 0, 0]; }
  console.log(JSON.stringify({ k: 'pc', at: Date.now(), cpu: Math.round(100 * (1 - (b[0] - a[0]) / Math.max(1, b[1] - a[1]))), mem: [Math.round((os.totalmem() - os.freemem()) / 1e8) / 10, Math.round(os.totalmem() / 1e8) / 10], up: Math.round(os.uptime() / 3600), disks, procs: await procs, days, log: Math.round(logBytes / 1e8) / 10, sessions: sessions.sort((x, y) => y.at - x.at).slice(0, 8) }));
})();
