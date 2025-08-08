const CACHE_NAME = "pwa_lab1_v1";

// cache assets
const urlsToCache = [
  "./",
  "./index.html",
  "./about.html",
  "./contact.html",
  "./style.css",
  "./script.js",
  "./manifest.json",
  "./images/web-app-manifest-192x192.png",
  "./images/web-app-manifest-512x512.png",
  "./images/favicon.ico",
];

// API URL
const API_URL = "https://jsonplaceholder.typicode.com/posts";

self.addEventListener("install", (event) => {
  console.log("SW: Installing...");
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache))
      .then(() => self.skipWaiting())
      .catch((err) => console.error("SW: Caching failed", err))
  );
});

self.addEventListener("activate", (event) => {
  console.log("SW: Activating...");
  event.waitUntil(
    caches
      .keys()
      .then((keys) => {
        return Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        );
      })
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);

  if (url.hostname === "jsonplaceholder.typicode.com") {
    event.respondWith(
      caches.match(event.request).then((cachedResponse) => {
        if (cachedResponse) {
          console.log("SW: Serving API from cache");
          return cachedResponse;
        }
        return fetch(event.request)
          .then((response) => {
            const responseClone = response.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseClone);
            });
            return response;
          })
          .catch(() => {
            console.log("SW: API request failed");
            return new Response(JSON.stringify([]), {
              headers: { "Content-Type": "application/json" },
            });
          });
      })
    );
    return;
  }
  if (url.origin !== location.origin) {
    return;
  }

  event.respondWith(
    caches
      .match(event.request)
      .then((response) => {
        if (response) {
          return response;
        }

        return fetch(event.request);
      })
      .catch(() => {
        console.log("Faild to fetch cached content....");
        return new Response("Offline - SW faild to fetch posts");
      })
  );
});