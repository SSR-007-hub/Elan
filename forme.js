/* Élan — récupération : carte des muscles, sommeil et forme du jour.
   store.forme[jour] = { h: heures de sommeil, f: ressenti 1 à 4, full: garder la séance normale }
   store.sore[jour] = muscles courbaturés signalés ce jour-là */

/* ================= FATIGUE DES MUSCLES ================= */
const MUSCLES = { // rec = heures pour récupérer d'une grosse séance
  pectoraux: { n: "Pectoraux", rec: 60, z: "haut" }, "épaules": { n: "Épaules", rec: 48, z: "haut" }, bras: { n: "Bras", rec: 44, z: "haut" },
  abdos: { n: "Abdos", rec: 36, z: "abdos" }, dos: { n: "Dos", rec: 60, z: "dos" }, hanches: { n: "Hanches", rec: 44, z: "jambes" },
  fessiers: { n: "Fessiers", rec: 60, z: "jambes" }, cuisses: { n: "Cuisses", rec: 60, z: "jambes" }, ischios: { n: "Ischios", rec: 60, z: "jambes" }, mollets: { n: "Mollets", rec: 40, z: "jambes" },
};
const RUN_MUSCLES = { mollets: 0.9, cuisses: 0.8, ischios: 0.7, fessiers: 0.5, hanches: 0.4 };
const FEEL_LOAD = { facile: 0.75, bien: 1, dur: 1.3 };

/* part de chaque muscle dans un exercice : le premier cité travaille le plus */
function muscleShare(e) {
  if (/tout le corps/i.test(e.muscles)) return { cuisses: 0.6, "épaules": 0.6, dos: 0.5, abdos: 0.6 };
  const L = Object.keys(MUSCLES).map((m) => [m, String(e.muscles || "").search(MUSCLE_RE[m])]).filter((x) => x[1] >= 0).sort((a, b) => a[1] - b[1]);
  return Object.fromEntries(L.map(([m], i) => [m, [1, 0.6, 0.45][i] || 0.35]));
}
/* ce qu'une séance ou un run demande à chaque muscle (1 = grosse séance) */
function sessionLoad(h) {
  const out = {}, feel = FEEL_LOAD[h.feel] || 1;
  if (h.run) {
    const k = clamp(h.run.km / 9, 0.25, 1.4) * feel * ((RUN_TYPES[h.run.type] || {}).hard ? 1.2 : 1);
    Object.entries(RUN_MUSCLES).forEach(([m, w]) => (out[m] = w * k));
    return out;
  }
  const ex = (h.ids || []).map(byId).filter(Boolean), k = clamp((h.minutes || 0) / 25, 0.1, 1.6) * feel * (0.8 + 0.08 * (h.level || 2));
  if (!ex.length) (FOCUS_MUSCLES[h.focus] || []).forEach((m) => { if (MUSCLES[m]) out[m] = 0.7 * k; });
  ex.forEach((e) => Object.entries(muscleShare(e)).forEach(([m, w]) => (out[m] = (out[m] || 0) + (w * k) / ex.length)));
  return out;
}
/* fatigue de 0 (prêt) à 100 (très fatigué) pour chaque muscle */
function muscleState(now = new Date()) {
  const S = Object.fromEntries(Object.keys(MUSCLES).map((m) => [m, { v: 0, last: null, sore: false }]));
  store.history.forEach((h) => {
    const age = Math.max(0, (now - new Date(h.date)) / 36e5); if (age > 24 * 60) return;
    Object.entries(sessionLoad(h)).forEach(([m, w]) => {
      if (!S[m]) return;
      if (w >= 0.15) S[m].last = h.date;
      S[m].v += Math.min(1.2, w * 1.25) * Math.max(0, 1 - age / MUSCLES[m].rec) * 100;
    });
  });
  const so = store.sore || {}, y = new Date(now); y.setDate(y.getDate() - 1);
  (so[dayKey(y)] || []).forEach((m) => { if (S[m]) S[m].v = Math.max(S[m].v, 45); });
  (so[dayKey(now)] || []).forEach((m) => { if (S[m]) { S[m].v = Math.max(S[m].v, 80); S[m].sore = true; } });
  Object.values(S).forEach((x) => (x.v = Math.round(Math.min(100, x.v))));
  return S;
}
/* valeur stable toute la journée : la séance proposée ne change pas d'heure en heure */
const stateOfDay = () => muscleState(new Date(dayKey() + "T12:00"));
function tiredMuscles() {
  return Object.entries(stateOfDay()).filter(([, x]) => x.v >= 60).map(([m]) => m);
}
function focusFatigue(focus, S = stateOfDay()) {
  const L = (FOCUS_MUSCLES[focus] || []).filter((m) => S[m]);
  return L.length ? L.reduce((a, m) => a + S[m].v, 0) / L.length : 0;
}
const mLevel = (v) => (v >= 60 ? { c: "var(--m3)", t: "Fatigué" } : v >= 25 ? { c: "var(--m2)", t: "Récupère" } : { c: "var(--m1)", t: "Prêt" });
/* heures avant d'être prêt */
function readyIn(m) {
  for (let h = 0; h <= 96; h += 3) { if (muscleState(new Date(Date.now() + h * 36e5))[m].v < 25) return h; }
  return 96;
}

/* ---------- dessin : une moitié du corps, l'autre en miroir ---------- */
const BODY = "M60 30H66L67 37C74 41 84 41 90 48C95 54 95 65 96 75C98 85 101 93 102 103C103 111 105 116 105 122C105 128 99 129 97 123C96 117 95 110 92 102C89 94 87 86 85 77L83 67C83 79 80 88 80 98C80 106 84 114 85 124C87 142 83 156 80 169C83 181 80 195 76 211L75 226C80 230 81 235 76 236H66C64 229 67 220 66 210C63 196 63 182 66 169C65 152 62 139 60 127Z";
const DELT = "M76 43C86 42 93 49 93 62C88 63 84 58 82 52C80 48 78 46 76 43Z";
const ARM = "M85 63C90 63 93 67 94 74C95 81 95 87 92 89C88 87 86 79 84.5 71ZM92.5 91C96 91 98 97 100 105C101 110 101 115 99 117C96 112 93 102 91.5 95Z";
const FRONT = {
  "épaules": DELT, bras: ARM,
  pectoraux: "M61 47C68 44 76 45 80 51C83 57 82 64 77 67C71 69.5 64 68.5 61 65Z",
  abdos: "M61 70H70.5V79H61ZM61 81H70.5V90H61ZM61 92H70.5V101H61ZM61 103H70C68 111 65 117 61 121ZM73 71C78 70 81 68 81 71C80 81 77 88 77 98C76 104 75 107 72.5 110C73 98 74 84 73 71Z",
  hanches: "M71 115C75 111 78 107 80.5 109C83 113 84 118 84 122C79 124 74 121 71 115ZM61 127C64 131 66 139 67 149C64 143 62 135 61 127Z",
  cuisses: "M66 119C71 125 79 127 84 126C85 142 82 155 78 165C75 168 70 168 68 164C70 148 69 133 66 119Z",
  mollets: "M68 173C72 171 77 172 79 176C81 187 78 199 74 210H69C67 197 66 185 68 173Z",
};
const BACK = {
  "épaules": DELT, bras: ARM,
  dos: "M61 35C65 40 69 43 75 45C80 50 82 58 81.5 66C80 78 77 88 72.5 96C68 92 63 90 61 90ZM61 93C65 93 70 96 72 100C73 104 72 107 71 109C67 108 63 109 61 111Z",
  fessiers: "M61 113C67 109 76 108 80.5 112C86 119 84 128 78 131C71 134 64 132 61 127Z",
  ischios: "M64 135C70 137 78 136 83.5 132C84 145 82 157 78 166C74 168 70 168 67 165C67 153 65 143 64 135Z",
  mollets: "M67 172C72 169 77 171 79.5 176C81 187 78 195 74 201C70 200 67 195 66 187C65 181 66 175 67 172Z",
};
function bodySVG(S, parts, label) {
  const half = (t) => `<g ${t}><path class="b-base" d="${BODY}"/>${Object.entries(parts).map(([m, d]) => `<path class="b-m" data-muscle="${m}" style="fill:${mLevel(S[m].v).c}" d="${d}"/>`).join("")}</g>`;
  return `<svg viewBox="12 0 96 240" role="img" aria-label="${label}"><ellipse class="b-base" cx="60" cy="17" rx="11" ry="14"/>${half("")}${half('transform="translate(120 0) scale(-1 1)"')}</svg>`;
}
let mSel = null; // muscle choisi sur la carte
function ago(d) {
  const n = Math.round((new Date(dayKey() + "T12:00") - new Date(dayKey(new Date(d)) + "T12:00")) / 864e5);
  return n <= 0 ? "aujourd'hui" : n === 1 ? "hier" : `il y a ${n} jours`;
}
function muscleCardHTML() {
  const S = muscleState(), E = Object.entries(S);
  const tired = E.filter(([, x]) => x.v >= 60), ready = E.filter(([, x]) => x.v < 25);
  const old = ready.slice().sort((a, b) => (a[1].last || "").localeCompare(b[1].last || "")).slice(0, 3).map(([m]) => MUSCLES[m].n.toLowerCase());
  let info = `<p class="hint">Touche un muscle pour le détail. ${!store.history.length ? "La carte se colore après tes séances et tes runs." : tired.length ? `À ménager : <b>${tired.map(([m]) => MUSCLES[m].n.toLowerCase()).join(", ")}</b>.` : "Aucun muscle n'est très fatigué."}${store.history.length && old.length ? ` Prêts depuis le plus longtemps : <b>${old.join(", ")}</b>.` : ""}</p>`;
  if (mSel) {
    const x = S[mSel], h = x.v >= 25 ? readyIn(mSel) : 0;
    info = `<div class="m-info"><div><b>${MUSCLES[mSel].n}</b><span style="color:${mLevel(x.v).c}">${mLevel(x.v).t} · fatigue ${x.v} %</span></div>
      <p>${x.last ? `Travaillé ${ago(x.last)}.` : "Pas travaillé récemment."} ${h ? `Prêt dans environ ${h >= 36 ? Math.round(h / 24) + " jours" : h + " h"}.` : "Tu peux l'entraîner."}</p>
      <div class="chips"><button class="chip sm ${x.sore ? "on" : ""}" data-sore="${mSel}">${x.sore ? "Courbatures notées" : "J'ai des courbatures ici"}</button>${x.v < 25 ? `<button class="chip sm" data-mtrain="${MUSCLES[mSel].z}">Séance ${focusOf(MUSCLES[mSel].z).name.toLowerCase()}</button>` : ""}</div></div>`;
  }
  return `<section class="card-p m-card" id="m-card"><h3>Mes muscles</h3>
    <div class="m-maps"><figure>${bodySVG(S, FRONT, "Muscles de face")}<figcaption>Face</figcaption></figure><figure>${bodySVG(S, BACK, "Muscles de dos")}<figcaption>Dos</figcaption></figure></div>
    <div class="m-leg"><span><i style="background:var(--m1)"></i>Prêt</span><span><i style="background:var(--m2)"></i>Récupère</span><span><i style="background:var(--m3)"></i>Fatigué</span></div>
    <div class="m-list">${E.map(([m, x]) => `<button class="${mSel === m ? "on" : ""}" data-muscle="${m}"><i style="background:${mLevel(x.v).c}"></i>${MUSCLES[m].n}</button>`).join("")}</div>${info}</section>`;
}
function redrawMuscles() { const c = $("#m-card"); if (c) c.outerHTML = muscleCardHTML(); }

/* ================= SOMMEIL ET FORME DU JOUR ================= */
const MOODS = [null, { e: "😫", n: "Épuisé", v: 0 }, { e: "😕", n: "Fatigué", v: 30 }, { e: "🙂", n: "Bien", v: 80 }, { e: "🤩", n: "Au top", v: 100 }];
const formeSt = () => (store.forme = store.forme || {});
const sleepNeed = () => (store.profile.age && store.profile.age < 18 ? 8 : 7);
const hTxt = (h) => `${Math.floor(h)} h${h % 1 ? " 30" : ""}`;
function nights(n) { // nuits notées sur les n derniers jours, de la plus ancienne à la plus récente
  const out = [];
  for (let i = n - 1; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = dayKey(d), x = formeSt()[k]; out.push({ d, k, h: x ? x.h : null, f: x ? x.f : null }); }
  return out;
}
const avgSleep = (L) => { const v = L.filter((x) => x.h != null); return v.length ? v.reduce((a, x) => a + x.h, 0) / v.length : null; };
/* score de 0 à 100 : sommeil 40 %, ressenti 45 %, muscles 15 % */
function formeScore() {
  const x = formeSt()[dayKey()]; if (!x) return null;
  const pts = (h) => clamp(100 - Math.max(0, sleepNeed() - h) * 24, 0, 100);
  const sleep = pts(x.h) * 0.7 + pts(avgSleep(nights(4))) * 0.3;
  const top = Object.values(stateOfDay()).map((m) => m.v).sort((a, b) => b - a).slice(0, 4), mus = 100 - top.reduce((a, v) => a + v, 0) / 4;
  let v = Math.round(sleep * 0.4 + MOODS[x.f].v * 0.45 + mus * 0.15);
  if (x.f === 1) v = Math.min(v, 40); // épuisé : jamais une séance normale, même après une longue nuit
  return { v, x, lvl: v >= 75 ? "top" : v >= 50 ? "ok" : v >= 30 ? "low" : "rest", mus };
}
/* séance allégée aujourd'hui ? */
function formeEasy() { const s = formeScore(); return !!s && s.v < 50 && !s.x.full; }
const FORME_TXT = {
  top: ["En forme", "Tu es prêt à te donner à fond."],
  ok: ["Forme correcte", "Ta séance reste normale. Écoute-toi et garde de bonnes pauses."],
  low: ["Un peu à plat", "Je t'ai préparé une séance plus courte et plus facile."],
  rest: ["Fatigue importante", "Repose-toi si tu peux, ton programme t'attend. Sinon, la séance du jour est allégée."],
};
function formeMsg() {
  const s = formeScore(); if (!s) return "";
  return `🔋 Ta forme est à <b>${s.v} %</b> : ` + (s.lvl === "rest" ? "le repos est le meilleur choix aujourd'hui. Si tu veux bouger, la séance est allégée." : "j'ai raccourci et adouci ta séance d'aujourd'hui.");
}
let formeEdit = false, formeOpen = false, sleepDraft = null;
const formeRow = (icon, small, txt) => `<button class="row" data-forme-open aria-expanded="${formeOpen}">${icon}<span><small>${small}</small><b>${txt}</b></span>${ic("chev", "row-c")}</button>`;
function formeCardHTML() {
  const s = formeScore();
  if (!formeOpen) return s ? formeRow(ic("moon"), "Ma forme du jour", `${FORME_TXT[s.lvl][0]} · ${s.v} %`) : formeRow(ic("moon"), "Ma forme du jour", "Comment te sens-tu ?");
  if (!s || formeEdit) {
    if (sleepDraft == null) { const p = nights(30).filter((n) => n.h != null).slice(-1)[0]; sleepDraft = p ? p.h : 7.5; }
    return `${formeRow(ic("moon"), "Ma forme du jour", "Comment te sens-tu ?")}<div class="f-card">
      <div class="f-sleep"><span>Combien d'heures as-tu dormi ?</span><div><button data-sl="-0.5" aria-label="Moins">${ic("minus")}</button><b id="f-h">${hTxt(sleepDraft)}</b><button data-sl="0.5" aria-label="Plus">${ic("plus")}</button></div></div>
      <div class="f-moods">${MOODS.slice(1).map((m, i) => `<button class="${s && s.x.f === i + 1 ? "on" : ""}" data-mood="${i + 1}"><span>${m.e}</span>${m.n}</button>`).join("")}</div></div>`;
  }
  const [t, d] = FORME_TXT[s.lvl], col = s.lvl === "top" ? "var(--m1)" : s.lvl === "ok" ? "var(--m2)" : "var(--m3)", R = 26, L = 2 * Math.PI * R, low = s.v < 50;
  return `${formeRow(ic("moon"), "Ma forme du jour", `${t} · ${s.v} %`)}<div class="f-card f-done"><div class="f-ring"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="${R}" fill="none" stroke="${col}" stroke-opacity=".18" stroke-width="6"/><circle cx="32" cy="32" r="${R}" fill="none" stroke="${col}" stroke-width="6" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - s.v / 100)}" transform="rotate(-90 32 32)"/></svg><b>${s.v}</b></div>
    <div class="f-txt"><p>${low && s.x.full ? "Tu as choisi de garder ta séance normale. Arrête-toi si ça ne va pas." : d}</p></div>
    <div class="f-foot"><span>${ic("moon")} ${hTxt(s.x.h)}</span><span>${MOODS[s.x.f].e} ${MOODS[s.x.f].n}</span><button data-forme-edit>Modifier</button></div>
    <div class="f-acts"><button class="chip sm" data-mview>Voir mes muscles</button>${low ? `<button class="chip sm" data-forme-full>${s.x.full ? "Alléger ma séance" : "Garder ma séance normale"}</button>` : ""}</div></div>`;
}
/* Progrès : sommeil des 14 derniers jours */
function sleepCardHTML() {
  const L = nights(14), v = L.filter((x) => x.h != null); if (!v.length) return "";
  const avg = avgSleep(L), mx = Math.max(10, ...v.map((x) => x.h)), need = sleepNeed();
  return `<section class="card-p"><div class="cp-h"><h3>Sommeil</h3><span class="d-left"><b>${f1(avg)} h</b> en moyenne</span></div>
    <div class="bars sl-bars">${L.map((x) => `<div class="bar-c"><span class="bv">${x.h != null ? f1(x.h) : ""}</span><div class="bar ${x.h != null && x.h < need ? "short" : ""}" style="height:${((x.h || 0) / mx) * 100}%"></div><span class="bl">${x.d.getDate()}</span></div>`).join("")}</div>
    <p class="hint">${avg < need ? `Vise au moins ${need} h : c'est la nuit que tes muscles se réparent.` : "Bon rythme : c'est la nuit que tes muscles se réparent."} En orange, les nuits de moins de ${need} h.</p></section>`;
}
/* bilan de la semaine [a, b[ */
function sleepReview(a, b) {
  const v = Object.entries(formeSt()).filter(([k]) => k >= dayKey(a) && k < dayKey(b)).map(([, x]) => x); if (v.length < 3) return "";
  const avg = avgSleep(v), bad = v.filter((x) => x.f <= 2).length;
  return `😴 Sommeil : ${f1(avg)} h par nuit en moyenne.` + (avg < sleepNeed() ? ` C'est peu pour bien récupérer : essaie de te coucher 30 minutes plus tôt.` : " C'est bien pour récupérer.") + (bad >= 3 ? ` Tu t'es senti fatigué ${bad} jours : pense à prendre un vrai jour de repos.` : "");
}
/* réponses du coach */
function formeAnswer(t) {
  if (/muscles?\b.*(travaill|entrain|fatigue|pret|repos|recup)|(travaill|entrain)\w*.*\bquels? muscles?/.test(t) && /\b(quel|quels|mes)\b/.test(t)) {
    const E = Object.entries(muscleState()), nm = (L) => L.map(([m]) => MUSCLES[m].n.toLowerCase()).join(", ");
    const a = E.filter(([, x]) => x.v < 25), b = E.filter(([, x]) => x.v >= 60);
    return [`${a.length ? `Prêts à travailler : ${nm(a)}.` : "Aucun muscle n'est complètement reposé."}${b.length ? ` À ménager : ${nm(b)}.` : ""} La carte complète est dans Progrès.`];
  }
  if (/\b(ma forme|suis je en forme|mon sommeil|combien.{0,20}(j ai|ai je) dormi)\b/.test(t)) {
    const s = formeScore(), avg = avgSleep(nights(7));
    if (!s) return ["Réponds aux deux questions « Ma forme du jour » dans Aujourd'hui, et je te dirai où tu en es 🔋"];
    return [`Ta forme du jour est à ${s.v} % : ${FORME_TXT[s.lvl][0].toLowerCase()}. Tu dors ${f1(avg)} h en moyenne sur les 7 derniers jours. ${s.x.full ? "" : FORME_TXT[s.lvl][1]}`.trim()];
  }
  return null;
}

/* ================= ACTIONS ================= */
document.addEventListener("click", (e) => {
  const at = (s) => e.target.closest(s); let b;
  if ((b = at("[data-muscle]"))) { mSel = mSel === b.dataset.muscle ? null : b.dataset.muscle; return redrawMuscles(); }
  if ((b = at("[data-sore]"))) {
    const so = (store.sore = store.sore || {}), k = dayKey(), L = so[k] || [], m = b.dataset.sore;
    so[k] = L.includes(m) ? L.filter((x) => x !== m) : L.concat(m);
    save(); return redrawMuscles();
  }
  if ((b = at("[data-mtrain]"))) {
    store.homeMode = "libre"; store.today = { date: dayKey(), focus: b.dataset.mtrain, duration: store.duration };
    save(); showView("view-home"); return toastMsg("Séance libre prête");
  }
  if (at("[data-mview]")) { progTab = "corps"; showView("view-history"); const c = $("#m-card"); if (c) window.scrollTo(0, c.getBoundingClientRect().top + window.scrollY - 16); return; }
  if ((b = at("[data-sl]"))) { sleepDraft = clamp(sleepDraft + +b.dataset.sl, 0, 14); $("#f-h").textContent = hTxt(sleepDraft); return; }
  if (at("[data-forme-open]")) { formeOpen = !formeOpen; formeEdit = false; return renderToday(); }
  if (at("[data-forme-edit]")) { formeEdit = true; sleepDraft = formeSt()[dayKey()].h; return renderToday(); }
  if ((b = at("[data-mood]"))) {
    formeSt()[dayKey()] = { h: sleepDraft, f: +b.dataset.mood };
    formeEdit = false; sleepDraft = null; save(); renderToday();
    return animateRings($(".f-card"));
  }
  if (at("[data-forme-full]")) { const x = formeSt()[dayKey()]; x.full = !x.full; save(); renderToday(); toastMsg(x.full ? "Séance normale gardée" : "Séance allégée"); }
});
