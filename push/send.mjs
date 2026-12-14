// Élan — envoie les notifications prévues (lancé par GitHub Actions toutes les 15 minutes).
// Le secret ELAN_PUSH contient, encodé en base64 : { pub, priv, sub, tz, rem: { days, time, weigh, weighDay (0 = lundi), weighTime, water } }
import webpush from "web-push";
import fs from "node:fs";

const STATE = "push-state/state.json";
const raw = process.env.ELAN_PUSH;
if (!raw) { console.log("Pas de secret ELAN_PUSH : rien à envoyer."); process.exit(0); }
let cfg;
try { cfg = JSON.parse(Buffer.from(raw.trim(), "base64").toString("utf8")); }
catch { console.log("Le secret ELAN_PUSH est illisible : recopie le code depuis l'appli."); process.exit(1); }

webpush.setVapidDetails("https://lubinfriess76-del.github.io/Elan/", cfg.pub, cfg.priv);

let state = {};
try { state = JSON.parse(fs.readFileSync(STATE, "utf8")); } catch {}
const now = new Date();
// on rattrape au plus 75 minutes (les lancements programmés de GitHub peuvent avoir du retard)
const from = new Date(Math.max(state.last ? Date.parse(state.last) : now - 20 * 60e3, now - 75 * 60e3));

// heure locale de l'utilisateur
const tz = cfg.tz || "Europe/Paris";
const local = (d) => {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: tz, weekday: "short", hour: "2-digit", minute: "2-digit", year: "numeric", month: "2-digit", day: "2-digit", hourCycle: "h23" }).formatToParts(d).map((x) => [x.type, x.value]));
  return { wd: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(p.weekday), hm: `${p.hour}:${p.minute}`, day: `${p.year}-${p.month}-${p.day}` };
};
const R = cfg.rem || {};
const due = [];
const sendKey = (id, l) => `${id}|${l.day}`;
// on avance minute par minute entre le dernier passage et maintenant
for (let t = from.getTime() + 60e3; t <= now.getTime(); t += 60e3) {
  const l = local(new Date(t));
  if (R.days && R.days.includes(l.wd) && l.hm === R.time) due.push({ k: sendKey("seance", l), title: "🏋️ C'est l'heure de ta séance", body: "Ton coach t'attend : ouvre Élan et touche Commencer." });
  if (R.weigh && l.wd === (R.weighDay ?? 0) && l.hm === (R.weighTime || "08:00")) due.push({ k: sendKey("pesee", l), title: "⚖️ C'est le jour de la pesée", body: "Pèse-toi à jeun et note ton poids : le coach ajuste ton plan." });
  if (R.water && ["10:30", "15:00", "17:30"].includes(l.hm)) due.push({ k: sendKey("eau" + l.hm, l), title: "💧 Un verre d'eau ?", body: "Bois un verre et note-le dans Élan." });
}
const sent = state.sent || {};
const subId = (cfg.sub && cfg.sub.endpoint || "").slice(-24);
if (state.sub !== subId) due.unshift({ k: "welcome|" + subId, title: "✅ Notifications activées", body: "Élan te préviendra pour tes séances, ta pesée et l'eau." });

for (const n of due) {
  if (sent[n.k]) continue;
  try {
    await webpush.sendNotification(cfg.sub, JSON.stringify({ title: n.title, body: n.body, tag: n.k.split("|")[0] }), { TTL: 3600 });
    sent[n.k] = now.toISOString(); console.log("Envoyée :", n.k);
  } catch (e) {
    console.log("Échec :", n.k, e.statusCode || e.message);
    if (e.statusCode === 404 || e.statusCode === 410) { console.log("Abonnement expiré : réactive les notifications dans l'appli et recopie le code."); break; }
  }
}
// on oublie les envois de plus de 3 jours
for (const [k, v] of Object.entries(sent)) if (now - Date.parse(v) > 3 * 864e5) delete sent[k];
fs.mkdirSync("push-state", { recursive: true });
fs.writeFileSync(STATE, JSON.stringify({ last: now.toISOString(), sub: sent["welcome|" + subId] ? subId : state.sub, sent }));
