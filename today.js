/* Élan — tableau de bord « Aujourd'hui » : anneaux, semaine, séance, assiette, eau, poids, coach. */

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
  const minGoal = pr ? pr.duration : store.duration || 20;
  const water = (store.meals.water[dk] || 0) * 0.25;
  const rings = [
    { v: minDone / minGoal, col: "var(--accent)", lab: "Bouger", val: `${minDone}/${minGoal} min` },
    { v: T.k / N.kcal, col: "var(--kcal)", lab: "Manger", val: `${kf(T.k)}/${kf(N.kcal)} kcal` },
    { v: water / N.water, col: "var(--water)", lab: "Boire", val: `${nb(Math.round(water * 100) / 100)}/${nb(N.water)} L` },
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
  const sess = doneToday.length
    ? `<div class="d-done"><span class="d-big">✅</span><div><b>Séance faite</b><small>${minDone} min · ${kf(doneToday.reduce((a, x) => a + (x.kcal || 0), 0))} kcal brûlées</small></div></div>
       <button class="btn-ghost sm" data-go="view-home">Refaire une séance</button>`
    : `<div class="d-sess" style="--focus:${f.color}"><span class="tag">${N.train ? (today.spec.src === "program" ? `Séance ${today.spec.idx + 1}/${pr.sessions.length}` : "Séance du jour") : "Jour de repos · séance libre"}</span>
        <h2>${f.name}</h2><p class="sub">⏱ ${mins} min · ${today.n} exercices · ${LEVELS[today.level - 1] || ""}</p></div>
       <button class="btn-primary" id="d-start">▶&nbsp; Commencer</button>`;

  // prochain repas
  const menu = dayMenu(dk), slots = slotsOf();
  const nowSlot = slotNow(), order = slots.map((s) => s.id);
  const next = menu.filter((m) => m.r && !jAteMenu(dk, m.s.id) && !jDay(dk).some((x) => x.slot === m.s.id)).sort((a, b) => ((order.indexOf(a.s.id) - order.indexOf(nowSlot) + order.length) % order.length) - ((order.indexOf(b.s.id) - order.indexOf(nowSlot) + order.length) % order.length))[0];
  const left = N.kcal - T.k;
  const mini = (v, max, lab, col) => `<div class="d-mac"><small>${lab}</small><div class="mac-t"><div style="width:${Math.min(100, (v / max) * 100)}%;background:${col}"></div></div><span>${r0(v)}/${max} g</span></div>`;

  // poids
  const b = store.profile.body || [], last = b[b.length - 1], tr = typeof weightTrend === "function" ? weightTrend() : null;
  const weighed = last && (now - new Date(last.d + "T12:00")) / 864e5 < 6;

  // le mot du coach
  const P = store.plan || {};
  const coach = P.review && !P.review.seen ? P.review.lines[0] + " <b>Voir le bilan →</b>" : $("#coach-msg") ? $("#coach-msg").innerHTML : "";

  el.innerHTML = `
  <header class="top d-top">
    <div><p class="eyebrow">${ds[0].toUpperCase() + ds.slice(1)}</p><h1>${h < 5 || h >= 18 ? "Bonsoir" : "Salut"}${name ? " " + esc(name) : ""} 👋</h1></div>
    <button class="avatar" data-go="view-profile" aria-label="Mon profil">${name ? esc(name[0].toUpperCase()) : "👤"}</button>
  </header>

  <section class="card-p d-rings">
    ${ringSVG(rings, 132, 13)}
    <div class="d-leg">${rings.map((r) => `<div><i style="background:${r.col}"></i><small>${r.lab}</small><b>${r.val}</b></div>`).join("")}</div>
  </section>

  <section class="d-week">${days.map((d) => `<div class="${d.cls}"><small>${d.l}</small><span>${d.n}</span></div>`).join("")}</section>
  <p class="d-wsum">${thisW}/${weekGoal()} séances cette semaine${streakDays() > 1 ? ` · 🔥 ${streakDays()} jours d'affilée` : ""}</p>

  <section class="card-p d-card">${sess}</section>

  <section class="card-p d-card" data-go="view-meals">
    <div class="cp-h"><h3>🍽️ Nutrition</h3><span class="d-left ${left < 0 ? "neg" : ""}"><b>${kf(Math.abs(left))}</b> kcal ${left < 0 ? "en trop" : "restantes"}</span></div>
    ${mini(T.p, N.prot, "Protéines", "var(--prot)")}${mini(T.c, N.carb, "Glucides", "var(--carb)")}${mini(T.f, N.fat, "Lipides", "var(--fat)")}
    ${next ? `<div class="d-next"><span class="d-emo">${next.r.emo}</span><div><small>${next.s.emo} ${next.s.n} conseillé</small><b>${esc(next.r.n)}</b><small>${kf(next.mac.k)} kcal · ${r0(next.mac.p)} g de protéines</small></div><button class="chip sm on" data-eat="${dk}|${next.s.id}">✓ Mangé</button></div>` : ""}
    <button class="j-add" data-jadd="now|">＋ Ajouter ce que j'ai mangé</button>
  </section>

  <div class="d-two">
    <section class="card-p d-water">
      <h3>💧 Eau</h3><b>${nb(Math.round(water * 100) / 100)} <small>/ ${nb(N.water)} L</small></b>
      <div class="d-wbtn"><button data-dw="-1" aria-label="Enlever un verre">−</button><button data-dw="1" aria-label="Ajouter un verre">＋ 25 cl</button></div>
    </section>
    <section class="card-p d-weight">
      <h3>⚖️ Poids</h3><b>${last ? nb(last.kg) + " <small>kg</small>" : "—"}</b>
      <small class="muted">${tr ? `${tr.rate > 0 ? "+" : ""}${nb(Math.round(tr.rate * 100) / 100)} % / sem.` : weighed ? "Pesé cette semaine" : "Pèse-toi cette semaine"}</small>
      <form class="d-wform" id="d-wform"><input id="d-kg" inputmode="decimal" placeholder="${last ? nb(last.kg) : "kg"}" aria-label="Mon poids du jour"><button aria-label="Enregistrer">✓</button></form>
    </section>
  </div>

  ${coach ? `<section class="card-p d-coach" data-go="view-coach"><span class="d-cava">🧑‍🏫</span><p>${coach}</p></section>` : ""}
  `;
}
function streakDays() {
  const s = new Set(store.history.map((h) => dayKey(new Date(h.date))));
  let k = 0; const d = new Date();
  if (!s.has(dayKey(d))) d.setDate(d.getDate() - 1);
  while (s.has(dayKey(d))) { k++; d.setDate(d.getDate() - 1); }
  return k;
}

document.addEventListener("click", (e) => {
  if (e.target.id === "d-start") { e.stopPropagation(); return startSession(today); }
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
