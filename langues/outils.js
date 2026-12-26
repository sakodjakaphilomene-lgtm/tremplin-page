// Petites fonctions communes : dates, texte, comparaison de phrases.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/ (?=[»?!:;%])|(?<=«) /g, "\u00a0").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const jour = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const dans = n => { const d = new Date(); d.setDate(d.getDate() + n); return jour(d); }, DELAIS = [1, 3, 7, 16, 35];
const enClair = j => { const [a, m, d] = j.split("-").map(Number); return new Date(a, m - 1, d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }); };
const melanger = t => t.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const s_ = (n, un, des = un + "s") => `${n} ${n > 1 ? des : un}`;
let etatT; const toast = (t, ms = 4500) => { $("#etat").textContent = t; clearTimeout(etatT); etatT = setTimeout(() => $("#etat").textContent = "", ms); };
const son = (t, nom = "Écouter", lent = "") => `<button type="button" class="son" data-dire="${esc(t)}" ${lent && "data-lent"} aria-label="${nom}">${Dessin.icones[lent ? "lent" : "son"]}</button>`;

// ---- Comparer deux phrases sans chipoter sur la ponctuation ni les contractions ----
const normal = t => String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’‘`]/g, "'")
  .replace(/\bcan't\b|\bcannot\b/g, "can not").replace(/\bwon't\b/g, "will not").replace(/\bshan't\b/g, "shall not").replace(/n't\b/g, " not").replace(/'m\b/g, " am").replace(/'re\b/g, " are").replace(/'ve\b/g, " have").replace(/'ll\b/g, " will").replace(/'d\b/g, " would").replace(/\blet's\b/g, "let us")
  .replace(/\b(it|he|she|that|what|there|here|where|who|how|nina|paul)'s\b/g, "$1 is").replace(/%/g, " percent ").replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim();
const remplir = (g, r) => /^['’]/.test(r) ? g.replace(/ ?___/, r) : g.replace(/(^|[.!?«] )___|___/, (_, d) => d === undefined ? r : d + r[0].toUpperCase() + r.slice(1));
const pareil = (a, liste) => { const n = normal(a); return liste.some(x => normal(x) === n); };
function comparer(dit, but) { // mots du modèle retrouvés, dans l'ordre
  const a = normal(dit).split(" "), mots = but.split(/\s+/), b = mots.map(normal), bs = b.map(x => x.split(" ")), plat = bs.flat(), n = a.length, m = plat.length, T = [...Array(n + 1)].map(() => Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = a[i] === plat[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const vus = new Set(); for (let i = 0, j = 0; i < n && j < m;) a[i] === plat[j] ? (vus.add(j), i++, j++) : T[i + 1][j] >= T[i][j + 1] ? i++ : j++;
  let p = 0; const html = mots.map((w, k) => { const ok = bs[k].every((_, q) => vus.has(p + q)); p += bs[k].length; return ok ? esc(w) : `<mark>${esc(w)}</mark>`; }).join(" ");
  return { part: vus.size / m, html };
}
