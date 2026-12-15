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
  sliders: '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
};
const ic = (n, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ""}</svg>`;
/* pastille colorée avec icône */
const ib = (n, col) => `<span class="ib" style="--c:${col}">${ic(n)}</span>`;

/* petit anneau avec une icône au centre et sa valeur dessous (journée d'un coup d'œil) */
function goalRing(v, col, icon, val, label, go) {
  const p = Math.max(0, Math.min(1, v || 0)), R = 25, L = 2 * Math.PI * R;
  return `<button class="gr" data-go="${go}" style="--c:${col}"><span class="gr-o"><svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="${R}" fill="none" stroke="${col}" stroke-opacity=".16" stroke-width="5"/>
    <circle cx="30" cy="30" r="${R}" fill="none" stroke="${p ? col : "none"}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${L}" stroke-dashoffset="${L * (1 - p)}" transform="rotate(-90 30 30)"/></svg>${ic(icon)}</span><b>${val}</b><small>${label}</small></button>`;
}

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
