const CACHE_PREFIX = 'naoborot:' + self.registration.scope + ':';
const CACHE = CACHE_PREFIX + '76b5476b03a0';
const FILES = ["./OFL-Onest.txt","./assets/index-BubSDR1a.js","./assets/index-DItAgxpr.css","./assets/onest-cyrillic-ext-wght-normal-DOFToQv1.woff2","./assets/onest-cyrillic-wght-normal-DayYxulF.woff2","./assets/onest-latin-ext-wght-normal-QAhDxQuo.woff2","./assets/onest-latin-wght-normal-Dun_Rd-l.woff2","./assets/onest-math-wght-normal-Bl4ZGkZl.woff2","./assets/onest-symbols-wght-normal-DxQzqQfC.woff2","./assets/onest-vietnamese-wght-normal-BBxOatbv.woff2","./icons/apple-touch-icon.png","./icons/icon-192.png","./icons/icon-512.png","./icons/maskable-512.png","./index.html","./manifest.webmanifest","./pcm-capture.js"];
const SCOPE = new URL(self.registration.scope);
const ENTRY = new URL('./index.html', SCOPE).href;
const ASSETS = new Set(FILES.map(file => new URL(file, SCOPE).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map(file => new Request(new URL(file, SCOPE), { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== SCOPE.origin || !url.pathname.startsWith(SCOPE.pathname)) return;
  if (request.mode === 'navigate' && (url.pathname === SCOPE.pathname || url.pathname === new URL(ENTRY).pathname)) {
    event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(ENTRY)) ?? fetch(request)));
  } else if (ASSETS.has(url.href)) {
    event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(url.href, { ignoreVary: true })) ?? fetch(request)));
  }
});
