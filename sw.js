/* 전래·명작 동화책장 — 앱 껍데기 오프라인 캐시.
   책장(index.html)은 네트워크 우선이라 새 책이 올라오면 그대로 받고, 끊겼을 때만 캐시로 연다.
   그림·오디오는 한 번 본 것은 캐시에서 먼저 꺼낸다.
   주의: 이 사이트의 캐시는 'doyun-classics-'로 시작하는 것만 건드린다.
   같은 host(bus3002.github.io)의 다른 책장(doyun-books-*, doyun-songs-*) 캐시는 절대 지우지 않는다. */
var CACHE = 'doyun-classics-v1';
var CORE = ['./', './index.html', './manifest.json', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) { return cache.addAll(CORE); }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k.indexOf('doyun-classics-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   /* 구글 폰트 등 바깥 요청은 브라우저에 맡긴다 */

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put('./index.html', copy); });
        }
        return res;
      }).catch(function () {
        return caches.match('./index.html').then(function (hit) { return hit || caches.match('./'); });
      })
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      });
    })
  );
});
