/* ELPOP service worker: caches only ELPOP's own shell files. Everything else passes through. */
var V = "elpop-v2-1";
var FILES = ["index.html", "styles.css", "app.js", "products.js", "extras.css", "extras.js", "reel.mp4", "reel-poster.jpg", "icons/icon-192.png", "icons/icon-512.png"];
var base = self.registration.scope;
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return Promise.all(FILES.map(function (f) { return c.add(base + f).catch(function () {}); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.method !== "GET") return;
  var u = new URL(r.url);
  if (u.origin !== location.origin) return;
  var rel = u.pathname.slice(new URL(base).pathname.length);
  var own = rel === "" || FILES.indexOf(rel) > -1;
  if (!own) return;
  if (rel.slice(-4) === ".mp4") return; /* video: let the browser stream it */
  e.respondWith(fetch(r).then(function (res) {
    var copy = res.clone(); caches.open(V).then(function (c) { c.put(r, copy); }); return res;
  }).catch(function () { return caches.match(r).then(function (m) { return m || caches.match(base + "index.html"); }); }));
});
