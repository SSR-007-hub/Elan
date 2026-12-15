/* Élan — icônes au trait (style uniforme) et petits composants visuels. */
const ICONS = {
  flame: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.4 1.2-3.9 2.4-5 .2 1.6.9 2.6 2 3 .4-3.3-.4-5.7.6-8z"/>',
  bolt: '<path d="M13 2 4.5 13.5H12L11 22l8.5-11.5H12z"/>',
  dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
  run: '<circle cx="15.5" cy="4.5" r="1.9"/><path d="M6.5 10.5 10 7.5l4 1.8-2.6 5 3.6 2.4-1 5M11.4 14.3 9 17.5H4.5M14 9.3l2 2.7h3.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  drop: '<path d="M12 3s6.5 6.6 6.5 11a6.5 6.5 0 0 1-13 0C5.5 9.6 12 3 12 3z"/>',
  scale: '<rect x="3.5" y="4" width="17" height="16" rx="4"/><path d="M8.5 9.5a4.5 4.5 0 0 1 7 0L12 12z"/>',
  utensils: '<path d="M7 3v8a2 2 0 0 0 2 2v8M11 3v8M7 7h4"/><path d="M17 21V3c-2.2 1.2-3 3.6-3 6.5V14h3"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  chev: '<path d="m9 6 6 6-6 6"/>',
  play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>',
  chat: '<path d="M4 5.5h16v10H9l-5 4z"/>',
  leaf: '<path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15"/><path d="M5 19 13 11"/>',
  trophy: '<path d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v3M8.5 21h7M9.5 17h5v4h-5z"/>',
  moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
  bowl: '<path d="M3.5 11h17a8.5 8.5 0 0 1-17 0z"/><path d="M8 7c0-1.5 1-2 1-3.5M12 7c0-1.5 1-2 1-3.5"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  shuffle: '<path d="M4 7h3.5c4 0 5 10 9 10H20M4 17h3.5c1.4 0 2.4-1.2 3.2-2.8M13.3 9.8C14.1 8.2 15.1 7 16.5 7H20M17.5 4.5 20 7l-2.5 2.5M17.5 14.5 20 17l-2.5 2.5"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  today: '<circle cx="12" cy="12" r="8.5"/><path d="M12 12V7M12 12l3.2 1.9"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
  kettle: '<path d="M8.5 9.5 7.6 5.8A1.5 1.5 0 0 1 9 4h6a1.5 1.5 0 0 1 1.4 1.8l-.9 3.7"/><path d="M6 14.5a6 6 0 0 1 12 0c0 2.2-1 4-2.4 5.5H8.4C7 18.5 6 16.7 6 14.5z"/>',
  bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z"/><path d="M10 21h4"/>',
  data: '<path d="M12 3.5v11M7.5 10.5 12 15l4.5-4.5M4.5 16v2.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V16"/>',
  restart: '<path d="M4.5 12a7.5 7.5 0 1 0 2.4-5.5L4.5 8.8"/><path d="M4.5 4.5v4.3h4.3"/>',
  pause: '<path d="M8 5.5v13M16 5.5v13" stroke-width="4"/>',
  next: '<path d="M5.5 6v12l9-6z" fill="currentColor"/><path d="M18.5 6v12"/>',
  prev: '<path d="M18.5 6v12l-9-6z" fill="currentColor"/><path d="M5.5 6v12"/>',
  vol_full: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  vol_light: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6"/>',
  vol_off: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',
  back: '<path d="m15 6-6 6 6 6"/>',
  send: '<path d="M12 19V5.5M6 11l6-6 6 6"/>',
  video: '<rect x="3" y="6.5" width="12.5" height="11" rx="3"/><path d="m15.5 10.8 5-2.8v8l-5-2.8z"/>',
  scan: '<path d="M4 8V5h3M17 5h3v3M20 16v3h-3M7 19H4v-3M8 8.5v7M11 8.5v7M14 8.5v7M16.5 8.5v7"/>',
  lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  medal: '<circle cx="12" cy="15" r="5.5"/><path d="M9.2 10.2 5.8 3.5h4L12 8l2.2-4.5h4l-3.4 6.7"/>',
  crown: '<path d="M5 18.5 3.5 8l4.8 3.6L12 5l3.7 6.6L20.5 8 19 18.5z"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5.5 5 12.5 0 18M12 3c-5 5.5-5 12.5 0 18"/>',
  cap: '<path d="m2.5 9.5 9.5-4.5 9.5 4.5L12 14z"/><path d="M6.5 11.5V16c3 2.6 8 2.6 11 0v-4.5M21.5 9.5V15"/>',
  road: '<path d="M8 4 4.5 20M16 4l3.5 16M12 5v2.5M12 11v2.5M12 17v2.5"/>',
  mountain: '<path d="M2.5 19 9 7l4 7 2.5-3.5L21.5 19z"/>',
  tree: '<path d="M12 3 6.5 10.5H9L5 16.5h14l-4-6h2.5zM12 16.5V21"/>',
  egg: '<path d="M12 3.5c3.6 0 6.5 5.2 6.5 9.6a6.5 6.5 0 0 1-13 0c0-4.4 2.9-9.6 6.5-9.6z"/><circle cx="12" cy="13.5" r="2.6"/>',
  fish: '<path d="M6.5 12c2.2-3.6 5-5 8-5 2.8 0 4.9 2 6.5 5-1.6 3-3.7 5-6.5 5-3 0-5.8-1.4-8-5zM6.5 12 3 8.5v7zM16.5 11h.01"/>',
  meat: '<path d="M14.5 4a5.5 5.5 0 0 1 3.9 9.4c-1.8 1.8-5 2-7.4 1.6l-3.6 3.6a1.9 1.9 0 1 1-2-2L9 13c-.4-2.4-.2-5.6 1.6-7.4A5.5 5.5 0 0 1 14.5 4z"/>',
  fruit: '<path d="M12 8c-1.5-1.4-3.2-1.7-4.7-1C4.8 8.1 4.3 11.5 5.2 14.7c.9 3.1 2.8 5.8 4.7 5.8.8 0 1.3-.5 2.1-.5s1.3.5 2.1.5c1.9 0 3.8-2.7 4.7-5.8.9-3.2.4-6.6-2.1-7.7-1.5-.7-3.2-.4-4.7 1zM12 8c0-2 .8-3.7 2.5-4.7"/>',
  bread: '<path d="M4 10.5C4 7.5 7.5 6 12 6s8 1.5 8 4.5c0 1.2-.6 2-1.5 2.4V18h-13v-5.1C4.6 12.5 4 11.7 4 10.5z"/><path d="M10 10v4M14 10v4"/>',
  noodles: '<path d="M3.5 12h17a8.5 8.5 0 0 1-17 0zM8 12V4.5M11.5 12V4.5M5.5 5.5h14"/>',
  glass: '<path d="M6.5 4h11L16 20H8zM7.1 10h9.8"/>',
  jar: '<path d="M7 4h10M8 4v3c-1.5.7-2.5 2-2.5 3.5V18a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-7.5C18.5 9 17.5 7.7 16 7V4M5.5 12.5h13"/>',
  choc: '<rect x="6" y="3.5" width="12" height="17" rx="2"/><path d="M6 9.2h12M6 14.8h12M12 3.5v17"/>',
  mood1: '<circle cx="12" cy="12" r="9"/><path d="M8.5 16.2c1-1.5 2.1-2.2 3.5-2.2s2.5.7 3.5 2.2M8 9.2l2 1M16 9.2l-2 1"/>',
  mood2: '<circle cx="12" cy="12" r="9"/><path d="M9 15.2h6M9 10h.01M15 10h.01"/>',
  mood3: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14c1 1.4 2.1 2 3.5 2s2.5-.6 3.5-2M9 10h.01M15 10h.01"/>',
  mood4: '<circle cx="12" cy="12" r="9"/><path d="M7.8 13.5h8.4a4.2 4.2 0 0 1-8.4 0zM8 9.8c.6-.8 1.4-.8 2 0M14 9.8c.6-.8 1.4-.8 2 0"/>',
  eff1: '<path d="M6 19v-4.5"/><path d="M12 19V9.5M18 19V4.5" opacity=".28"/>',
  eff2: '<path d="M6 19v-4.5M12 19V9.5"/><path d="M18 19V4.5" opacity=".28"/>',
  eff3: '<path d="M6 19v-4.5M12 19V9.5M18 19V4.5"/>',
  sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
};
const ic = (n, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ""}</svg>`;
/* pastille colorée avec icône */
const ib = (n, col) => `<span class="ib" style="--c:${col}">${ic(n)}</span>`;

/* repas : l'emoji de la recette (ou d'un ancien journal) devient une icône au trait */
const FOOD_SET = { bowl: "🥣🍲🥘🍛🍱", egg: "🥚🍳", fruit: "🍎🍏🍌🍓🫐🍊🥥🍐", bread: "🍞🥞🍘🌯🍕🥙", fish: "🐟🐠🍣🍤", meat: "🍗🥩", leaf: "🥗🌱🥦🥕🥬🥑🍅🍠🍄🌶", noodles: "🥢🍝🍜", glass: "🥤🥛", jar: "🫙🍯", choc: "🍫", bolt: "⚡" };
const FOOD_IC = {};
Object.entries(FOOD_SET).forEach(([k, v]) => [...v].forEach((e) => (FOOD_IC[e] = k)));
const foodIc = (emo) => `<span class="fi">${ic(FOOD_IC[[...(emo || "")][0]] || "utensils")}</span>`;
/* ressenti d'une séance : une, deux ou trois barres d'effort */
const feelIc = (f) => ic({ facile: "eff1", bien: "eff2", dur: "eff3" }[f] || "check", "fe fe-" + (f || "x"));
/* anciens messages enregistrés : on retire les emojis à l'affichage */
const noEmo = (t) => String(t).replace(/\p{Extended_Pictographic}\uFE0F?(?:\u200D\p{Extended_Pictographic}\uFE0F?)* ?/gu, "").replace(/ +([.!?,\n]|$)/g, (m, p) => (p === "!" || p === "?" ? " " + p : p));

/* ---------- les deux jauges d'Élan : le cadran et la règle, graduées comme une montre ---------- */
function dial(v, col, { n = 60, sweep = 270, size = 200, len = 11, sw = 2, cls = "" } = {}) {
  const on = Math.round(Math.max(0, Math.min(1, v || 0)) * n), c = size / 2, full = sweep === 360;
  let h = "";
  for (let i = 0; i < n; i++) {
    const a = ((full ? -90 : 90 + (360 - sweep) / 2) + (i * sweep) / (full ? n : n - 1)) * Math.PI / 180, last = i === on - 1;
    const r1 = c - 2, r0 = r1 - len - (last ? len * 0.45 : 0), p = (r) => `${(c + r * Math.cos(a)).toFixed(1)} ${(c + r * Math.sin(a)).toFixed(1)}`;
    h += `<path d="M${p(r0)}L${p(r1)}" class="${i < on ? "on" : ""}" style="--i:${i}"/>`;
  }
  return `<svg class="dial ${cls}" viewBox="0 0 ${size} ${size}" style="--c:${col};stroke-width:${sw}" aria-hidden="true">${h}</svg>`;
}
const meter = (v, col, cls = "") => `<span class="mt ${cls}" style="--c:${col}"><i style="width:${(Math.max(0, Math.min(1, v || 0)) * 100).toFixed(1)}%"></i></span>`;
/* petite courbe (poids) */
function spark(vals, w = 120, h = 34) {
  if (vals.length < 2) return "";
  const lo = Math.min(...vals), hi = Math.max(...vals), X = (i) => 3 + (i * (w - 6)) / (vals.length - 1), Y = (v) => h - 4 - ((v - lo) / (hi - lo || 1)) * (h - 8);
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline points="${vals.map((v, i) => X(i).toFixed(1) + "," + Y(v).toFixed(1)).join(" ")}"/><circle cx="${X(vals.length - 1).toFixed(1)}" cy="${Y(vals[vals.length - 1]).toFixed(1)}" r="3"/></svg>`;
}
/* bandeau de chiffres */
const spec = (L) => `<div class="spec">${L.filter(Boolean).map(([v, l]) => `<div><b>${v}</b><small>${l}</small></div>`).join("")}</div>`;

/* les anneaux se remplissent à l'affichage */
function animateRings(root) {
  const arcs = [...root.querySelectorAll("circle[stroke-dasharray]")];
  arcs.forEach((c) => { c.dataset.to = c.getAttribute("stroke-dashoffset"); c.style.transition = "none"; c.setAttribute("stroke-dashoffset", c.getAttribute("stroke-dasharray")); });
  requestAnimationFrame(() => requestAnimationFrame(() => arcs.forEach((c, i) => {
    c.style.transition = `stroke-dashoffset 1.1s cubic-bezier(.2,.8,.2,1) ${i * 60}ms`; c.setAttribute("stroke-dashoffset", c.dataset.to);
  })));
}

/* icônes des boutons écrits dans index.html */
document.querySelectorAll("[data-ic]").forEach((e) => e.insertAdjacentHTML("afterbegin", ic(e.dataset.ic)));
