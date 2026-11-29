---
layout: null
---
const cachePrefix = 'duty-lantern-shell-';
const cacheName = `${cachePrefix}{{ site.github.build_revision }}`;
const shell = './index.html';
const files = [
  shell, './style.css', './app.js', './catalog.js', './evidence.js', './nearby.js', './search.js', './states.js', './visuals.js',
  './download.html', './lantern.svg', './manifest.webmanifest', './icon-192.png', './icon-512.png',
  './fonts/dm-sans.woff2', './fonts/fraunces.woff2', './fonts/fraunces-italic.woff2',
];
const shellUrl = new URL(shell, self.registration.scope);
const scope = new URL(self.registration.scope);
const precached = new Set(files.map(file => new URL(file, scope).href));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(
    files.map(file => new Request(new URL(file, scope), { cache: 'reload' })),
  )));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const stale = (await caches.keys()).filter(name => name.startsWith(cachePrefix) && name !== cacheName);
    await Promise.all(stale.map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'activate-update') event.waitUntil(self.skipWaiting());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const target = new URL(request.url);
  const isAppNavigation = request.mode === 'navigate' && target.origin === scope.origin
    && [scope.pathname, shellUrl.pathname].includes(target.pathname);
  if (!isAppNavigation && !precached.has(target.href)) return;

  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(isAppNavigation ? shellUrl.href : request);
    return cached ?? fetch(request);
  })());
});
