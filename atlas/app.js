{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const vue = $("#vue"), DELAIS = [1, 3, 7, 16, 35];
const jour = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const dans = n => { const d = new Date(); d.setDate(d.getDate() + n); return jour(d); };
const enClair = j => { const [a, m, d] = j.split("-").map(Number); return new Date(a, m - 1, d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }); };
const nf = x => typeof x === "number" ? x.toLocaleString("fr-FR", { maximumFractionDigits: Math.abs(x) < 1 ? 4 : 2 }) : x;
const TOUTES = MODULES.flatMap(m => [...m.lecons, m.fin]), module = id => MODULES.find(m => m.id === id) || AVENIR.find(m => m.id === id);
let etatT; const dire = (t, ms = 4000) => { $("#etat").textContent = t; clearTimeout(etatT); if (ms) etatT = setTimeout(() => $("#etat").textContent = "", ms); };

// ---- Mémoire : base de la page (téléphone et PC), avec une copie locale en secours ----
// lecons/<id> {fait, connu, ex:{n:1}, rep:{n:texte}} ; cartes/<id> {boite, du} ; sujets/<id> {titre, lecons:[…]}
const M = { lecons: {}, cartes: {}, sujets: {} };
let base = null, pret = false; const attente = new Set(), encours = new Map();
try { Object.assign(M, JSON.parse(localStorage.getItem("atlas") || "{}")); } catch {}
// Un autre onglet a pu avancer : on relit et on fusionne avant d'écrire, la fiche la plus récente gagne.
function relire() {
  let change = false, autre; try { autre = JSON.parse(localStorage.getItem("atlas") || "{}"); } catch { return false; }
  for (const c of Object.keys(M)) for (const [i, v] of Object.entries(autre[c] || {})) if (!M[c][i] || (v?.maj || 0) > (M[c][i].maj || 0)) { M[c][i] = v; change = true; }
  return change;
}
let muet = false;
const local = () => { relire(); try { localStorage.setItem("atlas", JSON.stringify(M)); } catch { if (!muet) { muet = true; dire("Ce navigateur n'enregistre rien. Ouvre Atlas hors navigation privée pour garder ta progression.", 12000); } } };
function garder(coll, id, delta) {
  M[coll][id] = { ...M[coll][id], ...delta, maj: Math.max(Date.now(), (M[coll][id]?.maj || 0) + 1) }; local(); // toujours plus récent, même deux fois dans la même milliseconde
  envoyer(coll + "/" + id);
}
async function envoyer(ch) {
  attente.add(ch);
  if (!base || !pret || encours.has(ch)) return;
  encours.set(ch, 1);
  try {
    while (attente.delete(ch)) { const [c, i] = ch.split("/"); await base.doc(ch).set(JSON.parse(JSON.stringify(M[c][i]))); }
  } catch (e) { attente.add(ch); dire("Pas encore enregistré en ligne. Ton travail reste gardé sur cet appareil."); }
  encours.delete(ch);
}
async function ouvrirBase() {
  base = await window.claude?.use?.("db").catch(() => null) ?? null;
  if (!base) return;
  const vus = new Set();
  for (const c of Object.keys(M)) base.collection(c).onSnapshot(s => {
    let change = false;
    for (const d of s.docs) { const v = d.data(), l = M[c][d.id]; if (!l || (v.maj || 0) > (l.maj || 0)) { M[c][d.id] = JSON.parse(JSON.stringify(v)); change = true; } }
    if (!s.metadata.fromCache && !vus.has(c)) {
      vus.add(c);
      const la = new Map(s.docs.map(d => [d.id, d.data()]));
      for (const [i, v] of Object.entries(M[c])) if ((v.maj || 0) > (la.get(i)?.maj || 0)) attente.add(c + "/" + i); // travail fait hors ligne
      if (vus.size === 3) { pret = true; [...attente].forEach(envoyer); }
    }
    if (change) { local(); if (!$(".lecteur, .bravo, .film") && !/TEXTAREA|INPUT/.test(document.activeElement?.tagName)) afficher(true); }
  }, () => dire("L'enregistrement en ligne est coupé. Recharge la page pour le relancer."));
}
const IA = window.ATLAS_IA || "Claude"; // le nom affiché ; la version GitHub utilise Gemini
let claude_ = null; // facultatif : questions libres, relecture, nouveaux sujets
const demarrerClaude = async () => { claude_ = await window.claude?.use?.("sample").catch(() => null) ?? null; if (claude_) $$("[data-ia]").forEach(e => e.hidden = false); };
const erreurIA = e => e?.code === "rate_limited" ? `Ta limite ${IA} est atteinte pour le moment. Le reste d'Atlas continue de marcher sans elle.` : e?.code === "not_granted" ? `Il faut autoriser Atlas à utiliser ${IA} pour cette partie.` : `${IA} n'a pas répondu. Réessaie dans un instant.`;

const L = id => M.lecons[id] || {}, faite = id => !!L(id).fait;
// ---- Déblocage : une étape après l'autre, une formation après la mission de la précédente ----
const valide = m => faite(m.fin.id), libre = m => !!(m.libre || m.parallele);
// Les formations annoncées mais pas encore écrites ne bloquent jamais la suite.
const ecrites = p => p.suite.filter(id => !module(id).aVenir);
const avantLui = m => PARCOURS.filter(p => p.suite.includes(m.id)).map(p => { const e = ecrites(p); return e[e.indexOf(m.id) - 1]; });
const ouvert = m => !m.aVenir && (libre(m) || !!L("ouvre-" + m.id).ok || valide(m) || m.lecons.some(l => faite(l.id)) || avantLui(m).some(a => !a || valide(module(a))));
const etapeOuverte = l => { const m = module(l.m); if (!ouvert(m)) return false; const i = m.lecons.indexOf(l); return i < 1 || libre(m) || valide(m) || faite(l.id) || faite(m.lecons[i - 1].id); };
const suite = m => m.lecons.find(l => !faite(l.id)) || (valide(m) ? null : m.fin);
const parcours = () => PARCOURS.find(p => p.id === L("reglages").parcours) || PARCOURS[0];
const ici = p => { for (const id of ecrites(p)) { const m = module(id), l = suite(m); if (l && !valide(m)) return ouvert(m) ? l : null; } return null; };
const joursFaits = () => new Set([...TOUTES.filter(l => faite(l.id) && !L(l.id).connu).map(l => L(l.id).fait), ...Object.entries(M.lecons).filter(([id, l]) => id.startsWith("pas-") && Object.values(l.ex || {}).some(Boolean)).map(([id]) => id.slice(4))]);
const serie = () => { const j = joursFaits(); let n = 0, k = j.has(jour()) ? 0 : 1; while (j.has(dans(-k))) { n++; k++; } return n; };
const dues = () => Object.entries(M.cartes).filter(([, c]) => c.du <= jour()).map(([id]) => id).filter(id => question(id));
const leconSujet = id => { const [, s, n] = id.match(/^s-([\w-]+?)-(\d+)$/) || []; const l = M.sujets[s]?.lecons?.[n]; return l && { ...l, q: (l.quiz || []).map(x => [x.q, x.c, x.b, x.e]), id, sujet: s, n: +n }; };
const lecon = id => TOUTES.find(l => l.id === id) || leconSujet(id);
function question(id) { const k = id.lastIndexOf("_"), l = lecon(id.slice(0, k)); return l?.q?.[+id.slice(k + 1)]; }

// ---- Vues ----
const lien = l => { const f = l.m && !etapeOuverte(l); return `<li><${f ? "div class=\"verrou\"" : `a href="#l-${l.id}"`}><i class="pt ${faite(l.id) ? "f" : Object.keys(L(l.id).ex || {}).length ? "e" : ""}"></i><span>${l.mission ? "<b>Mission : </b>" : ""}${esc(l.t)}</span><small>${f ? "À débloquer" : l.d ? l.d + " min" : ""}</small></${f ? "div" : "a"}></li>`; };
const etatModule = m => m.aVenir ? "En préparation" : valide(m) ? "Badge obtenu" : ouvert(m) ? (n => `${n} étape${n > 1 ? "s faites" : " faite"} sur ${m.lecons.length}`)(m.lecons.filter(l => faite(l.id)).length) : `S'ouvre après ${avantLui(m).filter(Boolean).map(a => `la mission ${module(a).nom}`).join(" ou ")}`;
// ---- Points : calculés à partir du travail enregistré, donc les mêmes sur tous les appareils ----
const POINTS = { etape: 10, exercice: 5, mission: 50, certif: 100, video: 5, coffre: 15 };
const points = () => Object.entries(M.lecons).reduce((n, [id, l]) => n + (l.vu ? POINTS.video : 0) + (l.fait && !l.connu ? id.startsWith("quete-") ? POINTS.coffre : id.startsWith("certif-") ? POINTS.certif : id.startsWith("fin-") ? POINTS.mission : POINTS.etape : 0) + Object.values(l.ex || {}).filter(Boolean).length * POINTS.exercice, 0) + Object.values(M.cartes).reduce((n, c) => n + (c.boite || 0) * 2, 0);
const seuil = r => 25 * r * (r - 1), rangDe = p => { let r = 1; while (seuil(r + 1) <= p) r++; return r; };
const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;
// ---- Les trois choses à faire dans la journée, et leur bonus (« coffre » dans les données) ----
const QUETES = [["film", "Regarder le cours"], ["defi", "Réussir un exercice"], ["etape", "Finir l'étape"]];
const queteId = () => "quete-" + jour();
function quete(k) {
  const id = queteId(), q = L(id); if (q[k]) return;
  garder("lecons", id, { [k]: 1 });
  if (QUETES.every(([x]) => L(id)[x])) { garder("lecons", id, { fait: jour() }); dire(`Ta journée est complète : +${POINTS.coffre} points.`, 6000); feter(); }
}
const NEUF = 14, recents = () => MODULES.filter(m => m.le).sort((a, b) => b.le.localeCompare(a.le)), neuve = m => !!m.le && m.le >= dans(-NEUF);
const avancee = p => { const e = ecrites(p); return { e: e.length, v: e.filter(id => valide(module(id))).length }; };
const tuile = m => `<a class="tuile ${m.aVenir ? "avenir" : ""}" href="#m-${m.id}">${couverture(m)}${neuve(m) ? `<em>Nouveau</em>` : valide(m) ? `<em class="ok">Badge obtenu</em>` : ""}<b>${esc(m.nom)}</b><small>${[NIVEAUX[SPE.niveau[m.id]]?.[0], m.aVenir ? "en écriture" : (n => n ? `${n} sur ${m.lecons.length} étapes` : `${m.lecons.length} leçons`)(m.lecons.filter(l => faite(l.id)).length)].filter(Boolean).join(", ")}</small>${!m.aVenir && m.lecons.some(l => faite(l.id)) ? `<span class="fait"><i style="width:${m.lecons.filter(l => faite(l.id)).length / m.lecons.length * 100}%"></i></span>` : ""}</a>`;
const rail = (t, L, lien) => L.length ? `<section class="rail"><div class="rh"><h2>${t}</h2>${lien || ""}</div><div class="rl" tabindex="0" role="group" aria-label="${t}">${L.map(tuile).join("")}</div></section>` : "";

// L'enregistrement en ligne se voit sur l'accueil.
let etatLigne = "";
addEventListener("atlas-etat", ({ detail: { etat, texte } }) => { etatLigne = etat === "enregistre" ? `Enregistré en ligne à ${new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}.` : texte; const p = $("#etatl"); if (p) p.textContent = etatLigne; });
// ---- Le prof choisi : ses couleurs habillent toute la page, et le choix suit d'un appareil à l'autre ----
const PROFS = Presentateur.GENS, prof = () => [L("reglages").prof, Film.prof()].find(k => PROFS[k]) || "ines";
function habiller() {
  const k = prof(), [c, f, i] = PROFS[k].monde, R = document.documentElement.style;
  R.setProperty("--c", c); R.setProperty("--f", f); R.setProperty("--i", i);
  Film.prof(k);
}
function choisirProf(k) { garder("lecons", "reglages", { prof: k }); habiller(); }
addEventListener("atlas-prof", e => { if (e.detail !== L("reglages").prof) choisirProf(e.detail); if ($("#coach")) $("#coach").innerHTML = Presentateur.dessiner(e.detail); });

// Un petit extrait du métier, qui flotte à côté du prof.
const EXTRAITS = { excel: `=SOMME.SI(<em>"Nantes"</em>)`, python: `for vente in <em>ventes</em>:`, data: `SELECT ville, <em>SUM(ca)</em>`, projet: `À livrer : <em>la maquette</em>`, web: `&lt;h1&gt;<em>Bonjour</em>&lt;/h1&gt;`, logiciel: `git commit -m <em>"prêt"</em>`, ia: `rôle, <em>contexte</em>, format`, cyber: `https:// <em>vérifié</em>`, design: `Titre <em>48 px</em>`, digital: `taux de clic <em>4,2 %</em>`, bts: `E4, E5, <em>E6</em>`, emploi: `offre, CV, <em>entretien</em>`, etudes: `moyenne = <em>somme / n</em>` };
const extrait = m => EXTRAITS[/^(xl|excel|powerquery)/.test(m.id) ? "excel" : /python|pandas/.test(m.id) ? "python" : dessin(m)] || EXTRAITS.excel;
const semaine = F => { const lundi = (new Date().getDay() + 6) % 7; return `<ol class="semaine">${["L", "M", "M", "J", "V", "S", "D"].map((x, i) => { const f = F.has(dans(i - lundi)); return `<li class="${f ? "f" : ""} ${i === lundi ? "auj" : ""}"><span>${f ? icone("fait", 18) : x}</span></li>`; }).join("")}</ol>`; };
const cartesProfs = () => `<div class="profs">${Object.entries(PROFS).map(([k, g]) => `<button type="button" data-prof="${k}" data-pose="repos" aria-pressed="${k === prof()}" style="background:${g.monde[0]}"><b>${g.nom}</b>${Presentateur.dessiner(k)}<small>${g.style}</small></button>`).join("")}</div>`;
const univers = p => `<div class="lieux">${PARCOURS.map(x => { const { v } = avancee(x); return `<button type="button" data-ile="${x.id}" class="${LIEUX[x.id][0]}" ${x === p ? 'aria-current="true"' : ""}>${paysageDe(x.id, { l: 480, h: 420, horizon: .68, haut: .28, taille: .08, repere: .8, bateau: .34 })}<b>${x.nom}</b>${x === p ? "<small>Tu es ici</small>" : v ? `<small>${pluriel(v, "badge")}</small>` : ""}</button>`; }).join("")}</div>`;
const brancherUnivers = () => $$("[data-ile]").forEach(b => b.onclick = () => { garder("lecons", "reglages", { parcours: b.dataset.ile }); location.hash = "carte"; });

// La route d'une formation. Le voilier part de sa dernière place connue, pour qu'on le voie avancer.
const VOILE = (() => { try { return JSON.parse(localStorage.getItem("atlas_voile") || "{}"); } catch { return {}; } })();
function route(hote, m) {
  if (!hote) return;
  const E = [...m.lecons, m.fin], s = suite(m), pos = s ? E.indexOf(s) : E.length - 1, de = Math.min(VOILE[m.id] ?? pos, E.length - 1);
  traversee(hote, E.map(l => ({ t: esc(l.mission ? "Mission finale" : l.t), href: etapeOuverte(l) ? "#l-" + l.id : "", f: faite(l.id), mission: l.mission })), pos, de);
  VOILE[m.id] = pos; try { localStorage.setItem("atlas_voile", JSON.stringify(VOILE)); } catch {}
}
// ---- Les petits pas du jour : trois gestes courts, hors des leçons, choisis selon le métier et ce qui manque ----
const pasId = () => "pas-" + jour();
const hasard = t => { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = Math.imul(h ^ h >>> 15, 2246822507); return (h ^ h >>> 13) >>> 0; };
function pasDuJour() {
  const x = metier(), o = L(pasId()), faits = o.ex || {}, avant = new Set(Object.entries(M.lecons).filter(([id]) => id.startsWith("pas-") && id !== pasId() && id.slice(4) > dans(-45)).flatMap(([, l]) => Object.keys(l.ex || {})));
  const comps = x ? x.c : ["animer", "besoin", "tableur", "projetia", "technique"], T = comps.flatMap(c => PAS[c].map(([d, t], i) => ({ id: `${c}-${i}`, d, t, c })));
  if (x) for (const k of x.o) if (!L("outil-" + k).ok) { const [nom, sert, , u] = LOGICIELS_METIER[k]; T.push({ id: "outil-" + k, d: 15, t: `Ouvre ${nom} et crée ton premier essai. À quoi ça sert : ${sert[0].toLowerCase() + sert.slice(1)}.`, u, nom }); }
  const pris = new Set();
  return [2, 5, 15].map(d => {
    const deja = T.find(p => p.d === d && faits[p.id]); if (deja) { pris.add(deja.c); return { ...deja, f: 1 }; }
    // Les compétences les moins avancées passent plus souvent ; un pas fait ne revient pas avant 45 jours.
    const R = T.filter(p => p.d === d).map(p => ({ ...p, n: hasard(jour() + p.id) / 2 ** 32 + (p.c ? niveauDe(p.c) * .35 : .2) + (avant.has(p.id) ? 9 : 0) + (p.c && pris.has(p.c) ? 5 : 0) })).sort((a, b) => a.n - b.n);
    const p = R[(o.tour || 0) % R.length]; pris.add(p.c); return p; // « d'autres pas » : le suivant de la liste
  });
}
const blocPas = () => { const P = pasDuJour(), n = P.filter(p => p.f).length, x = metier(); return `<div class="dedans"><h2>Tes petits pas du jour</h2><p>${n === 3 ? "Les trois sont faits. À demain pour trois nouveaux." : x ? `Trois gestes courts vers ton métier de ${x.nom.toLowerCase().replace(/\b(it|amoa|ia)\b/g, t => t.toUpperCase())}. Un seul suffit pour garder ta série.` : "Trois gestes courts, à faire n'importe où. Un seul suffit pour garder ta série."}</p>
<ul class="pas">${P.map(p => `<li class="${p.f ? "f" : ""}"><label><input type="checkbox" data-pas="${p.id}" ${p.f ? "checked" : ""}><span><b>${p.d} min</b>${p.t}</span></label>${p.u ? `<a href="${p.u}" target="_blank" rel="noopener">Ouvrir ${p.nom}</a>` : ""}</li>`).join("")}</ul>${n < 3 ? `<button type="button" class="b s" id="autrespas">Proposer d'autres pas</button>` : ""}</div>`; };
function brancherPas() {
  const z = $("#pas"); if (!z) return; z.innerHTML = blocPas();
  // La page « Mes agents » reprend ces pas, sur ce même appareil.
  try { localStorage.setItem("pas_atlas", JSON.stringify({ jour: jour(), pas: pasDuJour().map(p => ({ t: p.t, lien: "#jour", fait: !!p.f })) })); } catch {}
  $$("[data-pas]", z).forEach(b => b.onchange = () => {
    const k = b.dataset.pas, avant = pasDuJour().filter(p => p.f).length;
    garder("lecons", pasId(), { ex: { ...(L(pasId()).ex || {}), [k]: b.checked ? 1 : 0 } });
    if (b.checked) { dire(`Un pas de plus : +${POINTS.exercice} points.`); if (avant === 2) feter(); }
    brancherPas(); $(`[data-pas="${k}"]`, z)?.focus({ preventScroll: true });
  });
  if ($("#autrespas")) $("#autrespas").onclick = () => { garder("lecons", pasId(), { tour: (L(pasId()).tour || 0) + 1 }); brancherPas(); $("#autrespas")?.focus({ preventScroll: true }); };
}
const capMetier = () => { const x = metier(), n = x && manques(x)[0]; return `<section class="bloc"><div class="dedans"><div class="surmesure cap_"><div><h2>${x ? `Objectif : ${x.nom.toLowerCase().replace(/\b(it|amoa|ia)\b/g, t => t.toUpperCase())}` : "Quel métier tu vises ?"}</h2><p>${!x ? "Atlas te dit quelles compétences, quels logiciels et quelles formations te mènent au niveau expert." : n ? `La compétence à travailler : ${COMPETENCES[n.c].nom.toLowerCase()}, avec la formation ${esc(n.m.nom)}.` : "Tout est validé pour l'instant. Bravo."}</p></div><a class="b" href="#metier">${x ? "Voir mes compétences" : "Choisir mon métier"}</a></div></div></section>`; };
function vueJour() {
  const p = parcours(), s = ici(p), mod = s && module(s.m), F = joursFaits(), auj = F.has(jour()), j = serie(), d = dues().length, pts = points(), rg = rangDe(pts), a = seuil(rg), b = seuil(rg + 1);
  const reste = Math.ceil((new Date(2027, 4, 11) - new Date()) / 864e5), g = PROFS[prof()], choisi = !!L("reglages").prof;
  const q = L(queteId()), commence = s && (Object.keys(L(s.id).ex || {}).length || posDe(s.id) > 1);
  const mot = !s ? "Bravo, ce parcours est à toi. On part où\u00a0?" : auj && q.etape ? "C'est fait pour aujourd'hui. La suite, c'est du bonus\u00a0!" : g.salut;
  const go = s ? `href="#l-${s.id}" ${s.mission || commence ? "" : "data-film"}` : `href="#carte"`;
  const blocProfs = `<section class="bloc" id="profs"><div class="dedans"><h2>Avec qui tu apprends ?</h2><p>Chaque prof a ses couleurs, son ton et son rythme. Touche pour essayer.</p>${cartesProfs()}</div></section>`;
  const BUTS = { film: [`4 min avec ${g.nom}`, "#5fa4ff"], defi: ["Une vraie manipulation", "#b8f23c"], etape: ["Et le bateau avance", "#ff8fc0"] };
  vue.innerHTML = `<section class="hero">${rayons()}<div class="dedans">
<div class="tx"><p>${s ? `${esc(mod.nom)}, ${s.mission ? "mission finale" : "ta leçon du jour"}` : esc(p.nom)}</p><h1>${s ? esc(s.t) : "Ce parcours est terminé"}</h1><p>${s ? esc(s.p) : "Tous ses badges sont à toi. Choisis un autre univers pour continuer."}</p>
<div class="act"><a class="go" ${go}><i></i>${!s ? "Choisir un parcours" : s.mission ? "Lancer la mission" : commence ? "Reprendre" : "C'est parti"}</a><button type="button" class="go clair" id="autreprof">Changer de prof</button></div></div>
<div class="leprof" id="leprof" data-pose="salue">${Presentateur.dessiner(prof())}</div><p class="bulle" id="bulle">${mot}</p>
${mod ? `<div class="chip c1" aria-hidden="true">${extrait(mod)}</div>` : ""}<div class="chip c2" aria-hidden="true"><div><i style="height:55%"></i><i style="height:100%"></i><i style="height:70%"></i><i style="height:88%"></i></div></div><div class="chip c3" aria-hidden="true">${icone("fait", 40)}</div></div>
<svg class="vague" viewBox="0 0 2400 46" preserveAspectRatio="none" aria-hidden="true"><path fill="currentColor" d="M0 24Q75 0 150 24${Array.from({ length: 15 }, (_, i) => `T${300 + i * 150} 24`).join("")}V46H0Z"/></svg></section>
${choisi ? "" : blocProfs}
<section class="bloc" id="pas"></section>
<section class="bloc"><div class="dedans"><h2>Ta leçon du jour</h2><p>${q.fait ? `Tout est fait : ${POINTS.coffre} points de bonus.` : `Les trois dans la journée, et tu gagnes ${POINTS.coffre} points de bonus.`}</p><div class="jour">${QUETES.map(([k, t], i) => `<a ${go}><svg class="an" viewBox="0 0 110 110" aria-hidden="true"><circle cx="55" cy="55" r="46"/><circle class="v" cx="55" cy="55" r="46" style="stroke:${BUTS[k][1]};stroke-dashoffset:${q[k] ? 0 : 283}"/>${q[k] ? `<path d="M36 56l13 13 26-28" fill="none" stroke="${BUTS[k][1]}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>` : `<text x="55" y="67" text-anchor="middle">${i + 1}</text>`}</svg><b>${t}</b><span>${q[k] ? "C'est fait" : BUTS[k][0]}</span></a>`).join("")}</div></div></section>
${mod ? `<section class="bloc"><div class="dedans"><h2>Cap sur ta mission : ${esc(mod.fin.t)}</h2><p>Chaque étape réussie fait avancer le bateau. À l'arrivée : ${esc(mod.preuve[0].toLowerCase() + mod.preuve.slice(1))}</p></div><div class="dedans eaux" id="hote"></div></section>` : ""}
<section class="bloc"><div class="dedans etats"><div><p>Ta semaine</p><h2>${j ? `${pluriel(j, "jour")} d'affilée` : "Lance ta série"}</h2>${semaine(F)}<p class="petit" id="etatl">${etatLigne}</p></div>
<div><p>Rang ${rg}</p><h2>${pluriel(pts, "point")}</h2><div class="barre" role="img" aria-label="${pts - a} points sur ${b - a} vers le rang ${rg + 1}"><i style="width:${(pts - a) / (b - a) * 100}%"></i></div><p class="petit">Encore ${pluriel(b - pts, "point")} pour le rang ${rg + 1}</p></div>
<div><p>Révision éclair</p><h2>${d ? `${pluriel(d, "question")} à revoir` : "Rien à revoir"}</h2>${d ? `<a class="b" href="#revision">Réviser en 2 minutes</a>` : `<p class="petit">Tes questions reviennent ici au bon moment.</p>`}</div></div>
${p.id === "bts" && reste > 0 ? `<p class="dedans rappel">Premiers écrits du BTS dans ${reste} jours.</p>` : ""}</section>
${capMetier()}
<div class="bloc"><div class="dedans">${rail("Vient d'arriver", recents().slice(0, 10), `<a href="#catalogue">Tout voir</a>`)}${rail("Ensuite, sur ta route", ecrites(p).map(module).filter(m => !valide(m) && m !== mod).slice(0, 10), `<a href="#carte">Voir le parcours</a>`)}</div></div>
${choisi ? blocProfs : ""}
<section class="bloc"><div class="dedans"><h2>Change d'univers quand tu veux</h2><p>Un univers par métier. Ta progression t'attend dans chacun.</p>${univers(p)}</div></section>`;
  if (mod) route($("#hote"), mod);
  brancherPas(); brancherUnivers();
  $("#autreprof").onclick = () => $("#profs").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" });
  $$("[data-prof]").forEach(b => b.onclick = () => {
    const k = b.dataset.prof, z = $("#leprof"); choisirProf(k);
    $$("[data-prof]").forEach(x => x.setAttribute("aria-pressed", x === b)); z.innerHTML = Presentateur.dessiner(k); z.classList.remove("saut"); z.offsetWidth; z.classList.add("saut");
    $("#bulle").textContent = PROFS[k].salut; b.dataset.pose = z.dataset.pose = "salue"; b.classList.add("joue"); z.classList.add("joue");
    Film.parler(PROFS[k].salut).then(() => { b.dataset.pose = "repos"; b.classList.remove("joue"); z.classList.remove("joue"); });
  });
}

function vueCarte() {
  const p = parcours(), s = ici(p), E = ecrites(p).map(module), N = p.suite.map(module).filter(m => m.aVenir), { v } = avancee(p), cur = s && module(s.m);
  vue.innerHTML = `<section class="entete lieu ${LIEUX[p.id][0]}">${paysageDe(p.id, { l: 1600, h: 620, horizon: .7, haut: .3, taille: .07, repere: .9, bateau: .72 })}<div class="dedans"><h1>${p.nom}</h1><p>${p.vise}.${v ? ` Déjà ${pluriel(v, "badge")} pour toi.` : ""}</p></div></section>
<div class="bloc"><div class="dedans"><div class="puces choixp" role="group" aria-label="Changer de parcours">${PARCOURS.map(x => `<button type="button" data-p="${x.id}" aria-pressed="${x === p}" style="--t:${TEINTES[x.id]}">${icone(x.id, 20)}${x.nom}</button>`).join("")}</div>
<ol class="escales">${E.map(m => { const o = ouvert(m), f = valide(m); return `<li class="${m === cur ? "ici" : f ? "f" : o ? "" : "ferme"}"><a href="#m-${m.id}">${couverture(m)}<span><b>${esc(m.nom)}</b><small>${f ? "Badge obtenu" : esc(m.but) + "."}</small></span>${m === cur ? "" : `<i>${icone(f ? "fait" : o ? "aller" : "ferme", 22)}${o ? "" : `<span class="cache">À débloquer</span>`}</i>`}</a>${m === cur ? `<div class="eaux" id="hote"></div><div class="act"><a class="go" href="#l-${s.id}"><i></i>${s.mission ? "Lancer la mission" : m.lecons.some(l => faite(l.id)) ? "Continuer" : "C'est parti"}</a></div>` : ""}</li>`; }).join("")}</ol>
<div class="surmesure"><div><h2>La route continue</h2><p>${N.length ? "Les prochaines à s'écrire :" : "De nouvelles formations, toujours plus avancées, s'ajoutent au fil des jours."}</p>${N.length ? `<div class="puces">${N.slice(0, 8).map(m => `<a href="#m-${m.id}">${esc(m.nom)}</a>`).join("")}<a href="#catalogue">et bien d'autres</a></div>` : ""}</div><a class="b" href="#sujets">Demander un sujet précis</a></div></div></div>`;
  $$("[data-p]").forEach(b => b.onclick = () => { garder("lecons", "reglages", { parcours: b.dataset.p }); afficher(); $(`[data-p=${b.dataset.p}]`)?.focus({ preventScroll: true }); });
  const r = $(".choixp"), c = $("[aria-pressed=true]", r); r.scrollLeft = c.offsetLeft - r.clientWidth / 2 + c.offsetWidth / 2;
  if (cur) route($("#hote"), cur);
  const n = $(".escales .ici"); if (n && E.indexOf(cur) > 1) setTimeout(() => scrollY < 5 && scrollTo({ top: n.getBoundingClientRect().top - 90, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }), 60);
}

const filtre = { texte: "", niveau: "", genre: "", max: 24 };
function vueCatalogue() {
  const T = [...MODULES, ...AVENIR], norme = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  vue.innerHTML = `<section class="entete">${rayons()}<div class="dedans"><h1>Qu'est-ce que tu veux apprendre ?</h1><p>Un logiciel, un métier, une matière : écris-le. De nouvelles formations arrivent chaque jour, du niveau débutant au master.</p>
<label class="cache" for="cherche">Chercher une formation ou un logiciel</label><input type="text" id="cherche" placeholder="Docker, Excel, statistiques…" autocomplete="off">
<div class="filtres" role="group" aria-label="Filtrer">${[["genre", "neuf", "Nouveautés"], ["genre", "ouvert", "Ouvertes"], ["genre", "logiciel", "Logiciels"], ...NIVEAUX.map((n, i) => ["niveau", String(i), n[0]])].map(([k, v, t]) => `<button type="button" data-f="${k}" data-v="${v}">${t}</button>`).join("")}</div></div></section><section class="bloc"><div class="dedans" id="liste" aria-live="polite"></div></section>`;
  const peindre = () => {
    $$("[data-f]").forEach(b => b.setAttribute("aria-pressed", filtre[b.dataset.f] === b.dataset.v));
    const q = norme(filtre.texte.trim()), poids = m => m.aVenir ? 2 : neuve(m) ? 0 : 1;
    const R = T.filter(m => (!q || norme([m.nom, m.but, ...m.lecons.map(l => l.t), ...(m.prevu || [])].join(" ")).includes(q)) && (filtre.niveau === "" || SPE.niveau[m.id] === +filtre.niveau) && (!filtre.genre || (filtre.genre === "neuf" ? neuve(m) : filtre.genre === "ouvert" ? !m.aVenir : SPE.logiciel.has(m.id))))
      .sort((a, b) => (q ? norme(b.nom).includes(q) - norme(a.nom).includes(q) : 0) || poids(a) - poids(b));
    const rayons = !q && filtre.niveau === "" && !filtre.genre;
    $("#liste").innerHTML = rayons ? rail("Vient d'arriver", recents().slice(0, 12)) + PARCOURS.map(p => rail(p.nom, p.suite.map(module).filter((m, i, S) => !m.aVenir || i < ecrites(p).length + 4).slice(0, 18))).join("") : R.length ? `<div class="tuiles">${R.slice(0, filtre.max).map(tuile).join("")}</div>${R.length > filtre.max ? `<div class="act"><button class="b" id="plus">En voir plus</button></div>` : ""}` : `<h2>Pas encore dans le catalogue</h2><p class="aide">Atlas peut te la préparer maintenant.</p>`;
    $("#liste").insertAdjacentHTML("beforeend", `<div class="surmesure"><div><h2>Ton sujet n'y est pas ?</h2><p>Atlas te prépare une formation de 5 étapes en une minute.</p></div><a class="b" href="#sujets" id="dem">${filtre.texte.trim() ? `Créer « ${esc(filtre.texte.trim().slice(0, 40))} »` : "Créer ma formation"}</a></div>`);
    if ($("#plus")) $("#plus").onclick = () => { filtre.max += 24; peindre(); };
    $("#dem").onclick = () => { try { if (filtre.texte.trim()) sessionStorage.setItem("sujet", filtre.texte.trim()); } catch {} };
  };
  $("#cherche").value = filtre.texte; $("#cherche").oninput = e => { filtre.texte = e.target.value; filtre.max = 24; peindre(); };
  $$("[data-f]").forEach(b => b.onclick = () => { const k = b.dataset.f; filtre[k] = filtre[k] === b.dataset.v ? "" : b.dataset.v; filtre.max = 24; peindre(); });
  peindre();
}
const certifs = m => CERTIFS.filter(c => c.m.includes(m.id)).sort((a, b) => (b.top || 0) - (a.top || 0));
const vueCertif = c => { const id = "certif-" + c.id, o = L(id).fait; return `<div class="certif"><p class="meta">${c.par}. ${c.t === "examen" ? "Examen à réussir" : "Attestation de suivi"}. ${c.l}, ${c.d}.</p><h3><a href="${c.u}" target="_blank" rel="noopener">${c.nom}</a>${c.top ? " <small>à faire en premier</small>" : ""}</h3>${c.n ? `<p>${c.n}</p>` : ""}${o ? `<p class="obt">Obtenue le ${enClair(o)}. <button class="b s" data-certif="${id}" data-non>Annuler</button></p>` : `<div class="act"><button class="b s" data-certif="${id}">Je l'ai obtenue</button></div>`}</div>`; };
function vueModule(m) {
  if (m.aVenir) return vueAVenir(m);
  const cs = certifs(m), o = ouvert(m), s = suite(m), dans_ = PARCOURS.filter(p => p.suite.includes(m.id));
  vue.innerHTML = `<div class="entete lieu fiche ${LIEUX[dessin(m)][0]}">${paysageDe(dessin(m), { l: 1600, h: 620, horizon: .7, haut: .3, taille: .07, repere: .9, bateau: 0 })}<div class="dedans"><div class="fh"><div><p class="meta">${dans_.map(p => p.nom).join(", ") || "En plus, quand tu veux"}${SPE.niveau[m.id] === undefined ? "" : `. Niveau ${NIVEAUX[SPE.niveau[m.id]][0].toLowerCase()}`}</p><h1>${m.nom}</h1><p style="margin:14px 0 0">${m.but}. ${etatModule(m)}.</p>
${o ? `<div class="act" style="margin-top:22px">${s ? `<a class="go" href="#l-${s.id}"><i></i>${s.mission ? "Lancer la mission" : m.lecons.some(l => faite(l.id)) ? "Continuer" : "C'est parti"}</a>` : ""}${!valide(m) && !s?.mission ? `<a class="b s" href="#l-${m.fin.id}">Je connais déjà : passer la mission</a>` : ""}<button class="b s" id="presente">Voir la présentation</button></div>` : ""}</div>${couverture(m)}</div><div id="film"></div></div></div>
${o ? `<div class="bloc"><div class="dedans eaux" id="hote"></div></div>` : ""}
<div class="bande"><div class="lecon">${o ? "" : `<div class="cle"><p>Cette formation est encore fermée. ${etatModule(m)}.</p><button class="b" id="ouvrir">L'ouvrir quand même</button></div>`}<h2>Les étapes</h2><ul class="liste">${[...m.lecons, m.fin].map(lien).join("")}</ul>${m.prevu.length ? `<section><h2>Bientôt en plus</h2><p class="aide">Ces leçons vont allonger la formation. Ta progression restera.</p><ul>${m.prevu.map(t => `<li>${esc(t)}</li>`).join("")}</ul></section>` : ""}
<section><h2>Ce que tu gagnes à la fin</h2><p><b>À montrer.</b> ${m.preuve}</p>${m.cv ? `<p><b>Sur ton CV.</b> ${valide(m) ? m.cv : "La ligne exacte s'ouvre avec la mission."}</p>` : ""}<p><b>Badge Atlas.</b> C'est ton repère personnel, sans valeur officielle. Pour une reconnaissance extérieure, passe une des certifications ci-dessous.</p></section>
${cs.length ? `<section><h2>Certifications gratuites à passer</h2><p class="aide">Vérifiées le 22 décembre 2026. Si un site te demande une carte bancaire, ne va pas plus loin.</p>${cs.map(vueCertif).join("")}</section>` : ""}
${m.liens.length ? `<section><h2>Pour aller plus loin</h2>${m.liens.map(([t, u]) => `<p><a href="${u}" target="_blank" rel="noopener">${t}</a></p>`).join("")}</section>` : `<p class="aide" style="margin-top:32px">Formation écrite par une IA. Les exercices de code et de calcul ont été contrôlés automatiquement, mais une erreur reste possible dans le texte.</p>`}</div></div>`;
  if (o) route($("#hote"), m);
  if ($("#presente")) $("#presente").onclick = e => { e.target.hidden = true; Film.jouer($("#film"), Film.formation(m)); };
  if ($("#ouvrir")) $("#ouvrir").onclick = () => { garder("lecons", "ouvre-" + m.id, { ok: 1 }); dire(`${m.nom} est ouverte.`); afficher(); };
  brancherCertifs();
}
function vueAVenir(m) {
  const cs = certifs(m);
  vue.innerHTML = `<div class="entete">${rayons()}<div class="lecon"><p class="meta">${PARCOURS.filter(p => p.suite.includes(m.id)).map(p => p.nom).join(", ")}. Niveau ${NIVEAUX[SPE.niveau[m.id]][0].toLowerCase()}</p><h1>${esc(m.nom)}</h1><p style="margin:14px 0 0">Atlas va bientôt l'écrire. Elle ne bloque pas la suite de ton parcours.</p></div></div>
<div class="bande"><div class="lecon"><h2>Les leçons prévues</h2><ol>${m.prevu.map(t => `<li>${esc(t)}</li>`).join("")}</ol><section><h2>La mission</h2><p>${esc(m.mission)}.</p></section>
${cs.length ? `<section><h2>Certifications gratuites à passer</h2>${cs.map(vueCertif).join("")}</section>` : ""}</div></div>`;
  brancherCertifs();
}
const brancherCertifs = () => $$("[data-certif]").forEach(b => b.onclick = () => { const non = "non" in b.dataset; garder("lecons", b.dataset.certif, { fait: non ? "" : jour() }); if (!non) dire("Bravo ! Elle est ajoutée à la page Mon CV."); afficher(true); });
function vueMission(l) {
  const m = module(l.m), x = l.mission, e = () => L(l.id), ok = () => l.ex.every((_, n) => e().ex?.[n]) && x.ok.every((_, n) => e().coches?.[n]);
  vue.innerHTML = `<div class="entete">${rayons()}<div class="lecon"><p class="meta"><a href="#m-${m.id}">${esc(m.nom)}</a>, mission finale, environ ${l.d} min</p><h1>${esc(l.t)}</h1><p style="margin:16px 0 0">${esc(x.b)}</p></div></div>
<div class="bande"><article class="lecon"><h2>Le défi</h2><p class="aide" style="margin:10px 0 24px">Sans aide cette fois. Reviens dans les étapes si tu bloques.</p>${l.ex.some(q => q.x || q.tcd) ? feuille() : ""}${l.ex.some(q => q.s) ? schema : ""}<div id="exos"></div>
<section><h2>À produire</h2><p>${esc(x.r)}</p><label for="lienp">Où la trouver (lien ou nom du fichier, facultatif)</label><input type="text" id="lienp" maxlength="300"><h3 style="margin:26px 0 4px">Vérifie avant de valider</h3><ul class="att">${x.ok.map((t, n) => `<li><label><input type="checkbox" data-c="${n}" ${e().coches?.[n] ? "checked" : ""}><span>${esc(t)}</span></label></li>`).join("")}</ul></section>
<div class="fin"><h2>${valide(m) ? "Mission validée le " + enClair(e().fait) : "Valider la mission"}</h2><p id="manque" style="margin:10px 0 0" aria-live="polite"></p><div class="act"><button class="b" id="fini">${valide(m) ? "Voir ma ligne de CV" : "Obtenir mon badge"}</button></div></div></article></div>`;
  l.ex.forEach((q, n) => $("#exos").append(exercice(l, q, n)));
  const z = $("#lienp"); z.value = e().lien || ""; z.onchange = () => garder("lecons", l.id, { lien: z.value.trim() });
  const maj = () => { const a = l.ex.filter((_, n) => !e().ex?.[n]).length, c = x.ok.filter((_, n) => !e().coches?.[n]).length; $("#manque").textContent = valide(m) ? "Tu peux la refaire quand tu veux." : a || c ? `Il reste ${[a && `${a} défi${a > 1 ? "s" : ""}`, c && `${c} point${c > 1 ? "s" : ""} à vérifier`].filter(Boolean).join(" et ")}.` : "Tout est prêt."; $("#fini").disabled = !valide(m) && !ok(); };
  $$("[data-c]").forEach(c => c.onchange = () => { garder("lecons", l.id, { coches: { ...e().coches, [c.dataset.c]: c.checked ? 1 : 0 } }); maj(); });
  apresReussite = maj; maj();
  let feteFaite = valide(m);
  $("#fini").onclick = () => { if (!valide(m)) { garder("lecons", l.id, { fait: jour(), connu: false }); const o = PARCOURS.filter(p => p.suite.includes(m.id)).map(p => { const e = ecrites(p); return e[e.indexOf(m.id) + 1]; }).filter(Boolean); dire(`Badge ${m.nom} obtenu.${o.length ? ` Tu débloques ${[...new Set(o)].map(i => module(i).nom).join(" et ")}.` : ""}`, 7000); } location.hash = "dossier"; if (!feteFaite) { feteFaite = 1; feter(); } };
}
let apresReussite = null;
const PARAG = t => esc(t).split(/\n{2,}/).map(p => `<p>${p.replace(/\n/g, "<br>")}</p>`).join("");
const corpsIA = l => l.sections.map(s => `<h3 style="margin:22px 0 8px">${esc(s.titre)}</h3>${PARAG(s.texte)}${s.code ? `<pre><code>${esc(s.code)}</code></pre>` : ""}`).join("") + (l.cle ? `<p class="cle">${esc(l.cle)}</p>` : "");

function vueLecon(l) {
  if (l.mission) return ouvert(module(l.m)) ? vueMission(l) : vueModule(module(l.m));
  if (l.m && !etapeOuverte(l)) return vueModule(module(l.m));
  const S = l.sujet && M.sujets[l.sujet], m = S ? { nom: S.titre, id: null, lecons: S.lecons.map((x, i) => ({ ...x, id: `s-${l.sujet}-${i}` })) } : MODULES.find(x => x.id === l.m);
  const i = m.lecons.findIndex(x => x.id === l.id), ap = m.lecons[i + 1] || (S ? null : m.fin);
  if (S && !l.sections) return vueAEcrire(l, S);
  if (!L(l.id).fait && !L("reglages").entier) return vueLecteur(l, m, i, ap, S);
  const etat = L(l.id);
  vue.innerHTML = `<div class="entete">${rayons()}<div class="lecon"><p class="meta"><a href="#${S ? "sujets" : "m-" + m.id}">${esc(m.nom)}</a>, étape ${i + 1} sur ${m.lecons.length}, ${l.d || 20} min</p><h1>${esc(l.t)}</h1><p style="margin:16px 0 0">${esc(l.p)}</p></div></div>
<div class="bande"><article class="lecon"><section class="revoir"><button class="b" id="revoir">Regarder le cours en vidéo</button><div id="film"></div></section><div class="corps">${S ? corpsIA(l) : l.c}</div>
<section><h2>À toi</h2>${l.ex.some(e => e.x || e.tcd) ? feuille() : ""}${l.ex.some(e => e.s) ? schema : ""}<div id="exos"></div></section>
${etat.fait ? "" : `<p><button class="b s" id="enjeu">Passer en mode carte par carte</button></p>`}<section class="quiz"><h2>Vérifie que c'est clair</h2><div id="quiz"></div></section>
<section data-ia ${claude_ ? "" : "hidden"}><h2>Une question sur cette étape ?</h2><label for="qlib">Atlas y répond avec ${IA}, donc avec ta limite ${IA}.</label><textarea id="qlib" style="min-height:80px"></textarea><div class="act"><button class="b" id="qenv">Demander</button></div><div id="qrep"></div></section>
<div class="fin"><h2>${etat.fait ? "Étape faite le " + enClair(etat.fait) : "Quand tu as fini"}</h2><p style="margin:10px 0 0">${etat.fait ? "Ses questions reviennent dans ta révision." : "Atlas la marque sur ta carte et te reposera ses questions dans quelques jours."}</p>
<div class="act"><button class="b" id="fini">${etat.fait ? (ap ? (ap.mission ? "Lancer la mission" : "Étape suivante") : "Retour au parcours") : "J'ai fini"}</button>${etat.fait ? `<button class="b s" id="defaire">Marquer comme non faite</button>` : `<button class="b s" id="connu">Je connais déjà, passer</button>`}</div></div></article></div>`;
  Atelier.pour(l).forEach(({ e, n }) => $("#exos").append(exercice(l, e, n)));
  $("#revoir").onclick = async e => { e.target.hidden = true; await Film.charger(); if ($("#film")) Film.jouer($("#film"), Film.lecon(S ? { ...l, c: corpsIA(l) } : l, S ? { ...m, id: "sujet" } : m), { fini() { if (!S) garder("lecons", l.id, { vu: jour() }); quete("film"); } }); };
  l.q.forEach((q, n) => $("#quiz").append(carteQuiz(q, ok => carteVue(l.id + "_" + n, ok))));
  const aller = () => { location.hash = ap ? "l-" + ap.id : "carte"; };
  $("#fini").onclick = () => { if (etat.fait) return aller(); terminer(l); bravo(l, m, ap); };
  if ($("#enjeu")) $("#enjeu").onclick = () => { garder("lecons", "reglages", { entier: 0 }); afficher(); };
  if ($("#connu")) $("#connu").onclick = () => { garder("lecons", l.id, { fait: jour(), connu: true }); aller(); };
  if ($("#defaire")) $("#defaire").onclick = () => { garder("lecons", l.id, { fait: "" }); afficher(); };
  $("#qenv").onclick = () => demander($("#qrep"), $("#qenv"), `Tu es Atlas, guide de formation bienveillant pour une personne en BTS SIO SLAM qui vise la gestion de projet et la data. Réponds en français simple, en moins de 200 mots, sans mise en forme Markdown.\nLeçon : ${l.t}\nContenu : ${$("article .corps").innerText.slice(0, 5000)}\n\nSa question : ${$("#qlib").value}`, $("#qlib").value);
}
// ---- Le lecteur : une carte à la fois, puis les questions, puis la pratique ----
function terminer(l) {
  garder("lecons", l.id, { fait: jour(), connu: false }); quete("etape"); garderPos(l.id, 0);
  l.q.forEach((_, n) => { const c = l.id + "_" + n; if (!M.cartes[c]) garder("cartes", c, { boite: 0, du: dans(1) }); });
}
const POS = (() => { try { return JSON.parse(localStorage.getItem("atlas_pos") || "{}"); } catch { return {}; } })();
function posDe(id) { return POS[id] || 0; }
function garderPos(id, n) { n ? POS[id] = n : delete POS[id]; try { localStorage.setItem("atlas_pos", JSON.stringify(POS)); } catch {} }
// Coupe le cours en cartes courtes, sans jamais séparer un titre de son texte.
function decouper(html) {
  const t = document.createElement("div"); t.innerHTML = html;
  const cartes = []; let c = [], n = 0; const poser = () => { if (c.length) cartes.push(c); c = []; n = 0; };
  for (const e of [...t.children]) {
    const long = e.textContent.length, titre = /^H\d$/.test(e.tagName), seul = e.classList.contains("cle");
    if (seul || titre && n > 0 || n > 60 && n + long > 520) poser();
    c.push(e); n += titre ? 0 : long; if (seul) poser();
  }
  poser();
  return cartes.map(x => ({ cle: x[0].classList.contains("cle"), html: x.map(e => e.outerHTML).join("") }));
}
function vueLecteur(l, m, i, ap, S) {
  const E = Atelier.pour(l), cartes = [{ g: "debut" }, { g: "film" }, ...decouper(S ? corpsIA(l) : l.c).map(c => ({ g: "cours", ...c })), ...l.q.map((q, n) => ({ g: "quiz", q, n })), ...E.map(({ e, n }, i) => ({ g: "pratique", e, n, i }))];
  let k = Math.min(posDe(l.id), cartes.length - 1), rate = 0; const depart = points(), retour = S ? "sujets" : "carte";
  vue.innerHTML = `<div class="lecteur">${rayons()}<div class="haut"><a href="#${retour}" aria-label="Quitter la leçon">${icone("croix")}</a><div class="barre" id="av" role="progressbar" aria-label="Avancée dans la leçon" aria-valuemin="0" aria-valuemax="100"><i></i></div><b id="pts" aria-label="Points"></b></div>
<div class="coach" id="coach" aria-hidden="true">${Presentateur.dessiner(prof())}</div><div class="scene" id="scene" tabindex="-1"></div><div class="bas"><button class="b s" id="prec">Retour</button><button class="b s" data-ia ${claude_ ? "" : "hidden"} id="aider">Poser une question</button><button class="b gros" id="suiv">Continuer</button></div>
<dialog id="ask"><form method="dialog"><h2>Ta question</h2><label for="qlib">Atlas y répond avec ${IA}, donc avec ta limite ${IA}.</label><textarea id="qlib"></textarea><div class="act"><button type="button" class="b" id="qenv">Demander</button><button class="b s">Fermer</button></div><div id="qrep"></div></form></dialog></div>`;
  const z = $("#scene"), coach = $("#coach"), suiv = $("#suiv"), etiquette = (t, gras) => { suiv.textContent = t; suiv.classList.toggle("discret", !gras); };
  const compter = () => { $("#pts").textContent = `+${Math.max(0, points() - depart)}`; };
  const peindre = premier => {
    const c = cartes[k]; Film.stop(); garderPos(l.id, k); $("#lire")?.remove(); compter(); suiv.disabled = false; etiquette("Continuer", true); apresReussite = compter;
    $("#av i").style.width = k / cartes.length * 100 + "%"; $("#av").setAttribute("aria-valuenow", Math.round(k / cartes.length * 100));
    coach.dataset.pose = { debut: "salue", cours: c.cle ? "insiste" : "montre", quiz: "explique", pratique: "repos" }[c.g] || "repos"; $("#prec").style.visibility = k ? "" : "hidden"; $(".lecteur").classList.toggle("affiche", c.g === "debut"); $(".lecteur").classList.toggle("aufilm", c.g === "film"); z.className = "scene " + c.g + (c.cle ? " retenir" : "");
    if (c.g === "debut") {
      z.innerHTML = `<p class="fil">${esc(m.nom)}, étape ${i + 1} sur ${m.lecons.length}, ${l.d || 20} min</p><h1>${esc(l.t)}</h1><p class="accroche">${esc(l.p)}</p><p class="act"><button class="b s" id="lireplutot">Lire le cours</button><button class="b s" id="connu">Je connais déjà, passer</button><button class="b s" id="entier">Tout voir sur une page</button></p>`;
      etiquette("Regarder le cours", true); $("#lireplutot").onclick = () => { k = 2; peindre(); };
      $("#connu").onclick = () => { garder("lecons", l.id, { fait: jour(), connu: true }); location.hash = ap ? "l-" + ap.id : retour; };
      $("#entier").onclick = () => { garder("lecons", "reglages", { entier: 1 }); afficher(); };
    } else if (c.g === "film") {
      z.innerHTML = `<div id="film"><p class="aide">La vidéo se prépare…</p></div>`; etiquette("Passer aux questions", false);
      suiv.insertAdjacentHTML("beforebegin", `<button class="b s" id="lire">Lire le cours</button>`); $("#lire").onclick = () => { k++; peindre(); };
      Film.charger().then(() => { if (cartes[k] !== c || !$("#film")) return; Film.jouer($("#film"), Film.lecon(S ? { ...l, c: corpsIA(l) } : l, S ? { ...m, id: "sujet" } : m), { fini() { if (!S) garder("lecons", l.id, { vu: jour() }); quete("film"); compter(); etiquette("Passer aux questions", true); } }); });
    } else if (c.g === "cours") z.innerHTML = c.cle ? `<h2>À retenir</h2>${c.html}` : c.html;
    else if (c.g === "quiz") {
      z.innerHTML = `<p class="fil">${c.bis ? "On y revient" : "Question éclair"}</p>`; suiv.disabled = true;
      const f = carteQuiz(c.q, ok => { if (!c.bis) carteVue(l.id + "_" + c.n, ok); if (!ok) { rate++; let d = k + 1; while (cartes[d]?.g === "quiz") d++; cartes.splice(d, 0, { ...c, bis: true }); } z.classList.add(ok ? "bon" : "faux"); coach.dataset.pose = ok ? "salue" : "insiste"; if (ok) feter(45); compter(); suiv.disabled = false; suiv.focus({ preventScroll: true }); });
      f.className = "quiz"; z.append(f);
    } else {
      z.innerHTML = `<p class="fil">À toi${E.length > 1 ? `, exercice ${c.i + 1} sur ${E.length}` : " de jouer"}</p>${c.e.x || c.e.tcd ? feuille() : ""}${c.e.s ? schema : ""}`; z.append(exercice(l, c.e, c.n));
      const voir = () => { const ok = L(l.id).ex?.[c.n]; compter(); etiquette(ok ? k === cartes.length - 1 ? "Terminer" : "Continuer" : "Passer pour l'instant", ok); };
      apresReussite = voir; voir();
    }
    if (!premier) { scrollTo(0, 0); z.focus({ preventScroll: true }); }
  };
  suiv.onclick = () => { if (cartes[k].g === "film") { k = Math.max(2, cartes.findIndex(c => c.g === "quiz" || c.g === "pratique")); return peindre(); } Film.stop(); if (++k < cartes.length) return peindre(); terminer(l); bravo(l, m, ap, points() - depart, rate, S); };
  $("#prec").onclick = () => { if (k) { k = cartes[k - 1].g === "cours" && cartes[k].g !== "cours" && L(l.id).vu ? 1 : k - 1; peindre(); } };
  $("#aider").onclick = () => $("#ask").showModal();
  $("#qenv").onclick = () => demander($("#qrep"), $("#qenv"), `Tu es Atlas, guide de formation bienveillant pour une personne en BTS SIO SLAM qui vise la gestion de projet et la data. Réponds en français simple, en moins de 200 mots, sans mise en forme Markdown.\nLeçon : ${l.t}\nCe que l'élève lit : ${(cartes[k].g === "film" ? cartes.filter(c => c.g === "cours").map(c => c.html.replace(/<[^>]+>/g, " ")).join(" ") : z.innerText).slice(0, 5000)}\n\nSa question : ${$("#qlib").value}`, $("#qlib").value);
  peindre(true);
}
// ---- Les confettis, aux couleurs des profs ----
function feter(n = 130) {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  $("#conf")?.remove(); const c = document.createElement("canvas"); c.id = "conf"; c.setAttribute("aria-hidden", "true"); document.body.append(c);
  const x = c.getContext("2d"), W = c.width = innerWidth, H = c.height = innerHeight, C = Object.values(PROFS).map(g => g.monde[0]);
  const P = Array.from({ length: n }, () => ({ x: W * (.2 + Math.random() * .6), y: H * .55, a: Math.random() * 14 - 7, b: -9 - Math.random() * 13, r: Math.random() * 7, c: C[Math.random() * 6 | 0], s: 7 + Math.random() * 10 }));
  let k = 0; (function tour() {
    if (!c.isConnected) return; x.clearRect(0, 0, W, H); if (k++ > 130) return c.remove();
    for (const p of P) { p.x += p.a; p.y += p.b; p.b += .45; p.a *= .985; p.r += .16; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .66 * Math.abs(Math.cos(p.r * 1.7)) + 2); x.restore(); }
    requestAnimationFrame(tour);
  })();
}
const BRAVOS = ["Et une de plus !", "Bien joué !", "Ça avance !", "C'est dans la poche !"];
function bravo(l, m, ap, gagne, rate = 0, S) {
  const j = serie(), n = points(), rg = rangDe(n), monte = gagne > 0 && rangDe(n - gagne) < rg;
  vue.innerHTML = `<section class="bravo">${rayons()}<div class="dedans"><div class="coach" data-pose="salue" aria-hidden="true">${Presentateur.dessiner(prof())}</div><div class="tx"><p>${esc(m.nom)}, ${esc(l.t)}</p><h1>${monte ? `Rang ${rg} atteint` : BRAVOS[[...l.id].reduce((a, c) => a + c.charCodeAt(0), 0) % 4]}</h1>${rate ? "<p>Les questions ratées reviendront dans ta révision.</p>" : ""}
<ul>${gagne ? `<li><b>+${gagne}</b> points</li>` : ""}<li><b>${j}</b> ${j > 1 ? "jours d'affilée" : "jour de série"}</li></ul>
<div class="act">${ap ? `<a class="go" href="#l-${ap.id}"><i></i>${ap.mission ? "Lancer la mission" : "Étape suivante"}</a>` : ""}<a class="go clair" href="#${S ? "sujets" : "jour"}">${S ? "Mes sujets" : "Retour à l'accueil"}</a></div></div></div></section>${S ? "" : `<div class="bloc"><div class="dedans eaux" id="hote"></div></div>`}`;
  if (!S) route($("#hote"), module(l.m));
  feter(); scrollTo(0, 0); $("h1", vue).tabIndex = -1; $("h1", vue).focus({ preventScroll: true });
}
async function demander(zone, bouton, consigne, saisie) {
  if (!saisie.trim()) return dire("Écris d'abord ton texte.");
  bouton.disabled = true; zone.innerHTML = `<div class="rep">Atlas réfléchit…</div>`; const r = zone.firstChild;
  try { const x = await claude_(consigne, { onText: t => { r.textContent = t.text; } }); r.textContent = x.text; } catch (e) { r.textContent = erreurIA(e); }
  bouton.disabled = false;
}

// ---- Exercices ----
const lettre = i => String.fromCharCode(65 + i);
const feuille = () => { const g = grille(); return `<p class="aide" style="margin-bottom:8px">Ta feuille de calcul : les ventes en A:H, le catalogue en J:L. Ta réponse s'affiche en N.</p><div class="feuille" id="feuille" tabindex="0" role="region" aria-label="Feuille de calcul"><table><thead><tr><th></th>${[...Array(12)].map((_, i) => `<th>${lettre(i)}</th>`).join("")}<th>N</th></tr></thead><tbody>${g.map((r, i) => `<tr><th>${i + 1}</th>${r.map(c => `<td class="${typeof c === "number" ? "n" : ""}">${c === null ? "" : nf(c)}</td>`).join("")}<td data-r="${i}">${i ? "" : "Ta réponse"}</td></tr>`).join("")}</tbody></table></div><div class="act" style="margin:0 0 26px"><button class="b s" id="copier" type="button">Copier les données</button></div>`; };
const schema = `<div class="scroll"><table><thead><tr><th>Table</th><th>Colonnes</th></tr></thead><tbody><tr><td><code>clients</code></td><td>id, nom, ville, segment</td></tr><tr><td><code>produits</code></td><td>id, nom, categorie, prix, cout, fournisseur</td></tr><tr><td><code>ventes</code></td><td>id, date, client_id, produit_id, vendeur, quantite</td></tr></tbody></table></div>`;
document.addEventListener("click", async e => {
  if (e.target.id !== "copier") return;
  try { await navigator.clipboard.writeText(grille().map(r => r.map(c => c ?? "").join("\t")).join("\n")); dire("Copié. Colle dans la cellule A1 de ton tableur."); } catch { dire("La copie est bloquée ici. Sélectionne le tableau à la main."); }
});
const tableRes = t => `<div class="res scroll"><table><thead><tr>${t.columns.map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${t.values.slice(0, 50).map(r => `<tr>${r.map(c => `<td>${esc(c === null ? "NULL" : nf(c))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
function exercice(l, e, n) {
  if (e.at && !e.h) return Atelier.monter(e, { deja: !!L(l.id).ex?.[n], reussi() { garder("lecons", l.id, { ex: { ...L(l.id).ex, [n]: 1 } }); quete("defi"); feter(45); apresReussite?.(); } });
  const d = document.createElement("div"), k = `r-${l.id}-${n}`, avant = L(l.id).rep?.[n]; d.className = "ex";
  const enonce = e.x || e.s || e.y || e.h || e.j || e.g || e.n || e.tcd || e.o, bloc = e.s || e.y || e.h || e.j, val = avant ?? e.dep ?? "";
  const champ = e.x ? `<label for="${k}">Ta formule${e.tirer ? ", écrite pour la ligne 2" : ""}</label><input type="text" class="code" id="${k}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="=">`
    : e.g ? `<label for="${k}">Ta réponse</label><input type="text" class="code" id="${k}" autocomplete="off" autocapitalize="off" spellcheck="false">`
    : bloc ? `<label for="${k}">${e.s ? "Ta requête" : "Ton code"}</label><textarea class="code" id="${k}" rows="${e.s ? 5 : Math.max(9, Math.min(18, (e.dep || "").split("\n").length + 4))}" autocapitalize="off" spellcheck="false"></textarea>`
    : e.n ? `<label for="${k}">Ta réponse</label><input type="text" inputmode="decimal" id="${k}" style="max-width:200px">`
    : e.o ? `${e.chrono ? `<p class="chrono" id="c-${k}">${e.chrono}:00</p><div class="act" style="margin:8px 0 16px"><button class="b s" data-chrono>Lancer le minuteur</button></div>` : ""}<label for="${k}">Ta réponse</label><textarea id="${k}" rows="7"></textarea>`
    : `<div class="zones">${[["l", "Lignes", Object.keys(CHAMPS)], ["c", "Colonnes", ["", ...Object.keys(CHAMPS)]], ["v", "Valeurs", ["CA", "Qté"]], ["f", "Calcul", Object.keys(FONCTIONS)]].map(([c, t, o]) => `<div><label for="${k}-${c}">${t}</label><select id="${k}-${c}" data-z="${c}">${o.map(x => `<option value="${x}">${x || "(aucune)"}</option>`).join("")}</select></div>`).join("")}</div><div data-tcd></div>`;
  d.innerHTML = `<p>${esc(enonce)}</p>${champ}<div class="act"><button class="b" data-ok>${e.o ? "Comparer avec les points attendus" : e.y || e.j ? "Exécuter et vérifier" : e.h ? "Afficher et vérifier" : "Vérifier"}</button>${e.aide ? `<button class="b s" data-aide>Un indice</button>` : ""}${e.sol ? `<button class="b s" data-sol hidden>Voir une solution</button>` : ""}${e.o ? `<button class="b s" data-ia data-relire ${claude_ ? "" : "hidden"}>Faire relire par ${IA}</button>` : ""}</div>${e.h ? `<div class="zap"></div>` : ""}<div class="ret" aria-live="polite"></div>`;
  const z = $("#" + CSS.escape(k), d), ret = $(".ret", d), ok = $("[data-ok]", d), ap = $(".zap", d);
  const reussi = () => { garder("lecons", l.id, { ex: { ...L(l.id).ex, [n]: 1 } }); quete("defi"); feter(45); apresReussite?.(); };
  const montrer = (juste, msg, suite = "") => { ret.className = "ret " + (juste ? "ok" : "ko"); ret.innerHTML = `<p>${esc(msg)}</p>${suite}`; if (juste) reussi(); else if ($("[data-sol]", d)) $("[data-sol]", d).hidden = false; };
  if (z) {
    z.value = val; let t;
    z.oninput = () => { clearTimeout(t); t = setTimeout(() => garder("lecons", l.id, { rep: { ...L(l.id).rep, [n]: z.value } }), 900); };
    if (e.y || e.j || e.h) z.addEventListener("keydown", v => { if (v.key === "Tab" && !v.shiftKey) { v.preventDefault(); z.setRangeText(e.y ? "    " : "  ", z.selectionStart, z.selectionEnd, "end"); } });
    if (e.x || e.n || e.g) z.addEventListener("keydown", v => { if (v.key === "Enter") ok.click(); });
    if (bloc) z.addEventListener("keydown", v => { if (v.key === "Enter" && (v.ctrlKey || v.metaKey)) ok.click(); });
  }
  if (L(l.id).ex?.[n]) { ret.className = "ret ok"; ret.innerHTML = "<p>Déjà réussi. Tu peux le refaire.</p>"; }
  if (e.tcd) {
    const lire = () => Object.fromEntries($$("[data-z]", d).map(s => [s.dataset.z, s.value]));
    const peindre = () => { const o = lire(), p = croiser(o), c = v => `<td class="n">${v === null ? "" : nf(v)}</td>`; $("[data-tcd]", d).innerHTML = `<div class="feuille"><table><thead><tr><th>${esc(o.l)}</th>${o.c ? p.C.map(x => `<th>${esc(x)}</th>`).join("") : ""}<th>Total</th></tr></thead><tbody>${p.L.map((x, i) => `<tr><td>${esc(x)}</td>${o.c ? p.corps[i].map(c).join("") : ""}${c(p.totL[i])}</tr>`).join("")}<tr><td><b>Total</b></td>${o.c ? p.totC.map(c).join("") : ""}${c(p.tot)}</tr></tbody></table></div>`; };
    $$("[data-z]", d).forEach(s => s.onchange = peindre); $(`[data-z=l]`, d).value = "Mois"; peindre();
    ok.onclick = () => { const o = lire(), b = e.but, axes = (o.l === b.l && o.c === b.c) || (b.c && o.l === b.c && o.c === b.l), mes = o.f === b.f && (o.f === "Nombre" || o.v === b.v); montrer(axes && mes, axes && mes ? "Exact, ce tableau répond à la question." : !axes ? "Les axes ne correspondent pas encore. Relis ce qui suit « par »." : "Les axes sont bons. Vérifie la valeur et le calcul."); };
  } else if (e.n) ok.onclick = () => { const v = parseFloat(z.value.replace(/\s/g, "").replace(",", ".")); isNaN(v) ? montrer(false, "Écris un nombre.") : montrer(Math.abs(v - e.rep) <= (e.tol || 1e-9), Math.abs(v - e.rep) <= (e.tol || 1e-9) ? "Exact." : "Ce n'est pas encore ça."); };
  else if (e.g) ok.onclick = () => { const v = z.value.trim().replace(/\s+/g, " "), j = e.ok.test(v); v ? montrer(j, j ? "Exact." : "Ce n'est pas encore ça. Vérifie chaque mot et les espaces.") : montrer(false, "Écris ta réponse d'abord."); };
  else if (e.o) ok.onclick = () => {
    if (z.value.trim().length < (e.min || 40)) return montrer(false, "Écris un peu plus avant de comparer, même au brouillon.");
    ret.className = "ret"; ret.innerHTML = `<p>Coche ce que ta réponse contient vraiment.</p><ul class="att">${e.attendus.map(a => `<li><label><input type="checkbox"><span>${esc(a)}</span></label></li>`).join("")}</ul><p class="aide" data-bilan>Ce que tu ne peux pas cocher, ajoute-le dans ta réponse : c'est là que tu progresses.</p>`;
    const C = $$("[type=checkbox]", ret); let gagne = false;
    if (!C.length) return reussi();
    C.forEach(c => c.onchange = () => { const reste = C.filter(x => !x.checked).length; $("[data-bilan]", ret).textContent = reste ? `Encore ${pluriel(reste, "point")} à ajouter dans ta réponse, puis à cocher.` : "Ta réponse est complète."; if (!reste && !gagne) { gagne = true; reussi(); } });
  };
  else ok.onclick = async () => {
    if (!z.value.trim()) return montrer(false, "Écris ta réponse d'abord.");
    ok.disabled = true; if (ap) ap.innerHTML = ""; ret.className = "ret"; ret.innerHTML = `<p>${e.y && !py ? "Python se charge, compte quelques secondes la première fois…" : "Vérification…"}</p>`;
    try {
      const r = await (e.x ? verifierExcel : e.s ? verifierSQL : e.j ? verifierJS : e.h ? verifierHTML : verifierPython)(e, z.value, e.h && ap);
      let s = "";
      if (r.table) s = tableRes(r.table);
      if (r.sortie) s = `<pre>${esc(r.sortie)}</pre>`;
      if (e.x) { $$("#feuille [data-r]").forEach(c => { const v = r.valeurs?.[c.dataset.r - 1]; if (+c.dataset.r) { c.textContent = v === undefined ? "" : v?.err || nf(v); c.className = v === undefined ? "" : "n r"; } }); if (r.valeurs) s = `<p style="font-weight:400">Résultat${e.tirer ? " en ligne 2" : ""} : <b>${esc(r.valeurs[0]?.err || nf(r.valeurs[0]))}</b></p>`; if (r.valeurs) $("#feuille").scrollLeft = 9999; }
      montrer(r.ok, r.ok ? "Exact, bien joué." : r.msg, s);
    } catch (x) { montrer(false, x.message); }
    ok.disabled = false;
  };
  if (e.aide) $("[data-aide]", d).onclick = v => { v.target.outerHTML = `<span class="aide">${esc(e.aide)}</span>`; };
  if (e.sol) $("[data-sol]", d).onclick = v => { v.target.hidden = true; ret.insertAdjacentHTML("beforeend", `<pre>${esc(e.sol)}</pre>`); };
  if (e.o) $("[data-relire]", d).onclick = v => demander(ret, v.target, `Tu es Atlas, guide de formation exigeant et bienveillant. Relis la réponse d'une personne en BTS SIO SLAM. En français simple, sans Markdown, moins de 180 mots : ce qui est réussi, les deux améliorations les plus utiles, puis une version améliorée d'une de ses phrases. N'invente rien sur elle.\nConsigne : ${e.o}\nPoints attendus : ${e.attendus.join(" ; ")}\nSa réponse : ${z.value}`, z.value);
  if (e.chrono) { let fin = 0, tic; const b = $("[data-chrono]", d), a = $(".chrono", d); b.onclick = () => { clearInterval(tic); if (fin) { fin = 0; a.textContent = e.chrono + ":00"; b.textContent = "Lancer le minuteur"; return; } fin = Date.now() + e.chrono * 6e4; b.textContent = "Remettre à zéro"; tic = setInterval(() => { const r = Math.max(0, Math.round((fin - Date.now()) / 1000)); a.textContent = `${Math.floor(r / 60)}:${String(r % 60).padStart(2, "0")}`; if (!r || !a.isConnected) clearInterval(tic); }, 250); }; }
  return d;
}
function carteQuiz([t, choix, bon, pourquoi], fait) {
  const f = document.createElement("fieldset"), ordre = choix.map((_, i) => i).sort(() => Math.random() - .5);
  f.innerHTML = `<legend>${esc(t)}</legend>${ordre.map(i => `<button type="button" class="choix" data-i="${i}">${esc(choix[i])}</button>`).join("")}<div aria-live="polite"></div>`;
  f.onclick = e => { const b = e.target.closest(".choix"); if (!b || b.disabled) return; const ok = +b.dataset.i === bon; $$(".choix", f).forEach(x => { x.disabled = true; if (+x.dataset.i === bon) x.classList.add("v"); }); if (!ok) b.classList.add("x"); f.lastChild.innerHTML = `<p>${ok ? "Oui. " : "Pas tout à fait. "}${esc(pourquoi)}</p>`; fait(ok); };
  return f;
}
const carteVue = (id, ok) => { const b = ok ? Math.min((M.cartes[id]?.boite ?? 0) + 1, 5) : 0; garder("cartes", id, { boite: b, du: dans(b ? DELAIS[b - 1] : 1) }); };

function vueRevision() {
  const ids = dues().sort(() => Math.random() - .5).slice(0, 8); let i = 0, bons = 0;
  vue.innerHTML = `<div class="entete">${rayons()}<div class="lecon"><h1>Révision éclair</h1><p style="margin:14px 0 0">Une bonne réponse éloigne la question : 1, 3, 7, 16, puis 35 jours. Une erreur la ramène demain.</p></div></div><div class="bande"><div class="lecon quiz" id="rv"></div></div>`;
  const r = $("#rv");
  const suite = () => {
    if (i >= ids.length) { r.innerHTML = ids.length ? `<h2>${bons} sur ${ids.length}</h2><p style="margin:14px 0">${bons === ids.length ? "Tout est bien en place." : "Les erreurs reviendront demain, c'est le but."}</p><a class="b" href="#jour">Retour à l'accueil</a>` : `<h2>Rien à revoir aujourd'hui</h2><p style="margin:14px 0">Les questions arrivent le lendemain de chaque étape.</p><a class="b" href="#jour">Retour à l'accueil</a>`; return; }
    const id = ids[i++], l = lecon(id.slice(0, id.lastIndexOf("_")));
    r.innerHTML = `<p class="meta">Question ${i} sur ${ids.length}, tirée de <a href="#l-${l.id}">${esc(l.t)}</a></p>`;
    r.append(carteQuiz(question(id), ok => { bons += ok; carteVue(id, ok); const b = document.createElement("button"); b.className = "b"; b.textContent = i < ids.length ? "Question suivante" : "Voir le résultat"; b.onclick = suite; r.append(b); b.focus(); }));
  };
  suite();
}

// ---- Autres sujets : Claude écrit le parcours, puis chaque leçon à l'ouverture ----
const PROFIL = "Élève : en 2e année de BTS SIO option SLAM, vise une alternance en gestion de projet (PO, chef de projet, business analyst) ou en data. Écris en français simple, concret, sans Markdown et sans emoji. N'invente ni lien ni source.";
function vueSujets() {
  const S = Object.entries(M.sujets).sort((a, b) => (b[1].cree || "").localeCompare(a[1].cree || ""));
  vue.innerHTML = `<div class="entete">${rayons()}<div class="lecon"><h1>Une formation sur mesure</h1><p style="margin:16px 0">Écris un sujet lié à tes études ou à ton métier. Atlas prépare une formation de 5 étapes, avec exercices et questions, et le garde ici.</p>
<label for="sujet">Ton sujet</label><div class="saisie"><input type="text" id="sujet" maxlength="140" placeholder="Par exemple : Next.js pour débuter"><button class="b" id="creer">Créer la formation</button></div>
<div class="puces">${["Docker", "UML et Merise", "Next.js", "WordPress", "Jira en pratique", "Tests logiciels"].map(x => `<button type="button">${x}</button>`).join("")}</div><p style="margin:0;font-size:16px">Cette partie utilise ta limite ${IA}. Tout le reste d'Atlas marche sans.</p></div></div>
<div class="bande"><div class="lecon"><div id="att"></div>${S.length ? S.map(([id, s]) => `<section style="margin:0 0 48px"><h2>${esc(s.titre)}</h2><ul class="liste">${s.lecons.map((l, i) => lien({ ...l, d: l.d || 20, id: `s-${id}-${i}` })).join("")}</ul></section>`).join("") : `<h2>Tes parcours arriveront ici</h2><p style="margin-top:14px">Une fois créés, ils restent disponibles et leurs questions rejoignent ta révision.</p>`}</div></div>`;
  const z = $("#sujet"); try { z.value = sessionStorage.getItem("sujet") || ""; } catch {}
  z.oninput = () => { try { sessionStorage.setItem("sujet", z.value); } catch {} };
  $(".puces").onclick = e => { if (e.target.tagName === "BUTTON") { z.value = e.target.textContent; z.oninput(); z.focus(); } };
  z.onkeydown = e => { if (e.key === "Enter") $("#creer").click(); };
  $("#creer").onclick = async () => {
    const t = z.value.trim(), b = $("#creer"); if (!t) return z.focus();
    if (!claude_) return dire(`${IA} n'est pas disponible ici pour le moment.`);
    b.disabled = true; $("#att").innerHTML = `<p class="cle">Atlas trace le parcours…</p>`;
    try {
      const r = await claude_.json(`${PROFIL}\nCrée un parcours progressif de 5 leçons de 20 minutes sur : « ${t} ». Du plus simple au plus utile en entreprise. Réponds seulement en JSON : {"titre":"2 à 5 mots","lecons":[{"t":"titre court","p":"à quoi ça sert dans le métier, 1 ou 2 phrases"}]}`);
      if (!r?.titre || !r.lecons?.length) throw 0;
      const id = Date.now().toString(36);
      garder("sujets", id, { titre: String(r.titre).slice(0, 80), cree: jour(), lecons: r.lecons.slice(0, 6).map(l => ({ t: String(l.t), p: String(l.p) })) });
      try { sessionStorage.removeItem("sujet"); } catch {} if (location.hash === "#sujets") vueSujets();
    } catch (e) { if ($("#att")) $("#att").innerHTML = `<p class="cle">${erreurIA(e)}</p>`; b.disabled = false; }
  };
}
const enEcriture = new Set();
async function vueAEcrire(l, S) {
  vue.innerHTML = `<div class="entete">${rayons()}<div class="lecon"><p class="meta"><a href="#sujets">${esc(S.titre)}</a>, étape ${l.n + 1} sur ${S.lecons.length}</p><h1>${esc(l.t)}</h1><p style="margin:16px 0 0">${esc(l.p)}</p></div></div><div class="bande"><div class="lecon" id="ecr"><button class="b">Écrire cette étape</button><p class="aide" style="margin-top:12px">Atlas la prépare avec ${IA} en une minute environ, puis la garde.</p></div></div>`;
  const z = $("#ecr"), hash = location.hash;
  const ecrire = async () => {
    if (!claude_) return dire(`${IA} n'est pas disponible ici pour le moment.`);
    if (enEcriture.has(l.id)) return; enEcriture.add(l.id);
    z.innerHTML = `<h2>Atlas écrit ton étape…</h2><p class="aide" style="margin-top:12px">Tu peux rester ici, elle s'affiche dès qu'elle est prête.</p>`;
    try {
      const r = await claude_.json(`${PROFIL}\nParcours « ${S.titre} » : ${S.lecons.map(x => x.t).join(" ; ")}.\nÉcris la leçon ${l.n + 1} : « ${l.t} ». Réponds seulement en JSON : {"sections":[{"titre":"","texte":"80 à 130 mots, paragraphes séparés par une ligne vide","code":"exemple court ou chaîne vide"}],"cle":"l'idée à retenir, 1 ou 2 phrases","ex":[{"o":"consigne d'un exercice concret","attendus":["3 à 4 points vérifiables"]}],"q":[["question",["choix","choix","choix"],0,"explication"]]}. 3 sections, 1 ou 2 exercices, 3 questions ; le nombre est la position du bon choix.`, { modelTier: "default" });
      const q = (r.q || []).filter(x => Array.isArray(x) && Array.isArray(x[1]) && x[1][x[2]] !== undefined).map(x => ({ q: String(x[0]), c: x[1].map(String), b: x[2], e: String(x[3] || "") }));
      if (!r.sections?.length || !q.length) throw 0;
      const lecons = JSON.parse(JSON.stringify(M.sujets[l.sujet].lecons));
      lecons[l.n] = { ...lecons[l.n], sections: r.sections.map(s => ({ titre: String(s.titre), texte: String(s.texte), code: String(s.code || "") })), cle: String(r.cle || ""), ex: (r.ex || []).map(x => ({ o: String(x.o), attendus: (x.attendus || []).map(String), min: 40 })), quiz: q };
      garder("sujets", l.sujet, { lecons }); if (location.hash === hash) afficher();
    } catch (e) { if (z.isConnected) { z.innerHTML = `<p class="cle">${erreurIA(e)}</p><button class="b">Réessayer</button>`; $(".b", z).onclick = ecrire; } }
    enEcriture.delete(l.id);
  };
  $(".b", z).onclick = ecrire;
}

function vueDossier() {
  const faites = TOUTES.filter(l => faite(l.id) && !L(l.id).connu).concat(Object.entries(M.sujets).flatMap(([s, x]) => x.lecons.map((l, i) => leconSujet(`s-${s}-${i}`))).filter(l => faite(l.id))).sort((a, b) => L(a.id).fait.localeCompare(L(b.id).fait));
  const mod = l => l.sujet ? M.sujets[l.sujet].titre : module(l.m).nom, gagnes = MODULES.filter(valide), obt = CERTIFS.filter(c => faite("certif-" + c.id));
  const mois = j => new Date(j + "T12:00").toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  const lignes = gagnes.filter(m => m.cv).map(m => m.cv), cl = obt.map(c => `${c.nom}, ${c.par}, ${mois(L("certif-" + c.id).fait)}`), url = u => /^https:\/\//.test(u || "");
  vue.innerHTML = `<div class="entete">${rayons()}<div class="lecon"><h1>Mon CV se remplit</h1><p style="margin:14px 0 0">Chaque mission validée ajoute une ligne. Ne copie que ce que tu sais raconter en entretien.</p></div></div>
<div class="bande"><div class="lecon"><h2>Compétences à ajouter</h2>${lignes.length ? `<ul class="cv">${lignes.map(x => `<li>${esc(x)}</li>`).join("")}</ul><button class="b" data-copie="${esc(lignes.join("\n"))}">Copier les compétences</button>` : `<p class="aide" style="margin-top:14px">Valide ta première mission pour ouvrir ta première ligne.</p>`}
<section><h2>Certifications obtenues</h2>${cl.length ? `<ul class="cv">${cl.map(x => `<li>${esc(x)}</li>`).join("")}</ul><button class="b" data-copie="${esc(cl.join("\n"))}">Copier les certifications</button>` : `<p class="aide">Quand tu en obtiens une, marque-la dans sa formation : elle s'ajoute ici.</p>`}</section>
<section><h2>Badges Atlas</h2><p class="aide">Tes repères personnels. Ne les mets pas sur ton CV comme des certifications.</p><div class="badges">${[...gagnes, ...MODULES.filter(m => ouvert(m) && !valide(m)).slice(0, 4)].map(m => `<a href="#m-${m.id}" class="badge ${valide(m) ? "gagne" : ""}"><b>${m.nom}</b><span>${valide(m) ? enClair(L(m.fin.id).fait) : "à gagner"}</span></a>`).join("")}</div></section>
<section><h2>À montrer</h2>${gagnes.length ? gagnes.map(m => { const u = L(m.fin.id).lien; return `<p><b>${m.nom}.</b> ${esc(m.fin.t)}${u ? ` : ${url(u) ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(u)}</a>` : esc(u)}` : ""}</p>`; }).join("") : `<p class="aide">Les productions de tes missions se rangeront ici, avec leurs liens.</p>`}</section>
<section><h2>Certifications gratuites conseillées</h2><details><summary>Voir la liste</summary><p class="aide">Vérifiées le 22 décembre 2026. Si un site te demande une carte bancaire, ne va pas plus loin.</p>${CERTIFS.filter(c => !faite("certif-" + c.id) && c.top).map(c => vueCertif({ ...c, top: 0 })).join("")}<p class="aide">D'autres t'attendent dans chaque formation.</p></details></section>
<section><h2>Journal de formation</h2><p>Il illustre la compétence « Organiser son développement professionnel » de l'épreuve E5.</p>${faites.length ? `<div class="scroll"><table><thead><tr><th>Date</th><th>Formation</th><th>Étape</th></tr></thead><tbody>${faites.map(l => `<tr><td>${enClair(L(l.id).fait)}</td><td>${esc(mod(l))}</td><td>${esc(l.t)}</td></tr>`).join("")}</tbody></table></div><button class="b s" id="cj">Copier le journal</button>` : `<p class="aide">Tes étapes terminées s'inscriront ici avec leur date.</p>`}</section></div></div>`;
  const cp = async t => { try { await navigator.clipboard.writeText(t); dire("Copié."); } catch { dire("La copie est bloquée ici. Sélectionne le texte à la main."); } };
  $$("[data-copie]").forEach(b => b.onclick = () => cp(b.dataset.copie));
  if ($("#cj")) $("#cj").onclick = () => cp(faites.map(l => [enClair(L(l.id).fait), mod(l), l.t].join("\t")).join("\n"));
  brancherCertifs();
}

// ---- Mon métier : du premier poste à l'expert ----
const PALIERS = ["Bases", "Autonome", "Expert"];
const metier = () => METIERS.find(m => m.id === L("reglages").metier);
const gagne = id => { const m = module(id); return !!m && !m.aVenir && valide(m); };
// Un palier est prouvé par un badge, ou déclaré par la personne elle-même.
const palier = (c, i) => { const ids = COMPETENCES[c].p[i][1]; return ids.length && gagne(ids[0]) ? 2 : L(`sait-${c}-${i}`).ok ? 1 : 0; };
const niveauDe = c => { let n = 0; for (let i = 0; i < 3; i++) if (palier(c, i)) n = i + 1; return n; };
// Ce qui manque le plus : les bases de toutes les compétences d'abord, dans l'ordre où le métier les demande.
function manques(x) {
  const R = [], vus = new Set();
  for (let i = 0; i < 3; i++) for (const c of x.c) {
    if (niveauDe(c) > i) continue;
    const m = COMPETENCES[c].p[i][1].map(module).find(m => m && !m.aVenir && !valide(m) && !vus.has(m.id)); if (!m) continue;
    vus.add(m.id); R.push({ c, i, m });
  }
  return R;
}
function vueMetier() {
  const x = metier(), choix = `<div class="metiers">${METIERS.map(m => `<button type="button" data-metier="${m.id}" aria-pressed="${m === x}">${icone(m.icone, 26)}<b>${m.nom}</b><small>${m.quoi}</small></button>`).join("")}</div>`;
  if (!x) vue.innerHTML = `<section class="entete">${rayons()}<div class="dedans"><h1>Quel métier tu vises ?</h1><p>Choisis : Atlas te montre les compétences attendues, ce qui te manque, et par où commencer. Tu peux changer quand tu veux.</p></div></section><section class="bloc"><div class="dedans">${choix}</div></section>`;
  else {
    const N = manques(x), bases = x.c.filter(c => niveauDe(c) > 0).length, auto = x.c.filter(c => niveauDe(c) > 1).length;
    const ids = new Set(x.c.flatMap(c => COMPETENCES[c].p.flatMap(p => p[1]))), C = CERTIFS.filter(c => c.top && c.m.some(m => ids.has(m))).sort((a, b) => !!L("certif-" + a.id).fait - !!L("certif-" + b.id).fait);
    const mot = !bases ? "Commence par cocher ce que tu sais déjà faire : Atlas ajuste tes priorités." : bases < x.c.length ? "Tes bases se construisent. Une compétence après l'autre." : auto < x.c.length ? "Tes bases sont là. Maintenant, l'autonomie." : "Tu travailles comme une personne confirmée. Place à l'expertise.";
    vue.innerHTML = `<section class="entete">${rayons()}<div class="dedans"><p class="meta">Mon métier</p><h1>${x.nom}</h1><p>${x.quoi} ${mot}</p><div class="act"><button type="button" class="b" id="autremetier">Changer de métier</button></div></div></section>
<section class="bloc"><div class="dedans"><h2>À travailler en premier</h2><p>Ce qui te fera le plus avancer vers ce métier, dans l'ordre.</p>${N.length ? `<ol class="priorites">${N.slice(0, 3).map(({ c, i, m }) => `<li><a href="#m-${m.id}">${couverture(m)}<span><small>${COMPETENCES[c].nom}, ${PALIERS[i].toLowerCase()}</small><b>${esc(m.nom)}</b><em>${COMPETENCES[c].p[i][0]}.</em></span></a></li>`).join("")}</ol>` : `<p class="aide">Tu as tout validé ici. Les formations suivantes s'écrivent au fil des jours.</p>`}</div></section>
<section class="bloc"><div class="dedans"><h2>Tes compétences</h2><p>Touche une compétence pour voir ses trois paliers. Coche seulement ce que tu saurais refaire sans aide : un recruteur peut te le demander.</p>
<p class="legende"><i class="n2"></i>Badge Atlas obtenu <i class="n1"></i>Tu sais le faire <i></i>À construire</p>
<div class="comps">${x.c.map(c => { const K = COMPETENCES[c], n = niveauDe(c); return `<details data-comp="${c}"><summary><b>${K.nom}</b><span class="jauge" role="img" aria-label="${n ? "Niveau " + PALIERS[n - 1].toLowerCase() : "À construire"}">${[0, 1, 2].map(i => `<i class="n${palier(c, i) || (i < n ? 1 : 0)}"></i>`).join("")}</span><small>${n ? PALIERS[n - 1] : "À construire"}</small></summary><ol>${K.p.map(([t, M_], i) => `<li><p><b>${PALIERS[i]}</b>${t}.</p>${palier(c, i) === 2 ? `<p class="obt">Prouvé par ton badge.</p>` : `<label><input type="checkbox" data-sait="${c}-${i}" ${palier(c, i) ? "checked" : ""}><span>Je sais le faire</span></label>`}<div class="puces">${K.lien ? `<a href="${K.lien}">Ouvrir Polyglotte</a>` : M_.map(module).filter(Boolean).map(m => `<a href="#m-${m.id}">${esc(m.nom)}${m.aVenir ? " (bientôt)" : valide(m) ? " (badge)" : ""}</a>`).join("")}</div></li>`).join("")}</ol></details>`; }).join("")}</div></div></section>
<section class="bloc"><div class="dedans"><h2>Tes logiciels</h2><p>Ceux du métier, tous utilisables sans payer. Installe-les un par un, avec la formation à côté.</p><div class="outils">${x.o.map(k => { const [nom, sert, prix, u, f] = LOGICIELS_METIER[k], ok = L("outil-" + k).ok, m = module(f); return `<div class="outil ${ok ? "ok" : ""}"><h3><a href="${u}" target="_blank" rel="noopener">${nom}</a></h3><p>${sert}.</p><p class="petit">${prix}.</p>${m ? `<a class="suite_" href="#m-${f}">${m.aVenir ? "Formation bientôt prête" : "Apprendre à m'en servir"}</a>` : ""}<label><input type="checkbox" data-outil="${k}" ${ok ? "checked" : ""}><span>Je l'utilise</span></label></div>`; }).join("")}</div><p class="aide">Si un site te demande une carte bancaire, arrête-toi : l'offre gratuite n'en a pas besoin.</p></div></section>
<section class="bloc"><div class="dedans"><h2>À montrer en entretien</h2><p>Un projet fini pèse plus qu'une liste de cours. Du plus simple au plus fort :</p><ol class="montre">${x.montre.map(t => `<li>${t}.</li>`).join("")}</ol></div></section>
${C.length ? `<section class="bloc"><div class="dedans"><h2>Certifications gratuites utiles ici</h2><details class="plis"><summary>Voir la liste</summary>${C.slice(0, 7).map(c => vueCertif({ ...c, top: 0 })).join("")}</details></div></section>` : ""}
<section class="bloc"><div class="dedans"><h2>Où ça mène</h2><ol class="chemin_">${x.suite.map(t => `<li>${t}</li>`).join("")}</ol><p>${x.etudes}</p><p class="aide">Atlas te donne les savoirs et les exercices. L'expertise vient en les appliquant en entreprise : chaque mission d'alternance compte.</p></div></section>
<section class="bloc" id="choixm"><div class="dedans"><h2>Changer de métier</h2><p>Tes compétences te suivent : beaucoup servent dans plusieurs métiers.</p>${choix}</div></section>`;
  }
  $$("[data-metier]").forEach(b => b.onclick = () => { garder("lecons", "reglages", { metier: b.dataset.metier }); afficher(); });
  if ($("#autremetier")) $("#autremetier").onclick = () => $("#choixm").scrollIntoView();
  const redessiner = () => { const o = $$("[data-comp][open]").map(d => d.dataset.comp), y = scrollY; vueMetier(); o.forEach(c => { const d = $(`[data-comp="${c}"]`); if (d) d.open = true; }); scrollTo(0, y); };
  $$("[data-sait]").forEach(b => b.onchange = () => { const k = b.dataset.sait; garder("lecons", "sait-" + k, { ok: b.checked ? 1 : 0 }); redessiner(); $(`[data-sait="${k}"]`)?.focus({ preventScroll: true }); });
  $$("[data-outil]").forEach(b => b.onchange = () => { garder("lecons", "outil-" + b.dataset.outil, { ok: b.checked ? 1 : 0 }); b.closest(".outil").classList.toggle("ok", b.checked); });
  brancherCertifs();
}

// ---- Navigation ----
$("#nav").innerHTML = [["jour", "Aujourd'hui"], ["carte", "Parcours", "chemin"], ["catalogue", "Catalogue"], ["metier", "Métier", "emploi"], ["dossier", "Mon CV", "cv"]].map(([h, t, i]) => `<a href="#${h}">${icone(i || h)}<span>${t}</span></a>`).join("");
function afficher(garde) {
  const h = location.hash.slice(1) || "jour", y = scrollY, rub = { sujets: "catalogue", revision: "jour" }[h] || (h.startsWith("m-") ? "carte" : h); apresReussite = null; Film.stop(); habiller();
  { const j = serie(); $("#serie").hidden = !j; $("#serie").textContent = j ? `${pluriel(j, "jour")} de suite` : ""; }
  $$("#nav a").forEach(a => a.getAttribute("href") === "#" + rub ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  const l = h.startsWith("l-") && lecon(h.slice(2)), m = h.startsWith("m-") && module(h.slice(2));
  if (l?.auto && !AUTO.prets.has(l.auto) || l && !l.mission && !Atelier.pret && !sansAtelier) return attendreAuto(l.auto, h);
  l ? vueLecon(l) : m ? vueModule(m) : ({ revision: vueRevision, sujets: vueSujets, dossier: vueDossier, metier: vueMetier, carte: vueCarte, catalogue: vueCatalogue }[h] || vueJour)();
  document.body.classList.toggle("enlecon", !!$(".lecteur"));
  scrollTo(0, garde === true ? y : 0);
}
let sansAtelier = false; // hors connexion, la leçon s'ouvre sans son atelier
async function attendreAuto(id, h) {
  vue.innerHTML = `<p style="padding:24px">Atlas ouvre ta leçon…</p>`;
  const ici_ = () => (location.hash.slice(1) || "jour") === h;
  try { await Promise.all([id && AUTO.charger(id), Atelier.charger()]); sansAtelier = !Atelier.pret; if (ici_()) afficher(); }
  catch { if (ici_()) { vue.innerHTML = `<div class="bande"><p>Cette leçon n'a pas pu s'ouvrir. Vérifie ta connexion.</p><button class="b">Réessayer</button></div>`; $(".b", vue).onclick = () => afficher(); } }
}
addEventListener("hashchange", () => afficher());
// Une vidéo lancée depuis l'accueil s'ouvre directement sur le film.
document.addEventListener("click", e => { const a = e.target.closest?.("[data-film]"); if (a) garderPos(a.getAttribute("href").slice(3), 1); });
// Atlas resté ouvert : au retour, on reprend ce qui a été fait ailleurs et la bonne journée.
let jourVu = jour();
const revenir = () => { const ch = relire(); if ((ch || jourVu !== jour()) && !$(".lecteur, .bravo, .film") && !/TEXTAREA|INPUT/.test(document.activeElement?.tagName)) { jourVu = jour(); afficher(true); } };
addEventListener("storage", e => { if (e.key === "atlas") revenir(); }); addEventListener("pageshow", e => e.persisted && revenir());
document.addEventListener("visibilitychange", () => { if (!document.hidden) revenir(); });
let large = innerWidth; addEventListener("resize", () => { if (innerWidth !== large) { large = innerWidth; if ($("#hote")) afficher(true); } });
afficher(); ouvrirBase(); demarrerClaude();
// Les questions de révision des leçons ajoutées ont besoin de leur contenu.
setTimeout(async () => {
  const ids = [...new Set(TOUTES.filter(l => l.auto && faite(l.id)).map(l => l.auto))];
  if (ids.length) { await Promise.allSettled(ids.map(AUTO.charger)); if (!location.hash || location.hash === "#jour") afficher(true); }
}, 1500);
}
