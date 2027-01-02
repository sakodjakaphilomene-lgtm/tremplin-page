// Atlas hébergé hors de claude.ai : mêmes appels que la version claude.ai, mais la progression passe par l'espace
// personnel (espace.js) et l'IA facultative par l'API Gemini gratuite. Chargé seulement par la page GitHub.
window.ATLAS_IA = "Gemini";
window.claude = (() => {
  const espace = Espace.ouvrir({ agent: "atlas", nom: "Atlas" });
  let P = null, ecoutes = [];
  const donner = ([c, f]) => f({ metadata: { fromCache: false }, docs: Object.entries(P[c] || {}).map(([id, v]) => ({ id, data: () => v })) });
  const base = espace.then(async e => {
    e.quandEtat((etat, texte) => dispatchEvent(new CustomEvent("atlas-etat", { detail: { etat, texte } })));
    e.quandChange(x => { P = x; ecoutes.forEach(donner); });
    P = await e.charger();
    return {
      collection: c => ({ onSnapshot(f) { ecoutes.push([c, f]); setTimeout(() => donner([c, f])); } }),
      doc: ch => ({ async set(v) { const [c, i] = ch.split("/"); (P[c] ??= {})[i] = v; e.sauver({ [c]: { [i]: v } }); } })
    };
  });
  const ia = espace.then(({ gemini }) => {
    if (!gemini?.cle) return null;
    const appeler = async (texte, json) => {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(gemini.modele)}:generateContent`, {
        method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": gemini.cle },
        body: JSON.stringify({ contents: [{ role: "user", parts: [{ text: texte }] }], ...(json && { generationConfig: { responseMimeType: "application/json" } }) })
      });
      if (!r.ok) throw Object.assign(new Error("Gemini " + r.status), { code: r.status === 429 ? "rate_limited" : "erreur" });
      const t = (await r.json()).candidates?.[0]?.content?.parts?.map(p => p.text || "").join("");
      if (!t) throw new Error("réponse vide");
      return t;
    };
    return Object.assign(async texte => ({ text: await appeler(texte) }), { json: async texte => JSON.parse(await appeler(texte, true)) });
  });
  return { use: quoi => quoi === "db" ? base : quoi === "sample" ? ia : Promise.resolve(null) };
})();
