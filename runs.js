/* Élan — carnet de course : chaque run détaillé est une entrée de store.history (champ « run »).
   Il compte donc dans l'objectif de la semaine, les calories, les points, et il adapte les séances suivantes. */

const RUN_TYPES = {
  footing: { n: "Footing", emo: "🏃" },
  longue: { n: "Sortie longue", emo: "🛣️" },
  fractionne: { n: "Fractionné", emo: "⚡", hard: true },
  tempo: { n: "Tempo / seuil", emo: "🔥", hard: true },
  cotes: { n: "Côtes", emo: "⛰️", hard: true },
  trail: { n: "Trail", emo: "🌲" },
  course: { n: "Compétition", emo: "🏅", hard: true },
};
const RUN_GROUNDS = { route: "Route", chemin: "Chemin", piste: "Piste", tapis: "Tapis" };
const LEG_FOCUS = ["jambes", "cardio", "full"], UPPER_FOCUS = ["haut", "abdos", "dos"];

/* ---------- calculs et formats ---------- */
const allRuns = () => store.history.filter((h) => h.run);
const km1 = (x) => String(Math.round(x * 100) / 100).replace(".", ",");
const minSec = (s) => { s = Math.round(s); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
function durTxt(s) {
  s = Math.round(s);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60);
  return h ? `${h} h ${String(m).padStart(2, "0")}` : s % 60 ? `${m} min ${String(s % 60).padStart(2, "0")}` : `${m} min`;
}
const paceOf = (r) => r.secs / r.km; // secondes par km
const num = (v) => { const x = parseFloat(String(v == null ? "" : v).replace(",", ".")); return isFinite(x) && x > 0 ? x : 0; };
/* « 5:30 », « 5.30 », « 5'30 » ou « 530 » → 330 secondes */
function parseMs(v) {
  const p = String(v == null ? "" : v).split(/[^0-9]+/).filter(Boolean);
  if (!p.length) return 0;
  if (p.length >= 2) return +p[0] * 60 + +p[1];
  return p[0].length > 2 ? +p[0].slice(0, -2) * 60 + +p[0].slice(-2) : +p[0] * 60;
}
/* course : environ 1 kcal par kg et par km, plus le dénivelé */
function runKcal(r) {
  const b = store.profile.body || [], kg = b.length ? b[b.length - 1].kg : 70;
  return Math.round(kg * r.km + (kg * (r.elev || 0)) / 100);
}
const runIsHard = (h) => !!(RUN_TYPES[h.run.type] || {}).hard || h.feel === "dur" || h.run.km >= 12 || h.run.secs >= 4500;

/* run récent qui fatigue encore les jambes : 48 h après un run dur ou long, 20 h après 30 min ou plus */
function tiredRun() {
  const now = Date.now();
  return allRuns().filter((h) => {
    const age = (now - new Date(h.date)) / 36e5;
    return age >= 0 && (runIsHard(h) ? age < 48 : h.run.secs >= 1800 && age < 20);
  }).slice(-1)[0] || null;
}
function runWhen(h) {
  const k = dayKey(new Date(h.date)), y = new Date(); y.setDate(y.getDate() - 1);
  return k === dayKey() ? "aujourd'hui" : k === dayKey(y) ? "hier" : "avant-hier";
}
function runCoachMsg() {
  const t = tiredRun(); if (!t) return "";
  return `🏃 Tu as couru <b>${km1(t.run.km)} km</b> ${runWhen(t)} : ` + (today && UPPER_FOCUS.includes(today.focus) ? "je laisse tes jambes récupérer, ta séance vise le haut du corps ou le gainage."
    : today && today.spec.light ? "je garde ta séance, mais à un niveau plus doux pour tes jambes." : "vas-y doucement sur les jambes.");
}

/* ---------- effet sur le programme ---------- */
function applyRunToProgram(h) {
  const pr = store.program, out = [];
  if (!pr || pr.done >= pr.sessions.length) return out;
  const wk = pr.sessions[pr.done].week;
  const find = (zones) => pr.sessions.findIndex((s, i) => i >= pr.done && s.week === wk && zones.includes(s.focus));
  const move = (a, b) => { const [s] = pr.sessions.splice(a, 1); pr.sessions.splice(b, 0, s); };
  // un run assez long remplace la séance cardio de la semaine
  if (new Date(h.date) >= weekStart() && h.minutes >= pr.duration / 2) {
    const i = find(["cardio"]);
    if (i >= 0) {
      move(i, pr.done); pr.sessions[pr.done].run = h.run.id; pr.done++;
      out.push("✅ Ce run remplace ta séance cardio de la semaine : elle est validée.");
    }
  }
  // jambes fatiguées : le haut du corps passe devant
  if (tiredRun() === h && pr.done < pr.sessions.length && LEG_FOCUS.includes(pr.sessions[pr.done].focus)) {
    const i = find(UPPER_FOCUS);
    if (i > 0) { move(i, pr.done); out.push(`🔀 J'ai avancé ta séance « ${focusOf(pr.sessions[pr.done].focus).name} » pour laisser tes jambes récupérer.`); }
    else out.push(`🪶 Si tu t'entraînes dans les ${runIsHard(h) ? "48" : "20"} prochaines heures, ta séance sera plus douce pour tes jambes.`);
  }
  return out;
}
function undoRunInProgram(id) {
  const pr = store.program; if (!pr) return;
  const i = pr.sessions.findIndex((s) => s.run === id);
  if (i < 0 || i >= pr.done) return;
  const [s] = pr.sessions.splice(i, 1); delete s.run;
  pr.done--; pr.sessions.splice(pr.done, 0, s);
}

/* ---------- semaines ---------- */
const runsIn = (a, b) => allRuns().filter((h) => { const d = new Date(h.date); return d >= a && d < b; });
const sumRuns = (L) => L.reduce((a, h) => ({ n: a.n + 1, km: a.km + h.run.km, secs: a.secs + h.run.secs }), { n: 0, km: 0, secs: 0 });
/* nettement plus de kilomètres que la moyenne des 4 semaines d'avant ? */
function runOverload(a, b) {
  const w = sumRuns(runsIn(a, b)), from = new Date(a); from.setDate(from.getDate() - 28);
  const before = runsIn(from, a), weeks = new Set(before.map((h) => Math.floor((a - new Date(h.date)) / (7 * 864e5)))).size;
  const avg = weeks ? sumRuns(before).km / weeks : 0;
  return weeks >= 2 && w.km > avg * 1.3 && w.km - avg > 3 ? `C'est nettement plus que d'habitude (${f1(avg)} km par semaine) : augmente plus doucement pour éviter les blessures.` : "";
}
function runReview(a, b) {
  const w = sumRuns(runsIn(a, b)); if (!w.n) return "";
  return `🏃 ${w.n} run${w.n > 1 ? "s" : ""}, ${km1(w.km)} km en ${durTxt(w.secs)} (${minSec(w.secs / w.km)} /km). ${runOverload(a, b)}`.trim();
}

/* ================= ÉCRAN « RUNS » ================= */
function renderRuns() {
  const el = $("#runs"); if (!el) return;
  const R = allRuns().reverse();
  const add = `<button class="btn-primary big run-new" data-run-new>${ic("plus")} Ajouter un run</button>`;
  if (!R.length) {
    el.innerHTML = `${add}<section class="card-p run-empty"><span>🏃</span><b>Note ton premier run</b><p>Distance, durée, allure, ressenti, temps au km… Le coach en tient compte dans tes séances, tes calories et ton objectif de la semaine.</p></section>`;
    return;
  }
  const W = weeksBack(8).map(([a, b]) => ({ a, ...sumRuns(runsIn(a, b)) })), w = W[7], mx = Math.max(1, ...W.map((x) => x.km));
  const tot = sumRuns(R), byPace = (L) => L.sort((a, b) => paceOf(a.run) - paceOf(b.run))[0];
  const near = (lo, hi) => byPace(R.filter((h) => h.run.km >= lo && h.run.km <= hi));
  const time = (d) => (h) => durTxt(paceOf(h.run) * d);
  const recs = [["Plus longue sortie", R.slice().sort((a, b) => b.run.km - a.run.km)[0], (h) => km1(h.run.km) + " km"],
    ["Meilleure allure", near(1, 999), (h) => minSec(paceOf(h.run)) + " /km"],
    ["5 km", near(4.95, 5.5), time(5)], ["10 km", near(9.9, 10.9), time(10)], ["Semi-marathon", near(21, 22.5), time(21.0975)], ["Marathon", near(42, 44), time(42.195)]].filter((x) => x[1]);
  const inWeek = store.history.filter((h) => new Date(h.date) >= weekStart()).length;
  const todayK = R.filter((h) => dayKey(new Date(h.date)) === dayKey()).reduce((a, h) => a + (h.kcal || 0), 0);
  const fx = [`🎯 Tes runs comptent dans ton objectif : <b>${inWeek}/${weekGoal()}</b> cette semaine.`];
  if (todayK) fx.push(`🍽️ ${nf(todayK)} kcal brûlées en courant aujourd'hui : ton objectif du jour en tient compte, <b>${nf(needs().kcal)} kcal</b>.`);
  if (tiredRun()) { today = makeToday(); fx.push(runCoachMsg()); } // séance recalculée avec ce run
  if (formeEasy()) fx.push("🔋 Ta forme est basse aujourd'hui : préfère un footing tranquille ou du repos à une séance dure.");
  const over = runOverload(weekStart(), new Date(Date.now() + 1000));
  if (over) fx.push("⚠️ " + over);
  el.innerHTML = `${add}
  <section class="card-p"><h3>${ib("run", "var(--water)")} Cette semaine</h3>
    <div class="run-kpi"><div><b>${km1(w.km)}</b><span>km</span></div><div><b>${w.n}</b><span>run${w.n > 1 ? "s" : ""}</span></div><div><b>${durTxt(w.secs)}</b><span>de course</span></div><div><b>${w.n ? minSec(w.secs / w.km) : "—"}</b><span>min/km</span></div></div>
    <div class="bars run-bars">${W.map((x, i) => `<div class="bar-c"><span class="bv">${x.km ? f1(x.km) : ""}</span><div class="bar ${i === 7 ? "now" : ""}" style="height:${(x.km / mx) * 100}%"></div><span class="bl">${x.a.getDate()}/${x.a.getMonth() + 1}</span></div>`).join("")}</div>
    <p class="hint">Kilomètres par semaine · ${km1(tot.km)} km au total en ${tot.n} run${tot.n > 1 ? "s" : ""}</p></section>
  <section class="card-p run-fx"><h3>${ib("target", "var(--accent)")} Dans ton programme</h3>${fx.map((x) => `<p>${x}</p>`).join("")}</section>
  <section class="card-p"><h3>${ib("trophy", "var(--carb)")} Tes records</h3><div class="run-recs">${recs.map(([n, h, f]) => `<button data-run="${h.run.id}"><small>${n}</small><b>${f(h)}</b><small>${new Date(h.date).toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</small></button>`).join("")}</div></section>
  <h3 class="section-title">Tous mes runs</h3><div class="run-list">${R.map(runRow).join("")}</div>`;
}
function runRow(h) {
  const r = h.run, T = RUN_TYPES[r.type] || RUN_TYPES.footing;
  return `<button class="run-row" data-run="${r.id}"><span class="run-emo">${T.emo}</span><div><b>${km1(r.km)} km · ${T.n}</b><small>${new Date(h.date).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })} · ${durTxt(r.secs)}${r.place ? " · " + esc(r.place) : ""}</small></div><span class="run-pace"><b>${minSec(paceOf(r))}</b><small>/km</small></span></button>`;
}

/* ================= DÉTAIL D'UN RUN ================= */
function openRun(id) {
  const h = allRuns().find((x) => x.run.id === id); if (!h) return;
  rn = null;
  const r = h.run, T = RUN_TYPES[r.type] || RUN_TYPES.footing, d = new Date(h.date), F = FEELS[h.feel];
  const cell = (n, v) => (v ? `<div><small>${n}</small><b>${v}</b></div>` : "");
  const sp = (r.splits || []).map((s, i) => ({ s, i })).filter((x) => x.s), worst = Math.max(...sp.map((x) => x.s)), best = Math.min(...sp.map((x) => x.s));
  $("#run-title").textContent = `${T.emo} ${T.n}`;
  $("#run-body").innerHTML = `<p class="sub">${d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })} à ${d.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}${r.place ? " · " + esc(r.place) : ""}</p>
    <div class="run-big"><b>${km1(r.km)}<small> km</small></b><span>${durTxt(r.secs)} · ${minSec(paceOf(r))} /km</span></div>
    <div class="run-grid">${cell("Vitesse", f1((r.km / r.secs) * 3600) + " km/h")}${cell("Calories", nf(h.kcal || 0) + " kcal")}${cell("Ressenti", F && F.emoji + " " + F.label)}${cell("Terrain", RUN_GROUNDS[r.ground])}${cell("Dénivelé", r.elev && "+" + r.elev + " m")}${cell("Cœur moyen", r.hr && r.hr + " bpm")}${cell("Cœur max", r.hrMax && r.hrMax + " bpm")}${cell("Cadence", r.cad && r.cad + " pas/min")}</div>
    ${r.reps ? `<p class="label">Répétitions</p><p class="run-reps"><b>${r.reps.n} × ${r.reps.m} m</b>${r.reps.t ? ` en ${minSec(r.reps.t)} (${minSec(r.reps.t / (r.reps.m / 1000))} /km)` : ""}${r.reps.rest ? ` · récup ${minSec(r.reps.rest)}` : ""}</p>` : ""}
    ${sp.length ? `<p class="label">Temps au km</p><div class="run-splits">${sp.map((x) => `<div class="${x.s === best ? "best" : ""}"><span>${x.i + 1}</span><i><em style="width:${Math.round((x.s / worst) * 100)}%"></em></i><b>${minSec(x.s)}</b></div>`).join("")}</div>` : ""}
    ${r.note ? `<p class="label">Notes</p><p class="run-note">${esc(r.note)}</p>` : ""}
    <div class="two run-act"><button class="btn-ghost" data-run-edit="${r.id}">Modifier</button><button class="btn-ghost run-del" data-run-del="${r.id}">Supprimer</button></div>`;
  openSheet("sheet-run"); $("#sheet-run").scrollTop = 0;
}

/* ================= SAISIE ================= */
var rn = null; // run en cours de saisie (textes des champs)
const hasReps = () => rn.type === "fractionne" || rn.type === "cotes";
const rnSecs = () => num(rn.hh) * 3600 + num(rn.mm) * 60 + num(rn.ss);
function editRun(id) {
  const h = id && allRuns().find((x) => x.run.id === id), d = h ? new Date(h.date) : new Date();
  const r = h ? h.run : {}, q = r.reps || {}, s = r.secs || 0, t = (x) => (x ? String(x).replace(".", ",") : ""), p2 = (x) => String(x).padStart(2, "0");
  rn = { id: h ? id : null, d: dayKey(d), t: `${p2(d.getHours())}:${p2(d.getMinutes())}`,
    type: r.type || "footing", ground: r.ground || "route", feel: h ? h.feel : "bien", km: t(r.km),
    hh: t(Math.floor(s / 3600)), mm: t(Math.floor((s % 3600) / 60)), ss: t(s % 60),
    elev: t(r.elev), hr: t(r.hr), hrMax: t(r.hrMax), cad: t(r.cad), place: r.place || "", note: r.note || "",
    rN: t(q.n), rM: t(q.m), rT: q.t ? minSec(q.t) : "", rR: q.rest ? minSec(q.rest) : "",
    splits: (r.splits || []).map((x) => (x ? minSec(x) : "")), open: (r.splits || []).some(Boolean) };
  $("#run-title").textContent = h ? "Modifier mon run" : "Ajouter un run";
  renderRunForm(); openSheet("sheet-run"); $("#sheet-run").scrollTop = 0;
}
function renderRunForm() {
  const inp = (k, lab, ph, mode = "numeric") => `<label>${lab}<input data-rf="${k}" inputmode="${mode}" autocomplete="off" placeholder="${ph}" value="${esc(rn[k])}"></label>`;
  const chips = (k, L) => `<div class="chips wrap">${L.map(([v, n]) => `<button class="chip sm ${rn[k] === v ? "on" : ""}" data-rk="${k}" data-rv="${v}">${n}</button>`).join("")}</div>`;
  const s = $("#sheet-run"), y = s.scrollTop;
  $("#run-body").innerHTML = `<div class="run-form">
    <p class="label">Type de run</p>${chips("type", Object.entries(RUN_TYPES).map(([k, v]) => [k, v.emo + " " + v.n]))}
    <div class="rf2"><label>Jour<input type="date" data-rf="d" max="${dayKey()}" value="${rn.d}"></label><label>Heure de départ<input type="time" data-rf="t" value="${rn.t}"></label></div>
    ${inp("km", "Distance (km)", "5,2", "decimal")}
    <p class="label">Durée</p><div class="rf3">${inp("hh", "Heures", "0")}${inp("mm", "Minutes", "30")}${inp("ss", "Secondes", "00")}</div>
    <div class="run-live" id="run-live"></div>
    <p class="label">Ressenti</p>${chips("feel", Object.entries(FEELS).map(([k, v]) => [k, v.emoji + " " + v.label]))}
    <p class="label">Terrain</p>${chips("ground", Object.entries(RUN_GROUNDS))}
    ${hasReps() ? `<p class="label">Répétitions</p><div class="rf2">${inp("rN", "Nombre", "8")}${inp("rM", "Distance (m)", "400")}${inp("rT", "Temps de chacune", "1:45")}${inp("rR", "Récupération", "1:15")}</div>` : ""}
    <p class="label">Détails (facultatif)</p>
    <div class="rf2">${inp("elev", "Dénivelé + (m)", "80")}${inp("cad", "Cadence (pas/min)", "165")}${inp("hr", "Cœur moyen (bpm)", "150")}${inp("hrMax", "Cœur max (bpm)", "175")}</div>
    ${inp("place", "Lieu ou parcours", "Tour du lac", "text")}
    <button class="btn-ghost run-sp" data-run-sp>${ic("clock")} ${rn.open ? "Masquer les temps au km" : "Ajouter mes temps au km"}</button>
    <div id="run-splits"></div>
    <label>Notes<textarea data-rf="note" rows="3" placeholder="Météo, chaussures, sensations…">${esc(rn.note)}</textarea></label>
    <p class="hint run-err" id="run-err" role="alert" hidden></p>
    <button class="btn-primary big" data-run-save>${ic("check")} Enregistrer</button></div>`;
  runLive(); runSplits(); s.scrollTop = y;
}
function runLive() {
  const km = num(rn.km), s = rnSecs();
  $("#run-live").innerHTML = km && s ? `<div><b>${minSec(s / km)}</b><span>min/km</span></div><div><b>${f1((km / s) * 3600)}</b><span>km/h</span></div><div><b>${nf(runKcal({ km, elev: num(rn.elev) }))}</b><span>kcal</span></div>` : `<p>Ton allure se calcule toute seule.</p>`;
}
function runSplits() {
  const n = Math.min(60, Math.floor(num(rn.km) + 0.001));
  $("#run-splits").innerHTML = !rn.open ? "" : n ? `<div class="rf3">${Array.from({ length: n }, (_, i) => `<label>Km ${i + 1}<input data-rs="${i}" inputmode="numeric" autocomplete="off" placeholder="5:30" value="${esc(rn.splits[i] || "")}"></label>`).join("")}</div><p class="hint">Tape « 530 » pour 5 min 30.</p>` : `<p class="hint">Indique d'abord la distance.</p>`;
}
function runError(t, k) {
  const e = $("#run-err"); e.textContent = t; e.hidden = false;
  e.scrollIntoView({ block: "center" });
  toastMsg(t);
  const f = $(`#sheet-run [data-rf="${k}"]`); if (f) f.focus();
}
function saveRun() {
  const km = Math.round(num(rn.km) * 100) / 100, secs = Math.round(rnSecs());
  if (!km || km > 300) return runError("Indique la distance en km, par exemple 5,2.", "km");
  if (!secs) return runError("Indique la durée de ton run.", "mm");
  if (secs / km < 120 || secs / km > 1800) return runError(`Cela donne ${minSec(secs / km)} par km : vérifie la distance et la durée.`, "km");
  const date = new Date(`${rn.d}T${rn.t || "12:00"}`);
  if (isNaN(date)) return runError("Vérifie le jour et l'heure.", "d");
  if (date > new Date()) return runError("Ce run est dans le futur : vérifie le jour et l'heure.", "d");
  const old = rn.id && allRuns().find((h) => h.run.id === rn.id);
  const int = (k) => Math.round(num(rn[k])) || undefined, splits = rn.splits.slice(0, Math.floor(km + 0.001)).map(parseMs);
  const run = { id: rn.id || "r" + Date.now().toString(36), type: rn.type, ground: rn.ground, km, secs, elev: int("elev"), hr: int("hr"), hrMax: int("hrMax"), cad: int("cad"), place: rn.place.trim() || undefined, note: rn.note.trim() || undefined };
  if (splits.some(Boolean)) run.splits = splits;
  if (hasReps() && int("rN") && int("rM")) run.reps = { n: int("rN"), m: int("rM"), t: parseMs(rn.rT), rest: parseMs(rn.rR) };
  const h = { date: date.toISOString(), focus: "cardio", minutes: Math.max(1, Math.round(secs / 60)), feel: rn.feel, completed: true, kcal: runKcal(run), run };
  if (old) store.history.splice(store.history.indexOf(old), 1);
  store.history.push(h);
  store.history.sort((a, b) => new Date(a.date) - new Date(b.date));
  let msg = [];
  if (!old) {
    msg = applyRunToProgram(h);
    Sante.run(h);
    chatPush("bot", `🏃 Run noté : ${km1(km)} km en ${durTxt(secs)} (${minSec(secs / km)} /km).${msg.length ? "\n" + msg.join("\n") : ""}`);
    if (dayKey(date) === dayKey()) planAfterSession(h.kcal);
  }
  save(); rn = null; closeSheets(); refreshRunViews();
  toastMsg(msg[0] || (old ? "Run modifié" : `🏃 ${km1(km)} km enregistrés, bravo !`));
}
function refreshRunViews() {
  const v = $(".view.active"), y = window.scrollY;
  if (v) { showView(v.id); window.scrollTo(0, y); }
  xpCheck();
}

document.addEventListener("click", (e) => {
  const at = (s) => e.target.closest(s); let b;
  if (at("[data-run-new]")) return editRun();
  if ((b = at("[data-run]"))) return openRun(b.dataset.run);
  if ((b = at("[data-run-edit]"))) return editRun(b.dataset.runEdit);
  if ((b = at("[data-run-del]"))) {
    if (!confirm("Supprimer ce run ?")) return;
    undoRunInProgram(b.dataset.runDel);
    store.history = store.history.filter((h) => !h.run || h.run.id !== b.dataset.runDel);
    save(); closeSheets(); refreshRunViews();
    return toastMsg("Run supprimé");
  }
  if (!rn) return;
  if ((b = at("[data-rk]"))) { rn[b.dataset.rk] = b.dataset.rv; renderRunForm(); }
  else if (at("[data-run-sp]")) { rn.open = !rn.open; renderRunForm(); }
  else if (at("[data-run-save]")) saveRun();
});
document.addEventListener("input", (e) => {
  const { rf, rs } = e.target.dataset || {};
  if (!rn || (rf === undefined && rs === undefined)) return;
  if (rs !== undefined) { rn.splits[+rs] = e.target.value; return; }
  rn[rf] = e.target.value; $("#run-err").hidden = true;
  if (["km", "hh", "mm", "ss", "elev"].includes(rf)) runLive();
  if (rf === "km") runSplits();
});
document.addEventListener("change", (e) => { // « 530 » devient « 5:30 »
  const { rf, rs } = e.target.dataset || {};
  if (!rn || !(rs !== undefined || rf === "rT" || rf === "rR")) return;
  const s = parseMs(e.target.value); if (!s) return;
  e.target.value = minSec(s);
  if (rs !== undefined) rn.splits[+rs] = e.target.value; else rn[rf] = e.target.value;
});
