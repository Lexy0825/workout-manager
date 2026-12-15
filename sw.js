const CACHE = "scheddy-v12";
const SHELL = [
  "./",
  "./styles.css",
  "./app.js",
  "./manifest.webmanifest",
  "./fonts/saira-var.woff2",
  "./fonts/saira-condensed-600.woff2",
  "./fonts/saira-condensed-700.woff2",
  "./icons/icon-192.png?v=2",
  "./icons/icon-512.png?v=2",
  "./icons/icon-maskable-512.png?v=2",
  "./icons/apple-touch-icon.png?v=2",
  "./icons/favicon-32.png?v=2",
];

// La landing vive nella stessa cartella ma fuori dall'app: non va in cache.
const HOMEPAGE = new URL("homepage/", self.location.href).pathname;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

// Rete prima, copia in cache, cache solo quando la rete non risponde.
// Così ogni apertura prende la versione più recente e l'app resta offline.
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith(HOMEPAGE)) return;

  event.respondWith(
    fetch(request, { cache: "no-store" })
      .then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches
            .open(CACHE)
            .then((cache) => cache.put(request, copy))
            .catch(() => {});
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        if (request.mode === "navigate") {
          const shell = await caches.match("./");
          if (shell) return shell;
        }
        return new Response("Offline", { status: 503, statusText: "Offline" });
      })
  );
});
