// Keeps the app working offline. Always tries for the newest version first.
const CACHE = "workout-log-v5";
const FILES = ["./", "index.html", "icon.png", "manifest.json"];
self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("workout-log-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const mine = r.url.startsWith(self.registration.scope);
  if (!mine) return;             // GitHub requests go straight through
  e.respondWith((async () => {
    const c = await caches.open(CACHE), hit = () => c.match(r, { ignoreSearch: true });
    try {
      const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 4000);
      const res = await fetch(new Request(r.url, { cache: "no-cache", signal: ctl.signal }));
      clearTimeout(t);
      if (res.ok) c.put(r.url.split(/[?#]/)[0], res.clone());
      return res;
    } catch (err) {
      const h = await hit() || (r.mode === "navigate" && await c.match("index.html"));
      if (h) return h;
      throw err;
    }
  })());
});
