// v202 서비스워커: 버전이 붙은 파일과 천호 움직임 그림은 기기에 담아 두고 바로 씀. 문서·상품 자료·영상은 늘 인터넷에서 새로 받음
var C = 'dj-a1', MAX = 260;
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== C; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
function put(c, k, r) { return c.put(k, r).then(function () { return c.keys(); }).then(function (L) { return Promise.all(L.slice(0, Math.max(0, L.length - MAX)).map(function (x) { return c.delete(x); })); }).catch(function () {}); }
self.addEventListener('fetch', function (e) {
  var q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || q.mode === 'navigate' || u.origin !== location.origin || q.headers.get('range') || !/^\/assets\//.test(u.pathname) || /\.(mp4|webm|mov|json)$/.test(u.pathname)) return;
  var anim = /^\/assets\/chunho\/(g|dex)\//.test(u.pathname), ver = /[?&]v=/.test(u.search), soft = /^\/assets\/(street|store|rack|room|man)\/.*\.(webp|woff2?|svg|jpe?g|png)$/.test(u.pathname);
  if (!anim && !ver && !soft) return;
  var key = anim ? u.origin + u.pathname : q.url;
  e.respondWith(caches.open(C).then(function (c) {
    return c.match(key).then(function (hit) {
      var net = function () { return fetch(anim ? key : q).then(function (r) { if (r.ok && r.status === 200) { var k = r.clone(); e.waitUntil(put(c, key, k)); } return r; }); };
      if (!hit) return net();
      if (!anim && !ver) e.waitUntil(net().catch(function () {}));   // 먼저 보여 주고 뒤에서 새것으로 바꿔 둠
      return hit;
    });
  }).catch(function () { return fetch(q); }));
});
