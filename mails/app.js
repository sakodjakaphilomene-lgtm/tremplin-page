// Page de l'agent des mails. Tout vient de donnees.bin, chiffré ; le texte des mails est toujours affiché comme du simple texte.
(() => {
"use strict";
const $ = s => document.querySelector(s), esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const deux = n => String(n).padStart(2, "0"), cleJour = (x = new Date()) => `${x.getFullYear()}-${deux(x.getMonth() + 1)}-${deux(x.getDate())}`;
const s = (n, un, des) => `${n} ${n > 1 ? des : un}`;
const GROUPES = [
  ["doit", "Tu dois répondre", "Quelqu'un attend ta réponse.", "Personne n'attend ta réponse."],
  ["peut", "Tu peux répondre", "Rien ne t'y oblige, mais ça peut valoir le coup.", "Rien ici pour le moment."],
  ["faire", "À faire, sans répondre", "Une étape à terminer ailleurs que dans tes mails.", "Aucune démarche en attente."],
];
const SORTES = { autres_offres: "Autres offres d'emploi", alternance: "Offres d'alternance", inutile: "Publicités et notifications", accuse: "Accusés de réception", refus: "Refus", a_traiter: "Gardés pour toi", entretien: "Entretiens" };
let espace, D = null, P = {}, minuteur;

const avis = t => { $("#avis").textContent = t; clearTimeout(minuteur); minuteur = setTimeout(() => $("#avis").textContent = "", 4000); };
const fait = m => !!P.faits?.[m.id]?.fait;
const jourDe = t => { const d = new Date(t), h = new Date(), ecart = Math.round((new Date(h.getFullYear(), h.getMonth(), h.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); return ecart === 0 ? "aujourd'hui" : ecart === 1 ? "hier" : d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" }); };
const quand = x => { const [a, m, j] = x.date.split("-").map(Number); return new Date(a, m - 1, j).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" }) + (x.heure ? ` à ${x.heure}` : ""); };
const gmail = u => /^https:\/\/mail\.google\.com\//.test(u || "") ? u : "https://mail.google.com/mail/";

function carte(m) {
  const regle = fait(m) || m.repondu, futures = (m.dates || []).filter(x => x.date >= cleJour());
  return `<article class="mail" data-id="${esc(m.id)}"><div class="qui"><b>${esc(m.de)}</b><time>${jourDe(m.recu)}</time></div><p class="objet">${esc(m.objet || "Sans objet")}</p>
<p class="resume">${esc(m.resume)}</p>${m.action && !regle ? `<p class="action">${esc(m.action)}</p>` : ""}${futures.length && !regle ? `<p class="date">${futures.map(x => (x.limite ? "Avant le " : "Le ") + esc(quand(x))).join("<br>")}</p>` : ""}
${m.reponse && !regle ? `<details class="idee"><summary>Une idée de réponse</summary><textarea aria-label="Idée de réponse, à modifier">${esc(m.reponse)}</textarea><p>Relis et change ce que tu veux. Rien ne part sans toi.</p><button class="bouton" data-copier type="button">Copier</button><p></p></details>` : ""}
<div class="boutons"><a class="bouton${regle || ["refus", "info"].includes(m.groupe) ? "" : " fort"}" href="${esc(gmail(m.lien))}" target="_blank" rel="noopener">Ouvrir dans Gmail</a>${m.repondu || ["refus", "info"].includes(m.groupe) ? "" : `<button class="bouton" data-fait type="button">${fait(m) ? "Remettre à faire" : "C'est réglé"}</button>`}</div></article>`;
}
const plier = (id, titre, liste) => liste.length ? `<details class="plier" id="${id}"><summary>${titre}<span>${liste.length}</span></summary><div class="mails">${liste.map(carte).join("")}</div></details>` : "";

function dessiner() {
  const ouverts = [...document.querySelectorAll("details[open][id]")].map(d => d.id);
  const mails = Object.values(D.mails).sort((a, b) => b.recu - a.recu), actif = mails.filter(m => !fait(m) && !m.repondu), de = g => actif.filter(m => m.groupe === g);
  const nom = D.nom || "L'espion", dernier = D.tris.at(-1), passe = new Date(D.verifie_le), n = { doit: de("doit").length, peut: de("peut").length, faire: de("faire").length };
  document.title = (n.doit ? `(${n.doit}) ` : "") + nom; $("#nom").textContent = nom;
  $("#quand").textContent = `Dernier passage ${jourDe(passe)} à ${passe.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }).replace(":", " h ")}`;
  $("#titre").innerHTML = n.doit ? `Tu dois répondre à <em>${s(n.doit, "mail", "mails")}</em>.` : n.faire ? `Aucune réponse urgente, <em>${s(n.faire, "chose", "choses")}</em> à faire.` : "Rien d'urgent dans tes mails.";
  $("#bilan").textContent = dernier ? `J'ai trié ${s(dernier.total, "mail", "mails")} au dernier rangement. Ce qui est sans importance est marqué comme lu, le reste t'attend en non lu.` : "";
  $("#sauts").innerHTML = GROUPES.filter(([g]) => n[g]).map(([g, t]) => `<a href="#${g}">${t.replace(", sans répondre", "")} <b>${n[g]}</b></a>`).join("");
  const retard = (Date.now() - passe) / 36e5 > 30;
  $("#vue").innerHTML = (retard ? `<p class="alerte">Je ne suis pas passé depuis ${Math.round((Date.now() - passe) / 864e5) || 1} jour(s). Regarde aussi ta boîte directement.</p>` : "")
    + GROUPES.map(([g, t, p, rien]) => `<section class="groupe ${g}" id="${g}"><h2>${t}</h2>${n[g] ? `<p>${p}</p><div class="mails">${de(g).map(carte).join("")}</div>` : `<p>${rien}</p>`}</section>`).join("")
    + `<div style="height:36px"></div>` + plier("refus", "Réponses négatives", de("refus")) + plier("info", "Lu pour toi, rien à faire", de("info")) + plier("regle", "Déjà réglé", mails.filter(m => fait(m) || m.repondu))
    + (dernier ? `<details class="plier" id="range"><summary>Ce que j'ai rangé<span>${dernier.total}</span></summary><ul class="compte">${Object.entries(dernier.compte).sort((a, b) => b[1] - a[1]).map(([c, x]) => `<li><span>${SORTES[c] || esc(c)}</span><b>${Number(x)}</b></li>`).join("")}</ul></details>` : "");
  ouverts.forEach(id => { const d = document.getElementById(id); if (d) d.open = true; });
  // Petits pas du jour, lus par « Mes agents » sur cet appareil
  const faitLe = m => P.faits?.[m.id]?.fait && cleJour(new Date(P.faits[m.id].maj)) === cleJour() || m.repondu && cleJour(new Date(m.repondu * 1000)) === cleJour();
  const pas = ["doit", "faire"].flatMap(g => mails.filter(m => m.groupe === g && (faitLe(m) || !fait(m) && !m.repondu)).map(m => ({ t: g === "doit" ? `Répondre à ${m.de}` : `${m.action} (${m.objet})`.slice(0, 90), lien: "#" + g, fait: !!faitLe(m) })));
  try { localStorage.setItem("pas_mails", JSON.stringify({ jour: cleJour(), pas: pas.sort((a, b) => a.fait - b.fait).slice(0, 3) })); } catch {}
}

async function relire(dire) {
  try { D = await espace.lireFichier("donnees.bin?v=" + Date.now()); dessiner(); if (dire) avis("C'est à jour."); }
  catch { if (!D) { $("#titre").textContent = "Je n'arrive pas à ouvrir ton courrier."; $("#bilan").textContent = "Vérifie ta connexion, puis appuie sur Actualiser."; } else if (dire) avis("Pas de connexion. Réessaie dans un instant."); }
}

document.addEventListener("click", async e => {
  const art = e.target.closest(".mail");
  if (e.target.closest("[data-fait]")) { const id = art.dataset.id, f = !P.faits?.[id]?.fait; P.faits = { ...P.faits, [id]: { fait: f, maj: Date.now() } }; espace.sauver(P); dessiner(); avis(f ? "Réglé. Tu le retrouves en bas de la page." : "Remis à faire."); }
  if (e.target.closest("[data-copier]")) { const t = art.querySelector("textarea"); try { await navigator.clipboard.writeText(t.value); avis("Copié. Ouvre le mail dans Gmail et colle ta réponse."); } catch { t.select(); avis("Le texte est sélectionné, copie-le."); } }
});
$("#relire").onclick = () => espace && relire(true); $("#sortir").onclick = () => espace?.fermer();
(async () => {
  espace = await window.Espace.ouvrir({ agent: "mails", nom: $("#nom").textContent, acces: "../acces.bin" });
  espace.quandChange(p => { P = p; if (D) dessiner(); });
  await relire();
  if (D && location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  P = await espace.charger(); if (D) dessiner();
  document.addEventListener("visibilitychange", () => document.hidden || relire());
})();
})();
