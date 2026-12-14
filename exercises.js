/* Élan — exercices et poses du coach.
   Chaque pose = coordonnées des articulations dans un cadre 200x200 (sol à y=180).
   Membres "1" = côté proche (devant), "2" = côté éloigné (derrière). */

const STAND = {
  hd: [100, 38], sh: [100, 58], hp: [100, 110],
  e1: [102, 84], w1: [104, 108], e2: [98, 84], w2: [96, 108],
  k1: [102, 145], a1: [100, 180], k2: [98, 145], a2: [100, 180],
};

function P(over, base = STAND) { return Object.assign({}, base, over); }
function shift(pose, dx, dy) {
  const o = {};
  for (const k in pose) o[k] = [pose[k][0] + dx, pose[k][1] + dy, ...pose[k].slice(2)];
  return o;
}

/* --- Positions de base réutilisées --- */
const PLANK_HIGH = {
  hd: [168, 120], sh: [150, 128], hp: [96, 154],
  e1: [150, 153], w1: [150, 178], e2: [148, 153], w2: [148, 178],
  k1: [66, 166], a1: [36, 178], k2: [66, 166], a2: [38, 178],
};
const BACK_LYING = {
  hd: [34, 168], sh: [54, 174], hp: [104, 176],
  e1: [78, 178], w1: [100, 178], e2: [78, 178], w2: [100, 178],
  k1: [130, 146], a1: [150, 178], k2: [128, 148], a2: [148, 178],
};
const FRONT_STAND = {
  hd: [100, 38], sh: [100, 58], hp: [100, 110],
  e1: [110, 82], w1: [114, 106], e2: [90, 82], w2: [86, 106],
  k1: [104, 145], a1: [104, 180], k2: [96, 145], a2: [96, 180],
};
const SQUAT_LOW = {
  hp: [76, 138], sh: [96, 92], hd: [104, 75],
  k1: [110, 140], a1: [100, 180], k2: [108, 142], a2: [98, 180],
  e1: [120, 92], w1: [144, 90], e2: [118, 94], w2: [142, 92],
};
const ARMS_UP = { e1: [104, 34], w1: [106, 10], e2: [98, 34], w2: [96, 10] };
const RUN_A = { e1: [88, 80], w1: [102, 96], e2: [116, 78], w2: [126, 62] };
const RUN_B = { e1: [116, 78], w1: [126, 62], e2: [88, 80], w2: [102, 96] };

/* Cercles de bras : 4 positions des poignets autour d'un petit cercle */
function armCircle(i) {
  const ang = (i * Math.PI) / 2;
  const r = 9;
  const dx = Math.cos(ang) * r, dy = Math.sin(ang) * r;
  return P({
    e1: [126 + dx / 2, 58 + dy / 2], w1: [152 + dx, 58 + dy],
    e2: [74 - dx / 2, 58 + dy / 2], w2: [48 - dx, 58 + dy],
    k1: [112, 145], a1: [118, 180], k2: [88, 145], a2: [82, 180],
  }, FRONT_STAND);
}

const EXERCISES = [
  /* ---------- JAMBES ---------- */
  {
    id: "squat", name: "Squats", parts: ["jambes", "full"], tempo: 2.2, level: 1,
    muscles: "Cuisses, fessiers",
    tips: ["Pieds largeur d'épaules", "Pousse les fesses en arrière comme pour t'asseoir", "Garde le dos droit et le regard devant"],
    frames: [P({ e1: [124, 60], w1: [148, 62], e2: [122, 62], w2: [146, 64] }), P(SQUAT_LOW)],
  },
  {
    id: "lunge", name: "Fentes avant", parts: ["jambes", "full"], tempo: 2.6, level: 1,
    muscles: "Cuisses, fessiers, équilibre",
    tips: ["Grand pas en avant", "Le genou arrière descend près du sol", "Le genou avant reste au-dessus de la cheville"],
    frames: [
      P({ e1: [116, 86], w1: [106, 110], e2: [112, 86], w2: [102, 110], k1: [104, 145], a1: [104, 180], k2: [96, 145], a2: [96, 180] }),
      P({ hp: [96, 134], sh: [98, 82], hd: [100, 62], k1: [130, 136], a1: [130, 180], k2: [86, 172], a2: [56, 178], e1: [114, 108], w1: [104, 130], e2: [110, 108], w2: [100, 130] }),
    ],
  },
  {
    id: "bridge", name: "Pont fessier", parts: ["jambes", "dos", "full"], tempo: 2.4, level: 1,
    muscles: "Fessiers, bas du dos",
    tips: ["Allongé sur le dos, pieds à plat", "Monte le bassin en serrant les fessiers", "Redescends doucement sans poser complètement"],
    frames: [P({}, BACK_LYING), P({ hp: [106, 146], k1: [138, 138], k2: [136, 140] }, BACK_LYING)],
  },
  {
    id: "jumpsquat", name: "Squats sautés", parts: ["jambes", "cardio", "full"], tempo: 1.5, level: 3,
    muscles: "Cuisses, fessiers, cardio",
    tips: ["Descends en squat", "Saute en poussant fort sur les jambes", "Atterris en douceur, genoux souples"],
    frames: [P(SQUAT_LOW), shift(P(Object.assign({ a1: [104, 182], a2: [100, 182] }, ARMS_UP)), 0, -16)],
  },
  {
    id: "goodmorning", name: "Good morning", parts: ["jambes", "dos"], tempo: 2.8, level: 1,
    muscles: "Ischios, bas du dos",
    tips: ["Mains derrière la tête", "Penche le buste en avant, dos bien droit", "Genoux légèrement fléchis"],
    frames: [
      P({ e1: [118, 50], w1: [106, 40], e2: [116, 52], w2: [104, 42] }),
      P({ hp: [92, 112], sh: [142, 96], hd: [160, 88], e1: [130, 76], w1: [150, 82], e2: [128, 78], w2: [148, 84], k1: [100, 146], k2: [98, 146] }),
    ],
  },

  /* ---------- HAUT DU CORPS ---------- */
  {
    id: "pushup", name: "Pompes", parts: ["haut", "full"], tempo: 2.2, level: 2,
    muscles: "Pectoraux, triceps, épaules",
    tips: ["Mains un peu plus larges que les épaules", "Corps bien gainé, en ligne droite", "Descends la poitrine près du sol"],
    frames: [P({}, PLANK_HIGH), P({ hp: [96, 166], k1: [66, 172], k2: [66, 172], sh: [150, 160], hd: [170, 156], e1: [132, 150], e2: [130, 150] }, PLANK_HIGH)],
  },
  {
    id: "kneepushup", name: "Pompes sur les genoux", parts: ["haut", "full"], tempo: 2.2, level: 1,
    muscles: "Pectoraux, triceps",
    tips: ["Genoux au sol, pieds croisés en l'air", "Le dos reste droit des genoux à la tête", "Descends lentement, remonte en poussant"],
    frames: [
      P({ hp: [108, 160], k1: [80, 178], a1: [56, 160], k2: [80, 178], a2: [58, 160] }, PLANK_HIGH),
      P({ hp: [110, 168], sh: [150, 160], hd: [170, 156], e1: [132, 150], e2: [130, 150], k1: [80, 178], a1: [56, 160], k2: [80, 178], a2: [58, 160] }, PLANK_HIGH),
    ],
  },
  {
    id: "shouldertap", name: "Planche touche épaule", parts: ["haut", "abdos", "full"], tempo: 1.8, level: 2,
    muscles: "Épaules, abdos, stabilité",
    tips: ["Position de pompe, bras tendus", "Touche l'épaule opposée avec une main", "Le bassin ne bouge pas"],
    frames: [
      P({}, PLANK_HIGH),
      P({ e1: [158, 150], w1: [146, 134] }, PLANK_HIGH),
      P({}, PLANK_HIGH),
      P({ e2: [156, 150], w2: [144, 134] }, PLANK_HIGH),
    ],
  },
  {
    id: "armcircles", view: "front", name: "Cercles de bras", parts: ["haut", "warmup"], tempo: 1.2, level: 1,
    muscles: "Épaules",
    tips: ["Bras tendus sur les côtés", "Fais des petits cercles", "Change de sens à mi-temps"],
    frames: [armCircle(0), armCircle(1), armCircle(2), armCircle(3)], linear: true,
  },
  {
    id: "superman", name: "Superman", parts: ["dos", "haut"], tempo: 2.6, level: 1,
    muscles: "Dos, fessiers",
    tips: ["Allongé sur le ventre, bras devant", "Lève bras et jambes en même temps", "Tiens 1 seconde en haut"],
    frames: [
      { hd: [160, 170], sh: [142, 174], hp: [100, 175], e1: [166, 176], w1: [190, 176], e2: [166, 176], w2: [190, 176], k1: [70, 177], a1: [38, 177], k2: [70, 177], a2: [40, 177] },
      { hd: [157, 154], sh: [140, 164], hp: [100, 175], e1: [163, 152], w1: [186, 144], e2: [163, 153], w2: [186, 145], k1: [70, 171], a1: [40, 160], k2: [70, 171], a2: [42, 161] },
    ],
  },

  /* ---------- ABDOS ---------- */
  {
    id: "crunch", name: "Crunchs", parts: ["abdos", "full"], tempo: 2.0, level: 1,
    muscles: "Abdominaux",
    tips: ["Mains derrière la tête sans tirer sur la nuque", "Décolle les épaules en contractant le ventre", "Souffle en montant"],
    frames: [
      P({ e1: [46, 156], w1: [30, 160], e2: [46, 158], w2: [30, 162] }, BACK_LYING),
      P({ sh: [70, 152], hd: [60, 136], e1: [78, 136], w1: [62, 128], e2: [76, 138], w2: [60, 130] }, BACK_LYING),
    ],
  },
  {
    id: "legraise", name: "Relevés de jambes", parts: ["abdos"], tempo: 2.8, level: 2,
    muscles: "Bas des abdos",
    tips: ["Allongé, mains sous les fesses", "Monte les jambes tendues", "Redescends lentement sans toucher le sol"],
    frames: [
      P({ k1: [138, 172], a1: [172, 170], k2: [138, 174], a2: [172, 172] }, BACK_LYING),
      P({ k1: [124, 144], a1: [134, 112], k2: [122, 146], a2: [132, 114] }, BACK_LYING),
    ],
  },
  {
    id: "plank", name: "Gainage planche", parts: ["abdos", "dos", "full"], tempo: 3.5, level: 1,
    muscles: "Abdos, dos, épaules",
    tips: ["Sur les avant-bras, coudes sous les épaules", "Corps bien droit, ne creuse pas le dos", "Respire calmement"],
    frames: [
      { hd: [164, 146], sh: [146, 152], hp: [96, 160], e1: [146, 178], w1: [172, 178], e2: [144, 178], w2: [170, 178], k1: [66, 170], a1: [36, 178], k2: [66, 170], a2: [38, 178] },
      { hd: [164, 145], sh: [146, 151], hp: [96, 157], e1: [146, 178], w1: [172, 178], e2: [144, 178], w2: [170, 178], k1: [66, 169], a1: [36, 178], k2: [66, 169], a2: [38, 178] },
    ],
  },
  {
    id: "climber", name: "Mountain climbers", parts: ["abdos", "cardio", "full"], tempo: 0.9, level: 2,
    muscles: "Abdos, cardio",
    tips: ["Position de pompe, bras tendus", "Ramène les genoux vers la poitrine, un par un", "Va vite mais garde le dos plat"],
    frames: [
      P({ k1: [126, 150], a1: [108, 168] }, PLANK_HIGH),
      P({ k2: [126, 150], a2: [108, 168] }, PLANK_HIGH),
    ],
  },
  {
    id: "birddog", name: "Bird dog", parts: ["abdos", "dos"], tempo: 3.2, level: 1,
    muscles: "Gainage, bas du dos",
    tips: ["À quatre pattes", "Tends un bras devant et la jambe opposée derrière", "Alterne les côtés, sans te pencher"],
    frames: (() => {
      const A = { hd: [148, 124], sh: [132, 132], hp: [82, 134], e1: [132, 155], w1: [132, 178], e2: [130, 155], w2: [130, 178], k1: [82, 178], a1: [52, 178], k2: [80, 178], a2: [50, 178] };
      return [A, P({ e1: [156, 128], w1: [180, 124], k2: [52, 132], a2: [22, 130] }, A), A, P({ e2: [154, 128], w2: [178, 124], k1: [54, 132], a1: [24, 130] }, A)];
    })(),
  },

  /* ---------- CARDIO ---------- */
  {
    id: "jacks", view: "front", name: "Jumping jacks", parts: ["cardio", "warmup", "full"], tempo: 1.0, level: 1,
    muscles: "Tout le corps, cardio",
    tips: ["Saute en écartant bras et jambes", "Reviens pieds joints, bras le long du corps", "Reste léger sur la pointe des pieds"],
    frames: [P({}, FRONT_STAND), shift(P({ e1: [120, 40], w1: [134, 18], e2: [80, 40], w2: [66, 18], k1: [114, 142], a1: [126, 176], k2: [86, 142], a2: [74, 176] }, FRONT_STAND), 0, -4)],
  },
  {
    id: "highknees", name: "Montées de genoux", parts: ["cardio", "warmup"], tempo: 0.7, level: 1,
    muscles: "Cardio, cuisses",
    tips: ["Cours sur place", "Monte les genoux à hauteur des hanches", "Bouge les bras en rythme"],
    frames: [
      P(Object.assign({ k1: [126, 104], a1: [124, 140], k2: [100, 145], a2: [100, 180] }, RUN_A)),
      P(Object.assign({ k2: [124, 104], a2: [122, 140], k1: [100, 145], a1: [100, 180] }, RUN_B)),
    ],
  },
  {
    id: "buttkicks", name: "Talons-fesses", parts: ["cardio", "warmup"], tempo: 0.7, level: 1,
    muscles: "Cardio, ischios",
    tips: ["Cours sur place", "Ramène les talons vers les fesses", "Reste gainé"],
    frames: [
      P(Object.assign({ k1: [100, 145], a1: [80, 118], k2: [100, 145], a2: [100, 180] }, RUN_A)),
      P(Object.assign({ k2: [100, 145], a2: [80, 118], k1: [100, 145], a1: [100, 180] }, RUN_B)),
    ],
  },
  {
    id: "burpee", name: "Burpees", parts: ["cardio", "full"], tempo: 3.4, level: 3,
    muscles: "Tout le corps",
    tips: ["Mains au sol, saute les pieds en arrière", "Ramène les pieds et saute bras en l'air", "Garde un rythme régulier"],
    frames: (() => {
      const crouch = { hd: [134, 100], sh: [118, 110], hp: [86, 140], e1: [130, 140], w1: [132, 176], e2: [128, 140], w2: [130, 176], k1: [116, 138], a1: [104, 180], k2: [114, 140], a2: [102, 180] };
      return [P({}), crouch, P({}, PLANK_HIGH), crouch, shift(P(ARMS_UP), 0, -14)];
    })(),
  },
];

/* ---------- Exercices supplémentaires ---------- */
function mirror(pose) {
  const o = {};
  for (const k in pose) o[k] = [200 - pose[k][0], pose[k][1], ...pose[k].slice(2)];
  return o;
}
const PLANK_LOW = { hd: [164, 146], sh: [146, 152], hp: [96, 160], e1: [146, 178], w1: [172, 178], e2: [144, 178], w2: [170, 178], k1: [66, 170], a1: [36, 178], k2: [66, 170], a2: [38, 178] };
const FOURS = { hd: [148, 124], sh: [132, 132], hp: [82, 134], e1: [132, 155], w1: [132, 178], e2: [130, 155], w2: [130, 178], k1: [82, 178], a1: [52, 178], k2: [80, 178], a2: [50, 178] };
const BELLY_UP = { hd: [157, 154], sh: [140, 164], hp: [100, 175], e1: [163, 152], w1: [186, 144], e2: [163, 153], w2: [186, 145], k1: [70, 171], a1: [40, 160], k2: [70, 171], a2: [42, 161] };
const PIKE = { hd: [140, 158], sh: [128, 140], hp: [98, 100], e1: [136, 160], w1: [144, 178], e2: [134, 160], w2: [142, 178], k1: [76, 140], a1: [54, 178], k2: [76, 140], a2: [56, 178] };
const CRUNCH_UP = { hd: [52, 148], sh: [66, 160], hp: [104, 176], e1: [74, 140], w1: [58, 136], e2: [72, 142], w2: [56, 138] };
const GUARD = { hd: [104, 40], sh: [102, 60], hp: [100, 110], e1: [112, 82], w1: [120, 62], e2: [110, 84], w2: [118, 64], k1: [112, 145], a1: [118, 180], k2: [88, 145], a2: [80, 180] };
const SUMO_HANDS = { e1: [112, 78], w1: [102, 90], e2: [88, 78], w2: [98, 90] };

EXERCISES.push(
  {
    id: "sumo", view: "front", name: "Squat sumo", parts: ["jambes", "full"], tempo: 2.4, level: 1,
    muscles: "Adducteurs, fessiers, cuisses",
    tips: ["Pieds très écartés, pointes vers l'extérieur", "Descends en gardant le buste droit", "Les genoux suivent la direction des pieds"],
    frames: [
      P(Object.assign({ k1: [118, 145], a1: [130, 180], k2: [82, 145], a2: [70, 180] }, SUMO_HANDS), FRONT_STAND),
      { hd: [100, 58], sh: [100, 78], hp: [100, 130], e1: [112, 98], w1: [102, 110], e2: [88, 98], w2: [98, 110], k1: [130, 140], a1: [130, 180], k2: [70, 140], a2: [70, 180] },
    ],
  },
  {
    id: "calves", name: "Montées sur pointes", parts: ["jambes", "warmup"], tempo: 1.6, level: 1,
    muscles: "Mollets",
    tips: ["Pieds parallèles, largeur de hanches", "Monte sur la pointe des pieds le plus haut possible", "Redescends doucement"],
    frames: [
      P({ e1: [116, 86], w1: [106, 110], e2: [112, 86], w2: [102, 110] }),
      Object.assign(shift(P({ e1: [116, 86], w1: [106, 110], e2: [112, 86], w2: [102, 110] }), 0, -9), { a1: [104, 178], a2: [102, 178] }),
    ],
  },
  {
    id: "sidelunge", view: "front", name: "Fentes latérales", parts: ["jambes"], tempo: 3.2, level: 1,
    muscles: "Cuisses, adducteurs, fessiers",
    tips: ["Grand pas sur le côté", "Plie la jambe d'appui, l'autre reste tendue", "Alterne gauche et droite"],
    frames: (() => {
      const A = P(SUMO_HANDS, FRONT_STAND);
      const B = { hd: [110, 56], sh: [112, 76], hp: [118, 128], e1: [124, 96], w1: [114, 106], e2: [102, 94], w2: [112, 106], k1: [146, 140], a1: [150, 180], k2: [92, 155], a2: [64, 180] };
      return [A, B, A, mirror(B)];
    })(),
  },
  {
    id: "donkey", name: "Donkey kicks", parts: ["jambes"], tempo: 1.8, level: 1,
    muscles: "Fessiers",
    tips: ["À quatre pattes, dos plat", "Pousse un talon vers le plafond, genou plié", "Change de jambe à la moitié du temps"],
    frames: [FOURS, P({ k1: [52, 126], a1: [50, 94] }, FOURS)],
  },
  {
    id: "pike", name: "Pompes piquées", parts: ["haut"], tempo: 2.4, level: 2,
    muscles: "Épaules, triceps",
    tips: ["Fesses en l'air, le corps forme un V à l'envers", "Plie les coudes pour amener la tête vers le sol", "Pousse fort pour remonter"],
    frames: [PIKE, P({ sh: [134, 152], hd: [146, 170], e1: [124, 158], e2: [122, 158], hp: [100, 104] }, PIKE)],
  },
  {
    id: "updown", name: "Planche dynamique", parts: ["haut", "abdos", "full"], tempo: 2.6, level: 2,
    muscles: "Épaules, triceps, abdos",
    tips: ["Pars en planche sur les avant-bras", "Monte sur une main puis l'autre, bras tendus", "Redescends sur les coudes sans balancer le bassin"],
    frames: [PLANK_LOW, P({}, PLANK_HIGH)],
  },
  {
    id: "boxing", name: "Boxe dans le vide", parts: ["haut", "cardio", "warmup"], tempo: 1.0, level: 1,
    muscles: "Bras, épaules, cardio",
    tips: ["Garde haute, poings près du visage", "Enchaîne des coups droits rapides", "Reste léger sur tes appuis"],
    frames: [GUARD, P({ e1: [128, 62], w1: [152, 60] }, GUARD), GUARD, P({ e2: [128, 64], w2: [152, 62] }, GUARD)],
  },
  {
    id: "bicycle", name: "Crunch vélo", parts: ["abdos"], tempo: 1.6, level: 1,
    muscles: "Abdos, obliques",
    tips: ["Épaules décollées, mains derrière la tête", "Coude vers le genou opposé", "Pédale lentement, sans tirer sur la nuque"],
    frames: [
      P(Object.assign({ k1: [96, 140], a1: [122, 130], k2: [136, 160], a2: [168, 150] }, CRUNCH_UP), BACK_LYING),
      P(Object.assign({ k2: [96, 140], a2: [122, 130], k1: [136, 160], a1: [168, 150], sh: [70, 156] }, CRUNCH_UP), BACK_LYING),
    ],
  },
  {
    id: "sideplank", view: "front", name: "Gainage latéral", parts: ["abdos"], tempo: 3.0, level: 1,
    muscles: "Obliques, épaules",
    tips: ["Sur le côté, en appui sur l'avant-bras", "Monte les hanches, corps bien aligné", "Change de côté à la moitié du temps"],
    frames: [
      { hd: [168, 124], sh: [150, 134], hp: [100, 156], e1: [150, 176], w1: [175, 178], e2: [152, 108], w2: [154, 82], k1: [70, 168], a1: [40, 178], k2: [70, 166], a2: [40, 175] },
      { hd: [168, 126], sh: [150, 136], hp: [100, 162], e1: [150, 176], w1: [175, 178], e2: [152, 110], w2: [154, 84], k1: [70, 170], a1: [40, 178], k2: [70, 168], a2: [40, 175] },
    ],
  },
  {
    id: "flutter", name: "Battements de jambes", parts: ["abdos"], tempo: 0.8, level: 1,
    muscles: "Bas des abdos",
    tips: ["Allongé, mains sous les fesses", "Jambes tendues, légèrement décollées du sol", "Petits battements rapides, le bas du dos reste collé"],
    frames: [
      P({ hd: [36, 162], sh: [54, 172], k1: [136, 160], a1: [168, 150], k2: [136, 168], a2: [168, 166] }, BACK_LYING),
      P({ hd: [36, 162], sh: [54, 172], k2: [136, 160], a2: [168, 150], k1: [136, 168], a1: [168, 166] }, BACK_LYING),
    ],
  },
  {
    id: "situp", name: "Relevés de buste", parts: ["abdos", "full"], tempo: 2.6, level: 2,
    muscles: "Abdominaux",
    tips: ["Allongé, genoux pliés, pieds au sol", "Remonte jusqu'à être assis, bras devant", "Redescends lentement, vertèbre par vertèbre"],
    frames: [
      P({ e1: [36, 174], w1: [14, 172], e2: [36, 175], w2: [14, 174] }, BACK_LYING),
      P({ sh: [94, 126], hd: [102, 108], e1: [118, 128], w1: [140, 132], e2: [116, 130], w2: [138, 134] }, BACK_LYING),
    ],
  },
  {
    id: "swimmers", name: "Nageur", parts: ["dos"], tempo: 1.0, level: 1,
    muscles: "Dos, fessiers, épaules",
    tips: ["Allongé sur le ventre, bras devant", "Bras et jambes décollés du sol", "Alterne bras et jambes opposés comme si tu nageais"],
    frames: [
      P({ w1: [186, 138], w2: [186, 158], a1: [40, 170], a2: [42, 154] }, BELLY_UP),
      P({ w2: [186, 138], w1: [186, 158], a2: [40, 170], a1: [42, 154] }, BELLY_UP),
    ],
  },
  {
    id: "dog", name: "Chien tête en bas", parts: ["dos", "warmup"], tempo: 2.4, level: 1,
    muscles: "Étirement dos, ischios, mollets",
    tips: ["Mains et pieds au sol, fesses vers le plafond", "Pousse le sol avec les mains, dos long", "Plie un genou puis l'autre pour étirer les mollets"],
    frames: [PIKE, P({ k1: [86, 150], a1: [60, 176] }, PIKE), PIKE, P({ k2: [86, 150], a2: [62, 176] }, PIKE)],
  },
  {
    id: "skaters", view: "front", name: "Pas du patineur", parts: ["cardio", "jambes"], tempo: 1.4, level: 2,
    muscles: "Cuisses, fessiers, cardio",
    tips: ["Saute d'un pied sur l'autre, de côté", "La jambe libre passe derrière", "Balance les bras pour l'équilibre"],
    frames: (() => {
      const A = { hd: [110, 55], sh: [112, 75], hp: [120, 125], e1: [96, 92], w1: [82, 108], e2: [126, 96], w2: [136, 112], k1: [128, 150], a1: [130, 180], k2: [108, 160], a2: [90, 172] };
      return [A, mirror(A)];
    })(),
  },
  {
    id: "jumprope", name: "Corde à sauter", parts: ["cardio", "warmup"], tempo: 0.5, level: 1,
    muscles: "Mollets, cardio",
    tips: ["Fais comme si tu tenais une corde", "Petits sauts rapides sur la pointe des pieds", "Les poignets tournent, les coudes restent près du corps"],
    frames: [
      P({ e1: [106, 86], w1: [118, 100], e2: [104, 86], w2: [116, 100] }),
      Object.assign(shift(P({ e1: [106, 86], w1: [116, 104], e2: [104, 86], w2: [114, 104] }), 0, -8), { a1: [104, 176], a2: [102, 176] }),
    ],
  },
  {
    id: "kicksquat", name: "Squat + coup de pied", parts: ["jambes", "cardio"], tempo: 2.6, level: 2,
    muscles: "Cuisses, fessiers, cardio",
    tips: ["Fais un squat", "En remontant, donne un coup de pied devant toi", "Garde la garde haute et alterne les jambes"],
    frames: [
      P({ e1: [112, 82], w1: [120, 62], e2: [110, 84], w2: [118, 64] }),
      P(SQUAT_LOW),
      P({ e1: [112, 82], w1: [120, 62], e2: [110, 84], w2: [118, 64] }),
      P({ e1: [112, 82], w1: [120, 62], e2: [110, 84], w2: [118, 64], k1: [128, 112], a1: [160, 104], hd: [96, 40], sh: [96, 60] }),
    ],
  },
);

/* ---------- Avec matériel, Pilates, callisthénie, échauffements, étirements ----------
   Un 3e nombre dans un point = décalage en profondeur :
   - vue de profil : vers le milieu du corps (mains qui se rejoignent)
   - vue de face : vers l'avant */
const ARMS_DOWN = { e1: [102, 84], w1: [103, 108], e2: [98, 84], w2: [99, 108] };
const SQUAT_ARMS_DOWN = { hp: [76, 138], sh: [96, 92], hd: [104, 75], k1: [110, 140], a1: [100, 180], k2: [108, 142], a2: [98, 180], e1: [98, 117], w1: [99, 141], e2: [96, 117], w2: [97, 141] };
const HINGE = { hd: [156, 84], sh: [138, 94], hp: [92, 114], k1: [104, 146], a1: [100, 180], k2: [102, 146], a2: [98, 180] };
const HANG = { hd: [106, 48], sh: [102, 70], hp: [100, 122], e1: [103, 45], w1: [104, 20], e2: [101, 45], w2: [102, 20], k1: [104, 156], a1: [70, 160], k2: [102, 156], a2: [68, 160] };
const SEAT = { hd: [88, 98], sh: [84, 118], hp: [80, 170], k1: [116, 177], a1: [150, 180], k2: [114, 177], a2: [148, 180] };
const HAND_HIPS = { e1: [116, 90], w1: [104, 108], e2: [114, 90], w2: [102, 108] };
const SWAN_UP = { hd: [156, 122], sh: [140, 140], hp: [100, 176], e1: [132, 158], w1: [146, 178], e2: [130, 158], w2: [144, 178], k1: [70, 178], a1: [38, 178], k2: [70, 178], a2: [40, 178] };
const breathe = (A, over) => [A, P(over, A)];

EXERCISES.push(
  /* ----- Haltères ----- */
  {
    id: "dbcurl", name: "Curl biceps", parts: ["haut"], tempo: 2.6, level: 1, equip: ["halteres"], props: ["dumbbells_lat"],
    muscles: "Biceps",
    tips: ["Un haltère dans chaque main, coudes collés au corps", "Monte les haltères vers les épaules", "Redescends lentement, sans balancer le dos"],
    frames: [P(ARMS_DOWN), P({ e1: [103, 84], w1: [118, 62], e2: [99, 84], w2: [114, 62] })],
  },
  {
    id: "dbpress", view: "front", name: "Développé épaules", parts: ["haut"], tempo: 2.6, level: 1, equip: ["halteres"], props: ["dumbbells_lat"],
    muscles: "Épaules, triceps",
    tips: ["Haltères à hauteur des épaules, coudes écartés", "Pousse vers le plafond, bras presque tendus", "Gaine le ventre, ne creuse pas le dos"],
    frames: [
      P({ e1: [126, 74], w1: [126, 50], e2: [74, 74], w2: [74, 50] }, FRONT_STAND),
      P({ e1: [114, 42], w1: [112, 20], e2: [86, 42], w2: [88, 20] }, FRONT_STAND),
    ],
  },
  {
    id: "dbrow", name: "Rowing haltères", parts: ["dos", "haut"], tempo: 2.4, level: 1, equip: ["halteres"], props: ["dumbbells"],
    muscles: "Dos, biceps",
    tips: ["Penche le buste en avant, dos bien droit", "Tire les haltères vers les hanches", "Serre les omoplates en haut du mouvement"],
    frames: [
      P({ e1: [139, 118], w1: [140, 142], e2: [137, 118], w2: [138, 142] }, HINGE),
      P({ e1: [114, 98], w1: [118, 122], e2: [112, 98], w2: [116, 122] }, HINGE),
    ],
  },
  {
    id: "dbsquat", name: "Squat haltères", parts: ["jambes", "full"], tempo: 2.4, level: 1, equip: ["halteres"], props: ["dumbbells"],
    muscles: "Cuisses, fessiers",
    tips: ["Un haltère dans chaque main, bras le long du corps", "Descends les fesses en arrière, dos droit", "Pousse dans les talons pour remonter"],
    frames: [P(ARMS_DOWN), SQUAT_ARMS_DOWN],
  },
  {
    id: "dbrdl", name: "Soulevé de terre jambes tendues", parts: ["jambes", "dos"], tempo: 3, level: 2, equip: ["halteres"], props: ["dumbbells"],
    muscles: "Ischios, fessiers, bas du dos",
    tips: ["Genoux légèrement fléchis", "Descends les haltères le long des jambes en poussant les fesses en arrière", "Dos toujours plat, remonte en serrant les fessiers"],
    frames: [
      P(ARMS_DOWN),
      { hd: [158, 92], sh: [140, 98], hp: [90, 110], k1: [100, 146], a1: [100, 180], k2: [98, 146], a2: [98, 180], e1: [141, 122], w1: [142, 146], e2: [139, 122], w2: [140, 146] },
    ],
  },
  {
    id: "dblateral", view: "front", name: "Élévations latérales", parts: ["haut"], tempo: 2.4, level: 1, equip: ["halteres"], props: ["dumbbells"],
    muscles: "Épaules",
    tips: ["Bras le long du corps, coudes un peu fléchis", "Monte les bras sur les côtés jusqu'à l'horizontale", "Redescends lentement, sans élan"],
    frames: [
      P({ e1: [110, 84], w1: [113, 108], e2: [90, 84], w2: [87, 108] }, FRONT_STAND),
      P({ e1: [126, 64], w1: [150, 66], e2: [74, 64], w2: [50, 66] }, FRONT_STAND),
    ],
  },

  /* ----- Kettlebell ----- */
  {
    id: "kbswing", name: "Kettlebell swing", parts: ["jambes", "cardio", "full"], tempo: 1.6, level: 2, equip: ["kettlebell"], props: ["kb"],
    muscles: "Fessiers, ischios, cardio",
    tips: ["Pieds un peu plus larges que les hanches", "Lance la kettlebell avec un coup de hanches, pas avec les bras", "Elle monte à hauteur d'épaules, dos toujours droit"],
    frames: [
      { hd: [146, 84], sh: [130, 92], hp: [86, 116], k1: [106, 144], a1: [100, 180], k2: [104, 144], a2: [98, 180], e1: [124, 116, 9], w1: [114, 136, 17], e2: [124, 116, 9], w2: [114, 136, 17] },
      P({ hd: [104, 38], sh: [101, 58], e1: [126, 60, 9], w1: [150, 60, 17], e2: [126, 60, 9], w2: [150, 60, 17] }),
    ],
  },
  {
    id: "kbgoblet", name: "Goblet squat", parts: ["jambes", "full"], tempo: 2.6, level: 1, equip: ["kettlebell"], props: ["kb_chest"],
    muscles: "Cuisses, fessiers, gainage",
    tips: ["Tiens la kettlebell contre la poitrine", "Descends entre tes genoux, buste droit", "Remonte en poussant dans les talons"],
    frames: [
      P({ e1: [108, 80, 6], w1: [114, 64, 16], e2: [108, 80, 6], w2: [114, 64, 16] }),
      { hp: [76, 138], sh: [96, 92], hd: [104, 75], k1: [110, 140], a1: [100, 180], k2: [108, 142], a2: [98, 180], e1: [104, 114, 6], w1: [112, 98, 16], e2: [104, 114, 6], w2: [112, 98, 16] },
    ],
  },

  /* ----- Élastique ----- */
  {
    id: "bandpull", view: "front", name: "Écartés à l'élastique", parts: ["dos", "haut"], tempo: 2.2, level: 1, equip: ["elastique"], props: ["band_hands"],
    muscles: "Haut du dos, épaules",
    tips: ["Bras tendus devant toi, élastique dans les mains", "Écarte les bras sur les côtés en serrant les omoplates", "Reviens doucement en gardant la tension"],
    frames: [
      P({ e1: [110, 60, 22], w1: [112, 61, 46], e2: [90, 60, 22], w2: [88, 61, 46] }, FRONT_STAND),
      P({ e1: [126, 60], w1: [150, 61], e2: [74, 60], w2: [50, 61] }, FRONT_STAND),
    ],
  },
  {
    id: "bandrow", name: "Tirage à l'élastique", parts: ["dos", "haut"], tempo: 2.4, level: 1, equip: ["elastique"], props: ["band_feet"],
    muscles: "Dos, biceps",
    tips: ["Assis, jambes tendues, élastique autour des pieds", "Tire les mains vers le ventre, coudes près du corps", "Buste droit, reviens lentement"],
    frames: [
      P({ e1: [108, 126], w1: [132, 130], e2: [106, 126], w2: [130, 130] }, SEAT),
      P({ e1: [62, 128], w1: [86, 132], e2: [60, 128], w2: [84, 132] }, SEAT),
    ],
  },

  /* ----- Barre de traction ----- */
  {
    id: "pullup", name: "Tractions", parts: ["haut", "dos"], tempo: 3, level: 3, equip: ["barre"], props: ["bar"], anchor: "hands",
    muscles: "Dos, biceps",
    tips: ["Mains un peu plus larges que les épaules", "Tire jusqu'à amener le menton vers la barre", "Redescends bras tendus, sans te balancer"],
    frames: [HANG, { hd: [96, 30], sh: [94, 50], hp: [92, 102], e1: [118, 42], w1: [104, 20], e2: [116, 42], w2: [102, 20], k1: [96, 136], a1: [62, 140], k2: [94, 136], a2: [60, 140] }],
  },
  {
    id: "hangknee", name: "Relevés de genoux suspendu", parts: ["abdos"], tempo: 2.4, level: 2, equip: ["barre"], props: ["bar"], anchor: "hands",
    muscles: "Abdos, avant-bras",
    tips: ["Suspendu à la barre, bras tendus", "Monte les genoux vers la poitrine", "Redescends sans te balancer"],
    frames: [HANG, P({ k1: [130, 112], a1: [128, 146], k2: [128, 114], a2: [126, 148] }, HANG)],
  },

  /* ----- Poignées de pompes ----- */
  {
    id: "handlepush", name: "Pompes sur poignées", parts: ["haut", "full"], tempo: 2.4, level: 2, equip: ["poignees"], props: ["handles"],
    muscles: "Pectoraux, triceps, épaules",
    tips: ["Mains sur les poignées, poignets bien droits", "Descends plus bas qu'avec des pompes classiques", "Corps gainé de la tête aux pieds"],
    frames: [
      P({ w1: [150, 170], w2: [148, 170], e1: [150, 146], e2: [148, 146], sh: [150, 121], hd: [168, 113], hp: [96, 150] }, PLANK_HIGH),
      P({ hp: [96, 163], k1: [66, 170], k2: [66, 170], sh: [150, 154], hd: [170, 150], e1: [132, 144], e2: [130, 144], w1: [150, 170], w2: [148, 170] }, PLANK_HIGH),
    ],
  },
  {
    id: "lsit", name: "L-sit", parts: ["abdos", "haut"], tempo: 3, level: 3, hold: true, equip: ["poignees"], props: ["handles"],
    muscles: "Abdos, triceps, épaules",
    tips: ["Mains sur les poignées, bras tendus", "Décolle les fesses et tends les jambes devant toi", "Tiens la position, épaules basses"],
    frames: breathe(
      { hd: [104, 80], sh: [100, 100], hp: [96, 152], e1: [101, 126], w1: [102, 150], e2: [99, 126], w2: [100, 150], k1: [130, 152], a1: [164, 150], k2: [128, 152], a2: [162, 150] },
      { k1: [130, 150], a1: [164, 146], k2: [128, 150], a2: [162, 146] }),
  },

  /* ----- Roue abdominale ----- */
  {
    id: "abwheel", name: "Roue abdominale", parts: ["abdos"], tempo: 3.2, level: 2, equip: ["roue"], props: ["wheel"],
    muscles: "Abdos, épaules",
    tips: ["À genoux, mains sur la roue", "Roule vers l'avant en gardant le dos plat", "Reviens avant de creuser le dos"],
    frames: [
      { hd: [140, 118], sh: [124, 128], hp: [84, 142], e1: [130, 150], w1: [136, 172], e2: [128, 150], w2: [134, 172], k1: [76, 178], a1: [44, 176], k2: [74, 178], a2: [42, 176] },
      { hd: [172, 150], sh: [154, 156], hp: [104, 164], e1: [178, 162], w1: [202, 172], e2: [176, 162], w2: [200, 172], k1: [76, 178], a1: [44, 176], k2: [74, 178], a2: [42, 176] },
    ].map((p) => shift(p, -20, 0)),
  },

  /* ----- Chaise ou banc ----- */
  {
    id: "dips", name: "Dips sur chaise", parts: ["haut"], tempo: 2.4, level: 2, equip: ["banc"], props: ["bench_hands"],
    muscles: "Triceps, épaules",
    tips: ["Mains sur le bord de la chaise, derrière toi", "Plie les coudes vers l'arrière pour descendre", "Pousse pour remonter, épaules basses"],
    frames: [
      { hd: [100, 78], sh: [98, 98], hp: [102, 148], e1: [90, 122], w1: [84, 146], e2: [88, 122], w2: [82, 146], k1: [136, 150], a1: [140, 180], k2: [134, 150], a2: [138, 180] },
      { hd: [102, 100], sh: [100, 120], hp: [104, 170], e1: [74, 124], w1: [84, 146], e2: [72, 124], w2: [82, 146], k1: [136, 160], a1: [140, 180], k2: [134, 160], a2: [138, 180] },
    ],
  },
  {
    id: "bulgarian", name: "Fente bulgare", parts: ["jambes"], tempo: 2.8, level: 2, equip: ["banc"], props: ["bench_foot"],
    muscles: "Cuisses, fessiers, équilibre",
    tips: ["Pied arrière posé sur la chaise", "Descends droit, le genou avant au-dessus du pied", "Change de jambe à la moitié du temps"],
    frames: [
      { hd: [104, 40], sh: [102, 60], hp: [100, 112], e1: [114, 92], w1: [106, 110], e2: [112, 92], w2: [104, 110], k1: [104, 146], a1: [106, 180], k2: [86, 138], a2: [56, 146] },
      { hd: [100, 66], sh: [98, 86], hp: [92, 138], e1: [110, 118], w1: [100, 136], e2: [108, 118], w2: [98, 136], k1: [122, 142], a1: [116, 180], k2: [74, 166], a2: [56, 146] },
    ],
  },

  /* ----- Pilates ----- */
  {
    id: "hundred", name: "Le hundred", parts: ["abdos"], tempo: 0.8, level: 2, linear: true,
    muscles: "Abdos profonds, souffle",
    tips: ["Épaules et jambes décollées du sol", "Bats des bras de haut en bas, en petits gestes", "Inspire sur 5 battements, expire sur 5"],
    frames: [
      P({ hd: [50, 150], sh: [64, 162], e1: [88, 162], w1: [112, 162], e2: [86, 163], w2: [110, 163], k1: [134, 152], a1: [164, 130], k2: [132, 153], a2: [162, 131] }, BACK_LYING),
      P({ hd: [50, 150], sh: [64, 162], e1: [88, 166], w1: [112, 170], e2: [86, 167], w2: [110, 171], k1: [134, 152], a1: [164, 130], k2: [132, 153], a2: [162, 131] }, BACK_LYING),
    ],
  },
  {
    id: "rollup", name: "Enroulement", parts: ["abdos", "dos"], tempo: 5, level: 2,
    muscles: "Abdos, souplesse du dos",
    tips: ["Allongé, bras au-dessus de la tête", "Enroule le dos vertèbre par vertèbre jusqu'à tes pieds", "Déroule lentement pour revenir"],
    frames: (() => {
      const legs = { hp: [104, 176], k1: [140, 177], a1: [174, 179], k2: [138, 178], a2: [172, 180] };
      const A = Object.assign({ hd: [34, 170], sh: [54, 174], e1: [30, 174], w1: [8, 172], e2: [30, 175], w2: [8, 173] }, legs);
      const M = Object.assign({ hd: [62, 120], sh: [70, 138], e1: [94, 134], w1: [118, 136], e2: [92, 135], w2: [116, 137] }, legs);
      const B = Object.assign({ hd: [156, 146], sh: [140, 140], e1: [158, 158], w1: [172, 172], e2: [156, 159], w2: [170, 173] }, legs);
      return [A, M, B, M];
    })(),
  },
  {
    id: "singleleg", name: "Étirement d'une jambe", parts: ["abdos"], tempo: 1.8, level: 1,
    muscles: "Abdos, coordination",
    tips: ["Tête et épaules décollées", "Ramène un genou vers toi, l'autre jambe tendue", "Alterne les jambes, ventre rentré"],
    frames: (() => {
      const up = { hd: [52, 148], sh: [66, 160], e1: [84, 148], w1: [100, 140], e2: [82, 150], w2: [104, 146] };
      return [
        P(Object.assign({ k1: [100, 140], a1: [126, 150], k2: [138, 166], a2: [172, 160] }, up), BACK_LYING),
        P(Object.assign({ k2: [100, 140], a2: [126, 150], k1: [138, 166], a1: [172, 160] }, up), BACK_LYING),
      ];
    })(),
  },
  {
    id: "sideleg", view: "front", name: "Battements de jambe sur le côté", parts: ["jambes"], tempo: 2, level: 1,
    muscles: "Fessiers, hanches",
    tips: ["Allongé sur le côté, en appui sur l'avant-bras", "Monte la jambe du dessus, bien tendue", "Redescends sans la poser. Change de côté à la moitié du temps"],
    frames: (() => {
      const A = { hd: [170, 150], sh: [150, 160], hp: [100, 172], e1: [150, 178], w1: [174, 178], e2: [126, 150], w2: [108, 160], k1: [64, 175], a1: [28, 177], k2: [64, 173], a2: [28, 174] };
      return [A, P({ k2: [66, 158], a2: [32, 142] }, A)];
    })(),
  },
  {
    id: "swan", name: "Le cygne", parts: ["dos"], tempo: 3, level: 1,
    muscles: "Dos, posture",
    tips: ["Allongé sur le ventre, mains sous les épaules", "Décolle la poitrine en poussant doucement", "Redescends en allongeant le cou"],
    frames: [
      { hd: [162, 168], sh: [142, 174], hp: [100, 177], e1: [132, 164], w1: [146, 178], e2: [130, 165], w2: [144, 178], k1: [70, 178], a1: [38, 178], k2: [70, 178], a2: [40, 178] },
      SWAN_UP,
    ],
  },

  /* ----- Callisthénie ----- */
  {
    id: "hollow", name: "Position creuse", parts: ["abdos"], tempo: 3, level: 2, hold: true,
    muscles: "Abdos, gainage",
    tips: ["Bas du dos collé au sol", "Bras et jambes tendus, décollés du sol", "Tiens la position en respirant"],
    frames: breathe(
      { hd: [46, 158], sh: [60, 166], hp: [104, 176], e1: [40, 156], w1: [18, 148], e2: [40, 157], w2: [18, 149], k1: [138, 168], a1: [172, 160], k2: [138, 169], a2: [172, 161] },
      { k1: [138, 167], a1: [172, 157], k2: [138, 168], a2: [172, 158] }),
  },
  {
    id: "pistol", name: "Squat sur une jambe", parts: ["jambes"], tempo: 3.4, level: 3,
    muscles: "Cuisses, fessiers, équilibre",
    tips: ["Debout sur une jambe, l'autre tendue devant", "Descends lentement, bras devant pour l'équilibre", "Change de jambe à la moitié du temps"],
    frames: [
      P({ e1: [124, 62], w1: [148, 64], e2: [122, 62], w2: [146, 64], k2: [114, 144], a2: [130, 172] }),
      { hd: [116, 92], sh: [104, 110], hp: [76, 156], k1: [112, 152], a1: [98, 180], k2: [108, 160], a2: [142, 156], e1: [126, 110], w1: [150, 110], e2: [124, 110], w2: [148, 110] },
    ],
  },

  /* ----- Échauffement ----- */
  {
    id: "inchworm", name: "Marche des mains", parts: ["warmup"], tempo: 4.5, level: 1,
    muscles: "Tout le corps, ischios",
    tips: ["Penche-toi, mains au sol", "Avance les mains jusqu'à la position de pompe", "Ramène les mains vers les pieds et redresse-toi"],
    frames: (() => {
      const fold = { hd: [114, 148], sh: [106, 130], hp: [66, 104], e1: [108, 154], w1: [110, 178], e2: [106, 154], w2: [108, 178], k1: [70, 142], a1: [65, 180], k2: [68, 142], a2: [63, 180] };
      return [shift(P({}), -35, 0), fold, shift(PLANK_HIGH, 29, 0), fold];
    })(),
  },
  {
    id: "legswing", name: "Balancier de jambe", parts: ["warmup"], tempo: 1.4, level: 1,
    muscles: "Hanches, ischios",
    tips: ["Mains sur les hanches, debout sur une jambe", "Balance l'autre jambe d'avant en arrière", "Change de jambe à la moitié du temps"],
    frames: [P(Object.assign({ k1: [122, 138], a1: [148, 160] }, HAND_HIPS)), P(Object.assign({ k1: [86, 142], a1: [68, 170] }, HAND_HIPS))],
  },

  /* ----- Étirements (retour au calme) ----- */
  {
    id: "quad", name: "Étirement des quadriceps", parts: ["stretch", "jambes"], tempo: 4, level: 1, hold: true,
    muscles: "Avant des cuisses",
    tips: ["Debout, attrape ta cheville derrière toi", "Genoux serrés, pousse doucement la hanche vers l'avant", "Respire calmement. Change de jambe à la moitié du temps"],
    frames: breathe(
      { hd: [100, 38], sh: [100, 58], hp: [100, 110], e1: [92, 84], w1: [84, 114], e2: [118, 76], w2: [140, 72], k1: [102, 145], a1: [84, 118], k2: [98, 145], a2: [100, 180] },
      { e2: [118, 74], w2: [140, 69] }),
  },
  {
    id: "hamstring", name: "Étirement des ischios", parts: ["stretch", "jambes", "dos"], tempo: 4, level: 1, hold: true,
    muscles: "Arrière des cuisses, dos",
    tips: ["Assis, jambes tendues devant toi", "Penche-toi en avant, dos long, mains vers les pieds", "Ne force pas, relâche à chaque expiration"],
    frames: breathe(
      { hd: [148, 138], sh: [130, 142], hp: [90, 174], e1: [146, 156], w1: [160, 170], e2: [144, 157], w2: [158, 171], k1: [124, 178], a1: [160, 179], k2: [122, 178], a2: [158, 180] },
      { sh: [133, 146], hd: [151, 144], e1: [149, 160], w1: [163, 173], e2: [147, 161], w2: [161, 174] }),
  },
  {
    id: "child", name: "Posture de l'enfant", parts: ["stretch", "dos"], tempo: 4, level: 1, hold: true,
    muscles: "Dos, hanches",
    tips: ["Assis sur les talons, penche-toi en avant", "Bras allongés devant toi, front vers le sol", "Respire profondément dans le dos"],
    frames: breathe(
      { hd: [146, 172], sh: [128, 166], hp: [80, 158], e1: [152, 174], w1: [176, 177], e2: [150, 175], w2: [174, 178], k1: [112, 177], a1: [78, 179], k2: [110, 178], a2: [76, 180] },
      { sh: [128, 163], hd: [146, 170] }),
  },
  {
    id: "cobra", name: "Cobra", parts: ["stretch", "abdos", "dos"], tempo: 4, level: 1, hold: true,
    muscles: "Abdos, dos",
    tips: ["Allongé sur le ventre, mains sous les épaules", "Pousse doucement pour lever la poitrine, bassin au sol", "Épaules basses, respire"],
    frames: breathe(SWAN_UP, { sh: [140, 138], hd: [155, 119] }),
  },
  {
    id: "hipflexor", name: "Étirement des hanches", parts: ["stretch", "jambes"], tempo: 4, level: 1, hold: true,
    muscles: "Hanches, cuisses",
    tips: ["Un genou au sol, l'autre pied devant", "Avance doucement le bassin", "Garde le buste droit. Change de côté à la moitié du temps"],
    frames: breathe(
      { hd: [102, 76], sh: [100, 96], hp: [100, 148], e1: [116, 118], w1: [128, 136], e2: [114, 118], w2: [126, 136], k1: [132, 142], a1: [132, 180], k2: [80, 176], a2: [48, 178] },
      { hp: [104, 152], sh: [103, 100], hd: [105, 80] }),
  },
  {
    id: "shoulderstretch", view: "front", name: "Étirement des épaules", parts: ["stretch", "haut"], tempo: 4, level: 1, hold: true,
    muscles: "Épaules",
    tips: ["Ramène un bras tendu devant ta poitrine", "Tiens-le avec l'autre bras, au niveau du coude", "Épaules basses. Change de côté à la moitié du temps"],
    frames: breathe(
      P({ e1: [86, 64, 12], w1: [64, 64, 16], e2: [82, 84, 8], w2: [94, 68, 18] }, FRONT_STAND),
      { w1: [64, 66, 18] }),
  },
  {
    id: "triceps", view: "front", name: "Étirement des triceps", parts: ["stretch", "haut"], tempo: 4, level: 1, hold: true,
    muscles: "Bras, épaules",
    tips: ["Plie un bras derrière la tête", "Avec l'autre main, pousse doucement le coude", "Change de côté à la moitié du temps"],
    frames: breathe(
      P({ e1: [112, 30, -2], w1: [98, 48, -10], e2: [84, 40, 4], w2: [104, 30, 0] }, FRONT_STAND),
      { e1: [111, 28, -2] }),
  },
  {
    id: "butterfly", view: "front", name: "Papillon", parts: ["stretch", "jambes"], tempo: 4, level: 1, hold: true,
    muscles: "Adducteurs, hanches",
    tips: ["Assis, plantes des pieds l'une contre l'autre", "Laisse descendre les genoux vers le sol", "Dos droit, respire lentement"],
    frames: breathe(
      { hd: [100, 98], sh: [100, 118], hp: [100, 170], e1: [112, 142, 6], w1: [104, 166, 18], e2: [88, 142, 6], w2: [96, 166, 18], k1: [134, 166, 14], a1: [106, 179, 26], k2: [66, 166, 14], a2: [94, 179, 26] },
      { k1: [134, 170, 14], k2: [66, 170, 14] }),
  },
  {
    id: "calfstretch", name: "Étirement des mollets", parts: ["stretch", "jambes"], tempo: 4, level: 1, hold: true,
    muscles: "Mollets",
    tips: ["Grand pas en avant, jambe arrière tendue", "Talon arrière bien au sol", "Penche-toi doucement en avant. Change de jambe à la moitié du temps"],
    frames: breathe(
      { hd: [114, 42], sh: [110, 62], hp: [100, 112], e1: [124, 86], w1: [122, 110], e2: [122, 86], w2: [120, 110], k1: [118, 146], a1: [124, 180], k2: [80, 146], a2: [58, 180] },
      { hp: [102, 113], sh: [113, 63], hd: [117, 43] }),
  },
);

/* ---------- Encore plus de matériel ----------
   load = charge conseillée : light (légère), medium, heavy (lourde) parmi les poids que tu as.
   grounded = toujours posé au sol. box = [x début, x fin, hauteur du dessus] d'un banc / step. */
const SQUAT_BODY = { hp: [76, 138], sh: [96, 92], hd: [104, 75], k1: [110, 140], a1: [100, 180], k2: [108, 142], a2: [98, 180] };
const TRX_ANCHOR = [150, -30];
EXERCISES.push(
  /* ----- Haltères (suite) ----- */
  {
    id: "dblunge", name: "Fentes haltères", parts: ["jambes", "full"], tempo: 2.8, level: 1, equip: ["halteres"], props: ["dumbbells"], load: "medium",
    muscles: "Cuisses, fessiers, équilibre",
    tips: ["Un haltère dans chaque main, bras le long du corps", "Grand pas en avant, le genou arrière descend vers le sol", "Pousse sur le pied avant pour revenir, alterne les jambes"],
    frames: [P(ARMS_DOWN), { hp: [96, 134], sh: [98, 82], hd: [100, 62], k1: [130, 136], a1: [130, 180], k2: [86, 172], a2: [56, 178], e1: [99, 108], w1: [100, 132], e2: [97, 108], w2: [98, 132] }],
  },
  {
    id: "dbthruster", name: "Thruster haltères", parts: ["full", "jambes", "haut", "cardio"], tempo: 2.4, level: 2, equip: ["halteres"], props: ["dumbbells_lat"], load: "medium",
    muscles: "Tout le corps, cardio",
    tips: ["Haltères sur les épaules, descends en squat", "Remonte d'un coup et pousse les haltères au-dessus de la tête", "Enchaîne sans pause, gaine le ventre"],
    frames: [P({ e1: [112, 108], w1: [106, 88], e2: [110, 108], w2: [104, 88] }, SQUAT_BODY), P({ e1: [110, 52], w1: [108, 38], e2: [108, 52], w2: [106, 38] })],
  },
  {
    id: "dbkickback", name: "Extension triceps", parts: ["haut"], tempo: 2.2, level: 1, equip: ["halteres"], props: ["dumbbells"], load: "light",
    muscles: "Triceps",
    tips: ["Buste penché, coudes collés au corps", "Tends les bras vers l'arrière", "Seul l'avant-bras bouge, redescends lentement"],
    frames: [P({ e1: [114, 104], w1: [114, 128], e2: [112, 104], w2: [112, 128] }, HINGE), P({ e1: [114, 104], w1: [90, 112], e2: [112, 104], w2: [88, 112] }, HINGE)],
  },
  {
    id: "dbbench", name: "Développé couché haltères", parts: ["haut"], tempo: 2.6, level: 1, equip: ["halteres", "bancmuscu"], props: ["dumbbells_lat", "box"], box: [28, 122, 140], load: "heavy",
    muscles: "Pectoraux, triceps, épaules",
    tips: ["Allongé sur le banc, pieds bien au sol", "Descends les haltères sur les côtés de la poitrine", "Pousse vers le plafond sans cogner les haltères"],
    frames: (() => {
      const lie = { hd: [40, 128], sh: [58, 132], hp: [106, 134], k1: [138, 136], a1: [140, 180], k2: [136, 137], a2: [138, 180] };
      return [P({ e1: [60, 108], w1: [62, 84], e2: [58, 108], w2: [60, 84] }, lie), P({ e1: [52, 146], w1: [58, 122], e2: [50, 146], w2: [56, 122] }, lie)];
    })(),
  },

  /* ----- Kettlebell (suite) ----- */
  {
    id: "kbdeadlift", name: "Soulevé de terre kettlebell", parts: ["jambes", "dos", "full"], tempo: 2.8, level: 1, equip: ["kettlebell"], props: ["kb_down"], load: "heavy",
    muscles: "Fessiers, ischios, dos",
    tips: ["Kettlebell entre tes pieds", "Pousse les fesses en arrière, dos plat, attrape la poignée", "Remonte en poussant dans le sol et en serrant les fessiers"],
    frames: [
      { hp: [82, 128], sh: [118, 104], hd: [134, 96], k1: [104, 140], a1: [100, 180], k2: [102, 140], a2: [98, 180], e1: [116, 128, 9], w1: [112, 152, 17], e2: [116, 128, 9], w2: [112, 152, 17] },
      P({ e1: [102, 84, 9], w1: [102, 108, 17], e2: [102, 84, 9], w2: [102, 108, 17] }),
    ],
  },

  /* ----- Élastique (suite) ----- */
  {
    id: "bandcurl", name: "Curl à l'élastique", parts: ["haut"], tempo: 2.4, level: 1, equip: ["elastique"], props: ["band_feet"],
    muscles: "Biceps",
    tips: ["Debout sur l'élastique, coudes collés au corps", "Monte les mains vers les épaules", "Redescends lentement en retenant l'élastique"],
    frames: [P(ARMS_DOWN), P({ e1: [103, 84], w1: [118, 62], e2: [99, 84], w2: [114, 62] })],
  },
  {
    id: "bandsquat", name: "Squat à l'élastique", parts: ["jambes", "full"], tempo: 2.4, level: 1, equip: ["elastique"], props: ["band_feet"],
    muscles: "Cuisses, fessiers",
    tips: ["Debout sur l'élastique, mains aux épaules", "Descends en squat, dos droit", "Remonte en poussant contre l'élastique"],
    frames: [P({ e1: [110, 80], w1: [112, 60], e2: [108, 80], w2: [110, 60] }), P({ e1: [108, 112], w1: [112, 92], e2: [106, 112], w2: [110, 92] }, SQUAT_BODY)],
  },

  /* ----- Mini-bande ----- */
  {
    id: "bandwalk", view: "front", name: "Pas latéraux mini-bande", parts: ["jambes"], tempo: 1.6, level: 1, equip: ["minibande"], props: ["band_knees"],
    muscles: "Fessiers, hanches",
    tips: ["Mini-bande au-dessus des genoux, genoux un peu fléchis", "Fais des pas sur le côté en gardant la tension", "Change de sens à la moitié du temps"],
    frames: (() => {
      const A = { hd: [100, 44], sh: [100, 64], hp: [100, 116], e1: [118, 90], w1: [110, 112], e2: [82, 90], w2: [90, 112], k1: [114, 148], a1: [118, 180], k2: [86, 148], a2: [82, 180] };
      return [A, P({ k1: [124, 148], a1: [134, 180] }, A)];
    })(),
  },
  {
    id: "bandbridge", name: "Pont fessier mini-bande", parts: ["jambes", "dos"], tempo: 2.4, level: 1, equip: ["minibande"], props: ["band_knees"],
    muscles: "Fessiers, bas du dos",
    tips: ["Mini-bande au-dessus des genoux, pieds à plat", "Monte le bassin en écartant un peu les genoux", "Redescends doucement"],
    frames: [P({}, BACK_LYING), P({ hp: [106, 146], k1: [138, 138], k2: [136, 140] }, BACK_LYING)],
  },
  {
    id: "clamshell", view: "front", name: "Ouverture de hanche", parts: ["jambes"], tempo: 2, level: 1, equip: ["minibande"], props: ["band_knees"],
    muscles: "Fessiers (côté), hanches",
    tips: ["Allongé sur le côté, genoux pliés, mini-bande aux genoux", "Ouvre le genou du dessus, pieds collés", "Referme lentement. Change de côté à la moitié du temps"],
    frames: (() => {
      const A = { hd: [170, 150], sh: [150, 160], hp: [100, 172], e1: [150, 178], w1: [174, 178], e2: [126, 150], w2: [108, 160], k1: [80, 176, 26], a1: [52, 178, 30], k2: [80, 174, 26], a2: [52, 176, 30] };
      return [A, P({ k2: [84, 152, 20] }, A)];
    })(),
  },

  /* ----- Sangles TRX ----- */
  {
    id: "trxrow", name: "Rowing TRX", parts: ["dos", "haut"], tempo: 2.6, level: 1, equip: ["trx"], props: ["straps"],
    muscles: "Dos, biceps, gainage",
    tips: ["Penché en arrière, corps droit, bras tendus", "Tire ta poitrine vers les poignées", "Redescends lentement, sans casser le bassin"],
    frames: [
      { hd: [45, 71], sh: [58, 86], hp: [91, 126], k1: [113, 153], a1: [136, 180], k2: [111, 153], a2: [134, 180], e1: [75, 68], w1: [92, 50], e2: [73, 68], w2: [90, 50] },
      { hd: [80, 49], sh: [85, 69], hp: [107, 116], k1: [121, 148], a1: [136, 180], k2: [119, 148], a2: [134, 180], e1: [68, 82], w1: [94, 64], e2: [66, 82], w2: [92, 64] },
    ],
  },
  {
    id: "trxsquat", name: "Squat TRX", parts: ["jambes", "full"], tempo: 2.4, level: 1, equip: ["trx"], props: ["straps"],
    muscles: "Cuisses, fessiers",
    tips: ["Tiens les poignées, bras tendus devant", "Descends très bas en t'aidant des sangles", "Remonte en poussant dans les talons"],
    frames: [
      P({ e1: [120, 52], w1: [140, 44], e2: [118, 52], w2: [138, 44] }),
      { hp: [80, 150], sh: [88, 100], hd: [94, 80], k1: [116, 146], a1: [104, 180], k2: [114, 147], a2: [102, 180], e1: [110, 92], w1: [134, 84], e2: [108, 92], w2: [132, 84] },
    ],
  },

  /* ----- Step ----- */
  {
    id: "stepup", name: "Montées sur step", parts: ["jambes", "cardio", "full"], tempo: 2.8, level: 1, equip: ["step"], props: ["box"], box: [112, 150, 160],
    muscles: "Cuisses, fessiers, cardio",
    tips: ["Pose tout le pied sur le step", "Monte en poussant sur la jambe avant", "Redescends en contrôlant, alterne les jambes"],
    frames: (() => {
      const A = shift(P({}), -14, 0);
      const M = { hd: [98, 40], sh: [96, 60], hp: [92, 112], e1: [100, 86], w1: [104, 110], e2: [94, 86], w2: [96, 110], k1: [114, 132], a1: [126, 160], k2: [88, 146], a2: [86, 180] };
      return [A, M, shift(P({}), 30, -20), M];
    })(),
  },
  {
    id: "steptap", name: "Touches de step", parts: ["cardio", "warmup"], tempo: 0.9, level: 1, equip: ["step"], props: ["box"], box: [112, 150, 160],
    muscles: "Cardio, mollets",
    tips: ["Debout face au step", "Pose un pied puis l'autre sur le step, rapidement", "Reste sur l'avant des pieds, bouge les bras"],
    frames: [
      P(Object.assign({ hp: [96, 110], k1: [114, 136], a1: [124, 160], k2: [94, 145], a2: [94, 180] }, RUN_A)),
      P(Object.assign({ hp: [96, 110], k2: [114, 136], a2: [124, 160], k1: [94, 145], a1: [94, 180] }, RUN_B)),
    ],
  },

  /* ----- Médecine-ball ----- */
  {
    id: "medslam", name: "Slam ball", parts: ["full", "cardio", "haut"], tempo: 1.8, level: 2, equip: ["medball"], props: ["ball"], load: "medium",
    muscles: "Tout le corps, cardio",
    tips: ["Ballon au-dessus de la tête, bras tendus", "Lance-le fort vers le sol devant toi en pliant les jambes", "Ramasse-le dos droit et recommence"],
    frames: [
      P({ e1: [108, 54, 8], w1: [110, 40, 17], e2: [108, 54, 8], w2: [110, 40, 17] }),
      { hp: [80, 132], sh: [112, 100], hd: [126, 90], k1: [108, 140], a1: [100, 180], k2: [106, 141], a2: [98, 180], e1: [118, 124, 8], w1: [122, 148, 17], e2: [118, 124, 8], w2: [122, 148, 17] },
    ],
  },
  {
    id: "wallball", name: "Squat + lancer", parts: ["jambes", "full", "cardio"], tempo: 2.2, level: 1, equip: ["medball"], props: ["ball"], load: "medium",
    muscles: "Cuisses, épaules, cardio",
    tips: ["Ballon contre la poitrine, descends en squat", "Remonte et pousse le ballon au-dessus de la tête", "Enchaîne de façon fluide"],
    frames: [
      P({ e1: [104, 114, 6], w1: [112, 98, 16], e2: [104, 114, 6], w2: [112, 98, 16] }, SQUAT_BODY),
      P({ e1: [110, 54, 8], w1: [112, 40, 17], e2: [110, 54, 8], w2: [112, 40, 17] }),
    ],
  },
  {
    id: "russian", view: "front", name: "Russian twist", parts: ["abdos"], tempo: 2, level: 2, equip: ["medball"], props: ["ball"], load: "light", grounded: true,
    muscles: "Obliques, abdos",
    tips: ["Assis, buste penché en arrière, pieds décollés", "Tourne le buste pour poser le ballon d'un côté puis de l'autre", "Garde le dos droit et le ventre serré"],
    frames: (() => {
      const A = { hd: [100, 96], sh: [100, 116], hp: [100, 168], k1: [110, 150, 30], a1: [108, 166, 56], k2: [90, 150, 30], a2: [92, 166, 56], e1: [122, 132, 14], w1: [126, 148, 24], e2: [104, 136, 20], w2: [122, 150, 26] };
      return [A, mirror(A)];
    })(),
  },

  /* ----- Swiss ball ----- */
  {
    id: "swisscrunch", name: "Crunch sur swiss ball", parts: ["abdos"], tempo: 2.4, level: 1, equip: ["swissball"], props: ["swiss"], ball: 92, grounded: true,
    muscles: "Abdominaux",
    tips: ["Bas du dos sur le ballon, pieds au sol", "Décolle les épaules en contractant le ventre", "Redescends en t'étirant sur le ballon"],
    frames: (() => {
      const legs = { hp: [112, 136], k1: [146, 140], a1: [148, 180], k2: [144, 141], a2: [146, 180] };
      return [
        Object.assign({ hd: [46, 120], sh: [64, 126], e1: [60, 110], w1: [48, 114], e2: [58, 111], w2: [46, 115] }, legs),
        Object.assign({ hd: [60, 94], sh: [72, 108], e1: [72, 90], w1: [58, 96], e2: [70, 91], w2: [56, 97] }, legs),
      ];
    })(),
  },
  {
    id: "swisscurl", name: "Curl ischios swiss ball", parts: ["jambes"], tempo: 2.6, level: 2, equip: ["swissball"], props: ["swiss_feet"], grounded: true,
    muscles: "Ischios, fessiers, gainage",
    tips: ["Allongé, talons sur le ballon, bassin levé", "Ramène le ballon vers toi en pliant les genoux", "Repousse-le sans laisser tomber les fesses"],
    frames: [
      { hd: [34, 170], sh: [54, 176], hp: [100, 158], k1: [132, 142], a1: [164, 130], k2: [130, 143], a2: [162, 131], e1: [76, 178], w1: [98, 178], e2: [76, 178], w2: [98, 178] },
      { hd: [34, 170], sh: [54, 176], hp: [104, 146], k1: [128, 118], a1: [150, 136], k2: [126, 119], a2: [148, 137], e1: [76, 178], w1: [98, 178], e2: [76, 178], w2: [98, 178] },
    ],
  },

  /* ----- Corde à sauter ----- */
  {
    id: "ropejump", name: "Corde à sauter (vraie corde)", parts: ["cardio", "warmup", "full"], tempo: 0.5, level: 1, equip: ["corde"], props: ["rope"],
    muscles: "Mollets, cardio",
    tips: ["Coudes près du corps, ce sont les poignets qui tournent", "Petits sauts sur la pointe des pieds", "Regarde devant toi et respire"],
    frames: [
      P({ e1: [106, 86], w1: [118, 100, -4], e2: [104, 86], w2: [116, 100, -4] }),
      Object.assign(shift(P({ e1: [106, 86], w1: [116, 104, -4], e2: [104, 86], w2: [114, 104, -4] }), 0, -8), { a1: [104, 176], a2: [102, 176] }),
    ],
  },

  /* ----- Barre + disques ----- */
  {
    id: "bbsquat", name: "Squat barre", parts: ["jambes", "full"], tempo: 2.8, level: 2, equip: ["barbell"], props: ["barbell"], load: "heavy",
    muscles: "Cuisses, fessiers, dos",
    tips: ["Barre posée sur le haut du dos, mains larges", "Descends les cuisses à l'horizontale, dos droit", "Remonte en poussant dans tout le pied"],
    frames: [P({ e1: [90, 80, -6], w1: [94, 58, -8], e2: [88, 80, -6], w2: [92, 58, -8] }), P({ e1: [86, 112, -6], w1: [90, 90, -8], e2: [84, 112, -6], w2: [88, 90, -8] }, SQUAT_BODY)],
  },
  {
    id: "bbdeadlift", name: "Soulevé de terre barre", parts: ["jambes", "dos", "full"], tempo: 3, level: 2, equip: ["barbell"], props: ["barbell"], load: "heavy",
    muscles: "Dos, fessiers, ischios",
    tips: ["Barre au-dessus du milieu des pieds", "Dos plat, pousse le sol avec les jambes", "Barre collée aux jambes, termine debout en serrant les fessiers"],
    frames: [
      { hp: [62, 138], sh: [106, 112], hd: [121, 104], k1: [96, 136], a1: [100, 180], k2: [94, 137], a2: [98, 180], e1: [106, 138], w1: [106, 163], e2: [104, 138], w2: [104, 163] },
      P(ARMS_DOWN),
    ],
  },
  {
    id: "bbrow", name: "Rowing barre", parts: ["dos", "haut"], tempo: 2.4, level: 2, equip: ["barbell"], props: ["barbell"], load: "medium",
    muscles: "Dos, biceps",
    tips: ["Buste penché, dos plat, barre bras tendus", "Tire la barre vers le nombril", "Redescends en contrôlant"],
    frames: [P({ e1: [139, 118], w1: [140, 142], e2: [137, 118], w2: [138, 142] }, HINGE), P({ e1: [114, 98], w1: [118, 122], e2: [112, 98], w2: [116, 122] }, HINGE)],
  },
  {
    id: "bbpress", name: "Développé militaire barre", parts: ["haut"], tempo: 2.6, level: 2, equip: ["barbell"], props: ["barbell"], load: "light",
    muscles: "Épaules, triceps",
    tips: ["Barre devant les épaules, coudes un peu devant", "Pousse la barre au-dessus de la tête", "Ventre et fessiers serrés, ne cambre pas"],
    frames: [P({ e1: [116, 74], w1: [112, 56], e2: [114, 74], w2: [110, 56] }), P({ e1: [114, 60], w1: [110, 46], e2: [112, 60], w2: [108, 46] })],
  },

  /* ----- Banc / chaise (suite) ----- */
  {
    id: "hipthrust", name: "Hip thrust", parts: ["jambes", "full"], tempo: 2.6, level: 1, equip: ["banc"], props: ["box"], box: [10, 62, 140],
    muscles: "Fessiers, ischios",
    tips: ["Haut du dos appuyé sur le banc, pieds à plat", "Monte le bassin jusqu'à l'horizontale en serrant les fessiers", "Redescends sans poser les fesses"],
    frames: [
      { hd: [48, 124], sh: [64, 136], hp: [90, 174], k1: [126, 150], a1: [134, 180], k2: [124, 151], a2: [132, 180], e1: [44, 130], w1: [28, 128], e2: [44, 131], w2: [28, 129] },
      { hd: [46, 122], sh: [60, 134], hp: [110, 132], k1: [140, 140], a1: [138, 180], k2: [138, 141], a2: [136, 180], e1: [44, 130], w1: [28, 128], e2: [44, 131], w2: [28, 129] },
    ],
  },

  /* ----- Barre de traction (suite) ----- */
  {
    id: "deadhang", name: "Suspension à la barre", parts: ["dos", "haut"], tempo: 3, level: 1, hold: true, equip: ["barre"], props: ["bar"], anchor: "hands",
    muscles: "Avant-bras, épaules, dos",
    tips: ["Accroche-toi, bras tendus", "Relâche les épaules et laisse le dos s'étirer", "Respire calmement"],
    frames: breathe(HANG, { hp: [100, 123], k1: [104, 157] }),
  },

  /* ----- Rouleau de massage (retour au calme) ----- */
  {
    id: "rollback", name: "Rouleau : dos", parts: ["stretch", "dos"], tempo: 3, level: 1, equip: ["rouleau"], props: ["roller"], roller: 62, grounded: true,
    muscles: "Haut et milieu du dos",
    tips: ["Rouleau sous le haut du dos, mains derrière la tête", "Lève les fesses et roule doucement d'avant en arrière", "Respire et relâche les zones tendues"],
    frames: [
      { hd: [40, 156], sh: [56, 162], hp: [104, 158], k1: [136, 140], a1: [146, 180], k2: [134, 141], a2: [144, 180], e1: [54, 144], w1: [42, 148], e2: [52, 145], w2: [40, 149] },
      { hd: [52, 154], sh: [68, 162], hp: [114, 160], k1: [140, 140], a1: [146, 180], k2: [138, 141], a2: [144, 180], e1: [66, 144], w1: [54, 148], e2: [64, 145], w2: [52, 149] },
    ],
  },
  {
    id: "rollquad", name: "Rouleau : cuisses", parts: ["stretch", "jambes"], tempo: 3, level: 1, equip: ["rouleau"], props: ["roller"], roller: 80, grounded: true,
    muscles: "Avant des cuisses",
    tips: ["Sur les avant-bras, rouleau sous les cuisses", "Roule des hanches jusqu'au-dessus des genoux", "Va doucement sur les points sensibles"],
    frames: (() => {
      const A = { hd: [164, 146], sh: [146, 152], hp: [100, 160], e1: [146, 178], w1: [172, 178], e2: [144, 178], w2: [170, 178], k1: [66, 164], a1: [36, 170], k2: [66, 165], a2: [38, 171] };
      return [A, shift(A, -16, 0)];
    })(),
  },
);

/* ---------- Matériel et styles d'entraînement ---------- */
const EQUIPMENT = [
  { id: "halteres", name: "Haltères", emoji: "🏋️", weights: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20, 22.5, 25, 30], pair: true },
  { id: "kettlebell", name: "Kettlebell", emoji: "🔔", weights: [4, 6, 8, 10, 12, 14, 16, 20, 24, 28, 32] },
  { id: "barbell", name: "Barre + disques", emoji: "🏋️‍♂️", weights: [10, 15, 20, 25, 30, 35, 40, 50, 60, 70, 80, 100] },
  { id: "medball", name: "Médecine-ball", emoji: "🏐", weights: [1, 2, 3, 4, 5, 6, 8, 10] },
  { id: "gilet", name: "Gilet lesté", emoji: "🦺", weights: [3, 5, 8, 10, 15, 20] },
  { id: "chevilles", name: "Lests de chevilles", emoji: "🦶", weights: [0.5, 1, 1.5, 2, 3, 5] },
  { id: "elastique", name: "Élastique long", emoji: "➰" },
  { id: "minibande", name: "Mini-bande", emoji: "⭕" },
  { id: "trx", name: "Sangles TRX", emoji: "🪢" },
  { id: "barre", name: "Barre de traction", emoji: "🚪" },
  { id: "poignees", name: "Poignées / planche de pompes", emoji: "✊" },
  { id: "roue", name: "Roue abdo", emoji: "🛞" },
  { id: "swissball", name: "Swiss ball", emoji: "⚪" },
  { id: "step", name: "Step", emoji: "📶" },
  { id: "corde", name: "Corde à sauter", emoji: "➿" },
  { id: "banc", name: "Chaise", emoji: "🪑" },
  { id: "bancmuscu", name: "Banc de musculation", emoji: "🛋️" },
  { id: "rouleau", name: "Rouleau de massage", emoji: "🌀" },
];
/* Gilet lesté et lests de chevilles : ils rendent plus durs ces exercices au poids du corps */
const VEST_IDS = ["squat", "lunge", "pushup", "jumpsquat", "sumo", "sidelunge", "calves", "plank", "pullup", "dips", "stepup", "bulgarian", "pistol", "bridge", "hipthrust", "handlepush", "deadhang"];
const ANKLE_IDS = ["legraise", "flutter", "donkey", "sideleg", "birddog", "highknees", "buttkicks", "legswing", "clamshell", "bicycle", "hangknee", "swimmers", "superman", "hollow"];
const LOADS = { dbcurl: "medium", dbpress: "medium", dbrow: "heavy", dbsquat: "heavy", dbrdl: "heavy", dblateral: "light", kbswing: "medium", kbgoblet: "medium" };

/* ---------- Échauffements et étirements supplémentaires ---------- */
const NEW_WARM = ["hipcircles", "torsotwist", "catcow", "lungetwist", "kneehug", "sidebend", "armswing"];
EXERCISES.push(
  { id: "hipcircles", name: "Cercles de hanches", parts: ["warmup"], tempo: 3, level: 1, muscles: "Hanches, bas du dos, abdos",
    tips: ["Debout, mains sur les hanches, pieds écartés", "Dessine de grands cercles avec le bassin", "Change de sens à la moitié du temps"], frames: [P({})] },
  { id: "torsotwist", name: "Rotations du buste", parts: ["warmup"], tempo: 2.4, level: 1, muscles: "Abdos, obliques, dos, épaules",
    tips: ["Debout, bras pliés devant la poitrine", "Tourne le buste d'un côté puis de l'autre", "Les hanches restent face à toi"], frames: [P({})] },
  { id: "catcow", name: "Chat-vache", parts: ["warmup", "dos"], tempo: 4, level: 1, muscles: "Dos, abdos",
    tips: ["À quatre pattes, mains sous les épaules", "Creuse le dos en regardant devant toi", "Puis arrondis le dos en rentrant le menton"], frames: [P({})] },
  { id: "lungetwist", name: "Fente avec rotation", parts: ["warmup"], tempo: 3.4, level: 1, muscles: "Cuisses, fessiers, hanches, abdos",
    tips: ["Fais un grand pas en avant et descends en fente", "Tourne le buste vers la jambe avant, bras ouverts", "Reviens et change de jambe"], frames: [P({})] },
  { id: "kneehug", name: "Genou à la poitrine", parts: ["warmup"], tempo: 3, level: 1, muscles: "Fessiers, hanches, ischios",
    tips: ["Debout, monte un genou vers la poitrine", "Serre-le avec les mains une seconde", "Repose le pied et change de jambe"], frames: [P({})] },
  { id: "sidebend", name: "Inclinaisons latérales", parts: ["warmup"], tempo: 3, level: 1, muscles: "Obliques, dos",
    tips: ["Debout, pieds largeur de hanches", "Monte un bras et penche-toi sur le côté opposé", "Reviens au centre et change de côté"], frames: [P({})] },
  { id: "armswing", name: "Ouvertures de bras", parts: ["warmup"], tempo: 1.8, level: 1, muscles: "Pectoraux, épaules, haut du dos",
    tips: ["Bras tendus devant toi, croisés", "Ouvre grand les bras sur les côtés", "Garde un rythme souple et régulier"], frames: [P({})] },
  { id: "figure4", name: "Étirement des fessiers allongé", parts: ["stretch"], tempo: 4, level: 1, hold: true, muscles: "Fessiers, hanches",
    tips: ["Allongé sur le dos, pose une cheville sur le genou opposé", "Laisse le genou s'ouvrir vers l'extérieur", "Respire calmement. Change de jambe à la moitié du temps"], frames: [P({})] },
  { id: "kneehugs", name: "Genoux à la poitrine", parts: ["stretch"], tempo: 4, level: 1, hold: true, muscles: "Bas du dos, fessiers",
    tips: ["Allongé sur le dos, ramène les deux genoux vers toi", "Tiens tes jambes avec les mains", "Relâche les épaules et respire lentement"], frames: [P({})] },
  { id: "spinaltwist", name: "Torsion allongée", parts: ["stretch"], tempo: 4, level: 1, hold: true, muscles: "Dos, obliques, fessiers",
    tips: ["Allongé sur le dos, bras en croix, genoux pliés", "Laisse tomber les genoux sur le côté", "Les épaules restent au sol. Change de côté à la moitié du temps"], frames: [P({})] },
  { id: "chest", name: "Étirement des pectoraux", parts: ["stretch"], tempo: 4, level: 1, hold: true, muscles: "Pectoraux, épaules, biceps",
    tips: ["Debout, attrape tes mains derrière le dos", "Tends les bras et ouvre la poitrine", "Garde les épaules basses et respire"], frames: [P({})] },
  { id: "sidestretch", name: "Étirement latéral", parts: ["stretch"], tempo: 4, level: 1, hold: true, muscles: "Obliques, dos, épaules",
    tips: ["Debout, monte un bras au-dessus de la tête", "Penche-toi doucement sur le côté opposé", "Respire calmement. Change de côté à la moitié du temps"], frames: [P({})] },
  { id: "hamlying", name: "Étirement des ischios allongé", parts: ["stretch"], tempo: 4, level: 1, hold: true, muscles: "Ischios, mollets",
    tips: ["Allongé sur le dos, monte une jambe tendue", "Tiens-la derrière la cuisse sans forcer", "Respire calmement. Change de jambe à la moitié du temps"], frames: [P({})] },
  { id: "addstretch", name: "Étirement des adducteurs", parts: ["stretch"], tempo: 4, level: 1, hold: true, muscles: "Adducteurs, intérieur des cuisses",
    tips: ["Pieds très écartés, plie une jambe sur le côté", "L'autre jambe reste tendue", "Respire calmement. Change de côté à la moitié du temps"], frames: [P({})] },
  { id: "upperback", name: "Étirement du haut du dos", parts: ["stretch"], tempo: 4, level: 1, hold: true, muscles: "Haut du dos, épaules",
    tips: ["Debout, croise les mains devant toi", "Pousse les mains loin devant en arrondissant le dos", "Rentre le menton et respire dans le dos"], frames: [P({})] },
);

const STYLES = [
  { id: "pdc", name: "Poids du corps", emoji: "🤸" },
  { id: "calis", name: "Callisthénie", emoji: "🧗" },
  { id: "pilates", name: "Pilates", emoji: "🧘" },
  { id: "muscu", name: "Muscu avec matériel", emoji: "🏋️" },
  { id: "hiit", name: "HIIT / cardio", emoji: "⚡" },
];
const STYLE_OF = {
  calis: ["pushup", "kneepushup", "pike", "shouldertap", "plank", "climber", "burpee", "jumpsquat", "squat", "lunge", "legraise", "situp", "updown", "superman", "sideplank", "hollow", "pistol", "pullup", "hangknee", "dips", "lsit", "handlepush", "abwheel", "bulgarian"],
  pilates: ["bridge", "birddog", "swimmers", "plank", "sideplank", "superman", "flutter", "legraise", "crunch", "donkey", "bicycle", "situp", "dog", "hundred", "rollup", "singleleg", "sideleg", "swan", "hollow"],
  muscu: ["dbcurl", "dbpress", "dbrow", "dbsquat", "dbrdl", "dblateral", "kbswing", "kbgoblet", "bandpull", "bandrow", "abwheel", "bulgarian", "dips", "handlepush",
    "dblunge", "dbthruster", "dbkickback", "dbbench", "kbdeadlift", "bandcurl", "bandsquat", "bandwalk", "bandbridge", "trxrow", "trxsquat", "bbsquat", "bbdeadlift", "bbrow", "bbpress", "hipthrust", "swisscurl"],
  hiit: ["jumpsquat", "burpee", "climber", "jacks", "highknees", "buttkicks", "skaters", "jumprope", "kicksquat", "boxing", "kbswing", "squat", "lunge", "ropejump", "steptap", "stepup", "medslam", "wallball", "dbthruster"],
};
STYLE_OF.calis.push("deadhang", "trxrow");
STYLE_OF.pilates.push("clamshell", "bandbridge", "swisscrunch", "swisscurl", "russian");
EXERCISES.forEach((e) => {
  e.equip = e.equip || [];
  if (!e.load && LOADS[e.id]) e.load = LOADS[e.id];
  if (VEST_IDS.includes(e.id)) e.vest = true;
  if (ANKLE_IDS.includes(e.id)) e.ankle = true;
  e.styles = Object.keys(STYLE_OF).filter((s) => STYLE_OF[s].includes(e.id));
  if (!e.equip.length) e.styles.push("pdc");
});

/* ---------- Difficulté de chaque exercice (1 débutant → 5 athlète) ---------- */
const DIFF = {
  1: "squat bridge goodmorning kneepushup armcircles superman crunch plank birddog jacks highknees buttkicks sumo calves donkey boxing singleleg sideleg swan dbcurl dbrow bandpull bandrow dbkickback bandcurl bandsquat bandwalk clamshell trxsquat steptap dog",
  2: "lunge sidelunge bicycle flutter swimmers jumprope dbpress dbsquat dblateral kbgoblet dblunge dbbench kbdeadlift bandbridge stepup swisscrunch deadhang",
  3: "pushup shouldertap legraise climber sideplank situp skaters kicksquat dbrdl kbswing hangknee handlepush dips hundred rollup trxrow medslam wallball russian ropejump bbsquat bbrow hipthrust",
  4: "jumpsquat burpee pike updown abwheel bulgarian hollow dbthruster swisscurl bbdeadlift bbpress",
  5: "pullup lsit pistol",
};
Object.entries(DIFF).forEach(([d, ids]) => ids.split(" ").forEach((id) => { EXERCISES.find((e) => e.id === id).diff = +d; }));

/* Corrections de disciplines et de zones */
const addStyle = (st, ids) => ids.split(" ").forEach((id) => { const e = EXERCISES.find((x) => x.id === id); if (!e.styles.includes(st)) e.styles.push(st); });
addStyle("pilates", "kneepushup pushup sumo calves goodmorning");
addStyle("hiit", "updown shouldertap pushup bicycle flutter swimmers superman kneepushup");
// le Pilates pur n'est pas rangé dans « poids du corps »
["hundred", "rollup", "singleleg", "sideleg", "swan", "clamshell"].forEach((id) => { const e = EXERCISES.find((x) => x.id === id); e.styles = e.styles.filter((x) => x !== "pdc"); });
EXERCISES.find((e) => e.id === "swimmers").parts.push("haut");

/* ---------- Variantes plus dures (même mouvement, autre rythme) ---------- */
const VARIANTS = [
  ["squatslow", "squat", "Squats lents", 3, 4.5, "Descends en 3 secondes, remonte en 1"],
  ["bridgeslow", "bridge", "Pont fessier lent", 2, 4.5, "Monte et descends en 3 secondes, serre les fessiers en haut"],
  ["lungeslow", "lunge", "Fentes lentes", 4, 5, "Descends en 3 secondes, sans poser le genou"],
  ["sidelungeslow", "sidelunge", "Fentes latérales lentes", 4, 5, "Descends très lentement, pousse fort pour remonter"],
  ["sumoslow", "sumo", "Squat sumo lent", 3, 4.5, "Descends en 3 secondes, reste bas un instant"],
  ["donkeyslow", "donkey", "Donkey kicks lents", 2, 4, "Monte lentement et tiens une seconde en haut"],
  ["calvesslow", "calves", "Montées sur pointes lentes", 2, 4, "Monte sur les pointes et tiens deux secondes"],
  ["sidelegslow", "sideleg", "Battements de jambe lents", 3, 4.5, "Monte la jambe lentement, sans bouger le bassin"],
  ["jumpsquatfast", "jumpsquat", "Squats sautés enchaînés", 5, 1.1, "Enchaîne sans pause entre les sauts"],
  ["kicksquatfast", "kicksquat", "Squat + coup de pied rapide", 4, 1.7, "Accélère, sans perdre l'équilibre"],
  ["kneepushslow", "kneepushup", "Pompes lentes sur les genoux", 2, 4, "Descends en 3 secondes"],
  ["pushupslow", "pushup", "Pompes lentes", 4, 4.5, "Descends en 3 secondes, remonte en 1"],
  ["pushuppause", "pushup", "Pompes très lentes", 5, 7, "Descends en 5 secondes et tiens en bas"],
  ["pikeslow", "pike", "Pompes piquées lentes", 5, 4.5, "Descends en 3 secondes, tête vers le sol"],
  ["shouldertapfast", "shouldertap", "Planche touche épaule rapide", 4, 1.2, "Accélère sans laisser bouger le bassin"],
  ["updownfast", "updown", "Planche dynamique rapide", 5, 1.8, "Enchaîne vite, gainage bien serré"],
  ["boxingfast", "boxing", "Boxe rapide", 2, 0.7, "Frappe le plus vite possible, sans t'arrêter"],
  ["crunchslow", "crunch", "Crunchs lents", 3, 4.5, "Monte en 2 secondes, descends en 3"],
  ["bicycleslow", "bicycle", "Crunch vélo lent", 3, 3.2, "Chaque tour de pédale très lent, abdos serrés"],
  ["situpslow", "situp", "Relevés de buste lents", 4, 5, "Redescends en 4 secondes, vertèbre par vertèbre"],
  ["legraiseslow", "legraise", "Relevés de jambes lents", 5, 5.5, "Redescends en 4 secondes, sans cambrer"],
  ["flutterfast", "flutter", "Battements de jambes rapides", 4, 0.7, "Petits battements très rapides, jambes basses"],
  ["singlelegfast", "singleleg", "Étirement d'une jambe rapide", 3, 1.2, "Change de jambe vite, épaules décollées"],
  ["rollupslow", "rollup", "Enroulement lent", 4, 6, "Déroule ton dos très lentement"],
  ["birddogslow", "birddog", "Bird dog lent", 3, 4.5, "Tiens deux secondes bras et jambe tendus"],
  ["supermanslow", "superman", "Superman lent", 3, 4.5, "Tiens deux secondes en haut"],
  ["supermanhold", "superman", "Superman très lent", 5, 7, "Tiens quatre secondes en haut, sans relâcher"],
  ["swanslow", "swan", "Le cygne lent", 3, 5, "Monte et descends très lentement"],
  ["swimmersfast", "swimmers", "Nageur rapide", 4, 0.8, "Bats des bras et des jambes le plus vite possible"],
  ["goodmorningslow", "goodmorning", "Good morning lent", 2, 4.5, "Descends en 3 secondes, dos bien plat"],
  ["jacksfast", "jacks", "Jumping jacks rapides", 3, 0.75, "Le plus vite possible, atterris en douceur"],
  ["sprint", "highknees", "Sprint sur place", 4, 0.5, "Genoux hauts, à fond"],
  ["highkneesfast", "highknees", "Montées de genoux rapides", 3, 0.65, "Accélère le rythme, genoux à la hanche"],
  ["buttkicksfast", "buttkicks", "Talons-fesses rapides", 2, 0.6, "Accélère, reste sur la pointe des pieds"],
  ["climberfast", "climber", "Mountain climbers rapides", 4, 0.6, "Genoux vers la poitrine, à fond"],
  ["skatersfast", "skaters", "Pas du patineur rapide", 4, 1.1, "Saute plus loin et plus vite"],
  ["burpeefast", "burpee", "Burpees rapides", 5, 2.2, "Enchaîne sans pause, saute haut"],
];
VARIANTS.forEach(([id, base, name, diff, tempo, tip]) => {
  const b = EXERCISES.find((e) => e.id === base);
  EXERCISES.push({ ...b, id, base, sprite: base, name, diff, tempo, tips: [tip, ...b.tips], parts: b.parts.filter((p) => p !== "warmup") });
});
EXERCISES.forEach((e) => { if (!e.diff) e.diff = 1; });

/* ---------- Discipline principale (pour trier la bibliothèque) ---------- */
const DISC = {};
"hundred rollup singleleg sideleg swan clamshell birddog donkey bridge bandbridge russian swisscrunch swisscurl swimmers flutter".split(" ").forEach((id) => (DISC[id] = "pilates"));
"pushup pike updown pistol hollow pullup hangknee dips lsit handlepush deadhang trxrow legraise sideplank abwheel".split(" ").forEach((id) => (DISC[id] = "calis"));
"jacks highknees buttkicks burpee climber skaters jumprope kicksquat boxing jumpsquat ropejump steptap stepup medslam wallball".split(" ").forEach((id) => (DISC[id] = "hiit"));
EXERCISES.forEach((e) => {
  e.disc = e.parts.includes("stretch") || (e.base || e.id) === "dog" ? "stretch" : ["armcircles", "inchworm", "legswing", ...NEW_WARM].includes(e.id) ? "warmup" : DISC[e.base || e.id] || (e.equip.length ? "muscu" : "pdc");
});

/* ---------- Muscles (pour choisir échauffements et étirements) ---------- */
const MUSCLE_RE = {
  cuisses: /cuisse|quadri/i, fessiers: /fessier/i, ischios: /ischio|arrière des cuisses/i, mollets: /mollet/i, hanches: /hanche|adducteur/i,
  pectoraux: /pector|haut du corps/i, épaules: /épaule/i, bras: /biceps|triceps|\bbras\b/i, dos: /\bdos\b/i, abdos: /abdo|oblique|gainage/i, cardio: /cardio|souffle/i,
};
const FOCUS_MUSCLES = { full: ["cuisses", "épaules", "dos", "abdos"], haut: ["épaules", "bras", "pectoraux"], jambes: ["cuisses", "fessiers", "ischios", "mollets"], abdos: ["abdos", "dos", "hanches"], dos: ["dos", "épaules", "ischios"], cardio: ["cardio", "cuisses", "mollets"] };
function musclesOf(e) {
  if (/tout le corps/i.test(e.muscles)) return ["cuisses", "épaules", "dos", "abdos", "cardio"];
  return Object.keys(MUSCLE_RE).filter((m) => MUSCLE_RE[m].test(e.muscles));
}
/* Ce que chaque échauffement réveille, ce que chaque étirement détend */
const WARM_FOR = {
  armcircles: ["épaules", "pectoraux", "bras", "dos"], boxing: ["bras", "épaules", "pectoraux", "cardio"], inchworm: ["épaules", "abdos", "ischios", "pectoraux"],
  bandpull: ["dos", "épaules", "pectoraux"], kneepushup: ["pectoraux", "bras", "épaules"],
  legswing: ["hanches", "ischios", "cuisses"], squat: ["cuisses", "fessiers", "hanches"], bridge: ["fessiers", "ischios", "dos"], calves: ["mollets"], buttkicks: ["ischios", "cardio", "mollets"], highknees: ["cuisses", "hanches", "cardio"],
  birddog: ["dos", "abdos", "fessiers"], goodmorning: ["dos", "ischios"], dog: ["dos", "épaules", "ischios", "mollets"], plank: ["abdos", "épaules"], crunch: ["abdos"], swan: ["dos"], singleleg: ["abdos", "hanches"],
  donkey: ["fessiers", "hanches"],
  hipcircles: ["hanches", "abdos", "dos"], torsotwist: ["abdos", "dos", "épaules"], catcow: ["dos", "abdos"], lungetwist: ["cuisses", "hanches", "fessiers", "abdos"],
  kneehug: ["fessiers", "hanches", "ischios"], sidebend: ["abdos", "dos"], armswing: ["pectoraux", "épaules", "dos"],
  jacks: ["cardio", "épaules", "mollets"], jumprope: ["cardio", "mollets"], steptap: ["cardio", "mollets", "cuisses"], ropejump: ["cardio", "mollets"],
};
const STRETCH_FOR = {
  quad: ["cuisses"], hamstring: ["ischios", "dos", "cardio"], child: ["dos", "fessiers", "épaules"], cobra: ["abdos", "pectoraux"], hipflexor: ["hanches", "cuisses", "fessiers", "cardio"],
  shoulderstretch: ["épaules", "pectoraux", "dos"], triceps: ["bras", "épaules"], butterfly: ["hanches", "fessiers"], calfstretch: ["mollets", "cardio"], dog: ["ischios", "mollets", "dos", "épaules"], rollback: ["dos"], rollquad: ["cuisses"],
  figure4: ["fessiers", "hanches"], kneehugs: ["dos", "fessiers"], spinaltwist: ["dos", "abdos", "fessiers"], chest: ["pectoraux", "épaules", "bras"],
  sidestretch: ["abdos", "dos", "épaules"], hamlying: ["ischios", "mollets"], addstretch: ["hanches", "cuisses"], upperback: ["dos", "épaules"], catcow: ["dos", "abdos"],
};

/* ---------- Vidéos : une recherche précise par exercice ---------- */
const VIDEO_Q = {
  squat: "comment faire un squat au poids du corps technique", lunge: "fentes avant musculation technique exécution", bridge: "glute bridge pont fessier au sol technique", jumpsquat: "jump squat squat sauté exécution", goodmorning: "good morning exercice sans charge poids du corps technique",
  pushup: "comment faire une pompe parfaite technique", kneepushup: "pompes sur les genoux débutant technique", shouldertap: "shoulder taps plank exercise how to", armcircles: "arm circles échauffement épaules", superman: "superman exercice lombaires au sol technique",
  crunch: "crunch abdominaux au sol bonne exécution", legraise: "relevé de jambes allongé au sol abdos technique", plank: "gainage planche bonne position technique", climber: "mountain climbers exercice technique", birddog: "bird dog exercice gainage technique",
  jacks: "jumping jacks comment faire", highknees: "high knees montées de genoux cardio exercice", buttkicks: "butt kicks talons fesses exercice cardio", burpee: "comment faire un burpee technique débutant", sumo: "sumo squat poids du corps technique",
  calves: "mollets debout extension pointes de pieds sans matériel", sidelunge: "fentes latérales side lunge technique", donkey: "donkey kicks fessiers exercice technique", pike: "pike push up pompes piquées technique", updown: "plank up down commando planche dynamique exercice",
  boxing: "shadow boxing débutant jab direct technique", bicycle: "bicycle crunch crunch vélo abdos technique", sideplank: "gainage latéral side plank technique", flutter: "flutter kicks battements de jambes abdos technique", situp: "sit up relevé de buste abdos technique",
  swimmers: "pilates swimming exercice au sol dos", dog: "chien tête en bas yoga posture débutant", skaters: "skater jumps exercice cardio patineur fitness", jumprope: "corde à sauter imaginaire sans corde exercice cardio", kicksquat: "squat front kick exercice cardio fitness",
  dbcurl: "curl biceps haltères debout technique", dbpress: "développé épaules haltères debout technique", dbrow: "rowing haltères buste penché technique", dbsquat: "squat avec haltères technique", dbrdl: "romanian deadlift haltères jambes tendues technique", dblateral: "élévations latérales haltères technique",
  kbswing: "kettlebell swing technique débutant", kbgoblet: "goblet squat kettlebell technique", bandpull: "band pull apart élastique écartés arrière épaules", bandrow: "rowing élastique assis dos tirage technique", pullup: "comment faire une traction technique débutant", hangknee: "hanging knee raise relevé de genoux suspendu barre",
  handlepush: "pompes avec poignées push up bars technique", lsit: "L-sit tutoriel débutant callisthénie", abwheel: "ab wheel roue abdominale technique débutant", dips: "dips sur chaise banc triceps technique", bulgarian: "fente bulgare bulgarian split squat technique",
  hundred: "pilates the hundred exercice explication", rollup: "pilates roll up exercice explication", singleleg: "pilates single leg stretch exercice", sideleg: "pilates side leg lift jambe côté allongé exercice", swan: "pilates swan dive le cygne exercice dos au sol", hollow: "hollow body hold tutoriel gainage",
  pistol: "pistol squat progression débutant", inchworm: "inchworm exercise échauffement marche des mains", legswing: "leg swings balancier jambe échauffement", quad: "étirement quadriceps debout", hamstring: "étirement ischio jambiers debout", child: "posture de l'enfant yoga balasana", cobra: "posture du cobra yoga bhujangasana débutant",
  hipflexor: "étirement psoas fléchisseur de hanche au sol", shoulderstretch: "étirement épaule bras croisé devant la poitrine", triceps: "étirement triceps bras derrière la tête", butterfly: "étirement adducteurs papillon assis", calfstretch: "étirement mollets debout",
  dblunge: "fentes avec haltères technique", dbthruster: "dumbbell thruster haltères technique", dbkickback: "kickback triceps haltères technique", dbbench: "développé couché haltères technique", kbdeadlift: "soulevé de terre kettlebell technique", bandcurl: "curl biceps avec élastique", bandsquat: "squat avec élastique long technique",
  bandwalk: "pas latéraux mini bande fessiers lateral band walk", bandbridge: "pont fessier avec mini bande élastique", clamshell: "clamshell exercice fessiers élastique", trxrow: "TRX row tirage sangles technique", trxsquat: "TRX squat technique", stepup: "step up exercice montée sur step", steptap: "toe taps step exercice cardio",
  medslam: "medicine ball slam technique", wallball: "wall ball crossfit technique", russian: "russian twist medecine ball technique", swisscrunch: "crunch sur swiss ball technique", swisscurl: "leg curl swiss ball ischios technique", ropejump: "corde à sauter technique débutant",
  bbsquat: "squat barre technique débutant", bbdeadlift: "soulevé de terre barre technique débutant", bbrow: "rowing barre buste penché technique", bbpress: "développé militaire barre debout technique", hipthrust: "hip thrust poids du corps banc technique", deadhang: "dead hang suspension passive barre de traction",
  rollback: "foam roller dos auto massage",
  hipcircles: "cercles de hanches échauffement", torsotwist: "rotation du buste échauffement debout", catcow: "chat vache yoga dos posture", lungetwist: "fente avec rotation du buste échauffement",
  kneehug: "genou poitrine debout échauffement knee hug", sidebend: "inclinaison latérale debout échauffement", armswing: "ouverture des bras échauffement pectoraux épaules",
  figure4: "étirement fessier allongé figure 4", kneehugs: "genoux poitrine allongé étirement lombaires", spinaltwist: "torsion allongée étirement dos supine twist", chest: "étirement pectoraux mains dans le dos",
  sidestretch: "étirement latéral debout bras au dessus de la tête", hamlying: "étirement ischio allongé jambe tendue", addstretch: "étirement adducteurs fente latérale", upperback: "étirement haut du dos mains devant dos rond", rollquad: "foam roller quadriceps auto massage",
};

const FOCUSES = [
  { id: "full", name: "Corps entier", short: "Full body", color: "#c6ff3d" },
  { id: "haut", name: "Haut du corps", short: "Pecs, bras, épaules", color: "#ff8a3d" },
  { id: "jambes", name: "Jambes & fessiers", short: "Cuisses, fessiers", color: "#3dd6ff" },
  { id: "abdos", name: "Abdos & gainage", short: "Sangle abdominale", color: "#ffd23d" },
  { id: "dos", name: "Dos", short: "Dos & posture", color: "#b08cff" },
  { id: "cardio", name: "Cardio", short: "Brûle des calories", color: "#ff4d6d" },
];

const DURATIONS = [10, 15, 20, 30, 45];
