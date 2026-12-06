/* =========================================================
   Next Travel — 離線快取服務（Service Worker）
   透過網址打開或加入 iPhone 主畫面後，將畫面與圖示快取在裝置內，
   斷網或出國搭機時也能正常開啟使用。
   ========================================================= */

var CACHE_NAME = "next-travel-cache-v1";
var CORE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./storage.js",
  "./app.js",
  "./manifest.webmanifest",
  "./icons/icon-a-180.png",
  "./icons/icon-a-192.png",
  "./icons/icon-a-512.png",
  "./icons/icon-b-180.png",
  "./icons/icon-b-192.png",
  "./icons/icon-b-512.png",
  "./icons/icon-c-180.png",
  "./icons/icon-c-192.png",
  "./icons/icon-c-512.png",
  "./icons/icon-d-180.png",
  "./icons/icon-d-192.png",
  "./icons/icon-d-512.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return cache.addAll(CORE_ASSETS);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.map(function (key) {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
          return null;
        })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;

  var url;
  try {
    url = new URL(event.request.url);
  } catch (e) {
    return;
  }

  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then(function (networkResponse) {
        if (networkResponse && networkResponse.status === 200) {
          var copy = networkResponse.clone();
          caches.open(CACHE_NAME).then(function (cache) {
            cache.put(event.request, copy);
          });
        }
        return networkResponse;
      })
      .catch(function () {
        return caches.match(event.request).then(function (cached) {
          if (cached) return cached;
          if (event.request.mode === "navigate") {
            return caches.match("./index.html");
          }
          return undefined;
        });
      })
  );
});
