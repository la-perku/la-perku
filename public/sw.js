/* Service worker de La Perku.
   Sube el número de VERSION cada vez que publiques cambios en la app. */
const VERSION = 'laperku-v102';
const SHELL = [
  './', './index.html', './css/app.css', './js/app.js', './js/i18n.js', './js/config.js',
  './manifest.webmanifest', './icons/logo.svg', './icons/icon-192.png',
  './icons/icon-512.png', './icons/apple-touch-icon.png', './fonts/Cairo.ttf'
];
const LIBS = ['https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.js'];
const WAIT = 3000; // si la red no responde en 3 s (p. ej. bloqueo del fútbol), se usa la copia guardada
const CDN = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL).then(() => c.addAll(LIBS).catch(() => {}))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Archivos de la app: primero red (para ver cambios); si falla o tarda más de 3 s, la copia guardada.
  if (url.origin === self.location.origin) {
    const net = fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return res;
    });
    const saved = () => caches.match(req, { ignoreSearch: url.pathname.endsWith('/') || url.pathname.endsWith('.html') })
      .then(r => r || caches.match('./index.html'));
    e.respondWith(new Promise(resolve => {
      let done = false;
      const finish = r => { if (!done && r) { done = true; resolve(r); } };
      const t = setTimeout(() => saved().then(r => finish(r)), WAIT);
      net.then(r => { clearTimeout(t); finish(r); })
         .catch(() => { clearTimeout(t); saved().then(r => r ? finish(r) : finish(Response.error())); });
    }));
    e.waitUntil(net.catch(() => {}));
    return;
  }

  // Librerías y fuentes: primero la copia guardada.
  if (CDN.includes(url.hostname)) {
    e.respondWith(
      caches.match(req).then(hit => hit || fetch(req).then(res => {
        const copy = res.clone();
        caches.open(VERSION).then(c => c.put(req, copy));
        return res;
      }))
    );
  }
  // Supabase y el resto: siempre a la red (la app guarda su propia copia de las canciones).
});

/* Notificaciones push */
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
  const title = d.title || 'La Perku';
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || '',
    icon: './icons/icon-192.png',
    badge: './icons/icon-192.png',
    tag: d.tag || undefined,
    data: { url: d.url || './#agenda' }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './#agenda', self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) { if (c.url.startsWith(self.registration.scope)) { c.navigate(url).catch(() => {}); return c.focus(); } }
    return clients.openWindow(url);
  }));
});
