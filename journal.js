/* Élan — journal alimentaire : ce que tu as vraiment mangé.
   Aliments de l'appli (hors ligne), recettes du menu, et la base gratuite Open Food Facts (en ligne). */

const jSt = () => (store.journal = store.journal || {});
const jDay = (dk) => jSt()[dk] || [];
const jTotals = (dk) => jDay(dk).reduce((a, x) => ({ k: a.k + x.k, p: a.p + x.p, c: a.c + x.c, f: a.f + x.f }), { k: 0, p: 0, c: 0, f: 0 });
const jLogged = (dk) => jDay(dk).length > 0;
const r0 = (x) => Math.round(x);
const kf = (x) => r0(x).toLocaleString("fr-FR");

function jAdd(dk, item) {
  const J = jSt();
  (J[dk] = J[dk] || []).push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), ...item });
  // on garde 90 jours
  const keys = Object.keys(J).sort();
  while (keys.length > 90) delete J[keys.shift()];
  save();
}
function jRemove(dk, id) { const J = jSt(); J[dk] = jDay(dk).filter((x) => x.id !== id); save(); }

/* le créneau du moment (pour « Ajouter » sans préciser) */
function slotNow() {
  const h = new Date().getHours(), ids = slotsOf().map((s) => s.id);
  const want = h < 11 ? "matin" : h < 15 ? "midi" : h < 18 && ids.includes("gouter") ? "gouter" : "soir";
  return ids.includes(want) ? want : ids[ids.length - 1];
}
/* manger le plat proposé par le menu */
function jEatMenu(dk, slotId) {
  const m = dayMenu(dk).find((x) => x.s.id === slotId);
  if (!m || !m.r) return;
  jAdd(dk, { slot: slotId, n: m.r.n, emo: m.r.emo, q: "1 portion", k: m.mac.k, p: m.mac.p, c: m.mac.c, f: m.mac.f, src: "menu", ref: dk + "|" + slotId });
}
const jAteMenu = (dk, slotId) => jDay(dk).some((x) => x.ref === dk + "|" + slotId);

/* ================= écran « Journal » ================= */
let jOff = 0; // 0 = aujourd'hui, -1 = hier…
function journalHTML() {
  const d = new Date(); d.setDate(d.getDate() + jOff);
  const dk = dayKey(d), N = needs(dk), T = jTotals(dk), left = N.kcal - T.k;
  const label = jOff === 0 ? "Aujourd'hui" : jOff === -1 ? "Hier" : d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "short" });
  const pct = Math.min(1, T.k / N.kcal), over = left < 0;
  const bar = (v, max, lab, col) => `<div class="mac"><div class="mac-h"><span>${lab}</span><b>${r0(v)} / ${max} g</b></div><div class="mac-t"><div style="width:${Math.min(100, (v / max) * 100)}%;background:${col}"></div></div></div>`;
  const menu = dayMenu(dk);
  const slots = slotsOf().map((s) => {
    const items = jDay(dk).filter((x) => x.slot === s.id), sk = items.reduce((a, x) => a + x.k, 0);
    const m = menu.find((x) => x.s.id === s.id);
    const sug = m && m.r && !jAteMenu(dk, s.id) ? `<div class="j-sug"><span>💡 ${esc(m.r.n)} · ${kf(m.mac.k)} kcal</span><button class="chip sm on" data-eat="${dk}|${s.id}">✓ Mangé</button></div>` : "";
    return `<section class="j-slot">
      <div class="j-sh"><b>${s.emo} ${s.n}</b><span>${sk ? kf(sk) + " kcal" : ""}</span></div>
      ${items.map((x) => `<div class="j-it"><span class="j-e">${x.emo || "🍽️"}</span><div><b>${esc(x.n)}</b><small>${esc(x.q || "")} · ${r0(x.p)} g prot.</small></div><span class="j-k">${kf(x.k)}</span><button class="j-x" data-jdel="${dk}|${x.id}" aria-label="Retirer">✕</button></div>`).join("")}
      ${sug}
      <button class="j-add" data-jadd="${dk}|${s.id}">＋ Ajouter un aliment</button>
    </section>`;
  }).join("");
  const w = store.meals.water[dk] || 0, glasses = Math.ceil((N.water * 1000) / 250);
  return `
  <div class="j-nav"><button data-joff="-1" aria-label="Jour précédent">‹</button><b>${label[0].toUpperCase() + label.slice(1)}</b><button data-joff="1" ${jOff >= 0 ? "disabled" : ""} aria-label="Jour suivant">›</button></div>
  <section class="card-p j-sum">
    <div class="j-ring">${ringSVG([{ v: pct, col: over ? "#ff5a6e" : "var(--kcal)" }], 120, 12)}<div class="j-rc"><b>${kf(Math.abs(left))}</b><span>${over ? "kcal en trop" : "kcal restantes"}</span></div></div>
    <div class="j-eq">
      <div><small>Objectif</small><b>${kf(N.kcal)}</b></div><div class="j-op">−</div>
      <div><small>Mangé</small><b>${kf(T.k)}</b></div><div class="j-op">=</div>
      <div><small>Reste</small><b class="${over ? "neg" : ""}">${kf(left)}</b></div>
    </div>
    ${N.train ? `<p class="hint">🏋️ Jour de séance : ${N.burned ? `ta séance a brûlé ${kf(N.burned)} kcal, déjà ajoutées à ton objectif.` : "ton objectif inclut la séance prévue."}</p>` : ""}
    ${bar(T.p, N.prot, "Protéines", "var(--prot)")}${bar(T.c, N.carb, "Glucides", "var(--carb)")}${bar(T.f, N.fat, "Lipides", "var(--fat)")}
  </section>
  ${slots}
  <section class="card-p"><div class="cp-h"><h3>💧 Eau</h3><b class="big-p">${nb(Math.round(w * 0.25 * 100) / 100)} / ${nb(N.water)} L</b></div>
    <div class="glasses">${Array.from({ length: glasses }, (_, i) => `<button class="glass ${i < w ? "on" : ""}" data-w="${i + 1}" data-wdk="${dk}" aria-label="${i + 1} verre${i ? "s" : ""}">${i < w ? "💧" : "○"}</button>`).join("")}</div>
    <p class="hint">Touche un verre (25 cl) à chaque fois que tu bois.</p></section>
  <p class="hint disc">Valeurs indicatives. Les produits en ligne viennent d'Open Food Facts, une base collaborative gratuite : vérifie l'étiquette en cas de doute.</p>`;
}

/* anneaux (réutilisés par le tableau de bord) */
function ringSVG(rings, size = 120, sw = 12) {
  const c = size / 2;
  return `<svg class="rings" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">${rings.map((r, i) => {
    const rad = c - sw / 2 - i * (sw + 4), L = 2 * Math.PI * rad, v = Math.max(0, Math.min(1, r.v || 0));
    return `<circle cx="${c}" cy="${c}" r="${rad}" fill="none" stroke="${r.col}" stroke-opacity=".18" stroke-width="${sw}"/>
      <circle cx="${c}" cy="${c}" r="${rad}" fill="none" stroke="${r.col}" stroke-width="${sw}" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - v)}" transform="rotate(-90 ${c} ${c})"/>`;
  }).join("")}</svg>`;
}

/* ================= panneau « Ajouter un aliment » ================= */
let fd = { dk: null, slot: null, pick: null, off: [], timer: null, q: "" };
function openFood(dk, slot) {
  fd = { dk: dk || dayKey(), slot: slot || slotNow(), pick: null, off: [], timer: null, q: "" };
  openSheet("sheet-food");
  renderFood();
  setTimeout(() => $("#fd-q") && $("#fd-q").focus(), 250);
}
function recentFoods() {
  const seen = new Set(), out = [];
  Object.keys(jSt()).sort().reverse().forEach((dk) => jDay(dk).slice().reverse().forEach((x) => {
    if (x.src === "quick" || seen.has(x.n) || out.length >= 8) return;
    seen.add(x.n); out.push(x);
  }));
  return out;
}
function localSearch(q) {
  const t = Savoir.N(q).trim(); if (t.length < 2) return [];
  const words = t.split(" ");
  const ok = (name) => { const n = Savoir.N(name); return words.every((w) => n.includes(" " + w) || n.includes(w)); };
  const foods = Object.entries(FOODS).filter(([, f]) => ok(f.n)).slice(0, 8).map(([id, f]) => ({ type: "food", id, n: f.n, k100: f.k, p100: f.p, c100: f.c, f100: f.f, unit: f.u, emo: "🥄" }));
  const recs = RECIPES.filter((r) => ok(r.n)).slice(0, 5).map((r) => { const m = macros(ingOf(r)); return { type: "recipe", id: r.id, n: r.n, emo: r.emo, portion: m }; });
  return foods.concat(recs);
}
async function offSearch(q) {
  const url = `https://fr.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=15&fields=code,product_name,product_name_fr,brands,nutriments,serving_quantity`;
  for (let tries = 0; tries < 2; tries++) {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error(r.status);
      const d = await r.json();
      return (d.products || []).map((p) => {
        const nu = p.nutriments || {}, k = nu["energy-kcal_100g"] ?? (nu.energy_100g ? nu.energy_100g / 4.184 : null);
        const name = (p.product_name_fr || p.product_name || "").trim();
        if (!name || k == null) return null;
        return { type: "off", id: p.code, n: name + (p.brands ? ` · ${p.brands.split(",")[0]}` : ""), k100: +k, p100: +(nu.proteins_100g || 0), c100: +(nu.carbohydrates_100g || 0), f100: +(nu.fat_100g || 0), serving: +p.serving_quantity || null, emo: "🛒" };
      }).filter(Boolean);
    } catch (e) { await new Promise((ok) => setTimeout(ok, 700)); }
  }
  return null;
}
function foodRow(x, i, list) {
  const kcal = x.type === "recipe" ? `${kf(x.portion.k)} kcal / portion` : x.type === "recent" ? `${kf(x.k)} kcal · ${esc(x.q || "")}` : `${kf(x.k100)} kcal / 100 g`;
  return `<button class="fd-row" data-fd="${list}|${i}"><span>${x.emo || "🍽️"}</span><div><b>${esc(x.n)}</b><small>${kcal}</small></div><i>＋</i></button>`;
}
let fdLists = {};
function renderFood() {
  const el = $("#fd-body"); if (!el) return;
  $("#fd-slots").innerHTML = slotsOf().map((s) => `<button class="chip sm ${fd.slot === s.id ? "on" : ""}" data-fslot="${s.id}">${s.emo} ${s.n}</button>`).join("");
  if (fd.pick) return renderPick();
  const q = fd.q.trim();
  fdLists = { r: q ? [] : recentFoods().map((x) => ({ ...x, type: "recent" })), l: localSearch(q), o: fd.off || [] };
  let h = "";
  if (!q) {
    h += fdLists.r.length ? `<p class="label">Récents</p>${fdLists.r.map((x, i) => foodRow(x, i, "r")).join("")}` : `<p class="hint">Cherche un aliment (« riz », « skyr ») ou une marque. Tes aliments récents apparaîtront ici.</p>`;
  } else {
    if (fdLists.l.length) h += `<p class="label">Dans l'appli</p>${fdLists.l.map((x, i) => foodRow(x, i, "l")).join("")}`;
    h += `<p class="label">Produits du commerce <span class="muted">· Open Food Facts</span></p>`;
    if (fd.off === null) h += `<p class="hint">Recherche en ligne impossible (pas de connexion ?). Les aliments de l'appli marchent hors ligne.</p>`;
    else if (fd.loading) h += `<p class="hint">Recherche…</p>`;
    else if (!fd.off.length) h += `<p class="hint">${q.length < 3 ? "Tape au moins 3 lettres." : "Aucun produit trouvé."}</p>`;
    else h += fdLists.o.map((x, i) => foodRow(x, i, "o")).join("");
  }
  h += `<button class="j-add quick" data-fquick="1">⚡ Ajout rapide (calories seulement)</button>`;
  el.innerHTML = h;
}
function renderPick() {
  const x = fd.pick, el = $("#fd-body");
  if (x.type === "quick") {
    el.innerHTML = `<p class="label">Ajout rapide</p>
      <div class="fd-form"><label>Nom<input id="fq-n" placeholder="ex. Repas au resto" maxlength="40"></label><label>Calories<input id="fq-k" type="number" inputmode="numeric" placeholder="kcal"></label><label>Protéines (g)<input id="fq-p" type="number" inputmode="decimal" placeholder="facultatif"></label></div>
      <div class="x-actions"><button class="btn-small ghost" data-fback="1">‹ Retour</button><button class="btn-small" id="fd-ok">Ajouter</button></div>`;
    return;
  }
  if (x.type === "recipe" || x.type === "recent") {
    const base = x.type === "recipe" ? x.portion : x;
    const f = fd.mult || 1;
    el.innerHTML = `<div class="fd-pick"><span class="r-emo">${x.emo || "🍽️"}</span><b>${esc(x.n)}</b>
      <p class="muted">${x.type === "recipe" ? "1 portion standard" : esc(x.q || "")}</p>
      <div class="chips wrap">${[0.5, 1, 1.5, 2].map((m) => `<button class="chip sm ${f === m ? "on" : ""}" data-mult="${m}">× ${String(m).replace(".", ",")}</button>`).join("")}</div>
      <div class="fd-k"><b>${kf(base.k * f)}</b> kcal · ${r0(base.p * f)} g prot. · ${r0(base.c * f)} g gluc. · ${r0(base.f * f)} g lip.</div></div>
      <div class="x-actions"><button class="btn-small ghost" data-fback="1">‹ Retour</button><button class="btn-small" id="fd-ok">Ajouter</button></div>`;
    return;
  }
  const g = fd.grams || (x.unit ? x.unit.w : x.serving || 100);
  fd.grams = g;
  const k = (x.k100 * g) / 100;
  const quick = [x.unit && [x.unit.w, `1 ${x.unit.s}`], x.serving && [x.serving, `1 portion (${r0(x.serving)} g)`], [50, "50 g"], [100, "100 g"], [150, "150 g"], [200, "200 g"]].filter(Boolean);
  el.innerHTML = `<div class="fd-pick"><span class="r-emo">${x.emo}</span><b>${esc(x.n)}</b><p class="muted">${kf(x.k100)} kcal pour 100 g</p>
    <div class="fd-g"><input id="fd-grams" type="number" inputmode="decimal" value="${r0(g)}"><span>g</span></div>
    <div class="chips wrap">${quick.map(([w, l]) => `<button class="chip sm ${r0(w) === r0(g) ? "on" : ""}" data-grams="${w}">${l}</button>`).join("")}</div>
    <div class="fd-k"><b>${kf(k)}</b> kcal · ${r0((x.p100 * g) / 100)} g prot. · ${r0((x.c100 * g) / 100)} g gluc. · ${r0((x.f100 * g) / 100)} g lip.</div></div>
    <div class="x-actions"><button class="btn-small ghost" data-fback="1">‹ Retour</button><button class="btn-small" id="fd-ok">Ajouter</button></div>`;
}
function foodConfirm() {
  const x = fd.pick; let item;
  if (x.type === "quick") {
    const k = +$("#fq-k").value; if (!(k > 0 && k < 5000)) return $("#fq-k").focus();
    item = { n: $("#fq-n").value.trim() || "Ajout rapide", emo: "⚡", q: "", k, p: +$("#fq-p").value || 0, c: 0, f: 0, src: "quick" };
  } else if (x.type === "recipe" || x.type === "recent") {
    const b = x.type === "recipe" ? x.portion : x, f = fd.mult || 1;
    item = { n: x.n, emo: x.emo, q: x.type === "recipe" ? (f === 1 ? "1 portion" : `${String(f).replace(".", ",")} portion${f > 1 ? "s" : ""}`) : f === 1 ? x.q : `${x.q} × ${String(f).replace(".", ",")}`, k: b.k * f, p: b.p * f, c: b.c * f, f: b.f * f, src: x.type === "recipe" ? "recipe" : x.src };
  } else {
    const g = fd.grams || 100, m = g / 100;
    item = { n: x.n, emo: x.emo, q: `${r0(g)} g`, k: x.k100 * m, p: x.p100 * m, c: x.c100 * m, f: x.f100 * m, src: x.type };
  }
  jAdd(fd.dk, { slot: fd.slot, ...item });
  closeSheets();
  refreshFoodViews();
  toastMsg(`${item.emo || "✓"} ${item.n} ajouté (${kf(item.k)} kcal)`);
}
function toastMsg(t) {
  let el = $("#toast");
  if (!el) { el = document.createElement("div"); el.id = "toast"; document.body.appendChild(el); }
  el.textContent = t; el.classList.add("on");
  clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("on"), 2200);
}

document.addEventListener("input", (e) => {
  if (e.target.id === "fd-q") {
    fd.q = e.target.value; fd.off = []; fd.loading = fd.q.trim().length >= 3;
    renderFood(); clearTimeout(fd.timer);
    if (fd.loading) fd.timer = setTimeout(async () => { const q = fd.q.trim(); const r = await offSearch(q); if (q !== fd.q.trim()) return; fd.loading = false; fd.off = r; renderFood(); }, 450);
  }
  if (e.target.id === "fd-grams") { fd.grams = +e.target.value || 0; const x = fd.pick; $(".fd-k").innerHTML = `<b>${kf((x.k100 * fd.grams) / 100)}</b> kcal · ${r0((x.p100 * fd.grams) / 100)} g prot. · ${r0((x.c100 * fd.grams) / 100)} g gluc. · ${r0((x.f100 * fd.grams) / 100)} g lip.`; }
});
document.addEventListener("click", (e) => {
  const t = e.target;
  // dans le panneau
  if (t.closest("#sheet-food")) {
    const s = t.closest("[data-fslot]"); if (s) { fd.slot = s.dataset.fslot; return renderFood(); }
    const r = t.closest("[data-fd]"); if (r) { const [l, i] = r.dataset.fd.split("|"); fd.pick = fdLists[l][+i]; fd.grams = null; fd.mult = 1; return renderFood(); }
    if (t.closest("[data-fquick]")) { fd.pick = { type: "quick" }; return renderFood(); }
    if (t.closest("[data-fback]")) { fd.pick = null; return renderFood(); }
    const g = t.closest("[data-grams]"); if (g) { fd.grams = +g.dataset.grams; return renderPick(); }
    const m = t.closest("[data-mult]"); if (m) { fd.mult = +m.dataset.mult; return renderPick(); }
    if (t.id === "fd-ok") return foodConfirm();
    return;
  }
  // partout ailleurs (journal, tableau de bord)
  const add = t.closest("[data-jadd]"); if (add) { const [dk, slot] = add.dataset.jadd.split("|"); return openFood(dk === "now" ? dayKey() : dk, slot || null); }
  const eat = t.closest("[data-eat]"); if (eat) { const [dk, slot] = eat.dataset.eat.split("|"); jEatMenu(dk, slot); toastMsg("✓ Ajouté à ton journal"); return refreshFoodViews(); }
  const del = t.closest("[data-jdel]"); if (del) { const [dk, id] = del.dataset.jdel.split("|"); jRemove(dk, id); return refreshFoodViews(); }
  const off = t.closest("[data-joff]"); if (off) { jOff = Math.min(0, jOff + +off.dataset.joff); return refreshFoodViews(); }
});
function refreshFoodViews() {
  if ($("#view-meals").classList.contains("active")) renderMeals();
  if ($("#view-today") && $("#view-today").classList.contains("active") && typeof renderToday === "function") renderToday();
}
