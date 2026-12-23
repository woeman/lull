// LULL offline cache.
// Files with a ?v= content hash never change, so they are served from the cache
// first and older versions of the same file are dropped. Everything else
// (pages, manifest, icons) is fetched from the network first so updates arrive,
// with the cached copy used when offline. Nothing needs listing here by hand:
// the page sends the files it has already loaded, and every later same-origin
// request is cached as it happens.
const CACHE = 'lull-offline-v2';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) if (name.startsWith('lull-') && name !== CACHE) await caches.delete(name);
    await self.clients.claim();
  })());
});

const versioned = url => url.searchParams.has('v');

async function store(cache, request, response) {
  if (!response || !response.ok || response.type === 'opaque') return;
  const url = new URL(request.url);
  if (versioned(url)) {
    for (const old of await cache.keys()) {
      const o = new URL(old.url);
      if (o.pathname === url.pathname && o.search !== url.search) await cache.delete(old);
    }
  }
  // A browser can refuse to keep a very large file, or run out of room. The page
  // still gets the file it asked for; it is just not there offline.
  try { await cache.put(request, response); } catch {}
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  await store(cache, request, response.clone());
  return response;
}

async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    await store(cache, request, response.clone());
    return response;
  } catch (error) {
    const hit = await cache.match(request, { ignoreSearch: true });
    if (hit) return hit;
    if (request.mode === 'navigate') {
      const shell = await cache.match(new URL('./', self.registration.scope).href) || await cache.match(new URL('index.html', self.registration.scope).href);
      if (shell) return shell;
    }
    throw error;
  }
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(versioned(url) ? cacheFirst(request) : networkFirst(request));
});

// The first visit loads before this worker is in control, so the page
// sends the URLs it already has and they are cached here (usually from the
// browser's HTTP cache, without a second download).
self.addEventListener('message', event => {
  if (event.data?.type !== 'cache-loaded') return;
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    for (const href of event.data.urls) {
      const url = new URL(href, self.registration.scope);
      if (url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) continue;
      url.hash = '';
      if (await cache.match(url.href)) continue;
      try { await store(cache, new Request(url.href), await fetch(url.href)); } catch {}
    }
  })());
});
