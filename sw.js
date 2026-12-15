/* Élan — mode hors ligne. Change VERSION à chaque mise à jour de l'app. */
const VERSION = "elan-v26";
const FILES = [
  "./", "index.html", "styles.css", "app.js", "profil.js", "repas-data.js", "nutri.js", "repas.js", "sante.js", "savoir.js", "plan.js", "ui.js", "journal.js", "extras.js", "scan.js", "lib/zxing.min.js", "runs.js", "forme.js", "today.js", "coach.js", "coach-svg.js", "coach-frames.js", "exercises.js", "voice.js", "spotify.js", "manifest.webmanifest",
  "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png",
];

// la liste des animations 3D du coach, pour les garder hors ligne
try { importScripts("coach-frames.js"); FILES.push(...Object.keys(COACH_FRAMES).map((id) => `coach/${id}.webp`), ...Object.keys(COACH_FRAMES_M).map((id) => `coach/m/${id}.webp`)); } catch (e) {}

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  // voix du coach : le cache d'abord (elles partent sans attendre, même hors ligne)
  if (url.pathname.includes("/voice/")) {
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); } return r; })));
    return;
  }
  // réseau d'abord (pour avoir les mises à jour), sinon le cache
  e.respondWith(
    fetch(e.request)
      .then((r) => { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }))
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
