/* Élan — la voix du coach.
   La synthèse vocale de l'iPhone coupe la musique. Le coach parle donc avec des phrases enregistrées
   (dossier voice/, voix femme « f » et homme « m »), jouées comme les bips : elles se mélangent à Spotify.
   Après avoir changé une phrase ou un exercice : relancer voix/generer.ps1 pour recréer les fichiers. */

const SAY = {
  hello: "Salut !", warm: "On commence par l'échauffement.", first: "Premier exercice.", go: "C'est parti !", next: "Ensuite.", rest: "Repos.",
  circuit: "Échauffement terminé, place au circuit !", circuitShort: "Circuit !",
  cool: "Circuit terminé, bravo !", cool2: "On finit par des étirements.", coolShort: "Étirements.",
  last: "Dernier exercice, donne tout !", half: "Mi-temps !", side: "Change de côté.", breathe: "Respire calmement.",
  end: "Bravo, séance terminée !", end2: "Pense à bien t'hydrater.", stop: "Séance arrêtée.", stop2: "Bien joué d'avoir essayé.",
  talkFull: "D'accord, je t'explique tout pendant la séance.", talkLight: "D'accord, je parle juste quand c'est utile.",
  vest: "Avec le gilet lesté.", ankle: "Avec les lests aux chevilles.",
};
const CHEERS = ["Allez, tu tiens le bon rythme !", "C'est bien, continue !", "Respire, reste concentré.", "Tu gères, lâche rien !", "Super, garde cette énergie !"];
const LAST10 = ["Plus que dix secondes, donne tout !", "Dix secondes, on termine fort !", "Encore dix secondes, tu y es presque !"];
const RESTS = ["Bien joué. Souffle un peu.", "Super. Récupère bien.", "Beau travail. Respire calmement."];
const sayRound = (k) => `Tour ${k}.`;
const sayFocus = (name) => `Séance ${name}.`;
const sayMinutes = (n) => `Environ ${n} minutes.`;
function sayWeight(id, w) {
  const kg = `${String(w).replace(".", ",")} kilos`;
  return { halteres: `Avec deux haltères de ${kg}.`, kettlebell: `Avec la kettlebell de ${kg}.`, barbell: `Barre chargée à ${kg}.`, medball: `Avec le médecine-ball de ${kg}.` }[id] || "";
}

/* Découpe un texte en phrases : chaque phrase est un fichier */
function sentences(text) {
  return text.split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter(Boolean).map((x) => (/[.!?]$/.test(x) ? x : x + "."));
}
function voiceId(sentence) {
  let h = 2166136261;
  for (let i = 0; i < sentence.length; i++) { h ^= sentence.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}
/* Toutes les phrases que le coach peut dire (utilisé par le générateur) */
function allSentences() {
  const t = [...Object.values(SAY), ...CHEERS, ...LAST10, ...RESTS];
  for (let k = 1; k <= 20; k++) t.push(sayRound(k));
  for (let n = 5; n <= 60; n++) t.push(sayMinutes(n));
  FOCUSES.forEach((f) => t.push(sayFocus(f.name)));
  EQUIPMENT.forEach((q) => (q.weights || []).forEach((w) => { const x = sayWeight(q.id, w); if (x) t.push(x); }));
  EXERCISES.forEach((e) => t.push(e.name + ".", ...e.tips.map((x) => (/[.!?]$/.test(x) ? x : x + "."))));
  return [...new Set(t.flatMap(sentences))];
}

const Voice = (() => {
  const cache = new Map();
  let queue = [], src = null, token = 0, busy = false;
  const dir = () => (store.coach === "m" ? "m" : "f");
  const url = (s) => `voice/${dir()}/${voiceId(s)}.mp3`;
  function load(s) {
    const u = url(s);
    if (!cache.has(u)) {
      const p = fetch(u).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
        .catch((e) => { cache.delete(u); console.warn("voix absente :", s, e); return null; });
      cache.set(u, p);
      if (cache.size > 250) cache.delete(cache.keys().next().value);
    }
    return cache.get(u);
  }
  async function run() {
    if (busy) return;
    busy = true;
    const my = token;
    while (queue.length && my === token) {
      const raw = await load(queue.shift());
      // décodée au dernier moment (le son décodé prend beaucoup de mémoire)
      const buf = raw && await new Promise((ok) => audio.decodeAudioData(raw.slice(0), ok, () => ok(null)));
      if (my !== token) return;
      if (!buf) continue;
      await new Promise((done) => {
        src = audio.createBufferSource();
        src.buffer = buf;
        src.connect(audio.destination);
        src.onended = done;
        src.start(audio.currentTime + 0.05);
      });
    }
    if (my === token) { busy = false; src = null; }
  }
  return {
    say(text, interrupt = true) {
      if (!unlockAudio()) return;
      if (interrupt) this.stop();
      queue.push(...sentences(text));
      run();
    },
    stop() {
      token++; queue = []; busy = false;
      if (src) { try { src.onended = null; src.stop(); } catch {} src = null; }
    },
    /* prépare les phrases d'une séance, pour qu'elles partent sans attendre */
    async preload(texts) {
      const list = [...new Set(texts.flatMap(sentences))];
      for (let i = 0; i < list.length; i += 6) await Promise.all(list.slice(i, i + 6).map(load));
    },
  };
})();
