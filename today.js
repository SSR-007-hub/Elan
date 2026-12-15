/* Élan — tableau de bord « Aujourd'hui » : anneaux, semaine, séance, assiette, eau, poids, coach. */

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
  const rings = [
    { v: minDone / minGoal, col: "var(--accent)", lab: "Bouger", val: `${minDone} / ${minGoal} min` },
    { v: T.k / N.kcal, col: "var(--kcal)", lab: "Manger", val: `${kf(T.k)} / ${kf(N.kcal)}` },
    { v: water / N.water, col: "var(--water)", lab: "Boire", val: `${nb(Math.round(water * 100) / 100)} / ${nb(N.water)} L` },
  ];

  // la semaine (lundi → dimanche)
  const ws = weekStart(), days = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(ws); d.setDate(d.getDate() + i);
    const k = dayKey(d), done = store.history.some((x) => dayKey(new Date(x.date)) === k);
    const plan = isTrainDay(k), past = k < dk;
    days.push({ l: "LMMJVSD"[i], n: d.getDate(), cls: done ? "done" : k === dk ? "today" + (plan ? " plan" : "") : plan ? (past ? "miss" : "plan") : "rest" });
  }
  const thisW = store.history.filter((x) => new Date(x.date) >= ws).length;

  // séance du jour
  const f = focusOf(today.focus), mins = Math.round(today.total / 60);
  const burnedToday = doneToday.reduce((a, x) => a + (x.kcal || 0), 0);
  const sessTag = N.train ? (today.spec.src === "program" ? `Séance ${today.spec.idx + 1} sur ${pr.sessions.length}` : "Séance du jour") : "Jour de repos";
  const onlyRun = doneToday.length && doneToday.every((x) => x.run);
  const sess = doneToday.length
    ? `<section class="hero done" style="--focus:var(--accent)">
        <div class="hero-txt"><span class="hero-tag">${ic(onlyRun ? "run" : "check")} ${onlyRun ? "Run terminé" : "Séance terminée"}</span><h2>Bien joué${name ? " " + esc(name) : ""} !</h2>
        <p>${minDone} min d'effort · ${kf(burnedToday)} kcal brûlées</p>
        <button class="hero-sec" data-go="view-home">${onlyRun ? "Faire aussi ma séance" : "Refaire une séance"} ${ic("chev")}</button></div>
        <div class="hero-trophy">${ic("trophy")}</div></section>`
    : `<section class="hero" style="--focus:${f.color}">
        <div class="hero-coach" id="hero-coach"></div>
        <div class="hero-txt"><span class="hero-tag">${ic(N.train ? "bolt" : "moon")} ${sessTag}</span>
          <h2>${f.name}</h2>
          <div class="hero-meta"><span>${ic("clock")}${mins} min</span><span>${ic("dumbbell")}${today.n} exos</span><span>${ic("chart")}${LEVELS[today.level - 1] || ""}</span></div>
          <button class="hero-go" id="d-start">${ic("play")} Commencer</button>
        </div></section>`;

  // prochain repas
  const menu = dayMenu(dk), slots = slotsOf();
  const nowSlot = slotNow(), order = slots.map((s) => s.id);
  const next = menu.filter((m) => m.r && !jAteMenu(dk, m.s.id) && !jDay(dk).some((x) => x.slot === m.s.id)).sort((a, b) => ((order.indexOf(a.s.id) - order.indexOf(nowSlot) + order.length) % order.length) - ((order.indexOf(b.s.id) - order.indexOf(nowSlot) + order.length) % order.length))[0];
  const left = N.kcal - T.k;

  // poids
  const b = store.profile.body || [], last = b[b.length - 1], tr = typeof weightTrend === "function" ? weightTrend() : null;
  const weighed = last && (now - new Date(last.d + "T12:00")) / 864e5 < 6;
  const R = typeof remSt === "function" ? remSt() : {}, weighDay = R.weigh && (now.getDay() + 6) % 7 === R.weighDay && !(last && last.d === dk);
  const glasses = Math.ceil((N.water * 1000) / 250), wn = store.meals.water[dk] || 0;

  // le mot du coach
  const P = store.plan || {};
  const coach = P.review && !P.review.seen ? P.review.lines[0] + " <b>Voir le bilan</b>" : $("#coach-msg") ? $("#coach-msg").innerHTML : "";
  const pctDay = Math.round(((Math.min(1, rings[0].v) + Math.min(1, rings[1].v) + Math.min(1, rings[2].v)) / 3) * 100);
  const streak = streakDays();

  el.innerHTML = `
  <header class="top d-top">
    <div><p class="eyebrow">${ds[0].toUpperCase() + ds.slice(1)}</p><h1>${h < 5 || h >= 18 ? "Bonsoir" : h < 12 ? "Bonjour" : "Salut"}${name ? ` <span class="grad">${esc(name)}</span>` : ""}</h1>${xpChipHTML()}</div>
    <button class="avatar" data-go="view-profile" aria-label="Mon profil">${name ? esc(name[0].toUpperCase()) : ic("user")}</button>
  </header>

  ${sess}
  <button class="run-add" data-run-new>${ic("run")}<span>Ajouter un run</span>${ic("plus")}</button>

  ${formeCardHTML()}

  <section class="card-p d-rings">
    <div class="d-ringbox">${ringSVG(rings, 140, 10)}<div class="d-rc"><b>${pctDay}<small>%</small></b><span>de ta journée</span></div></div>
    <div class="d-leg">${rings.map((r, i) => `<div>${ib(["bolt", "flame", "drop"][i], r.col)}<span><small>${r.lab}</small><b>${r.val}</b></span></div>`).join("")}</div>
  </section>

  <section class="card-p d-wk">
    <div class="cp-h"><h3>Cette semaine</h3><span class="d-wsum">${streak > 1 ? `<span class="d-streak">${ic("flame")} ${streak} jours</span>` : ""}<b>${thisW}/${weekGoal()}</b> séances</span></div>
    <div class="d-week">${days.map((d) => `<div class="${d.cls}"><small>${d.l}</small><span>${d.cls.startsWith("done") ? ic("check") : d.n}</span></div>`).join("")}</div>
  </section>

  <section class="card-p d-card" data-go="view-meals">
    <div class="cp-h"><h3>${ib("utensils", "var(--kcal)")} Nutrition</h3><span class="d-left ${left < 0 ? "neg" : ""}"><b>${kf(Math.abs(left))}</b> kcal ${left < 0 ? "en trop" : "restantes"}</span></div>
    <div class="d-macs">${miniRing(T.p, N.prot, "var(--prot)", "Protéines")}${miniRing(T.c, N.carb, "var(--carb)", "Glucides")}${miniRing(T.f, N.fat, "var(--fat)", "Lipides")}</div>
    ${next ? `<div class="d-next"><span class="d-emo">${next.r.emo}</span><div><small>${next.s.n} conseillé</small><b>${esc(next.r.n)}</b><small>${kf(next.mac.k)} kcal · ${r0(next.mac.p)} g de protéines</small></div><button class="eat-btn" data-eat="${dk}|${next.s.id}" aria-label="Je l'ai mangé">${ic("check")}</button></div>` : ""}
    <button class="j-add" data-jadd="now|">${ic("plus")} Ajouter ce que j'ai mangé</button>
  </section>

  <div class="d-two">
    <section class="card-p d-water">
      <h3>${ib("drop", "var(--water)")} Eau</h3>
      <b>${nb(Math.round(water * 100) / 100)}<small> / ${nb(N.water)} L</small></b>
      <div class="d-glass">${Array.from({ length: glasses }, (_, i) => `<i class="${i < wn ? "on" : ""}"></i>`).join("")}</div>
      <div class="d-wbtn"><button data-dw="-1" aria-label="Enlever un verre">${ic("minus")}</button><button data-dw="1" aria-label="Ajouter un verre">${ic("plus")} 25 cl</button></div>
    </section>
    <section class="card-p d-weight ${weighDay ? "due" : ""}">
      <h3>${ib("scale", "var(--fat)")} Poids</h3>
      <b>${last ? nb(last.kg) + "<small> kg</small>" : "—"}</b>
      <span class="d-trend ${tr ? (tr.rate < 0 ? "down" : "up") : ""}">${tr ? `${tr.rate > 0 ? "+" : ""}${nb(Math.round(tr.rate * 100) / 100)} % / sem.` : weighed ? "Pesé cette semaine" : "Pèse-toi cette semaine"}${weighDay ? " · <b>C'est le jour de la pesée !</b>" : ""}</span>
      <form class="d-wform" id="d-wform"><input id="d-kg" inputmode="decimal" placeholder="${last ? nb(last.kg) : "kg"}" aria-label="Mon poids du jour"><button aria-label="Enregistrer">${ic("check")}</button></form>
    </section>
  </div>

  ${coach ? `<section class="card-p d-coach" data-go="view-coach"><span class="d-cava">${ic("chat")}</span><div><small>Ton coach</small><p>${coach}</p></div>${ic("chev", "d-chev")}</section>` : ""}
  `;
  xpCheck();
  // le coach animé dans la carte séance
  const hc = $("#hero-coach");
  if (heroCoach) { heroCoach.destroy(); heroCoach = null; }
  if (hc) { heroCoach = Coach.create(hc); heroCoach.setExercise(today.picks[0], f.color); }
}
function streakDays() {
  const s = new Set(store.history.map((h) => dayKey(new Date(h.date))));
  let k = 0; const d = new Date();
  if (!s.has(dayKey(d))) d.setDate(d.getDate() - 1);
  while (s.has(dayKey(d))) { k++; d.setDate(d.getDate() - 1); }
  return k;
}

document.addEventListener("click", (e) => {
  if (e.target.closest("#d-start")) { e.stopPropagation(); return startSession(today); }
  const w = e.target.closest("[data-dw]");
  if (w) {
    e.stopPropagation();
    const dk = dayKey(), old = store.meals.water[dk] || 0, nw = Math.max(0, old + +w.dataset.dw);
    store.meals.water[dk] = nw; save(); if (nw > old) Sante.water(250);
    return renderToday();
  }
  if (e.target.closest(".d-wform")) e.stopPropagation();
});
document.addEventListener("submit", (e) => {
  if (e.target.id !== "d-wform") return;
  e.preventDefault();
  const kg = parseFloat(String($("#d-kg").value).replace(",", "."));
  if (!(kg >= 30 && kg <= 250)) return $("#d-kg").focus();
  addWeight(kg);
  const m = nutriCheck();
  toastMsg(m ? "⚖️ " + m.split(".")[0] + "." : `⚖️ ${nb(kg)} kg enregistré`);
  renderToday();
});

// l'appli s'ouvre sur « Aujourd'hui »
showView("view-today");
