// Commun à toutes les pages : installation sur l'écran d'accueil, et « cet agent a servi aujourd'hui » pour ne pas le rappeler.
// Ajouté par tremplin_page/construire.py : aucun agent n'a besoin de le connaître.
window.Appli = (() => {
  "use strict";
  const ici = document.currentScript, AGENT = ici.dataset.agent, NOM = ici.dataset.nom, RACINE = new URL(".", ici.src).href, SERVICE = ici.dataset.service;
  const lire = c => { try { return localStorage.getItem(c); } catch { return null; } };
  const ecrire = (c, v) => { try { localStorage.setItem(c, v); } catch {} };
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const installee = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const jour = (x = new Date()) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;

  // Sur iPhone, une appli installée garde ses pages seulement si elles sont dans son périmètre.
  if (ios && AGENT === "agents") document.querySelector('link[rel="manifest"]').href = "manifest-ios.webmanifest";
  const pret = "serviceWorker" in navigator ? navigator.serviceWorker.register(RACINE + "sw.js", { scope: RACINE }).then(() => navigator.serviceWorker.getRegistration(RACINE)).catch(() => null) : Promise.resolve(null);

  let invite = null; const suite = [];
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); invite = e; suite.forEach(f => f()); });
  addEventListener("appinstalled", () => { invite = null; suite.forEach(f => f()); });
  async function installer() { if (!invite) return false; const i = invite; invite = null; i.prompt(); const r = (await i.userChoice).outcome === "accepted"; suite.forEach(f => f()); return r; }

  // Jeton tiré de la clé de connexion : le service des rappels reconnaît Lika sans connaître le mot de passe.
  async function jeton() {
    const c = lire("t_cle"); if (!c) return null;
    const k = await crypto.subtle.importKey("raw", Uint8Array.from(atob(c), x => x.charCodeAt(0)), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    return [...new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode("rappels")))].map(x => x.toString(16).padStart(2, "0")).join("");
  }
  async function appeler(chemin, corps) {
    const r = await fetch(SERVICE + chemin, corps && { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...corps, jeton: await jeton() }), keepalive: true });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw Object.assign(new Error(j.erreur || "service"), { code: j.erreur, status: r.status }); return j;
  }

  // A-t-on travaillé aujourd'hui ? On lit seulement la copie de progression déjà sur l'appareil.
  function faitAujourdhui(id) {
    const j = jour();
    if (id === "tremplin") return lire("vu_tremplin") === j;
    if (id === "mails") { try { return JSON.parse(lire("pas_mails"))?.jour === j; } catch { return false; } }
    try {
      const l = JSON.parse(lire(id) || "{}").lecons || {};
      return Object.entries(l).some(([i, f]) => id === "langues" && i === "j-" + j ? f?.xp > 0 : f?.fait === j && !f.connu);
    } catch { return false; }
  }
  async function signaler() {
    if (AGENT === "tremplin" && lire("t_cle") && document.getElementById("app")?.hidden === false) ecrire("vu_tremplin", jour());
    if (AGENT === "agents" || !lire("t_cle") || lire("fait_dit_" + AGENT) === jour() || !faitAujourdhui(AGENT)) return;
    const j = jour(); ecrire("fait_dit_" + AGENT, j);
    try { await appeler("fait", { agent: AGENT }); } catch { if (lire("fait_dit_" + AGENT) === j) ecrire("fait_dit_" + AGENT, ""); }
  }
  setInterval(signaler, 60000); document.addEventListener("visibilitychange", signaler); setTimeout(signaler, 4000);

  // Petite invitation dans chaque agent, une seule fois, et seulement si l'installation est possible.
  function bandeau() {
    if (AGENT === "agents" || installee() || document.getElementById("appli-bandeau")) return;
    const voulu = new URLSearchParams(location.search).has("installer");
    if (!voulu && (lire("appli_non_" + AGENT) || !invite)) return;
    const b = document.createElement("aside"); b.id = "appli-bandeau"; b.setAttribute("aria-label", "Installer " + NOM);
    b.innerHTML = `<style>#appli-bandeau{position:fixed;z-index:50;left:12px;right:12px;bottom:calc(84px + env(safe-area-inset-bottom));max-width:430px;margin:auto;display:grid;grid-template-columns:48px 1fr;gap:10px 14px;align-items:center;background:#1b1b1f;color:#fff;border-radius:18px;padding:16px;font:500 16px/1.4 system-ui,sans-serif;box-shadow:0 12px 40px #0008}
#appli-bandeau img{width:48px;height:48px;border-radius:12px}#appli-bandeau p{margin:0}#appli-bandeau div{grid-column:1/-1;display:flex;gap:10px}#appli-bandeau button{flex:1;min-height:46px;border:0;border-radius:99px;font:inherit;font-weight:700;background:#fff;color:#0e0e10;cursor:pointer}#appli-bandeau button+button{background:#34343c;color:#fff}#appli-bandeau button:focus-visible{outline:3px solid #9fc6ff;outline-offset:2px}</style><img alt=""><p></p><div><button type="button">Installer</button><button type="button">Plus tard</button></div>`;
    b.querySelector("img").src = `${RACINE}icones/${AGENT}-192.png`;
    const p = b.querySelector("p"), [oui, non] = b.querySelectorAll("button");
    const dessiner = () => { oui.hidden = !invite; p.textContent = invite ? `Mets ${NOM} sur ton écran d'accueil.` : ios ? `Appuie sur Partager, puis sur « Sur l'écran d'accueil » pour ajouter ${NOM}.` : `Ouvre le menu du navigateur (⋮), puis « Installer » ou « Ajouter à l'écran d'accueil ».`; };
    dessiner(); suite.push(dessiner);
    oui.onclick = async () => { await installer(); b.remove(); };
    non.onclick = () => { ecrire("appli_non_" + AGENT, "1"); b.remove(); };
    document.body.append(b);
  }
  suite.push(bandeau);
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", bandeau); else bandeau();

  return { ios, installee, installer, possible: () => !!invite, quandChange: f => suite.push(f), pret, appeler, connectee: () => !!lire("t_cle"), faitAujourdhui, lire, ecrire };
})();
