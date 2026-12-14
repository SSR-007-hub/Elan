/* Élan — le coach : un personnage illustré (corps, visage, tenue) qui fait les mouvements.
   Les poses viennent de exercises.js (positions des articulations). */

const CoachSVG = (() => {
  const NS = "http://www.w3.org/2000/svg";
  const live = new Set();
  let raf = null;

  const SKIN = "#e2a87e", SKIN_FAR = "#b98260";
  const HAIR = "#2a1c14";
  const SHORTS = "#252b36", SHORTS_FAR = "#191d25";
  const SHOE = "#f4f5f7", SHOE_FAR = "#c9ccd2", SOLE = "#ff6b3d";

  /* ---- petites fonctions de géométrie ---- */
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const mul = (a, k) => [a[0] * k, a[1] * k];
  const len = (a) => Math.hypot(a[0], a[1]) || 1;
  const unit = (a) => mul(a, 1 / len(a));
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const ease = (t) => t * t * (3 - 2 * t);
  const f1 = (n) => n.toFixed(1);

  function circle(c, r) {
    return `M${f1(c[0] - r)},${f1(c[1])}a${f1(r)},${f1(r)} 0 1,0 ${f1(2 * r)},0a${f1(r)},${f1(r)} 0 1,0 ${f1(-2 * r)},0Z`;
  }
  /* membre "gélule" qui s'affine : de a (rayon ra) à b (rayon rb) */
  function limb(a, b, ra, rb) {
    const d = unit(sub(b, a));
    const n = [-d[1], d[0]];
    const p1 = add(a, mul(n, ra)), p2 = add(b, mul(n, rb)), p3 = sub(b, mul(n, rb)), p4 = sub(a, mul(n, ra));
    return `M${f1(p1[0])},${f1(p1[1])}L${f1(p2[0])},${f1(p2[1])}L${f1(p3[0])},${f1(p3[1])}L${f1(p4[0])},${f1(p4[1])}Z` + circle(a, ra) + circle(b, rb);
  }

  /* direction du pied : perpendiculaire au tibia, à plat si la cheville touche le sol */
  function footDir(k, a, front, hp) {
    if (front) return [a[0] >= hp[0] ? 1 : -1, 0.35];
    const s = unit(sub(a, k));
    let f = [s[1], -s[0]];
    if (a[1] >= 172 && f[1] < 0.2 && Math.abs(s[0]) < 0.8) f = [1, 0];
    return unit(f);
  }

  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }

  function create(container, opts = {}) {
    const svg = el("svg", { viewBox: "8 14 184 180", class: "coach-svg", "aria-hidden": "true" });
    el("line", { x1: 8, y1: 183, x2: 192, y2: 183, class: "coach-ground" }, svg);
    const shadow = el("ellipse", { cx: 100, cy: 184, rx: 40, ry: 4, class: "coach-shadow" }, svg);

    const part = (fill) => el("path", { fill }, svg);
    // ordre de dessin : ce qui est derrière d'abord
    const P = {
      farArm: part(SKIN_FAR), farSleeve: part("#000"),
      farLeg: part(SKIN_FAR), farShoe: part(SHOE_FAR), farSole: part(SOLE), farShorts: part(SHORTS_FAR),
      neck: part(SKIN), torso: part("#000"), hips: part(SHORTS),
      nearLeg: part(SKIN), nearShoe: part(SHOE), nearSole: part(SOLE), nearShorts: part(SHORTS),
      hair: part(HAIR), face: part(SKIN), eye: part(HAIR),
      nearArm: part(SKIN), nearSleeve: part("#000"),
    };
    container.appendChild(svg);

    const c = {
      svg, ex: null, t0: performance.now(), paused: false, pausedAt: 0, visible: true,
      setExercise(ex, col) {
        this.ex = ex;
        this.t0 = performance.now();
        const shirt = col || opts.color || "#c6ff3d";
        P.torso.setAttribute("fill", shirt);
        P.nearSleeve.setAttribute("fill", shirt);
        P.farSleeve.setAttribute("fill", shirt);
        P.farSleeve.style.filter = "brightness(0.72)";
        this.draw(performance.now(), true);
      },
      pause() { if (!this.paused) { this.paused = true; this.pausedAt = performance.now(); } },
      resume() { if (this.paused) { this.t0 += performance.now() - this.pausedAt; this.paused = false; } },
      pose(now) {
        const ex = this.ex, f = ex.frames;
        if (f.length === 1) return f[0];
        const t = this.paused ? this.pausedAt : now;
        const seg = (ex.tempo * 1000) / f.length;
        const pos = (Math.max(0, t - this.t0) / seg) % f.length;
        const i = Math.floor(pos);
        let k = pos - i;
        if (!ex.linear) k = ease(k);
        const A = f[i], B = f[(i + 1) % f.length], p = {};
        for (const key in A) p[key] = lerp(A[key], B[key], k);
        return p;
      },
      draw(now, force) {
        if (!this.ex || (!this.visible && !force)) return;
        const p = this.pose(now);
        const front = this.ex.view === "front";

        // jambes : cuisse + tibia, short, chaussure
        const leg = (hp, k, a, skin, shorts, shoe, sole) => {
          skin.setAttribute("d", limb(hp, k, 10.5, 7.5) + limb(k, a, 7.5, 5));
          shorts.setAttribute("d", limb(hp, lerp(hp, k, 0.55), 12, 10.5));
          const fd = footDir(k, a, front, p.hp);
          const toe = add(a, mul(fd, front ? 7 : 13));
          shoe.setAttribute("d", limb(sub(a, mul(fd, 3)), toe, 6, 4.8));
          const n = [fd[1], -fd[0]]; // dessous de la chaussure
          const down = n[1] > 0 ? n : mul(n, -1);
          sole.setAttribute("d", limb(add(sub(a, mul(fd, 3)), mul(down, 4.5)), add(toe, mul(down, 3.6)), 1.8, 1.6));
        };
        leg(p.hp, p.k2, p.a2, P.farLeg, P.farShorts, P.farShoe, P.farSole);
        leg(p.hp, p.k1, p.a1, P.nearLeg, P.nearShorts, P.nearShoe, P.nearSole);

        // bras : biceps + avant-bras + main, manche courte
        const arm = (e, w, skin, sleeve) => {
          skin.setAttribute("d", limb(p.sh, e, 6.2, 5) + limb(e, w, 5, 4) + circle(w, 5));
          sleeve.setAttribute("d", limb(p.sh, lerp(p.sh, e, 0.45), 8, 7));
        };
        arm(p.e2, p.w2, P.farArm, P.farSleeve);
        arm(p.e1, p.w1, P.nearArm, P.nearSleeve);

        // buste (t-shirt), cou, bassin
        const up = unit(sub(p.sh, p.hp));
        P.neck.setAttribute("d", limb(p.sh, lerp(p.sh, p.hd, 0.7), 5, 5));
        P.torso.setAttribute("d", limb(add(p.sh, mul(up, -3)), add(p.hp, mul(up, 6)), front ? 15 : 13.5, front ? 12 : 11.5));
        P.hips.setAttribute("d", limb(add(p.hp, mul(up, 7)), p.hp, front ? 13.5 : 12, 12));

        // tête : cheveux, visage, œil — le visage regarde "devant" par rapport au cou
        const u = unit(sub(p.hd, p.sh));
        if (front) {
          P.hair.setAttribute("d", circle(add(p.hd, mul(u, 2.2)), 12.4));
          P.face.setAttribute("d", circle(sub(p.hd, mul(u, 0.8)), 11.2));
          const side = [-u[1], u[0]];
          P.eye.setAttribute("d", circle(add(add(p.hd, mul(side, 4)), mul(u, 0.5)), 1.3) + circle(add(sub(p.hd, mul(side, 4)), mul(u, 0.5)), 1.3));
        } else {
          const fd = [-u[1], u[0]];
          P.hair.setAttribute("d", circle(add(sub(p.hd, mul(fd, 2.4)), mul(u, 2)), 12.2));
          P.face.setAttribute("d", circle(add(p.hd, mul(fd, 1.2)), 11) + circle(add(add(p.hd, mul(fd, 11)), mul(u, -1)), 2.4));
          P.eye.setAttribute("d", circle(add(add(p.hd, mul(fd, 7)), mul(u, 2)), 1.4));
        }

        // ombre au sol
        const xs = [p.a1[0], p.a2[0], p.hp[0], p.sh[0], p.w1[0], p.hd[0]];
        const minX = Math.min(...xs), maxX = Math.max(...xs);
        shadow.setAttribute("cx", f1((minX + maxX) / 2));
        shadow.setAttribute("rx", f1(Math.max(22, (maxX - minX) / 2 + 10)));
      },
      destroy() { live.delete(this); svg.remove(); },
    };

    // n'anime que les coachs visibles à l'écran (économise la batterie)
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => { c.visible = entries[0].isIntersecting; }).observe(svg);
    }
    live.add(c);
    if (!raf) loop();
    return c;
  }

  function loop() {
    raf = requestAnimationFrame((now) => {
      for (const c of live) {
        if (!c.svg.isConnected) { live.delete(c); continue; }
        c.draw(now);
      }
      if (live.size) loop(); else raf = null;
    });
  }

  return { create };
})();
