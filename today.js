/* Élan — « Aujourd'hui » : la semaine, la séance, les ajouts rapides, les objectifs du jour. */

let heroCoach = null;
function renderToday() {
  const el = $("#today"); if (!el) return;
  dietSt();
  renderHome(); // calcule la séance du jour (vue Entraînement, cachée)
  const dk = dayKey(), N = needs(dk), T = jTotals(dk), n = nutriSt(), pr = store.program;
  const now = new Date(), h = now.getHours();
  const ds = now.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  const name = store.profile.name || "";
  const doneToday = store.history.filter((x) => dayKey(new Date(x.date)) === dk);
  const minDone = doneToday.reduce((a, x) => a + (x.minutes || 0), 0);
  const minGoal = today.spec.easy ? today.duration : pr ? pr.duration : store.duration || 20;
  const water = (store.meals.water[dk] || 0) * 0.25;
  // la semaine (lundi → dimanche)
  const ws = weekStart(), days = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(ws); d.setDate(d.getDate() + i);
    const k = dayKey(d), done = store.history.some((x) => dayKey(new Date(x.date)) === k);
    const plan = isTrainDay(k), past = k < dk;
    days.push({ l: "LMMJVSD"[i], n: d.getDate(), cls: done ? "done" : k === dk ? "today" + (plan ? " plan" : "") : plan ? (past ? "miss" : "plan") : "rest" });
  }
  // séance du jour
  const f = focusOf(today.focus), mins = Math.round(today.total / 60), sp = today.spec;
  const burnedToday = doneToday.reduce((a, x) => a + (x.kcal || 0), 0);
  const onlyRun = doneToday.length && doneToday.every((x) => x.run), rest = !N.train && pr;
  const where = sp.src === "program" ? `Semaine ${pr.sessions[sp.idx].week} · séance ${sp.idx + 1}/${pr.sessions.length}` : "Séance libre";
  const stage = (top, title, txt, body, fig = "", v = 0) => `<section class="stg ${fig ? "" : "flat"}"><div class="stg-bg">${dial(v, "var(--hi)", { sweep: 360, n: 72, size: 300, len: 9, sw: 1.5 })}</div>${fig}
      <div class="stg-top"><span class="stg-k">${top}</span><small>${fig ? where : ""}</small></div>
      <div class="stg-txt"><h2>${title}</h2>${txt ? `<p>${txt}</p>` : ""}</div>${body}</section>`;
  const sess = doneToday.length
    ? stage(`${ic("check")} ${onlyRun ? "Course terminée" : "Séance terminée"}`, "Objectif du jour rempli", "", spec([[`${minDone}<em>min</em>`, "Effort"], [`${kf(burnedToday)}<em>kcal</em>`, "Dépense"], [`${store.history.filter((x) => new Date(x.date) >= weekStart()).length}<em>/${weekGoal()}</em>`, "Cette semaine"]]) + `<button class="btn-line" data-go="view-home">${onlyRun ? "Faire aussi ma séance" : "Voir une autre séance"}${ic("chev")}</button>`, "", 1)
    : rest ? stage(`${ic("moon")} Jour de repos`, "Récupération", "Tes muscles se renforcent entre deux séances.", `<button class="btn-line" id="d-start"><span><small>Prochaine séance</small>${f.name} · ${mins} min</span><b>Faire maintenant</b></button>`)
    : stage("Séance du jour", f.name, "", sessionSpec(today) + `<button class="btn-primary big" id="d-start">${ic("play")} Commencer</button>`, '<div class="stg-fig" id="hero-coach"></div>', sp.src === "program" ? sp.idx / pr.sessions.length : 0);

  // prochain repas
  const menu = dayMenu(dk), slots = slotsOf();
  const nowSlot = slotNow(), order = slots.map((s) => s.id);
  const next = menu.filter((m) => m.r && !jAteMenu(dk, m.s.id) && !jDay(dk).some((x) => x.slot === m.s.id)).sort((a, b) => ((order.indexOf(a.s.id) - order.indexOf(nowSlot) + order.length) % order.length) - ((order.indexOf(b.s.id) - order.indexOf(nowSlot) + order.length) % order.length))[0];

  // poids : rappel le jour de la pesée
  const b = store.profile.body || [], last = b[b.length - 1], tr = weightTrend();
  const R = typeof remSt === "function" ? remSt() : {}, weighDay = R.weigh && (now.getDay() + 6) % 7 === R.weighDay && !(last && last.d === dk);
  $("#d-kg").value = ""; $("#d-kg").placeholder = last ? nb(last.kg) : "70";
  $("#d-whint").textContent = last ? `Dernière pesée : ${nb(last.kg)} kg le ${new Date(last.d + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}${tr ? ` · ${tr.rate > 0 ? "+" : ""}${nb(Math.round(tr.rate * 100) / 100)} % par semaine` : ""}.` : "Pèse-toi une fois par semaine, le matin à jeun.";
  $("#forme-body").innerHTML = formeSheetHTML();

  // le coach ne parle ici que s'il a quelque chose d'utile à dire
  const P = store.plan || {}, review = P.review && !P.review.seen;
  const coach = review ? "Ton bilan de la semaine est prêt."
    : !pr ? "Dis-moi ton objectif et je te crée un programme sur mesure."
    : !doneToday.length && (sp.easy || sp.light || legsTired()) ? $("#coach-msg").innerHTML : "";
  const line = (icon, name, v, goal, unit, p, col, go) => `<button class="ln" data-go="${go}"><span class="ln-h">${ic(icon)}<b>${name}</b><span><b>${v}</b> / ${goal} ${unit}</span></span>${meter(p, col)}</button>`;
  const S = formeScore(), w0 = b.slice(-8), dW = w0.length > 1 ? w0[w0.length - 1].kg - w0[0].kg : null;

  el.innerHTML = `
  <header class="top d-top">
    <div><p class="eyebrow">${ds[0].toUpperCase() + ds.slice(1)}</p><h1>${h < 5 || h >= 18 ? "Bonsoir" : h < 12 ? "Bonjour" : "Salut"}${name ? " " + esc(name) : ""}</h1></div>
    <div class="top-btns"><button class="gear-btn ${review ? "dot-on" : ""}" data-go="view-coach" aria-label="Mon coach">${ic("chat")}</button>
    <button class="avatar" data-go="view-profile" aria-label="Mon profil">${name ? esc(name[0].toUpperCase()) : ic("user")}</button></div>
  </header>

  <section class="d-week" data-go="view-history" aria-label="Ma semaine">${days.map((d) => `<div class="${d.cls}"><small>${d.l}</small><b>${d.n}</b><i></i></div>`).join("")}</section>

  ${coach ? `<button class="note" data-go="view-coach">${ic("chat")}<span>${coach}</span>${ic("chev")}</button>` : ""}
  ${sess}

  <section class="pan lines">
    ${line("bolt", "Effort", minDone, minGoal, "min", minDone / minGoal, "var(--hi)", "view-history")}
    ${line("flame", "Calories", kf(T.k), kf(N.kcal), "kcal", T.k / N.kcal, "var(--kcal)", "view-meals")}
    ${line("drop", "Eau", nb(Math.round(water * 100) / 100), nb(N.water), "L", water / N.water, "var(--water)", "view-meals")}
  </section>

  <div class="duo">
    <button class="pan tile" data-open="sheet-forme"><span class="t-h">Forme</span>
      ${S ? `<span class="t-dial">${dial(S.v / 100, formeCol(S), { n: 36, size: 120, len: 9, sw: 2 })}<b>${S.v}</b></span><small>${FORME_TXT[S.lvl][0]}</small>` : `<span class="t-dial">${dial(0, "var(--hi)", { n: 36, size: 120, len: 9, sw: 2 })}${ic("plus")}</span><small>Comment te sens-tu ?</small>`}</button>
    <button class="pan tile" data-open="sheet-weight"><span class="t-h">Poids${weighDay ? "<em>À peser</em>" : ""}</span>
      ${last ? `<span class="t-num">${nb(last.kg)}<em>kg</em></span>${spark(w0.map((x) => x.kg))}<small>${dW == null ? "Première pesée" : `${dW > 0 ? "+" : dW < 0 ? "−" : "±"}${nb(Math.abs(Math.round(dW * 10) / 10))} kg en ${w0.length} pesées`}</small>` : `<span class="t-num off">—<em>kg</em></span><small>Ajouter une pesée</small>`}</button>
  </div>

  ${next ? `<section class="pan meal-next">${foodIc(next.r.emo)}<span><small>${next.s.n} · ${kf(next.mac.k)} kcal · ${Math.round(next.mac.p)} g prot.</small><b>${esc(next.r.n)}</b></span><button class="eat-btn" data-eat="${dk}|${next.s.id}" aria-label="Je l'ai mangé">${ic("check")}</button></section>` : ""}
  `;
  xpCheck();
  // le coach animé dans la carte séance
  const hc = $("#hero-coach");
  if (heroCoach) { heroCoach.destroy(); heroCoach = null; }
  if (hc) { heroCoach = Coach.create(hc); heroCoach.setExercise(today.picks[0], f.color); }
}
document.addEventListener("click", (e) => {
  if (e.target.closest("#d-start, [data-start]")) { e.stopPropagation(); closeSheets(); return startSession(today); }
  if (e.target.closest("[data-scan]")) { openFood(dayKey(), null); return $("#fd-scan").click(); }
  const w = e.target.closest("[data-dw]");
  if (w) {
    e.stopPropagation();
    const dk = dayKey(), old = store.meals.water[dk] || 0, nw = Math.max(0, old + +w.dataset.dw);
    store.meals.water[dk] = nw; save(); if (nw > old) Sante.water(250);
    toastMsg(`Un verre ajouté : ${nb(nw * 0.25)} L aujourd'hui`);
    closeSheets(); return refreshFoodViews();
  }
});
document.addEventListener("submit", (e) => {
  if (e.target.id !== "d-wform") return;
  e.preventDefault();
  const kg = parseFloat(String($("#d-kg").value).replace(",", "."));
  if (!(kg >= 30 && kg <= 250)) return $("#d-kg").focus();
  addWeight(kg); closeSheets();
  const m = nutriCheck();
  toastMsg(m ? m.split(".")[0] + "." : `${nb(kg)} kg enregistré`);
  renderToday();
});

// l'appli s'ouvre sur « Aujourd'hui »
showView("view-today");
