/* Bump this version whenever a precached file changes. */
const VERSION = '2026-12-03-3';
const CACHE_PREFIX = `adk-dashboard:${self.registration.scope}:`;
const CACHE_NAME = `${CACHE_PREFIX}${VERSION}`;
const APP_URL = new URL('./', self.registration.scope).href;
const INDEX_URL = new URL('index.html', APP_URL).href;
const APP_FILES = [
    './', 'index.html', 'manifest.json',
    'assets/tailwind.css', 'assets/glass.css', 'assets/glass.js', 'assets/pwa.js',
    'assets/fonts/PretendardVariable.woff2',
    'assets/vendor/html5-qrcode-2.3.8.min.js',
    'assets/vendor/JsBarcode-3.11.0.all.min.js',
    'assets/icons/icon-180.png', 'assets/icons/icon-192.png',
    'assets/icons/icon-512.png', 'assets/icons/icon-maskable-512.png'
].map(path => new URL(path, APP_URL).href);
const APP_FILE_URLS = new Set(APP_FILES);

self.addEventListener('install', event => {
    event.waitUntil((async () => {
        const cache = await caches.open(CACHE_NAME);
        // A complete shell is required: never activate a partly downloaded version.
        await cache.addAll(APP_FILES.map(url => new Request(url, { cache: 'reload' })));
        if (!self.registration.active) await self.skipWaiting();
    })());
});

self.addEventListener('activate', event => {
    event.waitUntil((async () => {
        const names = await caches.keys();
        await Promise.all(names
            .filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
            .map(name => caches.delete(name)));
        await self.clients.claim();
    })());
});

self.addEventListener('message', event => {
    if (event.data?.type === 'SKIP_WAITING') event.waitUntil(self.skipWaiting());
});

self.addEventListener('fetch', event => {
    const { request } = event;
    if (request.method !== 'GET') return;
    const url = new URL(request.url);
    const isAppDocument = request.mode === 'navigate' &&
        (url.origin + url.pathname === APP_URL || url.origin + url.pathname === INDEX_URL);
    if (!isAppDocument && !APP_FILE_URLS.has(url.href)) return;
    event.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME);
        // Keep the HTML and its assets on the same version until the user updates.
        const cached = await cache.match(isAppDocument ? INDEX_URL : request);
        return cached || fetch(request);
    })());
});
