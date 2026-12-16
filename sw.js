const SW_BUILD = "20261216v3";
const CACHE_NAME = `toeic-vibe-pwa-${SW_BUILD}`;
const PRECACHE_ASSETS = [
  "./",
  "./index.html",
  `./styles.css?v=${SW_BUILD}`,
  `./data.js?v=${SW_BUILD}`,
  `./data_extra.js?v=${SW_BUILD}`,
  `./app.js?v=${SW_BUILD}`,
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-64.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.all(
          PRECACHE_ASSETS.map((asset) =>
            fetch(asset, { cache: "reload" }).then((resp) => {
              if (resp && resp.ok) {
                return cache.put(asset, resp);
              }
            })
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
      .then(() => self.clients.matchAll({ type: "window" }))
      .then((clients) => {
        clients.forEach((client) => {
          client.postMessage({ type: "TOEIC_VIBE_SW_READY", build: SW_BUILD });
        });
      })
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isCodeOrDoc =
    req.mode === "navigate" ||
    url.pathname.endsWith("/") ||
    /\.(html|js|css|webmanifest|json)$/i.test(url.pathname);

  // Revalidate HTML/JS/CSS bypassing GitHub Pages 10-min max-age disk cache while online
  const networkPromise = isCodeOrDoc
    ? fetch(req.url, { cache: "no-cache" })
    : fetch(req);

  event.respondWith(
    networkPromise
      .then((networkResp) => {
        if (networkResp && networkResp.status === 200) {
          const clone = networkResp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        }
        return networkResp;
      })
      .catch(() =>
        caches
          .match(req)
          .then((exact) => exact || caches.match(req, { ignoreSearch: true }))
          .then((cached) => cached || caches.match("./index.html", { ignoreSearch: true }))
      )
  );
});
