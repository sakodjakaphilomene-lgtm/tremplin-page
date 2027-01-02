// Ouvre le planner après la connexion. Cette page publique ne contient rien de personnel :
// le planner, ses images et ses notes de départ sont dans un paquet chiffré, fabriqué par tremplin_page/construire.py
// depuis espaces/planner/prive/. Les notes sont gardées par espace.js, les photos ajoutées dans progression/planner-photos/.
(async () => {
  "use strict";
  const attente = document.getElementById("attente");
  const e = await Espace.ouvrir({ agent: "planner", nom: "Lika 2027" });
  const jour = () => { const x = new Date(); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`; };
  const garder = (c, v) => { try { localStorage.setItem(c, v); } catch {} };

  // ---- Le paquet chiffré, gardé (chiffré) sur l'appareil tant qu'il n'a pas changé ----
  async function paquet() {
    let nom; try { const r = await fetch("prive.json", { cache: "no-store" }); if (r.ok) nom = (await r.json()).fichier; } catch {}
    nom ||= localStorage.getItem("planner_paquet"); if (!/^prive-[0-9a-f]+\.bin$/.test(nom || "")) throw new Error("paquet");
    const memoire = await self.caches?.open("planner").catch(() => null);
    let r = await memoire?.match(nom);
    if (!r) {
      r = await fetch(nom); if (!r.ok) throw new Error("paquet " + r.status);
      if (memoire) { for (const k of await memoire.keys()) if (/\/prive-/.test(k.url)) await memoire.delete(k); await memoire.put(nom, r.clone()).catch(() => {}); }
    }
    const f = await e.dechiffrer(new Uint8Array(await r.arrayBuffer())); garder("planner_paquet", nom); return f;
  }
  let F; try { F = await paquet(); } catch {
    attente.innerHTML = "<p>Ton planner n’a pas pu s’ouvrir. Vérifie ta connexion internet.</p><button>Réessayer</button>";
    attente.querySelector("button").onclick = () => location.reload(); return;
  }
  const brut = c => Uint8Array.from(atob(F[c]), x => x.charCodeAt(0)), texte = c => new TextDecoder().decode(brut(c));
  const TYPES = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" }, IMG = {};
  for (const c of Object.keys(F)) if (c.startsWith("img/")) IMG[c] = URL.createObjectURL(new Blob([brut(c)], { type: TYPES[c.split(".").pop()] }));

  // ---- Photos ajoutées : chiffrées, lues seulement quand elles s'affichent ----
  const PH = {}, VIDE = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7#";
  const coffre = () => self.caches?.open("planner-photos").catch(() => null);
  const versUrl = async o => URL.createObjectURL(new Blob([Uint8Array.from(atob((await e.dechiffrer(o)).jpg), x => x.charCodeAt(0))], { type: "image/jpeg" }));
  function photo(id) {
    if (!/^[0-9a-f]{32}$/.test(id)) return VIDE;
    PH[id] ??= { url: null, p: (async () => {
      const c = await coffre(), garde = await c?.match(id + ".bin");
      const o = garde ? new Uint8Array(await garde.arrayBuffer()) : await e.photo.lire(id);
      if (!garde) await c?.put(id + ".bin", new Response(o)).catch(() => {});
      const u = PH[id].url = await versUrl(o), v = VIDE + id;
      document.querySelectorAll(`img[src="${v}"]`).forEach(n => n.src = u);
      document.querySelectorAll(`[style*="${v}"]`).forEach(n => n.setAttribute("style", n.getAttribute("style").replaceAll(v, u)));
    })().catch(() => { delete PH[id]; }) };
    return PH[id].url || VIDE + id;
  }

  // ---- Le planner nomme ses images « img/… » et ses photos « /_blob/… » : on donne au navigateur leur version déchiffrée ----
  const lier = s => String(s).replace(/\/_blob\/([\w-]+)|img\/[\w-]+\.(?:jpg|png|webp)/g, (m, id) => id ? photo(id) : IMG[m] || m);
  for (const [o, k] of [[Element.prototype, "innerHTML"], [HTMLImageElement.prototype, "src"]]) {
    const d = Object.getOwnPropertyDescriptor(o, k); Object.defineProperty(o, k, { ...d, set(v) { d.set.call(this, v == null ? "" : lier(v)); } });
  }

  // ---- Les notes : { liste: { id: { maj, d } } }, ou { maj, x: 1 } pour un élément supprimé ----
  let P = Espace.fusionner(await e.charger(), JSON.parse(texte("reprise.json"))); e.sauver(P);
  const ecoutes = {}, donner = l => (ecoutes[l] || []).forEach(f => f({ metadata: { fromCache: false }, docs: Object.entries(P[l] || {}).filter(([, v]) => !v.x).map(([id, v]) => ({ id, data: () => structuredClone(v.d) })) }));
  const pas = () => { const t = jour(), a = P.jours?.[t]?.d?.prio || []; garder("pas_planner", JSON.stringify({ jour: t, pas: a.filter(y => y.t).slice(0, 3).map(y => ({ t: y.t, fait: !!y.ok })) })); };
  e.quandChange(x => { P = Espace.fusionner(P, x); Object.keys(ecoutes).forEach(donner); pas(); });
  function poser(chemin, v) {
    const [l, id] = chemin.split("/").slice(-2), avant = P[l]?.[id]?.maj || 0;
    const f = { maj: Math.max(Date.now(), avant + 1), ...(v ? { d: JSON.parse(JSON.stringify(v)) } : { x: 1 }) };
    (P[l] ??= {})[id] = f; e.sauver({ [l]: { [id]: f } });
    garder("planner", JSON.stringify({ lecons: { jour: { fait: jour() } } })); if (l === "jours") pas(); // « Mes agents » : le planner a servi aujourd'hui
  }
  const db = {
    collection: c => ({ onSnapshot(f) { const l = c.split("/").pop(); (ecoutes[l] ??= []).push(f); setTimeout(() => donner(l)); } }),
    doc: ch => ({ set: async v => poser(ch, v), delete: async () => poser(ch, null) })
  };
  const assets = {
    async upload(b) {
      const id = [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, "0")).join("");
      const u = new Uint8Array(await b.arrayBuffer()); let s = ""; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192));
      const o = await e.photo.chiffrer({ jpg: btoa(s) });
      try { await e.photo.ecrire(id, o); } catch { throw new Error("Vérifie ta connexion internet, puis réessaie."); }
      await (await coffre())?.put(id + ".bin", new Response(o)).catch(() => {});
      PH[id] = { url: URL.createObjectURL(b) }; return { id };
    },
    async delete(id) { await (await coffre())?.delete(id + ".bin"); await e.photo.supprimer(id); }
  };
  const G = e.gemini, sample = G?.cle ? { async json(t) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(G.modele)}:generateContent`, { method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": G.cle },
      body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: t }] }], generationConfig: { responseMimeType: "application/json" } }) });
    if (!r.ok) throw Object.assign(new Error("Gemini " + r.status), { code: r.status === 429 ? "rate_limited" : "erreur" });
    return JSON.parse((await r.json()).candidates[0].content.parts.map(p => p.text || "").join(""));
  } } : null;
  const moi = { id: async () => "lika" };
  window.claude = { use: async n => ({ db, user: moi, assets: e.enLigne ? assets : null, sample })[n] || null };

  window.HOTE = {
    sortir: () => e.fermer(),
    // Chiffres des candidatures : ceux que Tremplin lit dans Notion à chaque passage (data.bin, même mot de passe).
    async suivi() {
      const d = await e.lireChiffre("../data.bin"), le = Date.parse(d.dernier); if (!d.suivi?.length || !le) throw new Error("suivi");
      const t = jour(), s7 = new Date(); s7.setDate(s7.getDate() - 6); const de = `${s7.getFullYear()}-${String(s7.getMonth() + 1).padStart(2, "0")}-${String(s7.getDate()).padStart(2, "0")}`;
      const compter = type => { const a = d.suivi.filter(x => x.type === type), n = f => a.filter(f).length;
        return { env: a.length, ent: n(x => x.etat === "Entretien"), ok: n(x => ["Contrat signé", "Acceptée"].includes(x.etat)), ref: n(x => ["Refus", "Refusée"].includes(x.etat)), rel: n(x => x.groupe === "relance"), pre: 0,
          s7: n(x => x.envoi >= de && x.envoi <= t), mois: n(x => x.envoi.startsWith(t.slice(0, 7))), der: a.reduce((m, x) => x.envoi > m ? x.envoi : m, "") }; };
      return { alt: compter("Alternance"), stage: compter("Stage"), le };
    }
  };

  // ---- État de la sauvegarde, affiché seulement quand quelque chose bloque ----
  const synchro = Object.assign(document.createElement("p"), { id: "synchro", hidden: true }); synchro.setAttribute("role", "status");
  e.quandEtat(etat => { synchro.hidden = etat === "enregistre"; synchro.textContent = etat === "local" ? "Tes notes restent seulement sur cet appareil." : "Pas encore enregistré en ligne. Tes notes restent sur cet appareil."; });

  // ---- Ouvrir la page ----
  const style = document.createElement("style"); style.textContent = lier(texte("style.css")); document.head.append(style);
  attente.remove(); document.body.dataset.v = "accueil";
  const t = document.createElement("template"); t.innerHTML = texte("page.html"); document.body.append(t.content, synchro);
  for (const c of ["perso.js", "idees.js", "app.js"]) await new Promise((ok, non) => {
    const s = document.createElement("script"); s.src = URL.createObjectURL(new Blob([brut(c)], { type: "text/javascript" })); s.onload = ok; s.onerror = non; document.body.append(s);
  });
  window.Appli?.quandChange(() => dispatchEvent(new HashChangeEvent("hashchange")));
  pas();
})();
