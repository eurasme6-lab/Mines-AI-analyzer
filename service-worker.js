// ═══════════════════════════════════════════════════════
//  MINES AI ANALYZER — Service Worker
//  Version : 2.3.0
//  Strategie : Network-First pour la page HTML (toujours a jour)
//              Cache-First pour assets statiques (icones, fonts)
// ═══════════════════════════════════════════════════════
const VERSION = '2.3.0';
const CACHE   = 'mines-ai-v' + VERSION;

// Tous les fichiers a mettre en cache au premier chargement
const PRECACHE = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.svg',
  './icons/icon-512.svg',
  'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700;800&family=JetBrains+Mono:wght@400;700&display=swap'
];

// ── INSTALL : pre-cache tous les assets ──────────────────
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(PRECACHE.filter(u => !u.startsWith('http'))))
      .then(() => self.skipWaiting())
  );
});

// ── ACTIVATE : supprimer les anciens caches ───────────────
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k !== CACHE).map(k => caches.delete(k))
      ))
      .then(() => self.clients.claim())
      .then(() => {
        // Notifier les clients qu'une nouvelle version est disponible
        self.clients.matchAll().then(clients => {
          clients.forEach(c => c.postMessage({ type: 'SW_UPDATED', version: VERSION }));
        });
      })
  );
});

// ── FETCH : strategie hybride ─────────────────────────────
self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);

  // Polices Google : cache-first (elles ne changent pas)
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(
      caches.match(request).then(cached => cached || fetch(request).then(res => {
        const clone = res.clone();
        caches.open(CACHE).then(c => c.put(request, clone));
        return res;
      }))
    );
    return;
  }

  // Page HTML (navigation / index.html) : NETWORK-FIRST
  // On va toujours chercher la derniere version sur le reseau en priorite.
  // Le cache ne sert que de secours si hors-ligne. Ca evite de servir une
  // version perimee apres une mise a jour des fichiers.
  const isHTML = request.mode === 'navigate'
    || request.destination === 'document'
    || url.pathname.endsWith('/')
    || url.pathname.endsWith('index.html');

  if (isHTML) {
    event.respondWith(
      fetch(request, { cache: 'no-store' }).then(res => {
        const clone = res.clone();
        caches.open(CACHE).then(c => c.put(request, clone));
        return res;
      }).catch(() => caches.match(request).then(cached => cached || caches.match('./index.html')))
    );
    return;
  }

  // Autres assets statiques (icones, manifest, etc) : cache-first
  event.respondWith(
    caches.match(request).then(cached => {
      if (cached) return cached;
      return fetch(request).then(res => {
        if (!res || res.status !== 200 || res.type !== 'basic') return res;
        const clone = res.clone();
        caches.open(CACHE).then(c => c.put(request, clone));
        return res;
      }).catch(() => caches.match('./index.html'));
    })
  );
});

// ── MESSAGE : commandes depuis l'app ─────────────────────
self.addEventListener('message', event => {
  if (event.data && event.data.type === 'GET_VERSION') {
    event.source.postMessage({ type: 'SW_VERSION', version: VERSION });
  }
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
