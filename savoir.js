/* Élan — ce que savent les coachs. Tout est dans l'appli : gratuit, sans internet, rien n'est envoyé.
   Savoir.answer(texte) renvoie { lines: [...], q: true si c'est une question } ou null. */
const Savoir = (() => {
  const N = (s) => " " + norm(String(s).replace(/œ/gi, "oe").replace(/æ/gi, "ae")).replace(/[’'`]/g, " ").replace(/[^a-z0-9,. ]/g, " ").replace(/\s+/g, " ").trim() + " ";
  const sing = (w) => w.replace(/(aux)$/, "al").replace(/([^s])[sx]$/, "$1");
  const toks = (s) => N(s).trim().split(" ").map(sing).filter((w) => w.length > 2);
  const fmt = (x, d = 1) => String(Math.round(x * 10 ** d) / 10 ** d).replace(".", ",");
  const STOP = new Set(["avec", "sans", "pour", "des", "les", "une", "sur", "aux", "par", "cuit", "complet", "frai", "nature", "entier", "demi", "ecreme"]);
  const ASK = /\?|\b(comment|pourquoi|combien|quel|quelle|quels|quelles|quoi|est ce|c est quoi|ca sert|explique|conseil|astuce|faut il|dois je|je dois|peut on|on peut|je peux|vaut mieux|mieux|normal)\b/;

  /* ---------- exercices ---------- */
  function findExercise(t) {
    const tt = new Set(toks(t));
    let best = null, bestLen = 0;
    for (const e of EXERCISES) {
      const w = toks(e.name).filter((x) => !STOP.has(x));
      if (w.length && w.every((x) => tt.has(x)) && w.join("").length > bestLen) { best = e; bestLen = w.join("").length; }
    }
    return best;
  }
  function exerciseAnswer(t, e) {
    const lines = [];
    if (/(retire|enleve|supprime|ne veux plus|veux plus|plus jamais|deteste|j aime pas|aime pas|evite)/.test(t)) {
      if (!store.profile.avoid.includes(e.id)) store.profile.avoid.push(e.id);
      save();
      return { lines: [`C'est noté : je ne te propose plus « ${e.name} ». Tu peux le remettre dans Profil → Exercices évités.`], act: true };
    }
    if (/(remplac|alternative|a la place|autre (exercice|chose)|trop dur|trop difficile|arrive pas|y arrive pas|galere|impossible|plus facile|version facile)/.test(t)) {
      const zone = e.parts[0];
      const alt = EXERCISES.filter((x) => x.id !== e.id && x.parts && x.parts[0] === zone && !(x.id in WARM_FOR) && !(x.id in STRETCH_FOR) && (x.level || 1) <= (e.level || 1) && !store.profile.avoid.includes(x.id) && !/lent|rapide/i.test(x.name)).map((x) => [x, toks(x.muscles || "").filter((m) => toks(e.muscles || "").includes(m)).length]).sort((a, b) => b[1] - a[1] || (a[0].level || 1) - (b[0].level || 1)).map((x) => x[0]).slice(0, 3);
      lines.push(alt.length ? `À la place de « ${e.name} », essaie : ${alt.map((x) => x.name).join(", ")}. Ils travaillent la même zone${alt.some((x) => (x.level || 1) < (e.level || 1)) ? " et certains sont plus faciles" : ""}.` : `Pour « ${e.name} », réduis l'amplitude et va plus lentement : c'est la meilleure façon de progresser.`);
      if (/pompe/.test(N(e.name))) lines.push("Pour les pompes, commence les mains sur un banc ou les genoux au sol, puis descends petit à petit.");
      return { lines, q: true };
    }
    if (/(muscle|travaille|sert a|cible|ca fait quoi|pour quoi faire)/.test(t)) return { lines: [`« ${e.name} » travaille : ${(e.muscles || e.parts.join(", ")).toLowerCase()}.`], q: true };
    if (ASK.test(t) || /(technique|position|bien faire|faire des|faire les|faire un|faire une|montre)/.test(t)) {
      lines.push(`« ${e.name} » (${(e.muscles || "").toLowerCase()}) :\n${(e.tips || []).map((x) => "• " + x).join("\n")}`);
      lines.push("Tu peux aussi l'ouvrir dans l'onglet Exercices pour voir le coach le faire et la vidéo.");
      return { lines, q: true };
    }
    return null;
  }

  /* ---------- aliments ---------- */
  function findFood(t) {
    const tt = new Set(toks(t));
    let best = null, score = 0;
    for (const [id, f] of Object.entries(FOODS)) {
      const w = toks(f.n).filter((x) => !STOP.has(x));
      const hit = w.filter((x) => tt.has(x)).length;
      const s = hit / w.length + 0.5 * hit;
      if (hit && s > score) { best = [id, f]; score = s; }
    }
    return score >= 1 ? best : null;
  }
  function foodAnswer([id, f]) {
    const lines = [`${f.n} : ${Math.round(f.k)} kcal pour 100 g, dont ${fmt(f.p)} g de protéines, ${fmt(f.c)} g de glucides et ${fmt(f.f)} g de lipides.`];
    if (f.u) lines.push(`1 ${f.u.s} (${f.u.w} g) : environ ${Math.round((f.k * f.u.w) / 100)} kcal.`);
    if (f.cuit) lines.push(`C'est le poids cuit. Cru, compte environ ${Math.round(f.k / f.cuit)} kcal pour 100 g.`);
    if (f.p >= 15) lines.push("C'est une bonne source de protéines 💪");
    return lines;
  }

  /* ---------- tes données ---------- */
  function personal(t) {
    const p = store.profile || {}, h = store.history || [];
    const fa = formeAnswer(t); if (fa) return fa;
    if (/(prochaine seance|seance du jour|seance d aujourd hui|je fais quoi|on fait quoi|qu est ce que je fais|programme du jour|aujourd hui (je|on) (fais|fait))/.test(t)) {
      const s = todaySpec();
      return [`Aujourd'hui : ${FOCUS_EMOJI[s.focus] || ""} ${focusOf(s.focus).name}, ${s.duration} min${s.src === "program" ? `, séance ${s.idx + 1} de ton programme` : ""}. Elle t'attend dans l'onglet Accueil 💪`];
    }
    if (/\bmes (runs?|footings?|courses a pied)\b|combien.*\b(km|kilometres?)\b.*\b(couru|semaine|total)\b|\bj ai couru\b/.test(t)) {
      if (/\bj ai couru\b/.test(t) && !/combien/.test(t)) return ["Bravo 🏃 ! Note-le dans Sport → Runs → « Ajouter un run » : j'adapterai tes séances et tes calories."];
      const all = sumRuns(allRuns()), w = sumRuns(runsIn(weekStart(), new Date()));
      if (!all.n) return ["Tu n'as pas encore noté de run. Ajoute-le dans Sport → Runs."];
      return [`Cette semaine : ${w.n} run${w.n > 1 ? "s" : ""}, ${km1(w.km)} km. Au total : ${all.n} run${all.n > 1 ? "s" : ""}, ${km1(all.km)} km, à ${minSec(all.secs / all.km)} /km de moyenne 🏃`];
    }
    if (/(combien de seance|nombre de seance|seances? (j ai|fait)|mes stat|mes progres|mon bilan|mon historique|ou j en suis)/.test(t)) {
      const wk = weekStart(), thisW = h.filter((x) => new Date(x.date) >= wk).length, min = h.reduce((a, x) => a + (x.minutes || 0), 0);
      const pr = store.program;
      return [`Tu as fait ${h.length} séance${h.length > 1 ? "s" : ""} au total (${min} min d'effort), dont ${thisW} cette semaine sur ${weekGoal()} visée${weekGoal() > 1 ? "s" : ""}.${pr ? ` Programme : ${pr.done}/${pr.sessions.length} séances.` : ""}`, "Tous les détails sont dans l'onglet Progrès 📈"];
    }
    if (/(mon niveau|mes niveaux|quel niveau)/.test(t)) return [`Tes niveaux : ${STYLES.map((s) => `${s.emoji} ${s.name} ${LEVELS[(store.levels[s.id] || 2) - 1]}`).join(", ")}. Dis-moi par exemple « niveau 3 en pilates » pour en changer.`];
    if (/\bimc\b|indice de masse/.test(t)) {
      const b = p.body || [], kg = b.length ? b[b.length - 1].kg : null;
      if (!kg || !p.height) return ["Pour calculer ton IMC, renseigne ta taille et ton poids dans le Profil."];
      const imc = kg / (p.height / 100) ** 2;
      return [`Ton IMC est de ${fmt(imc)}. Entre 18,5 et 25, c'est la zone dite « normale ». C'est un repère général : il ne tient pas compte des muscles.`];
    }
    const NEED = /(mes besoin|mes calorie|mes macro|combien de (calorie|kcal|proteine|glucide|lipide)s? (je dois|par jour|aujourd hui|pour moi|il me faut|dois je)|je dois manger combien|combien je dois manger|combien (dois je|je dois) manger)/;
    if (NEED.test(t) && typeof needs === "function") {
      const n = needs();
      if (n.miss && n.miss.length) return [`Pour calculer tes besoins, il me manque : ${n.miss.join(", ")}. Remplis-les dans le Profil.`];
      return [`Aujourd'hui (${n.train ? "jour de séance" : "jour de repos"}) : ${n.kcal} kcal, ${n.prot} g de protéines, ${n.carb} g de glucides et ${n.fat} g de lipides. Et environ ${fmt(n.water)} L d'eau 💧`];
    }
    if (!/(avant|apres|pendant) (le |la |une |ma )?(sport|seance|entrainement|muscu)/.test(t) && /(quoi manger|je mange quoi|on mange quoi|que manger|qu est ce que je mange|mon menu|menu du jour|ce soir je mange|idee de (repas|plat|diner|dejeuner)|qu est ce que je peux manger)/.test(t) && typeof dayMenu === "function") {
      const m = dayMenu(dayKey()).filter((x) => x.r);
      if (!m.length) return null;
      return [`Ton menu du jour :\n${m.map((x) => `${x.s.emo} ${x.s.n} : ${x.r.n} (${Math.round(x.mac.k)} kcal)`).join("\n")}`, "Les recettes et les quantités sont dans l'onglet Repas 🍽️"];
    }
    if (/(combien (d eau|boire|de litre)|je dois boire)/.test(t) && typeof needs === "function") return [`Vise environ ${fmt(needs().water)} L d'eau par jour, un peu plus les jours de séance ou quand il fait chaud 💧`];
    return null;
  }

  /* ---------- questions fréquentes ---------- */
  const KB = [
    // ——— entraînement
    { k: [/courbature/], a: "Les courbatures sont normales après un effort nouveau, elles passent en 2 à 4 jours. Bouge doucement (marche, séance légère), bois bien et dors suffisamment. Si la douleur est vive, localisée ou dure plus d'une semaine, consulte." },
    { k: [/courbature|blesse/, /(douleur|difference|\bvs\b|\bou\b)/], a: "Une courbature est diffuse, dans le muscle, et passe en quelques jours. Une douleur vive, dans une articulation, qui apparaît d'un coup ou t'empêche de bouger, c'est un signal d'arrêt : repos et avis médical si ça dure." },
    { k: [/(combien de temps|quand).{0,30}(resultat|voir|changement|effet)|resultats?.{0,15}(quand|combien)/], a: "On se sent mieux dès 2 à 3 semaines (énergie, souffle). Les changements visibles arrivent souvent entre 6 et 12 semaines, avec 3 séances par semaine et une alimentation adaptée. La régularité compte plus que l'intensité." },
    { k: [/(perdre|maigrir|bruler|fondre).{0,25}(ventre|bide|cuisse|bras|hanche|poignee)|ventre plat/], a: "On ne peut pas choisir où on perd la graisse : les abdos renforcent le ventre mais ne le font pas fondre. Ce qui marche : un léger déficit de calories, des séances complètes et du cardio, du sommeil et de la patience." },
    { k: [/(tous les jours|chaque jour|jour de repos|combien de (fois|seance)s? par semaine|repos entre)/], a: "3 à 4 séances par semaine, c'est l'idéal pour progresser. Laisse 48 h avant de retravailler les mêmes muscles. Les jours de repos, marcher ou s'étirer fait du bien." },
    { k: [/\b(cardio|muscu|renfo).{0,20}(ou|vs|avant|apres).{0,20}(cardio|muscu|renfo)/], a: "Les deux sont utiles : le renforcement garde et construit le muscle, le cardio entretient le cœur et brûle des calories. Si tu fais les deux le même jour, commence par ce qui compte le plus pour ton objectif." },
    { k: [/respir/], a: "Souffle pendant l'effort (quand tu pousses ou remontes) et inspire quand tu reviens. Ne bloque jamais ta respiration longtemps. En gainage, respire calmement par le ventre." },
    { k: [/crampe/], a: "Contre une crampe : étire doucement le muscle et masse-le. Pour les éviter : bois régulièrement, mange des fruits et légumes, et échauffe-toi bien." },
    { k: [/point de cote/], a: "Le point de côté : ralentis, souffle longuement en pinçant les lèvres et appuie sur la zone. Évite de manger un gros repas moins de 2 h avant l'effort." },
    { k: [/(sommeil|dormir|dors|fatigue le matin|insomnie)/], a: "Le sommeil, c'est là que les muscles se reconstruisent 😴 Vise 7 à 9 h, des horaires réguliers, pas d'écran juste avant, et évite les séances intenses tard le soir si tu dors mal." },
    { k: [/(motivation|motive|flemme|envie de rien|abandonn|lache|demotiv)/], a: "La flemme arrive à tout le monde ! Fixe tes séances comme des rendez-vous, mets ta tenue et lance juste l'échauffement : le plus dur est fait. Et regarde ton calendrier dans Progrès, chaque case verte compte 🔥" },
    { k: [/(plateau|stagne|progresse plus|bloque).{0,30}(muscu|seance|exercice|force|perf)|progresse plus/], a: "Pour relancer la progression : augmente un peu (1 ou 2 répétitions, un tour de plus, une variante plus dure), dors bien, mange assez de protéines. Dis-moi « plus difficile » et je monte ton niveau." },
    { k: [/(echauff)/], a: "L'échauffement prépare les articulations et le cœur : chaque séance commence par 3 mouvements choisis pour les muscles du jour. Ne le saute pas, surtout le matin ou quand il fait froid." },
    { k: [/(etire|etirement|souplesse|stretching)/], a: "Chaque séance finit par 3 étirements adaptés. Tiens chaque position 20 à 40 s sans à-coups, en respirant. Pour gagner en souplesse, étire-toi un peu tous les jours." },
    { k: [/(a jeun|le ventre vide|avant de manger)/], a: "S'entraîner à jeun est possible pour une séance légère si tu te sens bien. Pour une séance intense, mange quelque chose de léger 1 à 2 h avant (banane, yaourt, tartine). Si tu as la tête qui tourne, mange." },
    { k: [/(malade|rhume|fievre|grippe|covid)/], a: "Avec de la fièvre ou des courbatures de maladie : repos complet. Un simple rhume : une séance légère est possible si tu te sens bien. Reprends doucement après." },
    { k: [/(regles|menstru|cycle)/], a: "Tu peux t'entraîner pendant tes règles si tu te sens bien. Les jours difficiles, choisis du Pilates, des étirements ou une séance plus courte. Écoute ton corps." },
    { k: [/(enceinte|grossesse|post.?partum|accouch)/], a: "Pendant la grossesse et après l'accouchement, demande d'abord l'avis de ton médecin ou de ta sage-femme. La rééducation du périnée passe avant les abdos classiques." },
    { k: [/(age|vieux|vieille|ans).{0,30}(trop|commencer|reprendre)|trop (vieux|vieille|tard)/], a: "Il n'est jamais trop tard pour commencer ! Démarre au niveau débutant, augmente doucement, et demande l'avis de ton médecin si tu as un problème de santé." },
    { k: [/(\bseries?\b|repetition|combien de rep|nombre de rep|\btours?\b)/], a: "Dans Élan, chaque exercice dure un temps fixe : fais le maximum de répétitions propres pendant ce temps. Quand c'est facile, je rajoute des tours ou des variantes plus dures." },
    { k: [/(gainage|planche).{0,20}(combien|temps|longtemps|tenir)|tenir.{0,15}(gainage|planche)/], a: "En gainage, la qualité passe avant la durée : dos plat, fessiers serrés, respiration calme. Commence par 3 fois 20 s et ajoute 5 à 10 s chaque semaine." },
    { pri: true, k: [/(premiere|1ere|ma 1) traction|reussir.{0,20}traction|traction.{0,20}(arrive|reussir|apprendre)|(arrive|reussir|apprendre).{0,30}traction/], a: "Pour ta première traction : suspends-toi à la barre (20 à 30 s), fais des tractions australiennes sous une table, puis des négatives (tu sautes en haut et tu descends le plus lentement possible). Compte quelques semaines." },
    { pri: true, k: [/(pompe).{0,30}(arrive|reussir|apprendre|progresser|nul)|(arrive|reussir|apprendre|progresser).{0,30}pompe/], a: "Pour progresser en pompes : commence les mains sur une table ou un banc, puis sur les genoux, puis normales. Garde le corps bien droit et descends lentement." },
    { k: [/(mal au dos|dos fragile|lombaire|posture|mal aux reins)/], a: "Pour protéger ton dos : renforce le gainage et les fessiers, évite d'arrondir le dos en soulevant, et lève-toi souvent si tu es assis toute la journée. Dis-moi « j'ai mal au dos » et j'évite les exercices à risque. Si la douleur descend dans la jambe, consulte." },
    { k: [/(genou).{0,30}(craque|douleur|mal|proteger)|craque/], a: "Les craquements sans douleur sont souvent sans gravité. Pour protéger tes genoux : le genou reste dans l'axe du pied, ne dépasse pas trop les orteils, et renforce cuisses et fessiers. Si ça fait mal, dis-le-moi et j'enlève les sauts et les fentes." },
    { k: [/(\bmarcher\b|\bla marche\b|pas par jour|10 ?000 pas)/], a: "La marche est excellente : vise 7 000 à 10 000 pas par jour. C'est la meilleure activité pour les jours de repos." },
    { k: [/(hiit|tabata|fractionne)/], a: "Le HIIT alterne des efforts très intenses et de courtes pauses : c'est court, ça brûle des calories et ça améliore le cardio. 2 séances par semaine suffisent, pas tous les jours." },
    { k: [/pilates/], a: "Le Pilates renforce les muscles profonds (abdos, dos, fessiers), améliore la posture et la souplesse, en douceur. Idéal pour débuter, pour le dos ou en complément d'autres séances." },
    { k: [/(callisth|street ?work)/], a: "La callisthénie, c'est la musculation au poids du corps avec des figures (tractions, dips, gainages avancés). On progresse par étapes : la technique d'abord, puis les variantes plus dures." },
    { k: [/(charge|quel poids|combien de kilo|haltere).{0,30}(choisir|prendre|utiliser|lourd)/], a: "Choisis une charge avec laquelle les 2 ou 3 dernières répétitions sont difficiles mais propres. Si tu perds la technique, c'est trop lourd. Je t'indique une charge conseillée quand tu as du matériel." },
    { k: [/(muscle|prise de masse).{0,30}(maison|sans materiel|poids du corps)|sans materiel.{0,20}muscle/], a: "Oui, on peut prendre du muscle au poids du corps : il faut des variantes de plus en plus dures, des séances régulières, assez de protéines et un léger surplus de calories." },
    { k: [/(se muscler|prendre du muscle|developper).{0,30}(vite|rapidement|combien)/], a: "On gagne en moyenne 0,5 à 1 kg de muscle par mois au début, moins ensuite. Il faut s'entraîner 3 à 4 fois par semaine, manger assez de protéines et bien dormir." },
    { k: [/(transpir|suer)/], a: "Transpirer refroidit le corps : ça ne veut pas dire qu'on brûle plus de graisse. Bois pour compenser ce que tu perds." },
    { k: [/(meilleur moment|quelle heure|quel moment|matin ou (le )?soir|soir ou (le )?matin).{0,40}(entrain|seance|sport|muscu)?/], a: "Le meilleur moment, c'est celui où tu peux t'entraîner régulièrement. Le matin aide à ne pas reporter, le soir on est souvent plus fort. Évite juste l'intense juste avant de dormir." },
    // ——— nutrition
    { k: [/(source|ou trouver|aliment|riche).{0,25}proteine|proteine.{0,25}(source|ou trouver|aliment|vegetal|vege)/], a: "Bonnes sources de protéines : œufs, poulet, poisson, thon, skyr ou fromage blanc, lentilles, pois chiches, tofu, tempeh, edamame. Mets-en à chaque repas." },
    { k: [/(combien|quantite).{0,25}proteine|proteine.{0,25}(combien|par kilo|par jour)/], a: "En général 1,2 à 2 g de protéines par kilo de poids par jour quand on s'entraîne : plus en sèche ou en prise de masse. Ton coach diététique calcule ta quantité exacte." },
    { k: [/(glucide|feculent|pate|riz|pain).{0,25}(soir|grossir|eviter|mauvais)|(soir).{0,25}(glucide|feculent|pate)/], a: "Les féculents ne font pas grossir le soir : c'est le total de la journée qui compte. Ils donnent l'énergie pour tes séances. Préfère les versions complètes, et ajuste la portion à ton objectif." },
    { k: [/(sucre|sucreries|bonbon|chocolat|gateau|dessert)/], a: "Le sucre n'est pas interdit : garde-le pour le plaisir, en petite quantité, plutôt après un repas. Pour l'envie de sucré : fruit, yaourt avec un carré de chocolat noir, ou un thé." },
    { k: [/(alcool|biere|vin|soiree)/], a: "L'alcool apporte beaucoup de calories (une bière ≈ 150 kcal) et gêne la récupération et le sommeil. Si tu bois, garde ça occasionnel et bois de l'eau à côté." },
    { k: [/\b(cafe|cafeine|the)\b/], a: "Le café avant une séance peut aider (énergie, concentration). Évite-le après 15 h si tu dors mal, et pas plus de 3 à 4 tasses par jour." },
    { k: [/(petit dej|petit dejeuner|sauter.{0,10}repas|matin rien)/], a: "Le petit-déjeuner n'est pas obligatoire, mais s'il t'aide à éviter les fringales, garde-le, avec des protéines (œufs, skyr, fromage blanc). Tu peux passer à 3 repas dans les réglages du coach diététique." },
    { k: [/(jeune intermittent|jeune|16.?8)/], a: "Le jeûne intermittent n'est pas magique : il marche s'il t'aide à manger un peu moins sur la journée. Il n'est pas conseillé aux mineurs, aux femmes enceintes ni en cas de trouble alimentaire." },
    { k: [/(collation|grignot|entre les repas|gouter)/], a: "Une collation est utile si tu as faim ou une séance à venir : fruit + yaourt, poignée d'amandes, skyr, tartine. Évite de grignoter devant un écran sans faim." },
    { k: [/\b(avant|pre)\b.{0,15}(seance|entrainement|sport)|manger avant/], a: "Avant une séance : un repas normal 2 à 3 h avant, ou une petite collation 1 h avant (banane, yaourt, compote). Rien de trop gras ni trop copieux." },
    { k: [/\b(apres|post)\b.{0,15}(seance|entrainement|sport)|manger apres|recuperation/], a: "Après la séance : des protéines et des glucides dans les 2 heures (par exemple un smoothie banane-skyr, ou ton repas suivant). Et de l'eau." },
    { k: [/\b(sel|sodium|sale)\b/], a: "Le sel : modère les plats tout prêts, les charcuteries et les chips. Si tu transpires beaucoup pendant le sport, un peu de sel dans les repas est normal." },
    { k: [/(fibre|transit|constip|ballonn)/], a: "Pour un bon transit : des légumes, des fruits, des céréales complètes et des légumineuses, avec assez d'eau. Si tu es ballonné, augmente les fibres petit à petit." },
    { k: [/(complement|whey|creatine|vitamine|bcaa|bruleur)/], a: "Les compléments ne sont pas nécessaires : une alimentation variée suffit. La whey n'est qu'une protéine de lait en poudre, pratique mais pas obligatoire. Pour tout complément, demande l'avis d'un médecin ou d'un pharmacien." },
    { k: [/(fast.?food|mcdo|burger|pizza|restaurant|kebab|resto)/], a: "Au restaurant ou au fast-food : choisis une source de protéines, ajoute des légumes, évite les doubles portions de frites et les sodas. Un repas plaisir de temps en temps ne casse pas ton programme." },
    { k: [/(cheat|craquage|j ai craque|ecart)/], a: "Un écart, ça arrive : pas de culpabilité et pas de compensation extrême. Reprends simplement ton programme au repas suivant, c'est la moyenne de la semaine qui compte." },
    { k: [/(faim le soir|faim la nuit|fringale)/], a: "Contre la faim du soir : un vrai dîner avec protéines et légumes, un goûter si le dîner est tard, et une tisane après. Dors assez : le manque de sommeil augmente la faim." },
    { k: [/(bon gras|lipide|graisse|huile|omega)/], a: "Les bonnes graisses sont essentielles : huile d'olive ou de colza, avocat, noix, poissons gras (saumon, sardine) 2 fois par semaine. Limite les fritures et les biscuits." },
    { k: [/(legume|fruit).{0,25}(combien|par jour|portion)|5 fruits/], a: "Vise au moins 5 portions de fruits et légumes par jour : la moitié de ton assiette en légumes au déjeuner et au dîner, et 1 à 2 fruits." },
    { k: [/(batch|preparer.{0,15}(avance|repas)|meal prep|gagner du temps)/], a: "Astuce gain de temps : le dimanche, cuis une grosse portion de féculents, une source de protéines et des légumes, et garde-les 3 jours au frigo. La liste de courses est dans l'onglet Repas." },
    { k: [/(budget|pas cher|economi|argent)/], a: "Manger sain sans se ruiner : œufs, lentilles, pois chiches, flocons d'avoine, riz, légumes surgelés, thon en boîte, fruits de saison. Les surgelés nature sont aussi bons que les frais." },
    { k: [/(seche).{0,20}(c est quoi|comment|explique|ca marche)|(c est quoi|comment|explique).{0,25}seche/], a: "Une sèche, c'est perdre de la graisse en gardant ses muscles : un petit déficit de calories (environ 15 %), beaucoup de protéines et de la musculation. Elle dure 8 à 12 semaines au maximum." },
    { k: [/(prise de masse).{0,20}(c est quoi|comment|explique|ca marche)|(c est quoi|comment|explique).{0,25}prise de masse/], a: "Une prise de masse, c'est manger un peu plus que tes besoins (+10 % environ) avec assez de protéines et des séances de renforcement, pour construire du muscle sans prendre trop de gras." },
    { k: [/(peser|pesee|balance)/], a: "Pèse-toi le matin à jeun, après être passé aux toilettes, toujours dans les mêmes conditions, une fois par semaine. Le poids varie de 1 à 2 kg selon l'eau : regarde la tendance." },
    { k: [/(\beau\b|\bboire\b|hydrat)/], a: "Bois régulièrement dans la journée, environ 30 à 35 ml par kilo, plus les jours de séance. Une urine claire est un bon signe. Tu peux noter tes verres dans l'onglet Repas 💧" },
    { k: [/(vegetarien|vegan|vegetalien).{0,30}(proteine|muscle|carence|possible)/], a: "On peut très bien s'entraîner végétarien ou végétalien : combine légumineuses et céréales, ajoute tofu, tempeh, edamame et graines. En végétalien, la vitamine B12 est indispensable : parles-en à un médecin ou un pharmacien." },
    { k: [/(anorex|boulimi|trouble alimentaire|je me fais vomir|je mange plus rien|culpabilise de manger)/], a: "Ce que tu ressens compte, et tu n'es pas seul·e. Parles-en à ton médecin ou à une personne de confiance. En France, tu peux joindre l'association Fédération Anorexie Boulimie au 0 810 037 037. Ta santé passe avant tout objectif." },
    // ——— conversation
    { k: [/^ ?(salut|bonjour|hello|coucou|bonsoir|yo|hey)\b/], a: () => `Salut${store.profile.name ? " " + store.profile.name : ""} 👋 Pose-moi une question ou dis-moi ce que tu veux changer.` },
    { k: [/\b(merci|thanks|top|super|genial|parfait)\b/], a: "Avec plaisir 😊 Je suis là si tu as besoin." },
    { k: [/(ca va|comment vas tu|tu vas bien)/], a: "Toujours en forme 💪 Et toi, comment tu te sens aujourd'hui ?" },
    { k: [/(qui es tu|t es qui|tu es qui|tu es une ia|t es un robot|es tu humain)/], a: "Je suis ton coach dans Élan. Je fonctionne directement dans l'appli, sans internet : je connais ton programme et ton profil, et je réponds aux questions les plus courantes sur le sport et l'alimentation." },
    { k: [/(\baide moi\b|^ ?aide ?$|que peux tu|tu sais faire|quoi te demander|\bexemples?\b)/], a: "Tu peux me demander par exemple : « comment faire des pompes », « par quoi remplacer les fentes », « combien de calories dans le riz », « c'est quoi ma prochaine séance », « mes calories du jour », « que manger avant le sport », « 4 fois par semaine », « plus difficile »…" },
  ];

  function answer(raw) {
    const t = N(raw);
    const q = ASK.test(t);
    const kb = (only) => {
      let best = null, bs = 0;
      for (const e of KB) {
        if ((only && !e.pri) || !e.k[0].test(t)) continue;
        const s = e.k.filter((re) => re.test(t)).length;
        if (s > bs) { best = e; bs = s; }
      }
      return best && { lines: [typeof best.a === "function" ? best.a() : best.a], q };
    };
    const pri = kb(true);
    if (pri) return pri;
    // 1. un exercice précis
    const ex = findExercise(t);
    if (ex) { const r = exerciseAnswer(t, ex); if (r) return r; }
    // 2. tes données
    const me = personal(t);
    if (me) return { lines: me, q: true };
    // 3. un aliment (calories, protéines…)
    if (/(calorie|kcal|proteine|glucide|lipide|gras|nutrition|valeur|apport|combien)/.test(t)) {
      const f = findFood(t);
      if (f) return { lines: foodAnswer(f), q: true };
    }
    // 4. questions fréquentes
    return kb(false);
  }

  return { answer, N };
})();
