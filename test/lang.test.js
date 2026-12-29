import test from 'node:test'; import assert from 'node:assert/strict'; import fs from 'node:fs'; import en from '../lang/en.js'; import zh from '../lang/zh-TW.js'; import cn from '../lang/zh-CN.js';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8'), vars = s => [...new Set(s.match(/\{\w+\}/g) || [])].sort();
test('每種語言的字串一樣多,變數也一樣', () => { for (const L of [zh, cn]) { assert.deepEqual(Object.keys(L).sort(), Object.keys(en).sort()); for (const k in en) assert.deepEqual(vars(L[k]), vars(en[k]), k); } assert.ok(!/[個這會說開關點設記錄]/.test(Object.values(cn).join(''))); });
test('程式用到的字串都有翻譯', () => { const src = ['views', 'pages', 'cash', 'app', 'i18n'].map(f => read(`js/${f}.js`)).join('\n'); const used = [...src.matchAll(/\bt\('([\w]+)'/g)].map(m => m[1]).filter(k => !k.endsWith('_')); assert.ok(used.length > 150); for (const k of used) assert.ok(k in en, k); });
test('離線清單包含每一個網頁檔案,版本號一致', () => {
  const sw = read('sw.js'), list = [...sw.match(/FILES = \[(.*?)\]/s)[1].matchAll(/'([^']+)'/g)].map(m => m[1]), want = ['./', 'index.html', 'manifest.webmanifest', ...['css', 'js', 'lang', 'icons'].flatMap(d => fs.readdirSync(new URL('../' + d, import.meta.url)).map(f => d + '/' + f))]; assert.deepEqual([...list].sort(), want.sort()); assert.equal(sw.match(/V = '([^']+)'/)[1], JSON.parse(read('package.json')).version);
});
test('網頁不載入任何外部檔案', () => { for (const f of ['index.html', 'css/app.css']) assert.ok(!/(src|href)="https?:|url\(["']?https?:|@import/.test(read(f)), f); });
