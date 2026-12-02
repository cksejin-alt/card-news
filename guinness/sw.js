/* 기네스 조회 앱 설치용 작은 저장 장치 (service worker)
 * - /card-news/guinness/ 화면만 다룬다. 늘 인터넷에서 새로 받고(매일 바뀌는 실적 우선),
 *   인터넷이 안 될 때만 마지막으로 본 화면을 보여 준다.
 */
var CACHE = 'guinness-v1';
var PAGE = '/card-news/guinness/';

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('guinness-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || req.mode !== 'navigate') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin || (url.pathname !== PAGE && url.pathname !== PAGE + 'index.html')) return;
  e.respondWith(fetch(req, { cache: 'no-store' }).then(function (res) {
    var copy = res.clone();
    caches.open(CACHE).then(function (c) { c.put(PAGE, copy); });
    return res;
  }).catch(function () {
    return caches.match(PAGE).then(function (r) { return r || Response.error(); });
  }));
});
