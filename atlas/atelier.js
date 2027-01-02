// Les ateliers : des exercices à manipuler, corrigés dans la page, sans IA.
// Écrits en texte simple, dans ateliers.txt (« @@ id type consigne ») ou dans le champ « atelier » des leçons du robot :
//   ordre    une étape par ligne, dans le bon ordre
//   tri      « = Catégorie : élément ; élément »
//   erreurs  un document ligne par ligne, « ! ligne fautive | ce qui ne va pas »
//   scene    « Nom : réplique », puis « + bonne réponse | effet » et « - autre réponse | effet »
//   term     « + commande » prépare la machine, « $ commande » donne la solution
//   page     « d ligne de départ », « s ligne de solution », « t ce qu'on attend | sélecteur CSS [| propriété | valeur] »
// « ? texte » : l'explication affichée à la fin (un indice pour term et page).
const Atelier = (() => {
const TYPES = ["ordre", "tri", "erreurs", "scene", "term", "page"];
const sur = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const fin = (s, sep) => { const i = s.lastIndexOf(sep); return i < 0 ? [s.trim(), ""] : [s.slice(0, i).trim(), s.slice(i + sep.length).trim()]; };
function lire(texte) {
  const [tete, ...L] = String(texte).replace(/\r/g, "").trim().split("\n"), [, type, a] = tete.match(/^(\S+)\s+(.+)$/) || [], e = { at: type, a, aide: "" };
  if (!TYPES.includes(type)) throw new Error("Type inconnu : " + type);
  const lignes = L.filter(x => x.trim() && !(x.startsWith("? ") && (e.aide += (e.aide ? " " : "") + x.slice(2).trim())));
  if (type === "ordre") e.pas = lignes.map(x => x.trim());
  if (type === "tri") e.cats = lignes.map(x => { const m = x.match(/^=\s*(.+?)\s:\s(.+)$/); if (!m) throw new Error("Ligne illisible : " + x); return [m[1], m[2].split(" ; ").map(y => y.trim()).filter(Boolean)]; });
  if (type === "erreurs") e.doc = lignes.map(x => x.startsWith("! ") ? (([t, r]) => ({ t, r }))(fin(x.slice(2), " | ")) : { t: x });
  if (type === "scene") { e.tours = []; for (const x of lignes) { if (/^[+-] /.test(x)) { const [t, r] = fin(x.slice(2), " | "); if (!e.tours.length) throw new Error("Une réponse arrive avant la première réplique."); e.tours.at(-1).r.push({ t, r, ok: x[0] === "+" }); } else { const m = x.match(/^(.{1,40}?)\s:\s(.+)$/); if (!m) throw new Error("Ligne illisible : " + x); e.tours.push({ qui: m[1], dit: m[2], r: [] }); } } }
  if (type === "term") { e.avant = lignes.filter(x => x.startsWith("+ ")).map(x => x.slice(2)); e.sol = lignes.filter(x => x.startsWith("$ ")).map(x => x.slice(2)); if (e.avant.length + e.sol.length < lignes.length) throw new Error("Chaque ligne commence par + ou $."); }
  if (type === "page") {
    const de = c => lignes.filter(x => x.startsWith(c + " ") || x === c).map(x => x.slice(2)).join("\n");
    e.dep = de("d"); e.sol = de("s"); e.t = lignes.filter(x => x.startsWith("t ")).map(x => x.slice(2).split(" | ").map(y => y.trim()));
    e.h = e.a; e.tests = e.t.map(([txt, sel, prop, val]) => [txt, (d, w) => { const n = d.querySelector(sel); return !!n && (!prop || w.getComputedStyle(n).getPropertyValue(prop).replace(/\s+/g, " ").trim() === val); }]);
  }
  return e;
}
// Ce qui rendrait l'atelier impossible, trop facile ou ambigu. Une chaîne vide : tout va bien.
async function essayer(texte) {
  let e; try { e = lire(texte); } catch (x) { return x.message; }
  const t = (s, a, b) => typeof s === "string" && s.length >= a && s.length <= b, k = e.at;
  if (!t(e.a, 15, 420)) return "La consigne doit faire entre 15 et 420 caractères.";
  if (!t(e.aide, 15, 420)) return "Il faut une ligne « ? » avec l'explication.";
  if (k === "ordre") return e.pas.length < 4 || e.pas.length > 8 ? "Il faut 4 à 8 étapes." : new Set(e.pas).size < e.pas.length ? "Deux étapes sont identiques." : e.pas.some(x => !t(x, 3, 170)) ? "Une étape est trop longue." : e.pas.some(x => /^(\d+[.)]|[-*$+=!]) /.test(x)) ? "Pas de numéro ni de signe devant les étapes." : "";
  if (k === "tri") { const T = e.cats.flatMap(c => c[1]); return e.cats.length < 2 || e.cats.length > 5 ? "Il faut 2 à 5 catégories." : e.cats.some(c => !c[1].length || !t(c[0], 1, 60)) ? "Une catégorie est vide, ou son nom est trop long." : T.length < 5 || T.length > 12 ? "Il faut 5 à 12 éléments." : new Set(T).size < T.length ? "Un élément est en double." : T.some(x => !t(x, 1, 150)) ? "Un élément est trop long." : ""; }
  if (k === "erreurs") { const n = e.doc.filter(x => x.r !== undefined); return e.doc.length < 4 || e.doc.length > 14 ? "Il faut 4 à 14 lignes." : n.length < 2 || e.doc.length - n.length < 2 ? "Il faut au moins 2 lignes fautives et 2 lignes justes." : n.some(x => !t(x.r, 8, 260)) ? "Chaque ligne fautive doit être suivie de « | » et de la raison." : e.doc.some(x => !t(x.t, 1, 220)) ? "Une ligne est trop longue." : ""; }
  if (k === "scene") return e.tours.length < 2 || e.tours.length > 5 ? "Il faut 2 à 5 répliques." : e.tours.some(x => x.r.length < 2 || x.r.length > 4 || x.r.filter(y => y.ok).length !== 1) ? "Chaque réplique a 2 à 4 réponses, dont une seule bonne." : e.tours.some(x => x.r.some(y => !t(y.t, 4, 260) || !t(y.r, 8, 260))) ? "Chaque réponse est suivie de « | » et de son effet." : "";
  if (k === "term") {
    const m = machine(e); if (!e.sol.length || e.sol.length > 8) return "Il faut 1 à 8 commandes de solution.";
    if (m.rate) return "La préparation échoue : " + m.rate;
    if (reste(m, e).length === 0) return "Rien à faire : l'objectif est déjà atteint au départ.";
    for (const c of e.sol) { const r = m.taper(c); if (r.ko) return `La commande « ${c} » échoue : ${r.o}`; }
    return reste(m, e).length ? "La solution n'atteint pas l'objectif : " + reste(m, e)[0] : "";
  }
  if (!e.dep || !e.sol || e.t.length < 2) return "Il faut un départ, une solution et au moins 2 attentes.";
  if (/<script|https?:/i.test(e.dep + e.sol)) return "Ni script ni adresse web dans la page.";
  const j = await verifierHTML(e, e.sol), d = await verifierHTML(e, e.dep);
  return !j.ok ? "La solution ne remplit pas : " + j.msg : d.ok ? "Le point de départ réussit déjà." : "";
}

// ---- Une petite machine Linux : fichiers, droits, Git, services, Docker ----
const CHEZ = "/home/toi";
function machine(e) {
  const F = {}, S = { ou: CHEZ, git: null, svc: {}, cron: "", feu: [], paquets: [], dk: { c: {}, i: ["nginx", "postgres"], v: [], n: [] }, moi: "toi" }, vus = [];
  const dossier = (p, u = "toi") => F[p] = { d: 1, m: 0o755, u, g: u }, ficher = (p, c, x = {}) => F[p] = { c, m: 0o644, u: S.moi, g: S.moi, ...F[p], ...x, c };
  ["/", "/home", CHEZ, "/var", "/var/www", "/var/log", "/etc", "/tmp"].forEach(p => dossier(p, p === CHEZ || p === "/tmp" ? "toi" : "root"));
  class Rate extends Error {}
  const non = m => { throw new Rate(m); };
  const abs = p => { const r = []; if (p === "~" || p.startsWith("~/")) p = CHEZ + p.slice(1); for (const x of (p.startsWith("/") ? p : S.ou + "/" + p).split("/")) x === ".." ? r.pop() : x && x !== "." && r.push(x); return "/" + r.join("/"); };
  const mere = p => p.slice(0, p.lastIndexOf("/")) || "/", nom = p => p.slice(p.lastIndexOf("/") + 1);
  const fils = p => Object.keys(F).filter(x => x !== "/" && mere(x) === p).sort(), dedans = p => Object.keys(F).filter(x => x === p || x.startsWith(p === "/" ? "/" : p + "/"));
  const lis = (p, c) => { const f = F[abs(p)]; return !f ? non(`${c}: ${p}: Aucun fichier ou dossier de ce type`) : f.d ? non(`${c}: ${p}: est un dossier`) : f.m & 0o444 ? f.c : non(`${c}: ${p}: Permission non accordée`); };
  const pose = (p, t, suite) => { const a = abs(p); if (F[a]?.d) non(`bash: ${p}: est un dossier`); if (!F[mere(a)]?.d) non(`bash: ${p}: Aucun fichier ou dossier de ce type`); ficher(a, (suite && F[a] ? F[a].c : "") + t); };
  const droits = f => (f.d ? "d" : "-") + [6, 3, 0].map(s => ["r", "w", "x"].map((l, i) => f.m >> s & (4 >> i) ? l : "-").join("")).join("");
  const motif = m => new RegExp("^" + m.replace(/[.+^${}()|\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\?/g, ".") + "$");
  const L = t => t === "" ? [] : t.replace(/\n$/, "").split("\n"), T = a => a.length ? a.join("\n") + "\n" : "";
  const options = a => { const o = new Set(), r = []; for (const x of a) /^-[A-Za-z]+$/.test(x) ? [...x.slice(1)].forEach(y => o.add(y)) : r.push(x); return [o, r]; };
  const contenu = (r, entree, c) => r.length ? r.map(p => lis(p, c)).join("") : entree ?? non(`${c}: il manque un fichier`);
  const long = p => { const f = F[p]; return `${droits(f)} 1 ${f.u} ${f.g} ${f.d ? 4096 : f.c.length} ${nom(p)}`; };
  const sudo = f => S.root || f ? 1 : non("Permission non accordée. Cette commande demande sudo.");
  const C = {
    pwd: () => S.ou + "\n", whoami: () => (S.root ? "root" : S.moi) + "\n", clear: () => "", date: () => "ven. 5 mars 2027 09:10:00\n",
    help: () => "Commandes de cette machine : pwd ls cd mkdir touch cat echo cp mv rm nano grep head tail wc sort uniq find chmod chown tar crontab sudo systemctl journalctl ufw apt git docker\n",
    ls(a) { const [o, r] = options(a), v = []; for (const p of r.length ? r : ["."]) { const x = abs(p); if (!F[x]) non(`ls: impossible d'accéder à '${p}': Aucun fichier ou dossier de ce type`); const n = F[x].d && !o.has("d") ? fils(x).filter(y => o.has("a") || !nom(y).startsWith(".")) : [x]; if (S.git && x === S.git.ou && o.has("a")) v.push(o.has("l") ? "drwxr-xr-x 1 toi toi 4096 .git" : ".git"); v.push(...n.map(y => o.has("l") ? long(y) : F[x].d ? nom(y) : p)); } return T(v); },
    cd([p = "~"]) { const x = abs(p); !F[x] ? non(`bash: cd: ${p}: Aucun fichier ou dossier de ce type`) : !F[x].d ? non(`bash: cd: ${p}: N'est pas un dossier`) : S.ou = x; return ""; },
    mkdir(a) { const [o, r] = options(a); if (!r.length) non("mkdir: il manque un nom"); for (const p of r) { const x = abs(p); if (F[x]) { if (o.has("p")) continue; non(`mkdir: impossible de créer '${p}': le fichier existe`); } if (!F[mere(x)]) { if (!o.has("p")) non(`mkdir: impossible de créer '${p}': Aucun fichier ou dossier de ce type`); C.mkdir(["-p", mere(x)]); } dossier(x); } return ""; },
    touch(a) { if (!a.length) non("touch: il manque un nom"); a.forEach(p => F[abs(p)] || pose(p, "")); return ""; },
    cat: (a, i) => contenu(options(a)[1], i, "cat"), echo: a => a.filter((x, i) => i || x !== "-n").join(" ") + "\n",
    less: (a, i) => contenu(a, i, "less"),
    cp(a) { const [o, r] = options(a); if (r.length < 2) non("cp: il faut une source et une destination"); const v = abs(r.at(-1)); for (const p of r.slice(0, -1)) { const s = abs(p); if (!F[s]) non(`cp: impossible d'évaluer '${p}': Aucun fichier ou dossier de ce type`); if (F[s].d && !o.has("r") && !o.has("R") && !o.has("a")) non(`cp: -r non spécifié ; omission du dossier '${p}'`); const d = F[v]?.d ? (v === "/" ? "" : v) + "/" + nom(s) : v; if (!F[mere(d)]) non(`cp: impossible de créer '${r.at(-1)}': Aucun fichier ou dossier de ce type`); for (const x of dedans(s)) F[d + x.slice(s.length)] = { ...F[x] }; } return ""; },
    mv(a) { const r = options(a)[1]; if (r.length < 2) non("mv: il faut une source et une destination"); const v = abs(r.at(-1)); for (const p of r.slice(0, -1)) { const s = abs(p); if (!F[s]) non(`mv: impossible d'évaluer '${p}': Aucun fichier ou dossier de ce type`); const d = F[v]?.d ? (v === "/" ? "" : v) + "/" + nom(s) : v; if (!F[mere(d)]) non(`mv: impossible de déplacer vers '${r.at(-1)}': Aucun fichier ou dossier de ce type`); if (d !== s) for (const x of dedans(s)) { F[d + x.slice(s.length)] = F[x]; delete F[x]; } } return ""; },
    rm(a) { const [o, r] = options(a); if (!r.length) non("rm: il manque un nom"); for (const p of r) { const s = abs(p); if (!F[s]) { if (o.has("f")) continue; non(`rm: impossible de supprimer '${p}': Aucun fichier ou dossier de ce type`); } if (F[s].d && !o.has("r") && !o.has("R")) non(`rm: impossible de supprimer '${p}': est un dossier`); if (s === "/" || S.ou.startsWith(s)) non(`rm: refus de supprimer '${p}', tu es dedans`); dedans(s).forEach(x => delete F[x]); } return ""; },
    rmdir([p = ""]) { const s = abs(p); return !F[s]?.d ? non(`rmdir: '${p}': Aucun dossier de ce type`) : fils(s).length ? non(`rmdir: '${p}': le dossier n'est pas vide`) : (delete F[s], ""); },
    grep(a, i) { const [o, r] = options(a), m = r.shift(); if (m === undefined) non("grep: il manque le mot à chercher"); let re; try { re = new RegExp(m, o.has("i") ? "i" : ""); } catch { non("grep: motif invalide"); }
      const ou = o.has("r") || o.has("R") ? (r.length ? r : ["."]).flatMap(p => dedans(abs(p)).filter(x => !F[x].d).map(x => [(p === "." ? "./" : p.replace(/\/$/, "") + "/") + x.slice(abs(p).length + 1), F[x].c])) : r.length ? r.map(p => [p, lis(p, "grep")]) : [["", i ?? non("grep: il manque un fichier")]], v = [];
      for (const [p, t] of ou) { const l = L(t).map((x, n) => [x, n + 1]).filter(([x]) => re.test(x) !== o.has("v")), d = ou.length > 1 || o.has("r") ? p + ":" : ""; if (o.has("c")) v.push(d + l.length); else if (o.has("l")) l.length && v.push(p); else v.push(...l.map(([x, n]) => d + (o.has("n") ? n + ":" : "") + x)); } return T(v); },
    head(a, i) { return bout(a, i, "head", (l, n) => l.slice(0, n)); }, tail(a, i) { return bout(a.filter(x => x !== "-f"), i, "tail", (l, n) => l.slice(-n)); },
    wc(a, i) { const [o, r] = options(a), t = contenu(r, i, "wc"), n = L(t).length, m = t.split(/\s+/).filter(Boolean).length; return (o.has("l") ? n : o.has("w") ? m : `${n} ${m} ${t.length}`) + (r.length ? " " + r.join(" ") : "") + "\n"; },
    sort(a, i) { const [o, r] = options(a), l = L(contenu(r, i, "sort")).sort(o.has("n") ? (x, y) => parseFloat(x) - parseFloat(y) || x.localeCompare(y) : undefined); if (o.has("r")) l.reverse(); return T(o.has("u") ? [...new Set(l)] : l); },
    uniq(a, i) { const [o, r] = options(a), v = []; for (const x of L(contenu(r, i, "uniq"))) v.at(-1)?.[0] === x ? v.at(-1)[1]++ : v.push([x, 1]); return T(v.map(([x, n]) => o.has("c") ? `${String(n).padStart(4)} ${x}` : x)); },
    cut(a, i) { const d = a.join(" ").match(/-d ?(\S)/)?.[1], f = +a.join(" ").match(/-f ?(\d)/)?.[1]; return !d || !f ? non("cut: écris cut -d';' -f1") : T(L(contenu(a.filter((x, k) => !x.startsWith("-") && !/^-[df]$/.test(a[k - 1] || "")), i, "cut")).map(x => x.split(d)[f - 1] ?? "")); },
    find(a) { const p = a[0]?.startsWith("-") || !a.length ? "." : a[0], n = a[a.indexOf("-name") + 1], t = a.includes("-type") ? a[a.indexOf("-type") + 1] : "", b = abs(p); if (!F[b]) non(`find: '${p}': Aucun fichier ou dossier de ce type`); const re = a.includes("-name") ? motif(n || "") : /^/; return T(dedans(b).filter(x => re.test(x === b ? p : nom(x)) && (!t || (t === "d") === !!F[x].d)).sort().map(x => x === b ? p : p.replace(/\/$/, "") + x.slice(b.length === 1 ? 0 : b.length))); },
    chmod(a) { const [o, r] = [a.includes("-R"), a.filter(x => x !== "-R")], [m, ...fs] = r; if (!fs.length) non("chmod: il faut des droits et un fichier"); for (const p of fs) { const s = abs(p); if (!F[s]) non(`chmod: impossible d'accéder à '${p}': Aucun fichier ou dossier de ce type`); for (const x of o ? dedans(s) : [s]) { const f = F[x]; if (f.u !== S.moi && !S.root) non(`chmod: modification des droits de '${p}': Opération non permise`); if (/^[0-7]{3}$/.test(m)) f.m = parseInt(m, 8); else for (const bloc of m.split(",")) { const g = bloc.match(/^([ugoa]*)([+=-])([rwx]*)$/); if (!g) non(`chmod: droits invalides : '${m}'`); const qui = g[1] && !g[1].includes("a") ? g[1] : "ugo", b = [...g[3]].reduce((n, l) => n | { r: 4, w: 2, x: 1 }[l], 0); for (const q of qui) { const d = { u: 6, g: 3, o: 0 }[q]; f.m = g[2] === "+" ? f.m | b << d : g[2] === "-" ? f.m & ~(b << d) : f.m & ~(7 << d) | b << d; } } } } return ""; },
    chown(a) { const o = a.includes("-R"), [q, ...fs] = a.filter(x => x !== "-R"); if (!fs.length) non("chown: il faut un propriétaire et un fichier"); if (!S.root) non(`chown: modification du propriétaire de '${fs[0]}': Opération non permise`); const [u, g] = q.split(":"); for (const p of fs) { const s = abs(p); if (!F[s]) non(`chown: impossible d'accéder à '${p}': Aucun fichier ou dossier de ce type`); for (const x of o ? dedans(s) : [s]) { if (u) F[x].u = u; if (g) F[x].g = g; } } return ""; },
    chgrp: a => C.chown([":" + a[0], ...a.slice(1)]),
    sudo(a, i) { if (!a.length) non("sudo: il manque la commande"); const av = S.root; S.root = 1; try { return lancer(a, i); } finally { S.root = av; } },
    tar(a) { const o = a[0]?.replace("-", "") || "", ar = a[1]; if (!ar) non("tar: il manque le nom de l'archive"); if (o.includes("c")) { const s = a.slice(2); if (!s.length) non("tar: il manque ce qu'il faut archiver"); const l = s.flatMap(p => F[abs(p)] ? dedans(abs(p)) : non(`tar: ${p}: Aucun fichier ou dossier de ce type`)); pose(ar, "archive\n" + l.join("\n") + "\n"); F[abs(ar)].tar = l.map(x => [x.slice(mere(abs(s[0])).length), { ...F[x] }]); return ""; } const t = F[abs(ar)]?.tar; if (!t) non(`tar: ${ar}: Aucune archive de ce nom`); if (o.includes("t")) return T(t.map(([x]) => x.slice(1))); const iC = a.indexOf("-C"), v = abs(iC > 0 ? a[iC + 1] : "."); for (const [x, f] of t) F[(v === "/" ? "" : v) + x] = { ...f }; return ""; },
    crontab(a, i) { if (a[0] === "-l") return S.cron || non("no crontab for toi"); if (a[0] === "-") { S.cron = i || ""; return ""; } non("Ici, écris : echo \"…\" | crontab -"); },
    systemctl([v, n]) { n = (n || "").replace(/\.service$/, ""); if (!["status", "start", "stop", "restart", "reload", "enable", "disable", "is-active"].includes(v)) non(`systemctl: action inconnue '${v || ""}'`); const s = S.svc[n] || non(`Unit ${n}.service could not be found.`); if (v === "status") return `${n}.service\n   Loaded: loaded (${s.boot ? "enabled" : "disabled"})\n   Active: ${s.on ? "active (running)" : "inactive (dead)"}\n`; if (v === "is-active") return s.on ? "active\n" : "inactive\n"; sudo(); if (v === "enable") s.boot = 1; else if (v === "disable") s.boot = 0; else { s.on = v === "stop" ? 0 : 1; if (v === "restart" || v === "reload") s.relance = 1; } return ""; },
    service: ([n, v]) => C.systemctl([v, n]),
    journalctl(a) { const u = a[a.indexOf("-u") + 1]?.replace(/\.service$/, ""); if (!a.includes("-u")) non("Ici, précise le service : journalctl -u nom"); const s = S.svc[u] || non("-- No entries --"), n = a.includes("-n") ? +a[a.indexOf("-n") + 1] : 50; return T(L(s.log || "").slice(-n)); },
    ufw(a) { sudo(); const [v, r = ""] = a; if (v === "enable") { S.feuOn = 1; return "Le pare-feu est actif.\n"; } if (v === "allow" || v === "deny") { S.feu = S.feu.filter(x => x.split(" ")[1] !== regle(r)); S.feu.push(v + " " + regle(r)); S.feu.sort(); return "Règle ajoutée\n"; } if (v === "status") return S.feuOn ? "État : actif\n" + T(S.feu) : "État : inactif\n"; non("ufw: écris allow, deny, enable ou status"); },
    apt(a) { const [v, ...p] = a.filter(x => x !== "-y"); if (v === "list") return T(S.paquets); sudo(); if (v === "update") { S.maj = 1; return "Listes de paquets : lecture terminée\n"; } if (v === "upgrade") { S.haut = 1; return "Les paquets sont à jour.\n"; } if (v === "install") { if (!S.maj) return non("E: Lance d'abord apt update, la liste des paquets est périmée."); p.forEach(x => { if (!S.paquets.includes(x)) S.paquets.push(x); S.svc[x] ??= ["nginx", "apache2", "postgresql", "cron"].includes(x) ? { on: 1, boot: 1 } : undefined; }); S.paquets.sort(); return T(p.map(x => x + " est installé.")); } if (v === "remove") { S.paquets = S.paquets.filter(x => !p.includes(x)); return ""; } non("apt: écris update, install, upgrade ou remove"); },
    "apt-get": a => C.apt(a), nano: () => non("nano s'ouvre dans la fenêtre."), vim: () => non("Ici, utilise nano."), vi: () => non("Ici, utilise nano."),
    git, docker, "docker-compose": a => docker(["compose", ...a]), exit: () => "Cette fenêtre reste ouverte.\n", man: () => non("Pas de manuel ici. Tape help, ou prends un indice."),
    // Réservées à la préparation : un service qui existe, et son journal.
    "#service": ([n, on, ...j]) => { S.svc[n] = { on: +on, boot: 0, log: j.join(" ").split("\\n").filter(Boolean).join("\n") + (j.length ? "\n" : "") }; return ""; },
    "#proprio": ([q, p]) => { const [u, g = u] = q.split(":"); Object.assign(F[abs(p)], { u, g }); return ""; }
  };
  const regle = r => ({ ssh: "22", http: "80", https: "443", OpenSSH: "22" }[r] || r.replace("/tcp", ""));
  const bout = (a, i, c, f) => { const k = a.indexOf("-n"), n = k >= 0 ? +a[k + 1] : Math.abs(+a.find(x => /^-\d+$/.test(x)) || 10); return T(f(L(contenu(a.filter((x, y) => !x.startsWith("-") && (k < 0 || y !== k + 1)), i, c)), n)); };

  // ---- Git ----
  function arbre() { const g = S.git, r = {}; for (const x of dedans(g.ou)) if (!F[x].d) r[x.slice(g.ou.length + 1)] = F[x].c; return r; }
  function remettre(t) { const g = S.git; for (const x of Object.keys(g.suivis())) if (!(x in t)) delete F[g.ou + "/" + x]; for (const [x, c] of Object.entries(t)) { const p = g.ou + "/" + x; if (!F[mere(p)]) C.mkdir(["-p", mere(p)]); ficher(p, c); } g.index = { ...t }; }
  const meme = (a, b) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());
  function git([v, ...a]) {
    const g = S.git, [o, r] = [a.filter(x => x.startsWith("-")), a.filter(x => !x.startsWith("-"))];
    if (!v || v === "--version") return v ? "git version 2\n" : non("git: écris une action, par exemple git status");
    if (v === "config") return "";
    if (v === "init") { if (g) return "Dépôt Git déjà existant\n"; S.git = { ou: S.ou, b: { main: null }, c: {}, h: "main", index: {}, n: 0, loin: null, pousse: {}, mis: [], suivis() { return { ...this.tete()?.t, ...this.index }; }, tete() { return this.c[this.b[this.h]]; } }; return `Dépôt Git vide initialisé dans ${S.ou}/.git/\n`; }
    if (!g || !(S.ou + "/").startsWith(g.ou + "/")) non("fatal: ni ceci ni aucun de ses répertoires parents n'est un dépôt git : .git");
    const W = arbre(), H = g.tete()?.t || {}, ids = id => { const r = [], f = [id]; while (f.length) { const x = f.shift(); if (x && !r.includes(x)) { r.push(x); f.push(...g.c[x].p); } } return r.sort((a, b) => g.c[b].n - g.c[a].n); };
    const ign = L(W[".gitignore"] || ""), ignore = x => ign.some(m => m && (motif(m.replace(/\/$/, "")).test(x) || motif(m.replace(/\/$/, "")).test(x.split("/").at(-1)) || x.startsWith(m.replace(/\/?$/, "/"))));
    const rel = p => { const x = abs(p); return x === g.ou ? "" : x.startsWith(g.ou + "/") ? x.slice(g.ou.length + 1) : non(`fatal: ${p} est hors du dépôt`); }, touche = (x, k) => !k || x === k || x.startsWith(k + "/");
    const commettre = (msg, p, t) => { const id = (0xa3f1c2 + ++g.n * 0x1b7d3).toString(16).slice(-7); g.c[id] = { p: p.filter(Boolean), msg, t: { ...t }, n: g.n }; g.b[g.h] = id; return id; };
    const sale = () => !meme(g.index, H) || Object.keys(g.index).some(x => W[x] !== g.index[x]);
    const choisir = n => n in g.b ? n : non(`error: aucune branche nommée '${n}'`), cible = x => { const m = (x || "HEAD").match(/^(.+?)(?:~(\d+)|\^)?$/); let id = m[1] === "HEAD" ? g.b[g.h] : m[1] in g.b ? g.b[m[1]] : Object.keys(g.c).find(y => m[1].length > 3 && y.startsWith(m[1])); for (let i = m[2] ? +m[2] : /\^$/.test(x) ? 1 : 0; i > 0; i--) id = g.c[id]?.p[0]; return id || non(`fatal: révision inconnue '${x}'`); };
    const aller = (n, neuve) => { if (neuve) { if (n in g.b) non(`fatal: une branche nommée '${n}' existe déjà`); g.b[n] = g.b[g.h]; } else { choisir(n); if (sale()) non("error: tes modifications locales seraient écrasées. Valide-les ou range-les avant de changer de branche."); remettre(g.c[g.b[n]]?.t || {}); } g.h = n; return `Basculement sur ${neuve ? "la nouvelle branche" : "la branche"} '${n}'\n`; };
    switch (v) {
      case "status": { const s = [`Sur la branche ${g.h}`], p = Object.keys({ ...g.index, ...H }).filter(x => g.index[x] !== H[x]), m = Object.keys(g.index).filter(x => W[x] !== g.index[x]), n = Object.keys(W).filter(x => !(x in g.index) && !(x in H) && !ignore(x)); if (g.fusion) s.push("Fusion en cours : corrige les conflits, puis git add et git commit."); if (p.length) s.push("Modifications qui seront validées :", ...p.map(x => `\t${!(x in H) ? "nouveau fichier" : !(x in g.index) ? "supprimé" : "modifié"} : ${x}`)); if (m.length) s.push("Modifications qui ne seront pas validées :", ...m.map(x => `\t${x in W ? "modifié" : "supprimé"} : ${x}`)); if (n.length) s.push("Fichiers non suivis :", ...n.map(x => "\t" + x)); if (!p.length && !m.length && !n.length) s.push("rien à valider, la copie de travail est propre"); return T(s); }
      case "add": { const l = a.length && a[0] !== "-A" && a[0] !== "--all" ? r.map(rel) : [""]; for (const k of l) { const t = [...new Set([...Object.keys(W), ...Object.keys(g.index)])].filter(x => touche(x, k) && !(ignore(x) && !(x in g.index))); if (!t.length && k) non(`fatal: le chemin '${k}' ne correspond à aucun fichier`); for (const x of t) { if (x in W) g.index[x] = W[x]; else delete g.index[x]; g.mis = g.mis.filter(y => y !== x); } } return ""; }
      case "commit": { const am = a.includes("--amend"), i = a.findIndex(x => /^-a?m$/.test(x)); if (a.includes("-am") || a.includes("-a")) for (const x of Object.keys(g.index)) x in W ? g.index[x] = W[x] : delete g.index[x]; const msg = i >= 0 ? a[i + 1] : am ? g.tete()?.msg : ""; if (!msg) non("Il manque le message : git commit -m \"ce que tu as fait\""); if (g.mis.length) non(`error: des fichiers sont encore en conflit : ${g.mis.join(", ")}`); if (am) { const x = g.tete(); commettre(msg, x.p, g.index); } else { if (meme(g.index, H) && !g.fusion) non(`Sur la branche ${g.h}\nrien n'est préparé pour la validation (utilise git add)`); commettre(msg, [g.b[g.h], g.fusion], g.index); g.fusion = null; } return `[${g.h} ${g.b[g.h]}] ${msg}\n`; }
      case "log": { if (!g.b[g.h]) non(`fatal: la branche '${g.h}' n'a encore aucun commit`); const k = a.findIndex(x => /^-n$/.test(x)), n = k >= 0 ? +a[k + 1] : +(a.find(x => /^-\d+$/.test(x)) || "-99").slice(1); return T(ids(g.b[g.h]).slice(0, n).map(x => o.includes("--oneline") ? `${x} ${g.c[x].msg}` : `commit ${x}\n    ${g.c[x].msg}`)); }
      case "branch": if (o.includes("-d") || o.includes("-D")) { const n = choisir(r[0]); if (n === g.h) non(`error: impossible de supprimer la branche '${n}', tu es dessus`); if (o.includes("-d") && !ids(g.b[g.h]).includes(g.b[n])) non(`error: la branche '${n}' n'est pas totalement fusionnée.`); delete g.b[n]; return `Branche ${n} supprimée\n`; } if (o.includes("-m")) { const n = r.at(-1); g.b[n] = g.b[g.h]; delete g.b[g.h]; g.h = n; return ""; } if (r[0]) { if (r[0] in g.b) non(`fatal: une branche nommée '${r[0]}' existe déjà`); g.b[r[0]] = g.b[g.h]; return ""; } return T(Object.keys(g.b).sort().map(x => (x === g.h ? "* " : "  ") + x));
      case "switch": return aller(r[0] || non("fatal: il manque le nom de la branche"), o.includes("-c"));
      case "checkout": if (o.includes("-b")) return aller(r[0], true); if (a.includes("--")) return git(["restore", ...a.slice(a.indexOf("--") + 1)]); return r[0] in g.b ? aller(r[0]) : git(["restore", ...r]);
      case "restore": { if (!r.length) non("fatal: il faut préciser un fichier"); for (const k of r.map(rel)) { if (o.includes("--staged")) { const t = Object.keys({ ...g.index, ...H }).filter(x => touche(x, k)); if (!t.length) non(`error: '${k}' est inconnu de git`); for (const x of t) x in H ? g.index[x] = H[x] : delete g.index[x]; } else { const t = Object.keys(g.index).filter(x => touche(x, k)); if (!t.length) non(`error: le chemin '${k}' est inconnu de git`); t.forEach(x => ficher(g.ou + "/" + x, g.index[x])); } } return ""; }
      case "rm": { for (const k of r.map(rel)) { if (!(k in g.index)) non(`fatal: '${k}' ne correspond à aucun fichier suivi`); delete g.index[k]; if (!o.includes("--cached")) delete F[g.ou + "/" + k]; } return ""; }
      case "diff": { const A = o.includes("--staged") || o.includes("--cached") ? [H, g.index] : [g.index, W], s = []; for (const x of Object.keys({ ...A[0] })) if (A[1][x] !== undefined && A[0][x] !== A[1][x] && (!r.length || r.includes(x))) { const p = L(A[0][x]), q = L(A[1][x]); s.push(`--- ${x}`, ...p.filter(y => !q.includes(y)).map(y => "-" + y), ...q.filter(y => !p.includes(y)).map(y => "+" + y)); } return T(s); }
      case "merge": { if (a[0] === "--abort") { if (!g.fusion) non("fatal: aucune fusion en cours"); g.fusion = null; g.mis = []; remettre(H); return ""; } const n = choisir(r[0] || ""), x = g.b[n], moi = g.b[g.h]; if (sale()) non("error: tes modifications locales seraient écrasées. Valide-les d'abord."); if (ids(moi).includes(x)) return "Déjà à jour.\n"; if (ids(x).includes(moi)) { remettre(g.c[x].t); g.b[g.h] = x; return `Mise à jour ${moi}..${x}\nAvance rapide\n`; } const base = g.c[ids(moi).find(y => ids(x).includes(y))]?.t || {}, B = g.c[x].t, R = {}, cf = []; for (const f of Object.keys({ ...H, ...B })) { const h = H[f], b = B[f], z = base[f]; if (h === b || b === z) { if (h !== undefined) R[f] = h; } else if (h === z) { if (b !== undefined) R[f] = b; } else { cf.push(f); R[f] = `<<<<<<< HEAD\n${h ?? ""}=======\n${b ?? ""}>>>>>>> ${n}\n`; } } remettre(R); if (cf.length) { g.fusion = x; g.mis = cf; return T([...cf.map(f => `CONFLIT (contenu) : conflit de fusion dans ${f}`), "La fusion automatique a échoué : corrige les conflits, puis valide le résultat."]); } commettre(`Merge branch '${n}'`, [moi, x], R); return "Fusion faite.\n"; }
      case "revert": { const id = cible(r[0]), c = g.c[id], p = g.c[c.p[0]]?.t || {}, t = { ...H }; for (const f of Object.keys({ ...c.t, ...p })) if (c.t[f] !== p[f]) p[f] === undefined ? delete t[f] : t[f] = p[f]; remettre(t); commettre(`Revert "${c.msg}"`, [g.b[g.h]], t); return `[${g.h} ${g.b[g.h]}] Revert "${c.msg}"\n`; }
      case "reset": { const id = r[0] && (r[0].startsWith("HEAD") || g.c[r[0]]) ? cible(r[0]) : r[0] ? null : cible("HEAD"); if (!id) return git(["restore", "--staged", ...r]); g.b[g.h] = id; if (o.includes("--hard")) remettre(g.c[id].t); else if (!o.includes("--soft")) g.index = { ...g.c[id].t }; return ""; }
      case "stash": { if (r[0] === "pop") { if (!g.pile) non("Aucun remisage trouvé."); for (const [f, c] of Object.entries(g.pile)) ficher(g.ou + "/" + f, c); g.pile = null; return "Modifications remises.\n"; } const t = Object.fromEntries(Object.keys(g.index).filter(f => W[f] !== H[f] && f in W).map(f => [f, W[f]])); if (!Object.keys(t).length) non("Aucune modification locale à remiser"); g.pile = t; remettre(H); return "Copie de travail remisée\n"; }
      case "remote": if (r[0] === "add") { g.loin = r[2] || non("il manque l'adresse"); return ""; } return g.loin ? (o.includes("-v") ? `origin\t${g.loin}\n` : "origin\n") : "";
      case "push": { if (!g.loin) non("fatal: aucun dépôt distant. Ajoute-le avec git remote add origin adresse"); if (!g.b[g.h]) non("error: rien à envoyer, aucun commit"); const n = r[1] || g.h; choisir(n); if (!g.pousse[n] && !o.some(x => x === "-u" || x === "--set-upstream") && !r[1]) non(`fatal: la branche ${n} n'a pas de branche amont. Écris : git push -u origin ${n}`); if (g.pousse[n] === g.b[n]) return "Everything up-to-date\n"; g.pousse[n] = g.b[n]; return `Vers ${g.loin}\n   ${n} -> ${n}\n`; }
      case "pull": case "fetch": return g.loin ? "Déjà à jour.\n" : non("fatal: aucun dépôt distant.");
      case "show": return `commit ${cible(r[0])}\n    ${g.c[cible(r[0])].msg}\n`;
      case "tag": if (r[0]) { (g.etiq ??= {})[r[0]] = g.b[g.h]; return ""; } return T(Object.keys(g.etiq || {}));
    }
    non(`git: '${v}' n'est pas une commande git.`);
  }
  // ---- Docker ----
  function docker(a) {
    const D = S.dk, v = a[0], valeur = { "--name": 1, "-p": 1, "--publish": 1, "-v": 1, "--volume": 1, "-e": 1, "--env": 1, "--network": 1, "--restart": 1, "--memory": 1, "-f": v === "build" ? 1 : 0, "-t": v === "build" ? 1 : 0, "--tag": 1, "-w": 1 }, o = {}, r = [];
    for (let i = 1; i < a.length; i++) { const x = a[i]; if (r.length && (v === "run" || v === "exec")) { r.push(x); continue; } if (/^-/.test(x)) { const [k, w] = x.split("="); if (w !== undefined) (o[k] ??= []).push(w); else if (valeur[k]) (o[k] ??= []).push(a[++i]); else o[k] = [1]; } else r.push(x); }
    const C_ = n => D.c[n] || non(`Error: No such container: ${n || ""}`), image = n => n.replace(/:.*$/, ""), liste = tous => T(["NOM\tIMAGE\tÉTAT\tPORTS", ...Object.entries(D.c).filter(([, c]) => tous || c.on).map(([n, c]) => `${n}\t${c.i}\t${c.on ? "Up" : "Exited"}\t${c.p || ""}`)]);
    switch (v) {
      case "run": { const i = r[0] || non("docker: il manque le nom de l'image"); if (!D.i.includes(i) && !D.i.includes(image(i))) { if (/^(mon|ma|app|site|api)/.test(i)) non(`Unable to find image '${i}' locally`); D.i.push(i); } const n = o["--name"]?.[0] || "quirky_" + image(i).replace(/\W/g, "") + Object.keys(D.c).length; if (D.c[n]) non(`docker: Error: le nom "/${n}" est déjà pris par un autre conteneur.`); const p = o["-p"] || o["--publish"]; if (p && Object.values(D.c).some(c => c.on && c.p.split(":")[0] === p[0].split(":")[0])) non("docker: Error: port is already allocated"); const vols = o["-v"] || o["--volume"] || [], res = o["--network"]?.[0] || ""; vols.forEach(x => { const q = x.split(":")[0]; if (!/[/.~$]/.test(q[0]) && !D.v.includes(q)) D.v.push(q); }); if (res && !D.n.includes(res)) non(`docker: Error: network ${res} not found.`); if (!o["--rm"] || o["-d"]) D.c[n] = { i, on: o["-d"] ? 1 : 0, p: p?.[0] || "", v: vols.sort().join(","), n: res, e: (o["-e"] || o["--env"] || []).sort().join(","), log: `${image(i)} est prêt.\n` }; return (o["-d"] ? "3f2a9c" + Object.keys(D.c).length + "e71b" : i === "hello-world" ? "Hello from Docker!" : `${image(i)} a tourné, puis s'est arrêté.`) + "\n"; }
      case "ps": return liste(o["-a"] || o["--all"]);
      case "images": return T(["IMAGE", ...D.i]);
      case "pull": if (!D.i.includes(r[0])) D.i.push(r[0] || non("il manque le nom de l'image")); return `${r[0]} : téléchargée\n`;
      case "stop": case "start": case "restart": for (const n of r.length ? r : [""]) C_(n).on = v === "stop" ? 0 : 1; return T(r);
      case "rm": for (const n of r.length ? r : [""]) { if (C_(n).on && !o["-f"]) non(`Error: le conteneur "/${n}" tourne encore. Arrête-le, ou force avec -f.`); delete D.c[n]; } return T(r);
      case "rmi": for (const n of r) { if (Object.values(D.c).some(c => c.i === n)) non(`Error: l'image ${n} est utilisée par un conteneur.`); if (!D.i.includes(n)) non(`Error: No such image: ${n}`); D.i = D.i.filter(x => x !== n); } return T(r);
      case "logs": return C_(r[0]).log;
      case "inspect": { const c = C_(r[0]); return `Image : ${c.i}\nÉtat : ${c.on ? "running" : "exited"}\nPorts : ${c.p || "aucun"}\nVolumes : ${c.v || "aucun"}\nRéseau : ${c.n || "bridge"}\n`; }
      case "exec": { const c = C_(r[0]); if (!c.on) non(`Error: le conteneur ${r[0]} ne tourne pas`); return r[1] === "env" ? T(c.e.split(",").filter(Boolean)) : r[1] === "ls" ? "app\nbin\netc\n" : `(dans ${r[0]}) ${r.slice(1).join(" ")}\n`; }
      case "build": { const t = o["-t"]?.[0] || o["--tag"]?.[0] || non("Donne un nom à l'image avec -t"), d = r[0] || non("docker build attend un dossier : ajoute un point à la fin"); if (!F[abs(d + "/Dockerfile")]) non("ERROR: aucun Dockerfile dans ce dossier"); if (!D.i.includes(t)) D.i.push(t); return `Image ${t} construite\n`; }
      case "volume": case "network": { const k = v === "volume" ? "v" : "n"; if (r[0] === "create") { if (D[k].includes(r[1])) return r[1] + "\n"; D[k].push(r[1] || non("il manque un nom")); return r[1] + "\n"; } if (r[0] === "rm") { if (!D[k].includes(r[1])) non(`Error: ${r[1]} introuvable`); D[k] = D[k].filter(x => x !== r[1]); return r[1] + "\n"; } if (r[0] === "ls") return T(D[k]); non(`docker ${v}: écris create, ls ou rm`); }
      case "compose": { const f = F[abs("compose.yaml")] || F[abs("docker-compose.yml")] || F[abs("compose.yml")]; if (!f) non("no configuration file provided: not found"); const S_ = [...f.c.matchAll(/^ {2}(\w[\w-]*):\s*$/gm)].map(m => m[1]), img = n => f.c.match(new RegExp(`^ {2}${n}:[\\s\\S]*?image: *(\\S+)`, "m"))?.[1] || n; if (r[0] === "up") { S_.forEach(n => D.c[n] = { i: img(n), on: 1, p: "", v: "", n: "compose", e: "", log: `${n} démarre.\n` }); return T(S_.map(n => `Conteneur ${n} démarré`)); } if (r[0] === "down") { S_.forEach(n => delete D.c[n]); return T(S_.map(n => `Conteneur ${n} supprimé`)); } if (r[0] === "ps") return liste(); if (r[0] === "logs") return (r[1] ? [r[1]] : S_).map(n => C_(n).log).join(""); if (r[0] === "stop") { S_.forEach(n => C_(n).on = 0); return ""; } non("docker compose: écris up, down, ps ou logs"); }
    }
    non(`docker: '${v || ""}' n'est pas une commande connue ici.`);
  }
  // ---- Lecture d'une ligne : guillemets, &&, ;, |, >, >> ----
  function jetons(l) { const r = []; let c = "", q = "", cite = false, i = 0; const pose_ = () => { if (c || cite) r.push({ t: c, cite }); c = ""; cite = false; }; while (i < l.length) { const x = l[i]; if (q) { if (x === q) q = ""; else c += x; } else if (x === '"' || x === "'") { q = x; cite = true; } else if (x === "#" && !c && r.length) break; else if (/\s/.test(x)) pose_(); else if (x === "&" && l[i + 1] === "&" || x === ">" && l[i + 1] === ">") { pose_(); r.push({ op: x + x }); i++; } else if (/[;|>]/.test(x)) { pose_(); r.push({ op: x }); } else c += x; i++; } if (q) non("bash: il manque un guillemet fermant"); pose_(); return r; }
  const ouvre = x => x.cite || !/[*?]/.test(x.t) ? [x.t] : (() => { const d = x.t.includes("/") ? x.t.slice(0, x.t.lastIndexOf("/") + 1) : "", re = motif(x.t.slice(d.length)), l = fils(abs(d || ".")).map(nom).filter(y => re.test(y) && !y.startsWith(".")); return l.length ? l.map(y => d + y) : [x.t]; })();
  function lancer([c, ...a], entree) { if (Object.hasOwn(C, c) && (c[0] !== "#" || prepa)) return C[c](a, entree); if (/^(\.\/|\/|~\/)/.test(c) || c === "bash" || c === "sh") { const p = c === "bash" || c === "sh" ? a[0] : c, f = F[abs(p || "")]; if (!f || f.d) non(`bash: ${p}: Aucun fichier ou dossier de ce type`); if (p === c && !(f.m & 0o111)) non(`bash: ${p}: Permission non accordée`); const av = S.ou; try { return L(f.c).filter(x => x.trim() && !x.startsWith("#")).map(x => ligne(x).o).join(""); } finally { S.ou = av; } } non(`bash: ${c} : commande introuvable`); }
  function ligne(l) {
    let o = "", entree, mots = [], ko = false, vers = null;
    const J = [...jetons(l), { op: ";" }];
    for (let i = 0; i < J.length; i++) { const x = J[i]; if (!x.op) { vers && !vers.p ? vers.p = x.t : mots.push(x); continue; } if (x.op === ">" || x.op === ">>") { vers = { suite: x.op === ">>" }; continue; }
      if (mots.length) { let s; try { s = lancer(mots.flatMap(ouvre), entree); if (vers) { if (!vers.p) non("bash: il manque le nom du fichier après >"); pose(vers.p, s, vers.suite); s = ""; } } catch (e) { if (!(e instanceof Rate)) throw e; return { o: o + e.message + "\n", ko: true }; } if (x.op === "|") entree = s; else { o += s; entree = undefined; } } else if (x.op !== ";") return { o: o + "bash: erreur de syntaxe près de « " + x.op + " »\n", ko: true };
      mots = []; vers = null; }
    return { o, ko };
  }
  let prepa = true, rate = "";
  for (const c of e.avant) { const r = ligne(c.replace(/\\n/g, "\n")); if (r.ko && !rate) rate = `${c} : ${r.o}`; }
  prepa = false; S.git && (S.git.depart = S.git.n);
  const etat = () => { const g = S.git; return { F: Object.fromEntries(Object.entries(F).map(([p, f]) => [p, f.d ? `d ${f.m} ${f.u} ${f.g}` : `f ${f.m} ${f.u} ${f.g} ${f.c.trimEnd()}`])), git: g && { h: g.h, loin: g.loin, fusion: !!g.fusion, index: g.index, b: Object.fromEntries(Object.entries(g.b).map(([n, id]) => [n, [JSON.stringify(g.c[id]?.t || null), g.pousse[n] === id && !!id]])), pile: !!g.pile, etiq: Object.keys(g.etiq || {}) }, svc: Object.fromEntries(Object.entries(S.svc).filter(([, s]) => s).map(([n, s]) => [n, [s.on, s.boot, s.relance]])), cron: S.cron.trim(), feu: S.feu, feuOn: S.feuOn, paquets: S.paquets, haut: S.haut, dk: { ...D_(), i: [...S.dk.i].sort() }, ou: S.ou }; };
  const D_ = () => ({ c: Object.fromEntries(Object.entries(S.dk.c).map(([n, c]) => [n.startsWith("quirky_") ? "*" + c.i : n, { ...c, log: 0 }])), v: [...S.dk.v].sort(), n: [...S.dk.n].sort() });
  return { rate, etat, vus, S, F, abs, lis, pose, taper(l) { const r = ligne(l); if (!r.ko && r.o) vus.push(r.o); return r; }, invite: () => (S.ou === CHEZ ? "~" : S.ou.startsWith(CHEZ + "/") ? "~" + S.ou.slice(CHEZ.length) : S.ou) };
}
// Ce qui sépare la machine de l'élève de celle de la solution.
function reste(m, e) {
  const s = e.modele ??= (() => { const s = machine(e), dire = []; for (const c of e.sol) { const av = JSON.stringify(s.etat()), r = s.taper(c); if (r.o && !/^(git (add|commit|switch|checkout|merge|push|init|revert)|docker (run|stop|start|restart|rm|build|volume create|network create|compose|pull)|sudo (apt|ufw (allow|deny|enable)))/.test(c) && JSON.stringify(s.etat()) === av) dire.push([c, r.o.trimEnd().split("\n")]); } return { fin: s.etat(), dire }; })();
  const a = m.etat(), b = s.fin, r = [], J = JSON.stringify;
  for (const p of new Set([...Object.keys(a.F), ...Object.keys(b.F)])) if (a.F[p] !== b.F[p]) { const n = p.replace(CHEZ + "/", ""); r.push(!a.F[p] ? `Il manque ${n}.` : !b.F[p] ? `${n} ne devrait plus être là.` : a.F[p].split(" ").slice(0, 4).join() !== b.F[p].split(" ").slice(0, 4).join() ? `Les droits ou le propriétaire de ${n} ne sont pas encore bons.` : `Le contenu de ${n} n'est pas celui attendu.`); }
  if (J(a.git) !== J(b.git)) r.push(!a.git ? "Le dépôt Git n'existe pas encore." : a.git.fusion ? "La fusion n'est pas terminée." : a.git.h !== b.git.h ? `Termine sur la branche ${b.git.h}.` : J(a.git.index) !== J(b.git.index) ? "La zone de préparation (git add) n'est pas encore comme demandé." : "L'historique Git n'est pas encore comme demandé.");
  if (J(a.svc) !== J(b.svc)) r.push("Un service n'est pas encore dans le bon état."); if (a.cron !== b.cron) r.push("La tâche planifiée n'est pas encore la bonne.");
  if (J(a.feu) !== J(b.feu) || a.feuOn !== b.feuOn) r.push("Le pare-feu n'est pas encore réglé comme demandé."); if (J(a.paquets) !== J(b.paquets) || a.haut !== b.haut) r.push("Les paquets installés ne sont pas encore les bons."); if (J(a.dk) !== J(b.dk)) r.push("Les conteneurs, images ou volumes ne sont pas encore comme demandé.");
  const dit = s.dire.filter(([, l]) => !m.vus.some(v => { const w = v.split("\n").map(x => x.trim()); return l.every(x => w.includes(x.trim())); })); if (dit.length) r.push("Il reste une information à afficher.");
  if (!r.length && a.ou !== b.ou && e.sol.some(c => /^cd\b/.test(c)) && !s.dire.length) r.push(`Termine dans le dossier ${b.ou.replace(CHEZ, "~")}.`);
  return r;
}

// ---- À l'écran ----
const melange = t => { const r = [...t]; do for (let i = r.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [r[i], r[j]] = [r[j], r[i]]; } while (r.length > 2 && r.every((x, i) => x === t[i])); return r; };
function monter(e, { deja, reussi }) {
  const d = document.createElement("div"); d.className = "ex atelier at-" + e.at;
  d.innerHTML = `<p>${sur(e.a)}</p><div class="jeu"></div><div class="ret ${deja ? "ok" : ""}" aria-live="polite">${deja ? "<p>Déjà réussi. Tu peux le refaire.</p>" : ""}</div>`;
  const z = d.querySelector(".jeu"), ret = d.querySelector(".ret"), $ = (s, r = z) => r.querySelector(s), $$ = (s, r = z) => [...r.querySelectorAll(s)];
  const suivre = () => requestAnimationFrame(() => ret.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }));
  const bien = (m = e.aide) => { ret.className = "ret ok"; ret.innerHTML = `<p>Exact, bien joué. ${sur(m)}</p>`; reussi(); suivre(); }, mal = m => { ret.className = "ret ko"; ret.innerHTML = `<p>${sur(m)}</p>`; suivre(); }, note = m => { ret.className = "ret"; ret.innerHTML = m ? `<p>${sur(m)}</p>` : ""; };
  ({
    ordre() {
      const M = melange(e.pas), P = [];
      z.innerHTML = `<p class="aide">Touche les étapes dans l'ordre. Retouche une étape placée pour la retirer.</p><ol class="places"></ol><div class="reserve"></div>`;
      const peindre = (rouge = []) => {
        $(".places").innerHTML = P.map((x, i) => `<li class="${rouge.includes(i) ? "x" : ""}"><button type="button" data-o="${i}"><b>${i + 1}</b><span>${sur(x)}</span></button></li>`).join("");
        $(".reserve").innerHTML = M.map((x, i) => P.includes(x) ? "" : `<button type="button" data-p="${i}">${sur(x)}</button>`).join("");
      };
      z.onclick = v => { const b = v.target.closest("button"); if (!b || P.fini) return; if (b.dataset.p) P.push(M[b.dataset.p]); else P.splice(+b.dataset.o, 1); note("");
        const plein = P.length === M.length, faux = plein ? P.map((x, i) => x === e.pas[i] ? -1 : i).filter(i => i >= 0) : []; peindre(faux);
        if (plein) faux.length ? mal(`${faux.length} étapes ne sont pas à leur place, en rouge. Retire-les et réessaie.`) : (P.fini = 1, z.classList.add("fini"), bien());
        ($(".reserve button") || $(".places .x button") || $(".places button"))?.focus({ preventScroll: true }); };
      peindre();
    },
    tri() {
      const file = melange(e.cats.flatMap(([c, l]) => l.map(t => [t, c]))), n = file.length, pris = Object.fromEntries(e.cats.map(([c]) => [c, []])); let ratees = 0;
      z.innerHTML = `<div class="barre"><i style="width:0"></i></div><p class="aquoi" aria-live="polite"></p><div class="bacs">${e.cats.map(([c]) => `<div><button type="button" data-c="${sur(c)}">${sur(c)}</button><ul></ul></div>`).join("")}</div>`;
      const suite = () => { $(".aquoi").textContent = file[0]?.[0] || ""; $(".barre i").style.width = (n - file.length) / n * 100 + "%"; if (!file.length) { $(".aquoi").hidden = true; z.classList.add("fini"); $$("[data-c]").forEach(b => b.disabled = true); bien(ratees ? `${e.aide} Tu as hésité ${ratees} fois : les bonnes places sont juste au-dessus.` : e.aide); } };
      z.onclick = v => { const b = v.target.closest("[data-c]"); if (!b || !file.length) return; const [t, c] = file.shift(), ok = b.textContent === c;
        b.classList.remove("v", "x"); b.offsetWidth; b.classList.add(ok ? "v" : "x");
        if (ok) { pris[c].push(t); b.nextElementSibling.insertAdjacentHTML("beforeend", `<li>${sur(t)}</li>`); note(""); } else { ratees++; file.splice(Math.min(2, file.length), 0, [t, c]); mal(`« ${t} » va plutôt dans « ${c} ». On te le repose dans un instant.`); } suite(); };
      suite();
    },
    erreurs() {
      const n = e.doc.filter(x => x.r).length; let t = 0, f = 0;
      z.innerHTML = `<p class="aide"><b class="nb">0 sur ${n}</b> Touche les lignes qui posent problème.</p><div class="doc">${e.doc.map((x, i) => `<button type="button" data-l="${i}">${sur(x.t)}</button>`).join("")}</div>`;
      z.onclick = v => { const b = v.target.closest("[data-l]"); if (!b || b.classList.contains("x") || t === n) return; const x = e.doc[b.dataset.l];
        if (!x.r) { b.classList.remove("non"); b.offsetWidth; b.classList.add("non"); return ++f % 4 ? mal("Cette ligne ne pose pas de problème.") : mal("Relis tout le document calmement avant de toucher une autre ligne."); }
        b.classList.add("x"); b.insertAdjacentHTML("afterend", `<p class="pq">${sur(x.r)}</p>`); $(".nb").textContent = `${++t} sur ${n}`; note(""); if (t === n) { z.classList.add("fini"); bien(); } };
    },
    scene() {
      let i = 0; z.innerHTML = `<div class="fil_"></div><div class="reponses"></div>`; const fil = $(".fil_"), rep = $(".reponses");
      const dit = (q, t, c) => fil.insertAdjacentHTML("beforeend", `<p class="${c}"><small>${sur(q)}</small>${sur(t)}</p>`);
      const tour = () => { const T = e.tours[i]; dit(T.qui, T.dit, "lui"); rep.innerHTML = melange(T.r).map(x => `<button type="button" data-r="${T.r.indexOf(x)}">${sur(x.t)}</button>`).join(""); };
      rep.onclick = v => { const b = v.target.closest("[data-r]"); if (!b || b.disabled) return; const x = e.tours[i].r[b.dataset.r]; if (!x.ok) { b.disabled = true; b.classList.add("x"); return mal(x.r); } dit("Toi", x.t, "moi"); fil.insertAdjacentHTML("beforeend", `<p class="effet">${sur(x.r)}</p>`); note(""); if (++i < e.tours.length) { tour(); $("button", rep)?.focus({ preventScroll: true }); } else { rep.innerHTML = ""; z.classList.add("fini"); bien(); } };
      tour();
    },
    term() {
      let m = machine(e), h = [], k = 0, rates = 0, gagne = false; const id = "t" + Math.random().toString(36).slice(2, 8);
      z.innerHTML = `<div class="machine"><div class="ecran" role="log" aria-live="polite"></div><div class="saisie_"><label for="${id}"></label><input id="${id}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="send"><button type="button" aria-label="Lancer la commande">Entrée</button></div></div><div class="nano" hidden><label></label><textarea class="code" rows="8" spellcheck="false" autocapitalize="off"></textarea><div class="act"><button type="button" class="b" data-sauver>Enregistrer</button><button type="button" class="b s" data-quitter>Quitter</button></div></div>
<div class="act"><button type="button" class="b s" data-indice>Un indice</button><button type="button" class="b s" data-zero>Recommencer</button><button type="button" class="b s" data-sol hidden>Voir une solution</button></div>`;
      const ec = $(".ecran"), ch = $("input"), nano = $(".nano"); let fich;
      const inv = () => $(".saisie_ label").textContent = m.invite() + " $";
      const voir = () => { const r = reste(m, e); if (!r.length && !gagne) { gagne = true; bien(e.aide); } else if (!gagne) note(h.length && !rates ? r[0] : ""); };
      const go = () => { const l = ch.value.trim(); ch.value = ""; if (!l) return; h.push(l); k = h.length; ec.insertAdjacentHTML("beforeend", `<p><b>${sur(m.invite())} $</b> ${sur(l)}</p>`);
        const n = l.match(/^(?:sudo )?nano\s+(\S+)$/); if (n) { const f = m.F[m.abs(n[1])]; if (f?.d) return ec.insertAdjacentHTML("beforeend", `<pre>${sur(n[1])} est un dossier</pre>`); fich = n[1]; nano.hidden = false; $("label", nano).textContent = "nano " + fich; $("textarea", nano).value = f?.c || ""; return $("textarea", nano).focus(); }
        if (l === "clear") { ec.innerHTML = ""; return; } const r = m.taper(l); if (r.o) ec.insertAdjacentHTML("beforeend", `<pre class="${r.ko ? "ko" : ""}">${sur(r.o)}</pre>`); rates = r.ko ? rates + 1 : 0; if (rates > 2) $("[data-sol]").hidden = false; inv(); ec.scrollTop = ec.scrollHeight; r.ko && !gagne ? note("") : voir(); };
      ch.onkeydown = v => { if (v.key === "Enter") { v.preventDefault(); go(); } else if (v.key === "ArrowUp" || v.key === "ArrowDown") { v.preventDefault(); k = Math.max(0, Math.min(h.length, k + (v.key === "ArrowUp" ? -1 : 1))); ch.value = h[k] || ""; } };
      $(".saisie_ button").onclick = () => { go(); ch.focus(); }; ec.onclick = () => String(getSelection()) || ch.focus({ preventScroll: true });
      $("[data-sauver]").onclick = () => { let t = $("textarea", nano).value; if (t && !t.endsWith("\n")) t += "\n"; try { m.pose(fich, t); nano.hidden = true; voir(); } catch (x) { mal(x.message); } ch.focus(); }; $("[data-quitter]").onclick = () => { nano.hidden = true; ch.focus(); };
      let vu = 0; $("[data-indice]").onclick = () => { $("[data-sol]").hidden = false; note(vu++ ? `Commandes utiles : ${[...new Set(e.sol.map(c => c.replace(/^sudo /, "").split(" ").slice(0, /^(sudo )?(git|docker|systemctl|apt|ufw)/.test(c) ? 2 : 1).join(" ")))].join(", ")}.` : e.aide); };
      $("[data-sol]").onclick = () => { ret.className = "ret"; ret.innerHTML = `<pre>${sur(e.sol.join("\n"))}</pre>`; };
      $("[data-zero]").onclick = () => { m = machine(e); h = []; k = 0; rates = 0; gagne = false; nano.hidden = true; ec.innerHTML = ""; note(""); inv(); ch.focus(); };
      inv();
    }
  })[e.at]();
  return d;
}

// ---- Les ateliers écrits à part, pour les leçons qui n'avaient rien à manipuler ----
const LUS = new Map(); let prets;
const decouper = t => { const r = new Map(); for (const b of t.replace(/\r/g, "").split(/^@@ /m).slice(1)) { const i = b.indexOf(" "); r.set(b.slice(0, i), b.slice(i + 1).trim()); } return r; };
const charger = () => prets ??= fetch("ateliers.txt").then(r => { if (!r.ok) throw new Error("ateliers " + r.status); return r.text(); }).then(t => { for (const [k, v] of decouper(t)) LUS.set(k, v); }).catch(() => { prets = null; });
// Les exercices d'une leçon, l'atelier d'abord. Son repère « p » ne change pas celui des autres exercices.
function pour(l) { const t = l.atelier || LUS.get(l.id), E = (l.ex || []).map((e, n) => ({ e, n })); if (!t) return E; try { return [{ e: lire(t), n: "p" }, ...E]; } catch { return E; } }
return { get pret() { return LUS.size > 0; }, lire, essayer, monter, charger, pour, decouper, machine, TYPES };
})();
