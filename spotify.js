/* Élan — connexion à Spotify (sans serveur, méthode officielle « PKCE »).
   Tu peux coller ton Client ID ici, ou directement dans l'application (Musique → Configurer). */
const SPOTIFY_CLIENT_ID = "";

const SP_SCOPES = "user-read-private playlist-read-private playlist-read-collaborative user-read-playback-state user-modify-playback-state user-read-currently-playing";
const SP_REDIRECT = location.origin + location.pathname;

store.spotify = Object.assign({ clientId: "", tok: null, user: null, selected: null }, store.spotify || {});

function b64url(buf) {
  return btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

const sp = {
  cid() { return (SPOTIFY_CLIENT_ID || store.spotify.clientId || "").trim(); },
  connected() { const t = store.spotify && store.spotify.tok; return !!(t && t.refresh); },
  premium() { return !!(store.spotify.user && store.spotify.user.premium); },

  async login() {
    const verifier = b64url(crypto.getRandomValues(new Uint8Array(48)));
    const challenge = b64url(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)));
    const state = b64url(crypto.getRandomValues(new Uint8Array(12)));
    localStorage.setItem("elan.pkce", JSON.stringify({ verifier, state }));
    location.href = "https://accounts.spotify.com/authorize?" + new URLSearchParams({
      response_type: "code", client_id: this.cid(), scope: SP_SCOPES, redirect_uri: SP_REDIRECT,
      code_challenge_method: "S256", code_challenge: challenge, state,
    });
  },

  /* Retour de la page de connexion Spotify : on échange le code contre un jeton */
  async callback() {
    const q = new URLSearchParams(location.search);
    if (!q.has("code") && !q.has("error")) return;
    history.replaceState(null, "", SP_REDIRECT);
    if (q.has("error")) { alert("Connexion Spotify annulée."); return; }
    const saved = JSON.parse(localStorage.getItem("elan.pkce") || "null");
    localStorage.removeItem("elan.pkce");
    if (!saved || saved.state !== q.get("state")) { alert("La connexion Spotify a été interrompue. Réessaie depuis l'application."); return; }
    try {
      const j = await this.tokenRequest({
        grant_type: "authorization_code", code: q.get("code"), redirect_uri: SP_REDIRECT,
        client_id: this.cid(), code_verifier: saved.verifier,
      });
      this.saveTok(j);
      const me = await this.api("/me");
      store.spotify.user = { name: me.display_name || me.id, premium: me.product === "premium" };
      save();
      openSheet("sheet-spotify");
    } catch (e) {
      alert("Spotify a refusé la connexion. Vérifie le Client ID et l'adresse de redirection dans ton tableau de bord Spotify.");
    }
  },

  async tokenRequest(params) {
    const r = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(params),
    });
    if (!r.ok) throw new Error("token " + r.status);
    return r.json();
  },
  saveTok(j) {
    store.spotify.tok = {
      access: j.access_token,
      refresh: j.refresh_token || (store.spotify.tok && store.spotify.tok.refresh),
      exp: Date.now() + j.expires_in * 1000,
    };
    save();
  },
  async token() {
    const t = store.spotify.tok;
    if (!t) throw Object.assign(new Error("déconnecté"), { status: 401 });
    if (t.exp - 60000 > Date.now()) return t.access;
    try {
      this.saveTok(await this.tokenRequest({ grant_type: "refresh_token", refresh_token: t.refresh, client_id: this.cid() }));
    } catch (e) { this.logout(); throw Object.assign(new Error("session expirée"), { status: 401 }); }
    return store.spotify.tok.access;
  },
  async api(path, { method = "GET", body } = {}) {
    const headers = { Authorization: "Bearer " + (await this.token()) };
    if (body) headers["Content-Type"] = "application/json";
    const r = await fetch("https://api.spotify.com/v1" + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
    if (r.status === 204 || r.status === 202) return null;
    const txt = await r.text();
    let j = null; try { j = txt ? JSON.parse(txt) : null; } catch {}
    if (!r.ok) throw Object.assign(new Error((j && j.error && j.error.message) || r.status), { status: r.status, reason: j && j.error && j.error.reason });
    return j;
  },
  logout() { store.spotify.tok = null; store.spotify.user = null; save(); },
};

/* Ouvre l'app Spotify (sur une playlist si possible) */
function openSpotifyApp(uri) {
  const web = uri ? "https://open.spotify.com/" + uri.split(":").slice(1).join("/") : "https://open.spotify.com";
  const t = setTimeout(() => window.open(web, "_blank"), 1500);
  document.addEventListener("visibilitychange", () => clearTimeout(t), { once: true });
  location.href = uri || "spotify:";
}

/* ---------- Lecture (compte Premium) ---------- */
async function spPlayer() {
  try { return await sp.api("/me/player"); } catch { return null; }
}
async function spControl(action) {
  const map = { play: ["PUT", "/me/player/play"], pause: ["PUT", "/me/player/pause"], next: ["POST", "/me/player/next"], prev: ["POST", "/me/player/previous"] };
  const [method, path] = map[action];
  try { await sp.api(path, { method }); } catch (e) { return spError(e); }
  setTimeout(refreshMusic, 600);
}
function spError(e) {
  if (e.status === 404 || e.reason === "NO_ACTIVE_DEVICE") {
    if (confirm("Spotify n'est ouvert sur aucun appareil. Ouvrir Spotify maintenant ?\n(Lance un morceau, puis reviens dans Élan.)")) openSpotifyApp(store.spotify.selected && store.spotify.selected.uri);
  } else if (e.status === 403) {
    alert("Spotify ne permet de piloter la musique depuis une autre app qu'avec un compte Premium. Je t'ouvre Spotify à la place.");
    openSpotifyApp(store.spotify.selected && store.spotify.selected.uri);
  } else if (e.status === 401) {
    alert("Ta connexion Spotify a expiré, reconnecte-toi.");
    renderSpotify();
  }
}
async function playPlaylist(pl) {
  store.spotify.selected = pl; save();
  if (!sp.premium()) return openSpotifyApp(pl.uri);
  try {
    await sp.api("/me/player/play", { method: "PUT", body: { context_uri: pl.uri } });
    setTimeout(refreshMusic, 800);
  } catch (e) { spError(e); }
  renderPlaylists();
}

/* ---------- Feuille « Musique » ---------- */
let spPlaylists = null;
function renderSpotify() {
  const body = $("#sp-body");
  if (!sp.cid()) {
    body.innerHTML = `
      <p>Connecte ton compte Spotify pour retrouver <b>tes playlists</b> ici et contrôler ta musique pendant la séance.</p>
      <div class="setup">
        <p class="label">Première fois : configuration (2 min, gratuit)</p>
        <ol>
          <li>Va sur <a href="https://developer.spotify.com/dashboard" target="_blank" rel="noopener">developer.spotify.com/dashboard</a> et connecte-toi avec ton compte Spotify.</li>
          <li>Appuie sur <b>Create app</b>. Nom : <i>Élan</i>, description : ce que tu veux.</li>
          <li>Dans <b>Redirect URI</b>, colle cette adresse :
            <div class="row copy"><input readonly value="${esc(SP_REDIRECT)}" id="sp-redir"><button class="btn-small" id="sp-copy">Copier</button></div></li>
          <li>Coche <b>Web API</b>, accepte les conditions et enregistre.</li>
          <li>Copie le <b>Client ID</b> affiché et colle-le ici :
            <div class="row"><input id="sp-cid" placeholder="Client ID" autocomplete="off"><button class="btn-small" id="sp-cid-ok">OK</button></div></li>
        </ol>
        ${/^https:/.test(location.protocol) ? "" : `<p class="hint">⚠️ Fais cette étape depuis l'adresse en ligne de l'app (https://…), pas depuis le PC.</p>`}
      </div>
      <button class="btn-spotify" id="sp-open">Ouvrir Spotify</button>`;
    $("#sp-copy").onclick = () => { navigator.clipboard?.writeText(SP_REDIRECT); $("#sp-copy").textContent = "Copié ✓"; };
    $("#sp-cid-ok").onclick = () => {
      const v = $("#sp-cid").value.trim();
      if (!/^[0-9a-f]{32}$/i.test(v)) { alert("Le Client ID fait 32 caractères (chiffres et lettres de a à f)."); return; }
      store.spotify.clientId = v; save(); renderSpotify();
    };
    $("#sp-open").onclick = () => openSpotifyApp();
    return;
  }
  if (!sp.connected()) {
    body.innerHTML = `
      <p>Connecte ton compte pour retrouver tes playlists et contrôler ta musique pendant la séance.</p>
      <button class="btn-spotify" id="sp-login">Se connecter à Spotify</button>
      <button class="btn-link" id="sp-reset">Changer de Client ID</button>`;
    $("#sp-login").onclick = () => sp.login();
    $("#sp-reset").onclick = () => { store.spotify.clientId = ""; save(); renderSpotify(); };
    return;
  }
  const u = store.spotify.user || {};
  body.innerHTML = `
    <div class="sp-user"><span>Connecté : <b>${esc(u.name || "toi")}</b> · ${u.premium ? "Premium ✨" : "compte gratuit"}</span>
      <button class="btn-link" id="sp-logout">Déconnexion</button></div>
    <div id="sp-now"></div>
    ${u.premium ? "" : `<p class="hint">Avec un compte gratuit, Spotify ne laisse pas les autres apps piloter la musique : touche une playlist pour l'ouvrir dans Spotify, lance-la, puis reviens. Elle continue pendant la séance.</p>`}
    <p class="label">Tes playlists</p>
    <div class="sp-list" id="sp-list"><p class="hint">Chargement…</p></div>`;
  $("#sp-logout").onclick = () => { sp.logout(); spPlaylists = null; renderSpotify(); refreshMusic(); };
  refreshMusic();
  loadPlaylists();
}
async function loadPlaylists() {
  try {
    if (!spPlaylists) {
      const j = await sp.api("/me/playlists?limit=50");
      spPlaylists = (j.items || []).filter(Boolean).map((p) => ({
        uri: p.uri, name: p.name, img: p.images && p.images.length ? p.images[p.images.length - 1].url : "",
        count: (p.tracks && p.tracks.total) || (p.items && p.items.total) || 0,
      }));
    }
    renderPlaylists();
  } catch (e) {
    if ($("#sp-list")) $("#sp-list").innerHTML = `<p class="hint">Impossible de charger tes playlists (${esc(e.message)}).</p>`;
    if (e.status === 401) renderSpotify();
  }
}
function renderPlaylists() {
  const el = $("#sp-list");
  if (!el || !spPlaylists) return;
  if (!spPlaylists.length) { el.innerHTML = `<p class="hint">Aucune playlist trouvée sur ton compte.</p>`; return; }
  const sel = store.spotify.selected && store.spotify.selected.uri;
  el.innerHTML = spPlaylists.map((p, i) => `
    <button class="sp-pl ${p.uri === sel ? "on" : ""}" data-i="${i}">
      <span class="sp-img" ${p.img ? `style="background-image:url('${esc(p.img)}')"` : ""}></span>
      <span class="sp-name"><b>${esc(p.name)}</b><small>${p.count ? p.count + " titres" : ""}${p.uri === sel ? " · ta playlist sport" : ""}</small></span>
      <span class="sp-go">${p.uri === sel ? "♫" : "▶"}</span>
    </button>`).join("");
  el.onclick = (e) => { const b = e.target.closest("[data-i]"); if (b) playPlaylist(spPlaylists[+b.dataset.i]); };
}

/* ---------- Mini lecteur (feuille + écran de séance) ---------- */
let musicTimer = null;
async function refreshMusic() {
  const strip = $("#p-music");
  const nowEl = $("#sp-now");
  if (!sp.connected() || !sp.premium()) { strip.classList.add("hidden"); if (nowEl) nowEl.innerHTML = ""; return; }
  const st = await spPlayer();
  const item = st && st.item;
  const playing = !!(st && st.is_playing);
  spLastPlaying = playing;
  const title = item ? item.name : "Rien en cours";
  const artist = item ? ((item.artists || []).map((a) => a.name).join(", ") || (item.show && item.show.name) || "") : "Ouvre Spotify et lance un son";
  const imgs = item && (item.album ? item.album.images : item.images);
  const art = imgs && imgs.length ? imgs[imgs.length - 1].url : "";
  const html = () => `
    <span class="pm-art" ${art ? `style="background-image:url('${esc(art)}')"` : ""}></span>
    <span class="pm-txt"><b>${esc(title)}</b><small>${esc(artist)}</small></span>
    <button data-sp="prev" aria-label="Précédent">⏮</button>
    <button data-sp="${playing ? "pause" : "play"}" class="pm-main" aria-label="Lecture">${playing ? "❚❚" : "▶"}</button>
    <button data-sp="next" aria-label="Suivant">⏭</button>`;
  strip.innerHTML = html();
  strip.classList.remove("hidden");
  if (nowEl) nowEl.innerHTML = `<div class="p-music in-sheet">${html()}</div>`;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-sp]");
  if (b) spControl(b.dataset.sp);
});
function musicSessionStart() {
  refreshMusic();
  clearInterval(musicTimer);
  musicTimer = setInterval(refreshMusic, 10000);
}
function musicSessionStop() { clearInterval(musicTimer); }

/* ---------- La musique reste prioritaire ----------
   Si iOS met Spotify en pause pendant que le coach parle, on la relance tout de suite après
   (compte Premium connecté : c'est le seul cas où une autre app peut relancer Spotify). */
let spLastPlaying = false, spWasPlaying = false, spGuardAt = 0;
function musicBeforeSpeech() { spWasPlaying = spLastPlaying; }
function musicAfterSpeech() {
  if (!RUN || !spWasPlaying || !sp.connected() || !sp.premium()) return;
  setTimeout(async () => {
    if (Date.now() - spGuardAt < 4000) return;
    const st = await spPlayer();
    if (st && st.item && !st.is_playing) {
      spGuardAt = Date.now();
      try { await sp.api("/me/player/play", { method: "PUT" }); } catch {}
      setTimeout(refreshMusic, 700);
    }
  }, 800);
}

sp.callback();
