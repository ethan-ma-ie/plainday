import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import en from '../lang/en.js'; import zh from '../lang/zh-TW.js'; import cn from '../lang/zh-CN.js'; import ja from '../lang/ja.js';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), vars = s => [...new Set(s.match(/\{\w+\}/g) || [])].sort();
test('每種語言的字串一樣多,變數也一樣', () => { for (const L of [zh, cn, ja]) { assert.deepEqual(Object.keys(L).sort(), Object.keys(en).sort()); for (const k in en) assert.deepEqual(vars(L[k]), vars(en[k]), k); } assert.ok(!/[個這會說開關點設記錄]/.test(Object.values(cn).join(''))); });
test('程式用到的字串都有翻譯', () => { const src = ['views', 'pages', 'cash', 'app', 'i18n', 'tools', 'focus', 'recap', 'now', 'find', 'hints', 'news'].map(f => read(`js/${f}.js`)).join('\n'); const used = [...src.matchAll(/\bt\('([\w]+)'/g)].map(m => m[1]).filter(k => !k.endsWith('_')); assert.ok(used.length > 150); for (const k of used) assert.ok(k in en, k); });
test('離線清單包含每一個網頁檔案,版本號一致', () => {
  const sw = read('sw.js'), list = [...sw.match(/FILES = \[(.*?)\]/s)[1].matchAll(/'([^']+)'/g)].map(m => m[1]), want = ['./', 'index.html', 'manifest.webmanifest', ...['css', 'js', 'lang', 'icons'].flatMap(d => fs.readdirSync(new URL('../' + d, import.meta.url)).map(f => d + '/' + f))]; assert.deepEqual([...list].sort(), want.sort()); assert.equal(sw.match(/V = '([^']+)'/)[1], JSON.parse(read('package.json')).version);
});
test('網頁不載入任何外部檔案', () => { for (const f of ['index.html', 'css/app.css']) assert.ok(!/(src|href)="https?:|url\(["']?https?:|@import/.test(read(f)), f); });
test('從一個色號算出的顏色,文字都看得清楚', async () => {
  const vm = await import('node:vm'), ctx = { document: { documentElement: { dataset: {}, style: { setProperty() {}, removeProperty() {} } }, querySelector: () => null }, localStorage: { getItem: () => null }, matchMedia: () => ({ matches: false, addEventListener() {} }) }; vm.runInNewContext(read('js/look.js') + ';this.palette = palette; this.hexOf = hexOf;', ctx);
  const lum = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((n, v, i) => n + v * [.2126, .7152, .0722][i], 0), ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  const cols = ['#efe9fc', '#f8f3e9', '#777777', '#757575', '#ff0000', '#00ff00', '#0000ff', '#ffffff', '#000000']; for (let i = 0; i < 4096; i += 37) cols.push('#' + [...i.toString(16).padStart(3, '0')].map(c => c + c).join(''));
  for (const c of cols) { const p = ctx.palette(c); for (const [a, b] of [[p.ink, p.bg], [p.ink, p.soft], [p.mute, p.bg], [p.mute, p.soft], [p.inv, p.ink]]) assert.ok(ratio(a, b) >= 4.5, c + ' ' + a + ' ' + b + ' ' + ratio(a, b).toFixed(2)); }
  for (const [a, b] of [['abc', '#aabbcc'], ['#EFE9FC', '#efe9fc'], [' ＃aabbcc', '#aabbcc'], ['red', null], ['#12345', null], ['', null], ['#fff;x', null]]) assert.equal(ctx.hexOf(a), b, a);
});
