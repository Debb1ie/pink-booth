/* Pink Booth service worker: offline support.
   Page code (HTML/JS/CSS) is network-first so updates show up right away when online;
   stickers, icons and fonts are cache-first. Bump VERSION when shipping changes. */
const VERSION = 'pinkbooth-v4';
const CORE = [
  './',
  './index.html',
  './style.css',
  './app.js',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './assets/stickers/balloon.png',
  './assets/stickers/bear.png',
  './assets/stickers/beating-heart.png',
  './assets/stickers/birthday-cake.png',
  './assets/stickers/bouquet.png',
  './assets/stickers/bubble-tea.png',
  './assets/stickers/butterfly.png',
  './assets/stickers/camera-with-flash.png',
  './assets/stickers/candy.png',
  './assets/stickers/cat-face.png',
  './assets/stickers/cherries.png',
  './assets/stickers/cherry-blossom.png',
  './assets/stickers/cloud.png',
  './assets/stickers/crescent-moon.png',
  './assets/stickers/crown.png',
  './assets/stickers/cupcake.png',
  './assets/stickers/dizzy.png',
  './assets/stickers/dog-face.png',
  './assets/stickers/doughnut.png',
  './assets/stickers/dress.png',
  './assets/stickers/face-blowing-a-kiss.png',
  './assets/stickers/fire.png',
  './assets/stickers/gem-stone.png',
  './assets/stickers/glowing-star.png',
  './assets/stickers/growing-heart.png',
  './assets/stickers/handbag.png',
  './assets/stickers/hatching-chick.png',
  './assets/stickers/heart-on-fire.png',
  './assets/stickers/heart-with-arrow.png',
  './assets/stickers/heart-with-ribbon.png',
  './assets/stickers/hibiscus.png',
  './assets/stickers/hundred-points.png',
  './assets/stickers/kiss-mark.png',
  './assets/stickers/kissing-face.png',
  './assets/stickers/lipstick.png',
  './assets/stickers/lollipop.png',
  './assets/stickers/love-letter.png',
  './assets/stickers/musical-notes.png',
  './assets/stickers/party-popper.png',
  './assets/stickers/partying-face.png',
  './assets/stickers/peach.png',
  './assets/stickers/pig-face.png',
  './assets/stickers/pink-heart.png',
  './assets/stickers/pleading-face.png',
  './assets/stickers/purple-heart.png',
  './assets/stickers/rabbit-face.png',
  './assets/stickers/rainbow.png',
  './assets/stickers/red-heart.png',
  './assets/stickers/revolving-hearts.png',
  './assets/stickers/ribbon.png',
  './assets/stickers/ring.png',
  './assets/stickers/rose.png',
  './assets/stickers/shooting-star.png',
  './assets/stickers/shortcake.png',
  './assets/stickers/smiling-face-with-halo.png',
  './assets/stickers/smiling-face-with-hearts.png',
  './assets/stickers/smiling-face-with-sunglasses.png',
  './assets/stickers/soft-ice-cream.png',
  './assets/stickers/sparkles.png',
  './assets/stickers/sparkling-heart.png',
  './assets/stickers/strawberry.png',
  './assets/stickers/sun.png',
  './assets/stickers/sunglasses.png',
  './assets/stickers/teddy-bear.png',
  './assets/stickers/tulip.png',
  './assets/stickers/two-hearts.png',
  './assets/stickers/unicorn.png',
  './assets/stickers/white-heart.png',
  './assets/stickers/winking-face-with-tongue.png',
  './assets/stickers/wrapped-gift.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const isCode = (url) => url.origin === location.origin && /(\/|\.html|\.js|\.css|\.webmanifest)$/.test(url.pathname);

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const cacheable = url.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!cacheable) return;

  if (isCode(url) || req.mode === 'navigate') {
    // network-first
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
    );
    return;
  }
  // cache-first (stickers, icons, fonts)
  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok || res.type === 'opaque') { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    }))
  );
});
