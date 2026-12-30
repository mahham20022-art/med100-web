// Network-first app-shell caching — deliberately NOT cache-first.
// A cache-first service worker is exactly what caused "I pushed a fix
// but the old broken version kept showing" earlier in this same
// project's history. Network-first means: online, you always get the
// current deploy; offline, you fall back to whatever was last cached.
// Two caches. The shell (HTML, manifest, images) is network-first, as below, and is
// renamed per build. Content-hashed files in build/ never change once written, so
// they are cache-first and kept across deploys: a deploy re-downloads only the
// chunks that changed. scripts/build.mjs fills BUILD, SHELL_FILES and HASHED_FILES
// in CI; the lists below are for running the plain source locally.
const BUILD = 'dev';
const CACHE_NAME = 'med100-shell-' + BUILD;
const ASSETS = 'med100-assets';
const SHELL_FILES = [
  './',
  './index.html',
  './install.js',
  './splash.js',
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
  './js/features/stage.js',
  './js/features/learn.js',
  './js/features/fight-hour.js',
  './js/features/arena3d.js',
  './js/features/arena/engine.js',
  './js/features/arena/rig.js',
  './js/features/arena/robots.js',
  './js/features/arena/stages3d.js',
  './js/features/arena/post.js',
  './js/features/arena/finish.js',
  './js/features/arena/xray.js',
  './js/features/arena/elements.js',
  './js/vendor/three.js',
  './img/fight3d/face-cobalt.webp',
  './img/fight3d/face-cortex.webp',
  './img/fight3d/face-green.webp',
  './img/fight3d/face-omega.webp',
  './img/fight3d/face-pixel.webp',
  './img/fight3d/face-red.webp',
  './img/fight3d/face-violet.webp',
  './img/fight3d/card-red.webp',
  './img/fight3d/card-cobalt.webp',
  './img/fight3d/card-green.webp',
  './img/fight3d/card-violet.webp',
  './img/fight3d/card-pixel.webp',
  './img/fight3d/card-cortex.webp',
  './img/fight3d/card-omega.webp',
  './img/fight3d/still-1.webp',
  './img/fight3d/still-2.webp',
  './img/fight3d/still-3.webp',
  './img/fight3d/still-4.webp',
  './img/fight3d/still-5.webp',
  './img/arcade/logo.png',
  './img/arcade/press-start.png',
  './img/arcade/insert-coin.png',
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
  './js/data/icu/topics.js',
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
const HASHED_FILES = [];

self.addEventListener('install', (event) => {
  event.waitUntil(Promise.all([
    caches.open(CACHE_NAME).then((c) => c.addAll(SHELL_FILES)),
    caches.open(ASSETS).then(async (c) => {
      const have = new Set((await c.keys()).map((r) => new URL(r.url).pathname));
      const need = HASHED_FILES.filter((f) => !have.has(new URL(f, self.location).pathname));
      return c.addAll(need);
    }),
  ]).catch((err) => console.error('[sw] precache failed:', err)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((n) => n.startsWith('med100-') && n !== CACHE_NAME && n !== ASSETS).map((n) => caches.delete(n)));
    if (HASHED_FILES.length) {
      const keep = new Set(HASHED_FILES.map((f) => new URL(f, self.location).pathname));
      const c = await caches.open(ASSETS);
      await Promise.all((await c.keys()).filter((r) => !keep.has(new URL(r.url).pathname)).map((r) => c.delete(r)));
    }
  })());
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  // Never intercept cross-origin requests; only the app's own files are cached here.
  if (url.origin !== self.location.origin) return;
  // API calls (accounts, live play) always go to the network.
  if (/^\/(med-api|acct-api|fight-api)\//.test(url.pathname)) return;
  if (/\.mp4$/.test(url.pathname)) return; // video players ask for byte ranges: leave them to the browser
  if (url.pathname.includes('/build/')) {
    event.respondWith(caches.open(ASSETS).then(async (c) => (await c.match(event.request)) || fetch(event.request).then((r) => { if (r.ok) c.put(event.request, r.clone()); return r; })));
    return;
  }
  event.respondWith(
    // no-cache: always revalidate with the server, so a deploy shows up on the next open
    (event.request.mode === 'navigate' ? fetch(event.request.url, { cache: 'no-cache' }) : fetch(event.request, { cache: 'no-cache' }))
      .then((response) => {
        if (response.ok) { const copy = response.clone(); caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)); }
        return response;
      })
      .catch(() => caches.match(event.request)),
  );
});
