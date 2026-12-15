/* Élan — lien avec l'app Santé de l'iPhone (seulement dans l'appli iPhone, via le module natif ElanHealth) */
const Sante = (() => {
  const C = window.Capacitor;
  const native = !!(C && C.isNativePlatform && C.isNativePlatform());
  const H = native && C.registerPlugin ? C.registerPlugin("ElanHealth") : null;
  const st = () => (store.health = store.health || { on: false, workouts: true, water: true, weight: true, today: null, err: "" });
  const ready = () => !!(H && st().on);
  const MET = { hiit: 8, pdc: 5, calis: 5.5, muscu: 5, pilates: 3 };

  /* calories d'une séance : MET × poids × durée */
  function kcalOf(sess, minutes) {
    const b = store.profile.body || [], kg = b.length ? b[b.length - 1].kg : 70;
    const ids = sess.styles && sess.styles.length ? sess.styles : ["pdc"];
    const met = ids.reduce((a, s) => a + (MET[s] || 5), 0) / ids.length;
    return Math.round((met * kg * minutes) / 60);
  }
  function typeOf(sess) {
    if (sess.focus === "cardio") return "cardio";
    const s = sess.styles || [];
    return s.includes("hiit") ? "hiit" : s.length === 1 && s[0] === "pilates" ? "pilates" : s.includes("muscu") ? "muscu" : "pdc";
  }

  async function connect() {
    if (!H) return;
    try {
      const r = await H.requestAuthorization();
      st().on = !!r.granted; st().err = "";
      save();
      await pull();
    } catch (e) { st().err = String(e.message || e); save(); }
    if (typeof renderProfile === "function" && $("#view-profile.active")) renderProfile();
  }
  /* récupère poids, taille, âge, sexe, pas et énergie active du jour */
  async function pull() {
    if (!ready()) return;
    try {
      const p = await H.readProfile(), pr = store.profile;
      if (p.age) pr.age = p.age;
      if (p.sex) pr.sex = p.sex;
      if (p.height) pr.height = Math.round(p.height);
      if (p.weight) {
        pr.body = pr.body || [];
        const d = dayKey(new Date(p.weightDate || Date.now())), last = pr.body[pr.body.length - 1];
        if (!last || last.d < d) pr.body.push({ d, kg: Math.round(p.weight * 10) / 10 });
      }
      st().today = { ...(await H.readToday()), d: dayKey() };
      save();
    } catch (e) { /* lecture refusée : on garde les données d'Élan */ }
  }
  async function workout(sess, minutes) {
    if (!ready() || !st().workouts || minutes < 1) return;
    const end = Date.now();
    try { await H.saveWorkout({ start: end - minutes * 60000, end, kcal: kcalOf(sess, minutes), type: typeOf(sess) }); } catch (e) {}
  }
  async function run(h) {
    if (!ready() || !st().workouts) return;
    const start = new Date(h.date).getTime();
    try { await H.saveWorkout({ start, end: start + h.run.secs * 1000, kcal: h.kcal, type: "run" }); } catch (e) {}
  }
  async function water(ml) { if (ready() && st().water && ml > 0) try { await H.saveWater({ ml }); } catch (e) {} }
  async function weight(kg) { if (ready() && st().weight) try { await H.saveWeight({ kg }); } catch (e) {} }

  function html() {
    const s = st();
    if (!native) return `<section class="card-p"><h3>❤️ App Santé</h3><p class="hint">La connexion à l'app Santé de l'iPhone marche uniquement dans l'appli iPhone Élan, pas dans la version web.</p></section>`;
    if (!s.on) return `<section class="card-p"><h3>❤️ App Santé</h3><p class="hint">Connecte Élan à l'app Santé : tes séances y sont enregistrées comme entraînements, avec l'eau et ton poids. Élan récupère aussi ton poids, ta taille, ton âge et tes pas.</p>
      ${s.err ? `<p class="hint warn">${esc(s.err)}</p>` : ""}<button class="btn-small" id="hk-connect">❤️ Connecter l'app Santé</button></section>`;
    const t = s.today && s.today.d === dayKey() ? s.today : null;
    const tg = (k, n) => `<label class="hk-t"><span>${n}</span><input type="checkbox" data-hk="${k}" ${s[k] ? "checked" : ""}></label>`;
    return `<section class="card-p"><div class="cp-h"><h3>❤️ App Santé</h3><span class="ok-dot">Connectée</span></div>
      ${t ? `<div class="hk-today"><div><b>${(t.steps || 0).toLocaleString("fr-FR")}</b><span>pas aujourd'hui</span></div><div><b>${t.activeKcal || 0}</b><span>kcal actives</span></div></div>` : ""}
      <p class="label">Envoyer à Santé</p>${tg("workouts", "🏋️ Mes séances")}${tg("water", "💧 L'eau que je bois")}${tg("weight", "⚖️ Mon poids")}
      <button class="btn-small ghost" id="hk-sync">🔄 Récupérer mes données Santé</button>
      <p class="hint">Pour retirer des autorisations : app Santé → ton profil → Apps → Élan.</p></section>`;
  }
  document.addEventListener("click", async (e) => {
    if (e.target.id === "hk-connect") connect();
    if (e.target.id === "hk-sync") { e.target.textContent = "…"; await pull(); renderProfile(); }
  });
  document.addEventListener("change", (e) => {
    const k = e.target.dataset && e.target.dataset.hk; if (!k) return;
    st()[k] = e.target.checked; save();
  });
  // à l'ouverture de l'appli et au retour dessus : on met à jour depuis Santé
  if (native) {
    pull();
    document.addEventListener("visibilitychange", () => { if (!document.hidden) pull(); });
  }
  return { native, connect, pull, workout, run, water, weight, html, kcalOf };
})();
