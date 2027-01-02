// Lire la réponse JSON d'une IA. Un crochet ou une accolade en trop, oublié ou mal choisi est réparé ;
// le reste n'est pas deviné : les contrôles de suite.js, lectures.js et epreuves.js décident ensuite.
const lireReponse = (() => {
  // Premier endroit où les crochets ne vont plus, avec ceux qui restent ouverts. Le texte entre guillemets est ignoré.
  function probleme(s) {
    const pile = []; let chaine = false;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (chaine) { if (c === "\\") i++; else if (c === '"') chaine = false; continue; }
      if (c === '"') chaine = true;
      else if (c === "{" || c === "[") pile.push(c === "{" ? "}" : "]");
      else if (c === "}" || c === "]") { if (pile.at(-1) !== c) return { i, pile }; pile.pop(); if (!pile.length && s.slice(i + 1).trim()) return { i, pile: [] }; }
    }
    return pile.length && !chaine ? { i: s.length, pile } : null;
  }
  function reparer(s, reste) {
    try { return JSON.parse(s); } catch (e) { if (!reste) throw e; }
    const p = probleme(s); if (!p) throw Error("réponse mal formée");
    const essais = [s.slice(0, p.i) + s.slice(p.i + 1), ...(p.pile.length ? [s.slice(0, p.i) + p.pile.at(-1) + s.slice(p.i)] : [])]; if (p.i === s.length) essais.shift();
    let err; for (const t of essais) try { return reparer(t, reste - 1); } catch (e) { err = e; } throw err;
  }
  return t => { t = String(t); const a = t.search(/[[{]/); if (a < 0) throw Error("réponse vide"); return reparer(t.slice(a, Math.max(t.lastIndexOf("}"), t.lastIndexOf("]")) + 1), 4); };
})();
// Typographie et langue : guillemets anglais, orthographe britannique, et aucun mot anglais oublié dans le français.
const Propre = (() => {
  const UK = { flavor: "flavour", color: "colour", gray: "grey", favorite: "favourite", neighbor: "neighbour", center: "centre", theater: "theatre", labor: "labour", honor: "honour", harbor: "harbour", rumor: "rumour", humor: "humour", behavior: "behaviour", traveler: "traveller", traveling: "travelling", traveled: "travelled", labeled: "labelled", canceled: "cancelled", jewelry: "jewellery", mom: "mum", cozy: "cosy", skeptical: "sceptical", defense: "defence", fulfill: "fulfil", catalog: "catalogue", dialog: "dialogue" };
  const RE = new RegExp(`\\b(${Object.keys(UK).join("|")})(s|ed|ful|less|hood)?\\b`, "gi");
  const LG = (typeof module !== "undefined" ? require("./langue.js").LANGUE : LANGUE).code;
  const en = t => LG !== "en" ? t.replace(/\s+/g, " ").trim() : t.replace(/«\s*/g, "‘").replace(/\s*»/g, "’").replace(/’ ?, (?=(?:he|she|I|they|we|the|asks?|says?|repl|whisper|answer)\b)/gi, ",’ ").replace(RE, (m, a, b = "") => { const r = UK[a.toLowerCase()] + b; return m[0] === m[0].toUpperCase() ? r[0].toUpperCase() + r.slice(1) : r; }).replace(/([?!]),’/g, "$1’").replace(/\s+([;,.!?])/g, "$1");
  const fr = t => t.replace(/,\s*»/g, " »,").replace(/([?!…]\s*»)\s*,/g, "$1");
  // Un mot anglais hors des guillemets signale une phrase à moitié traduite.
  const MELE = LG === "en" ? null : LG === "ar" ? /[\u0600-\u06ff]/ : /[¿¡ñ]|(?<![a-zà-ÿ])(pero|muy|también|está|porque|cuando|ella|(el|los|las) [a-zà-ÿ]+ (es|está|son|de|en))(?![a-zà-ÿ])/i;
  const ANGLAIS = /\b(the|my|your|and|with|they|was|were|she|his|her|name|which)\b/i;
  const melange = t => MELE ? ANGLAIS.test(t.replace(/«[^»]*»|“[^”]*”/g, " ")) || MELE.test(t.replace(/«[^»]*»|“[^”]*”/g, " ")) : /\b(the|my|your|and|with|they|was|were|she|his|her|name|from|which)\b/i.test(t.replace(/«[^»]*»|‘[^’]*’|“[^”]*”/g, " "));
  return { en, fr, melange };
})();
if (typeof module !== "undefined") module.exports = { lireReponse, Propre };
