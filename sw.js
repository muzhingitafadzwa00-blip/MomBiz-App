
const CACHE_NAME = "mombizapp-v2";

const APP_FILES = [
    "./",
    "./index.html",
    "./style.css",
    "./app.js",
    "./manifest.json",
    "./icons/mombizapp-icon-192.png",
    "./icons/mombizapp-icon-512.png",
    "./icons/mombizapp-identity.png"
];

// Install and cache application files
self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => {
            return cache.addAll(APP_FILES);
        })
    );

    self.skipWaiting();
});

// Activate the service worker
self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames
                    .filter(name =>
                        name.startsWith("mombizapp-") &&
                        name !== CACHE_NAME
                    )
                    .map(name => caches.delete(name))
            );
        })
    );

    self.clients.claim();
});

// Serve cached files when offline
self.addEventListener("fetch", event => {
    if (event.request.method !== "GET") return;

    event.respondWith(
        caches.open(CACHE_NAME).then(cache => {
            return cache.match(event.request).then(cachedResponse => {
                return cachedResponse || fetch(event.request);
            });
        })
    );
});
