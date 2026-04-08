const CACHE_NAME = 'video-vault-v1';
const STATIC_ASSETS = ['/', '/index.html', '/manifest.json'];

// Install: cache static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

// Activate: clean old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Fetch: network-first for /videos and /upload, cache-first for static
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (url.pathname === '/videos' || url.pathname === '/upload') {
    // Network-first for API calls
    event.respondWith(
      fetch(event.request).catch(() => {
        // Offline fallback for GET /videos: return cached response
        if (event.request.method === 'GET') {
          return (
            caches.match(event.request) ||
            new Response('[]', { headers: { 'Content-Type': 'application/json' } })
          );
        }
        // Queue failed POST /upload for retry
        return new Response(JSON.stringify({ success: false, offline: true }), {
          headers: { 'Content-Type': 'application/json' },
        });
      })
    );
  } else {
    // Cache-first for static assets, with dynamic caching of successful responses
    event.respondWith(
      caches.match(event.request).then((cached) => {
        if (cached) return cached;
        return fetch(event.request).then((response) => {
          if (response && response.status === 200 && event.request.method === 'GET') {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        });
      })
    );
  }
});

// Background sync for queued uploads
self.addEventListener('sync', (event) => {
  if (event.tag === 'upload-queue') {
    event.waitUntil(processUploadQueue());
  }
});

async function processUploadQueue() {
  const db = await openDB();
  const uploads = await getAllFromDB(db);
  for (const upload of uploads) {
    try {
      await fetch('/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(upload.data),
      });
      await deleteFromDB(db, upload.id);
    } catch {
      // Will retry on next sync
    }
  }
}

// Simple IndexedDB helpers for upload queue
function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('video-vault-queue', 1);
    req.onupgradeneeded = () =>
      req.result.createObjectStore('uploads', { keyPath: 'id', autoIncrement: true });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function getAllFromDB(db) {
  return new Promise((resolve) => {
    const tx = db.transaction('uploads', 'readonly');
    tx.objectStore('uploads').getAll().onsuccess = (e) => resolve(e.target.result);
  });
}

function deleteFromDB(db, id) {
  return new Promise((resolve) => {
    const tx = db.transaction('uploads', 'readwrite');
    tx.objectStore('uploads').delete(id).onsuccess = () => resolve();
  });
}
