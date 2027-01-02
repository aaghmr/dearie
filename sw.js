const CACHE_NAME = 'dearie-pwa-v43';
const CDN_CACHE_NAME = 'dearie-cdn-v1';

const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/styles.css',
  '/manifest.json',
  '/js/constants.js',
  '/js/utils.js',
  '/js/e2ee.js',
  '/js/cloud.js',
  '/js/components/UI.jsx',
  '/js/components/JournalCalendar.jsx',
  '/js/components/YearInPixels.jsx',
  '/js/components/JournalRegister.jsx',
  '/js/components/InteractiveMoodJar.jsx',
  '/js/components/HomeStory.jsx',
  '/js/pages/StaticPages.jsx',
  '/js/pages/AuthPages.jsx',
  '/js/pages/JournalPages.jsx',
  '/js/pages/MoodJarPage.jsx',
  '/js/App.jsx'
];

const CACHEABLE_CDN_HOSTS = new Set([
  'unpkg.com',
  'cdn.jsdelivr.net',
  'cdn.tailwindcss.com',
  'fonts.googleapis.com',
  'fonts.gstatic.com'
]);

// Install: pre-cache app shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE).catch(() => {}))
  );
  self.skipWaiting();
});

// Activate: keep current app cache + pinned CDN cache, delete all older caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && key !== CDN_CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // Never cache live Supabase database/API traffic
  if (url.hostname.endsWith('.supabase.co')) return;

  // Cache-First for pinned immutable CDN scripts & Google Fonts (instant repeat loads + true offline PWA)
  if (CACHEABLE_CDN_HOSTS.has(url.hostname)) {
    event.respondWith(
      caches.open(CDN_CACHE_NAME).then((cache) =>
        cache.match(event.request).then((cached) => {
          if (cached) return cached;
          return fetch(event.request).then((response) => {
            if (response && (response.status === 200 || response.type === 'opaque')) {
              cache.put(event.request, response.clone()).catch(() => {});
            }
            return response;
          });
        })
      )
    );
    return;
  }

  // Only handle same-origin app assets below
  if (url.origin !== self.location.origin) return;

  // Network-First for dearie app files so updates deploy immediately, with offline fallback
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() =>
        caches.match(event.request).then((res) => {
          if (res) return res;
          if (event.request.mode === 'navigate') {
            return caches.match('/index.html');
          }
          return undefined;
        })
      )
  );
});
