// ============================================
// GARDENGUARD AI - SERVICE WORKER
// PWA offline működés + cache
// ============================================

const CACHE_NAME = 'gardenguard-v9.1';
const OFFLINE_URL = '/offline.html';

// Cache-elendő fájlok
const STATIC_ASSETS = [
  '/',
  '/app.html',
  '/engine.js',
  '/manifest.json',
  '/offline.html',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  'https://cdn.tailwindcss.com',
  'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap',
  'https://unpkg.com/@phosphor-icons/web',
  'https://cdn.jsdelivr.net/npm/marked/marked.min.js'
];

// Telepítés - cache feltöltése
self.addEventListener('install', (event) => {
  console.log('[SW] Telepítés...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[SW] Cache feltöltés');
        return cache.addAll(STATIC_ASSETS);
      })
      .then(() => {
        console.log('[SW] Telepítve!');
        return self.skipWaiting();
      })
      .catch((err) => {
        console.error('[SW] Cache hiba:', err);
      })
  );
});

// Aktiválás - régi cache törlése
self.addEventListener('activate', (event) => {
  console.log('[SW] Aktiválás...');
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((name) => name !== CACHE_NAME)
            .map((name) => {
              console.log('[SW] Régi cache törlése:', name);
              return caches.delete(name);
            })
        );
      })
      .then(() => {
        console.log('[SW] Aktiválva!');
        return self.clients.claim();
      })
  );
});

// Fetch - kérések kezelése
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  
  // API hívások - mindig hálózat
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request)
        .catch(() => {
          return new Response(
            JSON.stringify({ error: 'Nincs internetkapcsolat' }),
            { 
              status: 503,
              headers: { 'Content-Type': 'application/json' }
            }
          );
        })
    );
    return;
  }
  
  // Statikus fájlok - cache first, then network
  event.respondWith(
    caches.match(request)
      .then((cachedResponse) => {
        if (cachedResponse) {
          // Háttérben frissítjük a cache-t
          fetch(request)
            .then((networkResponse) => {
              if (networkResponse && networkResponse.status === 200) {
                caches.open(CACHE_NAME)
                  .then((cache) => cache.put(request, networkResponse));
              }
            })
            .catch(() => {});
          
          return cachedResponse;
        }
        
        // Nincs cache-ben, hálózatról
        return fetch(request)
          .then((networkResponse) => {
            // Cache-eljük a sikeres válaszokat
            if (networkResponse && networkResponse.status === 200) {
              const responseClone = networkResponse.clone();
              caches.open(CACHE_NAME)
                .then((cache) => cache.put(request, responseClone));
            }
            return networkResponse;
          })
          .catch(() => {
            // Offline - navigációs kérésekre offline oldalt mutatunk
            if (request.mode === 'navigate') {
              return caches.match(OFFLINE_URL);
            }
            return new Response('Offline', { status: 503 });
          });
      })
  );
});

// Push értesítések (jövőbeli funkció)
self.addEventListener('push', (event) => {
  if (!event.data) return;
  
  const data = event.data.json();
  
  const options = {
    body: data.body || 'Új értesítés',
    icon: '/icons/icon-192.png',
    badge: '/icons/badge-72.png',
    vibrate: [100, 50, 100],
    data: {
      url: data.url || '/app.html'
    },
    actions: [
      { action: 'open', title: 'Megnyitás' },
      { action: 'close', title: 'Bezárás' }
    ]
  };
  
  event.waitUntil(
    self.registration.showNotification(data.title || 'GardenGuard', options)
  );
});

// Értesítésre kattintás
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  if (event.action === 'close') return;
  
  const url = event.notification.data?.url || '/app.html';
  
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        // Ha már nyitva van, fókuszálunk rá
        for (const client of clientList) {
          if (client.url.includes('app.html') && 'focus' in client) {
            return client.focus();
          }
        }
        // Ha nincs nyitva, megnyitjuk
        if (clients.openWindow) {
          return clients.openWindow(url);
        }
      })
  );
});

// Háttér szinkronizálás (jövőbeli funkció)
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-reminders') {
    event.waitUntil(syncReminders());
  }
});

async function syncReminders() {
  // TODO: Emlékeztetők szinkronizálása ha újra van net
  console.log('[SW] Szinkronizálás...');
}

console.log('[SW] Service Worker betöltve - GardenGuard v9.1');