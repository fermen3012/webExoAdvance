// EXO BRAIN Admin-Only Service Worker (Strictly scoped to /admin/)
// Never intercepts or caches public website routes (/, /orderpoint, etc.)
const CACHE_NAME = "exo-brain-admin-v1";
const SHELL_ASSETS = [
  "/admin/manifest.webmanifest",
  "/admin/icon-192.png",
  "/admin/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_ASSETS))
      .catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith("exo-brain-admin-") && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Strictly handle only /admin/* requests; ignore everything else
  if (!url.pathname.startsWith("/admin")) return;

  // Network-first for navigations so CRM data & auth are always live
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        return new Response(
          `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>EXO BRAIN — Offline</title>
  <style>
    body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#0A0F1A;color:#F8FAFC;font-family:system-ui,-apple-system,sans-serif;padding:24px;text-align:center}
    .card{max-width:360px;background:#070B14;border:1px solid rgba(255,255,255,.12);border-radius:16px;padding:28px}
    h1{font-size:18px;margin:0 0 8px;color:#00E5FF}
    p{font-size:13px;color:#94A3B8;margin:0 0 18px;line-height:1.5}
    button{background:#00E5FF;color:#050811;border:0;border-radius:10px;padding:10px 18px;font-weight:800;cursor:pointer}
  </style>
</head>
<body>
  <div class="card">
    <h1>EXO BRAIN Offline</h1>
    <p>No internet connection right now. Reconnect to sync your CRM leads, quotes, and invoices.</p>
    <button onclick="location.reload()">Retry Connection</button>
  </div>
</body>
</html>`,
          { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } }
        );
      })
    );
    return;
  }

  // Cache-first for static /admin icons & manifest
  if (url.pathname.startsWith("/admin/icon-") || url.pathname.endsWith(".webmanifest")) {
    event.respondWith(
      caches.match(request).then((cached) => cached || fetch(request))
    );
  }
});
