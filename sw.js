// 離線可用。整包檔案一起換版,不會新舊混在一起;改了任何檔案,發佈前要把 V 和 package.json 的版本一起加上去。
const V = '0.17.0', CACHE = 'plainday-' + V;
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'js/look.js', 'js/app.js', 'js/autosave.js', 'js/views.js', 'js/rules.js', 'js/store.js', 'js/merge.js', 'js/sync.js', 'js/tools.js', 'js/focus.js', 'js/holidays.js', 'js/lunar.js', 'js/ai.js', 'js/brain.js', 'js/recap.js', 'js/now.js', 'js/news.js', 'js/find.js', 'js/zone.js', 'js/voice.js', 'js/calendar.js', 'js/parse.js', 'js/money.js', 'js/cash.js', 'js/pages.js', 'js/doodles.js', 'js/motion.js', 'js/hints.js', 'js/drag.js', 'js/i18n.js', 'lang/en.js', 'lang/zh-TW.js', 'lang/zh-CN.js', 'lang/ja.js', 'icons/icon.svg', 'icons/180.png', 'icons/192.png', 'icons/512.png', 'icons/maskable.png'];
const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname); // 在自己電腦上先拿新的,方便改程式
addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('plainday-') && x !== CACHE).map(x => caches.delete(x)))).then(() => clients.claim())));
addEventListener('message', e => { if (e.data === 'go') skipWaiting(); });
addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.includes('/api/')) return;
  // AI 的程式檔很大,有下載模型的人才會用到,第一次用到時才存
  if (u.pathname.includes('/vendor/')) return e.respondWith(caches.open('web-llm-0.2.89').then(async c => (await c.match(e.request)) || fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; })));
  const hit = () => caches.open(CACHE).then(c => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }));
  e.respondWith(LOCAL ? fetch(e.request).catch(async () => (await hit()) || Response.error()) : hit().then(r => r || fetch(e.request)));
});
addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(clients.matchAll({ type: 'window' }).then(w => w[0] ? w[0].focus() : clients.openWindow('./'))); });
