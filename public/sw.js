/* Service Worker — Acelera Agendamento (PWA instalavel).
   network-first nas navegacoes (HTML sempre atualizado) + cache-first
   nos estaticos same-origin. A API (/api/) nunca e cacheada. */
var CACHE = "acelera-agendamento-v1";

self.addEventListener("install", function () { self.skipWaiting(); });

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;      // nao intercepta terceiros
  if (url.pathname.indexOf("/api/") === 0) return;       // nunca cacheia a API

  if (req.mode === "navigate" || (req.headers.get("accept") || "").indexOf("text/html") !== -1) {
    event.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
        return res;
      }).catch(function () {
        return caches.match(req).then(function (c) { return c || caches.match("/"); });
      })
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(function (cached) {
      var fetched = fetch(req).then(function (res) {
        if (res && res.status === 200) { var copy = res.clone(); caches.open(CACHE).then(function (cache) { cache.put(req, copy); }); }
        return res;
      }).catch(function () { return cached; });
      return cached || fetched;
    })
  );
});
