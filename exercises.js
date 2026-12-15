/* Élan — les exercices : zones, consignes, niveau, matériel.
   Les images du coach sont dans coach/ ; les poses d'origine sont dans coach3d/exercises-poses.js. */

const EXERCISES = [
  /* ---------- JAMBES ---------- */
  {
    id: "squat", name: "Squats", parts: ["jambes", "full"], tempo: 2.2, level: 1,
    muscles: "Cuisses, fessiers",
    tips: ["Pieds largeur d'épaules", "Pousse les fesses en arrière comme pour t'asseoir", "Garde le dos droit et le regard devant"],
  },
  {
    id: "lunge", name: "Fentes avant", parts: ["jambes", "full"], tempo: 2.6, level: 1,
    muscles: "Cuisses, fessiers, équilibre",
    tips: ["Grand pas en avant", "Le genou arrière descend près du sol", "Le genou avant reste au-dessus de la cheville"],
  },
  {
    id: "bridge", name: "Pont fessier", parts: ["jambes", "dos", "full"], tempo: 2.4, level: 1,
    muscles: "Fessiers, bas du dos",
    tips: ["Allongé sur le dos, pieds à plat", "Monte le bassin en serrant les fessiers", "Redescends doucement sans poser complètement"],
  },
  {
    id: "jumpsquat", name: "Squats sautés", parts: ["jambes", "cardio", "full"], tempo: 1.5, level: 3,
    muscles: "Cuisses, fessiers, cardio",
    tips: ["Descends en squat", "Saute en poussant fort sur les jambes", "Atterris en douceur, genoux souples"],
  },
  {
    id: "goodmorning", name: "Good morning", parts: ["jambes", "dos"], tempo: 2.8, level: 1,
    muscles: "Ischios, bas du dos",
    tips: ["Mains derrière la tête", "Penche le buste en avant, dos bien droit", "Genoux légèrement fléchis"],
  },

  /* ---------- HAUT DU CORPS ---------- */
  {
    id: "pushup", name: "Pompes", parts: ["haut", "full"], tempo: 2.2, level: 2,
    muscles: "Pectoraux, triceps, épaules",
    tips: ["Mains un peu plus larges que les épaules", "Corps bien gainé, en ligne droite", "Descends la poitrine près du sol"],
  },
  {
    id: "kneepushup", name: "Pompes sur les genoux", parts: ["haut", "full"], tempo: 2.2, level: 1,
    muscles: "Pectoraux, triceps",
    tips: ["Genoux au sol, pieds croisés en l'air", "Le dos reste droit des genoux à la tête", "Descends lentement, remonte en poussant"],
  },
  {
    id: "shouldertap", name: "Planche touche épaule", parts: ["haut", "abdos", "full"], tempo: 1.8, level: 2,
    muscles: "Épaules, abdos, stabilité",
    tips: ["Position de pompe, bras tendus", "Touche l'épaule opposée avec une main", "Le bassin ne bouge pas"],
  },
  {
    id: "armcircles",name: "Cercles de bras", parts: ["haut", "warmup"], tempo: 1.2, level: 1,
    muscles: "Épaules",
    tips: ["Bras tendus sur les côtés", "Fais des petits cercles", "Change de sens à mi-temps"],
  },
  {
    id: "superman", name: "Superman", parts: ["dos", "haut"], tempo: 2.6, level: 1,
    muscles: "Dos, fessiers",
    tips: ["Allongé sur le ventre, bras devant", "Lève bras et jambes en même temps", "Tiens 1 seconde en haut"],
  },

  /* ---------- ABDOS ---------- */
  {
    id: "crunch", name: "Crunchs", parts: ["abdos", "full"], tempo: 2.0, level: 1,
    muscles: "Abdominaux",
    tips: ["Mains derrière la tête sans tirer sur la nuque", "Décolle les épaules en contractant le ventre", "Souffle en montant"],
  },
  {
    id: "legraise", name: "Relevés de jambes", parts: ["abdos"], tempo: 2.8, level: 2,
    muscles: "Bas des abdos",
    tips: ["Allongé, mains sous les fesses", "Monte les jambes tendues", "Redescends lentement sans toucher le sol"],
  },
  {
    id: "plank", name: "Gainage planche", parts: ["abdos", "dos", "full"], tempo: 3.5, level: 1,
    muscles: "Abdos, dos, épaules",
    tips: ["Sur les avant-bras, coudes sous les épaules", "Corps bien droit, ne creuse pas le dos", "Respire calmement"],
  },
  {
    id: "climber", name: "Mountain climbers", parts: ["abdos", "cardio", "full"], tempo: 0.9, level: 2,
    muscles: "Abdos, cardio",
    tips: ["Position de pompe, bras tendus", "Ramène les genoux vers la poitrine, un par un", "Va vite mais garde le dos plat"],
  },
  {
    id: "birddog", name: "Bird dog", parts: ["abdos", "dos"], tempo: 3.2, level: 1,
    muscles: "Gainage, bas du dos",
    tips: ["À quatre pattes", "Tends un bras devant et la jambe opposée derrière", "Alterne les côtés, sans te pencher"],
  },

  /* ---------- CARDIO ---------- */
  {
    id: "jacks",name: "Jumping jacks", parts: ["cardio", "warmup", "full"], tempo: 1.0, level: 1,
    muscles: "Tout le corps, cardio",
    tips: ["Saute en écartant bras et jambes", "Reviens pieds joints, bras le long du corps", "Reste léger sur la pointe des pieds"],
  },
  {
    id: "highknees", name: "Montées de genoux", parts: ["cardio", "warmup"], tempo: 0.7, level: 1,
    muscles: "Cardio, cuisses",
    tips: ["Cours sur place", "Monte les genoux à hauteur des hanches", "Bouge les bras en rythme"],
  },
  {
    id: "buttkicks", name: "Talons-fesses", parts: ["cardio", "warmup"], tempo: 0.7, level: 1,
    muscles: "Cardio, ischios",
    tips: ["Cours sur place", "Ramène les talons vers les fesses", "Reste gainé"],
  },
  {
    id: "burpee", name: "Burpees", parts: ["cardio", "full"], tempo: 3.4, level: 3,
    muscles: "Tout le corps",
    tips: ["Mains au sol, saute les pieds en arrière", "Ramène les pieds et saute bras en l'air", "Garde un rythme régulier"],
  },
];

/* ---------- Exercices supplémentaires ---------- */

EXERCISES.push(
  {
    id: "sumo",name: "Squat sumo", parts: ["jambes", "full"], tempo: 2.4, level: 1,
    muscles: "Adducteurs, fessiers, cuisses",
    tips: ["Pieds très écartés, pointes vers l'extérieur", "Descends en gardant le buste droit", "Les genoux suivent la direction des pieds"],
  },
  {
    id: "calves", name: "Montées sur pointes", parts: ["jambes", "warmup"], tempo: 1.6, level: 1,
    muscles: "Mollets",
    tips: ["Pieds parallèles, largeur de hanches", "Monte sur la pointe des pieds le plus haut possible", "Redescends doucement"],
  },
  {
    id: "sidelunge",name: "Fentes latérales", parts: ["jambes"], tempo: 3.2, level: 1,
    muscles: "Cuisses, adducteurs, fessiers",
    tips: ["Grand pas sur le côté", "Plie la jambe d'appui, l'autre reste tendue", "Alterne gauche et droite"],
  },
  {
    id: "donkey", name: "Donkey kicks", parts: ["jambes"], tempo: 1.8, level: 1,
    muscles: "Fessiers",
    tips: ["À quatre pattes, dos plat", "Pousse un talon vers le plafond, genou plié", "Change de jambe à la moitié du temps"],
  },
  {
    id: "pike", name: "Pompes piquées", parts: ["haut"], tempo: 2.4, level: 2,
    muscles: "Épaules, triceps",
    tips: ["Fesses en l'air, le corps forme un V à l'envers", "Plie les coudes pour amener la tête vers le sol", "Pousse fort pour remonter"],
  },
  {
    id: "updown", name: "Planche dynamique", parts: ["haut", "abdos", "full"], tempo: 2.6, level: 2,
    muscles: "Épaules, triceps, abdos",
    tips: ["Pars en planche sur les avant-bras", "Monte sur une main puis l'autre, bras tendus", "Redescends sur les coudes sans balancer le bassin"],
  },
  {
    id: "boxing", name: "Boxe dans le vide", parts: ["haut", "cardio", "warmup"], tempo: 1.0, level: 1,
    muscles: "Bras, épaules, cardio",
    tips: ["Garde haute, poings près du visage", "Enchaîne des coups droits rapides", "Reste léger sur tes appuis"],
  },
  {
    id: "bicycle", name: "Crunch vélo", parts: ["abdos"], tempo: 1.6, level: 1,
    muscles: "Abdos, obliques",
    tips: ["Épaules décollées, mains derrière la tête", "Coude vers le genou opposé", "Pédale lentement, sans tirer sur la nuque"],
  },
  {
    id: "sideplank",name: "Gainage latéral", parts: ["abdos"], tempo: 3.0, level: 1,
    muscles: "Obliques, épaules",
    tips: ["Sur le côté, en appui sur l'avant-bras", "Monte les hanches, corps bien aligné", "Change de côté à la moitié du temps"],
  },
  {
    id: "flutter", name: "Battements de jambes", parts: ["abdos"], tempo: 0.8, level: 1,
    muscles: "Bas des abdos",
    tips: ["Allongé, mains sous les fesses", "Jambes tendues, légèrement décollées du sol", "Petits battements rapides, le bas du dos reste collé"],
  },
  {
    id: "situp", name: "Relevés de buste", parts: ["abdos", "full"], tempo: 2.6, level: 2,
    muscles: "Abdominaux",
    tips: ["Allongé, genoux pliés, pieds au sol", "Remonte jusqu'à être assis, bras devant", "Redescends lentement, vertèbre par vertèbre"],
  },
  {
    id: "swimmers", name: "Nageur", parts: ["dos"], tempo: 1.0, level: 1,
    muscles: "Dos, fessiers, épaules",
    tips: ["Allongé sur le ventre, bras devant", "Bras et jambes décollés du sol", "Alterne bras et jambes opposés comme si tu nageais"],
  },
  {
    id: "dog", name: "Chien tête en bas", parts: ["dos", "warmup"], tempo: 2.4, level: 1,
    muscles: "Étirement dos, ischios, mollets",
    tips: ["Mains et pieds au sol, fesses vers le plafond", "Pousse le sol avec les mains, dos long", "Plie un genou puis l'autre pour étirer les mollets"],
  },
  {
    id: "skaters",name: "Pas du patineur", parts: ["cardio", "jambes"], tempo: 1.4, level: 2,
    muscles: "Cuisses, fessiers, cardio",
    tips: ["Saute d'un pied sur l'autre, de côté", "La jambe libre passe derrière", "Balance les bras pour l'équilibre"],
  },
  {
    id: "jumprope", name: "Corde à sauter", parts: ["cardio", "warmup"], tempo: 0.5, level: 1,
    muscles: "Mollets, cardio",
    tips: ["Fais comme si tu tenais une corde", "Petits sauts rapides sur la pointe des pieds", "Les poignets tournent, les coudes restent près du corps"],
  },
  {
    id: "kicksquat", name: "Squat + coup de pied", parts: ["jambes", "cardio"], tempo: 2.6, level: 2,
    muscles: "Cuisses, fessiers, cardio",
    tips: ["Fais un squat", "En remontant, donne un coup de pied devant toi", "Garde la garde haute et alterne les jambes"],
  },
);

/* ---------- Avec matériel, Pilates, callisthénie, échauffements, étirements ----------
   Un 3e nombre dans un point = décalage en profondeur :
   - vue de profil : vers le milieu du corps (mains qui se rejoignent)
   - vue de face : vers l'avant */


EXERCISES.push(
  /* ----- Haltères ----- */
  {
    id: "dbcurl", name: "Curl biceps", parts: ["haut"], tempo: 2.6, level: 1, equip: ["halteres"],    muscles: "Biceps",
    tips: ["Un haltère dans chaque main, coudes collés au corps", "Monte les haltères vers les épaules", "Redescends lentement, sans balancer le dos"],
  },
  {
    id: "dbpress",name: "Développé épaules", parts: ["haut"], tempo: 2.6, level: 1, equip: ["halteres"],    muscles: "Épaules, triceps",
    tips: ["Haltères à hauteur des épaules, coudes écartés", "Pousse vers le plafond, bras presque tendus", "Gaine le ventre, ne creuse pas le dos"],
  },
  {
    id: "dbrow", name: "Rowing haltères", parts: ["dos", "haut"], tempo: 2.4, level: 1, equip: ["halteres"],    muscles: "Dos, biceps",
    tips: ["Penche le buste en avant, dos bien droit", "Tire les haltères vers les hanches", "Serre les omoplates en haut du mouvement"],
  },
  {
    id: "dbsquat", name: "Squat haltères", parts: ["jambes", "full"], tempo: 2.4, level: 1, equip: ["halteres"],    muscles: "Cuisses, fessiers",
    tips: ["Un haltère dans chaque main, bras le long du corps", "Descends les fesses en arrière, dos droit", "Pousse dans les talons pour remonter"],
  },
  {
    id: "dbrdl", name: "Soulevé de terre jambes tendues", parts: ["jambes", "dos"], tempo: 3, level: 2, equip: ["halteres"],    muscles: "Ischios, fessiers, bas du dos",
    tips: ["Genoux légèrement fléchis", "Descends les haltères le long des jambes en poussant les fesses en arrière", "Dos toujours plat, remonte en serrant les fessiers"],
  },
  {
    id: "dblateral",name: "Élévations latérales", parts: ["haut"], tempo: 2.4, level: 1, equip: ["halteres"],    muscles: "Épaules",
    tips: ["Bras le long du corps, coudes un peu fléchis", "Monte les bras sur les côtés jusqu'à l'horizontale", "Redescends lentement, sans élan"],
  },

  /* ----- Kettlebell ----- */
  {
    id: "kbswing", name: "Kettlebell swing", parts: ["jambes", "cardio", "full"], tempo: 1.6, level: 2, equip: ["kettlebell"],    muscles: "Fessiers, ischios, cardio",
    tips: ["Pieds un peu plus larges que les hanches", "Lance la kettlebell avec un coup de hanches, pas avec les bras", "Elle monte à hauteur d'épaules, dos toujours droit"],
  },
  {
    id: "kbgoblet", name: "Goblet squat", parts: ["jambes", "full"], tempo: 2.6, level: 1, equip: ["kettlebell"],    muscles: "Cuisses, fessiers, gainage",
    tips: ["Tiens la kettlebell contre la poitrine", "Descends entre tes genoux, buste droit", "Remonte en poussant dans les talons"],
  },

  /* ----- Élastique ----- */
  {
    id: "bandpull",name: "Écartés à l'élastique", parts: ["dos", "haut"], tempo: 2.2, level: 1, equip: ["elastique"],    muscles: "Haut du dos, épaules",
    tips: ["Bras tendus devant toi, élastique dans les mains", "Écarte les bras sur les côtés en serrant les omoplates", "Reviens doucement en gardant la tension"],
  },
  {
    id: "bandrow", name: "Tirage à l'élastique", parts: ["dos", "haut"], tempo: 2.4, level: 1, equip: ["elastique"],    muscles: "Dos, biceps",
    tips: ["Assis, jambes tendues, élastique autour des pieds", "Tire les mains vers le ventre, coudes près du corps", "Buste droit, reviens lentement"],
  },

  /* ----- Barre de traction ----- */
  {
    id: "pullup", name: "Tractions", parts: ["haut", "dos"], tempo: 3, level: 3, equip: ["barre"],    muscles: "Dos, biceps",
    tips: ["Mains un peu plus larges que les épaules", "Tire jusqu'à amener le menton vers la barre", "Redescends bras tendus, sans te balancer"],
  },
  {
    id: "hangknee", name: "Relevés de genoux suspendu", parts: ["abdos"], tempo: 2.4, level: 2, equip: ["barre"],    muscles: "Abdos, avant-bras",
    tips: ["Suspendu à la barre, bras tendus", "Monte les genoux vers la poitrine", "Redescends sans te balancer"],
  },

  /* ----- Poignées de pompes ----- */
  {
    id: "handlepush", name: "Pompes sur poignées", parts: ["haut", "full"], tempo: 2.4, level: 2, equip: ["poignees"],    muscles: "Pectoraux, triceps, épaules",
    tips: ["Mains sur les poignées, poignets bien droits", "Descends plus bas qu'avec des pompes classiques", "Corps gainé de la tête aux pieds"],
  },
  {
    id: "lsit", name: "L-sit", parts: ["abdos", "haut"], tempo: 3, level: 3,equip: ["poignees"],    muscles: "Abdos, triceps, épaules",
    tips: ["Mains sur les poignées, bras tendus", "Décolle les fesses et tends les jambes devant toi", "Tiens la position, épaules basses"],
  },

  /* ----- Roue abdominale ----- */
  {
    id: "abwheel", name: "Roue abdominale", parts: ["abdos"], tempo: 3.2, level: 2, equip: ["roue"],    muscles: "Abdos, épaules",
    tips: ["À genoux, mains sur la roue", "Roule vers l'avant en gardant le dos plat", "Reviens avant de creuser le dos"],
  },

  /* ----- Chaise ou banc ----- */
  {
    id: "dips", name: "Dips sur chaise", parts: ["haut"], tempo: 2.4, level: 2, equip: ["banc"],    muscles: "Triceps, épaules",
    tips: ["Mains sur le bord de la chaise, derrière toi", "Plie les coudes vers l'arrière pour descendre", "Pousse pour remonter, épaules basses"],
  },
  {
    id: "bulgarian", name: "Fente bulgare", parts: ["jambes"], tempo: 2.8, level: 2, equip: ["banc"],    muscles: "Cuisses, fessiers, équilibre",
    tips: ["Pied arrière posé sur la chaise", "Descends droit, le genou avant au-dessus du pied", "Change de jambe à la moitié du temps"],
  },

  /* ----- Pilates ----- */
  {
    id: "hundred", name: "Le hundred", parts: ["abdos"], tempo: 0.8, level: 2,    muscles: "Abdos profonds, souffle",
    tips: ["Épaules et jambes décollées du sol", "Bats des bras de haut en bas, en petits gestes", "Inspire sur 5 battements, expire sur 5"],
  },
  {
    id: "rollup", name: "Enroulement", parts: ["abdos", "dos"], tempo: 5, level: 2,
    muscles: "Abdos, souplesse du dos",
    tips: ["Allongé, bras au-dessus de la tête", "Enroule le dos vertèbre par vertèbre jusqu'à tes pieds", "Déroule lentement pour revenir"],
  },
  {
    id: "singleleg", name: "Étirement d'une jambe", parts: ["abdos"], tempo: 1.8, level: 1,
    muscles: "Abdos, coordination",
    tips: ["Tête et épaules décollées", "Ramène un genou vers toi, l'autre jambe tendue", "Alterne les jambes, ventre rentré"],
  },
  {
    id: "sideleg",name: "Battements de jambe sur le côté", parts: ["jambes"], tempo: 2, level: 1,
    muscles: "Fessiers, hanches",
    tips: ["Allongé sur le côté, en appui sur l'avant-bras", "Monte la jambe du dessus, bien tendue", "Redescends sans la poser. Change de côté à la moitié du temps"],
  },
  {
    id: "swan", name: "Le cygne", parts: ["dos"], tempo: 3, level: 1,
    muscles: "Dos, posture",
    tips: ["Allongé sur le ventre, mains sous les épaules", "Décolle la poitrine en poussant doucement", "Redescends en allongeant le cou"],
  },

  /* ----- Callisthénie ----- */
  {
    id: "hollow", name: "Position creuse", parts: ["abdos"], tempo: 3, level: 2,    muscles: "Abdos, gainage",
    tips: ["Bas du dos collé au sol", "Bras et jambes tendus, décollés du sol", "Tiens la position en respirant"],
  },
  {
    id: "pistol", name: "Squat sur une jambe", parts: ["jambes"], tempo: 3.4, level: 3,
    muscles: "Cuisses, fessiers, équilibre",
    tips: ["Debout sur une jambe, l'autre tendue devant", "Descends lentement, bras devant pour l'équilibre", "Change de jambe à la moitié du temps"],
  },

  /* ----- Échauffement ----- */
  {
    id: "inchworm", name: "Marche des mains", parts: ["warmup"], tempo: 4.5, level: 1,
    muscles: "Tout le corps, ischios",
    tips: ["Penche-toi, mains au sol", "Avance les mains jusqu'à la position de pompe", "Ramène les mains vers les pieds et redresse-toi"],
  },
  {
    id: "legswing", name: "Balancier de jambe", parts: ["warmup"], tempo: 1.4, level: 1,
    muscles: "Hanches, ischios",
    tips: ["Mains sur les hanches, debout sur une jambe", "Balance l'autre jambe d'avant en arrière", "Change de jambe à la moitié du temps"],
  },

  /* ----- Étirements (retour au calme) ----- */
  {
    id: "quad", name: "Étirement des quadriceps", parts: ["stretch", "jambes"], tempo: 4, level: 1,    muscles: "Avant des cuisses",
    tips: ["Debout, attrape ta cheville derrière toi", "Genoux serrés, pousse doucement la hanche vers l'avant", "Respire calmement. Change de jambe à la moitié du temps"],
  },
  {
    id: "hamstring", name: "Étirement des ischios", parts: ["stretch", "jambes", "dos"], tempo: 4, level: 1,    muscles: "Arrière des cuisses, dos",
    tips: ["Assis, jambes tendues devant toi", "Penche-toi en avant, dos long, mains vers les pieds", "Ne force pas, relâche à chaque expiration"],
  },
  {
    id: "child", name: "Posture de l'enfant", parts: ["stretch", "dos"], tempo: 4, level: 1,    muscles: "Dos, hanches",
    tips: ["Assis sur les talons, penche-toi en avant", "Bras allongés devant toi, front vers le sol", "Respire profondément dans le dos"],
  },
  {
    id: "cobra", name: "Cobra", parts: ["stretch", "abdos", "dos"], tempo: 4, level: 1,    muscles: "Abdos, dos",
    tips: ["Allongé sur le ventre, mains sous les épaules", "Pousse doucement pour lever la poitrine, bassin au sol", "Épaules basses, respire"],
  },
  {
    id: "hipflexor", name: "Étirement des hanches", parts: ["stretch", "jambes"], tempo: 4, level: 1,    muscles: "Hanches, cuisses",
    tips: ["Un genou au sol, l'autre pied devant", "Avance doucement le bassin", "Garde le buste droit. Change de côté à la moitié du temps"],
  },
  {
    id: "shoulderstretch",name: "Étirement des épaules", parts: ["stretch", "haut"], tempo: 4, level: 1,    muscles: "Épaules",
    tips: ["Ramène un bras tendu devant ta poitrine", "Tiens-le avec l'autre bras, au niveau du coude", "Épaules basses. Change de côté à la moitié du temps"],
  },
  {
    id: "triceps",name: "Étirement des triceps", parts: ["stretch", "haut"], tempo: 4, level: 1,    muscles: "Bras, épaules",
    tips: ["Plie un bras derrière la tête", "Avec l'autre main, pousse doucement le coude", "Change de côté à la moitié du temps"],
  },
  {
    id: "butterfly",name: "Papillon", parts: ["stretch", "jambes"], tempo: 4, level: 1,    muscles: "Adducteurs, hanches",
    tips: ["Assis, plantes des pieds l'une contre l'autre", "Laisse descendre les genoux vers le sol", "Dos droit, respire lentement"],
  },
  {
    id: "calfstretch", name: "Étirement des mollets", parts: ["stretch", "jambes"], tempo: 4, level: 1,    muscles: "Mollets",
    tips: ["Grand pas en avant, jambe arrière tendue", "Talon arrière bien au sol", "Penche-toi doucement en avant. Change de jambe à la moitié du temps"],
  },
);

/* ---------- Encore plus de matériel ----------
   load = charge conseillée : light (légère), medium, heavy (lourde) parmi les poids que tu as.
   grounded = toujours posé au sol. box = [x début, x fin, hauteur du dessus] d'un banc / step. */

EXERCISES.push(
  /* ----- Haltères (suite) ----- */
  {
    id: "dblunge", name: "Fentes haltères", parts: ["jambes", "full"], tempo: 2.8, level: 1, equip: ["halteres"],load: "medium",
    muscles: "Cuisses, fessiers, équilibre",
    tips: ["Un haltère dans chaque main, bras le long du corps", "Grand pas en avant, le genou arrière descend vers le sol", "Pousse sur le pied avant pour revenir, alterne les jambes"],
  },
  {
    id: "dbthruster", name: "Thruster haltères", parts: ["full", "jambes", "haut", "cardio"], tempo: 2.4, level: 2, equip: ["halteres"],load: "medium",
    muscles: "Tout le corps, cardio",
    tips: ["Haltères sur les épaules, descends en squat", "Remonte d'un coup et pousse les haltères au-dessus de la tête", "Enchaîne sans pause, gaine le ventre"],
  },
  {
    id: "dbkickback", name: "Extension triceps", parts: ["haut"], tempo: 2.2, level: 1, equip: ["halteres"],load: "light",
    muscles: "Triceps",
    tips: ["Buste penché, coudes collés au corps", "Tends les bras vers l'arrière", "Seul l'avant-bras bouge, redescends lentement"],
  },
  {
    id: "dbbench", name: "Développé couché haltères", parts: ["haut"], tempo: 2.6, level: 1, equip: ["halteres", "bancmuscu"],load: "heavy",
    muscles: "Pectoraux, triceps, épaules",
    tips: ["Allongé sur le banc, pieds bien au sol", "Descends les haltères sur les côtés de la poitrine", "Pousse vers le plafond sans cogner les haltères"],
  },

  /* ----- Kettlebell (suite) ----- */
  {
    id: "kbdeadlift", name: "Soulevé de terre kettlebell", parts: ["jambes", "dos", "full"], tempo: 2.8, level: 1, equip: ["kettlebell"],load: "heavy",
    muscles: "Fessiers, ischios, dos",
    tips: ["Kettlebell entre tes pieds", "Pousse les fesses en arrière, dos plat, attrape la poignée", "Remonte en poussant dans le sol et en serrant les fessiers"],
  },

  /* ----- Élastique (suite) ----- */
  {
    id: "bandcurl", name: "Curl à l'élastique", parts: ["haut"], tempo: 2.4, level: 1, equip: ["elastique"],    muscles: "Biceps",
    tips: ["Debout sur l'élastique, coudes collés au corps", "Monte les mains vers les épaules", "Redescends lentement en retenant l'élastique"],
  },
  {
    id: "bandsquat", name: "Squat à l'élastique", parts: ["jambes", "full"], tempo: 2.4, level: 1, equip: ["elastique"],    muscles: "Cuisses, fessiers",
    tips: ["Debout sur l'élastique, mains aux épaules", "Descends en squat, dos droit", "Remonte en poussant contre l'élastique"],
  },

  /* ----- Mini-bande ----- */
  {
    id: "bandwalk",name: "Pas latéraux mini-bande", parts: ["jambes"], tempo: 1.6, level: 1, equip: ["minibande"],    muscles: "Fessiers, hanches",
    tips: ["Mini-bande au-dessus des genoux, genoux un peu fléchis", "Fais des pas sur le côté en gardant la tension", "Change de sens à la moitié du temps"],
  },
  {
    id: "bandbridge", name: "Pont fessier mini-bande", parts: ["jambes", "dos"], tempo: 2.4, level: 1, equip: ["minibande"],    muscles: "Fessiers, bas du dos",
    tips: ["Mini-bande au-dessus des genoux, pieds à plat", "Monte le bassin en écartant un peu les genoux", "Redescends doucement"],
  },
  {
    id: "clamshell",name: "Ouverture de hanche", parts: ["jambes"], tempo: 2, level: 1, equip: ["minibande"],    muscles: "Fessiers (côté), hanches",
    tips: ["Allongé sur le côté, genoux pliés, mini-bande aux genoux", "Ouvre le genou du dessus, pieds collés", "Referme lentement. Change de côté à la moitié du temps"],
  },

  /* ----- Sangles TRX ----- */
  {
    id: "trxrow", name: "Rowing TRX", parts: ["dos", "haut"], tempo: 2.6, level: 1, equip: ["trx"],    muscles: "Dos, biceps, gainage",
    tips: ["Penché en arrière, corps droit, bras tendus", "Tire ta poitrine vers les poignées", "Redescends lentement, sans casser le bassin"],
  },
  {
    id: "trxsquat", name: "Squat TRX", parts: ["jambes", "full"], tempo: 2.4, level: 1, equip: ["trx"],    muscles: "Cuisses, fessiers",
    tips: ["Tiens les poignées, bras tendus devant", "Descends très bas en t'aidant des sangles", "Remonte en poussant dans les talons"],
  },

  /* ----- Step ----- */
  {
    id: "stepup", name: "Montées sur step", parts: ["jambes", "cardio", "full"], tempo: 2.8, level: 1, equip: ["step"],    muscles: "Cuisses, fessiers, cardio",
    tips: ["Pose tout le pied sur le step", "Monte en poussant sur la jambe avant", "Redescends en contrôlant, alterne les jambes"],
  },
  {
    id: "steptap", name: "Touches de step", parts: ["cardio", "warmup"], tempo: 0.9, level: 1, equip: ["step"],    muscles: "Cardio, mollets",
    tips: ["Debout face au step", "Pose un pied puis l'autre sur le step, rapidement", "Reste sur l'avant des pieds, bouge les bras"],
  },

  /* ----- Médecine-ball ----- */
  {
    id: "medslam", name: "Slam ball", parts: ["full", "cardio", "haut"], tempo: 1.8, level: 2, equip: ["medball"],load: "medium",
    muscles: "Tout le corps, cardio",
    tips: ["Ballon au-dessus de la tête, bras tendus", "Lance-le fort vers le sol devant toi en pliant les jambes", "Ramasse-le dos droit et recommence"],
  },
  {
    id: "wallball", name: "Squat + lancer", parts: ["jambes", "full", "cardio"], tempo: 2.2, level: 1, equip: ["medball"],load: "medium",
    muscles: "Cuisses, épaules, cardio",
    tips: ["Ballon contre la poitrine, descends en squat", "Remonte et pousse le ballon au-dessus de la tête", "Enchaîne de façon fluide"],
  },
  {
    id: "russian",name: "Russian twist", parts: ["abdos"], tempo: 2, level: 2, equip: ["medball"],load: "light",    muscles: "Obliques, abdos",
    tips: ["Assis, buste penché en arrière, pieds décollés", "Tourne le buste pour poser le ballon d'un côté puis de l'autre", "Garde le dos droit et le ventre serré"],
  },

  /* ----- Swiss ball ----- */
  {
    id: "swisscrunch", name: "Crunch sur swiss ball", parts: ["abdos"], tempo: 2.4, level: 1, equip: ["swissball"],    muscles: "Abdominaux",
    tips: ["Bas du dos sur le ballon, pieds au sol", "Décolle les épaules en contractant le ventre", "Redescends en t'étirant sur le ballon"],
  },
  {
    id: "swisscurl", name: "Curl ischios swiss ball", parts: ["jambes"], tempo: 2.6, level: 2, equip: ["swissball"],    muscles: "Ischios, fessiers, gainage",
    tips: ["Allongé, talons sur le ballon, bassin levé", "Ramène le ballon vers toi en pliant les genoux", "Repousse-le sans laisser tomber les fesses"],
  },

  /* ----- Corde à sauter ----- */
  {
    id: "ropejump", name: "Corde à sauter (vraie corde)", parts: ["cardio", "warmup", "full"], tempo: 0.5, level: 1, equip: ["corde"],    muscles: "Mollets, cardio",
    tips: ["Coudes près du corps, ce sont les poignets qui tournent", "Petits sauts sur la pointe des pieds", "Regarde devant toi et respire"],
  },

  /* ----- Barre + disques ----- */
  {
    id: "bbsquat", name: "Squat barre", parts: ["jambes", "full"], tempo: 2.8, level: 2, equip: ["barbell"],load: "heavy",
    muscles: "Cuisses, fessiers, dos",
    tips: ["Barre posée sur le haut du dos, mains larges", "Descends les cuisses à l'horizontale, dos droit", "Remonte en poussant dans tout le pied"],
  },
  {
    id: "bbdeadlift", name: "Soulevé de terre barre", parts: ["jambes", "dos", "full"], tempo: 3, level: 2, equip: ["barbell"],load: "heavy",
    muscles: "Dos, fessiers, ischios",
    tips: ["Barre au-dessus du milieu des pieds", "Dos plat, pousse le sol avec les jambes", "Barre collée aux jambes, termine debout en serrant les fessiers"],
  },
  {
    id: "bbrow", name: "Rowing barre", parts: ["dos", "haut"], tempo: 2.4, level: 2, equip: ["barbell"],load: "medium",
    muscles: "Dos, biceps",
    tips: ["Buste penché, dos plat, barre bras tendus", "Tire la barre vers le nombril", "Redescends en contrôlant"],
  },
  {
    id: "bbpress", name: "Développé militaire barre", parts: ["haut"], tempo: 2.6, level: 2, equip: ["barbell"],load: "light",
    muscles: "Épaules, triceps",
    tips: ["Barre devant les épaules, coudes un peu devant", "Pousse la barre au-dessus de la tête", "Ventre et fessiers serrés, ne cambre pas"],
  },

  /* ----- Banc / chaise (suite) ----- */
  {
    id: "hipthrust", name: "Hip thrust", parts: ["jambes", "full"], tempo: 2.6, level: 1, equip: ["banc"],    muscles: "Fessiers, ischios",
    tips: ["Haut du dos appuyé sur le banc, pieds à plat", "Monte le bassin jusqu'à l'horizontale en serrant les fessiers", "Redescends sans poser les fesses"],
  },

  /* ----- Barre de traction (suite) ----- */
  {
    id: "deadhang", name: "Suspension à la barre", parts: ["dos", "haut"], tempo: 3, level: 1,equip: ["barre"],    muscles: "Avant-bras, épaules, dos",
    tips: ["Accroche-toi, bras tendus", "Relâche les épaules et laisse le dos s'étirer", "Respire calmement"],
  },

  /* ----- Rouleau de massage (retour au calme) ----- */
  {
    id: "rollback", name: "Rouleau : dos", parts: ["stretch", "dos"], tempo: 3, level: 1, equip: ["rouleau"],    muscles: "Haut et milieu du dos",
    tips: ["Rouleau sous le haut du dos, mains derrière la tête", "Lève les fesses et roule doucement d'avant en arrière", "Respire et relâche les zones tendues"],
  },
  {
    id: "rollquad", name: "Rouleau : cuisses", parts: ["stretch", "jambes"], tempo: 3, level: 1, equip: ["rouleau"],    muscles: "Avant des cuisses",
    tips: ["Sur les avant-bras, rouleau sous les cuisses", "Roule des hanches jusqu'au-dessus des genoux", "Va doucement sur les points sensibles"],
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
    tips: ["Debout, mains sur les hanches, pieds écartés", "Dessine de grands cercles avec le bassin", "Change de sens à la moitié du temps"], },
  { id: "torsotwist", name: "Rotations du buste", parts: ["warmup"], tempo: 2.4, level: 1, muscles: "Abdos, obliques, dos, épaules",
    tips: ["Debout, bras pliés devant la poitrine", "Tourne le buste d'un côté puis de l'autre", "Les hanches restent face à toi"], },
  { id: "catcow", name: "Chat-vache", parts: ["warmup", "dos"], tempo: 4, level: 1, muscles: "Dos, abdos",
    tips: ["À quatre pattes, mains sous les épaules", "Creuse le dos en regardant devant toi", "Puis arrondis le dos en rentrant le menton"], },
  { id: "lungetwist", name: "Fente avec rotation", parts: ["warmup"], tempo: 3.4, level: 1, muscles: "Cuisses, fessiers, hanches, abdos",
    tips: ["Fais un grand pas en avant et descends en fente", "Tourne le buste vers la jambe avant, bras ouverts", "Reviens et change de jambe"], },
  { id: "kneehug", name: "Genou à la poitrine", parts: ["warmup"], tempo: 3, level: 1, muscles: "Fessiers, hanches, ischios",
    tips: ["Debout, monte un genou vers la poitrine", "Serre-le avec les mains une seconde", "Repose le pied et change de jambe"], },
  { id: "sidebend", name: "Inclinaisons latérales", parts: ["warmup"], tempo: 3, level: 1, muscles: "Obliques, dos",
    tips: ["Debout, pieds largeur de hanches", "Monte un bras et penche-toi sur le côté opposé", "Reviens au centre et change de côté"], },
  { id: "armswing", name: "Ouvertures de bras", parts: ["warmup"], tempo: 1.8, level: 1, muscles: "Pectoraux, épaules, haut du dos",
    tips: ["Bras tendus devant toi, croisés", "Ouvre grand les bras sur les côtés", "Garde un rythme souple et régulier"], },
  { id: "figure4", name: "Étirement des fessiers allongé", parts: ["stretch"], tempo: 4, level: 1,muscles: "Fessiers, hanches",
    tips: ["Allongé sur le dos, pose une cheville sur le genou opposé", "Laisse le genou s'ouvrir vers l'extérieur", "Respire calmement. Change de jambe à la moitié du temps"], },
  { id: "kneehugs", name: "Genoux à la poitrine", parts: ["stretch"], tempo: 4, level: 1,muscles: "Bas du dos, fessiers",
    tips: ["Allongé sur le dos, ramène les deux genoux vers toi", "Tiens tes jambes avec les mains", "Relâche les épaules et respire lentement"], },
  { id: "spinaltwist", name: "Torsion allongée", parts: ["stretch"], tempo: 4, level: 1,muscles: "Dos, obliques, fessiers",
    tips: ["Allongé sur le dos, bras en croix, genoux pliés", "Laisse tomber les genoux sur le côté", "Les épaules restent au sol. Change de côté à la moitié du temps"], },
  { id: "chest", name: "Étirement des pectoraux", parts: ["stretch"], tempo: 4, level: 1,muscles: "Pectoraux, épaules, biceps",
    tips: ["Debout, attrape tes mains derrière le dos", "Tends les bras et ouvre la poitrine", "Garde les épaules basses et respire"], },
  { id: "sidestretch", name: "Étirement latéral", parts: ["stretch"], tempo: 4, level: 1,muscles: "Obliques, dos, épaules",
    tips: ["Debout, monte un bras au-dessus de la tête", "Penche-toi doucement sur le côté opposé", "Respire calmement. Change de côté à la moitié du temps"], },
  { id: "hamlying", name: "Étirement des ischios allongé", parts: ["stretch"], tempo: 4, level: 1,muscles: "Ischios, mollets",
    tips: ["Allongé sur le dos, monte une jambe tendue", "Tiens-la derrière la cuisse sans forcer", "Respire calmement. Change de jambe à la moitié du temps"], },
  { id: "addstretch", name: "Étirement des adducteurs", parts: ["stretch"], tempo: 4, level: 1,muscles: "Adducteurs, intérieur des cuisses",
    tips: ["Pieds très écartés, plie une jambe sur le côté", "L'autre jambe reste tendue", "Respire calmement. Change de côté à la moitié du temps"], },
  { id: "upperback", name: "Étirement du haut du dos", parts: ["stretch"], tempo: 4, level: 1,muscles: "Haut du dos, épaules",
    tips: ["Debout, croise les mains devant toi", "Pousse les mains loin devant en arrondissant le dos", "Rentre le menton et respire dans le dos"], },
);

/* ---------- Plus de variété : nouveaux mouvements ----------
   [id, nom, zones, tempo, difficulté 1-5, discipline, styles, muscles, conseils, options]
   options : equip (matériel), load (charge), hurts (gênes pour lesquelles on l'évite), vest, ankle, video */
const MORE = [
  /* jambes */
  ["reverselunge", "Fentes arrière", "jambes full", 4, 2, "pdc", "pdc calis hiit", "Cuisses, fessiers", ["Debout, fais un grand pas en arrière", "Descends jusqu'à frôler le sol avec le genou", "Pousse sur le talon avant pour revenir et alterne"], { hurts: "genoux", vest: 1, video: "fentes arrière reverse lunge technique" }],
  ["curtsy", "Fentes croisées", "jambes", 4, 2, "pdc", "pdc pilates", "Fessiers (côté), cuisses", ["Croise une jambe loin derrière l'autre", "Descends comme pour une révérence, buste droit", "Reviens debout et change de côté à chaque fois"], { hurts: "genoux", video: "curtsy lunge fentes croisées technique" }],
  ["wallsit", "Chaise contre le mur", "jambes", 4, 2, "pdc", "pdc calis", "Cuisses, fessiers", ["Dos plaqué au mur, cuisses à l'horizontale", "Genoux au-dessus des chevilles", "Tiens la position et respire"], { hurts: "genoux", vest: 1, video: "wall sit chaise contre le mur technique" }],
  ["singlerdl", "Soulevé de terre sur une jambe", "jambes dos", 3.6, 3, "pdc", "pdc calis pilates", "Ischios, fessiers, équilibre", ["Debout sur une jambe, genou à peine fléchi", "Penche le buste en levant l'autre jambe derrière toi", "Dos bien plat. Change de jambe à la moitié du temps"], { hurts: "dos", video: "soulevé de terre une jambe sans charge technique" }],
  ["standkick", "Extension de hanche debout", "jambes", 2.4, 1, "pdc", "pdc pilates", "Fessiers, ischios", ["Debout, buste un peu penché, mains sur les hanches", "Envoie une jambe tendue derrière toi", "Serre le fessier en haut. Change de jambe à la moitié du temps"], { ankle: 1, video: "standing kickback fessiers sans matériel" }],
  ["singlebridge", "Pont fessier sur une jambe", "jambes", 2.8, 3, "pilates", "pdc calis pilates", "Fessiers, ischios", ["Allongé sur le dos, un pied au sol, l'autre jambe tendue", "Monte les hanches en poussant sur le talon", "Garde le bassin droit. Change de jambe à la moitié du temps"], { vest: 1, video: "single leg glute bridge technique" }],
  ["frogpump", "Pont fessier papillon", "jambes", 2.2, 1, "pilates", "pdc pilates", "Fessiers, adducteurs", ["Allongé sur le dos, plantes de pieds collées", "Laisse les genoux s'ouvrir sur les côtés", "Monte les hanches et serre les fessiers en haut"], { video: "frog pump fessiers technique" }],
  ["hydrant", "Fire hydrant", "jambes", 2.4, 1, "pilates", "pdc pilates", "Fessiers (côté), hanches", ["À quatre pattes, dos plat", "Lève un genou sur le côté, toujours plié", "Garde les hanches droites. Change de côté à la moitié du temps"], { hurts: "poignets", ankle: 1, video: "fire hydrant exercice fessiers technique" }],
  /* abdos et gainage */
  ["deadbug", "Dead bug", "abdos", 4, 2, "pilates", "pdc pilates calis", "Abdos profonds, gainage", ["Sur le dos, bras vers le plafond, genoux pliés en l'air", "Tends un bras derrière toi et la jambe opposée", "Garde le bas du dos collé au sol et alterne"], { video: "dead bug exercice abdos technique" }],
  ["reversecrunch", "Crunch inversé", "abdos", 2.6, 2, "pdc", "pdc pilates calis", "Abdos (bas)", ["Sur le dos, genoux pliés au-dessus des hanches", "Enroule le bassin pour décoller les fesses", "Redescends doucement, sans élan"], { hurts: "dos", video: "reverse crunch crunch inversé technique" }],
  ["vup", "V-ups", "abdos", 2.8, 4, "calis", "pdc calis", "Abdos, hanches", ["Allongé, bras tendus derrière la tête", "Monte les bras et les jambes en même temps", "Touche tes pieds puis redescends en contrôlant"], { hurts: "dos", video: "v-up exercice abdos technique" }],
  ["heeltaps", "Touches de talons", "abdos", 1.8, 1, "pdc", "pdc pilates", "Obliques", ["Sur le dos, genoux pliés, épaules décollées", "Penche-toi pour toucher un talon puis l'autre", "Le regard reste vers le plafond"], { video: "heel taps touches de talons obliques" }],
  ["scissors", "Ciseaux", "abdos", 1.8, 3, "pilates", "pilates", "Abdos, ischios", ["Sur le dos, épaules décollées, jambes tendues", "Monte une jambe pendant que l'autre descend", "Échange les jambes avec un mouvement fluide"], { hurts: "dos", video: "pilates scissors ciseaux exercice" }],
  ["hipdips", "Planche rotation des hanches", "abdos", 2, 3, "pdc", "pdc calis pilates", "Obliques, gainage", ["En planche sur les avant-bras", "Tourne le bassin pour approcher une hanche du sol", "Passe d'un côté à l'autre sans creuser le dos"], { hurts: "dos", video: "plank hip dips technique" }],
  ["legcircles", "Cercles de jambe", "abdos jambes", 3, 2, "pilates", "pilates", "Hanches, abdos profonds", ["Sur le dos, une jambe tendue vers le plafond", "Dessine de petits cercles avec la jambe", "Le bassin ne bouge pas. Change de jambe à la moitié du temps"], { video: "pilates leg circles cercles de jambe" }],
  ["rollball", "Rouler comme une balle", "abdos dos", 3, 2, "pilates", "pilates", "Abdos, dos", ["Assis en boule, mains sur les tibias", "Roule en arrière jusqu'aux épaules, jamais sur la nuque", "Reviens en équilibre sur les fesses"], { hurts: "dos", video: "pilates rolling like a ball" }],
  ["teaser", "Le teaser", "abdos", 4, 5, "pilates", "pilates", "Abdos, hanches", ["Allongé, jambes tendues levées à mi-hauteur", "Enroule le buste pour former un V", "Déroule lentement, les jambes restent levées"], { hurts: "dos", video: "pilates teaser exercice explication" }],
  ["saw", "La scie", "dos abdos", 5, 2, "pilates", "pilates", "Dos, obliques, ischios", ["Assis, jambes écartées, bras ouverts", "Tourne le buste et tends la main vers le pied opposé", "Grandis-toi en revenant et change de côté à chaque fois"], { hurts: "dos", video: "pilates saw la scie exercice" }],
  ["bearhold", "Planche de l'ours", "abdos haut", 3, 3, "calis", "pdc calis pilates", "Gainage, épaules, cuisses", ["À quatre pattes, orteils au sol", "Décolle les genoux de quelques centimètres", "Dos plat, tiens sans bouger"], { hurts: "poignets", video: "bear plank hold planche de l'ours" }],
  ["bearcrawl", "Marche de l'ours", "full abdos haut cardio", 1.8, 3, "hiit", "pdc calis hiit", "Épaules, abdos, cuisses", ["À quatre pattes, genoux juste décollés du sol", "Avance la main et le pied opposés", "Petits pas, dos plat. Avance puis recule"], { hurts: "poignets", video: "bear crawl marche de l'ours technique" }],
  ["reverseplank", "Planche inversée", "dos abdos", 3, 3, "calis", "pdc calis pilates", "Dos, fessiers, épaules", ["Assis, mains au sol derrière toi", "Monte le bassin, corps droit des épaules aux talons", "Ouvre la poitrine et tiens"], { hurts: "poignets epaules", video: "reverse plank planche inversée technique" }],
  ["spiderplank", "Planche spiderman", "abdos haut", 3, 4, "calis", "pdc calis hiit", "Obliques, épaules, hanches", ["En planche, bras tendus", "Amène un genou vers le coude du même côté", "Reviens en planche et alterne"], { hurts: "poignets", video: "spiderman plank technique" }],
  ["standcrunch", "Crunch debout", "abdos cardio", 2.2, 1, "pdc", "pdc hiit", "Obliques, hanches", ["Debout, mains derrière la tête", "Monte un genou vers le coude opposé", "Serre les abdos et alterne"], { video: "standing crunch abdos debout" }],
  ["yraise", "Relevés en Y", "dos haut", 2.6, 2, "pdc", "pdc calis pilates", "Haut du dos, épaules", ["Allongé sur le ventre, bras tendus en Y", "Décolle les bras et la poitrine", "Pouces vers le plafond, nuque longue"], { video: "prone Y raise haut du dos technique" }],
  /* pompes et callisthénie */
  ["wallpush", "Pompes contre un mur", "haut", 2.4, 1, "pdc", "pdc calis pilates", "Pectoraux, triceps, épaules", ["Debout face à un mur, mains à hauteur d'épaules", "Plie les bras, le corps reste droit", "Repousse le mur pour revenir"], { video: "pompes contre un mur débutant technique" }],
  ["inclinepush", "Pompes inclinées", "haut", 2.4, 2, "calis", "pdc calis muscu", "Pectoraux, triceps, épaules", ["Mains sur une chaise bien calée, corps droit", "Descends la poitrine vers la chaise", "Pousse sans casser le bassin"], { equip: "banc", hurts: "epaules", vest: 1, video: "pompes inclinées mains surélevées technique" }],
  ["widepush", "Pompes larges", "haut", 2.4, 3, "calis", "pdc calis hiit", "Pectoraux, épaules", ["Mains plus larges que les épaules", "Descends la poitrine près du sol", "Remonte sans verrouiller les coudes"], { hurts: "epaules poignets", vest: 1, video: "pompes larges wide push up technique" }],
  ["diamondpush", "Pompes diamant", "haut", 2.6, 4, "calis", "pdc calis", "Triceps, pectoraux", ["Mains rapprochées sous la poitrine, en losange", "Descends avec les coudes près du corps", "Pousse fort, abdos serrés"], { hurts: "epaules poignets", vest: 1, video: "pompes diamant triceps technique" }],
  ["declinepush", "Pompes déclinées", "haut", 2.6, 4, "calis", "calis muscu", "Pectoraux (haut), épaules, triceps", ["Pieds sur une chaise bien calée, mains au sol", "Descends la tête légèrement vers l'avant", "Corps droit du début à la fin"], { equip: "banc", hurts: "epaules poignets", vest: 1, video: "pompes déclinées pieds surélevés technique" }],
  ["hindupush", "Pompes hindoues", "haut dos", 4, 4, "calis", "pdc calis", "Épaules, pectoraux, triceps", ["Pars en chien tête en bas", "Plonge la poitrine au ras du sol vers l'avant", "Remonte le buste, puis reviens les fesses en l'air"], { hurts: "epaules poignets dos", video: "hindu push up pompes hindoues technique" }],
  ["archerpush", "Pompes archer", "haut", 4.4, 5, "calis", "pdc calis", "Pectoraux, triceps, épaules", ["Mains très écartées", "Descends d'un côté, l'autre bras reste tendu", "Remonte au centre et change de côté à chaque fois"], { hurts: "epaules poignets", video: "archer push up pompes archer technique" }],
  ["chinup", "Tractions supination", "dos haut", 3, 4, "calis", "calis muscu", "Biceps, dos", ["Mains serrées, paumes vers toi", "Tire jusqu'à passer le menton au-dessus de la barre", "Redescends lentement, bras tendus"], { equip: "barre", hurts: "epaules", vest: 1, video: "tractions supination chin up technique" }],
  ["toesbar", "Pieds à la barre", "abdos", 3, 5, "calis", "calis", "Abdos, hanches, avant-bras", ["Suspendu à la barre, bras tendus", "Monte les pieds vers la barre", "Redescends sans te balancer"], { equip: "barre", hurts: "epaules dos", video: "toes to bar progression technique" }],
  ["handstand", "Équilibre contre le mur", "haut abdos", 3, 5, "calis", "pdc calis", "Épaules, triceps, gainage", ["Mains au sol, monte les pieds contre le mur", "Pousse fort dans le sol, corps bien aligné", "Descends une jambe à la fois quand tu fatigues"], { hurts: "epaules poignets dos", video: "équilibre sur les mains contre un mur débutant" }],
  /* cardio */
  ["starjump", "Sauts en étoile", "cardio jambes", 1.8, 3, "hiit", "pdc hiit", "Cardio, cuisses, épaules", ["Descends en petit squat, bras près du corps", "Saute en ouvrant les bras et les jambes", "Atterris en douceur, genoux souples"], { hurts: "genoux sauts", video: "star jump saut étoile exercice" }],
  ["popsquat", "Squat ouvert-fermé", "cardio jambes", 1.3, 3, "hiit", "pdc hiit", "Cuisses, fessiers, cardio", ["Debout, pieds serrés", "Saute pour écarter les pieds et descends en squat", "Referme d'un petit saut et enchaîne"], { hurts: "genoux sauts", video: "pop squat exercice cardio" }],
  ["lungejump", "Fentes sautées", "jambes cardio", 1.8, 4, "hiit", "pdc hiit calis", "Cuisses, fessiers, cardio", ["Descends en fente", "Saute et change de jambe en l'air", "Atterris doucement, directement en fente"], { hurts: "genoux sauts", video: "fentes sautées jump lunge technique" }],
  ["tuckjump", "Sauts genoux poitrine", "cardio jambes", 1.6, 5, "hiit", "pdc hiit", "Cuisses, abdos, cardio", ["Petit squat pour prendre de l'élan", "Saute haut et ramène les genoux vers la poitrine", "Amortis bien avant de repartir"], { hurts: "genoux sauts dos", video: "tuck jump technique" }],
  ["shuffle", "Pas chassés", "cardio jambes", 1.6, 2, "hiit", "pdc hiit", "Cardio, cuisses, fessiers", ["Genoux fléchis, buste un peu penché", "Déplace-toi sur le côté avec des pas rapides", "Reste bas et repars dans l'autre sens"], { hurts: "genoux", video: "pas chassés lateral shuffle exercice cardio" }],
  ["frontkick", "Coups de pied avant", "cardio jambes", 2, 2, "hiit", "pdc hiit", "Cardio, cuisses, abdos", ["En garde, poings près du visage", "Monte le genou puis tends la jambe devant toi", "Repose le pied et alterne"], { video: "front kick coup de pied avant cardio boxing" }],
  ["sidekick", "Coups de pied de côté", "cardio jambes", 2.4, 3, "hiit", "pdc hiit", "Fessiers (côté), cardio, obliques", ["En garde, pieds écartés", "Penche le buste et tends la jambe sur le côté", "Pousse avec le talon et alterne"], { video: "side kick coup de pied latéral cardio" }],
  ["kneestrike", "Coups de genou", "cardio abdos", 1.6, 2, "hiit", "pdc hiit", "Cardio, abdos, hanches", ["En garde, une jambe devant", "Tire les mains vers toi en montant le genou", "Contracte les abdos à chaque coup et alterne"], { video: "knee strike coup de genou cardio boxing" }],
  ["uppercut", "Uppercuts", "haut cardio", 1.1, 1, "hiit", "pdc hiit", "Bras, épaules, cardio", ["Garde haute, genoux souples", "Monte le poing vers le haut, coude plié", "Tourne les hanches à chaque coup"], { video: "uppercut shadow boxing débutant technique" }],
  ["hooks", "Crochets", "haut cardio", 1.1, 2, "hiit", "pdc hiit", "Épaules, obliques, cardio", ["Garde haute, coude à hauteur d'épaule", "Frappe en arc de cercle devant toi", "Le buste et les hanches tournent avec le bras"], { video: "crochet boxe shadow boxing débutant technique" }],
  ["sprawl", "Burpees sans saut", "cardio full", 3.4, 2, "hiit", "pdc hiit calis", "Tout le corps, cardio", ["Pose les mains au sol", "Recule les pieds jusqu'à la planche", "Ramène les pieds et relève-toi, sans sauter"], { hurts: "poignets", video: "burpee sans saut débutant" }],
  ["frogger", "Sauts de grenouille", "cardio full jambes", 1.6, 4, "hiit", "pdc hiit", "Cuisses, épaules, cardio", ["Pars en planche, bras tendus", "Saute pour ramener les pieds à côté des mains", "Repars en planche d'un petit saut"], { hurts: "genoux poignets sauts", video: "froggers exercice cardio" }],
  ["plankjack", "Planche jack", "cardio abdos", 1.1, 3, "hiit", "pdc hiit calis", "Gainage, épaules, cardio", ["En planche, bras tendus", "Saute pour écarter puis resserrer les pieds", "Les hanches restent basses et stables"], { hurts: "poignets sauts", video: "plank jacks technique" }],
  ["skijacks", "Ski sur place", "cardio", 1, 2, "hiit", "pdc hiit", "Cardio, mollets, épaules", ["Une jambe devant, l'autre derrière", "Saute pour échanger les jambes", "Balance les bras à l'opposé des jambes"], { hurts: "genoux sauts", video: "scissor jacks ski jacks exercice cardio" }],
  ["stepjump", "Sauts sur le step", "cardio jambes", 2.8, 4, "hiit", "hiit muscu", "Cuisses, fessiers, cardio", ["Face au step, descends en petit squat", "Saute à pieds joints sur le step", "Atterris en douceur, puis redescends"], { equip: "step", hurts: "genoux sauts", video: "box jump technique débutant" }],
  /* muscu avec matériel */
  ["dbhammer", "Curl marteau", "haut", 2.6, 1, "muscu", "muscu", "Biceps, avant-bras", ["Un haltère dans chaque main, paumes face à face", "Monte les haltères sans tourner les poignets", "Coudes fixes, redescends lentement"], { equip: "halteres", load: "medium", video: "curl marteau haltères technique" }],
  ["dbfly", "Écartés couché haltères", "haut", 3, 3, "muscu", "muscu", "Pectoraux, épaules", ["Allongé sur le banc, haltères au-dessus de la poitrine", "Ouvre les bras, coudes un peu pliés", "Referme comme si tu serrais un arbre"], { equip: "halteres bancmuscu", load: "light", hurts: "epaules", video: "écarté couché haltères technique" }],
  ["dbfront", "Élévations frontales", "haut", 2.6, 2, "muscu", "muscu", "Épaules (avant)", ["Debout, un haltère dans chaque main", "Monte les bras tendus devant toi, à hauteur d'épaules", "Redescends doucement, sans élan"], { equip: "halteres", load: "light", hurts: "epaules", video: "élévations frontales haltères technique" }],
  ["dbrear", "Oiseau haltères", "dos haut", 2.6, 2, "muscu", "muscu", "Haut du dos, épaules (arrière)", ["Buste penché, dos plat, bras pendants", "Ouvre les bras sur les côtés", "Serre les omoplates puis redescends"], { equip: "halteres", load: "light", hurts: "dos", video: "oiseau haltères arrière d'épaule technique" }],
  ["dbarnold", "Développé Arnold", "haut", 3.6, 3, "muscu", "muscu", "Épaules, triceps", ["Haltères devant les épaules, paumes vers toi", "Tourne les poignets en poussant vers le haut", "Redescends en faisant le chemin inverse"], { equip: "halteres", load: "medium", hurts: "epaules", video: "développé arnold haltères technique" }],
  ["dbskull", "Barre au front haltères", "haut", 2.8, 3, "muscu", "muscu", "Triceps", ["Allongé sur le banc, bras tendus vers le plafond", "Plie les coudes pour descendre les haltères près du front", "Seuls les avant-bras bougent"], { equip: "halteres bancmuscu", load: "light", video: "barre au front avec haltères triceps technique" }],
  ["dboverhead", "Extension triceps nuque", "haut", 2.8, 2, "muscu", "muscu", "Triceps", ["Debout, haltères tendus au-dessus de la tête", "Plie les coudes pour descendre derrière la nuque", "Coudes près de la tête, ventre serré"], { equip: "halteres", load: "light", hurts: "epaules", video: "extension triceps nuque haltère technique" }],
  ["dbrenegade", "Rowing en planche", "dos abdos haut", 4, 4, "muscu", "muscu hiit", "Dos, gainage, biceps", ["En planche sur les haltères, pieds écartés", "Tire un haltère vers la hanche", "Garde le bassin immobile et alterne"], { equip: "halteres", load: "medium", hurts: "poignets", video: "renegade row technique" }],
  ["dbstep", "Montées sur step haltères", "jambes", 3.4, 3, "muscu", "muscu", "Cuisses, fessiers", ["Un haltère dans chaque main, face au step", "Monte en poussant sur le talon", "Redescends en contrôlant"], { equip: "halteres step", load: "medium", hurts: "genoux", video: "step up haltères technique" }],
  ["kbsumo", "Squat sumo kettlebell", "jambes", 2.6, 2, "muscu", "muscu", "Cuisses, fessiers, adducteurs", ["Pieds très écartés, pointes ouvertes", "Kettlebell entre les jambes, bras tendus", "Descends le dos droit et pousse sur les talons"], { equip: "kettlebell", load: "heavy", video: "squat sumo kettlebell technique" }],
  ["kbhalo", "Halo kettlebell", "haut abdos", 3, 2, "muscu", "muscu", "Épaules, gainage", ["Tiens la kettlebell à deux mains devant toi", "Fais-la tourner autour de ta tête", "Le buste ne bouge pas. Change de sens à la moitié du temps"], { equip: "kettlebell", load: "light", hurts: "epaules", video: "kettlebell halo technique" }],
  ["mbpullover", "Pull-over ballon", "dos haut abdos", 3, 2, "muscu", "muscu pilates", "Dos, pectoraux, abdos", ["Sur le dos, genoux pliés, ballon au-dessus de la poitrine", "Descends le ballon derrière la tête, bras presque tendus", "Garde le bas du dos au sol"], { equip: "medball", load: "medium", hurts: "epaules", video: "pull over médecine ball au sol" }],
  ["medchop", "Bûcheron ballon", "abdos full", 2.4, 3, "muscu", "muscu hiit", "Obliques, épaules, cuisses", ["Ballon en haut, d'un côté de la tête", "Descends-le en diagonale vers le genou opposé", "Plie les jambes. Change de côté à la moitié du temps"], { equip: "medball", load: "medium", hurts: "dos", video: "wood chop medicine ball technique" }],
  ["bbbench", "Développé couché barre", "haut", 3, 3, "muscu", "muscu", "Pectoraux, triceps, épaules", ["Allongé sur le banc, pieds bien au sol", "Descends la barre vers le milieu de la poitrine", "Pousse. Fais-toi surveiller si c'est lourd"], { equip: "barbell bancmuscu", load: "medium", hurts: "epaules", video: "développé couché barre technique débutant" }],
  ["bblunge", "Fentes barre", "jambes", 3, 4, "muscu", "muscu", "Cuisses, fessiers", ["Barre posée sur le haut du dos", "Grand pas en avant, buste droit", "Descends doucement, pousse sur le talon avant"], { equip: "barbell", load: "light", hurts: "genoux dos", video: "fentes avec barre technique" }],
  ["bbcurl", "Curl barre", "haut", 2.8, 2, "muscu", "muscu", "Biceps", ["Debout, barre en mains, paumes vers l'avant", "Monte la barre vers les épaules", "Coudes collés au corps, sans te pencher en arrière"], { equip: "barbell", load: "light", video: "curl barre biceps technique" }],
  ["bandpress", "Développé épaules élastique", "haut", 2.6, 2, "muscu", "muscu", "Épaules, triceps", ["Debout sur l'élastique, mains aux épaules", "Pousse les mains vers le plafond", "Redescends en retenant l'élastique"], { equip: "elastique", hurts: "epaules", video: "développé épaules élastique technique" }],
  ["bandlateral", "Élévations latérales élastique", "haut", 2.6, 1, "muscu", "muscu", "Épaules", ["Debout sur l'élastique, bras le long du corps", "Monte les bras sur les côtés jusqu'aux épaules", "Redescends lentement, sans hausser les épaules"], { equip: "elastique", hurts: "epaules", video: "élévations latérales élastique technique" }],
  ["bandkick", "Donkey kicks mini-bande", "jambes", 2.4, 2, "pilates", "pilates muscu", "Fessiers", ["À quatre pattes, mini-bande au-dessus des genoux", "Pousse un talon vers le plafond", "Ne creuse pas le dos. Change de jambe à la moitié du temps"], { equip: "minibande", hurts: "poignets", video: "donkey kick mini bande fessiers" }],
  ["trxpush", "Pompes TRX", "haut", 2.8, 4, "calis", "calis muscu", "Pectoraux, triceps, gainage", ["Mains dans les poignées, corps incliné vers l'avant", "Descends la poitrine entre les mains", "Garde le corps droit et les sangles stables"], { equip: "trx", hurts: "epaules", video: "TRX push up technique" }],
  ["trxcurl", "Curl biceps TRX", "haut", 2.8, 3, "calis", "calis muscu", "Biceps, gainage", ["Penché en arrière, bras tendus, paumes vers le haut", "Plie les coudes pour amener les mains au front", "Coudes hauts, corps droit comme une planche"], { equip: "trx", video: "TRX biceps curl technique" }],
  /* échauffement */
  ["headturn", "Rotations de la tête", "warmup", 4, 1, "warmup", "pdc", "Haut du dos, épaules", ["Debout, épaules relâchées", "Tourne la tête lentement d'un côté puis de l'autre", "Ne force jamais sur la nuque"], { video: "échauffement cou rotation de la tête" }],
  ["marching", "Marche sur place", "warmup", 1.6, 1, "warmup", "pdc", "Cardio, cuisses, hanches", ["Marche sur place en levant les genoux", "Balance les bras", "Accélère petit à petit"], { video: "marche sur place échauffement cardio doux" }],
  ["windmill", "Moulin à vent", "warmup", 4, 1, "warmup", "pdc", "Dos, ischios, épaules, obliques", ["Jambes écartées, bras ouverts", "Penche-toi pour amener une main vers le pied opposé", "L'autre bras monte vers le ciel. Alterne"], { hurts: "dos", video: "toe touch moulin à vent échauffement" }],
  ["squatreach", "Squat profond bras levés", "warmup", 4, 1, "warmup", "pdc", "Cuisses, hanches, dos, épaules", ["Descends en squat profond, mains vers le sol", "Reste en bas et lève les bras vers le plafond", "Talons au sol, poitrine ouverte"], { hurts: "genoux", video: "deep squat reach mobilité échauffement" }],
  ["worldstretch", "Grande fente mobilité", "warmup", 4, 2, "warmup", "pdc", "Hanches, dos, épaules, ischios", ["Grande fente, les deux mains au sol", "Tourne le buste et lève un bras vers le ciel", "Suis ta main du regard. Change de côté à la moitié du temps"], { hurts: "poignets", video: "world's greatest stretch mobilité" }],
  /* étirements et yoga */
  ["pigeon", "Posture du pigeon", "stretch", 4, 2, "stretch", "pdc", "Fessiers, hanches", ["Un tibia plié devant toi, l'autre jambe tendue derrière", "Penche doucement le buste vers l'avant", "Respire calmement. Change de côté à la moitié du temps"], { hurts: "genoux", video: "posture du pigeon yoga débutant" }],
  ["happybaby", "Bébé heureux", "stretch", 4, 1, "stretch", "pdc", "Hanches, adducteurs, bas du dos", ["Sur le dos, attrape tes pieds avec les mains", "Laisse descendre les genoux de chaque côté du buste", "Garde le bas du dos au sol et respire"], { video: "happy baby yoga posture" }],
  ["warrior1", "Guerrier 1", "stretch", 4, 1, "stretch", "pdc", "Hanches, cuisses, épaules", ["Grande fente, genou avant plié", "Lève les bras vers le ciel", "Grandis-toi. Change de côté à la moitié du temps"], { hurts: "genoux", video: "guerrier 1 yoga débutant" }],
  ["warrior2", "Guerrier 2", "stretch", 4, 1, "stretch", "pdc", "Cuisses, adducteurs, épaules", ["Jambes très écartées, plie un genou sur le côté", "Bras ouverts à hauteur d'épaules, regarde devant ta main", "Épaules basses. Change de côté à la moitié du temps"], { hurts: "genoux", video: "guerrier 2 yoga débutant" }],
  ["triangle", "Posture du triangle", "stretch", 4, 2, "stretch", "pdc", "Obliques, ischios, adducteurs", ["Jambes écartées et tendues", "Descends une main vers la cheville, l'autre vers le ciel", "Ouvre la poitrine. Change de côté à la moitié du temps"], { hurts: "dos", video: "posture du triangle yoga trikonasana" }],
  ["tree", "Posture de l'arbre", "stretch", 4, 1, "stretch", "pdc", "Hanches, mollets", ["Debout sur une jambe, l'autre pied contre la cuisse", "Mains jointes devant la poitrine", "Fixe un point devant toi. Change de jambe à la moitié du temps"], { video: "posture de l'arbre yoga débutant" }],
  ["camel", "Posture du chameau", "stretch", 4, 2, "stretch", "pdc", "Abdos, pectoraux, hanches", ["À genoux, pousse les hanches vers l'avant", "Ouvre la poitrine et approche les mains des talons", "Ne force pas sur la nuque et respire"], { hurts: "dos genoux", video: "posture du chameau yoga débutant" }],
  ["sphinx", "Posture du sphinx", "stretch", 4, 1, "stretch", "pdc", "Abdos, dos", ["Sur le ventre, avant-bras au sol, coudes sous les épaules", "Soulève la poitrine sans forcer", "Relâche les fessiers et respire"], { video: "posture du sphinx yoga débutant" }],
  ["seattwist", "Torsion assise", "stretch", 4, 1, "stretch", "pdc", "Dos, obliques, fessiers", ["Assis, une jambe tendue, l'autre pied croisé par-dessus", "Tourne le buste vers le genou plié", "Grandis-toi à chaque souffle. Change de côté à la moitié du temps"], { hurts: "dos", video: "torsion assise yoga posture" }],
  ["forwardfold", "Flexion avant debout", "stretch", 4, 1, "stretch", "pdc", "Ischios, dos, mollets", ["Debout, penche-toi en avant à partir des hanches", "Laisse pendre la tête et les bras", "Plie un peu les genoux si ça tire trop"], { hurts: "dos", video: "flexion avant debout yoga uttanasana" }],
  ["straddle", "Grand écart assis", "stretch", 4, 2, "stretch", "pdc", "Adducteurs, ischios, dos", ["Assis, jambes écartées et tendues", "Avance les mains devant toi, dos long", "Va seulement jusqu'où c'est confortable"], { hurts: "dos", video: "étirement adducteurs assis jambes écartées" }],
  ["puppy", "Posture du chiot", "stretch", 4, 1, "stretch", "pdc", "Épaules, haut du dos", ["À quatre pattes, avance les mains loin devant", "Garde les fesses au-dessus des genoux", "Laisse descendre la poitrine vers le sol"], { hurts: "epaules", video: "posture du chiot yoga puppy pose" }],
  ["garland", "Squat yogi", "stretch", 4, 1, "stretch", "pdc", "Hanches, adducteurs, bas du dos", ["Accroupi, pieds écartés, talons au sol", "Mains jointes, pousse les genoux avec les coudes", "Garde le dos long et respire"], { hurts: "genoux", video: "malasana squat yogi posture" }],
  ["legswall", "Jambes au mur", "stretch", 4, 1, "stretch", "pdc", "Ischios, mollets, bas du dos", ["Allongé sur le dos, fesses près du mur", "Monte les jambes tendues contre le mur", "Relâche tout le corps et respire lentement"], { video: "jambes au mur yoga viparita karani" }],
];
EXERCISES.push(...MORE.map(([id, name, parts, tempo, diff, disc, , muscles, tips, o]) => ({
  id, name, parts: parts.split(" "), tempo, level: diff < 2 ? 1 : diff < 4 ? 2 : 3, muscles, tips,
  equip: o.equip ? o.equip.split(" ") : [], ...(o.load && { load: o.load }), ...(o.vest && { vest: true }), ...(o.ankle && { ankle: true }), hurts: o.hurts ? o.hurts.split(" ") : [],
})));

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

MORE.forEach(([id, , , , diff, , styles]) => Object.assign(EXERCISES.find((e) => e.id === id), { diff, styles: styles.split(" ") }));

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
MORE.forEach(([id, , , , , disc]) => (DISC[id] = disc));
EXERCISES.forEach((e) => {
  e.disc = e.parts.includes("stretch") || (e.base || e.id) === "dog" ? "stretch" : DISC[e.id] === "warmup" || ["armcircles", "inchworm", "legswing", ...NEW_WARM].includes(e.id) ? "warmup" : DISC[e.base || e.id] || (e.equip.length ? "muscu" : "pdc");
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
  headturn: ["dos", "épaules"], marching: ["cardio", "cuisses", "hanches"], windmill: ["dos", "ischios", "épaules", "abdos"], squatreach: ["cuisses", "hanches", "dos", "épaules"], worldstretch: ["hanches", "dos", "épaules", "ischios"],
  wallpush: ["pectoraux", "bras", "épaules"], standcrunch: ["abdos", "hanches", "cardio"], standkick: ["fessiers", "ischios"], uppercut: ["bras", "épaules", "cardio"],
};
const STRETCH_FOR = {
  quad: ["cuisses"], hamstring: ["ischios", "dos", "cardio"], child: ["dos", "fessiers", "épaules"], cobra: ["abdos", "pectoraux"], hipflexor: ["hanches", "cuisses", "fessiers", "cardio"],
  shoulderstretch: ["épaules", "pectoraux", "dos"], triceps: ["bras", "épaules"], butterfly: ["hanches", "fessiers"], calfstretch: ["mollets", "cardio"], dog: ["ischios", "mollets", "dos", "épaules"], rollback: ["dos"], rollquad: ["cuisses"],
  figure4: ["fessiers", "hanches"], kneehugs: ["dos", "fessiers"], spinaltwist: ["dos", "abdos", "fessiers"], chest: ["pectoraux", "épaules", "bras"],
  sidestretch: ["abdos", "dos", "épaules"], hamlying: ["ischios", "mollets"], addstretch: ["hanches", "cuisses"], upperback: ["dos", "épaules"], catcow: ["dos", "abdos"],
  pigeon: ["fessiers", "hanches"], happybaby: ["hanches", "dos"], warrior1: ["hanches", "cuisses", "épaules"], warrior2: ["cuisses", "hanches", "épaules"], triangle: ["abdos", "ischios", "hanches"],
  tree: ["hanches", "mollets"], camel: ["abdos", "pectoraux", "hanches"], sphinx: ["abdos", "dos"], seattwist: ["dos", "abdos", "fessiers"], forwardfold: ["ischios", "dos", "mollets"],
  straddle: ["hanches", "ischios", "dos"], puppy: ["épaules", "dos"], garland: ["hanches", "dos"], legswall: ["ischios", "mollets", "cardio"],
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

MORE.forEach((m) => (VIDEO_Q[m[0]] = m[9].video));

const FOCUSES = [
  { id: "full", name: "Corps entier", short: "Full body", color: "#c6ff3d" },
  { id: "haut", name: "Haut du corps", short: "Pecs, bras, épaules", color: "#ff8a3d" },
  { id: "jambes", name: "Jambes & fessiers", short: "Cuisses, fessiers", color: "#3dd6ff" },
  { id: "abdos", name: "Abdos & gainage", short: "Sangle abdominale", color: "#ffd23d" },
  { id: "dos", name: "Dos", short: "Dos & posture", color: "#b08cff" },
  { id: "cardio", name: "Cardio", short: "Brûle des calories", color: "#ff4d6d" },
];

const DURATIONS = [10, 15, 20, 30, 45];
