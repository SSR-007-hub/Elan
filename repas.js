/* Élan — partie « Repas » : besoins, menus, liste de courses, eau */

const dietSt = () => {
  if (!store.diet) store.diet = { type: "omni", excl: [], goal: null };
  if (!store.meals) store.meals = { rolls: {}, water: {}, check: {}, days: 7 };
  return store.diet;
};
const SLOTS = [
  { id: "matin", m: "matin", n: "Petit-déjeuner", emo: "☀️", share: 0.25 },
  { id: "midi", m: "repas", n: "Déjeuner", emo: "🕛", share: 0.35 },
  { id: "gouter", m: "collation", n: "Collation", emo: "🍏", share: 0.1 },
  { id: "soir", m: "repas", n: "Dîner", emo: "🌙", share: 0.3 },
];
/* ---------- recettes permises ---------- */
function banned() {
  const d = dietSt();
  return new Set([...(DIETS[d.type] || DIETS.omni).no, ...d.excl]);
}
/* lait -> boisson soja (et inversement) quand c'est possible */
function ingOf(r) {
  const no = banned(), out = {};
  for (const [id, q] of Object.entries(r.i)) {
    let k = id;
    if (k === "lait" && no.has("lait") && !no.has("soja")) k = "soja";
    if (k === "soja" && no.has("soja") && !no.has("lait")) k = "lait";
    out[k] = (out[k] || 0) + q;
  }
  return out;
}
function allowed(r) {
  const no = banned();
  return Object.keys(ingOf(r)).every((id) => !(FOODS[id].t || []).some((t) => no.has(t)));
}
function macros(i, f = 1) {
  const o = { k: 0, p: 0, c: 0, f: 0 };
  for (const [id, q] of Object.entries(i)) { const x = FOODS[id]; ["k", "p", "c", "f"].forEach((m) => (o[m] += (x[m] * q * f) / 100)); }
  return o;
}
const hasMeat = (r) => Object.keys(r.i).some((id) => (FOODS[id].t || []).includes("viande"));

/* ---------- menu d'une journée ---------- */
function dayDate(off) { const d = new Date(); d.setDate(d.getDate() + off); return d; }
const slotsOf = () => (nutriSt().meals === 3
  ? [{ ...SLOTS[0], share: 0.3 }, { ...SLOTS[1], share: 0.4 }, { ...SLOTS[3], share: 0.3 }] : SLOTS);
function dayMenu(dk) {
  const N = needs(dk), d = dietSt(), out = [];
  const pTarget = (N.prot * 4) / N.kcal; // part des calories venant des protéines visée
  const trained = dk === dayKey() && store.history.some((h) => dayKey(new Date(h.date)) === dk);
  const prevDay = (() => { const x = new Date(dk + "T12:00"); x.setDate(x.getDate() - 1); return dayKey(x); })();
  for (const s of slotsOf()) {
    const roll = store.meals.rolls[dk + "|" + s.id] || 0;
    const r = rng(dk + s.id + roll + d.type + d.excl.join() + N.goal);
    let list = RECIPES.filter((x) => x.m === s.m && allowed(x) && !out.some((o) => o.r === x));
    if (!list.length) list = RECIPES.filter((x) => x.m === s.m && allowed(x));
    if (!list.length) { out.push({ s, r: null }); continue; }
    // pas le même plat que la veille au même moment, peu de viande pour le flexitarien
    const yest = prevDay >= dayKey() ? pickName(prevDay, s.id) : null;
    const want = N.kcal * s.share;
    const pr = (x) => { const m = macros(ingOf(x)); return Math.max(0, pTarget - (m.p * 4) / m.k) * 9; };
    const score = (x) => r() + pr(x) + Math.abs(Math.log(want / macros(ingOf(x)).k)) * 1.6 + (x.id === yest ? 2 : 0) + (d.type === "flexi" && hasMeat(x) && out.some((o) => o.r && hasMeat(o.r)) ? 3 : 0) - (trained && x.sport && !roll ? 5 : 0);
    const best = list.map((x) => [score(x), x]).sort((a, b) => a[0] - b[0])[0][1];
    const ing = ingOf(best), base = macros(ing).k;
    const share = s.share * (N.kcal > 2600 && s.id === "gouter" ? 1.4 : 1);
    const f = clamp(Math.round(((N.kcal * share) / base) * 20) / 20, 0.6, 2);
    out.push({ s, r: best, f, ing, mac: macros(ing, f) });
  }
  return out;
}
const _names = {};
function pickName(dk, slot) { // le plat de la veille, sans tout recalculer en boucle
  const key = dk + slot + JSON.stringify(store.meals.rolls) + JSON.stringify(store.diet) + JSON.stringify(store.nutri);
  if (!(key in _names)) { _names[key] = null; const m = dayMenu(dk).find((x) => x.s.id === slot); _names[key] = m && m.r ? m.r.id : null; }
  return _names[key];
}

/* ---------- quantités lisibles ---------- */
const nb = (x) => String(x).replace(".", ",");
function qty(id, g, raw = false) {
  const F = FOODS[id];
  if (raw && F.cuit) g *= F.cuit;
  if (F.u) {
    const n = Math.max(0.5, Math.round((g / F.u.w) * 2) / 2);
    return F.u.nb ? `${nb(n)} ${n > 1 ? F.u.pl : F.u.s}` : `${nb(n)} ${n > 1 ? F.u.pl : F.u.s}`;
  }
  const v = g >= 1000 ? nb(Math.round(g / 100) / 10) + (F.ml ? " L" : " kg") : Math.round(g / (g >= 100 ? 10 : 5)) * (g >= 100 ? 10 : 5) + (F.ml ? " ml" : " g");
  return v + (raw && F.cuit ? " (sec)" : "");
}

/* ================= écran ================= */
let mealTab = "journal";
function renderMeals() {
  dietSt();
  $$("#meal-seg button").forEach((b) => b.classList.toggle("on", b.dataset.t === mealTab));
  const el = $("#meals");
  if (mealTab === "journal") { el.innerHTML = journalHTML(); animateRings(el); }
  else if (mealTab === "semaine") el.innerHTML = weekHTML();
  else if (mealTab === "courses") el.innerHTML = shopHTML();
  else el.innerHTML = todayHTML();
  if (typeof xpCheck === "function") xpCheck();
}
function todayHTML() {
  const dk = dayKey(), N = needs(dk), menu = dayMenu(dk), nt = nutriSt();
  const tot = menu.reduce((a, m) => { if (m.mac) ["k", "p", "c", "f"].forEach((k) => (a[k] += m.mac[k])); return a; }, { k: 0, p: 0, c: 0, f: 0 });
  const d = dietSt(), G = N.G;
  const bar = (v, max, lab, col) => `<div class="mac"><div class="mac-h"><span>${lab}</span><b>${Math.round(v)} / ${max} g</b></div><div class="mac-t"><div style="width:${Math.min(100, (v / max) * 100)}%;background:${col}"></div></div></div>`;
  const trained = store.history.some((h) => dayKey(new Date(h.date)) === dk);
  const tip = trained ? "💪 Tu t'es entraîné aujourd'hui : un repas avec des protéines et des féculents dans les 2 heures aide tes muscles à récupérer."
    : N.train ? "🏋️ Jour de séance : plus de féculents aujourd'hui. Mange un repas ou une collation 1 à 2 h avant ton entraînement."
    : "😴 Jour de repos : un peu moins de féculents, autant de protéines et beaucoup de légumes.";
  const ruleTip = G.rules[(new Date().getDate()) % G.rules.length];
  const w = store.meals.water[dk] || 0, glasses = Math.ceil((N.water * 1000) / 250);
  return `
  <section class="card-p need">
    <div class="cp-h"><h3>${G.emo} ${G.n}${nt.start ? ` · semaine ${Math.min(N.week, nt.weeks)}/${nt.weeks}` : ""}</h3><button class="btn-small ghost" data-open="sheet-diet">⚙️</button></div>
    <div class="seg day-seg"><button class="${N.train ? "on" : ""}" data-day="1">🏋️ Jour de séance</button><button class="${N.train ? "" : "on"}" data-day="0">😴 Jour de repos</button></div>
    <div class="kcal"><b>${N.kcal}</b><span>kcal aujourd'hui</span></div>
    ${bar(tot.p, N.prot, "Protéines", "#ff8a3d")}${bar(tot.c, N.carb, "Glucides", "#3dd6ff")}${bar(tot.f, N.fat, "Lipides", "#ffd23d")}
    <p class="hint">Le menu ci-dessous apporte environ <b>${Math.round(tot.k / 10) * 10} kcal</b>. ${DIETS[d.type].emo} ${DIETS[d.type].n}${d.excl.length ? " · " + d.excl.map((x) => EXCLUDES[x].toLowerCase()).join(", ") : ""}</p>
    ${N.miss.length ? `<p class="hint warn">Calcul approximatif : ajoute ton ${N.miss.join(", ")} dans le Profil pour qu'il soit plus juste. <button class="link" data-go="view-profile">Compléter</button></p>` : ""}
    ${N.minor ? `<p class="hint">Avant 18 ans, on ne propose pas de régime pour maigrir : ton corps a besoin de toute son énergie pour grandir.</p>` : ""}
  </section>
  ${nt.start ? "" : `<section class="card-p nut-cta"><b>🥗 Pas encore de programme diététique</b><p class="hint">Prise de masse, sèche, perte de poids… Le coach calcule tes calories jour par jour et les ajuste chaque semaine selon ton poids.</p><button class="btn-small" id="go-diet">💬 Créer mon programme avec le coach</button></section>`}
  <p class="coach-msg">${tip}<br><br>💡 ${ruleTip}</p>
  <h3 class="section-title">Menu du jour</h3>
  <div class="meal-list">${menu.map((m) => mealCard(m, dk)).join("")}</div>
  <p class="hint disc">Ces chiffres sont des estimations pour une personne en bonne santé, pas un avis médical. En cas de maladie, de grossesse, de troubles alimentaires ou de doute, demande conseil à un médecin ou un diététicien.</p>`;
}
function mealCard(m, dk) {
  if (!m.r) return `<div class="meal empty"><span class="m-slot">${m.s.emo} ${m.s.n}</span><p class="hint">Aucune recette ne correspond à tes réglages.</p></div>`;
  return `<div class="meal" data-meal="${dk}|${m.s.id}"><span class="m-emo">${m.r.emo}</span><div class="m-main"><span class="m-slot">${m.s.emo} ${m.s.n}</span><b>${esc(m.r.n)}</b>
    <span class="meta">${Math.round(m.mac.k / 10) * 10} kcal · ${Math.round(m.mac.p)} g de protéines · ⏱ ${m.r.min} min</span></div>
    ${dk === dayKey() ? (jAteMenu(dk, m.s.id) ? `<span class="m-ate">✓</span>` : `<button class="m-roll eat" data-eat="${dk}|${m.s.id}" aria-label="Je l'ai mangé">✓</button>`) : ""}<button class="m-roll" data-roll="${dk}|${m.s.id}" aria-label="Autre idée">🔀</button></div>`;
}
function weekHTML() {
  let h = `<p class="hint">Ton menu des 7 prochains jours. Touche un plat pour la recette, 🔀 pour en changer.</p>`;
  for (let o = 0; o < 7; o++) {
    const d = dayDate(o), dk = dayKey(d), menu = dayMenu(dk);
    const t = d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "short" });
    h += `<section class="card-p wk"><h3>${o === 0 ? "Aujourd'hui" : o === 1 ? "Demain" : t[0].toUpperCase() + t.slice(1)}</h3>
      ${menu.map((m) => (m.r ? `<div class="wk-r" data-meal="${dk}|${m.s.id}"><span class="wk-s">${m.s.emo}</span><span class="wk-n">${m.r.emo} ${esc(m.r.n)}</span><button class="m-roll sm" data-roll="${dk}|${m.s.id}" aria-label="Autre idée">🔀</button></div>` : "")).join("")}</section>`;
  }
  return h;
}
function shopHTML() {
  const days = store.meals.days || 7, tot = {};
  for (let o = 0; o < days; o++) dayMenu(dayKey(dayDate(o))).forEach((m) => { if (m.r) for (const [id, q] of Object.entries(m.ing)) tot[id] = (tot[id] || 0) + q * m.f; });
  const ck = store.meals.check;
  const groups = Object.keys(AISLES).map((a) => [a, Object.keys(tot).filter((id) => FOODS[id].cat === a).sort((x, y) => FOODS[x].n.localeCompare(FOODS[y].n))]).filter((g) => g[1].length);
  const left = Object.keys(tot).filter((id) => !ck[id]).length;
  return `<div class="cp-h"><div class="chips">${[1, 3, 7].map((n) => `<button class="chip sm ${n === days ? "on" : ""}" data-days="${n}">${n === 1 ? "Aujourd'hui" : n + " jours"}</button>`).join("")}</div>
    <button class="btn-small ghost" id="shop-clear">Tout décocher</button></div>
    <p class="hint">${left} article${left > 1 ? "s" : ""} à acheter pour ${days === 1 ? "aujourd'hui" : `les ${days} prochains jours`}. Pour le riz, les pâtes et les légumineuses, le poids est donné sec (avant cuisson). Ajoute le sel, le poivre et les épices de base.</p>
    ${groups.map(([a, ids]) => `<section class="card-p shop"><h3>${AISLES[a]}</h3>${ids.map((id) => `<label class="sh ${ck[id] ? "done" : ""}"><input type="checkbox" data-ck="${id}" ${ck[id] ? "checked" : ""}><span>${FOODS[id].n}</span><b>${qty(id, tot[id], true)}</b></label>`).join("")}</section>`).join("")}`;
}

/* ---------- fiche recette ---------- */
let openMeal = null;
function openRecipe(key) {
  const [dk, slot] = key.split("|"), m = dayMenu(dk).find((x) => x.s.id === slot);
  if (!m || !m.r) return;
  openMeal = key;
  const r = m.r;
  $("#r-emo").textContent = r.emo;
  $("#r-name").textContent = r.n;
  $("#r-meta").innerHTML = `${m.s.emo} ${m.s.n} · ⏱ ${r.min} min · <b>${Math.round(m.mac.k / 10) * 10} kcal</b>`;
  $("#r-mac").innerHTML = [["Protéines", m.mac.p], ["Glucides", m.mac.c], ["Lipides", m.mac.f]].map(([n, v]) => `<div><b>${Math.round(v)} g</b><span>${n}</span></div>`).join("");
  $("#r-ing").innerHTML = Object.entries(m.ing).map(([id, q]) => `<li><span>${FOODS[id].n.replace(/ \(.*\)$/, "")}</span><b>${qty(id, q * m.f)}</b></li>`).join("");
  $("#r-steps").innerHTML = r.e.map((s) => `<li>${esc(s)}</li>`).join("");
  $("#r-video").onclick = () => window.open("https://www.youtube.com/results?search_query=" + encodeURIComponent("recette " + r.n), "_blank");
  openSheet("sheet-recipe");
}
function rollMeal(key) { store.meals.rolls[key] = (store.meals.rolls[key] || 0) + 1; save(); }

/* ---------- réglages ---------- */
function renderDiet() {
  const d = dietSt(), N = needs();
  $("#d-type").innerHTML = Object.entries(DIETS).map(([k, x]) => `<button class="chip ${d.type === k ? "on" : ""}" data-ty="${k}">${x.emo} ${x.n}</button>`).join("");
  $("#d-excl").innerHTML = Object.entries(EXCLUDES).map(([k, n]) => `<button class="chip sm ${d.excl.includes(k) ? "on" : ""}" data-ex="${k}">${n}</button>`).join("");
  $("#d-goal").innerHTML = Object.entries(NUTRI).map(([k, x]) => `<button class="chip ${N.goal === k ? "on" : ""}" data-go2="${k}">${x.emo} ${x.n}</button>`).join("");
  $("#d-meals").innerHTML = [3, 4].map((k) => `<button class="chip ${nutriSt().meals === k ? "on" : ""}" data-ml="${k}">${k === 3 ? "3 repas" : "3 repas + collation"}</button>`).join("");
  $("#d-sex").innerHTML = [["f", "👩 Femme"], ["h", "👨 Homme"]].map(([k, n]) => `<button class="chip ${store.profile.sex === k ? "on" : ""}" data-sx="${k}">${n}</button>`).join("");
  const p = store.profile, last = (p.body || []).slice(-1)[0];
  $("#d-body").innerHTML = `${p.age ? p.age + " ans" : "âge ?"} · ${p.height ? p.height + " cm" : "taille ?"} · ${last ? nb(last.kg) + " kg" : "poids ?"} · ${weekGoal()} séance${weekGoal() > 1 ? "s" : ""}/semaine`;
}
$("#sheet-diet").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  const d = dietSt();
  if (b.dataset.ty) d.type = b.dataset.ty;
  else if (b.dataset.ex) d.excl = d.excl.includes(b.dataset.ex) ? d.excl.filter((x) => x !== b.dataset.ex) : [...d.excl, b.dataset.ex];
  else if (b.dataset.go2) nutriSt().goal = b.dataset.go2;
  else if (b.dataset.ml) nutriSt().meals = +b.dataset.ml;
  else if (b.dataset.sx) store.profile.sex = b.dataset.sx;
  else return;
  save(); renderDiet(); prefsChanged = true;
});
$("#meal-seg").onclick = (e) => { const b = e.target.closest("[data-t]"); if (b) { mealTab = b.dataset.t; renderMeals(); } };
$("#meals").addEventListener("click", (e) => {
  const day = e.target.closest("[data-day]");
  if (day) { nutriSt().days[dayKey()] = day.dataset.day === "1"; save(); renderMeals(); return; }
  if (e.target.id === "go-diet") { showView("view-coach"); setCoachMode("diet"); return; }
  const roll = e.target.closest("[data-roll]");
  if (roll) { rollMeal(roll.dataset.roll); renderMeals(); return; }
  const m = e.target.closest("[data-meal]"); if (m) { openRecipe(m.dataset.meal); return; }
  const w = e.target.closest("[data-w]");
  if (w) { const dk = w.dataset.wdk || dayKey(), n = +w.dataset.w, old = store.meals.water[dk] || 0, nw = old === n ? n - 1 : n; store.meals.water[dk] = nw; save(); if (nw > old) Sante.water((nw - old) * 250); renderMeals(); return; }
  const dy = e.target.closest("[data-days]"); if (dy) { store.meals.days = +dy.dataset.days; save(); renderMeals(); return; }
  if (e.target.id === "shop-clear") { store.meals.check = {}; save(); renderMeals(); }
});
$("#meals").addEventListener("change", (e) => {
  const c = e.target.closest("[data-ck]"); if (!c) return;
  if (c.checked) store.meals.check[c.dataset.ck] = true; else delete store.meals.check[c.dataset.ck];
  save(); c.closest(".sh").classList.toggle("done", c.checked);
});
$("#d-done").onclick = () => closeSheets();
$("#r-roll").onclick = () => { if (!openMeal) return; rollMeal(openMeal); renderMeals(); openRecipe(openMeal); };
