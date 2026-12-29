// Service Worker for Enterprise CMS Demo (works cleanly under GitHub Pages subpath)
const VERSION = "v1.0.2";
const CACHE_NAME = `ent-cms-demo-${VERSION}`;

const PRECACHE = [
  "./",
  "./index.html",
  "./cms.html",
  "./css/tokens.css",
  "./css/site.css",
  "./css/cms.css",
  "./js/theme.js",
  "./js/default-data.js",
  "./js/renderer.js",
  "./js/analytics.js",
  "./js/site-app.js",
  "./js/cms-rich.js",
  "./js/cms-app.js",
  "./manifest.webmanifest",
  "./manifest-cms.webmanifest",
  "./assets/favicon.png",
  "./assets/apple-touch-icon.png",
  "./assets/icon-192.png",
  "./assets/icon-512.png",
  "./assets/icon-cms-192.png",
  "./assets/icon-cms-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
      .then(() => self.clients.matchAll({ type: "window" }))
      .then((clients) => clients.forEach((c) => c.postMessage({ type: "SW_UPDATED", version: VERSION })))
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || !req.url.startsWith(self.location.origin)) return;

  // Network-first bypassing HTTP cache so updates apply immediately on personal devices
  event.respondWith(
    fetch(req, { cache: "no-store" })
      .then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match("./index.html")))
  );
});
