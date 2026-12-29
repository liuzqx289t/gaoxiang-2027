const CACHE_NAME = 'gaoxiang-2027-v89';
const PRECACHE_URLS = ['./manifest.webmanifest', './icon.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async cache => {
      const page = await fetch('./', {cache: 'reload'});
      if (!page.ok) throw new Error('Offline page unavailable');
      const html = await page.clone().text();
      const assets = Array.from(html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g), match => match[1]);
      await cache.addAll([...PRECACHE_URLS, ...assets]);
      await cache.put('./', page);
      await self.skipWaiting();
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k.startsWith('gaoxiang-2027-v') && k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const reqUrl = new URL(event.request.url);
  if (!reqUrl.href.startsWith(self.registration.scope) || reqUrl.pathname.includes('/api/') || reqUrl.pathname.includes('/audio/')) return;
  const isNav = event.request.mode === 'navigate' || reqUrl.pathname.endsWith('/') || reqUrl.pathname.endsWith('.html');

  // Network-first for HTML so updates take effect immediately on refresh
  if (isNav) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => caches.match(event.request).then((c) => c || caches.match('./')))
    );
    return;
  }

  // Cache-first with background refresh for static assets
  event.respondWith(
    caches.match(event.request).then((cached) => {
      // Versioned quiz images and content-hashed bundles change URL on updates.
      if (cached && (/\/practice\/w\d+a?\.webp$/.test(reqUrl.pathname) && reqUrl.searchParams.has('v')
        || /\/(?:assets|generated-course)\/[^/]+-[\w-]{8,}\.(?:js|css|json)$/.test(reqUrl.pathname))) return cached;
      const fetchPromise = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
