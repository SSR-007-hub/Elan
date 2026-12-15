/* Élan — programme diététique : objectif, calories et macros, jours d'entraînement / de repos, ajustement chaque semaine */

/* f = calories par rapport à l'entretien ; p et fat = grammes par kg ; rate = évolution visée du poids (% par semaine) */
const NUTRI = {
  masse: { n: "Prise de masse", emo: "💪", f: 1.12, p: 2.0, fat: 1.0, rate: [0.15, 0.5], weeks: 12, maxW: 24,
    desc: "Gagner du muscle avec un léger surplus de calories, sans prendre trop de gras.",
    rules: ["Mange 4 fois par jour, collation comprise.", "Des protéines à chaque repas : viande, poisson, œufs, laitages ou légumineuses.", "Le surplus ne sert à construire du muscle que si tu t'entraînes dur : augmente tes charges ou tes répétitions chaque semaine.", "Vise +0,25 à 0,5 % de ton poids par semaine. Plus vite, c'est surtout du gras."] },
  seche: { n: "Sèche", emo: "✂️", f: 0.8, p: 2.2, fat: 0.8, rate: [-1, -0.4], weeks: 8, maxW: 12,
    desc: "Perdre du gras en gardant tes muscles : déficit marqué et beaucoup de protéines.",
    rules: ["Garde des protéines élevées pour ne pas perdre de muscle.", "Remplis la moitié de ton assiette de légumes : ils calment la faim pour peu de calories.", "Plus de féculents les jours d'entraînement, moins les jours de repos.", "Continue la musculation : c'est elle qui protège tes muscles.", "Une sèche dure 12 semaines au maximum, ensuite on repasse en maintien."] },
  perte: { n: "Perte de poids", emo: "🔥", f: 0.85, p: 1.8, fat: 0.9, rate: [-0.8, -0.25], weeks: 12, maxW: 24,
    desc: "Perdre du poids progressivement, sans frustration ni effet yoyo.",
    rules: ["Ne saute pas de repas : tu craquerais plus tard.", "Des légumes à volonté au déjeuner et au dîner.", "Bois de l'eau plutôt que des boissons sucrées.", "Vise 0,25 à 0,8 % de ton poids en moins par semaine."] },
  maintien: { n: "Maintien & recomposition", emo: "⚖️", f: 1, p: 1.8, fat: 1.0, rate: [-0.25, 0.25], weeks: 8, maxW: 52,
    desc: "Garder ton poids en remplaçant peu à peu le gras par du muscle.",
    rules: ["Mange à ta faim, à heures régulières.", "Des protéines à chaque repas pour construire du muscle.", "Ton poids doit rester stable : c'est ta silhouette et tes performances qui changent."] },
  endurance: { n: "Énergie & endurance", emo: "🫁", f: 1.05, p: 1.5, fat: 1.0, rate: [-0.25, 0.25], weeks: 8, maxW: 52,
    desc: "Assez de glucides pour tenir tes séances et bien récupérer.",
    rules: ["Des féculents à chaque repas, surtout avant et après tes séances.", "Une collation 1 à 2 h avant l'effort : banane, galettes de riz…", "Bois régulièrement pendant la journée, et davantage les jours de séance."] },
};
const DEFICIT = ["seche", "perte"];

const nutriSt = () => {
  if (!store.nutri) {
    const old = store.diet && store.diet.goal; // ancien réglage « objectif »
    store.nutri = { goal: old === "muscle" ? "masse" : old === "perte" ? "perte" : old ? "maintien" : null, weeks: 8, start: null, startKg: null, adj: 0, lastAdj: null, meals: 4, days: {}, chat: [], stage: null, a: {} };
  }
  return store.nutri;
};
function nutriGoal() {
  const n = nutriSt();
  if (n.goal) return n.goal;
  const g = store.program && store.program.goal;
  return g === "perte" ? "perte" : g === "muscle" ? "masse" : g === "endurance" ? "endurance" : "maintien";
}
/* semaine du programme diététique (1, 2, …) */
function nutriWeek(dk = dayKey()) {
  const n = nutriSt(); if (!n.start) return 0;
  return Math.floor((new Date(dk + "T12:00") - new Date(n.start + "T12:00")) / (7 * 864e5)) + 1;
}
/* jour d'entraînement ? (séance faite, choix manuel, sinon jours répartis dans la semaine) */
function isTrainDay(dk) {
  const n = nutriSt();
  if (n.days[dk] !== undefined) return n.days[dk];
  if (store.history.some((h) => dayKey(new Date(h.date)) === dk)) return true;
  const g = clamp(weekGoal(), 0, 7), dow = (new Date(dk + "T12:00").getDay() + 6) % 7;
  return [0, 2, 4, 1, 5, 3, 6].slice(0, g).includes(dow);
}

/* ---------- besoins du jour ---------- */
function needs(dk = dayKey()) {
  const n = nutriSt(), p = store.profile, last = (p.body || []).slice(-1)[0];
  const kg = last ? last.kg : 70, cm = p.height || 170, age = p.age || 30, sex = p.sex;
  const miss = [!last && "poids", !p.height && "taille", !p.age && "âge", !sex && "sexe"].filter(Boolean);
  const bmr = 10 * kg + 6.25 * cm - 5 * age + (sex === "h" ? 5 : sex === "f" ? -161 : -78);
  const act = clamp(1.3 + 0.05 * weekGoal(), 1.3, 1.65);
  const bmi = p.height ? kg / (cm / 100) ** 2 : 22;
  let goal = nutriGoal(), blocked = "";
  if (DEFICIT.includes(goal) && age < 18) { goal = "maintien"; blocked = "minor"; }
  else if (DEFICIT.includes(goal) && bmi < 18.5) { goal = "maintien"; blocked = "thin"; }
  const G = NUTRI[goal], wk = nutriWeek(dk);
  let f = G.f;
  if (wk === 1 && goal !== "maintien" && goal !== "endurance") f = 1 + (G.f - 1) / 2; // on y va en douceur la 1re semaine
  const train = isTrainDay(dk);
  const tdee = bmr * act;
  let kcal = tdee * f + (n.start ? n.adj : 0);
  // les jours de séance, on ajoute ce que la séance brûle (la vraie si elle est faite) ; les jours de repos, on retire la moyenne
  const sessK = typeof planSessionKcal === "function" ? planSessionKcal() : 150;
  const burned = store.history.filter((h) => dayKey(new Date(h.date)) === dk).reduce((a, h) => a + (h.kcal || 0), 0);
  // courir longtemps demande plus d'eau
  const runH = store.history.filter((h) => h.run && dayKey(new Date(h.date)) === dk).reduce((a, h) => a + h.run.secs / 3600, 0);
  const eff = DEFICIT.includes(goal) ? 0.7 : 0.9, perWeek = clamp(weekGoal(), 0, 7);
  kcal += (burned || (train ? sessK : 0)) * eff - (sessK * eff * perWeek) / 7;
  if (DEFICIT.includes(goal)) kcal = Math.max(kcal, sex === "h" ? 1600 : 1300, bmr * 1.05);
  kcal = Math.round(kcal / 50) * 50;
  const prot = Math.round(kg * G.p);
  const fat = Math.round(Math.max(kg * G.fat, (kcal * 0.2) / 9));
  const carb = Math.max(50, Math.round((kcal - prot * 4 - fat * 9) / 4));
  const water = Math.round((kg * 0.033 + Math.max(train ? 0.5 : 0, runH * 0.6)) * 4) / 4;
  return { kcal, prot, fat, carb, water, miss, goal, G, blocked, minor: blocked === "minor", kg, train, burned, sessK, week: wk, tdee: Math.round(tdee / 50) * 50 };
}

/* ---------- ajustement chaque semaine, selon l'évolution du poids ---------- */
function weightTrend() {
  const b = (store.profile.body || []).slice().sort((x, y) => x.d.localeCompare(y.d));
  if (b.length < 2) return null;
  const last = b[b.length - 1], t1 = new Date(last.d + "T12:00");
  const prev = b.filter((x) => (t1 - new Date(x.d + "T12:00")) / 864e5 >= 5).pop();
  if (!prev) return null;
  const days = (t1 - new Date(prev.d + "T12:00")) / 864e5;
  return { rate: ((last.kg - prev.kg) / prev.kg) * 100 * (7 / days), last, prev, days };
}
function nutriCheck() {
  const n = nutriSt(); if (!n.start) return null;
  const tr = weightTrend(); if (!tr || tr.last.d <= (n.lastAdj || n.start)) return null;
  const N = needs(), [lo, hi] = N.G.rate, r = tr.rate, pct = (x) => (x > 0 ? "+" : "") + String(Math.round(x * 100) / 100).replace(".", ",");
  let d = 0, msg;
  if (r < lo) { d = 100; msg = `Tu évolues de ${pct(r)} % par semaine, plus vite que prévu (${pct(lo)} à ${pct(hi)} %). J'ajoute 100 kcal par jour.`; }
  else if (r > hi) { d = -100; msg = `Tu évolues de ${pct(r)} % par semaine, au-dessus de l'objectif (${pct(lo)} à ${pct(hi)} %). J'enlève 100 kcal par jour.`; }
  else msg = `Tu évolues de ${pct(r)} % par semaine : pile dans l'objectif (${pct(lo)} à ${pct(hi)} %). On ne change rien 👌`;
  n.adj = clamp(n.adj + d, -400, 400); n.lastAdj = tr.last.d;
  save();
  return msg;
}

/* ================= COACH DIÉTÉTIQUE ================= */
let coachMode = "sport";
const NQ = [
  { key: "goal", text: "Quel est ton objectif ?", opts: () => Object.entries(NUTRI).filter(([k]) => !(DEFICIT.includes(k) && (store.profile.age || 30) < 18)).map(([k, g]) => ({ label: `${g.emo} ${g.n}`, value: k })) },
  { key: "weeks", text: "Sur combien de semaines ?", opts: (a) => [4, 8, 12, 16, 24].filter((w) => w <= NUTRI[a.goal].maxW).map((w) => ({ label: `${w} semaines`, value: w })) },
  { key: "sex", skip: () => !!store.profile.sex, text: "Pour calculer tes besoins : tu es…", opts: () => [{ label: "👩 Une femme", value: "f" }, { label: "👨 Un homme", value: "h" }] },
  { key: "body", skip: () => store.profile.age && store.profile.height && (store.profile.body || []).length, text: "Écris-moi ton âge, ta taille et ton poids. Par exemple : « 25 ans, 178 cm, 72 kg ».", opts: () => [] },
  { key: "type", text: "Comment manges-tu ?", opts: () => Object.entries(DIETS).map(([k, d]) => ({ label: `${d.emo} ${d.n}`, value: k })) },
  { key: "excl", multi: true, text: "Des aliments à éviter ? Touche-les, puis « C'est tout ».", opts: () => Object.entries(EXCLUDES).map(([k, n]) => ({ label: n, value: k })) },
  { key: "meals", text: "Combien de repas par jour ?", opts: () => [{ label: "3 repas", value: 3 }, { label: "3 repas + 1 collation", value: 4 }] },
];
function dPush(who, text) { const n = nutriSt(); n.chat.push({ who, text }); n.chat = n.chat.slice(-80); save(); dAppend(who, text); }
function dAppend(who, text) {
  const el = document.createElement("div"); el.className = "msg " + (who === "me" ? "me" : "bot"); el.textContent = text;
  $("#dchat").appendChild(el); el.scrollIntoView({ block: "end", behavior: "smooth" });
}
function dSay(lines, then) {
  let i = 0;
  const next = () => { if (i < lines.length) { dPush("bot", lines[i++]); setTimeout(next, 350); } else if (then) then(); };
  next();
}
function dQuick(opts, multi) {
  const n = nutriSt(), sel = n.a.excl || [];
  $("#dquick").innerHTML = opts.map((o, i) => `<button class="chip ${multi && sel.includes(o.value) ? "on" : ""}" data-i="${i}">${esc(o.label)}</button>`).join("") + (multi ? `<button class="chip done" data-done>✅ C'est tout</button>` : "");
  $("#dquick").onclick = (e) => {
    if (e.target.closest("[data-done]")) { dPush("me", sel.length ? sel.map((x) => EXCLUDES[x]).join(", ") : "Rien à éviter"); n.stage++; save(); return dAsk(); }
    const b = e.target.closest("[data-i]"); if (!b) return;
    const o = opts[+b.dataset.i];
    if (multi) { n.a.excl = sel.includes(o.value) ? sel.filter((x) => x !== o.value) : [...sel, o.value]; save(); return dQuick(opts, multi); }
    o.act ? o.act() : dAnswer(o);
  };
}
function dAsk() {
  const n = nutriSt();
  while (n.stage < NQ.length && NQ[n.stage].skip && NQ[n.stage].skip()) n.stage++;
  if (n.stage >= NQ.length) return dFinish();
  const q = NQ[n.stage];
  dSay([q.text], () => dQuick(q.opts(n.a), q.multi));
}
function dAnswer(o) {
  const n = nutriSt(), q = NQ[n.stage];
  dPush("me", o.label);
  n.a[q.key] = o.value;
  if (q.key === "sex") store.profile.sex = o.value;
  n.stage++; save(); dAsk();
}
function dStart(goal) {
  const n = nutriSt();
  n.chat = []; n.a = goal ? { goal } : {}; n.stage = goal ? 1 : 0; save();
  $("#dchat").innerHTML = "";
  dSay(["Bienvenue dans ta partie diététique 🥗", "Je te prépare un vrai programme alimentaire : tes calories et tes protéines jour par jour, plus de glucides les jours de séance, et un ajustement chaque semaine selon ton poids."], dAsk);
}
function dFinish() {
  const n = nutriSt(), a = n.a;
  n.goal = a.goal; n.weeks = a.weeks; n.meals = a.meals || 4; n.start = dayKey(); n.adj = 0; n.lastAdj = null; n.stage = "done";
  dietSt(); store.diet.type = a.type || "omni"; store.diet.excl = a.excl || []; store.diet.goal = null;
  const b = store.profile.body || []; n.startKg = b.length ? b[b.length - 1].kg : null;
  save();
  const G = NUTRI[n.goal], tN = needsFor(true), rN = needsFor(false);
  const lines = [
    `Voilà ton programme ${G.emo} ${G.n} sur ${n.weeks} semaines !`,
    `🏋️ Jours de séance : ${tN.kcal} kcal\n😴 Jours de repos : ${rN.kcal} kcal\n🥩 Protéines : ${tN.prot} g par jour\n(ton entretien est d'environ ${tN.tdee} kcal)`,
    G.desc,
    ...(n.goal === "maintien" || n.goal === "endurance" ? [] : ["La 1re semaine, je fais seulement la moitié de l'écart avec ton entretien, pour que ton corps s'habitue en douceur."]),
    "Les règles d'or :\n• " + G.rules.join("\n• "),
    "⚖️ Pèse-toi une fois par semaine, le matin à jeun, et donne-moi ton poids (par ex. « 71,5 kg »). J'ajuste tes calories selon ton évolution.",
    "Ton menu jour par jour et ta liste de courses sont dans l'onglet « Repas » 🍽️",
  ];
  if (tN.blocked === "minor") lines.splice(1, 0, "Avant 18 ans, je ne fais pas de déficit calorique : on reste en maintien, ton corps a besoin d'énergie pour grandir.");
  if (tN.blocked === "thin") lines.splice(1, 0, "Ton IMC est déjà bas : je ne te mets pas en déficit, on reste en maintien. Parles-en à un médecin si tu veux maigrir.");
  const link = linkFromDiet();
  lines.push(link ? "🏋️ " + link + " Tes séances et tes calories sont maintenant reliées." : store.program ? "🏋️ Ton programme sportif est relié : les jours de séance, tes calories augmentent selon ce que tu brûles." : "🏋️ Crée aussi ton programme sportif dans l'onglet 🏋️ Sport : tes séances et tes calories seront reliées.");
  dSay(lines, dActions);
  if (typeof renderPlanCard === "function") renderPlanCard();
}
function needsFor(train) { const n = nutriSt(), dk = dayKey(); const sv = n.days[dk]; n.days[dk] = train; const r = needs(dk); if (sv === undefined) delete n.days[dk]; else n.days[dk] = sv; return r; }
function dActions() {
  dQuick([
    { label: "⚖️ Noter mon poids", act: () => { dPush("me", "Je veux noter mon poids"); dSay(["Écris ton poids, par exemple « 71,5 kg »."]); $("#dinput").focus(); } },
    { label: "😋 J'ai souvent faim", act: () => dText("j'ai faim") },
    { label: "📉 Je stagne", act: () => dText("je stagne") },
    { label: "😴 Je manque d'énergie", act: () => dText("je suis fatigué") },
    { label: "🍽️ Voir mon menu", act: () => showView("view-meals") },
    { label: "🔄 Changer d'objectif", act: () => dStart() },
  ]);
}
function dText(v, again) {
  const n = nutriSt(), t = v.toLowerCase();
  if (!again) dPush("me", v);
  if (n.stage !== "done") {
    const q = NQ[n.stage];
    if (q && q.key === "body") {
      const age = t.match(/(\d{2})\s*ans/), cm = t.match(/(1\d{2}|2[0-2]\d)\s*(cm)?/), kg = t.match(/(\d{2,3}(?:[.,]\d)?)\s*kg/);
      if (age) store.profile.age = +age[1];
      if (cm && (!kg || cm[1] !== kg[1])) store.profile.height = +cm[1];
      if (kg) addWeight(parseFloat(kg[1].replace(",", ".")));
      save();
      if (!store.profile.age || !store.profile.height || !(store.profile.body || []).length) return dSay([`Il me manque ${[!store.profile.age && "ton âge", !store.profile.height && "ta taille", !(store.profile.body || []).length && "ton poids"].filter(Boolean).join(", ")}. Par exemple : « 25 ans, 178 cm, 72 kg ».`]);
      n.stage++; save(); return dAsk();
    }
    const o = q && q.opts(n.a).find((x) => t.includes(String(x.value)) || x.label.toLowerCase().includes(t));
    return o ? (n.a[q.key] = o.value, n.stage++, save(), dAsk()) : dSay(["Choisis une réponse avec les boutons 🙂"], () => dQuick(q.opts(n.a), q.multi));
  }
  const kg = t.match(/(\d{2,3}(?:[.,]\d)?)\s*(kg|kilo)/) || (/^\s*\d{2,3}([.,]\d)?\s*$/.test(t) && [0, t.trim()]);
  if (kg) {
    const v2 = parseFloat(String(kg[1]).replace(",", "."));
    if (v2 < 30 || v2 > 250) return dSay(["Ce poids me paraît bizarre, tu peux vérifier ?"], dActions);
    addWeight(v2);
    const m = nutriCheck();
    const N = needs();
    return dSay([`C'est noté : ${String(v2).replace(".", ",")} kg ✅`, m || "Pèse-toi à nouveau dans une semaine : il me faut au moins 5 jours d'écart pour mesurer ton évolution.", `Aujourd'hui : ${N.kcal} kcal et ${N.prot} g de protéines.`], dActions);
  }
  const G = NUTRI[nutriGoal()], def = DEFICIT.includes(nutriGoal());
  if (/faim|craqu|grignot/.test(t)) return dSay([
    "Quelques astuces contre la faim :\n• Commence chaque repas par des légumes ou une soupe\n• Des protéines à chaque repas : elles calent le plus\n• Bois un grand verre d'eau avant de manger\n• Mange lentement, sans écran",
    def ? "Si la faim reste forte plusieurs jours, dis-moi « je suis fatigué » et je remonte un peu tes calories." : "Tu peux aussi ajouter la collation si tu ne la prends pas.",
  ], dActions);
  if (/stagn|bloqu|plateau|bouge pas/.test(t)) {
    const tr = weightTrend();
    if (!tr) return dSay(["Pour savoir si tu stagnes, il me faut 2 pesées à au moins 5 jours d'écart. Donne-moi ton poids chaque semaine 🙂"], dActions);
    const n2 = nutriSt(), d = nutriGoal() === "masse" ? 100 : def ? -100 : 0;
    if (!d) return dSay(["En maintien, c'est normal que le poids ne bouge pas : regarde plutôt tes performances et ton tour de taille 💪"], dActions);
    n2.adj = clamp(n2.adj + d, -400, 400); save();
    return dSay([`D'accord, je ${d > 0 ? "rajoute" : "retire"} 100 kcal par jour. Nouveau total aujourd'hui : ${needs().kcal} kcal.`, "Les variations d'eau masquent parfois les progrès : on refait le point dans une semaine."], dActions);
  }
  if (/(je suis|j'ai|je me sens|je manque|manque d|pas d'|plus d'|trop|toujours|souvent).{0,15}(fatigu|énergie|energie|crevé|creve)/.test(t)) {
    const n2 = nutriSt();
    if (def && n2.adj < 200) { n2.adj += 100; save(); }
    return dSay([def ? `Je remonte tes calories de 100 kcal par jour (${needs().kcal} kcal aujourd'hui). Le manque d'énergie est un signal à écouter.` : "Vérifie que tu manges assez de féculents autour de tes séances, et que tu dors au moins 7 h.", "Bois suffisamment, et si la fatigue dure, parles-en à un médecin."], dActions);
  }
  // une question générale ne change rien ; « je veux… », « je suis… » changent ton programme
  const tn = norm(t).replace(/[’']/g, " ");
  const know = Savoir.answer(v);
  const goalKey = Object.keys(NUTRI).find((k) => t.includes(k) || t.includes(NUTRI[k].n.toLowerCase().split(" ")[0])) || (/s[eè]che/.test(t) ? "seche" : /masse|muscl/.test(t) ? "masse" : null);
  if (goalKey && (!know || /(je veux|je voudrais|j aimerais|passer|passe en|commencer|change|objectif|je fais|je pars)/.test(tn))) return dStart(goalKey);
  const ty = Object.entries(DIETS).find(([, d]) => t.includes(d.n.toLowerCase()) || (d.n === "Végétarien" && /v[ée]g[ée]tarien/.test(t)) || (d.n === "Végétalien" && /vegan|v[ée]g[ée]talien/.test(t)));
  if (ty && (!know || /(je suis|je mange|je deviens|je passe|desormais|maintenant)/.test(tn))) { store.diet.type = ty[0]; save(); return dSay([`C'est noté : ${ty[1].emo} ${ty[1].n}. Ton menu est mis à jour.`], dActions); }
  const ex = Object.entries(EXCLUDES).find(([k, n2]) => t.includes(n2.toLowerCase().replace("sans ", "")) || t.includes(k) || (k === "lait" && /lactose|laitier/.test(t)) || (k === "fruitsacoque" && /\bnoix|amande|noisette|cacahu/.test(t)));
  if (ex && /sans|pas de|allerg|intol|[ée]vit|digère pas|digere pas|supporte pas/.test(t)) { if (!store.diet.excl.includes(ex[0])) store.diet.excl.push(ex[0]); save(); return dSay([`C'est noté : ${ex[1].toLowerCase()}. Ton menu est mis à jour.`], dActions); }
  if (know) return dSay(know.lines, dActions);
  dSay([`Je peux t'aider pour ton programme ${G.emo} ${G.n} : donne-moi ton poids (« 71,5 kg »), dis-moi si tu as faim, si tu stagnes, si tu manques d'énergie, ou si tu veux changer d'objectif (« je veux faire une sèche »).`], dActions);
}
function addWeight(kg) {
  const p = store.profile; p.body = p.body || [];
  const d = dayKey(); p.body = p.body.filter((x) => x.d !== d); p.body.push({ d, kg: Math.round(kg * 10) / 10 });
  save(); if (typeof Sante !== "undefined") Sante.weight(Math.round(kg * 10) / 10);
}

/* ---------- carte du programme ---------- */
function nutriCardHTML() {
  const n = nutriSt();
  if (!n.start) return "";
  const N = needs(), G = NUTRI[n.goal], wk = Math.min(nutriWeek(), n.weeks), pct = Math.round((Math.min(nutriWeek() - 1, n.weeks) / n.weeks) * 100);
  const b = store.profile.body || [], now = b.length ? b[b.length - 1].kg : null, diff = now && n.startKg ? now - n.startKg : null;
  const tr = weightTrend(), fmt = (x) => String(Math.round(x * 10) / 10).replace(".", ",");
  const ended = nutriWeek() > n.weeks;
  return `<div class="prog">
    <div class="pg-sum"><b>${ended ? "Programme terminé 🎉" : `Semaine ${wk} sur ${n.weeks}`}</b><div class="bar"><div style="width:${ended ? 100 : pct}%"></div></div></div>
    <div class="nut-k"><div><b>${nf(needsFor(true).kcal)}</b><span>kcal · séance</span></div><div><b>${nf(needsFor(false).kcal)}</b><span>kcal · repos</span></div><div><b>${N.prot} g</b><span>protéines</span></div></div>
    <p class="hint">${now ? `${fmt(now)} kg${diff !== null ? ` (${diff > 0 ? "+" : ""}${fmt(diff)} kg depuis le début)` : ""}` : "Donne-moi ton poids pour suivre ton évolution."}${tr ? ` · tendance ${tr.rate > 0 ? "+" : ""}${fmt(tr.rate)} % par semaine` : ""}</p>
    ${!ended && planProjection() ? `<p class="hint">${planProjection()}</p>` : ""}
    ${ended ? `<p class="sub">${n.goal === "seche" ? "Après une sèche, on repasse en maintien quelques semaines." : "Tu peux continuer ou choisir un nouvel objectif."}</p>` : ""}
  </div>`;
}
function renderDietCoach() {
  const n = nutriSt();
  $("#nutri-card").innerHTML = nutriCardHTML();
  $("#dchat").innerHTML = "";
  n.chat.forEach((m) => dAppend(m.who, m.text));
  if (!n.chat.length || (n.stage === null && !n.start)) return dStart();
  if (n.stage === "done") { const m = nutriCheck(); if (m) dSay([m], dActions); else dActions(); return; }
  if (typeof n.stage === "number") { const q = NQ[n.stage]; q ? dQuick(q.opts(n.a), q.multi) : dFinish(); }
}
function setCoachMode(m) {
  coachMode = m;
  $$("#coach-seg button").forEach((b) => b.classList.toggle("on", b.dataset.m === m));
  $("#coach-sport").hidden = m !== "sport"; $("#coach-diet").hidden = m !== "diet";
  if (m === "diet") renderDietCoach();
  if (typeof renderPlanCard === "function") renderPlanCard();
}
$("#coach-seg").onclick = (e) => { const b = e.target.closest("[data-m]"); if (b) setCoachMode(b.dataset.m); };
$("#dcomposer").onsubmit = (e) => { e.preventDefault(); const v = $("#dinput").value.trim(); if (!v) return; $("#dinput").value = ""; dText(v); };
