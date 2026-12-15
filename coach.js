/* Élan — la coach 3D : animations calculées avec Blender (voir le dossier coach3d).
   Chaque exercice = une bande d'images (coach/<id>.webp) qu'on fait défiler. */

const Coach = (() => {
  const live = new Set();
  let raf = null;

  function create(container) {
    const box = document.createElement("div");
    box.className = "coach3d";
    container.appendChild(box);

    const c = {
      el: box, ex: null, n: 0, t0: performance.now(), paused: false, pausedAt: 0, visible: true, last: -1,
      setExercise(ex) {
        this.ex = ex;
        const sid = ex.sprite || ex.id; // une variante reprend l'animation de son exercice de base
        this.t0 = performance.now();
        this.last = -1;
        // coach choisi : femme (coach/) ou homme (coach/m/)
        const male = store.coach === "m" && COACH_FRAMES_M[sid];
        this.n = male || COACH_FRAMES[sid] || 1;
        box.style.backgroundImage = `url("coach/${male ? "m/" : ""}${sid}.webp")`;
        box.style.backgroundSize = `${this.n * 100}% 100%`;
        this.draw(performance.now(), true);
      },
      pause() { if (!this.paused) { this.paused = true; this.pausedAt = performance.now(); } },
      resume() { if (this.paused) { this.t0 += performance.now() - this.pausedAt; this.paused = false; } },
      draw(now, force) {
        if (!this.n || (!this.visible && !force)) return;
        const t = this.paused ? this.pausedAt : now;
        const i = Math.floor((Math.max(0, t - this.t0) / (this.ex.tempo * 1000)) * this.n) % this.n;
        if (i === this.last && !force) return;
        this.last = i;
        box.style.backgroundPositionX = this.n > 1 ? `${(i / (this.n - 1)) * 100}%` : "0";
      },
      destroy() { live.delete(this); box.remove(); },
    };

    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => { c.visible = entries[0].isIntersecting; }).observe(box);
    }
    live.add(c);
    if (!raf) loop();
    return c;
  }

  function loop() {
    raf = requestAnimationFrame((now) => {
      for (const c of live) {
        if (!c.el.isConnected) { live.delete(c); continue; }
        c.draw(now);
      }
      if (live.size) loop(); else raf = null;
    });
  }

  /* Positions clés d'un exercice (départ, arrivée…), en images fixes côte à côte */
  const FOUR = ["sidelunge", "shouldertap", "dog", "birddog", "boxing", "kicksquat"], THREE = ["inchworm", "rollup", "stepup"];
  const FIXED = ["plank", "deadhang", "armcircles", "ropejump", "lsit", "hollow", "quad", "shoulderstretch", "triceps", "cobra", "child"];
  function steps(ex) {
    const sid = ex.sprite || ex.id;
    const male = store.coach === "m" && COACH_FRAMES_M[sid];
    const n = male ? COACH_FRAMES_M[sid] : COACH_FRAMES[sid];
    if (!n || FIXED.includes(sid)) return "";
    const at = sid === "burpee" ? [0, .2, .4, .8] : FOUR.includes(sid) ? [0, .25, .75] : THREE.includes(sid) ? [0, .25, .5] : [0, .5];
    return at.map((k, i) => `<div class="ex-step"><i style="background-image:url('coach/${male ? "m/" : ""}${sid}.webp');background-size:${n * 100}% 100%;background-position-x:${(Math.round(k * n) / (n - 1)) * 100}%"></i><b>${i + 1}</b>${i === 0 ? "Départ" : at.length === 2 ? "Arrivée" : "Puis"}</div>`).join("");
  }

  return { create, steps };
})();
