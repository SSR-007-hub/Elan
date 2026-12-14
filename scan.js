/* Élan — scanner de code-barres (appareil photo) + fiche produit Open Food Facts. */
const Scan = (() => {
  let reader = null, stream = null, busy = false;
  const loadLib = () => new Promise((ok, ko) => {
    if (window.ZXing) return ok();
    const s = document.createElement("script"); s.src = "lib/zxing.min.js"; s.onload = ok; s.onerror = ko; document.head.appendChild(s);
  });
  async function product(code) {
    const url = `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=code,product_name,product_name_fr,brands,nutriments,serving_quantity`;
    for (let i = 0; i < 2; i++) {
      try {
        const r = await fetch(url); if (r.status === 404) return false; if (!r.ok) throw 0;
        const d = await r.json(); if (!d.product || d.status === 0) return false;
        const p = d.product, nu = p.nutriments || {}, k = nu["energy-kcal_100g"] ?? (nu.energy_100g ? nu.energy_100g / 4.184 : null);
        const name = (p.product_name_fr || p.product_name || "").trim();
        if (!name || k == null) return false;
        return { type: "off", id: p.code, n: name + (p.brands ? ` · ${p.brands.split(",")[0]}` : ""), k100: +k, p100: +(nu.proteins_100g || 0), c100: +(nu.carbohydrates_100g || 0), f100: +(nu.fat_100g || 0), serving: +p.serving_quantity || null, emo: "🛒" };
      } catch { await new Promise((ok) => setTimeout(ok, 700)); }
    }
    return null;
  }
  function stop() {
    try { reader && reader.reset(); } catch {}
    if (stream) stream.getTracks().forEach((t) => t.stop());
    reader = null; stream = null; busy = false;
    const o = $("#scan"); if (o) o.classList.remove("on");
  }
  async function found(code) {
    if (busy) return; busy = true;
    if (navigator.vibrate) navigator.vibrate(40);
    $("#scan-msg").textContent = `Code ${code} : recherche du produit…`;
    const p = await product(code);
    if (p) { stop(); fd.pick = p; fd.grams = null; fd.mult = 1; renderFood(); return; }
    $("#scan-msg").textContent = p === null ? "Pas de connexion : impossible de chercher le produit." : `Produit inconnu (${code}). Tu peux le chercher par son nom.`;
    setTimeout(() => (busy = false), 2200);
  }
  async function start() {
    let o = $("#scan");
    if (!o) {
      o = document.createElement("div"); o.id = "scan";
      o.innerHTML = `<video id="scan-v" playsinline muted></video><div class="scan-frame"><i></i></div>
        <div class="scan-ui"><p id="scan-msg">Vise le code-barres du produit</p><button class="btn-small ghost" id="scan-close">Fermer</button></div>`;
      document.body.appendChild(o);
      o.addEventListener("click", (e) => { if (e.target.id === "scan-close") stop(); });
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return alert("L'appareil photo n'est pas disponible ici.");
    o.classList.add("on"); $("#scan-msg").textContent = "Ouverture de l'appareil photo…";
    try {
      const v = $("#scan-v");
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" }, width: { ideal: 1280 } }, audio: false });
      v.srcObject = stream; await v.play();
      $("#scan-msg").textContent = "Vise le code-barres du produit";
      if ("BarcodeDetector" in window) {
        const det = new BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e"] });
        const loop = async () => {
          if (!stream) return;
          try { const r = await det.detect(v); if (r[0]) found(r[0].rawValue); } catch {}
          setTimeout(loop, 250);
        };
        return loop();
      }
      await loadLib();
      const hints = new Map(); hints.set(ZXing.DecodeHintType.POSSIBLE_FORMATS, [ZXing.BarcodeFormat.EAN_13, ZXing.BarcodeFormat.EAN_8, ZXing.BarcodeFormat.UPC_A, ZXing.BarcodeFormat.UPC_E]);
      reader = new ZXing.BrowserMultiFormatReader(hints, 300);
      reader.decodeFromStream(stream, v, (res) => { if (res) found(res.getText()); });
    } catch (e) {
      $("#scan-msg").textContent = e && e.name === "NotAllowedError" ? "Accès à l'appareil photo refusé. Autorise-le dans Réglages › Safari › Appareil photo." : "Impossible d'ouvrir l'appareil photo.";
    }
  }
  return { start, stop, product };
})();
document.addEventListener("click", (e) => { if (e.target.closest("#fd-scan")) Scan.start(); });
