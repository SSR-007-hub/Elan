/* Élan — logique de l'application */

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const byId = (id) => EXERCISES.find((e) => e.id === id);
const focusOf = (id) => FOCUSES.find((f) => f.id === id) || FOCUSES[0];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const LEVELS = ["Débutant", "Facile", "Intermédiaire", "Confirmé", "Athlète"];
const FOCUS_EMOJI = { full: "🔥", haut: "💪", jambes: "🦵", abdos: "🎯", dos: "🧘", cardio: "❤️" };
const GOALS = {
  perte: { label: "Perdre du poids", emoji: "🔥" },
  muscle: { label: "Prendre du muscle", emoji: "💪" },
  endurance: { label: "Être plus endurant", emoji: "🫁" },
  tonifier: { label: "Tonifier mon corps", emoji: "✨" },
  forme: { label: "Me remettre en forme", emoji: "🙂" },
};
const FEELS = {
  facile: { emoji: "😴", label: "Trop facile" },
  bien: { emoji: "💪", label: "Bien" },
  dur: { emoji: "🥵", label: "Compliquée" },
};

/* ================= Stockage ================= */
const KEY = "elan.v1";
const DEFAULTS = {
  coach: "f", // "f" = coach femme, "m" = coach homme
  talk: "full", // le coach parle : "full" beaucoup, "light" un peu, "off" pas du tout
  equipment: [], styles: ["pdc"], // matériel et style enregistrés (profil)
  weights: {}, // poids possédés par matériel : { halteres: [4, 8, 12] }
  gearMode: "focus", // "focus" séances autour du matériel, "mix" moitié-moitié, "off" sans matériel
  levels: null, // niveau par discipline : { pdc, calis, pilates, muscu, hiit }
  format: "tours", // "tours" = circuit répété plusieurs fois, "varie" = que des exercices différents
  variant: null, // autres séances proposées aujourd'hui
  level: 2, duration: 20, history: [], playlist: "", today: null,
  program: null, profile: { avoid: [], notes: [] },
  chat: { log: [], answers: {}, stage: null },
};
const TALKS = { full: { label: "Beaucoup", icon: "🗣️" }, light: { label: "Un peu", icon: "🔉" }, off: { label: "Pas du tout", icon: "🔇" } };
let store = load();
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && s.talk === undefined && s.voice === false) s.talk = "off"; // ancien réglage son coupé
    return Object.assign(structuredClone(DEFAULTS), s || {});
  } catch { return structuredClone(DEFAULTS); }
}
// la musique reste prioritaire : les sons de l'app se mélangent à Spotify au lieu de la couper (iOS 17+)
try { if (navigator.audioSession) navigator.audioSession.type = "ambient"; } catch {}
function save() { localStorage.setItem(KEY, JSON.stringify(store)); }

/* ----- Niveau par discipline ----- */
if (!store.levels) store.levels = {};
STYLES.forEach((s) => { if (!store.levels[s.id]) store.levels[s.id] = store.level; }); // ancien niveau unique
const levelOf = (ids = store.styles, levels = store.levels) => clamp(Math.round(ids.reduce((a, id) => a + (levels[id] || 2), 0) / (ids.length || 1)), 1, 5);
store.level = levelOf();
function setLevels(v, ids = STYLES.map((s) => s.id)) { ids.forEach((id) => { store.levels[id] = clamp(v, 1, 5); }); store.level = levelOf(); }
function bumpLevels(d, ids = store.styles) { ids.forEach((id) => { store.levels[id] = clamp((store.levels[id] || 2) + d, 1, 5); }); store.level = levelOf(); }

function dayKey(d = new Date()) {
  const z = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}

/* ================= Générateur de séance ================= */
function rng(seedStr) {
  let h = 1779033703 ^ seedStr.length;
  for (let i = 0; i < seedStr.length; i++) { h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}
function shuffle(arr, r) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

const isStretch = (e) => e.parts.includes("stretch") || e.id === "dog";
const equipName = (id) => { if (id === "banc" && !store.equipment.includes("banc") && store.equipment.includes("bancmuscu")) id = "bancmuscu"; const q = EQUIPMENT.find((x) => x.id === id); return q ? `${q.emoji} ${q.name}` : id; };
const eqOf = (id) => EQUIPMENT.find((x) => x.id === id);
const styleNames = (ids) => ids.map((id) => STYLES.find((x) => x.id === id)).filter(Boolean).map((x) => `${x.emoji} ${x.name}`).join(", ");
const fmtKg = (w) => String(w).replace(".", ",");
/* Le matériel possédé couvre-t-il cet exercice ? (un banc de muscu remplace une chaise) */
function hasGear(e, equip = store.equipment) {
  return e.equip.every((q) => equip.includes(q) || (q === "banc" && equip.includes("bancmuscu")));
}
/* Charge conseillée parmi les poids que tu possèdes, selon l'exercice, ton niveau et ton objectif */
function pickWeight(ex, L, goal) {
  const out = [], say = [];
  const item = ex.load && ex.equip.map(eqOf).find((q) => q && q.weights);
  const frac = (load) => {
    let f = { light: 0.15, medium: 0.45, heavy: 0.75 }[load] + (L - 3) * 0.12;
    if (goal === "muscle") f += 0.1;
    if (goal === "perte" || goal === "endurance") f -= 0.1;
    return clamp(f, 0, 1);
  };
  const choose = (id, f) => {
    const ws = (store.weights[id] || []).slice().sort((a, b) => a - b);
    return ws.length ? ws[Math.round(f * (ws.length - 1))] : null;
  };
  if (item) {
    const w = choose(item.id, frac(ex.load));
    if (w != null) {
      out.push(item.pair ? `2 × ${fmtKg(w)} kg` : `${fmtKg(w)} kg`);
      if (item.weights.includes(w)) say.push(sayWeight(item.id, w));
    } else out.push(`${item.name} : charge au choix`);
  }
  // le gilet lesté et les lests de chevilles durcissent les exercices au poids du corps
  if (ex.vest && store.equipment.includes("gilet") && (L >= 3 || goal === "muscle")) {
    const w = choose("gilet", frac("light"));
    out.push(`+ gilet${w != null ? " " + fmtKg(w) + " kg" : ""}`); say.push(SAY.vest);
  }
  if (ex.ankle && store.equipment.includes("chevilles") && L >= 2) {
    const w = choose("chevilles", frac("medium"));
    out.push(`+ lests chevilles${w != null ? " " + fmtKg(w) + " kg" : ""}`); say.push(SAY.ankle);
  }
  return out.length ? { txt: out.join(" "), say: say.join(" ") } : null;
}

/* Zones voisines : elles complètent quand la zone choisie n'a pas assez d'exercices */
const NEAR = { haut: ["dos", "abdos"], jambes: ["cardio"], abdos: ["dos"], dos: ["abdos", "haut"], cardio: ["jambes"], full: [] };
/* Échauffements et étirements sans rapport avec la zone travaillée */
const NOT_WARM = {
  jambes: "birddog dog plank crunch swan singleleg armcircles boxing bandpull kneepushup inchworm", haut: "donkey birddog legswing squat bridge calves buttkicks highknees crunch singleleg goodmorning swan",
  abdos: "donkey armcircles boxing bandpull kneepushup squat calves buttkicks", dos: "squat calves buttkicks highknees crunch kneepushup boxing singleleg legswing", cardio: "donkey dog birddog plank swan goodmorning bridge inchworm armcircles crunch singleleg bandpull kneepushup",
};
const NOT_COOL = { jambes: "shoulderstretch triceps cobra child rollback", haut: "quad hamstring butterfly calfstretch hipflexor rollquad", abdos: "triceps calfstretch quad rollquad shoulderstretch", dos: "quad calfstretch butterfly triceps rollquad", cardio: "triceps shoulderstretch cobra" };
/* Rythme selon le niveau : nombre d'exercices, effort, repos */
const PACE = [null, { n: 4, work: 30, rest: 30 }, { n: 5, work: 35, rest: 25 }, { n: 5, work: 40, rest: 20 }, { n: 6, work: 45, rest: 15 }, { n: 7, work: 50, rest: 10 }];
const FORMATS = { tours: { label: "🔁 Circuit répété", hint: "Les mêmes exercices reviennent sur plusieurs tours." }, varie: { label: "🎲 Que des exercices différents", hint: "Aucun exercice ne revient deux fois pendant la séance." } };

function buildSession({ focus, duration, goal, avoid = [], seed, equip = store.equipment, styles = store.styles, gear = store.gearMode, levels = store.levels, bonus = 0, format = store.format, stale = [], tired = [] }) {
  const st = styles && styles.length ? styles : ["pdc"];
  const lv = {};
  STYLES.forEach((s) => { lv[s.id] = clamp((levels[s.id] || 2) + bonus, 1, 5); });
  const L = levelOf(st, lv);
  const r = rng(seed || dayKey() + focus + duration + L);
  let { n: want, work, rest } = PACE[L];
  if (goal === "muscle") { work += 5; rest += 10; }
  if (goal === "perte" || goal === "endurance") rest = Math.max(10, rest - 5);
  if (st.includes("hiit")) { work += 5; rest = Math.max(10, rest - 5); }
  else if (st.every((s) => s === "pilates")) { work += 10; rest = Math.max(10, rest - 5); }
  else if (!st.includes("pdc") && st.some((s) => s === "calis" || s === "muscu")) rest += 5;

  const base = (e) => e.base || e.id;
  const zoneIn = (e, z) => e.parts.includes(z);
  const usable = (e) => !avoid.includes(e.id) && !avoid.includes(base(e)) && hasGear(e, equip) && (gear !== "off" || !e.equip.length);
  const styled = (e) => e.styles.some((s) => st.includes(s));
  // matériel : utilisé avec « poids du corps » et « muscu » ; un autre style garde seulement ce qui lui ressemble
  const gearOk = (e) => e.equip.length > 0 && (styled(e) || st.includes("pdc") || st.includes("muscu"));
  // niveau qui s'applique à cet exercice : celui de sa discipline
  const lvlOf = (e) => {
    const ids = e.styles.filter((s) => st.includes(s));
    if (e.equip.length && e.styles.includes("muscu") && !ids.length) return lv.muscu;
    return ids.length ? Math.max(...ids.map((s) => lv[s])) : L;
  };
  const isMain = (e) => {
    if (e.parts.includes("stretch") || ["dog", "inchworm", "legswing"].includes(e.id)) return false;
    if (e.id === "armcircles") return focus === "haut" && L <= 2;
    if (base(e) === "boxing") return focus !== "full" || st.includes("hiit");
    if (["jacks", "highknees", "buttkicks", "jumprope", "steptap", "ropejump"].includes(base(e))) return focus === "cardio" || focus === "full" || st.includes("hiit");
    return true;
  };
  // un débutant a peu d'exercices : on lui ouvre aussi quelques « faciles », pour varier d'une séance à l'autre
  const cands = EXERCISES.filter((e) => usable(e) && isMain(e) && e.diff <= Math.max(2, lvlOf(e)));
  // on reste dans la zone choisie ; les zones voisines seulement s'il manque vraiment d'exercices
  const zoneC = cands.filter((e) => focus === "full" || zoneIn(e, focus));
  if (new Set(zoneC.map((e) => e.base || e.id)).size >= 3) cands.splice(0, cands.length, ...zoneC);
  const hasGearEx = cands.some((e) => gearOk(e) && zoneIn(e, focus));
  const pen = new Map();
  cands.forEach((e) => {
    let p = r() * 5;
    // plus on monte de niveau, plus les exercices faciles disparaissent
    const gap = lvlOf(e) - e.diff;
    p += e.load ? Math.min(2, gap * 0.5) : gap < 0 ? 4 : [0, 1, 5, 11, 16][gap];
    p += zoneIn(e, focus) ? 0 : (NEAR[focus] || []).some((z) => zoneIn(e, z)) ? 16 : 22;
    if (gearOk(e)) p -= gear === "focus" ? 8 : 2;
    else if (!styled(e)) p += 13;
    if (stale.includes(e.id)) p += 8;
    if (tired.length) p += musclesOf(e).filter((m) => tired.includes(m)).length * 4; // muscles encore fatigués
    pen.set(e, p);
  });
  const choose = (count) => {
    const out = [];
    while (out.length < count) {
      let best = null, bp = Infinity;
      for (const e of cands) {
        if (out.includes(e)) continue;
        let p = pen.get(e);
        for (const o of out) {
          if (base(o) === base(e)) p += 20;
          if (e.equip.length && o.equip.join() === e.equip.join()) p += 1;
          if (focus === "full") p += ["haut", "jambes", "abdos", "dos"].filter((z) => zoneIn(e, z) && zoneIn(o, z)).length * 0.8;
        }
        if (gear === "mix" && hasGearEx) { const q = out.filter((o) => o.equip.length).length; if (e.equip.length ? q >= Math.ceil(count / 2) : out.length - q >= Math.ceil(count / 2)) p += 14; }
        if (p < bp) { bp = p; best = e; }
      }
      if (!best) break;
      out.push(best);
    }
    return out.length ? out : [byId("plank")];
  };

  const nWarm = 3, nCool = 3;
  const avail = duration * 60 - nWarm * 40 - nCool * 42;
  let picks, rounds;
  if (format === "varie") {
    // que des exercices différents : on reste dans la zone (et autour) en allongeant un peu l'effort si besoin
    const close = new Set(cands.filter((e) => zoneIn(e, focus) || (NEAR[focus] || []).some((z) => zoneIn(e, z))).map(base)).size;
    const fewest = Math.ceil(avail / (65 + rest)), ideal = Math.round(avail / (work + rest));
    picks = choose(clamp(close, Math.max(4, fewest), Math.max(4, ideal)));
    work = clamp(Math.round((avail / picks.length - rest) / 5) * 5, work, 75);
    rounds = 1;
  } else {
    want = clamp(Math.floor((avail / 2 - 20) / (work + rest)), 3, want); // au moins 2 tours
    picks = choose(want);
    rounds = Math.max(1, Math.round(avail / (picks.length * (work + rest) + 30)));
  }
  picks = shuffle(picks, r);
  const n = picks.length;
  const kg = {};
  picks.forEach((ex) => { const w = pickWeight(ex, lvlOf(ex), goal); if (w) kg[ex.id] = w; });

  // échauffement et étirements : choisis d'après les muscles que la séance fait travailler
  const need = {};
  picks.forEach((e) => musclesOf(e).forEach((m) => { need[m] = (need[m] || 0) + 1; }));
  (FOCUS_MUSCLES[focus] || []).forEach((m) => { need[m] = (need[m] || 0) + n * 0.8; });
  const gentle = st.every((s) => s === "pilates");
  const zoneM = FOCUS_MUSCLES[focus] || [];
  const match = (map, ok, count) => {
    const left = { ...need }, out = [];
    while (out.length < count) {
      let best = null, bs = -1;
      for (const id of Object.keys(map)) {
        const e = byId(id);
        if (out.some((o) => o.ex === e) || !usable(e) || (ok && !ok(e))) continue;
        const score = map[id].reduce((a, m, i) => a + (left[m] || 0) * (i ? 0.7 : 1), 0) * (0.85 + r() * 0.3) + 0.01;
        if (score > bs) { bs = score; best = e; }
      }
      if (!best) break;
      out.push({ ex: best, why: map[best.id].filter((m) => need[m]) });
      map[best.id].forEach((m, i) => { if (left[m]) left[m] *= m === "cardio" ? 0.75 : i ? 0.5 : 0.2; });
    }
    return out;
  };
  const soft = (e) => !["jacks", "highknees", "buttkicks", "jumprope", "steptap", "ropejump", "boxing"].includes(e.id);
  // le muscle principal de l'échauffement / étirement doit être travaillé dans la séance
  const REL = { haut: ["épaules", "bras", "pectoraux"], jambes: ["cuisses", "fessiers", "ischios", "mollets", "hanches"], abdos: ["abdos", "dos", "hanches"], dos: ["dos", "épaules", "ischios"], cardio: ["cardio", "cuisses", "mollets", "ischios", "hanches", "fessiers"] };
  const worked = Object.keys(need).filter((m) => need[m] >= 1);
  const related = (map, e) => (focus === "full" ? worked : REL[focus] || zoneM).includes(map[e.id][0]);
  const near = (map, e) => focus === "full" || map[e.id].some((m) => (REL[focus] || zoneM).includes(m));
  const fill = (got, map, ok) => got.length >= 3 ? got : got.concat(match(map, (e) => !got.some((g) => g.ex === e) && near(map, e) && ok(e), 3 - got.length));
  const warmOk = (e) => !picks.some((p) => base(p) === e.id) && (!gentle || soft(e)) && !(NOT_WARM[focus] || "").split(" ").includes(e.id);
  const warmM = fill(match(WARM_FOR, (e) => related(WARM_FOR, e) && warmOk(e), nWarm), WARM_FOR, warmOk);
  const coolOk = (e) => !warmM.some((w) => w.ex === e) && !(NOT_COOL[focus] || "").split(" ").includes(e.id);
  const coolM = fill(match(STRETCH_FOR, (e) => related(STRETCH_FOR, e) && coolOk(e), nCool), STRETCH_FOR, coolOk);
  const warm = warmM.map((x) => x.ex), cool = coolM.map((x) => x.ex);
  const why = {};
  [...warmM, ...coolM].forEach((x) => { why[x.ex.id] = x.why.slice(0, 2).join(", "); });

  const steps = warm.map((ex) => ({ ex, work: 30, rest: 10, round: 0, kind: "warm" }));
  for (let k = 1; k <= rounds; k++) {
    picks.forEach((ex, i) => steps.push({ ex, work, rest: i === n - 1 && k < rounds ? rest + 30 : rest, round: k, kind: "main", kg: kg[ex.id] || null }));
  }
  steps[steps.length - 1].rest = cool.length ? 15 : 0;
  cool.forEach((ex, i) => steps.push({ ex, work: switchesSide(ex) ? 40 : 30, rest: i === cool.length - 1 ? 0 : 5, round: 0, kind: "cool" }));
  const total = steps.reduce((s, x) => s + x.work + x.rest, 0);
  return { focus, duration, level: L, goal, steps, picks, warm, cool, why, rounds, n, total, work, rest, kg, styles: st, format };
}

/* Séance du jour : perso du jour > programme du coach > rotation automatique */
function homeMode() { return store.homeMode || (store.program ? "program" : "libre"); }
const legsTired = () => typeof tiredRun === "function" && !!tiredRun(); // runs.js se charge après app.js
/* forme basse : séance plus courte et un niveau plus doux (sauf séance choisie soi-même) */
function todaySpec() {
  const s = baseSpec();
  if (s.src === "custom" || typeof formeEasy !== "function" || !formeEasy()) return s;
  return { ...s, easy: true, duration: Math.max(10, Math.round((s.duration * 0.7) / 5) * 5) };
}
function baseSpec() {
  const key = dayKey();
  const pr = store.program;
  if (homeMode() === "program" && pr && pr.done < pr.sessions.length) {
    const s = pr.sessions[pr.done];
    return { focus: s.focus, duration: pr.duration, src: "program", idx: pr.done, week: s.week, light: (legsTired() && LEG_FOCUS.includes(s.focus)) || (typeof focusFatigue === "function" && focusFatigue(s.focus) >= 60) };
  }
  if (store.today && store.today.date === key) return { ...store.today, src: "custom" };
  const order = ["full", "jambes", "haut", "abdos", "cardio", "dos"];
  const last = {};
  store.history.forEach((h) => { last[h.focus] = h.date; });
  // la zone la moins récente, en laissant de côté celles dont les muscles sont encore fatigués
  const free = order.filter((f) => !legsTired() || UPPER_FOCUS.includes(f));
  const fresh = typeof focusFatigue === "function" ? free.filter((f) => focusFatigue(f) < 50) : free;
  const focus = (fresh.length ? fresh : free).sort((a, b) => (last[a] || "").localeCompare(last[b] || ""))[0];
  return { focus, duration: store.duration, src: "auto" };
}
function makeToday() {
  const spec = todaySpec();
  const pr = store.program;
  // « Une autre séance » et « Personnaliser » : on évite les exercices déjà proposés aujourd'hui et ceux de la dernière séance
  const v = store.variant && store.variant.date === dayKey() ? store.variant : { n: 0, seen: [] };
  const last = store.history.filter((h) => !h.run).slice(-1)[0];
  const sess = buildSession({
    focus: spec.focus, duration: spec.duration, bonus: spec.src === "program" ? Math.floor((spec.week - 1) / 3) - (spec.light || spec.easy ? 1 : 0) : spec.easy ? -1 : 0,
    tired: typeof tiredMuscles === "function" ? tiredMuscles() : [],
    goal: pr ? pr.goal : null, avoid: store.profile.avoid,
    seed: [dayKey(), spec.focus, spec.duration, v.n, store.history.length, JSON.stringify(store.levels)].join(),
    styles: spec.styles || store.styles, gear: spec.gear || store.gearMode, stale: v.seen.concat((last && last.ids) || []),
  });
  sess.spec = spec;
  return sess;
}

/* Passe à une autre séance pour les mêmes réglages */
function newVariant() {
  const v = store.variant && store.variant.date === dayKey() ? store.variant : { n: 0, seen: [] };
  store.variant = { date: dayKey(), n: v.n + 1, seen: [...new Set((today ? today.picks.map((e) => e.id) : []).concat(v.seen))].slice(0, 14) };
  save();
}

/* ================= Accueil ================= */
let homeCoach = null;
let today = null;

function weekStart() {
  const d = new Date(); const day = (d.getDay() + 6) % 7;
  d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - day); return d;
}
function statsHTML() {
  const ws = weekStart();
  const week = store.history.filter((h) => new Date(h.date) >= ws).length;
  const days = new Set(store.history.map((h) => dayKey(new Date(h.date))));
  let streak = 0; const d = new Date();
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  while (days.has(dayKey(d))) { streak++; d.setDate(d.getDate() - 1); }
  return `<div class="stat"><b>${week}</b><span>séance${week > 1 ? "s" : ""} cette semaine</span></div>
    <div class="stat"><b>${streak}🔥</b><span>jour${streak > 1 ? "s" : ""} d'affilée</span></div>
    <div class="stat"><b>${store.level}/5</b><span>${LEVELS[store.level - 1]}</span></div>`;
}

function renderHome() {
  const mode = homeMode();
  $$("#home-seg button").forEach((b) => b.classList.toggle("on", b.dataset.m === mode));
  const pr0 = store.program, noProg = mode === "program" && (!pr0 || pr0.done >= pr0.sessions.length);
  $("#no-prog").hidden = !noProg; $("#coach-msg").hidden = noProg;
  ["#today-card", "#plan", "#plan-title"].forEach((s) => ($(s).hidden = noProg));
  $("#no-prog").innerHTML = noProg ? (pr0 ? `<h2>Programme terminé 🎉</h2><p class="sub">Bravo ! Demande au coach un nouveau programme, ou fais une séance libre.</p><button class="btn-primary big" data-go="view-coach">💬 Nouveau programme</button>`
    : `<h2>Pas encore de programme</h2><p class="sub">Explique ton objectif au coach : il te crée un programme sur plusieurs semaines, qui s'adapte à ton ressenti.</p><button class="btn-primary big" data-go="view-coach">💬 Créer mon programme</button>`) : "";
  $("#prog-mini").innerHTML = mode === "program" && pr0 && !noProg ? progMini(pr0) : "";
  $("#btn-custom").textContent = mode === "program" ? "📅 Mon programme" : "⚙️ Personnaliser";
  today = makeToday();
  const f = focusOf(today.focus);
  const card = $("#today-card");
  card.style.setProperty("--focus", f.color);
  const now = new Date();
  const ds = now.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  $("#today-date").textContent = ds[0].toUpperCase() + ds.slice(1);
  const h = now.getHours();
  const nm = store.profile.name ? " " + store.profile.name : "";
  $("#hello").textContent = (h < 5 || h >= 18 ? "Bonsoir" : "Salut") + nm + " 👋";

  const sp = today.spec;
  const pr = store.program;
  $("#today-tag").textContent = sp.src === "program" ? `Séance ${sp.idx + 1}/${pr.sessions.length} du programme` : sp.src === "custom" ? "Ta séance perso" : "Séance libre";
  $("#today-title").textContent = f.name;
  $("#today-sub").textContent = sp.src === "program" ? `Semaine ${sp.week} · ${GOALS[pr.goal].emoji} ${GOALS[pr.goal].label}` : f.short;
  const mins = Math.round(today.total / 60);
  $("#today-pills").innerHTML = `<span class="pill">⏱ ${mins} min</span><span class="pill">🏋️ ${today.format === "varie" ? `${today.n} exos différents` : `${today.n} exos × ${today.rounds} tour${today.rounds > 1 ? "s" : ""}`}</span><span class="pill">📶 ${LEVELS[today.level - 1]}</span><span class="pill">${today.styles.map((id) => STYLES.find((x) => x.id === id)?.emoji).join("")} ${today.styles.length > 1 ? "Mix" : STYLES.find((x) => x.id === today.styles[0])?.name}${sp.styles ? " (aujourd'hui)" : ""}</span>`;

  if (!homeCoach) homeCoach = Coach.create($("#today-coach"));
  homeCoach.setExercise(today.picks[0], f.color);

  // message du coach
  const doneToday = store.history.some((x) => dayKey(new Date(x.date)) === dayKey());
  const last = store.history.filter((h) => !h.run).slice(-1)[0];
  const sessToday = store.history.some((x) => !x.run && dayKey(new Date(x.date)) === dayKey());
  let msg = "";
  if (!sessToday && sp.easy) msg = formeMsg();
  else if (!sessToday && legsTired()) msg = runCoachMsg();
  else if (!sessToday && sp.light) msg = "🪫 Les muscles de cette séance récupèrent encore : je l'ai un peu adoucie.";
  else if (doneToday) msg = "✅ Séance du jour faite, bravo ! Repose-toi, ou enchaîne si tu as encore de l'énergie.";
  else if (!pr) msg = "💬 Va dans l'onglet <b>Coach</b> : explique-moi ton objectif et je te crée un programme sur mesure.";
  else if (last && last.feel === "facile") msg = "😏 La dernière t'a paru trop facile : j'ai monté le niveau.";
  else if (last && last.feel === "dur") msg = "🫶 La dernière était dure : j'ai allégé un peu. Écoute ton corps.";
  else if (last) msg = "💪 Tu es dans le rythme, continue comme ça !";
  else msg = "👋 Prêt pour ta première séance ? Le coach te montre chaque mouvement.";
  $("#coach-msg").innerHTML = msg;

  $("#stats").innerHTML = statsHTML();

  // programme détaillé
  const plan = $("#plan");
  plan.innerHTML = "";
  const addRound = (t) => { const li = document.createElement("li"); li.className = "round"; li.textContent = t; plan.appendChild(li); };
  const addEx = (ex, meta) => {
    const li = document.createElement("li");
    li.innerHTML = `<div class="mini"></div><div><div class="nm">${esc(ex.name)}</div><div class="meta">${meta}</div></div>`;
    li.onclick = () => openExercise(ex);
    plan.appendChild(li);
    Coach.create(li.querySelector(".mini")).setExercise(ex, f.color);
  };
  addRound("Échauffement");
  const whyTxt = (ex) => "30 s" + (today.why[ex.id] ? " · " + today.why[ex.id] : "");
  today.warm.forEach((ex) => addEx(ex, whyTxt(ex)));
  addRound(today.format === "varie" ? `${today.n} exercices différents` : `Circuit · ${today.rounds} tour${today.rounds > 1 ? "s" : ""}`);
  today.picks.forEach((ex) => addEx(ex, `${today.work} s effort · ${today.rest} s repos${ex.equip.length ? " · " + ex.equip.map(equipName).join(", ") : ""}${today.kg[ex.id] ? " · <b>" + today.kg[ex.id].txt + "</b>" : ""}`));
  if (today.cool.length) {
    addRound("Étirements");
    today.cool.forEach((ex) => addEx(ex, whyTxt(ex)));
  }
}

/* petit résumé du programme sur l'accueil */
function progMini(pr) {
  const cur = pr.sessions[pr.done], ws = pr.sessions.map((s, i) => ({ ...s, i })).filter((s) => s.week === cur.week);
  return `<div class="pm-top"><b>${GOALS[pr.goal].emoji} Semaine ${cur.week}/${pr.weeks}</b><span>${pr.done}/${pr.sessions.length} séances</span></div>
    <div class="pm-dots">${ws.map((s) => `<span class="dot ${s.i < pr.done ? "done" : s.i === pr.done ? "next" : ""}">${FOCUS_EMOJI[s.focus]}</span>`).join("")}</div>${(() => {
      if (typeof nutriSt !== "function" || !nutriSt().start) return ""; // nutri.js se charge après app.js
      const N = needs();
      return `<p class="pm-food">🍽️ Aujourd'hui : <b>${N.kcal.toLocaleString("fr-FR")} kcal</b> · <b>${N.prot} g</b> de protéines${N.train ? " (jour de séance)" : " (jour de repos)"}</p>`;
    })()}`;
}
$("#home-seg").onclick = (e) => { const b = e.target.closest("[data-m]"); if (b) { store.homeMode = b.dataset.m; save(); renderHome(); } };
$("#btn-custom").onclick = () => (homeMode() === "program" ? showView("view-coach") : openSheet("sheet-custom"));
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-go]"); if (!b) return;
  const inner = e.target.closest("button, input, form, a"); // un bouton dans une carte cliquable garde son action
  if (inner && inner !== b && b.contains(inner)) return;
  showView(b.dataset.go);
});

/* ================= Navigation & feuilles ================= */
function showView(id) {
  $$(".view").forEach((v) => v.classList.toggle("active", v.id === id));
  $$(".tab").forEach((t) => t.classList.toggle("active", t.dataset.view === id || (t.dataset.also || "").split(" ").includes(id)));
  $$(".train-seg button").forEach((b) => b.classList.toggle("on", b.dataset.v === id));
  if (id === "view-today" && typeof renderToday === "function") { renderToday(); animateRings($("#today")); }
  if (id === "view-history") renderHistory();
  if (id === "view-library") renderLibrary();
  if (id === "view-coach") { renderCoach(); if (coachMode === "diet") renderDietCoach(); }
  if (id === "view-home") renderHome();
  if (id === "view-run") renderRuns();
  if (id === "view-profile") renderProfile();
  if (id === "view-meals") renderMeals();
  window.scrollTo(0, 0);
}
$$(".tab").forEach((t) => (t.onclick = () => showView(t.dataset.view)));

function openSheet(id) {
  $$(".sheet").forEach((s) => s.classList.remove("on"));
  $("#" + id).classList.add("on");
  $("#backdrop").classList.add("on");
  if (id === "sheet-custom") renderCustom();
  if (id === "sheet-gear") renderGear();
  if (id === "sheet-spotify") renderSpotify();
  if (id === "sheet-diet") renderDiet();
}
let prefsChanged = false;
function closeSheets() {
  $$(".sheet").forEach((s) => s.classList.remove("on"));
  $("#backdrop").classList.remove("on");
  if (prefsChanged) {
    prefsChanged = false;
    const active = $(".view.active");
    if (active && active.id === "view-home") renderHome();
    if (active && active.id === "view-library") renderLibrary();
    if (active && active.id === "view-coach") renderCoachCard();
    if (active && active.id === "view-profile") renderProfile();
    if (active && active.id === "view-meals") renderMeals();
    if (active && active.id === "view-today" && typeof renderToday === "function") renderToday();
  }
}
document.addEventListener("click", (e) => { const b = e.target.closest(".train-seg [data-v]"); if (b) showView(b.dataset.v); });
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-open]");
  if (b) openSheet(b.dataset.open);
});
$("#backdrop").onclick = closeSheets;

/* ----- Personnaliser ----- */
let custom = {};
/* ----- Choix du coach (femme / homme) ----- */
function renderCoachPicks() {
  $$(".coach-pick").forEach((el) => {
    el.innerHTML = `<button class="chip ${store.coach !== "m" ? "on" : ""}" data-c="f">👩 Coach femme</button>
      <button class="chip ${store.coach === "m" ? "on" : ""}" data-c="m">👨 Coach homme</button>`;
    el.onclick = (e) => {
      const b = e.target.closest("[data-c]");
      if (!b || b.dataset.c === store.coach) return;
      store.coach = b.dataset.c; save();
      renderCoachPicks();
      const active = $(".view.active");
      if (active.id === "view-home") renderHome();
      if (active.id === "view-library") renderLibrary();
    };
  });
}

function addEquipment(id) {
  if (!store.equipment.includes(id)) store.equipment.push(id);
  if (store.gearMode === "off") store.gearMode = "focus";
}

/* ----- Mon matériel (profil enregistré, utilisé par le programme et toutes les séances) ----- */
const GEAR_GROUPS = [
  { name: "Charges", ids: ["halteres", "kettlebell", "barbell", "medball", "gilet", "chevilles"] },
  { name: "Élastiques & suspension", ids: ["elastique", "minibande", "trx", "barre"] },
  { name: "Accessoires", ids: ["poignees", "roue", "swissball", "corde", "rouleau"] },
  { name: "Supports", ids: ["step", "banc", "bancmuscu"] },
];
const GEAR_MODES = {
  focus: { label: "🎯 Séances autour de mon matériel", short: "🎯 Autour de mon matériel" },
  mix: { label: "🎲 Moitié matériel, moitié poids du corps", short: "🎲 Moitié-moitié" },
  off: { label: "🤸 Sans matériel pour l'instant", short: "🤸 Sans matériel" },
};
function gearSummary() {
  if (!store.equipment.length) return "Aucun matériel : tout au poids du corps.";
  return store.equipment.map((id) => {
    const q = eqOf(id); if (!q) return id;
    const ws = (store.weights[id] || []).slice().sort((a, b) => a - b);
    return `${q.emoji} ${q.name}${ws.length ? " (" + ws.map(fmtKg).join(", ") + " kg)" : ""}`;
  }).join(" · ");
}
function renderGear() {
  $("#g-mode").innerHTML = Object.entries(GEAR_MODES).map(([k, m]) => `<button class="chip ${store.gearMode === k ? "on" : ""}" data-m="${k}">${m.label}</button>`).join("");
  $("#g-list").innerHTML = GEAR_GROUPS.map((g) => `<p class="label">${g.name}</p><div class="gear-list">${g.ids.map((id) => {
    const q = eqOf(id), on = store.equipment.includes(id);
    let w = "";
    if (on && q.weights) {
      const mine = store.weights[id] || [];
      const all = [...new Set(q.weights.concat(mine))].sort((a, b) => a - b);
      w = `<div class="g-weights"><p class="hint">${q.pair ? "Tes paires d'haltères" : "Tes charges"} · touche tous les poids que tu as${mine.length ? "" : " <b class='warn'>(aucun choisi)</b>"}</p>
        <div class="chips wrap">${all.map((k) => `<button class="chip sm ${mine.includes(k) ? "on" : ""}" data-w="${id}" data-k="${k}">${fmtKg(k)} kg</button>`).join("")}
        <span class="g-add"><input type="number" inputmode="decimal" min="0.5" max="300" step="0.5" placeholder="autre" data-in="${id}"><button class="chip sm" data-add="${id}">+ kg</button></span></div></div>`;
    }
    return `<div class="gear ${on ? "on" : ""}"><button class="g-item" data-q="${id}"><span class="g-emo">${q.emoji}</span><span>${q.name}</span><span class="g-check">${on ? "✓" : "+"}</span></button>${w}</div>`;
  }).join("")}</div>`).join("");
  const missing = store.equipment.filter((id) => eqOf(id)?.weights && !(store.weights[id] || []).length);
  $("#g-hint").textContent = missing.length ? `Indique les poids de : ${missing.map((id) => eqOf(id).name).join(", ")}, pour que je te conseille la bonne charge.` : "Le coach construit ton programme et chaque séance autour de ce matériel.";
  $("#g-hint").classList.toggle("warn", missing.length > 0);
}
$("#sheet-gear").onclick = (e) => {
  const m = e.target.closest("[data-m]"), q = e.target.closest("[data-q]"), w = e.target.closest("[data-w]"), add = e.target.closest("[data-add]");
  if (m) store.gearMode = m.dataset.m;
  else if (q) {
    const id = q.dataset.q;
    if (store.equipment.includes(id)) store.equipment.splice(store.equipment.indexOf(id), 1);
    else addEquipment(id);
  } else if (w) {
    const id = w.dataset.w, k = +w.dataset.k, list = store.weights[id] || (store.weights[id] = []);
    if (list.includes(k)) list.splice(list.indexOf(k), 1); else list.push(k);
  } else if (add) {
    const id = add.dataset.add, inp = $(`[data-in="${id}"]`);
    const k = Math.round(parseFloat(String(inp.value).replace(",", ".")) * 2) / 2;
    if (!(k > 0 && k <= 300)) { inp.focus(); return; }
    const list = store.weights[id] || (store.weights[id] = []);
    if (!list.includes(k)) list.push(k);
  } else return;
  save(); prefsChanged = true; renderGear();
};
$("#g-done").onclick = () => {
  if (store.chat.stage === "interview" && store.chat.answers.equip === true && $("#view-coach").classList.contains("active")) {
    chatPush("bot", "Matériel enregistré : " + gearSummary());
  }
  closeSheets();
};

function renderPrefs() {
  const st = custom.styles || store.styles;
  $("#c-style").innerHTML = STYLES.map((s) => `<button class="chip ${st.includes(s.id) ? "on" : ""}" data-s="${s.id}">${s.emoji} ${s.name}</button>`).join("");
  const same = st.length === store.styles.length && st.every((s) => store.styles.includes(s));
  $("#c-style-hint").innerHTML = same ? `Ton style enregistré : <b>${styleNames(store.styles)}</b>. Change-le ici pour cette séance seulement ; pour changer pour de bon, dis-le au coach 💬`
    : `Pour cette séance seulement. Ton style enregistré reste <b>${styleNames(store.styles)}</b> : pour changer pour de bon, dis-le au coach 💬`;
  $("#c-gear").textContent = gearSummary();
  $("#c-gearmode").innerHTML = store.equipment.length ? Object.entries(GEAR_MODES).map(([k, m]) => `<button class="chip ${custom.gear === k ? "on" : ""}" data-g="${k}">${m.short}</button>`).join("") : "";
  $("#c-format").innerHTML = Object.entries(FORMATS).map(([k, f]) => `<button class="chip ${custom.format === k ? "on" : ""}" data-o="${k}">${f.label}</button>`).join("");
  $("#c-format-hint").textContent = FORMATS[custom.format]?.hint || "";
  // les disciplines de cette séance en premier
  $("#c-levels").innerHTML = STYLES.slice().sort((a, b) => st.includes(b.id) - st.includes(a.id)).map((s) => {
    const v = (custom.levels || store.levels)[s.id];
    return `<div class="lv ${st.includes(s.id) ? "on" : ""}"><span class="lv-n">${s.emoji} ${s.name}</span><span class="lv-t">${LEVELS[v - 1]}</span><div class="lv-b">${LEVELS.map((x, i) => `<button class="${i < v ? "on" : ""}" data-l="${s.id}" data-v="${i + 1}" aria-label="${s.name} : ${x}">${i + 1}</button>`).join("")}</div></div>`;
  }).join("");
  $("#c-talk").innerHTML = Object.entries(TALKS).map(([k, t]) => `<button class="chip ${store.talk === k ? "on" : ""}" data-t="${k}">${t.icon} ${t.label}</button>`).join("");
}
$("#c-style").onclick = (e) => {
  const b = e.target.closest("[data-s]"); if (!b) return;
  const id = b.dataset.s, st = custom.styles = (custom.styles || store.styles).slice();
  if (st.includes(id)) { if (st.length > 1) st.splice(st.indexOf(id), 1); } else st.push(id);
  renderPrefs();
};
$("#c-gearmode").onclick = (e) => { const b = e.target.closest("[data-g]"); if (b) { custom.gear = b.dataset.g; renderPrefs(); } };
$("#c-format").onclick = (e) => { const b = e.target.closest("[data-o]"); if (b) { custom.format = b.dataset.o; renderPrefs(); } };
$("#c-levels").onclick = (e) => { const b = e.target.closest("[data-l]"); if (b) { custom.levels[b.dataset.l] = +b.dataset.v; renderPrefs(); } };
$("#c-talk").onclick = (e) => {
  const b = e.target.closest("[data-t]"); if (!b) return;
  store.talk = b.dataset.t; save(); renderPrefs();
  if (store.talk !== "off") speak(store.talk === "full" ? SAY.talkFull : SAY.talkLight);
  else Voice.stop();
};

function renderCustom() {
  renderCoachPicks();
  const sp = todaySpec();
  custom = { focus: sp.focus, duration: sp.duration, styles: (sp.styles || store.styles).slice(), gear: sp.gear || store.gearMode, format: store.format, levels: { ...store.levels } };
  const draw = () => {
    $("#c-focus").innerHTML = FOCUSES.map((f) => `<button class="chip ${f.id === custom.focus ? "on" : ""}" data-f="${f.id}">${FOCUS_EMOJI[f.id]} ${f.name}</button>`).join("");
    $("#c-dur").innerHTML = DURATIONS.map((d) => `<button class="chip ${d === custom.duration ? "on" : ""}" data-d="${d}">${d} min</button>`).join("");

  };
  draw();
  renderPrefs();
  $("#c-focus").onclick = (e) => { const b = e.target.closest("[data-f]"); if (b) { custom.focus = b.dataset.f; draw(); } };
  $("#c-dur").onclick = (e) => { const b = e.target.closest("[data-d]"); if (b) { custom.duration = +b.dataset.d; draw(); } };

}
$("#c-apply").onclick = () => {
  const same = custom.styles.length === store.styles.length && custom.styles.every((s) => store.styles.includes(s));
  newVariant(); // toujours une nouvelle séance, même avec les mêmes réglages
  store.homeMode = "libre";
  store.today = { date: dayKey(), focus: custom.focus, duration: custom.duration, styles: same ? null : custom.styles, gear: custom.gear };
  store.levels = { ...custom.levels };
  store.level = levelOf();
  store.format = custom.format;
  store.duration = custom.duration;
  save(); closeSheets(); showView("view-home");
};

/* ----- Spotify : voir spotify.js ----- */

/* ----- Vraies démos vidéo (YouTube) ----- */
function openVideo(ex) {
  const q = VIDEO_Q[ex.base || ex.id] || `${ex.name} exercice technique`;
  window.open("https://www.youtube.com/results?search_query=" + encodeURIComponent(q), "_blank");
}

/* ----- Fiche exercice ----- */
let sheetCoach = null;
function openExercise(ex) {
  if (!sheetCoach) sheetCoach = Coach.create($("#x-stage"));
  const f = focusOf(ex.parts.find((p) => p !== "warmup" && p !== "stretch") || "full");
  sheetCoach.setExercise(ex, f.color);
  $("#x-name").textContent = ex.name;
  const eq = ex.equip.length ? " · " + ex.equip.map(equipName).join(", ") : "";
  $("#x-muscles").textContent = `${ex.muscles} · niveau ${LEVELS[ex.diff - 1].toLowerCase()}` + eq + (store.profile.avoid.includes(ex.id) ? " · ⚠️ évité dans ton programme" : "");
  $("#x-steps").innerHTML = Coach.steps(ex);
  $("#x-tips").innerHTML = ex.tips.map((t) => `<li>${esc(t)}</li>`).join("");
  $("#x-video").onclick = () => openVideo(ex);
  $("#x-listen").onclick = () => speak(`${ex.name}. ${ex.tips.join(". ")}.`, true, true);
  openSheet("sheet-exercise");
}

/* ================= Bibliothèque ================= */
/* Triée par discipline, puis du plus facile au plus dur */
let libFilter = "all", libDisc = "all";
const DISCS = STYLES.concat([{ id: "warmup", name: "Échauffement", emoji: "🔥" }, { id: "stretch", name: "Étirements", emoji: "🙆" }]);
function renderLibrary() {
  const chip = (on, f, t) => `<button class="chip ${on ? "on" : ""}" data-f="${f}">${t}</button>`;
  $("#lib-disc").innerHTML = chip(libDisc === "all", "all", "Toutes les disciplines") + DISCS.map((d) => chip(libDisc === d.id, d.id, `${d.emoji} ${d.name}`)).join("");
  $("#lib-filter").innerHTML = chip(libFilter === "all", "all", "Tout le corps") + FOCUSES.filter((f) => f.id !== "full").map((f) => chip(libFilter === f.id, f.id, `${FOCUS_EMOJI[f.id]} ${f.name}`)).join("") + chip(libFilter === "equip", "equip", "🏋️ Avec matériel");
  $("#lib-disc").onclick = (e) => { const b = e.target.closest("[data-f]"); if (b) { libDisc = b.dataset.f; renderLibrary(); } };
  $("#lib-filter").onclick = (e) => { const b = e.target.closest("[data-f]"); if (b) { libFilter = b.dataset.f; renderLibrary(); } };
  const inZone = (e) => libFilter === "all" || (libFilter === "equip" ? e.equip.length > 0 : e.parts.includes(libFilter));
  const inDisc = (e, d) => d === "warmup" ? e.disc === "warmup" || e.parts.includes("warmup") || (libDisc !== "all" && e.id in WARM_FOR)
    : d === "stretch" ? isStretch(e) || e.id in STRETCH_FOR
    : libDisc === "all" ? e.disc === d : e.styles.includes(d) && !isStretch(e) && e.disc !== "warmup";
  const grid = $("#lib-grid");
  grid.innerHTML = "";
  let shown = 0;
  // « Toutes » : une section par discipline ; une seule discipline : une section par niveau
  const groups = libDisc === "all"
    ? DISCS.map((d) => ({ t: `${d.emoji} ${d.name}`, list: EXERCISES.filter((e) => (d.id === "warmup" ? e.disc === "warmup" : inDisc(e, d.id))) }))
    : libDisc === "warmup" || libDisc === "stretch" ? [{ t: DISCS.find((d) => d.id === libDisc).name, list: EXERCISES.filter((e) => inDisc(e, libDisc)) }]
    : LEVELS.map((l, i) => ({ t: `Niveau ${i + 1} · ${l}`, list: EXERCISES.filter((e) => e.diff === i + 1 && inDisc(e, libDisc)) }));
  groups.forEach((g) => {
    const list = g.list.filter(inZone).sort((a, b) => a.diff - b.diff);
    if (!list.length) return;
    const h = document.createElement("h3");
    h.className = "lib-head"; h.innerHTML = `${esc(g.t)} <span>${list.length}</span>`;
    grid.appendChild(h);
    list.forEach((ex) => {
      shown++;
      const b = document.createElement("button");
      b.className = "lib-card";
      const eq = ex.equip.length ? `<i class="eq">${ex.equip.map(equipName).join(" · ")}</i>` : "";
      b.innerHTML = `<div class="stage"></div><b>${esc(ex.name)}</b><span>${esc(ex.muscles)}</span><i class="dif">Niveau ${ex.diff} · ${LEVELS[ex.diff - 1]}</i>${eq}`;
      b.onclick = () => openExercise(ex);
      grid.appendChild(b);
      Coach.create(b.querySelector(".stage")).setExercise(ex, focusOf(ex.parts.find((p) => p !== "warmup" && p !== "stretch") || "full").color);
    });
  });
  if (!shown) grid.innerHTML = `<p class="hint lib-head">Aucun exercice ici. Change de zone ou de discipline.</p>`;
}

/* ================= Historique ================= */
function renderHistory() { renderProgress(); }
function renderHistoryOld() {
  const ul = $("#history");
  if (!store.history.length) { ul.innerHTML = `<li class="empty">Pas encore de séance. Lance-toi ! 💪</li>`; return; }
  ul.innerHTML = store.history.slice().reverse().map((h) => {
    const f = focusOf(h.focus);
    const d = new Date(h.date).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
    return `<li><span class="emo">${FEELS[h.feel]?.emoji || "✅"}</span><div class="h-main"><b>${FOCUS_EMOJI[f.id]} ${f.name}</b>
      <span class="meta">${d} · ${h.minutes} min · ${LEVELS[h.level - 1]}${h.completed ? "" : " · arrêtée"}</span></div>
      <span class="meta">${FEELS[h.feel]?.label || ""}</span></li>`;
  }).join("");
}

/* ================= Lecteur de séance ================= */
let RUN = null; // séance en cours
let playerCoach = null;
let audio = null;
let wakeLock = null;

function beep(freq = 880, dur = 0.12) {
  if (!audio) return;
  const o = audio.createOscillator(), g = audio.createGain();
  o.frequency.value = freq; o.type = "sine";
  g.gain.setValueAtTime(0.22, audio.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
  o.connect(g).connect(audio.destination);
  o.start(); o.stop(audio.currentTime + dur);
}
/* La voix du coach. interrupt=false : attend que la phrase précédente soit finie.
   force=true : parle même si le coach est réglé sur « pas du tout » (bouton « Écouter »). */
function speak(text, interrupt = true, force = false) {
  if (!text || (!force && store.talk === "off")) return;
  Voice.say(text, interrupt);
}
/* Démarre le son (après un appui, obligatoire sur iPhone), sans couper la musique */
function unlockAudio() {
  try {
    if (navigator.audioSession) navigator.audioSession.type = "ambient";
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state !== "running") audio.resume();
    return true;
  } catch { return false; }
}
/* Selon le réglage : « beaucoup » dit le texte complet, « un peu » le texte court (ou rien) */
function talk(full, light, interrupt = true) {
  if (store.talk === "full") speak(full, interrupt);
  else if (store.talk === "light" && light) speak(light, interrupt);
}
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

/* Explication orale d'un exercice : son nom + ses consignes */
function explain(ex) { return `${ex.name}. ${ex.tips.slice(0, 2).join(". ")}.`; }
const switchesSide = (ex) => ex.tips.some((t) => /change de (côté|jambe)/i.test(t));
async function keepAwake() {
  try { if ("wakeLock" in navigator) wakeLock = await navigator.wakeLock.request("screen"); } catch {}
}
document.addEventListener("visibilitychange", () => { if (RUN && document.visibilityState === "visible") keepAwake(); });

const mmss = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
function toast(txt) {
  const t = $("#p-toast");
  t.textContent = txt; t.classList.add("on");
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 1600);
}

/* Temps de séance, sans compter les pauses */
const elapsed = () => (RUN.running ? Date.now() : RUN.pausedAt) - RUN.startedAt - RUN.pausedMs;

function startSession(sess) {
  unlockAudio();
  keepAwake();
  RUN = { sess, i: 0, phase: "ready", running: true, startedAt: Date.now(), pausedMs: 0, pausedAt: 0, worked: 0, tipAt: 0, tipIdx: 0, explained: new Set() };
  $("#player").classList.remove("hidden");
  document.body.style.overflow = "hidden";
  if (!playerCoach) playerCoach = Coach.create($("#p-stage"));
  $("#p-stage").style.setProperty("--focus", focusOf(sess.focus).color);
  $("#p-sound").textContent = TALKS[store.talk].icon;
  $("#p-play").textContent = "❚❚";
  setPhase("ready", store.talk === "full" ? 13 : 6);
  const first = sess.steps[0].ex;
  RUN.explained.add(first.id);
  talk(`${SAY.hello} ${sayFocus(focusOf(sess.focus).name)} ${sayMinutes(Math.round(sess.total / 60))} ${SAY.warm} ${SAY.first} ${explain(first)}`, `${SAY.go} ${first.name}.`);
  if (store.talk !== "off") {
    const seen = [...new Set(sess.steps.map((s) => s.ex))];
    Voice.preload(seen.map((e) => store.talk === "full" ? `${explain(e)} ${e.tips[2] ? e.tips[2] + "." : ""}` : `${e.name}.`)
      .concat([SAY.go, SAY.next, SAY.rest, SAY.circuit, SAY.circuitShort, SAY.half, SAY.side, SAY.cool, SAY.cool2, SAY.coolShort, ...CHEERS, ...LAST10, ...RESTS], sess.steps.filter((s) => s.kg && s.kg.say).map((s) => s.kg.say)));
  }
  clearInterval(RUN.timer);
  RUN.timer = setInterval(tick, 200);
  if (window.musicSessionStart) musicSessionStart();
}

function stepLabel(i) {
  const s = RUN.sess, st = s.steps[i];
  if (st.kind === "warm") return `Échauffement · ${i + 1}/${s.warm.length}`;
  if (st.kind === "cool") return `Étirements · ${i - (s.steps.length - s.cool.length) + 1}/${s.cool.length}`;
  const mains = s.steps.filter((x) => x.kind === "main").length;
  return `Exercice ${i - s.warm.length + 1}/${mains}${s.rounds > 1 ? ` · Tour ${st.round}/${s.rounds}` : ""}`;
}

function setPhase(phase, secs) {
  RUN.phase = phase; RUN.len = secs; RUN.endAt = Date.now() + secs * 1000; RUN.lastSec = null; RUN.tipAt = 0;
  const player = $("#player");
  player.classList.toggle("resting", phase === "rest");
  player.classList.toggle("ready", phase === "ready");
  const steps = RUN.sess.steps;
  const st = steps[RUN.i];
  const shown = phase === "rest" ? steps[RUN.i + 1] : st;
  player.classList.toggle("cooling", shown.kind === "cool");
  playerCoach.setExercise(shown.ex, focusOf(RUN.sess.focus).color);
  $("#p-badge").textContent = phase === "ready" ? "Prépare-toi" : phase === "rest" ? "Repos" : st.kind === "warm" ? "Échauffement" : st.kind === "cool" ? "Étirement" : "Effort";
  $("#p-name").textContent = phase === "rest" ? `Ensuite : ${shown.ex.name}` : shown.ex.name;
  $("#p-muscles").textContent = shown.ex.muscles + (shown.ex.equip.length ? " · " + shown.ex.equip.map(equipName).join(", ") : "") + (shown.kg ? " · " + shown.kg.txt : "");
  $("#p-step").textContent = stepLabel(phase === "rest" ? RUN.i + 1 : RUN.i);
  $("#p-bar").style.width = `${(RUN.i / steps.length) * 100}%`;
  RUN.tipIdx = 0;
  showTip(shown.ex, phase);
  if ($("#sheet-steps").classList.contains("on")) renderStepList();
  render();
}
function showTip(ex, phase) {
  $("#p-tip").textContent = phase === "rest" ? "Souffle bien. " + ex.tips[0] : ex.tips[RUN.tipIdx % ex.tips.length];
}

function tick() {
  if (!RUN) return;
  if (!RUN.running) { renderClock(); return; }
  const left = (RUN.endAt - Date.now()) / 1000;
  const sec = Math.ceil(left);
  if (sec !== RUN.lastSec) {
    RUN.lastSec = sec;
    if (sec <= 3 && sec >= 1) beep(660);
    if (RUN.phase === "work") {
      RUN.worked++;
      const st = RUN.sess.steps[RUN.i];
      const half = Math.round(st.work / 2);
      const hard = st.kind === "main";
      if (sec === half && st.work >= 30) {
        if (switchesSide(st.ex)) talk(`${SAY.half} ${SAY.side}`, SAY.side);
        else if (hard) talk(`${SAY.half} ${st.ex.tips[2] || pick(CHEERS)}`, null, false);
        else talk(st.ex.tips[2] || SAY.breathe, null, false);
      } else if (sec === 10 && st.work >= 30 && hard) talk(pick(LAST10), null, false);
      else if (sec === half + 8 && st.work >= 40 && hard) talk(pick(CHEERS), null, false);
      if (++RUN.tipAt % 7 === 0) { RUN.tipIdx++; showTip(st.ex, "work"); }
    }
  }
  if (left <= 0) advance(); else render();
}
function renderClock() {
  $("#p-clock").textContent = `⏱ ${mmss(elapsed())} / ~${Math.round(RUN.sess.total / 60)} min`;
}
function render() {
  const left = Math.max(0, (RUN.endAt - Date.now()) / 1000);
  $("#p-sec").textContent = Math.ceil(left);
  $("#p-ring").style.strokeDashoffset = (326.7 * (1 - left / RUN.len)).toFixed(1);
  renderClock();
}
function goWork(i) {
  RUN.i = i;
  const steps = RUN.sess.steps;
  const st = steps[i];
  const prev = steps[i - 1];
  beep(1046, 0.25);
  let full = "", light = "";
  if (prev && st.kind !== prev.kind) {
    if (st.kind === "main") { full += SAY.circuit + " "; light += SAY.circuitShort + " "; }
    // l'annonce des étirements est faite pendant le repos, sauf si on a sauté l'étape
    if (st.kind === "cool" && !RUN.explained.has(st.ex.id)) { full += `${SAY.cool} ${SAY.cool2} `; light += SAY.coolShort + " "; }
  } else if (prev && st.kind === "main" && st.round !== prev.round) {
    full += sayRound(st.round) + " "; light += sayRound(st.round) + " ";
  }
  const lastMain = steps.map((s) => s.kind).lastIndexOf("main");
  if (i === lastMain && steps.length > 3) full += SAY.last + " ";
  if (!RUN.explained.has(st.ex.id)) { RUN.explained.add(st.ex.id); full += explain(st.ex); }
  else full += st.kind === "cool" ? `${st.ex.name}.` : `${st.ex.name}. ${SAY.go}`;
  light += `${st.ex.name}.`;
  if (st.kg && st.kg.say && (prev?.ex.id !== st.ex.id)) { full += ` ${st.kg.say}`; light += ` ${st.kg.say}`; }
  talk(full, light);
  setPhase("work", st.work);
}
function advance() {
  const steps = RUN.sess.steps;
  if (RUN.phase === "ready") return goWork(RUN.i);
  if (RUN.phase === "work") {
    const st = steps[RUN.i];
    if (RUN.i >= steps.length - 1) return finishSession(true);
    if (st.rest > 0) {
      const nx = steps[RUN.i + 1];
      if (nx.kind === "cool" && st.kind !== "cool") {
        RUN.explained.add(nx.ex.id);
        talk(`${SAY.cool} ${SAY.cool2} ${explain(nx.ex)}`, `${SAY.coolShort} ${nx.ex.name}.`);
      } else if (st.kind === "cool") {
        talk(`${SAY.next} ${nx.ex.name}.`, null);
      } else if (!RUN.explained.has(nx.ex.id) && st.rest >= 12) {
        // pendant le repos, le coach explique l'exercice suivant s'il ne l'a pas encore fait
        RUN.explained.add(nx.ex.id);
        talk(`${pick(RESTS)} ${SAY.next} ${explain(nx.ex)}`, `${SAY.rest} ${nx.ex.name}.`);
      } else talk(`${pick(RESTS)} ${SAY.next} ${nx.ex.name}.${nx.kg && nx.kg.say ? " " + nx.kg.say : ""}`, `${SAY.rest} ${nx.ex.name}.`);
      return setPhase("rest", st.rest);
    }
    return goWork(RUN.i + 1);
  }
  if (RUN.phase === "rest") return goWork(RUN.i + 1);
}
function togglePause() {
  if (!RUN) return;
  if (RUN.running) {
    RUN.running = false; RUN.pausedAt = Date.now(); RUN.remaining = RUN.endAt - Date.now();
    playerCoach.pause(); $("#p-play").textContent = "▶"; Voice.stop();
    $("#p-badge").dataset.old = $("#p-badge").textContent; $("#p-badge").textContent = "En pause";
    $("#player").classList.add("paused");
    renderClock();
  } else {
    unpause(); RUN.endAt = Date.now() + RUN.remaining;
    $("#p-badge").textContent = $("#p-badge").dataset.old;
  }
}
function unpause() {
  if (!RUN.running) RUN.pausedMs += Date.now() - RUN.pausedAt;
  RUN.running = true;
  $("#player").classList.remove("paused");
  playerCoach.resume(); $("#p-play").textContent = "❚❚";
}
function jumpTo(i) {
  if (!RUN) return;
  unpause();
  goWork(clamp(i, 0, RUN.sess.steps.length - 1));
}
$("#p-play").onclick = togglePause;
$("#p-video").onclick = () => {
  if (!RUN) return;
  const st = RUN.sess.steps[RUN.i];
  const ex = RUN.phase === "rest" ? RUN.sess.steps[RUN.i + 1].ex : st.ex;
  if (RUN.running) togglePause(); // on met la séance en pause pendant la vidéo
  openVideo(ex);
};
$("#p-next").onclick = () => { if (!RUN) return; if (RUN.i >= RUN.sess.steps.length - 1) finishSession(true); else jumpTo(RUN.i + 1); };
$("#p-prev").onclick = () => { if (!RUN) return; jumpTo(RUN.phase === "rest" ? RUN.i : RUN.i - 1); };
$("#p-sound").onclick = () => {
  const order = ["full", "light", "off"];
  store.talk = order[(order.indexOf(store.talk) + 1) % 3]; save();
  $("#p-sound").textContent = TALKS[store.talk].icon;
  toast({ full: "Le coach t'explique tout", light: "Le coach parle juste un peu", off: "Coach muet (bips seulement)" }[store.talk]);
  if (store.talk === "off") Voice.stop();
};
$("#p-close").onclick = () => {
  if (!RUN) return;
  closeSheets();
  const wasRunning = RUN.running; if (wasRunning) togglePause();
  if (confirm("Arrêter la séance ?")) finishSession(false);
  else if (wasRunning) togglePause();
};
$("#btn-start").onclick = () => startSession(today);
$("#btn-shuffle").onclick = () => { newVariant(); renderHome(); };

/* ----- Liste des exercices de la séance (déjà faits / en cours / à venir) ----- */
function renderStepList() {
  const s = RUN.sess, steps = s.steps;
  const cur = RUN.phase === "rest" ? RUN.i + 1 : RUN.i;
  let html = "", head = "";
  steps.forEach((st, i) => {
    const h = st.kind === "warm" ? "🔥 Échauffement" : st.kind === "cool" ? "🙆 Étirements" : s.rounds > 1 ? `💪 Tour ${st.round}/${s.rounds}` : "💪 Exercices";
    if (h !== head) { html += `<li class="round">${h}</li>`; head = h; }
    const state = i < cur ? "done" : i === cur ? "now" : "";
    const mark = i < cur ? "✓" : i === cur ? "▶" : "";
    html += `<li class="${state}" data-i="${i}"><span class="st">${mark}</span><span class="nm">${esc(st.ex.name)}</span><span class="meta">${st.kg ? st.kg.txt + " · " : ""}${st.work} s</span></li>`;
  });
  $("#steps-list").innerHTML = html;
  $("#steps-sub").textContent = `${cur}/${steps.length} faits · ⏱ ${mmss(elapsed())} écoulées · touche un exercice pour y aller`;
}
$("#p-list").onclick = () => {
  if (!RUN) return;
  renderStepList();
  openSheet("sheet-steps");
  setTimeout(() => { const n = $("#steps-list .now"); if (n) n.scrollIntoView({ block: "center" }); }, 320);
};
$("#steps-list").onclick = (e) => {
  const li = e.target.closest("[data-i]");
  if (!li || !RUN) return;
  closeSheets();
  jumpTo(+li.dataset.i);
};

/* ================= Fin de séance & ressenti ================= */
let pendingResult = null;
function finishSession(completed) {
  clearInterval(RUN.timer);
  if (window.musicSessionStop) musicSessionStop();
  try { wakeLock && wakeLock.release(); } catch {}
  const minutes = Math.max(1, Math.round(elapsed() / 60000));
  $("#player").classList.remove("paused");
  const exDone = completed ? RUN.sess.steps.length : RUN.i;
  closeSheets();
  pendingResult = { sess: RUN.sess, minutes, completed };
  RUN = null;
  $("#player").classList.add("hidden");
  talk(completed ? `${SAY.end} ${SAY.end2}` : `${SAY.stop} ${SAY.stop2}`, completed ? SAY.end : SAY.stop);
  $("#f-title").textContent = completed ? "Séance terminée !" : "Séance arrêtée";
  $(".trophy").textContent = completed ? "🏆" : "👏";
  $("#f-sub").textContent = `${minutes} min · ${exDone} exercice${exDone > 1 ? "s" : ""} · ${focusOf(pendingResult.sess.focus).name}`;
  $("#f-reply").textContent = "";
  $$(".feel button").forEach((b) => { b.classList.remove("on"); b.disabled = false; });
  $("#f-done").classList.add("hidden");
  $("#f-skip").classList.remove("hidden");
  $("#finish").classList.remove("hidden");
}
$$(".feel button").forEach((b) => (b.onclick = () => {
  const feel = b.dataset.feel;
  $$(".feel button").forEach((x) => { x.classList.toggle("on", x === b); x.disabled = true; });
  const { sess, minutes, completed } = pendingResult;
  // le niveau change seulement dans les disciplines de cette séance
  const before = levelOf(sess.styles);
  if (feel === "facile") bumpLevels(1, sess.styles);
  if (feel === "dur") bumpLevels(-1, sess.styles);
  const after = levelOf(sess.styles), where = `en ${styleNames(sess.styles)}`;
  store.history.push({ date: new Date().toISOString(), focus: sess.focus, minutes, level: sess.level, feel, completed, ids: sess.picks.map((e) => e.id), kcal: Sante.kcalOf(sess, minutes) });
  Sante.workout(sess, minutes);
  if (sess.spec.src === "program" && store.program && (completed || minutes >= sess.duration / 2)) store.program.done++;
  const reply = feel === "facile"
    ? (after > before ? `Noté ! La prochaine fois je passe au niveau « ${LEVELS[after - 1]} » ${where} 😏` : "Tu es déjà au niveau max, respect 🫡")
    : feel === "dur"
      ? (after < before ? `Pas de souci, je baisse au niveau « ${LEVELS[after - 1]} » ${where}. L'important c'est la régularité 🫶` : "On garde ce niveau, il est fait pour toi. Ça va venir 💪")
      : "Parfait, on garde ce rythme ! 💪";
  const meal = typeof planAfterSession === "function" ? planAfterSession(store.history[store.history.length - 1].kcal || 0) : "";
  $("#f-reply").textContent = reply + (meal ? "\n\n" + meal : "");
  chatPush("bot", `📝 Séance ${focusOf(sess.focus).name} : ${FEELS[feel].label.toLowerCase()}. ${reply}`);
  pendingResult = null;
  save();
  $("#f-done").classList.remove("hidden");
  $("#f-skip").classList.add("hidden");
}));
function closeFinish() { $("#finish").classList.add("hidden"); document.body.style.overflow = ""; showView("view-today"); }
$("#f-done").onclick = closeFinish;
$("#f-skip").onclick = () => { pendingResult = null; closeFinish(); };

/* ================= Coach (discussion) ================= */
const AVOID = {
  genoux: { ids: ["lunge", "jumpsquat", "burpee", "highknees", "buttkicks", "jacks", "sidelunge", "skaters", "jumprope", "kicksquat", "bulgarian", "pistol"], txt: "on évite les fentes et les sauts pour tes genoux" },
  dos: { ids: ["goodmorning", "legraise", "burpee", "superman", "situp", "flutter", "swimmers", "dbrdl", "kbswing", "rollup", "hundred", "abwheel", "hollow"], txt: "on protège ton dos (pas de relevés de jambes, good morning ni burpees)" },
  epaules: { ids: ["pushup", "shouldertap", "burpee", "pike", "updown", "dbpress", "dblateral", "dips", "pullup", "hangknee", "handlepush", "lsit", "abwheel"], txt: "on ménage tes épaules (pompes classiques retirées)" },
  poignets: { ids: ["pushup", "kneepushup", "shouldertap", "climber", "burpee", "birddog", "pike", "updown", "donkey", "dog", "dips", "abwheel", "inchworm", "swan", "cobra"], txt: "on évite les appuis sur les mains pour tes poignets" },
  sauts: { ids: ["jacks", "jumpsquat", "burpee", "highknees", "buttkicks", "skaters", "jumprope"], txt: "zéro saut, tes voisins te remercient 🤫" },
};

const QUESTIONS = [
  { key: "goal", ask: "Quel est ton objectif principal ?",
    opts: Object.entries(GOALS).map(([v, g]) => ({ label: `${g.emoji} ${g.label}`, value: v })) },
  { key: "focus", ask: "Tu veux insister sur une partie du corps ?",
    opts: FOCUSES.map((f) => ({ label: `${FOCUS_EMOJI[f.id]} ${f.name}`, value: f.id })) },
  { key: "style", ask: "Tu préfères quel style d'entraînement ?",
    opts: STYLES.map((x) => ({ label: `${x.emoji} ${x.name}`, value: x.id })).concat([{ label: "🎲 Un peu de tout", value: "mix" }]) },
  { key: "equip", ask: "Tu as du matériel chez toi ? (haltères, kettlebell, élastique, barre de traction, roue abdo…)",
    opts: [{ label: "🙅 Rien, juste mon corps", value: "none" }, { label: "🏋️ Oui, je coche ce que j'ai", value: "@equip" }] },
  { key: "level", ask: "Et niveau sport, tu en es où en ce moment ?",
    opts: [{ label: "🐣 Débutant", value: 1 }, { label: "🚶 Je bouge un peu", value: 2 }, { label: "🏃 Régulier", value: 3 }, { label: "🏆 Très sportif", value: 4 }] },
  { key: "days", ask: "Combien de séances par semaine tu peux faire ?",
    opts: [2, 3, 4, 5].map((n) => ({ label: `${n} par semaine`, value: n })) },
  { key: "duration", ask: "Combien de temps par séance, environ ?",
    opts: DURATIONS.map((d) => ({ label: `${d} min`, value: d })) },
  { key: "sex", ask: "Pour adapter tes séances et ton alimentation : tu es…", skip: () => !!store.profile.sex,
    opts: [{ label: "👩 Une femme", value: "f" }, { label: "👨 Un homme", value: "h" }] },
  { key: "body", ask: "Écris-moi ton âge, ta taille et ton poids, par exemple « 25 ans, 178 cm, 72 kg ». Je m'en sers pour calculer tes calories et suivre tes résultats.",
    skip: () => !!(store.profile.age && store.profile.height && (store.profile.body || []).length), opts: [{ label: "⏭️ Plus tard", value: "skip" }] },
  { key: "pain", ask: "Tu as des douleurs ou des contraintes ? (genoux, dos, voisins à ne pas réveiller…)",
    opts: [{ label: "👍 Aucune", value: "none" }, { label: "🦵 Genoux", value: "genoux" }, { label: "🧍 Dos", value: "dos" }, { label: "💪 Épaules", value: "epaules" }, { label: "✋ Poignets", value: "poignets" }, { label: "🤫 Pas de sauts", value: "sauts" }] },
  { key: "weeks", ask: "Sur combien de temps tu veux ton programme ?",
    opts: [4, 8, 12].map((n) => ({ label: `${n} semaines`, value: n })) },
  { key: "extra", ask: "Une dernière précision avant que je crée ton programme ? Écris-la, sinon appuie sur « C'est tout ».",
    opts: [{ label: "✅ C'est tout", value: "done" }] },
];

const AFTER_OPTS = [
  { label: "📅 Voir ma séance du jour", value: "@home" },
  { label: "⬆️ Plus difficile", value: "@harder" },
  { label: "⬇️ Plus facile", value: "@easier" },
  { label: "🤕 J'ai mal quelque part", value: "@pain" },
];

function norm(s) { return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
const NUM = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, dix: 10, douze: 12 };

/* Comprend un message libre et en extrait des infos */
function understand(raw) {
  let t = " " + norm(raw).replace(/[’']/g, " ") + " ";
  for (const [w, n] of Object.entries(NUM)) t = t.replace(new RegExp(`\\b${w}\\b`, "g"), String(n));
  const out = { avoid: [], acks: [] };

  // douleurs / contraintes (avant les zones, pour ne pas confondre "mal au dos" et "travailler le dos")
  const hurt = "(mal|douleur|douloureu|blesse|blessure|fragile|opere|operation|tendinite|entorse|bloque)";
  if (/genou/.test(t)) out.avoid.push("genoux");
  if (new RegExp(`${hurt}.{0,25}\\bdos\\b|\\bdos\\b.{0,15}${hurt}|lombaire|hernie|sciatique|lumbago`).test(t)) out.avoid.push("dos");
  if (new RegExp(`${hurt}.{0,25}epaule|epaule.{0,15}${hurt}`).test(t)) out.avoid.push("epaules");
  if (new RegExp(`${hurt}.{0,25}poignet|poignet.{0,15}${hurt}`).test(t)) out.avoid.push("poignets");
  if (/(bruit|voisin|appart|silenc|sans saut|pas de saut|sauter pas|discret)/.test(t)) out.avoid.push("sauts");
  if (/\b(aucune?|rien|pas de douleur|pas de contrainte|tout va bien|^ ?non ?$)\b/.test(t) && !out.avoid.length) out.painNone = true;
  if (/(poitrine|malaise|vertige|cardiaque|coeur)/.test(t)) out.medical = true;

  // matériel
  out.equip = [];
  const EQ_WORDS = {
    halteres: /haltere|dumbbell/, kettlebell: /kettle/, barbell: /barre (olympique|de muscu|droite|chargee)|disques|barbell/,
    medball: /medecine.?ball|medicine|slam ?ball|wall ?ball/, gilet: /gilet/, chevilles: /lests?( de| aux| pour)? chevilles?|chevillere/,
    elastique: /elastique|bande de resistance/, minibande: /mini.?band/, trx: /\btrx\b|sangles?/,
    barre: /barre (de |a )?traction|barre de porte|\btractions?\b/, poignees: /poignees? (de|pour|a) pompe|planche (de|a|pour) pompe|parallette/,
    roue: /\broue\b|ab wheel|roulette/, swissball: /swiss|ballon de (gym|pilates)|fitball/, step: /\bstep\b/,
    corde: /corde/, banc: /\bbanc\b|chaise/, bancmuscu: /banc (de )?(muscu|musculation|developpe)/, rouleau: /rouleau|foam/,
  };
  for (const [id, re] of Object.entries(EQ_WORDS)) if (re.test(t)) out.equip.push(id);
  if (out.equip.includes("bancmuscu")) out.equip = out.equip.filter((id) => id !== "banc");
  if (out.equip.includes("barbell") || out.equip.includes("barre")) out.equip = out.equip.filter((id) => id !== "barre" || /traction|porte/.test(t));
  if (/(pas de|sans|aucun) materiel/.test(t)) out.noEquip = true;
  if (out.equip.length && /(n ?ai plus|plus de|vendu|perdu|casse|enleve|retire|supprime)/.test(t)) { out.unequip = out.equip; out.equip = []; }
  // poids : « des haltères de 4, 8 et 12 kg »
  if (out.equip.length && /(kg|kilo)/.test(t)) {
    const nums = (t.replace(/(\d+),(\d)/g, "$1.$2").match(/\b\d+(\.\d+)?(?![\d.])(?!\s*(min|minutes|mn|semaines?|sem|fois|jours?|seances?|mois|x)\b)/g) || []).map(Number).filter((n) => n > 0 && n <= 300);
    const item = out.equip.find((id) => EQUIPMENT.find((q) => q.id === id)?.weights);
    if (item && nums.length) out.weights = { id: item, list: nums };
  }
  // style
  out.styles = [];
  if (/pilate/.test(t)) out.styles.push("pilates");
  if (/callisth|street ?work/.test(t)) out.styles.push("calis");
  if (/poids du corps/.test(t)) out.styles.push("pdc");
  if (/hiit|tabata|fractionne/.test(t)) out.styles.push("hiit");
  if (/musculation|\bmuscu\b/.test(t) && !/banc (de )?muscu/.test(t)) out.styles.push("muscu");
  if (/(un peu de tout|de tout|melange|varie)/.test(t)) out.styles.push("mix");
  out.addStyle = /(ajoute|aussi|en plus|egalement)/.test(t);

  // objectif
  // (les kilos et les poids du matériel ne sont pas un objectif de perte de poids)
  const tg = out.equip.length || out.unequip ? t.replace(/poids|\d+(\.\d+)?\s*(kg|kilos?)/g, "") : t.replace(/poids du corps/g, "");
  if (/(maigr|perdre|perte|poids|kilo|graisse|seche|mincir|affiner|bide|gras)/.test(tg)) out.goal = "perte";
  else if (/(muscl|masse|prise de|gonfl|costaud|force|plus fort|baraqu)/.test(t)) out.goal = "muscle";
  else if (/(endurance|souffle|courir|course|marathon|essouffl|footing|foot\b|tenir plus)/.test(t)) out.goal = "endurance";
  else if (/(tonif|raffermir|dessin|galb|sculpt)/.test(t)) out.goal = "tonifier";
  else if (/(remettre|reprendre|reprise|bouger|sante|sedentaire|forme)/.test(t)) out.goal = "forme";

  // zone
  const backPain = out.avoid.includes("dos");
  if (/(ventre|abdo|tablette|gainage|bide|poignees d amour)/.test(t)) out.focus = "abdos";
  else if (/(jambe|cuisse|fesse|fessier|mollet)/.test(t)) out.focus = "jambes";
  else if (/(bras|pec|pectoraux|biceps|triceps|torse|haut du corps|epaules)/.test(t) && !out.avoid.includes("epaules")) out.focus = "haut";
  else if (/\bdos\b|posture/.test(t) && !backPain) out.focus = "dos";
  else if (/(tout le corps|full|global|complet)/.test(t)) out.focus = "full";
  else if (/cardio/.test(t)) out.focus = "cardio";

  // niveau
  if (/(debutant|jamais|zero|pas sportif|pas du tout|nul|commence|rouille)/.test(t)) out.level = 1;
  else if (/(1 peu|parfois|de temps en temps|moyen)/.test(t)) out.level = 2;
  else if (/(regulier|regulierement|souvent|intermediaire)/.test(t)) out.level = 3;
  else if (/(tres sportif|confirme|tous les jours|athlete|competition|expert)/.test(t)) out.level = 4;

  // niveau dans une discipline : « niveau 4 en pilates », « débutant en callisthénie »
  const lw = /\b(debutant|facile|intermediaire|confirme|athlete|expert)\b|niveau (\d)/.exec(t);
  if (lw && out.styles.length && !/(passe au|passer au|change|bascule|veux faire)/.test(t)) {
    const v = lw[2] ? clamp(+lw[2], 1, 5) : { debutant: 1, facile: 2, intermediaire: 3, confirme: 4, athlete: 5, expert: 5 }[lw[1]];
    out.styleLevels = {};
    out.styles.forEach((id) => { if (id !== "mix") out.styleLevels[id] = v; });
    out.styles = []; delete out.level;
  }
  // format de séance
  if (/(sans (me )?repet|pas de repet|aucune repet|tous differents|exercices? differents?)/.test(t)) out.format = "varie";
  else if (/(circuit|plusieurs tours|en tours|avec (des )?repet)/.test(t)) out.format = "tours";

  // chiffres
  let m;
  if ((m = t.match(/(\d)\s*(?:fois|jours?|x)\b/) || t.match(/([2-6])\s*seances?\b/))) out.days = clamp(+m[1], 1, 6);
  if ((m = t.match(/(\d{1,2})\s*(min|minutes|mn)\b/))) out.duration = DURATIONS.reduce((a, b) => Math.abs(b - m[1]) < Math.abs(a - m[1]) ? b : a);
  else if (/(1 heure|1h\b)/.test(t)) out.duration = 45;
  else if (/demi.?heure/.test(t)) out.duration = 30;
  if ((m = t.match(/(\d{1,2})\s*(semaines?|sem)\b/))) out.weeks = clamp(+m[1], 2, 16);
  else if ((m = t.match(/(\d{1,2})\s*mois\b/))) out.weeks = clamp(+m[1] * 4, 2, 16);
  else if (/(ete|vacances|plage|maillot)/.test(t)) { out.weeks = 8; out.acks.push("L'objectif plage, j'adore 🏖️"); }

  // difficulté
  if (/(plus dur|plus difficile|trop facile|plus intense)/.test(t)) out.harder = true;
  if (/(plus facile|trop dur|trop difficile|moins intense|epuise|creve)/.test(t)) out.easier = true;

  // conseils généraux
  if (/courbature/.test(t)) out.tip = "Les courbatures c'est normal au début 😅 Bois bien, étire-toi doucement et fais une séance légère : bouger aide à récupérer.";
  else if (/(manger|alimentation|nourriture|proteine|regime|repas)/.test(t)) out.tip = "Côté assiette : des légumes à chaque repas, des protéines (œufs, poisson, viande, légumineuses), de l'eau, et pas trop de sucre. Pas besoin de régime extrême 😉";
  else if (/(motivation|motive|flemme|envie)/.test(t)) out.tip = "La flemme arrive à tout le monde ! Astuce : mets ta tenue et lance juste l'échauffement. Une fois lancé, le plus dur est fait 🔥";
  else if (/(sommeil|dormir|dors)/.test(t)) out.tip = "Le sommeil c'est là que les muscles se reconstruisent 😴 Vise 8 h par nuit, c'est aussi important que l'entraînement.";
  else if (/(\beau\b|boire|hydrat)/.test(t)) out.tip = "Bois avant, pendant et après la séance, par petites gorgées 💧";
  else if (/(echauff|etire|etirement)/.test(t)) out.tip = "Chaque séance commence par 3 mouvements d'échauffement et finit par 3 étirements, c'est prévu 👍";
  return out;
}

function chatPush(who, text) {
  store.chat.log.push({ who, text });
  if (store.chat.log.length > 120) store.chat.log.splice(0, store.chat.log.length - 120);
  save();
  if ($("#view-coach").classList.contains("active")) appendMsg(who, text);
}
function appendMsg(who, text) {
  const d = document.createElement("div");
  d.className = "msg " + who;
  d.textContent = text;
  $("#chat").appendChild(d);
  d.scrollIntoView({ block: "end", behavior: "smooth" });
}
function botSay(lines, then) {
  const arr = [].concat(lines).filter(Boolean);
  let i = 0;
  const typing = document.createElement("div");
  typing.className = "msg bot typing"; typing.textContent = "…";
  setQuick([]);
  const next = () => {
    if (i >= arr.length) { typing.remove(); then && then(); return; }
    $("#chat").appendChild(typing);
    typing.scrollIntoView({ block: "end", behavior: "smooth" });
    setTimeout(() => { typing.remove(); chatPush("bot", arr[i++]); next(); }, 450 + Math.min(700, arr[i].length * 8));
  };
  next();
}
function setQuick(opts) {
  $("#quick").innerHTML = opts.map((o, i) => `<button class="chip" data-i="${i}">${esc(o.label)}</button>`).join("");
  $("#quick").onclick = (e) => { const b = e.target.closest("[data-i]"); if (b) onAnswer(opts[+b.dataset.i]); };
}

function currentQ() {
  const a = store.chat.answers;
  return QUESTIONS.find((q) => a[q.key] === undefined && !(q.skip && q.skip()));
}
function askNext() {
  const st = store.chat.stage;
  if (st === "done") { setQuick(AFTER_OPTS); return; }
  if (st === "painUpdate") { setQuick(QUESTIONS.find((q) => q.key === "pain").opts.slice(1)); return; }
  const q = currentQ();
  if (!q) return finishProgram();
  botSay(q.ask, () => setQuick(q.opts));
}

function applyUnderstanding(u) {
  const a = store.chat.answers;
  const acks = [...u.acks];
  for (const k of ["goal", "focus", "level", "days", "duration", "weeks"]) {
    if (u[k] !== undefined) a[k] = u[k];
  }
  if (u.goal) acks.push(`Objectif « ${GOALS[u.goal].label} » ${GOALS[u.goal].emoji}`);
  if (u.focus) acks.push(`on insiste sur : ${focusOf(u.focus).name.toLowerCase()}`);
  if (u.days) acks.push(`${u.days} séances par semaine`);
  if (u.duration) acks.push(`${u.duration} min par séance`);
  if (u.weeks) acks.push(`programme sur ${u.weeks} semaines`);
  if (u.equip.length) {
    u.equip.forEach(addEquipment);
    a.equip = true;
    acks.push(`matériel enregistré : ${u.equip.map((id) => eqOf(id).name.toLowerCase()).join(", ")}`);
  } else if (u.noEquip) { a.equip = true; store.gearMode = "off"; acks.push("pas de matériel, tout au poids du corps"); }
  if (u.unequip) {
    u.unequip.forEach((id) => { const i = store.equipment.indexOf(id); if (i >= 0) store.equipment.splice(i, 1); });
    acks.push(`je retire de ton matériel : ${u.unequip.map((id) => eqOf(id).name.toLowerCase()).join(", ")}`);
  }
  if (u.weights) {
    const list = store.weights[u.weights.id] || (store.weights[u.weights.id] = []);
    u.weights.list.forEach((k) => { if (!list.includes(k)) list.push(k); });
    acks.push(`poids notés : ${list.slice().sort((x, y) => x - y).map(fmtKg).join(", ")} kg`);
  }
  if (u.styleLevels) {
    a.styleLevels = { ...(a.styleLevels || {}), ...u.styleLevels };
    Object.entries(u.styleLevels).forEach(([id, v]) => { setLevels(v, [id]); acks.push(`niveau « ${LEVELS[v - 1]} » en ${styleNames([id])}`); });
  }
  if (u.format) { store.format = u.format; acks.push(u.format === "varie" ? "que des exercices différents dans tes séances" : "séances en circuit répété"); }
  if (u.styles.length) {
    // le style se change pour de bon en le disant au coach (Personnaliser ne change que la séance du jour)
    let ns = u.styles.includes("mix") ? ["pdc", "calis", "pilates", "hiit"].concat(store.equipment.length ? ["muscu"] : []) : u.styles.slice();
    if (u.addStyle && !u.styles.includes("mix")) ns = [...new Set(store.styles.concat(ns))];
    store.styles = ns;
    if (store.today) store.today.styles = null;
    a.style = true;
    acks.push(`style enregistré pour toutes tes séances : ${styleNames(ns)}`);
  }
  u.avoid.forEach((p) => {
    AVOID[p].ids.forEach((id) => { if (!store.profile.avoid.includes(id)) store.profile.avoid.push(id); });
    acks.push(AVOID[p].txt);
  });
  if (u.avoid.length || u.painNone) a.pain = a.pain || true;
  return acks;
}

function onAnswer(opt) {
  const st = store.chat.stage;
  chatPush("me", opt.label);
  if (opt.value === "@home") { showView("view-home"); return; }
  if (opt.value === "@harder" || opt.value === "@easier") {
    bumpLevels(opt.value === "@harder" ? 1 : -1); save();
    return botSay(`C'est noté, niveau « ${LEVELS[store.level - 1]} » pour tes prochaines séances ${opt.value === "@harder" ? "😤" : "🫶"}`, askNext);
  }
  if (opt.value === "@pain") { store.chat.stage = "painUpdate"; save(); return botSay("Aïe 😬 Où ça ?", askNext); }
  if (st === "painUpdate") {
    store.chat.stage = "done";
    AVOID[opt.value].ids.forEach((id) => { if (!store.profile.avoid.includes(id)) store.profile.avoid.push(id); });
    save(); renderCoachCard();
    return botSay([`OK, ${AVOID[opt.value].txt}. J'ai adapté tes séances.`, "Si la douleur est forte ou dure plusieurs jours, demande l'avis d'un médecin 🩺"], askNext);
  }
  const q = currentQ();
  if (!q) return askNext();
  const a = store.chat.answers;
  let ack = "";
  if (q.key === "pain") {
    a.pain = true;
    if (opt.value !== "none") {
      AVOID[opt.value].ids.forEach((id) => { if (!store.profile.avoid.includes(id)) store.profile.avoid.push(id); });
      ack = `Noté : ${AVOID[opt.value].txt}.`;
    } else ack = "Super, aucune contrainte 👍";
  } else if (q.key === "style") {
    a.style = true;
    store.styles = opt.value === "mix" ? ["pdc", "calis", "pilates", "hiit"].concat(store.equipment.length ? ["muscu"] : []) : [opt.value];
    ack = opt.value === "mix" ? "Parfait, je varie les plaisirs 🎲"
      : opt.value === "muscu" ? "Top ! Coche ton matériel juste après, je m'en servirai 🏋️"
      : `Va pour ${STYLES.find((x) => x.id === opt.value).name.toLowerCase()} 👌`;
  } else if (q.key === "equip") {
    a.equip = true;
    if (opt.value === "@equip") {
      if (store.gearMode === "off") store.gearMode = "focus";
      openSheet("sheet-gear");
      ack = "Coche ton matériel et les poids que tu as dans le panneau qui s'ouvre. Je construis ton programme autour, et tu peux le modifier quand tu veux avec le bouton 🏋️ de l'accueil.";
    } else { store.gearMode = "off"; ack = "Pas de souci, tout au poids du corps 💪"; }
  } else if (q.key === "extra") {
    a.extra = true;
  } else if (q.key === "body") {
    a.body = true; ack = "Pas de souci, tu pourras les ajouter dans le Profil.";
  } else {
    if (q.key === "sex") store.profile.sex = opt.value;
    a[q.key] = opt.value;
    ack = {
      goal: { perte: "Top ! On va mélanger cardio et renforcement pour brûler un max 🔥", muscle: "Let's go ! Plus d'effort, plus de récup, et ça va pousser 💪", endurance: "Parfait, on va travailler ton souffle 🫁", tonifier: "Bien vu, on va dessiner tout ça ✨", forme: "Excellent choix, on y va progressivement 🙂" }[opt.value],
      focus: `Ok, ${focusOf(opt.value).name.toLowerCase()} en priorité.`,
      level: opt.value <= 1 ? "Pas de stress, tout le monde commence quelque part 🐣" : "Bien, je calibre le niveau en conséquence.",
      days: opt.value >= 5 ? "Motivé ! Je garde des séances variées pour que ton corps récupère." : "C'est un bon rythme pour progresser.",
      duration: "Noté !",
      sex: "Merci, c'est noté.",
      weeks: "Parfait.",
    }[q.key] || "";
  }
  save();
  botSay(ack, askNext);
}

function onFreeText(text, again) {
  if (!again) chatPush("me", text);
  const u = understand(text);
  const st = store.chat.stage;
  const lines = [];
  if (u.medical) lines.push("⚠️ Si tu as une douleur à la poitrine, un malaise ou des vertiges, arrête-toi et consulte un médecin. Ta santé passe avant tout.");

  if (st === "done" || st === "painUpdate") {
    store.chat.stage = "done";
    // une question (« comment faire des pompes », « mes calories »…) : on répond sans toucher au programme
    const know = Savoir.answer(text);
    const wantsChange = /(je veux|j aimerais|je voudrais|passe|passer|change|mets|plus de|moins de|ajoute|fois par|par semaine|\bmin\b|minutes|plus dur|plus facile|trop dur|trop facile|niveau|j ai mal|douleur|materiel|j ai des|je n ai)/.test(norm(text).replace(/[’']/g, " "));
    if (know && (know.act || !wantsChange)) {
      lines.push(...know.lines);
      save(); renderCoachCard();
      return botSay(lines, askNext);
    }
    if (know) u.tip = know.lines.join("\n");
    if (u.tip) { delete u.focus; delete u.goal; } // une question (courbatures…) ne change pas le programme
    const before = JSON.stringify(store.chat.answers);
    const acks = applyUnderstanding(u);
    if (u.harder) { bumpLevels(1); acks.push(`niveau monté à « ${LEVELS[store.level - 1]} »`); }
    if (u.easier) { bumpLevels(-1); acks.push(`niveau baissé à « ${LEVELS[store.level - 1]} »`); }
    const changed = before !== JSON.stringify(store.chat.answers);
    if (changed) rebuildProgram();
    if (acks.length) lines.push("C'est noté : " + acks.join(", ") + ". J'ai mis à jour ton programme ✅");
    if (acks.length) prefsChanged = true;
    if (u.tip) lines.push(u.tip);
    if (!acks.length && !u.tip && !u.medical) {
      store.profile.notes.push(text);
      lines.push("Je garde ça en tête 📝 Tu peux me dire par exemple : « 4 séances par semaine », « 30 min », « j'ai mal au genou », « plus difficile », « je passe au pilates », « débutant en callisthénie », « que des exercices différents », « j'ai des haltères de 4 et 8 kg », ou me poser une question sur les courbatures, l'alimentation, la motivation…");
    }
    save(); renderCoachCard();
    return botSay(lines, askNext);
  }

  // pendant le bilan
  const q = currentQ();
  if (q && q.key === "body") {
    const t = norm(text).replace(",", ".");
    const age = t.match(/(\d{2})\s*ans/), cm = t.match(/(1\d{2}|2[0-2]\d)\s*(cm)?/), kg = t.match(/(\d{2,3}(?:\.\d)?)\s*(kg|kilo)/), m = t.match(/1[ .m]([5-9]\d)\b/);
    if (age) store.profile.age = +age[1];
    if (cm && (!kg || cm[1] !== kg[1])) store.profile.height = +cm[1]; else if (m) store.profile.height = 100 + +m[1];
    if (kg) addWeight(parseFloat(kg[1]));
    save();
    const miss = [!store.profile.age && "ton âge", !store.profile.height && "ta taille", !(store.profile.body || []).length && "ton poids"].filter(Boolean);
    if (miss.length) return botSay(`Il me manque ${miss.join(", ")}. Par exemple : « 25 ans, 178 cm, 72 kg ».`, () => setQuick(q.opts));
    store.chat.answers.body = true; save();
    return botSay("Merci, c'est noté 👍", askNext);
  }
  const acks = applyUnderstanding(u);
  if (q && q.key === "extra") {
    store.chat.answers.extra = true;
    if (!acks.length && !u.tip) store.profile.notes.push(text);
  }
  if (q && q.key === "pain" && store.chat.answers.pain === undefined && /\b(non|nan|rien|aucune?)\b/.test(norm(text))) store.chat.answers.pain = true;
  if (acks.length) lines.push("Compris : " + acks.join(", ") + " 👍");
  if (u.tip) lines.push(u.tip);
  const answered = q && store.chat.answers[q.key] !== undefined;
  const know = !answered && !acks.length && !u.tip ? Savoir.answer(text) : null;
  if (know) lines.push(...know.lines, "On reprend ton bilan 👇");
  else if (!answered && !acks.length && !u.tip) lines.push("Hmm, je n'ai pas tout compris 🤔 Choisis une réponse ci-dessous ou reformule.");
  save();
  botSay(lines, askNext);
}

function rebuildProgram(noLink) {
  const a = store.chat.answers;
  const done = store.program ? store.program.done : 0;
  const created = store.program ? store.program.created : null;
  store.program = makeProgram(a);
  store.program.done = Math.min(done, store.program.sessions.length);
  if (created) store.program.created = created;
  if (!noLink && store.chat.stage === "done" && typeof linkFromSport === "function") linkFromSport();
}
function makeProgram(a) {
  const goal = a.goal || "forme", focus = a.focus || "full";
  const days = clamp(a.days || 3, 1, 6), weeks = a.weeks || 8;
  const other = focus === "haut" ? "jambes" : "haut";
  const patterns = {
    perte: ["cardio", "full", focus, "cardio", "full", focus],
    muscle: focus === "full" || focus === "cardio" ? ["haut", "jambes", "abdos", "haut", "jambes", "dos"] : [focus, "full", other, focus, "abdos", focus],
    endurance: ["cardio", "full", "cardio", "jambes", "cardio", "full"],
    tonifier: [focus, "abdos", "full", focus, "jambes", "haut"],
    forme: ["full", "dos", focus, "cardio", "abdos", "full"],
  };
  const week = patterns[goal].slice(0, days);
  const sessions = [];
  for (let w = 1; w <= weeks; w++) week.forEach((f) => sessions.push({ focus: f, week: w }));
  return { goal, focus, days, weeks, duration: a.duration || 20, sessions, done: 0, created: dayKey() };
}
function finishProgram() {
  const a = store.chat.answers;
  if (a.level) { setLevels(a.level); Object.entries(a.styleLevels || {}).forEach(([id, v]) => setLevels(v, [id])); }
  store.program = null;
  rebuildProgram(true);
  store.program.done = 0;
  store.today = null;
  store.homeMode = "program";
  store.duration = store.program.duration;
  store.chat.stage = "done";
  save();
  const link = typeof linkFromSport === "function" ? linkFromSport() : null;
  renderCoachCard();
  const pr = store.program;
  const weekList = pr.sessions.filter((s) => s.week === 1).map((s) => `${FOCUS_EMOJI[s.focus]} ${focusOf(s.focus).name}`).join("\n");
  botSay([
    "Je crée ton programme… 🛠️",
    `Voilà ! ${pr.weeks} semaines, ${pr.days} séances de ${pr.duration} min par semaine, objectif ${GOALS[pr.goal].label.toLowerCase()} ${GOALS[pr.goal].emoji}`,
    `Ta semaine type :\n${weekList}`,
    `Style : ${styleNames(store.styles)}\nMatériel : ${gearSummary()}${store.equipment.length && store.gearMode !== "off" ? "\nTes séances sont construites autour de ce matériel, avec la charge conseillée à chaque exercice." : ""}\nChaque séance commence par des échauffements et finit par des étirements choisis pour les muscles travaillés.`,
    `J'augmente la difficulté petit à petit, et je m'adapte à ton ressenti après chaque séance. Ta première séance t'attend dans l'onglet « Aujourd'hui » 💪`,
    link && `🥗 ${link.msg}${link.miss && link.miss.length ? `\n⚠️ Pour des calories précises, complète ${link.miss.join(", ")} dans le Profil.` : ""}\nTes séances et ton alimentation sont reliées : les jours de séance tu manges plus, et chaque semaine je fais le bilan des deux. Tout est dans « 🎯 Mon plan » en haut de l'onglet Coach.`,
    "Tu peux m'écrire à tout moment pour ajuster : « plus difficile », « 4 fois par semaine », « j'ai mal au genou »…",
  ], () => { renderPlanCard(); askNext(); });
}

function renderCoachCard() {
  const pr = store.program;
  const el = $("#program-card");
  if (!pr) { el.innerHTML = ""; return; }
  const pct = Math.round((pr.done / pr.sessions.length) * 100);
  const curWeek = pr.sessions[Math.min(pr.done, pr.sessions.length - 1)].week;
  let weeks = "";
  for (let w = 1; w <= pr.weeks; w++) {
    const ss = pr.sessions.map((s, i) => ({ ...s, i })).filter((s) => s.week === w);
    weeks += `<div class="week"><span>Semaine ${w}</span>${ss.map((s) => `<div class="dot ${s.i < pr.done ? "done" : s.i === pr.done ? "next" : ""}" title="${focusOf(s.focus).name}">${FOCUS_EMOJI[s.focus]}</div>`).join("")}</div>`;
  }
  const av = store.profile.avoid.map((id) => byId(id)?.name).filter(Boolean);
  el.innerHTML = `<div class="prog">
    <span class="tag">${GOALS[pr.goal].emoji} ${GOALS[pr.goal].label}</span>
    <h2>Semaine ${curWeek} sur ${pr.weeks}</h2>
    <p class="sub">${pr.days} séances/semaine · ${pr.duration} min · ${store.format === "varie" ? "que des exercices différents" : "en circuit"}</p>
    <div class="bar"><div style="width:${pct}%"></div></div>
    <p class="sub">${pr.done}/${pr.sessions.length} séances faites</p>
    <div class="weeks">${weeks}</div>
    <div class="prog-gear">
      <p><b>Style :</b> ${styleNames(store.styles)} <span class="muted">· pour le changer, dis-le moi</span></p>
      <p><b>Niveau :</b> ${STYLES.map((s) => `${s.emoji} ${LEVELS[store.levels[s.id] - 1].toLowerCase()}`).join(" · ")}</p>
      <p><b>Matériel :</b> ${gearSummary()}</p>
      <button class="btn-small ghost" data-open="sheet-gear">🏋️ Modifier mon matériel</button>
    </div>
    ${av.length ? `<p class="avoid">Exercices évités : ${av.join(", ")}</p>` : ""}
  </div>`;
}

function renderCoach() {
  renderCoachCard();
  if (typeof renderPlanCard === "function") renderPlanCard();
  const chat = $("#chat");
  chat.innerHTML = "";
  store.chat.log.forEach((m) => appendMsg(m.who, m.text));
  if (!store.chat.log.length) return startInterview();
  // la question en cours a déjà été posée : on remet juste les boutons de réponse
  const st = store.chat.stage;
  if (st === "done" || st === "painUpdate") return askNext();
  const q = currentQ();
  if (q) setQuick(q.opts); else finishProgram();
}
function startInterview() {
  store.chat = { log: [], answers: {}, stage: "interview" };
  save();
  $("#chat").innerHTML = "";
  botSay([
    "Salut ! Je suis ton coach 🧑‍🏫",
    "Je vais te poser quelques questions pour te créer un programme vraiment adapté à toi.",
    "Tu peux répondre avec les boutons, ou m'écrire librement. Par exemple : « je veux perdre du ventre, 3 fois par semaine, 20 min, mais j'ai mal au genou ».",
  ], askNext);
}
$("#coach-restart").onclick = () => {
  if (typeof coachMode !== "undefined" && coachMode === "diet") { if (!nutriSt().start || confirm("Refaire ton bilan diététique ? Ton programme actuel sera remplacé.")) dStart(); return; }
  if (store.program && !confirm("Refaire le bilan ? Ton programme actuel sera remplacé à la fin.")) return;
  store.profile.avoid = [];
  startInterview();
};
$("#composer").onsubmit = (e) => {
  e.preventDefault();
  const v = $("#chat-input").value.trim();
  if (!v) return;
  $("#chat-input").value = "";
  onFreeText(v);
};

/* ================= Démarrage ================= */
renderCoachPicks();
showView("view-home");
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
