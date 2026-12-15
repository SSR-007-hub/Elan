/* Élan — mode hors ligne. Change VERSION à chaque mise à jour de l'app. */
const VERSION = "elan-v30";
const FILES = [
  "./", "index.html", "styles.css", "app.js", "profil.js", "repas-data.js", "nutri.js", "repas.js", "sante.js", "savoir.js", "plan.js", "ui.js", "journal.js", "extras.js", "scan.js", "lib/zxing.min.js", "runs.js", "forme.js", "today.js", "coach.js", "coach-frames.js", "exercises.js", "voice.js", "spotify.js", "manifest.webmanifest",
  "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png",
];

// images et voix du coach : gardées d'une mise à jour à l'autre (change MEDIA si elles sont refaites)
const MEDIA = "elan-media-1", IMAGES = [];
const isMedia = (url) => /\/(voice|coach)\//.test(new URL(url).pathname);
try { importScripts("coach-frames.js"); IMAGES.push(...Object.keys(COACH_FRAMES).map((id) => `coach/${id}.webp`), ...Object.keys(COACH_FRAMES_M).map((id) => `coach/m/${id}.webp`)); } catch (e) {}

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
let filling = null; // en arrière-plan, sans retarder l'ouverture de l'app
/* reprend ce qui est déjà sur le téléphone, puis télécharge seulement ce qui manque */
async function fillMedia() {
  const media = await caches.open(MEDIA), have = new Set((await media.keys()).map((r) => r.url));
  for (const k of (await caches.keys()).filter((k) => k !== VERSION && k !== MEDIA)) {
    const c = await caches.open(k);
    for (const r of await c.keys()) if (isMedia(r.url) && !have.has(r.url)) { const hit = await c.match(r); if (hit) { await media.put(r, hit); have.add(r.url); } }
    await caches.delete(k);
  }
  const todo = IMAGES.filter((f) => !have.has(new URL(f, self.registration.scope).href));
  while (todo.length) await Promise.all(todo.splice(0, 6).map((f) => media.add(f).catch(() => {})));
}
self.addEventListener("activate", (e) => {
  e.waitUntil(self.clients.claim());
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  filling = filling || fillMedia().catch(() => { filling = null; });
  e.waitUntil(filling);
  // images et voix du coach : le cache d'abord (elles partent sans attendre, même hors ligne)
  if (isMedia(e.request.url)) {
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(MEDIA).then((c) => c.put(e.request, copy)); } return r; })));
    return;
  }
  // réseau d'abord (pour avoir les mises à jour), sinon le cache
  e.respondWith(
    fetch(e.request)
      .then((r) => { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true, cacheName: VERSION }))
  );
});

/* notifications envoyées par GitHub (voir push/send.mjs) */
self.addEventListener("push", (e) => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch { d = { title: "Élan", body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || "Élan", { body: d.body || "", tag: d.tag || "elan", icon: "icons/icon-192.png", badge: "icons/icon-192.png", data: { url: "./" } }));
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then((ws) => {
    for (const w of ws) if ("focus" in w) return w.focus();
    return clients.openWindow("./");
  }));
});
