/* 스영툴 앱 설치용 작은 저장 장치 (service worker)
 * - 스영툴 첫 화면(/card-news/)만 다룬다. 다른 도구 페이지(돈되는 정보·제안서 등)는 손대지 않고 그대로 인터넷에서 받는다.
 * - 첫 화면은 늘 인터넷에서 새로 받고(브라우저 임시 저장도 건너뛰어 고친 내용이 바로 보이게), 인터넷이 안 될 때만 저장해 둔 화면을 보여 준다.
 */
var CACHE = 'sytool-hub-v2';
var HUB = ['/card-news/', '/card-news/index.html'];

self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('sytool-hub-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || req.mode !== 'navigate') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin || HUB.indexOf(url.pathname) === -1) return; /* 첫 화면이 아니면 관여하지 않음 */
  e.respondWith(fetch(req, { cache: 'no-cache' }).then(function (res) {
    var copy = res.clone();
    caches.open(CACHE).then(function (c) { c.put('/card-news/', copy); });
    return res;
  }).catch(function () {
    return caches.match('/card-news/').then(function (r) { return r || Response.error(); });
  }));
});
