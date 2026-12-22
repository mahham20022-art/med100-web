// Network-first app-shell caching — deliberately NOT cache-first.
// A cache-first service worker is exactly what caused "I pushed a fix
// but the old broken version kept showing" earlier in this same
// project's history. Network-first means: online, you always get the
// current deploy; offline, you fall back to whatever was last cached.
const CACHE_NAME = 'med100-rhythm-v53';
const SHELL_FILES = [
  './',
  './index.html',
  './install.js',
  './manifest.webmanifest',
  './css/med100.css',
  './js/core/rhythm.js',
  './js/app.js',
  './js/router.js',
  './js/state.js',
  './js/core/store.js',
  './js/core/legacy.js',
  './js/core/email-auth.js',
  './js/core/auth.js',
  './js/core/sync.js',
  './js/core/storage.js',
  './js/core/dom.js',
  './js/core/streaks.js',
  './js/features/dashboard.js',
  './js/features/fight.js',
  './js/features/fight-live.js',
  './js/core/pixfont.js',
  './img/fight/bg.png',
  './img/arcade/logo.png',
  './img/arcade/press-start.png',
  './img/arcade/insert-coin.png',
  './img/fight/s-me.png',
  './img/fight/s-opp.png',
  './img/fight/s-bot.png',
  './js/features/challenge.js',
  './js/features/topics.js',
  './js/features/mastery.js',
  './js/features/teaching.js',
  './js/features/reviews.js',
  './js/features/notes.js',
  './js/features/analytics.js',
  './js/features/profile.js',
  './js/data/curriculum.js',
  './js/data/questions.js',
  './js/data/bank/neurology.js',
  './js/data/bank/cardiology.js',
  './js/data/bank/respiratory.js',
  './js/data/bank/renal.js',
  './js/data/bank/endocrine.js',
  './js/data/bank/infectious.js',
  './js/data/bank/gastro.js',
  './js/data/bank/rheumatology.js',
  './js/data/bank/haematology.js',
  './js/data/bank/psychiatry.js',
  './js/data/bank/obgyn.js',
  './js/data/bank/emergency.js',
  './js/core/move.js',
  './js/core/activity.js',
  './js/core/track.js',
  './js/data/days/_src.js',
  './js/data/days/index.js',
  './js/data/days/early-sources.js',
  './js/data/days/related.js',
  './js/data/icu/questions.js',
  './js/features/icu.js',
  './js/data/days/cardiology.js',
  './js/data/days/pulmonology.js',
  './js/data/days/nephrology.js',
  './js/data/days/endocrinology.js',
  './js/data/days/neurology.js',
  './js/data/days/infectious.js',
  './js/data/days/gastro.js',
  './js/data/days/rheumatology.js',
  './js/data/days/haematology.js',
  './js/data/days/psychiatry.js',
  './js/data/days/obgyn.js',
  './js/data/days/emergency.js',
  './js/data/demo-data.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_FILES)).catch((err) => {
      console.error('[sw] precache failed:', err);
    }),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(names.filter((n) => n.startsWith('med100-') && n !== CACHE_NAME).map((n) => caches.delete(n))),
    ),
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  // Never intercept cross-origin requests (Firebase/gstatic/fonts) —
  // only the app's own same-origin shell files are cached here.
  if (new URL(event.request.url).origin !== self.location.origin) return;

  event.respondWith(
    // no-cache: always revalidate with the server, so a deploy shows up on the next open
    (event.request.mode === 'navigate' ? fetch(event.request.url, { cache: 'no-cache' }) : fetch(event.request, { cache: 'no-cache' }))
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request)),
  );
});
