// Keeps the app working with no signal. Change VERSION whenever you change any file,
// or phones will keep the old one.
const VERSION = 'sabad-1';
const FONTS = 'sabad-fonts';
const FILES = ['./', 'index.html', 'style.css', 'js/app.js', 'js/brain.js', 'js/catalog.js', 'manifest.webmanifest',
  'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('sabad-') && k !== VERSION && k !== FONTS) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  const font = /^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!font && url.origin !== location.origin) return;
  e.respondWith((async () => {
    const hit = await caches.match(e.request, { ignoreSearch: !font });
    if (hit) return hit;
    const res = await fetch(e.request);
    if (font && (res.ok || res.type === 'opaque')) (await caches.open(FONTS)).put(e.request, res.clone());
    return res;
  })());
});
