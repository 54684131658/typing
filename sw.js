/* 指尖练习 · Service Worker（离线缓存 + 更新推送）
 * 发新版时只需把 CACHE 的版本号加一，并同步更新 version.json 和页面里的 APP_VERSION。
 */
const CACHE = 'typing-app-v5';
const ASSETS = [
  './',
  './typing.html',
  './extras.css',
  './extras.js',
  './manifest.webmanifest',
  './version.json',
  './icon-192.png',
  './icon-512.png'
];

/* 预缓存：装好后先等着，等页面发来「SKIP_WAITING」再启用，方便页面提示用户「立即更新」 */
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(ASSETS))
      .catch(() => {})
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* 页面点「立即更新」时通知我们接管 */
self.addEventListener('message', (e) => {
  const data = e.data || {};
  if (data.type === 'SKIP_WAITING' || data === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

/* 检查更新用的文件：永远先走网络，断网才用缓存 */
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  const isVersion = url.pathname.endsWith('/version.json') || url.pathname === '/version.json';

  if (isVersion) {
    e.respondWith(
      fetch(req, { cache: 'no-store' })
        .then((resp) => resp)
        .catch(() => caches.match(req, { ignoreSearch: true }))
    );
    return;
  }

  /* 页面导航：联网优先拿最新版页面（更新立刻生效），断网回退到缓存 */
  const isNav = req.mode === 'navigate' ||
    url.pathname === '/' ||
    url.pathname.endsWith('/typing.html') ||
    url.pathname.endsWith('/index.html');

  if (isNav) {
    e.respondWith(
      fetch(req)
        .then((resp) => {
          const copy = resp.clone();
          caches.open(CACHE).then((c) => c.put('./typing.html', copy)).catch(() => {});
          return resp;
        })
        .catch(() => caches.match('./typing.html', { ignoreSearch: true }))
        .then((r) => r || caches.match('./typing.html'))
    );
    return;
  }

  /* 其它静态资源：先用缓存，同时后台更新（stale-while-revalidate） */
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      const net = fetch(req)
        .then((resp) => {
          if (resp && resp.ok) {
            const copy = resp.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return resp;
        })
        .catch(() => hit || caches.match('./typing.html'));
      return hit || net;
    })
  );
});
