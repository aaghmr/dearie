const CACHE_NAME = 'dearie-pwa-v37';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/styles.css',
  '/manifest.json',
  '/dearie%20Logo.png',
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

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE).catch(() => {});
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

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
