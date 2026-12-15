/* Élan — sauvegarde, points et niveaux (XP), rappels (calendrier), thème clair/sombre. */

/* ================= THÈME ================= */
const mqLight = window.matchMedia ? matchMedia("(prefers-color-scheme: light)") : null;
function applyTheme() {
  const t = store.theme || "dark";
  const light = t === "light" || (t === "auto" && mqLight && mqLight.matches);
  document.documentElement.dataset.theme = light ? "light" : "dark";
  const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = light ? "#f3f4f7" : "#050607";
}
if (mqLight) mqLight.addEventListener("change", applyTheme);
applyTheme();

/* ================= POINTS ET NIVEAUX ================= */
const XP_TITLES = ["Débutant", "Motivé", "Régulier", "Assidu", "Athlète", "Guerrier", "Machine", "Champion", "Légende", "Mythe"];
const xpFor = (n) => 125 * n * (n - 1); // XP pour atteindre le niveau n
function xpTotal() {
  let xp = 0;
  store.history.forEach((h) => { xp += 100 + Math.min(60, h.minutes || 0) * 2; });
  const J = store.journal || {};
  Object.values(J).forEach((d) => { xp += Math.min(30, d.length * 10); });
  const W = (store.meals && store.meals.water) || {};
  Object.entries(W).forEach(([dk, n]) => { if (n >= 8) xp += 20; else if (n >= 4) xp += 10; });
  (store.profile.body || []).forEach(() => (xp += 15));
  xp += Object.keys(store.forme || {}).length * 5; // forme du jour notée
  // série : 10 XP par jour d'affilée au-delà du premier
  const days = [...new Set(store.history.map((h) => dayKey(new Date(h.date))))].sort();
  for (let i = 1; i < days.length; i++) if ((new Date(days[i]) - new Date(days[i - 1])) / 864e5 === 1) xp += 10;
  return xp;
}
function xpInfo() {
  const xp = xpTotal(); let n = 1;
  while (xp >= xpFor(n + 1)) n++;
  const a = xpFor(n), b = xpFor(n + 1);
  return { xp, n, title: XP_TITLES[Math.min(n - 1, XP_TITLES.length - 1)], into: xp - a, need: b - a, p: (xp - a) / (b - a) };
}
/* affiche « +XP » quand les points montent, et fête les niveaux */
function xpCheck() {
  const I = xpInfo(), last = store.xpSeen;
  if (last == null) { store.xpSeen = I.xp; store.xpLvl = I.n; save(); return; }
  if (I.xp > last) {
    const gain = I.xp - last;
    store.xpSeen = I.xp;
    if (I.n > (store.xpLvl || 1)) { store.xpLvl = I.n; save(); levelUp(I); }
    else { save(); xpToast(gain); }
  } else if (I.xp < last) { store.xpSeen = I.xp; store.xpLvl = I.n; save(); }
}
function xpToast(g) {
  let el = $("#xp-toast");
  if (!el) { el = document.createElement("div"); el.id = "xp-toast"; document.body.appendChild(el); }
  el.innerHTML = `${ic("bolt")} +${g} XP`; el.classList.remove("on"); void el.offsetWidth; el.classList.add("on");
}
function levelUp(I) {
  let el = $("#lvl-up");
  if (!el) { el = document.createElement("div"); el.id = "lvl-up"; document.body.appendChild(el); }
  el.innerHTML = `<div class="lu-card"><div class="lu-burst">${ic("trophy")}</div><small>Nouveau niveau</small><b>Niveau ${I.n}</b><span>${I.title}</span>
    <p>Continue comme ça : chaque séance, chaque repas noté et chaque verre d'eau te rapportent des points.</p><button class="btn-primary" id="lu-ok">Génial !</button></div>`;
  el.classList.add("on");
  if (navigator.vibrate) navigator.vibrate([30, 40, 60]);
}
document.addEventListener("click", (e) => { if (e.target.id === "lu-ok" || e.target.id === "lvl-up") $("#lvl-up").classList.remove("on"); });
function xpChipHTML() {
  const I = xpInfo();
  return `<button class="xp-chip" data-go="view-history" data-pt="niveau"><span class="xp-lv">${I.n}</span><span class="xp-t"><b>${I.title}</b><i><em style="width:${Math.round(I.p * 100)}%"></em></i></span><small>${I.xp} XP</small></button>`;
}
function xpCardHTML() {
  const I = xpInfo();
  return `<section class="card-p xp-card"><div class="xp-top"><span class="xp-big">${I.n}</span><div><small>Niveau ${I.n}</small><b>${I.title}</b><span>${I.xp} XP · encore ${I.need - I.into} XP pour le niveau ${I.n + 1}</span></div></div>
    <div class="xp-bar"><em style="width:${Math.round(I.p * 100)}%"></em></div>
    <details class="xp-how"><summary>Comment gagner des XP ${ic("chev", "fold-c")}</summary><div class="xp-rules"><span>${ic("dumbbell")} Séance ou run <b>100 XP</b> + 2 par minute</span><span>${ic("flame")} Jour d'affilée <b>+10</b></span><span>${ic("utensils")} Repas noté <b>+10</b></span><span>${ic("drop")} Eau du jour <b>+20</b></span><span>${ic("scale")} Pesée <b>+15</b></span><span>${ic("moon")} Forme du jour <b>+5</b></span></div></details></section>`;
}

/* ================= SAUVEGARDE ================= */
function backupBlob() {
  const data = { app: "elan", version: 1, date: new Date().toISOString(), store };
  return new Blob([JSON.stringify(data)], { type: "application/json" });
}
async function exportData() {
  const name = `elan-sauvegarde-${dayKey()}.json`, blob = backupBlob();
  const file = new File([blob], name, { type: "application/json" });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: "Sauvegarde Élan" }); store.lastBackup = dayKey(); save(); renderProfile(); return; } catch (e) { if (e.name === "AbortError") return; }
  }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  store.lastBackup = dayKey(); save(); renderProfile();
}
function importData(file) {
  const r = new FileReader();
  r.onload = () => {
    let d; try { d = JSON.parse(r.result); } catch { return alert("Ce fichier n'est pas une sauvegarde Élan."); }
    const s = d && d.app === "elan" && d.store;
    if (!s || !Array.isArray(s.history)) return alert("Ce fichier n'est pas une sauvegarde Élan.");
    const when = d.date ? new Date(d.date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "?";
    if (!confirm(`Restaurer la sauvegarde du ${when} (${s.history.length} séances) ? Elle remplacera tout ce qui est sur ce téléphone.`)) return;
    localStorage.setItem(KEY, JSON.stringify(s)); location.reload();
  };
  r.readAsText(file);
}

/* ================= NOTIFICATIONS (envoyées par GitHub) ================= */
const DAYS_FR = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
const GH_SECRET_NEW = "https://github.com/lubinfriess76-del/Elan/settings/secrets/actions/new";
const GH_SECRET_EDIT = "https://github.com/lubinfriess76-del/Elan/settings/secrets/actions/ELAN_PUSH";
function remSt() {
  if (!store.rem) {
    const ws = weekStart(), days = [];
    for (let i = 0; i < 7; i++) { const d = new Date(ws); d.setDate(d.getDate() + i); if (typeof isTrainDay === "function" && isTrainDay(dayKey(d))) days.push(i); }
    store.rem = { days: days.length ? days : [0, 2, 4], time: "18:00", weigh: true, water: true };
  }
  if (store.rem.weighDay == null) { store.rem.weighDay = 0; store.rem.weighTime = "08:00"; }
  return store.rem;
}
const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64u = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
const isStandalone = () => navigator.standalone === true || (window.matchMedia && matchMedia("(display-mode: standalone)").matches);
let pushMsg = "";
async function enablePush() {
  pushMsg = "";
  try {
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
      pushMsg = /iPhone|iPad/.test(navigator.userAgent) && !isStandalone()
        ? "Sur iPhone, les notifications ne marchent que dans l'appli installée : ouvre Élan depuis son icône sur l'écran d'accueil, puis réessaie."
        : "Ce navigateur ne gère pas les notifications. Sur iPhone, il faut iOS 16.4 ou plus récent et l'appli installée sur l'écran d'accueil.";
      return renderProfile();
    }
    const perm = await Notification.requestPermission();
    if (perm !== "granted") { pushMsg = "Notifications refusées. Pour les autoriser : Réglages › Notifications › Élan."; return renderProfile(); }
    const P = (store.push = store.push || {});
    if (!P.pub || !P.priv) {
      const kp = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign"]);
      P.pub = b64u(await crypto.subtle.exportKey("raw", kp.publicKey));
      P.priv = (await crypto.subtle.exportKey("jwk", kp.privateKey)).d;
    }
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (sub && sub.options && sub.options.applicationServerKey && b64u(sub.options.applicationServerKey) !== P.pub) { await sub.unsubscribe(); sub = null; }
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: fromB64u(P.pub) });
    P.sub = sub.toJSON(); save();
  } catch (e) { pushMsg = "Impossible d'activer les notifications (" + (e.message || e) + ")."; }
  renderProfile();
}
function pushCode() {
  const P = store.push || {};
  if (!P.sub) return "";
  let tz = "Europe/Paris"; try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || tz; } catch {}
  return btoa(JSON.stringify({ pub: P.pub, priv: P.priv, sub: P.sub, tz, rem: remSt() }));
}
async function copyPushCode() {
  const c = pushCode();
  try { await navigator.clipboard.writeText(c); } catch { const t = $("#push-code"); t.select(); document.execCommand("copy"); }
  store.push.copied = c; save(); toastMsg("📋 Code copié"); renderProfile();
}

/* ================= SECTIONS DU PROFIL ================= */
function extrasProfileHTML() {
  const R = remSt(), t = store.theme || "dark", P = store.push || {}, code = pushCode();
  const lb = store.lastBackup ? new Date(store.lastBackup + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long" }) : null;
  return `
  ${fold("notif", "bell", "var(--kcal)", "Notifications", P.sub ? "Activées" : "À activer", `
    <p class="label">Jours de séance</p>
    <div class="rem-days">${DAYS_FR.map((d, i) => `<button class="${R.days.includes(i) ? "on" : ""}" data-rd="${i}">${d}</button>`).join("")}</div>
    <p class="label">Heure de la séance</p>
    <input class="rem-time" id="rem-time" type="time" value="${R.time}">
    <div class="rem-opts">
      <button class="chip sm ${R.weigh ? "on" : ""}" data-ro="weigh">${ic("scale")} Pesée chaque semaine</button>
      <button class="chip sm ${R.water ? "on" : ""}" data-ro="water">${ic("drop")} Eau à 10 h 30, 15 h, 17 h 30</button>
    </div>
    ${R.weigh ? `<p class="label">Jour et heure de la pesée</p>
    <div class="rem-days">${DAYS_FR.map((d, i) => `<button class="${R.weighDay === i ? "on" : ""}" data-wd="${i}">${d}</button>`).join("")}</div>
    <input class="rem-time" id="rem-wtime" type="time" value="${R.weighTime}">
    <p class="hint">Pèse-toi toujours le même jour, au réveil, à jeun : c'est ce qui rend la courbe fiable.</p>` : ""}
    ${!P.sub ? `<button class="btn-primary" id="push-on">${ic("bolt")} Activer les notifications</button>
      <p class="hint">Sur iPhone : ouvre Élan depuis son icône sur l'écran d'accueil (iOS 16.4 ou plus récent).</p>`
    : `<div class="push-steps">
      <p><b>1.</b> Copie ton code ${code !== P.copied ? `<span class="push-new">${P.copied ? "à mettre à jour" : "nouveau"}</span>` : `<span class="push-ok">${ic("check")} copié</span>`}</p>
      <textarea id="push-code" readonly rows="2">${code}</textarea>
      <button class="btn-small" id="push-copy">Copier le code</button>
      <p><b>2.</b> ${P.copied && code !== P.copied ? `Remplace l'ancien code sur GitHub : ouvre la page, touche <b>Update secret</b> (ou le crayon), colle le code, enregistre.` : `Ouvre la page GitHub ci-dessous. Dans <b>Name</b>, écris <code>ELAN_PUSH</code>. Dans <b>Secret</b>, colle le code. Touche <b>Add secret</b>.`}</p>
      <a class="btn-small ghost push-gh" href="${P.copied && code !== P.copied ? GH_SECRET_EDIT : GH_SECRET_NEW}" target="_blank" rel="noopener">Ouvrir GitHub ${ic("chev")}</a>
      <p class="hint">Tu reçois « ✅ Notifications activées » dans les 15 à 30 minutes. Les notifications peuvent ensuite arriver avec quelques minutes de retard. Si tu changes les jours ou l'heure, recopie le code. Ne partage pas ce code : il permet d'envoyer des notifications à ton téléphone.</p></div>`}
    ${pushMsg ? `<p class="hint warn">${pushMsg}</p>` : ""}`)}

  ${fold("look", "spark", "var(--fat)", "Apparence", { dark: "Sombre", light: "Clair", auto: "Auto" }[t], `
    <div class="seg three theme-seg">${[["dark", "Sombre"], ["light", "Clair"], ["auto", "Auto"]].map(([k, n]) => `<button class="${t === k ? "on" : ""}" data-th="${k}">${n}</button>`).join("")}</div>
    <p class="hint">« Auto » suit le réglage de ton iPhone.</p>`)}

  ${fold("data", "data", "var(--water)", "Mes données", lb ? `Sauvegardées le ${lb}` : "Jamais sauvegardées", `
    <p class="hint">Tout est enregistré sur ce téléphone uniquement. Fais une sauvegarde de temps en temps : elle te permet de tout récupérer si tu changes de téléphone.${lb ? ` Dernière sauvegarde : <b>${lb}</b>.` : ` <b>Aucune sauvegarde pour l'instant.</b>`}</p>
    <div class="two"><button class="btn-small" id="bk-export">Sauvegarder</button><button class="btn-small ghost" id="bk-import">Restaurer</button></div>
    <input type="file" id="bk-file" accept=".json,application/json" hidden>
    <button class="btn-small ghost danger" id="pf-reset">Tout effacer</button>`)}`;
}
$("#profile").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  const R = remSt();
  if (b.dataset.rd) { const i = +b.dataset.rd; R.days = R.days.includes(i) ? R.days.filter((x) => x !== i) : R.days.concat(i).sort(); save(); return renderProfile(); }
  if (b.dataset.wd) { R.weighDay = +b.dataset.wd; save(); return renderProfile(); }
  if (b.dataset.ro) { R[b.dataset.ro] = !R[b.dataset.ro]; save(); return renderProfile(); }
  if (b.id === "push-on") return enablePush();
  if (b.id === "push-copy") return copyPushCode();
  if (b.dataset.th) { store.theme = b.dataset.th; save(); applyTheme(); return renderProfile(); }
  if (b.id === "bk-export") return exportData();
  if (b.id === "bk-import") return $("#bk-file").click();
});
$("#profile").addEventListener("change", (e) => {
  if (e.target.id === "rem-time") { remSt().time = e.target.value || "18:00"; save(); renderProfile(); }
  if (e.target.id === "rem-wtime") { remSt().weighTime = e.target.value || "08:00"; save(); renderProfile(); }
  if (e.target.id === "bk-file" && e.target.files[0]) importData(e.target.files[0]);
});
