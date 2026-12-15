/* Élan — écrans « Profil » et « Progrès » */

/* ---------- données du profil ---------- */
const profileData = () => {
  const p = store.profile;
  if (!p.body) p.body = []; // pesées : [{ d: "2026-12-14", kg: 70.5 }]
  if (!p.since) p.since = store.history[0] ? store.history[0].date : new Date().toISOString();
  return p;
};
const weekGoal = () => store.profile.weekGoal || (store.program ? store.program.days : 3);
const fmt1 = (n) => String(Math.round(n * 10) / 10).replace(".", ",");
const dOf = (h) => new Date(h.date);
const dayN = (d) => Math.floor((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - 0) / 864e5);

/* ---------- séries de jours ---------- */
function streaks() {
  const days = [...new Set(store.history.map((h) => dayN(dOf(h))))].sort((a, b) => a - b);
  let best = 0, run = 0, prev = null;
  days.forEach((d) => { run = prev !== null && d === prev + 1 ? run + 1 : 1; best = Math.max(best, run); prev = d; });
  const t = dayN(new Date());
  let cur = 0, k = days.includes(t) ? t : t - 1;
  while (days.includes(k)) { cur++; k--; }
  return { cur, best, days };
}
/* semaines (lundi) des 8 dernières semaines */
function weeksBack(n) {
  const ws = weekStart(), out = [];
  for (let i = n - 1; i >= 0; i--) { const a = new Date(ws); a.setDate(a.getDate() - 7 * i); const b = new Date(a); b.setDate(b.getDate() + 7); out.push([a, b]); }
  return out;
}

/* ---------- badges ---------- */
function badges() {
  const H = store.history, n = H.length, mins = H.reduce((a, h) => a + (h.minutes || 0), 0), { best } = streaks();
  const zones = new Set(H.map((h) => h.focus));
  const L = [
    ["🌱", "Première séance", n >= 1], ["🔟", "10 séances", n >= 10], ["🏅", "25 séances", n >= 25], ["🏆", "50 séances", n >= 50], ["👑", "100 séances", n >= 100],
    ["🔥", "3 jours d'affilée", best >= 3], ["⚡", "7 jours d'affilée", best >= 7], ["⏱️", "5 heures d'effort", mins >= 300], ["🕰️", "20 heures d'effort", mins >= 1200],
    ["🧭", "Toutes les zones", zones.size >= 6], ["📅", "Objectif de la semaine", weeksBack(52).some(([a, b]) => H.filter((h) => dOf(h) >= a && dOf(h) < b).length >= weekGoal())],
    ["🏃", "Premier run", H.some((h) => h.run)], ["🛣️", "Un run de 10 km", H.some((h) => h.run && h.run.km >= 10)], ["🌍", "100 km courus", H.reduce((a, h) => a + (h.run ? h.run.km : 0), 0) >= 100],
    ["🎓", "Programme terminé", !!(store.program && store.program.done >= store.program.sessions.length)],
  ];
  return L;
}

/* ================= PROGRÈS ================= */
let progRange = 8;
function renderProgress() {
  const H = store.history, el = $("#progress");
  const mins = H.reduce((a, h) => a + (h.minutes || 0), 0), { cur, best, days } = streaks();
  const ws = weekStart(), thisWeek = H.filter((h) => dOf(h) >= ws).length, goal = weekGoal();
  const pct = Math.min(1, thisWeek / goal), R = 34, C = 2 * Math.PI * R;

  // niveau (XP), anneau de la semaine + chiffres clés
  let html = `${typeof xpCardHTML === "function" ? xpCardHTML() : ""}<section class="pg-week">
    <svg viewBox="0 0 84 84" class="ring"><circle cx="42" cy="42" r="${R}" class="ring-bg"/><circle cx="42" cy="42" r="${R}" class="ring-fg" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}"/></svg>
    <div class="ring-t"><b>${thisWeek}/${goal}</b><span>cette semaine</span></div>
    <div class="pg-wtxt"><b>${thisWeek >= goal ? "Objectif atteint 🎉" : `Encore ${goal - thisWeek} séance${goal - thisWeek > 1 ? "s" : ""}`}</b>
      <span>pour ton objectif de ${goal} séances par semaine</span>
      <button class="btn-small ghost" data-go="view-profile">Changer l'objectif</button></div>
  </section>
  <section class="kpis">
    <div class="stat"><b>${H.length}</b><span>séance${H.length > 1 ? "s" : ""}</span></div>
    <div class="stat"><b>${mins >= 120 ? fmt1(mins / 60) + " h" : mins + " min"}</b><span>d'effort</span></div>
    <div class="stat"><b>${cur}🔥</b><span>jour${cur > 1 ? "s" : ""} d'affilée</span></div>
    <div class="stat"><b>${best}</b><span>meilleure série</span></div>
  </section>`;

  // récupération : muscles et sommeil
  if (typeof muscleCardHTML === "function") html += muscleCardHTML() + sleepCardHTML();

  if (!H.length) {
    el.innerHTML = html + `<div class="card-p empty">Pas encore de séance : tes graphiques apparaîtront ici dès ta première séance. 💪<br><br><button class="btn-small" data-go="view-home">▶ Aller à ma séance</button></div>` + badgesHTML();
    return;
  }

  // minutes par semaine
  const W = weeksBack(progRange).map(([a, b]) => ({ a, m: H.filter((h) => dOf(h) >= a && dOf(h) < b).reduce((s, h) => s + (h.minutes || 0), 0), n: H.filter((h) => dOf(h) >= a && dOf(h) < b).length }));
  const mx = Math.max(10, ...W.map((w) => w.m));
  html += `<section class="card-p"><div class="cp-h"><h3>Minutes d'effort par semaine</h3>
    <div class="chips"><button class="chip sm ${progRange === 8 ? "on" : ""}" data-r="8">8 sem.</button><button class="chip sm ${progRange === 26 ? "on" : ""}" data-r="26">6 mois</button></div></div>
    <div class="bars ${progRange > 8 ? "thin" : ""}">${W.map((w, i) => `<div class="bar-c" title="${w.n} séance(s)"><span class="bv">${w.m && progRange === 8 ? w.m : ""}</span><div class="bar ${i === W.length - 1 ? "now" : ""}" style="height:${(w.m / mx) * 100}%"></div>
      <span class="bl">${progRange === 8 || i % 4 === 0 ? w.a.getDate() + "/" + (w.a.getMonth() + 1) : ""}</span></div>`).join("")}</div></section>`;

  // calendrier des 12 dernières semaines
  const start = new Date(ws); start.setDate(start.getDate() - 7 * 11);
  const set = new Set(days), t0 = dayN(new Date());
  let cells = "";
  for (let i = 0; i < 84; i++) {
    const d = new Date(start); d.setDate(d.getDate() + i);
    const k = dayN(d), n = H.filter((h) => dayN(dOf(h)) === k).length;
    cells += `<span class="cal-d ${n ? "on" : ""} ${n > 1 ? "x2" : ""} ${k === t0 ? "today" : ""} ${k > t0 ? "fut" : ""}" title="${d.toLocaleDateString("fr-FR")}"></span>`;
  }
  html += `<section class="card-p"><h3>Calendrier · 12 semaines</h3><div class="cal-w"><div class="cal-l">${["L", "M", "M", "J", "V", "S", "D"].map((x) => `<span>${x}</span>`).join("")}</div><div class="cal">${cells}</div></div>
    <p class="hint">Chaque case est un jour. En vert : tu t'es entraîné ce jour-là.</p></section>`;

  // répartition par zone
  const byZ = FOCUSES.map((f) => ({ f, n: H.filter((h) => h.focus === f.id).length })).sort((a, b) => b.n - a.n);
  const zmx = Math.max(1, ...byZ.map((z) => z.n));
  const least = byZ.filter((z) => z.f.id !== "full").slice(-1)[0];
  html += `<section class="card-p"><h3>Zones travaillées</h3>${byZ.map((z) => `<div class="zrow"><span class="zn">${FOCUS_EMOJI[z.f.id]} ${z.f.name}</span><div class="zt"><div style="width:${(z.n / zmx) * 100}%;background:${z.f.color}"></div></div><b>${z.n}</b></div>`).join("")}
    ${H.length >= 4 && least ? `<p class="hint">💡 Tu as peu travaillé : <b>${least.f.name.toLowerCase()}</b>. Pense à l'ajouter dans une séance libre.</p>` : ""}</section>`;

  // niveau et ressenti
  const S = H.filter((h) => !h.run), last = S.slice(-12); // les runs n'ont pas de niveau
  const feels = Object.keys(FEELS).map((k) => ({ k, n: S.filter((h) => h.feel === k).length }));
  if (S.length) html += `<section class="card-p"><h3>Niveau et ressenti</h3>
    <div class="lvl-line">${last.map((h) => `<div class="lp" title="${LEVELS[h.level - 1]}"><div style="height:${h.level * 20}%"></div><span>${FEELS[h.feel]?.emoji || "✅"}</span></div>`).join("")}</div>
    <p class="hint">Tes ${last.length} dernières séances : la hauteur montre le niveau (1 à 5), l'émoji ton ressenti.</p>
    <div class="feels">${feels.map((f) => `<div><span>${FEELS[f.k].emoji}</span><b>${f.n}</b><small>${FEELS[f.k].label}</small></div>`).join("")}</div>
    <div class="lv-now">${STYLES.map((s) => `<span>${s.emoji} ${s.name} <b>${store.levels[s.id]}/5</b></span>`).join("")}</div></section>`;

  // programme
  const pr = store.program;
  if (pr) {
    const p = Math.round((pr.done / pr.sessions.length) * 100);
    html += `<section class="card-p"><div class="cp-h"><h3>${GOALS[pr.goal].emoji} Mon programme</h3><b class="big-p">${p}%</b></div>
      <div class="pbar"><div style="width:${p}%"></div></div><p class="hint">${pr.done} séances faites sur ${pr.sessions.length} · ${pr.weeks} semaines · ${GOALS[pr.goal].label.toLowerCase()}</p></section>`;
  }

  // exercices les plus faits
  const cnt = {};
  H.forEach((h) => (h.ids || []).forEach((id) => { cnt[id] = (cnt[id] || 0) + 1; }));
  const top = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id, n]) => ({ e: byId(id), n })).filter((x) => x.e);
  if (top.length) html += `<section class="card-p"><h3>Tes exercices favoris</h3><ol class="top">${top.map((x) => `<li data-ex="${x.e.id}"><span>${esc(x.e.name)}</span><b>${x.n}×</b></li>`).join("")}</ol></section>`;

  // poids
  html += weightHTML();
  html += badgesHTML();

  // historique
  html += `<h3 class="section-title">Historique</h3><ul class="history">${H.slice().reverse().slice(0, 60).map((h) => {
    if (h.run) return `<li class="h-run" data-run="${h.run.id}"><span class="emo">${FEELS[h.feel]?.emoji || "✅"}</span><div class="h-main"><b>🏃 ${km1(h.run.km)} km · ${(RUN_TYPES[h.run.type] || RUN_TYPES.footing).n}</b>
      <span class="meta">${dOf(h).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })} · ${durTxt(h.run.secs)} · ${minSec(paceOf(h.run))} /km</span></div></li>`;
    const f = focusOf(h.focus), d = dOf(h).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
    return `<li><span class="emo">${FEELS[h.feel]?.emoji || "✅"}</span><div class="h-main"><b>${FOCUS_EMOJI[f.id]} ${f.name}</b>
      <span class="meta">${d} · ${h.minutes} min · ${LEVELS[h.level - 1]}${h.completed ? "" : " · arrêtée"}</span></div><span class="meta">${FEELS[h.feel]?.label || ""}</span></li>`;
  }).join("")}</ul>`;
  el.innerHTML = html;
}
function badgesHTML() {
  const B = badges(), got = B.filter((b) => b[2]).length;
  return `<section class="card-p"><div class="cp-h"><h3>Badges</h3><span class="muted">${got}/${B.length}</span></div>
    <div class="badges">${B.map(([e, t, ok]) => `<div class="badge ${ok ? "ok" : ""}"><span>${ok ? e : "🔒"}</span><small>${t}</small></div>`).join("")}</div></section>`;
}
function weightHTML() {
  const b = profileData().body;
  if (!b.length) return `<section class="card-p"><h3>⚖️ Mon poids</h3><p class="hint">Ajoute ton poids dans l'onglet Profil pour suivre son évolution ici.</p><button class="btn-small ghost" data-go="view-profile">Ajouter mon poids</button></section>`;
  const pts = b.slice(-20), lo = Math.min(...pts.map((x) => x.kg)) - 1, hi = Math.max(...pts.map((x) => x.kg)) + 1;
  const X = (i) => (pts.length === 1 ? 150 : 12 + (i * 276) / (pts.length - 1)), Y = (kg) => 90 - ((kg - lo) / (hi - lo)) * 76;
  const diff = pts[pts.length - 1].kg - pts[0].kg;
  return `<section class="card-p"><div class="cp-h"><h3>⚖️ Mon poids</h3><b class="big-p">${fmt1(pts[pts.length - 1].kg)} kg</b></div>
    <svg viewBox="0 0 300 100" class="wchart"><polyline points="${pts.map((p, i) => X(i) + "," + Y(p.kg)).join(" ")}"/>${pts.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.kg)}" r="3.5"/>`).join("")}</svg>
    <p class="hint">${pts.length > 1 ? `${diff > 0 ? "+" : ""}${fmt1(diff)} kg depuis le ${new Date(pts[0].d).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}` : "Ajoute d'autres pesées pour voir la courbe."}</p></section>`;
}
$("#progress").onclick = (e) => {
  const r = e.target.closest("[data-r]"); if (r) { progRange = +r.dataset.r; renderProgress(); return; }
  const x = e.target.closest("[data-ex]"); if (x) openExercise(byId(x.dataset.ex));
};

/* ================= PROFIL ================= */
function renderProfile() {
  const p = profileData(), el = $("#profile");
  const name = p.name || "";
  const since = new Date(p.since).toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  const lastW = p.body[p.body.length - 1];
  const imc = lastW && p.height ? lastW.kg / (p.height / 100) ** 2 : null;
  const sexChips = [["f", "👩 Femme"], ["h", "👨 Homme"]].map(([k, n]) => `<button class="chip ${p.sex === k ? "on" : ""}" data-sx="${k}">${n}</button>`).join("");
  const pr = store.program, goal = weekGoal();
  el.innerHTML = `
  <section class="pf-head">
    <div class="avatar">${name ? esc(name[0].toUpperCase()) : "🙂"}</div>
    <div><h2>${name ? esc(name) : "Ton profil"}</h2><p class="sub">Membre depuis ${since} · ${store.history.length} séance${store.history.length > 1 ? "s" : ""}</p></div>
  </section>

  <section class="card-p"><h3>👤 Moi</h3>
    <label class="fld"><span>Prénom</span><input id="pf-name" value="${esc(name)}" placeholder="Ton prénom" maxlength="20" autocomplete="given-name"></label>
    <div class="fld"><span>Sexe · pour le calcul de tes besoins</span><div class="chips wrap">${sexChips}</div></div>
    <div class="fld2">
      <label class="fld"><span>Âge</span><input id="pf-age" type="number" inputmode="numeric" min="10" max="99" value="${p.age || ""}" placeholder="—"></label>
      <label class="fld"><span>Taille (cm)</span><input id="pf-height" type="number" inputmode="numeric" min="100" max="230" value="${p.height || ""}" placeholder="—"></label>
    </div>
    <div class="fld"><span>Poids</span><div class="w-add"><input id="pf-kg" type="text" inputmode="decimal" placeholder="${lastW ? fmt1(lastW.kg) : "kg"}"><button class="btn-small" id="pf-kg-add">Enregistrer</button></div>
      <p class="hint">${lastW ? `Dernière pesée : ${fmt1(lastW.kg)} kg le ${new Date(lastW.d).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}${imc ? ` · IMC ${fmt1(imc)}` : ""}. La courbe est dans « Progrès ».` : "Pèse-toi de temps en temps : ta courbe apparaîtra dans « Progrès »."}</p></div>
    <p class="hint">🔒 Ces informations restent sur ton téléphone.</p>
  </section>

  <section class="card-p"><h3>🎯 Mon objectif</h3>
    ${pr ? `<p><b>${GOALS[pr.goal].emoji} ${GOALS[pr.goal].label}</b><br><span class="muted">Programme de ${pr.weeks} semaines · ${pr.done}/${pr.sessions.length} séances</span></p>` : `<p class="muted">Pas encore de programme.</p>`}
    <button class="btn-small ghost" data-go="view-coach">💬 ${pr ? "Changer avec le coach" : "Créer mon programme"}</button>
    <p class="label">Séances par semaine</p>
    <div class="chips wrap" id="pf-goal">${[1, 2, 3, 4, 5, 6, 7].map((n) => `<button class="chip ${n === goal ? "on" : ""}" data-n="${n}">${n}</button>`).join("")}</div>
    <p class="hint">Sert à suivre ta semaine dans « Progrès »${pr ? " (ton programme en prévoit " + pr.days + ")" : ""}.</p>
  </section>

  <section class="card-p"><h3>📶 Mes niveaux</h3>
    <div id="pf-levels">${STYLES.map((s) => { const v = store.levels[s.id]; return `<div class="lv on"><span class="lv-n">${s.emoji} ${s.name}</span><span class="lv-t">${LEVELS[v - 1]}</span><div class="lv-b">${LEVELS.map((x, i) => `<button class="${i < v ? "on" : ""}" data-l="${s.id}" data-v="${i + 1}" aria-label="${s.name} : ${x}">${i + 1}</button>`).join("")}</div></div>`; }).join("")}</div>
    <p class="hint">Le coach les ajuste aussi selon ton ressenti après chaque séance.</p>
  </section>

  <section class="card-p"><h3>🤸 Mes séances</h3>
    <p class="label">Style</p>
    <div class="chips wrap" id="pf-style">${STYLES.map((s) => `<button class="chip ${store.styles.includes(s.id) ? "on" : ""}" data-s="${s.id}">${s.emoji} ${s.name}</button>`).join("")}</div>
    <p class="label">Durée habituelle</p>
    <div class="chips wrap" id="pf-dur">${DURATIONS.map((d) => `<button class="chip ${d === store.duration ? "on" : ""}" data-d="${d}">${d} min</button>`).join("")}</div>
    <p class="label">Type de séance</p>
    <div class="chips wrap" id="pf-format">${Object.entries(FORMATS).map(([k, f]) => `<button class="chip ${store.format === k ? "on" : ""}" data-o="${k}">${f.label}</button>`).join("")}</div>
    <p class="label">Matériel</p>
    <p class="hint">${gearSummary()}</p>
    <button class="btn-small ghost" data-open="sheet-gear">🏋️ Gérer mon matériel</button>
  </section>

  <section class="card-p"><h3>🗣️ Mon coach</h3>
    <div class="chips wrap coach-pick"></div>
    <p class="label">Le coach parle</p>
    <div class="chips wrap" id="pf-talk">${Object.entries(TALKS).map(([k, t]) => `<button class="chip ${store.talk === k ? "on" : ""}" data-t="${k}">${t.icon} ${t.label}</button>`).join("")}</div>
  </section>

  ${(p.avoid = p.avoid || []).length ? `<section class="card-p"><h3>⚠️ Exercices évités</h3><p class="hint">Le coach ne te les propose plus. Touche-en un pour le remettre.</p>
    <div class="chips wrap" id="pf-avoid">${p.avoid.map((id) => byId(id)).filter(Boolean).map((e) => `<button class="chip sm" data-a="${e.id}">${esc(e.name)} ✕</button>`).join("")}</div></section>` : ""}

  ${Sante.html()}

  ${extrasProfileHTML()}`;
  renderCoachPicks();
}
function pfSave(redraw = true) { save(); if (redraw) renderProfile(); }
$("#profile").addEventListener("change", (e) => {
  const p = profileData(), t = e.target;
  if (t.id === "pf-name") { p.name = t.value.trim().slice(0, 20); pfSave(); }
  if (t.id === "pf-age") { p.age = clamp(+t.value || 0, 0, 99) || null; pfSave(false); }
  if (t.id === "pf-height") { p.height = clamp(+t.value || 0, 0, 230) || null; pfSave(); }
});
$("#profile").addEventListener("click", (e) => {
  const p = profileData(), b = e.target.closest("button"); if (!b) return;
  if (b.id === "pf-kg-add") {
    const kg = parseFloat(String($("#pf-kg").value).replace(",", "."));
    if (!(kg >= 30 && kg <= 250)) { $("#pf-kg").focus(); return; }
    const d = dayKey(); p.body = p.body.filter((x) => x.d !== d); p.body.push({ d, kg: Math.round(kg * 10) / 10 }); Sante.weight(Math.round(kg * 10) / 10);
    return pfSave();
  }
  if (b.dataset.sx) { p.sex = b.dataset.sx; return pfSave(); }
  if (b.dataset.n) { p.weekGoal = +b.dataset.n; return pfSave(); }
  if (b.dataset.l) { store.levels[b.dataset.l] = +b.dataset.v; store.level = levelOf(); return pfSave(); }
  if (b.dataset.s && b.closest("#pf-style")) {
    const st = store.styles.slice(), id = b.dataset.s;
    if (st.includes(id)) { if (st.length > 1) st.splice(st.indexOf(id), 1); } else st.push(id);
    store.styles = st; if (store.today) store.today.styles = null; return pfSave();
  }
  if (b.dataset.d) { store.duration = +b.dataset.d; return pfSave(); }
  if (b.dataset.o) { store.format = b.dataset.o; return pfSave(); }
  if (b.dataset.t) { store.talk = b.dataset.t; pfSave(); if (store.talk !== "off") speak(store.talk === "full" ? SAY.talkFull : SAY.talkLight); else Voice.stop(); return; }
  if (b.dataset.a) { p.avoid = p.avoid.filter((id) => id !== b.dataset.a); return pfSave(); }
  if (b.id === "pf-reset") {
    if (!confirm("Effacer ton profil, ton programme et tout ton historique ? On ne pourra pas les récupérer.")) return;
    localStorage.removeItem(KEY); location.reload();
  }
});
