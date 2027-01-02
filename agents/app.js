// Page « Mes agents » : ouvrir un agent, le poser sur l'écran d'accueil, choisir l'heure des rappels de cet appareil.
(() => {
"use strict";
const $ = s => document.querySelector(s);
const AGENTS = window.AGENTS.map(a => ({ id: a.id, nom: a.nom, dit: a.dit, lien: "../" + (a.dossier || "index.html"), c: a.couleur, i: a.encre, h: a.heure })); // liste.js vient de application/agents.json
const icone = id => `../icones/${id}-192.png`, avis = t => $("#avis").textContent = t;
$("#date").textContent = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });

function tuiles() {
  $("#tuiles").innerHTML = AGENTS.map(a => `<a class="tuile" href="${a.lien}" style="--c:${a.c};--i:${a.i}"><img src="${icone(a.id)}" alt=""><b>${a.nom}</b><span>${a.dit}</span>${Appli.faitAujourdhui(a.id) ? `<span class="ok">${a.id === "mails" || a.id === "tremplin" ? "Vu" : "Fait"} aujourd'hui</span>` : ""}</a>`).join("");
}

// ---- Petits pas du jour ----
// Chaque agent range les siens sur l'appareil : localStorage "pas_<agent>" = {"jour":"2027-01-01","pas":[{"t":"Texte court","lien":"#ancre","fait":false}]}
// Ils peuvent nommer une entreprise : ils ne partent jamais vers le service des rappels.
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
function pas() {
  const x = new Date(), jour = `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  const tous = AGENTS.flatMap(a => { try { const p = JSON.parse(Appli.lire("pas_" + a.id)); return p?.jour === jour ? p.pas.filter(y => y?.t).slice(0, 3).map(y => ({ ...y, a })) : []; } catch { return []; } });
  $("#pas").hidden = !tous.length;
  $("#pas-liste").innerHTML = tous.map(({ a, t, lien, fait }) => `<li${fait ? ' class="fait"' : ""}><a href="${a.lien}${/^#[\w-]+$/.test(lien || "") ? lien : ""}"><img src="${icone(a.id)}" alt="${a.nom}"><span>${esc(t)}</span>${fait ? "<b>Fait</b>" : ""}</a></li>`).join("");
}

// ---- Poser l'icône ----
function poser() {
  const s = $("#poser"), c = $("#poser-corps"), mobile = Appli.ios || /Android/.test(navigator.userAgent);
  s.hidden = Appli.ios && Appli.installee(); if (s.hidden) return;
  if (Appli.ios) { c.innerHTML = `<ol><li>Appuie sur <b>Partager</b> (le carré avec une flèche vers le haut).</li><li>Choisis <b>Sur l'écran d'accueil</b>, puis <b>Ajouter</b>.</li><li>Ouvre « Mes agents » depuis la nouvelle icône pour activer les rappels.</li></ol>`; return; }
  c.innerHTML = `${Appli.installee() ? "<p>« Mes agents » est installée. Tu peux aussi donner une icône à chaque agent.</p>" : Appli.possible() ? `<p>« Mes agents » réunit tout. Tu peux aussi donner une icône à chaque agent.</p><button id="inst">Installer Mes agents</button>` : `<p>Ouvre le menu du navigateur (⋮), puis « ${mobile ? "Ajouter à l'écran d'accueil" : "Installer la page en tant qu'application"} ». Tu peux aussi donner une icône à chaque agent.</p>`}
<div class="liens">${AGENTS.map(a => `<a href="${a.lien}?installer"><img src="${icone(a.id)}" alt="">${a.nom}</a>`).join("")}</div>`;
  if ($("#inst")) $("#inst").onclick = () => Appli.installer();
}

// ---- Rappels ----
const CLE = "rappels_heures", lireHeures = () => { try { return JSON.parse(Appli.lire(CLE)); } catch { return null; } };
const octets = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const abonnement = async () => (await Appli.pret)?.pushManager?.getSubscription() ?? null;
const erreur = e => avis(e?.code === "plein" ? "Trop d'appareils ont déjà des rappels. Arrête-les sur un ancien appareil." : e?.code === "acces" ? "Ta connexion a changé. Ouvre Atlas, entre ton mot de passe, puis reviens ici." : navigator.onLine ? "Le service des rappels ne répond pas. Réessaie dans un instant." : "Pas de connexion internet. Réessaie plus tard.");

async function activer() {
  const b = $("#activer"); b.disabled = true; avis("");
  try {
    // L'autorisation se demande d'abord : le navigateur l'exige juste après l'appui.
    const p = await Notification.requestPermission();
    if (p !== "granted") { await rappels(); if (p !== "denied") avis("Il faut appuyer sur « Autoriser » pour recevoir les rappels."); return; }
    if (!Appli.connectee()) { await Espace.ouvrir({ agent: "agents", nom: "Mes agents", acces: "../acces.bin" }); if (!Appli.connectee()) { avis("Coche « Rester connecté » pour recevoir des rappels sur cet appareil."); return; } }
    avis("Activation…");
    const reg = await Appli.pret; if (!reg) throw new Error("sw");
    const { cle } = await Appli.appeler("cle");
    const a = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: octets(cle) });
    const heures = lireHeures() || Object.fromEntries(AGENTS.map(x => [x.id, x.h]));
    await Appli.appeler("appareil", { abonnement: a.toJSON(), heures });
    Appli.ecrire(CLE, JSON.stringify(heures)); await rappels();
    await Appli.appeler("appareil", { action: "essai", abonnement: a.toJSON() }); avis("C'est activé. Une notification d'essai arrive.");
  } catch (e) { erreur(e); } finally { if ($("#activer")) $("#activer").disabled = false; }
}
async function changer() {
  const heures = {}; document.querySelectorAll("#rappels select").forEach(s => { if (s.value) heures[s.name] = Number(s.value); });
  avis("Enregistrement…");
  try { await Appli.appeler("appareil", { abonnement: (await abonnement()).toJSON(), heures }); Appli.ecrire(CLE, JSON.stringify(heures)); avis("C'est noté."); }
  catch (e) { await rappels(); erreur(e); }
}
async function arreter() {
  const a = await abonnement();
  try { await Appli.appeler("appareil", { action: "retirer", abonnement: a.toJSON() }); await a.unsubscribe(); await rappels(); avis("Plus de rappels sur cet appareil."); } catch (e) { erreur(e); }
}
async function rappels() {
  const c = $("#rappels-corps");
  if (!("Notification" in window) || !("PushManager" in window)) {
    c.innerHTML = Appli.ios && !Appli.installee() ? "<p>Ajoute d'abord « Mes agents » à ton écran d'accueil, puis ouvre-la depuis son icône. Le bouton des rappels apparaîtra ici.</p>" : "<p>Ce navigateur ne sait pas recevoir de rappels. Essaie avec Chrome ou Edge.</p>"; return;
  }
  if (Notification.permission === "denied") { c.innerHTML = "<p>Les notifications sont bloquées pour cette page. Autorise-les dans les réglages du navigateur ou du téléphone, puis reviens ici.</p>"; return; }
  const h = lireHeures(), actif = Notification.permission === "granted" && h && await abonnement();
  if (!actif) { c.innerHTML = `<p>Une petite notification par agent, à l'heure que tu choisis. Si tu as déjà travaillé avec lui dans la journée, il te laisse tranquille.</p><button id="activer">Activer les rappels ici</button>`; $("#activer").onclick = activer; return; }
  c.innerHTML = `<p>Sur cet appareil, chaque jour. Un agent déjà utilisé dans la journée ne te rappelle rien.</p>${AGENTS.map(a => `<label class="ligne"><img src="${icone(a.id)}" alt=""><b>${a.nom}</b><select name="${a.id}"><option value="">Jamais</option>${[...Array(14)].map((_, i) => `<option value="${i + 8}"${h[a.id] === i + 8 ? " selected" : ""}>Entre ${i + 8} h et ${i + 9} h</option>`).join("")}</select></label>`).join("")}<div class="rang"><button class="sec" id="essai">Recevoir un essai</button><button class="sec" id="arret">Arrêter ici</button></div>`;
  c.querySelectorAll("select").forEach(s => s.onchange = changer);
  $("#essai").onclick = async () => { avis("Envoi…"); try { await Appli.appeler("appareil", { action: "essai", abonnement: (await abonnement()).toJSON() }); avis("Envoyé. La notification arrive dans quelques secondes."); } catch (e) { erreur(e); } };
  $("#arret").onclick = arreter;
}
tuiles(); pas(); poser(); rappels(); Appli.quandChange(poser);
document.addEventListener("visibilitychange", () => { if (!document.hidden) { tuiles(); pas(); rappels(); } });
})();
