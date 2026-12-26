// Les moteurs d'exercices : tableur (HyperFormula), SQL (SQLite), Python (MicroPython). Tout tourne dans la page, sans IA.
const charges = {};
const script = src => charges[src] ??= new Promise((ok, ko) => {
  const s = document.createElement("script"); s.src = src; s.onload = ok;
  s.onerror = () => { delete charges[src]; ko(new Error("Chargement impossible, vérifie ta connexion.")); };
  document.head.append(s);
});

// ---- Tableur ----
const normaliser = f => {
  // En dehors des textes entre guillemets : VRAI et FAUX deviennent des fonctions, la casse est libre.
  return f.trim().replace(/[“”«»]/g, '"').split('"').map((m, i) => i % 2 ? m : m.replace(/\b(VRAI|FAUX)\b(?!\s*\()/gi, "$1()")).join('"');
};
function grille(variante) {
  const lignes = LIGNES.map(l => [...l]);
  if (variante) lignes.forEach((l, i) => { // mêmes colonnes, autres valeurs : une réponse tapée à la main ne passe pas
    l[5] += (i % 3) + 1; if (i % 4 === 1) l[1] = "Nantes"; if (i % 5 === 2) l[4] = "Inès"; l[7] = l[5] * l[6];
  });
  const g = [[...ENTETES, null, "Produit", "Coût", "Fournisseur"]];
  lignes.forEach((l, i) => g.push([...l, null, ...(CATALOGUE[i] || [null, null, null])]));
  if (variante) { g[24][0] = "15/04/2026"; g[2][10] += 7; g[4][10] += 3; }
  return g;
}
function calculer(formule, tirer, variante) {
  const { HyperFormula } = window;
  if (!HyperFormula.getRegisteredLanguagesCodes().includes("frFR")) HyperFormula.registerLanguage("frFR", HyperFormula.languages.frFR);
  const h = HyperFormula.buildFromArray(grille(variante), { licenseKey: "gpl-v3", language: "frFR", functionArgSeparator: ";", decimalSeparator: ",", thousandSeparator: " ", dateFormats: ["DD/MM/YYYY"] });
  try {
    const o = { sheet: 0, row: 1, col: 13 };
    h.setCellContents(o, normaliser(formule));
    if (tirer) { h.copy({ start: o, end: o }); for (let r = 2; r <= 24; r++) h.paste({ sheet: 0, row: r, col: 13 }); }
    const v = [];
    for (let r = 1; r <= (tirer ? 24 : 1); r++) v.push(h.getCellValue({ sheet: 0, row: r, col: 13 }));
    return v.map(x => x && typeof x === "object" ? { err: x.value } : x);
  } finally { h.destroy(); }
}
const pareil = (a, b) => typeof a === "number" && typeof b === "number" ? Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b)) : typeof a === "string" && typeof b === "string" ? a === b : a === b;
const ERREURS = { "#NOM?": "Excel ne reconnaît pas un nom. Vérifie l'orthographe de la fonction et les guillemets autour des textes.", "#VALEUR!": "Un texte se trouve là où il faut un nombre.", "#DIV/0!": "Division par zéro : une plage a sans doute glissé, regarde tes $.", "#N/A": "Valeur introuvable. Vérifie la plage de recherche.", "#ERROR!": "La formule est mal écrite. Vérifie les parenthèses et les points-virgules.", "#REF!": "Une référence n'existe pas.", "#CYCLE!": "La formule se lit elle-même." };
async function verifierExcel(ex, saisie) {
  if (!saisie.trim().startsWith("=")) return { ok: false, msg: "Une formule commence par le signe =." };
  await script("lib/hyperformula.full.min.js"); await script("lib/frFR.js");
  const a = calculer(saisie, ex.tirer), b = calculer(ex.sol, ex.tirer);
  const e = a.find(x => x?.err);
  if (e) return { ok: false, valeurs: a, msg: (ERREURS[e.err] || "Erreur " + e.err) + (/,(?![0-9])/.test(saisie) ? " Entre les arguments, il faut un point-virgule." : "") };
  if (!a.every((x, i) => pareil(x, b[i]))) {
    const r = a.findIndex((x, i) => !pareil(x, b[i]));
    return { ok: false, valeurs: a, msg: ex.tirer && r > 0 ? `Juste sur la première ligne, mais faux à partir de la ligne ${r + 2}. Une plage a peut-être glissé.` : "Le résultat n'est pas encore le bon." };
  }
  const a2 = calculer(saisie, ex.tirer, 1), b2 = calculer(ex.sol, ex.tirer, 1);
  if (!a2.every((x, i) => pareil(x, b2[i]))) return { ok: false, valeurs: a, msg: "Le chiffre est bon, mais il ne suivrait pas si les données changeaient. Pointe les cellules au lieu de taper les valeurs, et vérifie toute la plage." };
  return { ok: true, valeurs: a };
}

// ---- SQL ----
let SQL;
async function baseSQL() {
  await script("lib/sql-wasm.js");
  SQL ??= await initSqlJs({ locateFile: f => "lib/" + f });
  const db = new SQL.Database();
  db.run(SCHEMA_SQL);
  CLIENTS.forEach(r => db.run("INSERT INTO clients VALUES (?,?,?,?)", r));
  PRODUITS.forEach(r => db.run("INSERT INTO produits VALUES (?,?,?,?,?,?)", r));
  VENTES.forEach(r => db.run("INSERT INTO ventes VALUES (?,?,?,?,?,?)", r));
  return db;
}
const cellule = x => typeof x === "number" ? String(Math.round(x * 1e6) / 1e6) : x === null ? "NULL" : String(x);
async function verifierSQL(ex, saisie) {
  const u = await baseSQL(), s = await baseSQL();
  try {
    let a;
    try { const r = u.exec(saisie); a = ex.voir ? u.exec(ex.voir)[0] : r.at(-1); }
    catch (e) { return { ok: false, msg: "SQLite répond : " + e.message + aideSQL(e.message) }; }
    if (ex.voir) s.run(ex.sol);
    const b = s.exec(ex.voir || ex.sol)[0];
    if (!a) return { ok: false, msg: /select/i.test(saisie) ? "La requête marche, mais ne renvoie aucune ligne." : "Écris une requête qui affiche quelque chose." };
    const non = msg => ({ ok: false, table: a, msg });
    if (a.columns.length !== b.columns.length) return non(`Il faut ${b.columns.length} colonne${b.columns.length > 1 ? "s" : ""}, ta requête en affiche ${a.columns.length}.`);
    if (a.values.length !== b.values.length) return non(`On attend ${b.values.length} ligne${b.values.length > 1 ? "s" : ""}, ta requête en donne ${a.values.length}.`);
    const plat = v => v.map(r => r.map(cellule).join("\u0001"));
    const x = plat(a.values), y = plat(b.values);
    const trie = /order\s+by/i.test(ex.sol.replace(/\([^()]*\)/g, ""));
    if ([...x].sort().join("\n") !== [...y].sort().join("\n")) return non("Le nombre de lignes est bon, mais pas les valeurs. Vérifie les colonnes, leur ordre et ton calcul.");
    if (trie && x.join("\n") !== y.join("\n")) return non("Les bonnes lignes, mais pas dans l'ordre demandé.");
    return { ok: true, table: a };
  } finally { u.close(); s.close(); }
}
const aideSQL = m => /no such column/.test(m) ? ". Cette colonne n'existe pas : regarde le schéma, et mets les textes entre apostrophes." : /no such table/.test(m) ? ". Les tables sont clients, produits et ventes." : /syntax/.test(m) ? ". Vérifie l'ordre des mots, les virgules et les parenthèses juste avant cet endroit." : /ambiguous/.test(m) ? ". Deux tables ont cette colonne : précise v., c. ou p. devant." : "";

// ---- Python ----
let py;
const CA_TOTAL = LIGNES.reduce((s, l) => s + l[7], 0);
const CSV = "date,ville,produit,vendeur,quantite,prix\n" + VENTES.map(v => [v[1], CLIENTS[v[2] - 1][2], PRODUITS[v[3] - 1][1], v[4], v[5], PRODUITS[v[3] - 1][3]].join(",")).join("\n") + "\n";
// MicroPython n'a pas le module csv : en voici l'essentiel, avec la même façon de l'appeler.
const MODULE_CSV = `def _couper(s, d):
    r = []; c = ''; q = False
    for x in s:
        if x == '"': q = not q
        elif x == d and not q: r.append(c); c = ''
        else: c += x
    r.append(c)
    return r
def reader(f, delimiter=','):
    for l in f: yield _couper(l.rstrip('\\r\\n'), delimiter)
def DictReader(f, fieldnames=None, delimiter=','):
    r = reader(f, delimiter)
    h = fieldnames or next(r)
    for v in r:
        if v != ['']: yield dict(zip(h, v))
`;
async function verifierPython(ex, saisie) {
  py ??= (await import("./lib/micropython.mjs")).loadMicroPython;
  let sortie = "";
  const m = await py({ stdout: t => sortie += t + "\n", linebuffer: true }); // une session neuve à chaque essai
  m.FS.writeFile("ventes.csv", CSV); m.FS.mkdir("/lib"); m.FS.writeFile("/lib/csv.py", MODULE_CSV);
  const lancer = c => m.runPython(c);
  const fin = e => String(e.message).trim().split("\n").at(-1);
  const court = e => { const n = [...String(e.message).matchAll(/"<stdin>", line (\d+)/g)].at(-1)?.[1]; return (n ? "Ligne " + n + " : " : "") + fin(e); };
  try { lancer(saisie); } catch (e) { return { ok: false, sortie, msg: court(e) }; }
  const avant = sortie;
  try {
    if (ex.test) lancer(saisie + "\n\n" + ex.test.replaceAll("__CA__", CA_TOTAL));
    for (const [v, r] of ex.rejouer?.valeurs || []) {
      const re = new RegExp("^" + ex.rejouer.nom + "\\s*=.*$", "m");
      if (!re.test(saisie)) return { ok: false, sortie: avant, msg: `Garde la ligne ${ex.rejouer.nom} = … au début.` };
      lancer(saisie.replace(re, `${ex.rejouer.nom} = ${v}`) + `\nassert ${ex.rejouer.sortie} == ${JSON.stringify(r)}, 'Avec ${ex.rejouer.nom} = ${v}, on attend ${r}'`);
    }
  } catch (e) { const t = fin(e); return { ok: false, sortie: avant, msg: t.startsWith("AssertionError: ") ? t.slice(16) : t }; }
  return { ok: true, sortie: avant };
}

// ---- HTML et CSS : la page de l'élève s'affiche dans un cadre isolé, sans script ----
async function verifierHTML(ex, saisie, hote) {
  const f = document.createElement("iframe"), box = hote || document.body.appendChild(document.createElement("div"));
  f.setAttribute("sandbox", "allow-same-origin"); f.title = "Aperçu de ta page"; f.className = "apercu"; f.style.width = "100%";
  const prete = new Promise(ok => f.onload = ok);
  f.srcdoc = `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"></head><body>${saisie}</body></html>`; box.append(f); await prete;
  const largeur = px => { f.style.width = px + "px"; f.contentDocument.body.getBoundingClientRect(); };
  let rate;
  for (const [texte, test] of ex.tests) { let ok = false; try { ok = test(f.contentDocument, f.contentWindow, largeur); } catch {} if (!ok) { rate = texte; break; } }
  f.style.width = "100%"; if (!hote) box.remove();
  return { ok: !rate, msg: rate };
}

// ---- JavaScript : dans un fil séparé, coupé au bout de 3 secondes (boucle sans fin) ----
const FIL_JS = `const AVIS=[{id:1,nom:"Ada",note:5,texte:"Parfait"},{id:2,nom:"Tom",note:2,texte:"Livraison lente"},{id:3,nom:"Lou",note:1,texte:"Reçu cassé"},{id:4,nom:"Sam",note:5,texte:"Je recommande"}];
const faux=async u=>u==="/api/avis"?{ok:true,status:200,json:async()=>structuredClone(AVIS)}:{ok:false,status:u==="/api/panne"?500:404,json:async()=>({erreur:"Le serveur a répondu une erreur"})};
onmessage=async e=>{const s=[];const dire=(...a)=>s.push(a.map(x=>typeof x==="string"?x:JSON.stringify(x)??String(x)).join(" "));
class Attendu extends Error{} const verifier=(c,m)=>{if(!c)throw new Attendu(m)};
const F=(async()=>{}).constructor;
try{await new F("console","fetch","verifier",e.data)({log:dire,error:dire,warn:dire,table:dire},faux,verifier);postMessage({ok:true,sortie:s.join("\\n")})}
catch(x){postMessage({ok:false,sortie:s.join("\\n"),msg:x instanceof Attendu?x.message:x.name+" : "+x.message})}}`;
function verifierJS(ex, saisie) {
  return new Promise(fin => {
    const url = URL.createObjectURL(new Blob([FIL_JS], { type: "text/javascript" })), w = new Worker(url);
    const rendre = r => { clearTimeout(t); w.terminate(); URL.revokeObjectURL(url); fin(r); };
    const t = setTimeout(() => rendre({ ok: false, msg: "Ton code tourne depuis 3 secondes : une boucle ne s'arrête sans doute jamais." }), 3000);
    w.onmessage = e => rendre(e.data); w.onerror = e => rendre({ ok: false, msg: e.message });
    w.postMessage(saisie + "\n;" + ex.test);
  });
}

// ---- Tableau croisé ----
const CHAMPS = { Ville: 1, Produit: 2, "Catégorie": 3, Vendeur: 4, Mois: -1 };
const FONCTIONS = { Somme: v => v.reduce((a, b) => a + b, 0), Nombre: v => v.length, Moyenne: v => v.reduce((a, b) => a + b, 0) / v.length };
function croiser({ l, c, v, f }) {
  const lire = (r, k) => k === "Mois" ? ["Janvier", "Février", "Mars"][+r[0].slice(3, 5) - 1] : r[CHAMPS[k]];
  const ordre = k => [...new Set(LIGNES.map(r => lire(r, k)))].sort(k === "Mois" ? () => 0 : (a, b) => a.localeCompare(b, "fr"));
  const L = l ? ordre(l) : [""], C = c ? ordre(c) : [""], iv = v === "Qté" ? 5 : 7;
  const calc = (a, b) => { const x = LIGNES.filter(r => (!l || a === null || lire(r, l) === a) && (!c || b === null || lire(r, c) === b)).map(r => r[iv]); return x.length ? FONCTIONS[f](x) : null; };
  return { L, C, corps: L.map(a => C.map(b => calc(a, b))), totL: L.map(a => calc(a, null)), totC: C.map(b => calc(null, b)), tot: calc(null, null) };
}
