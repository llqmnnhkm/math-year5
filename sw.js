// Offline support: the app keeps working in class even without internet.
const VERSION = 'my5-v5';
const FILES = ['./', 'index.html', 'styles.css', 'icon.svg', 'manifest.webmanifest', 'src/app.js', 'src/core.js', 'src/i18n.js',
  'src/topics/index.js', 'src/topics/t1.js', 'src/topics/t2.js', 'src/topics/t3.js', 'src/topics/t4.js', 'src/topics/t5.js', 'src/topics/t6.js', 'src/topics/t7.js', 'src/topics/t8.js', 'src/pre/art.js', 'src/pre/topics.js', 'src/pre/art1.js', 'src/pre/year1.js',
  'fonts/andika-latin-400-normal.woff2', 'fonts/andika-latin-400-italic.woff2', 'fonts/andika-latin-700-normal.woff2',
  'fonts/bricolage-grotesque-latin-700-normal.woff2', 'fonts/bricolage-grotesque-latin-800-normal.woff2'];
// A new version waits until the teacher taps the update banner, so it never reloads in the middle of a lesson.
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES))); });
self.addEventListener('message', e => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))); self.clients.claim(); });
// Network first, so a new version shows straight away; the cache is used when offline.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); return res; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
