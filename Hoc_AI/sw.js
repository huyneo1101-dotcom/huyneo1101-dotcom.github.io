const TIEN_TO = 'hocai-';
const KHO = TIEN_TO + 'v2';
const LOI = ['./', './manifest.json', './icon.svg', './tin-ai.json'];
const GOC = new URL('./', self.location).pathname;

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(KHO).then((c) => c.addAll(LOI)).catch(() => {}));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith(TIEN_TO) && k !== KHO).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

 
function danhDau(r) {
  const h = new Headers(r.headers);
  h.set('X-Ban-Luu', '1');
  return new Response(r.body, { status: r.status, statusText: r.statusText, headers: h });
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  

  const duong = url.pathname === GOC + 'index.html' ? GOC : url.pathname;
  if (!LOI.some((f) => new URL(f, self.location).pathname === duong)) return;

  e.respondWith((async () => {
    try {
      const r = await fetch(req);
      if (r.ok && !r.redirected) {
        const ban = r.clone();
        e.waitUntil(caches.open(KHO).then((c) => c.put(duong, ban)).catch(() => {}));
      }
      return r;
    } catch (loi) {
      const kho = await caches.open(KHO);
      const cu = await kho.match(duong);
      if (cu) return danhDau(cu);
      throw loi;
    }
  })());
});
