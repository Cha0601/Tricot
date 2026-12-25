/* Tricot – sw.js : fonctionnement hors ligne.
   IMPORTANT : changer VERSION à chaque nouvelle version de l'app. */
const VERSION = '3.3.1';
const CACHE = 'tricot-' + VERSION;
const FICHIERS = ['./', 'index.html', 'styles.css', 'db.js', 'modele.js', 'import.js', 'demo.js', 'sauvegarde.js', 'stock.js', 'tutos.js', 'v3.js', 'guide.js', 'stock32.js', 'stock33.js', 'coopay-1.jpg', 'coopay-2.jpg', 'coopay-3.jpg', 'coopay-4.jpg', 'patrons-inclus.json', 'app.js',
  'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'bold-1.jpg', 'bold-2.jpg', 'bourbon-1.jpg', 'bourbon-2.jpg', 'bourbon-3.jpg', 'honore-1.jpg', 'honore-2.jpg', 'honore-3.jpg', 'bourbon-grille.jpg', 'honore-grille.jpg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('tricot-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('message', e => { if (e.data === 'activer') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req).catch(() => caches.match('index.html')))
  );
});
