/* Élan — le plan complet : sport et alimentation reliés.
   Un seul objectif, les calories suivent les séances, et un bilan chaque semaine ajuste les deux. */

const SPORT2NUTRI = { perte: "perte", muscle: "masse", endurance: "endurance", tonifier: "seche", forme: "maintien" };
const NUTRI2SPORT = { perte: "perte", masse: "muscle", endurance: "endurance", seche: "tonifier", maintien: "forme" };
const planSt = () => (store.plan = store.plan || { review: null });
const nf = (x) => Math.round(x).toLocaleString("fr-FR");
const f1 = (x) => String(Math.round(x * 10) / 10).replace(".", ",");

/* calories d'une séance du programme (estimation avant de la faire) */
function planSessionKcal() {
  const min = store.program ? store.program.duration : store.duration || 20;
  return typeof Sante !== "undefined" ? Sante.kcalOf({ styles: store.styles }, min) : Math.round(min * 6);
}
/* objectif alimentaire sans danger (pas de déficit avant 18 ans ou avec un IMC bas) */
function safeNutri(g) {
  const p = store.profile, b = p.body || [], kg = b.length ? b[b.length - 1].kg : null;
  const bmi = kg && p.height ? kg / (p.height / 100) ** 2 : 22;
  return DEFICIT.includes(g) && ((p.age && p.age < 18) || bmi < 18.5) ? "maintien" : g;
}

/* le programme sportif vient d'être créé ou modifié : l'alimentation suit */
function linkFromSport() {
  const pr = store.program; if (!pr) return null;
  const n = nutriSt(), g = safeNutri(SPORT2NUTRI[pr.goal] || "maintien");
  if (n.start && n.goal === g) return null;
  const fresh = !n.start;
  n.goal = g; n.weeks = Math.min(pr.weeks, NUTRI[g].maxW);
  if (fresh) {
    n.start = dayKey(); n.adj = 0; n.lastAdj = null; n.meals = n.meals || 4; n.stage = "done";
    const b = store.profile.body || []; n.startKg = b.length ? b[b.length - 1].kg : null;
    dietSt();
  }
  save();
  const G = NUTRI[g], t = needsFor(true), r = needsFor(false);
  const msg = `${fresh ? "J'ai créé ton plan alimentaire, relié à ton programme sportif" : "J'ai adapté ton plan alimentaire à ton nouvel objectif"} : ${G.emo} ${G.n}.\n🏋️ Jours de séance : ${nf(t.kcal)} kcal\n😴 Jours de repos : ${nf(r.kcal)} kcal\n🥩 Protéines : ${t.prot} g par jour`;
  if (fresh) n.chat.push({ who: "bot", text: msg }, { who: "bot", text: "Les règles d'or :\n• " + G.rules.join("\n• ") }, { who: "bot", text: "⚖️ Donne-moi ton poids chaque semaine (par ex. « 71,5 kg ») : j'ajuste tes calories ET tes séances selon tes résultats." });
  else n.chat.push({ who: "bot", text: msg });
  save();
  return { g, fresh, msg, miss: t.miss };
}
/* le programme alimentaire vient d'être créé : le sport suit */
function linkFromDiet() {
  const pr = store.program; if (!pr) return null;
  const g = NUTRI2SPORT[nutriSt().goal];
  if (!g || pr.goal === g) return null;
  store.chat.answers.goal = g; rebuildProgram(true); save();
  const msg = `J'ai aligné ton programme sportif sur ton objectif : ${GOALS[g].emoji} ${GOALS[g].label}.`;
  store.chat.log.push({ who: "bot", text: msg }); save();
  return msg;
}

/* ---------- bilan de la semaine ---------- */
function planReview() {
  const pr = store.program, n = nutriSt();
  if (!pr && !n.start) return;
  const P = planSt(), ws = weekStart(), key = dayKey(ws);
  const startD = new Date(((pr && pr.created) || n.start) + "T12:00");
  if (startD >= ws) return; // pas encore une semaine complète
  if (P.review && P.review.wk === key) return;
  const prevWs = new Date(ws); prevWs.setDate(prevWs.getDate() - 7);
  const last = store.history.filter((h) => { const d = new Date(h.date); return d >= prevWs && d < ws; });
  const goal = weekGoal(), done = last.length;
  const hard = last.filter((h) => h.feel === "dur").length, easy = last.filter((h) => !h.run && h.feel === "facile").length;
  const g = nutriGoal(), def = DEFICIT.includes(g), G = NUTRI[g];
  const lines = [], acts = [];
  lines.push(done >= goal ? `✅ ${done}/${goal} séances la semaine dernière : objectif tenu, bravo !` : done ? `📅 ${done}/${goal} séances la semaine dernière. Tes résultats dépendent d'abord de ta régularité : vise les ${goal} cette semaine.` : `📅 Aucune séance la semaine dernière. On repart cette semaine : même une séance courte compte.`);
  const rv = typeof runReview === "function" ? runReview(prevWs, ws) : "";
  if (rv) lines.push(rv);
  const sv = typeof sleepReview === "function" ? sleepReview(prevWs, ws) : "";
  if (sv) lines.push(sv);
  const adj0 = n.adj, m = n.start ? nutriCheck() : null, cut = n.adj < adj0;
  const tr = weightTrend();
  if (n.start && def && hard >= 2 && cut) {
    n.adj = adj0; save(); // séances déjà dures : on ne baisse pas encore les calories, on mise sur l'activité
    lines.push("⚖️ Ton poids baisse moins vite que prévu, mais tes séances ont été dures : je ne baisse pas tes calories pour ne pas te fatiguer davantage. On mise plutôt sur l'activité (marche, une séance de plus).");
  } else if (m) lines.push("⚖️ " + m);
  else if (n.start && !(tr && tr.last.d >= dayKey(prevWs))) lines.push("⚖️ Pèse-toi ce matin et donne-moi ton poids : sans lui, je ne peux pas ajuster tes calories.");
  if (n.start && def && hard >= 2 && !cut) { n.adj = clamp(n.adj + 100, -400, 400); lines.push("😮‍💨 Tes séances ont été dures : je remonte tes calories de 100 kcal par jour pour que tu récupères mieux."); }
  // ce que tu as vraiment mangé (journal)
  if (typeof jTotals === "function") {
    const ds = []; for (let i = 0; i < 7; i++) { const d = new Date(prevWs); d.setDate(d.getDate() + i); const k = dayKey(d); if (jLogged(k)) ds.push({ k: jTotals(k), N: needs(k) }); }
    if (ds.length >= 3) {
      const avg = ds.reduce((a, x) => a + x.k.k, 0) / ds.length, tgt = ds.reduce((a, x) => a + x.N.kcal, 0) / ds.length;
      const pAvg = ds.reduce((a, x) => a + x.k.p, 0) / ds.length, pT = ds[0].N.prot, gap = avg - tgt;
      lines.push(`🍽️ Journal : ${ds.length} jours notés, en moyenne ${Math.round(avg)} kcal pour ${Math.round(tgt)} visées` + (Math.abs(gap) < 150 ? " : tu es pile dans ton plan 👌" : gap > 0 ? ` (+${Math.round(gap)}). C'est souvent les grignotages et les boissons : note-les aussi.` : ` (${Math.round(gap)}). Tu manges trop peu : ça freine la récupération et peut faire perdre du muscle.`));
      if (pAvg < pT * 0.8) lines.push(`🥚 Protéines : ${Math.round(pAvg)} g par jour au lieu de ${pT} g. Ajoute un skyr, des œufs ou une portion de viande ou de tofu.`);
    } else if (n.start) lines.push("🍽️ Note tes repas dans le journal (onglet Nutrition) : je verrai si tu respectes ton plan et pourrai t'aider plus précisément.");
  }
  if (done >= goal && easy > last.filter((h) => !h.run).length / 2) { bumpLevels(1); lines.push(`📈 Tout était facile : je monte ton niveau (« ${LEVELS[store.level - 1]} ») pour accélérer tes progrès.`); }
  if (tr && def && tr.rate > G.rate[1] && done >= goal && pr && pr.days < 5) { lines.push("🔥 Tu fais toutes tes séances : une de plus par semaine accélérerait tes résultats."); acts.push("addDay"); }
  if (tr && g === "masse" && tr.rate < G.rate[0]) lines.push("💪 Pour gagner du muscle plus vite : ajoute des répétitions ou du poids à chaque séance, et ne saute pas la collation.");
  if (done < goal && def) lines.push("💡 En déficit, ce sont les séances qui protègent tes muscles : ne les saute pas, même en version courte.");
  P.review = { wk: key, lines, acts, seen: false };
  save();
}

/* ---------- carte « Mon plan » ---------- */
function planProjection() {
  const n = nutriSt(), b = store.profile.body || [], kg = b.length ? b[b.length - 1].kg : null;
  if (!n.start || !kg) return "";
  const N = needs(), G = N.G, left = Math.max(1, n.weeks - Math.max(0, nutriWeek() - 1));
  const [lo, hi] = G.rate;
  if (N.goal === "maintien" || N.goal === "endurance") return `🎯 Poids stable, plus de muscle et d'énergie d'ici ${left} semaine${left > 1 ? "s" : ""}.`;
  const a = (kg * lo * left) / 100, c = (kg * hi * left) / 100, s = (x) => (x > 0 ? "+" : "−") + f1(Math.abs(x));
  const [x, y] = [a, c].sort((p, q) => Math.abs(p) - Math.abs(q));
  return `🎯 Objectif : ${s(x)} à ${s(y)} kg d'ici ${left} semaine${left > 1 ? "s" : ""} (${f1(Math.min(Math.abs(lo), Math.abs(hi)))} à ${f1(Math.max(Math.abs(lo), Math.abs(hi)))} % par semaine, le rythme le plus rapide qui reste sain).`;
}
function renderPlanCard() {
  const el = $("#plan-card"); if (!el) return;
  const pr = store.program, n = nutriSt();
  if (!pr && !n.start) { el.innerHTML = ""; return; }
  planReview();
  const P = planSt(), N = needs(), train = N.train;
  const spec = pr && pr.done < pr.sessions.length ? pr.sessions[pr.done] : null;
  const doneToday = store.history.filter((h) => dayKey(new Date(h.date)) === dayKey());
  const ws = weekStart(), thisW = store.history.filter((h) => new Date(h.date) >= ws).length;
  const today = doneToday.length ? `✅ Séance faite (${nf(doneToday.reduce((a, h) => a + (h.kcal || 0), 0))} kcal brûlées)`
    : train ? `🏋️ Jour de séance${spec ? ` : ${FOCUS_EMOJI[spec.focus]} ${focusOf(spec.focus).name}, ${pr.duration} min` : ""}` : "😴 Jour de repos";
  el.innerHTML = `<div class="plan">
    <div class="plan-h"><b>🎯 Mon plan</b><span>${pr ? `Semaine ${spec ? spec.week : pr.weeks}/${pr.weeks}` : `Semaine ${Math.min(nutriWeek(), n.weeks)}/${n.weeks}`}</span></div>
    <div class="plan-goals">${pr ? `<span>${GOALS[pr.goal].emoji} ${GOALS[pr.goal].label}</span>` : `<button class="chip sm" data-plan="sport">➕ Créer mon programme sportif</button>`}
      ${n.start ? `<span>${N.G.emo} ${N.G.n}</span>` : `<button class="chip sm" data-plan="diet">➕ Créer mon plan alimentaire</button>`}</div>
    <div class="plan-today"><div><small>Aujourd'hui</small><b>${today}</b></div>
      ${n.start ? `<div class="plan-k"><span><b>${nf(N.kcal)}</b> kcal</span><span><b>${N.prot} g</b> protéines</span><span><b>${f1(N.water)} L</b> d'eau</span></div>` : ""}</div>
    <p class="sub">📅 ${thisW}/${weekGoal()} séances cette semaine${N.miss.length && n.start ? ` · ⚠️ Il me manque ${N.miss.join(", ")} (Profil) pour des calories précises` : ""}</p>
    ${planProjection() ? `<p class="sub">${planProjection()}</p>` : ""}
    ${P.review && !P.review.seen ? `<div class="plan-rev"><b>📊 Bilan de la semaine</b>${P.review.lines.map((l) => `<p>${esc(l)}</p>`).join("")}
      <div class="chips">${P.review.acts.includes("addDay") ? `<button class="chip sm on" data-plan="addDay">➕ Ajouter 1 séance par semaine</button>` : ""}<button class="chip sm" data-plan="seen">👍 Compris</button></div></div>` : ""}
  </div>`;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-plan]"); if (!b) return;
  const a = b.dataset.plan, P = planSt();
  if (a === "sport") { setCoachMode("sport"); if (!store.program) startInterview(); }
  if (a === "diet") { setCoachMode("diet"); }
  if (a === "seen" && P.review) P.review.seen = true;
  if (a === "addDay" && store.program) {
    store.chat.answers.days = clamp(store.program.days + 1, 1, 6); rebuildProgram();
    if (store.profile.weekGoal) store.profile.weekGoal = store.program.days;
    P.review.seen = true;
    store.chat.log.push({ who: "bot", text: `C'est fait : ${store.program.days} séances par semaine. Tes calories des jours de séance suivent automatiquement 💪` });
  }
  save(); renderPlanCard(); if (typeof renderCoachCard === "function") renderCoachCard();
});

/* après une séance : ce que ça change dans l'assiette */
function planAfterSession(kcal) {
  const n = nutriSt(); if (!n.start) return "";
  const N = needs();
  const t = `🍽️ Tu as brûlé environ ${nf(kcal)} kcal. Aujourd'hui : ${nf(N.kcal)} kcal et ${N.prot} g de protéines. Prends un repas avec des protéines dans les 2 heures pour bien récupérer.`;
  n.chat.push({ who: "bot", text: t }); save();
  return t;
}

// app.js affiche l'Accueil avant que la nutrition soit chargée : on le redessine avec les calories du jour
if (document.querySelector("#view-home.active")) renderHome();
