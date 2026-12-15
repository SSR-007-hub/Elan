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
  const f = focusOf(today.focus), mins = Math.round(today.total / 60);
  const burnedToday = doneToday.reduce((a, x) => a + (x.kcal || 0), 0);
  const onlyRun = doneToday.length && doneToday.every((x) => x.run), rest = !N.train && pr;
  const line = [`${mins} min`, `${today.n} exos`, LEVELS[today.level - 1]].filter(Boolean).join(" · ");
  const sess = doneToday.length
    ? `<section class="hero quiet"><div class="hero-txt"><span class="hero-tag">${ic("check")} ${onlyRun ? "Run terminé" : "Séance terminée"}</span><h2>Bien joué !</h2>
        <p>${minDone} min d'effort · ${kf(burnedToday)} kcal brûlées</p>
        <button class="hero-sec" data-go="view-home">${onlyRun ? "Faire aussi ma séance" : "Refaire une séance"} ${ic("chev")}</button></div></section>`
    : rest ? `<section class="hero quiet"><div class="hero-txt"><span class="hero-tag">${ic("moon")} Jour de repos</span><h2>Récupère bien</h2>
        <p>Prochaine séance : ${f.name}, ${mins} min</p>
        <button class="hero-sec" id="d-start">La faire aujourd'hui ${ic("chev")}</button></div></section>`
    : `<section class="hero"><div class="hero-coach" id="hero-coach"></div>
        <div class="hero-txt"><span class="hero-tag">Séance du jour</span><h2>${f.name}</h2><p>${line}</p></div>
        <button class="hero-go" id="d-start">${ic("play")} Commencer</button></section>`;

  // prochain repas
  const menu = dayMenu(dk), slots = slotsOf();
  const nowSlot = slotNow(), order = slots.map((s) => s.id);
  const next = menu.filter((m) => m.r && !jAteMenu(dk, m.s.id) && !jDay(dk).some((x) => x.slot === m.s.id)).sort((a, b) => ((order.indexOf(a.s.id) - order.indexOf(nowSlot) + order.length) % order.length) - ((order.indexOf(b.s.id) - order.indexOf(nowSlot) + order.length) % order.length))[0];

  // poids : rappel le jour de la pesée
  const b = store.profile.body || [], last = b[b.length - 1], tr = weightTrend();
  const R = typeof remSt === "function" ? remSt() : {}, weighDay = R.weigh && (now.getDay() + 6) % 7 === R.weighDay && !(last && last.d === dk);
  $("#d-kg").value = ""; $("#d-kg").placeholder = last ? nb(last.kg) : "70";
  $("#d-whint").textContent = last ? `Dernière pesée : ${nb(last.kg)} kg le ${new Date(last.d + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}${tr ? ` · ${tr.rate > 0 ? "+" : ""}${nb(Math.round(tr.rate * 100) / 100)} % par semaine` : ""}.` : "Pèse-toi une fois par semaine, le matin à jeun.";

  // le coach ne parle ici que s'il a quelque chose d'utile à dire
  const P = store.plan || {}, sp = today.spec;
  const coach = P.review && !P.review.seen ? "Ton bilan de la semaine est prêt."
    : !pr ? "Dis-moi ton objectif et je te crée un programme sur mesure."
    : !doneToday.length && (sp.easy || sp.light || legsTired()) ? $("#coach-msg").innerHTML : "";

  el.innerHTML = `
  <header class="top d-top">
    <div><p class="eyebrow">${ds[0].toUpperCase() + ds.slice(1)}</p><h1>${h < 5 || h >= 18 ? "Bonsoir" : h < 12 ? "Bonjour" : "Salut"}${name ? " " + esc(name) : ""}</h1></div>
    <button class="avatar" data-go="view-profile" aria-label="Mon profil">${name ? esc(name[0].toUpperCase()) : ic("user")}</button>
  </header>

  <section class="d-week" data-go="view-history" aria-label="Ma semaine">${days.map((d) => `<div class="${d.cls}"><small>${d.l}</small><span>${d.cls.startsWith("done") ? ic("check") : d.n}</span></div>`).join("")}</section>

  ${sess}

  <div class="quick-acts">
    <button data-jadd="now|">${ic("utensils")}Repas</button>
    <button data-dw="1">${ic("drop")}Eau</button>
    <button data-run-new>${ic("run")}Run</button>
    <button data-open="sheet-weight" class="${weighDay ? "due" : ""}">${ic("scale")}${weighDay ? "Pesée !" : "Poids"}</button>
  </div>

  <section class="card-p d-goals">
    ${goalRing(minDone / minGoal, "var(--accent)", "bolt", `${minDone} min`, `sur ${minGoal}`, "view-home")}
    ${goalRing(T.k / N.kcal, "var(--kcal)", "flame", kf(T.k), `sur ${kf(N.kcal)} kcal`, "view-meals")}
    ${goalRing(water / N.water, "var(--water)", "drop", `${nb(Math.round(water * 100) / 100)} L`, `sur ${nb(N.water)} L`, "view-meals")}
  </section>

  <section class="card-p d-rows">
    ${coach ? `<button class="row" data-go="view-coach">${ic("chat")}<span><small>Ton coach</small><b>${coach}</b></span>${ic("chev", "row-c")}</button>` : ""}
    ${next ? `<div class="row"><i>${next.r.emo}</i><span><small>${next.s.n} conseillé · ${kf(next.mac.k)} kcal</small><b>${esc(next.r.n)}</b></span><button class="eat-btn" data-eat="${dk}|${next.s.id}" aria-label="Je l'ai mangé">${ic("check")}</button></div>` : ""}
    ${formeCardHTML()}
  </section>
  `;
  xpCheck();
  // le coach animé dans la carte séance
  const hc = $("#hero-coach");
  if (heroCoach) { heroCoach.destroy(); heroCoach = null; }
  if (hc) { heroCoach = Coach.create(hc); heroCoach.setExercise(today.picks[0], f.color); }
}
document.addEventListener("click", (e) => {
  if (e.target.closest("#d-start")) { e.stopPropagation(); return startSession(today); }
  const w = e.target.closest("[data-dw]");
  if (w) {
    e.stopPropagation();
    const dk = dayKey(), old = store.meals.water[dk] || 0, nw = Math.max(0, old + +w.dataset.dw);
    store.meals.water[dk] = nw; save(); if (nw > old) Sante.water(250);
    toastMsg(`Un verre ajouté : ${nb(nw * 0.25)} L aujourd'hui`);
    return renderToday();
  }
});
document.addEventListener("submit", (e) => {
  if (e.target.id !== "d-wform") return;
  e.preventDefault();
  const kg = parseFloat(String($("#d-kg").value).replace(",", "."));
  if (!(kg >= 30 && kg <= 250)) return $("#d-kg").focus();
  addWeight(kg); closeSheets();
  const m = nutriCheck();
  toastMsg(m ? "⚖️ " + m.split(".")[0] + "." : `⚖️ ${nb(kg)} kg enregistré`);
  renderToday();
});

// l'appli s'ouvre sur « Aujourd'hui »
showView("view-today");
