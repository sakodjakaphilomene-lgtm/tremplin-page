// Espace personnel commun aux agents hébergés sur le site de Tremplin.
// Connexion : même mot de passe et même clé que Tremplin (une seule connexion pour tous les agents).
// Progression : copie sur l'appareil + un fichier chiffré par agent dans un dépôt privé GitHub.
//
//   const espace = await Espace.ouvrir({ agent: "atlas", nom: "Atlas", acces: "../acces.bin" });
//   const P = await espace.charger();        // { collection: { id: { ..., maj: Date.now() } } }
//   espace.sauver(P);                        // fusion fiche par fiche, la plus récente (« maj ») gagne
//   espace.quandChange(P => …);              // un autre appareil a avancé
//   espace.quandEtat((etat, texte) => …);    // "enregistre", "attente", "local"
//   espace.fermer();                         // se déconnecter de cet appareil
//
// acces.bin est chiffré avec le mot de passe. Il contient {"depot": "compte/depot", "jeton": "…"},
// ou {} tant que le jeton n'existe pas : la progression reste alors sur l'appareil.
window.Espace = (() => {
  "use strict";
  const SEL = new TextEncoder().encode("tremplin:sakodjakaphilomene-lgtm"), TOURS = 600000, CLE = "t_cle";
  const b64 = o => { let s = ""; for (let i = 0; i < o.length; i += 8192) s += String.fromCharCode(...o.subarray(i, i + 8192)); return btoa(s); };
  const octets = s => Uint8Array.from(atob(s.replace(/\s/g, "")), c => c.charCodeAt(0));
  const lire = c => { try { return localStorage.getItem(c); } catch { return null; } };
  const ecrire = (c, v) => { try { v == null ? localStorage.removeItem(c) : localStorage.setItem(c, v); } catch {} };
  const importer = brut => crypto.subtle.importKey("raw", brut, "AES-GCM", false, ["encrypt", "decrypt"]);

  async function brutDepuis(mdp) {
    const sel = new Uint8Array(await crypto.subtle.digest("SHA-256", SEL)).slice(0, 16);
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(mdp), "PBKDF2", false, ["deriveBits"]);
    return new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", salt: sel, iterations: TOURS, hash: "SHA-256" }, base, 256));
  }
  async function chiffrer(cle, objet) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const c = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, cle, new TextEncoder().encode(JSON.stringify(objet))));
    const r = new Uint8Array(12 + c.length); r.set(iv); r.set(c, 12); return r;
  }
  const dechiffrer = async (cle, o) => JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: o.slice(0, 12) }, cle, o.slice(12))));

  function fusionner(a, b) {
    const r = {};
    for (const src of [a, b]) for (const [coll, fiches] of Object.entries(src || {})) {
      r[coll] ??= {};
      for (const [id, f] of Object.entries(fiches || {})) if (!r[coll][id] || (f?.maj || 0) > (r[coll][id].maj || 0)) r[coll][id] = f;
    }
    return r;
  }
  // Même contenu, quel que soit l'ordre des fiches.
  const empreinte = p => JSON.stringify(Object.keys(p || {}).sort().map(c => [c, Object.keys(p[c]).sort().map(i => [i, p[c][i]?.maj || 0])]));

  function demander(nom, essayer) {
    return new Promise(fini => {
      const d = document.createElement("dialog");
      d.className = "espace";
      d.innerHTML = `<style>dialog.espace{border:0;padding:0;margin:0;width:100%;height:100%;max-width:none;max-height:none;background:radial-gradient(120% 90% at 50% 0,#8c1838,#4a0a1c 60%,#22040c);color:#fff;font:400 17px/1.5 Jost,system-ui,sans-serif}
dialog.espace *{box-sizing:border-box}dialog.espace form{width:min(100% - 32px,380px);margin:18vh auto 0;display:grid;gap:14px}dialog.espace h1{font:400 84px/1 MonteCarlo,cursive;margin:0;color:#ffe3ea}dialog.espace p{margin:0;color:#ffdbe4}
dialog.espace input[type=password]{font:inherit;min-height:48px;padding:8px 14px;border:0;border-radius:24px;background:#fff;color:#3d0c1a;width:100%}dialog.espace button{font:inherit;font-weight:600;min-height:48px;border:0;border-radius:24px;background:#f7a8c6;color:#3d0c1a;cursor:pointer}
dialog.espace label{display:flex;gap:10px;align-items:center;color:#ffdbe4}dialog.espace [role=alert]{color:#ffb3c8;min-height:1.5em}dialog.espace :focus-visible{outline:3px solid #ffe3ea;outline-offset:2px}</style>
<form><h1></h1><p>Entre ton mot de passe Tremplin.</p><input type="text" name="username" value="tremplin" autocomplete="username" hidden>
<input type="password" autocomplete="current-password" aria-label="Mot de passe" required><label><input type="checkbox" checked> Rester connecté sur cet appareil</label><button>Ouvrir</button><p role="alert"></p></form>`;
      const q = s => d.querySelector(s);
      q("h1").textContent = nom;
      d.addEventListener("cancel", e => e.preventDefault());
      q("form").addEventListener("submit", async e => {
        e.preventDefault(); q("button").disabled = true; q("[role=alert]").textContent = "Ouverture…";
        try { const r = await essayer(q("input[type=password]").value, q("input[type=checkbox]").checked); d.close(); d.remove(); fini(r); }
        catch (x) { q("[role=alert]").textContent = x.reseau ? "Pas de connexion internet. Réessaie dans un instant." : "Ce n'est pas le bon mot de passe."; q("button").disabled = false; q("input[type=password]").select(); }
      });
      document.body.append(d); d.showModal(); q("input[type=password]").focus();
    });
  }

  async function ouvrir({ agent, nom, acces = "../acces.bin", delai = 4000 }) {
    const prendre = async () => {
      let r; try { r = await fetch(acces, { cache: "no-store" }); } catch { r = null; }
      if (!r?.ok) throw Object.assign(new Error("acces"), { reseau: true });
      return new Uint8Array(await r.arrayBuffer());
    };
    let cle = null, droits = null;
    const garde = lire(CLE);
    if (garde) try {
      const k = await importer(octets(garde));
      try { droits = await dechiffrer(k, await prendre()); cle = k; }
      catch (e) { if (!e.reseau) throw e; cle = k; droits = {}; } // hors ligne : la copie de l'appareil suffit
    } catch { ecrire(CLE, null); }
    if (!cle) [cle, droits] = await demander(nom, async (mdp, rester) => {
      const boite = await prendre(), brut = await brutDepuis(mdp), k = await importer(brut), a = await dechiffrer(k, boite);
      if (rester) ecrire(CLE, b64(brut));
      return [k, a];
    });

    const LOCAL = "espace_" + agent, chemin = `progression/${agent}.bin`;
    const url = droits.depot && `https://api.github.com/repos/${droits.depot}/contents/${chemin}`;
    const entetes = { Authorization: "Bearer " + droits.jeton, Accept: "application/vnd.github+json" };
    let P = {}, sha = null, enLigne = null, minuteur = null, file = Promise.resolve(), surChange = () => {}, surEtat = () => {};
    try { P = JSON.parse(lire(LOCAL)) || {}; } catch {}
    // Un autre onglet a pu avancer entre-temps : on relit toujours la copie de l'appareil avant de la remplacer.
    const ranger = () => { try { P = fusionner(P, JSON.parse(lire(LOCAL)) || {}); } catch {} ecrire(LOCAL, JSON.stringify(P)); };
    const reprendre = () => { const avant = empreinte(P); try { P = fusionner(P, JSON.parse(lire(LOCAL)) || {}); } catch {} if (empreinte(P) !== avant) surChange(P); };
    addEventListener("storage", e => e.key === LOCAL && reprendre());
    addEventListener("pageshow", e => e.persisted && reprendre());
    navigator.storage?.persist?.().catch(() => {}); // demande au navigateur de ne pas effacer la progression

    async function recevoir() {
      const r = await fetch(url, { headers: entetes, cache: "no-store" });
      if (r.status === 404) { sha = null; enLigne = {}; return; }
      if (!r.ok) throw new Error("GitHub " + r.status);
      const j = await r.json(), lu = await dechiffrer(cle, octets(j.content));
      sha = j.sha; enLigne = lu;
      const avant = empreinte(P); P = fusionner(P, lu); ranger();
      if (empreinte(P) !== avant) surChange(P);
    }
    async function envoyer() {
      for (let essai = 0; essai < 4; essai++) {
        if (!enLigne) await recevoir();
        if (empreinte(P) === empreinte(enLigne)) return;
        const instant = structuredClone(P);
        const r = await fetch(url, { method: "PUT", headers: entetes, body: JSON.stringify({ message: "Progression " + agent, content: b64(await chiffrer(cle, instant)), ...(sha && { sha }) }) });
        if (r.ok) { sha = (await r.json()).content.sha; enLigne = instant; return; }
        if (r.status !== 409 && r.status !== 422) throw new Error("GitHub " + r.status);
        enLigne = null; // un autre appareil a écrit entre-temps : on relit, on fusionne, on recommence
      }
      throw new Error("conflit");
    }
    const synchro = travail => {
      clearTimeout(minuteur); minuteur = null;
      if (!url) { surEtat("local", "Progression gardée sur cet appareil."); return Promise.resolve(); }
      return file = file.then(travail).then(() => surEtat("enregistre", "Progression enregistrée."),
        () => { surEtat("attente", "Pas encore enregistré en ligne. Ton travail reste sur cet appareil."); minuteur ??= setTimeout(() => synchro(envoyer), 60000); });
    };
    const adressePhoto = id => { if (!url) throw new Error("hors ligne"); return `https://api.github.com/repos/${droits.depot}/contents/progression/planner-photos/${id}.bin`; };
    const photoFile = travail => { const p = file.then(travail); file = p.catch(() => {}); return p; };
    const relire = async () => { enLigne = null; await recevoir(); await envoyer(); };
    addEventListener("online", () => synchro(relire));
    document.addEventListener("visibilitychange", () => document.hidden ? minuteur && synchro(envoyer) : (reprendre(), synchro(relire)));

    return {
      async charger() { await synchro(relire); return structuredClone(P); },
      sauver(objet) {
        P = fusionner(P, structuredClone(objet)); ranger();
        clearTimeout(minuteur); minuteur = setTimeout(() => synchro(envoyer), delai);
      },
      maintenant: () => synchro(envoyer),
      quandChange(f) { surChange = p => f(structuredClone(p)); },
      quandEtat(f) { surEtat = f; },
      // Propre au planner : lire un fichier chiffré du site, et garder les photos chiffrées dans le dépôt privé.
      lireChiffre: async adresse => { const r = await fetch(adresse, { cache: "no-store" }); if (!r.ok) throw new Error("site " + r.status); return dechiffrer(cle, new Uint8Array(await r.arrayBuffer())); },
      dechiffrer: o => dechiffrer(cle, o),
      photo: {
        async lire(id) {
          const r = await fetch(adressePhoto(id), { headers: { ...entetes, Accept: "application/vnd.github.raw+json" }, cache: "no-store" });
          if (!r.ok) throw new Error("GitHub " + r.status);
          return new Uint8Array(await r.arrayBuffer());
        },
        chiffrer: url64 => chiffrer(cle, url64),
        // Une écriture à la fois dans le dépôt : même file que la progression.
        ecrire: (id, o) => photoFile(async () => {
          for (let essai = 0; essai < 4; essai++) {
            const r = await fetch(adressePhoto(id), { method: "PUT", headers: entetes, body: JSON.stringify({ message: "Photo planner", content: b64(o) }) });
            if (r.ok) return;
            if (r.status !== 409) throw new Error("GitHub " + r.status);
            await new Promise(f => setTimeout(f, 800 * (essai + 1)));
          }
          throw new Error("conflit");
        }),
        supprimer: id => photoFile(async () => {
          const r = await fetch(adressePhoto(id), { headers: entetes, cache: "no-store" }); if (!r.ok) return;
          await fetch(adressePhoto(id), { method: "DELETE", headers: entetes, body: JSON.stringify({ message: "Photo planner retirée", sha: (await r.json()).sha }) });
        })
      },
      gemini: droits.gemini || null,
      enLigne: !!url,
      fermer() { ecrire(CLE, null); location.reload(); }
    };
  }
  return { ouvrir, fusionner };
})();
