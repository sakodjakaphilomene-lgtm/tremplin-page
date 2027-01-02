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
const normalEn = t => String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’‘`]/g, "'")
  .replace(/\bcan't\b|\bcannot\b/g, "can not").replace(/\bwon't\b/g, "will not").replace(/\bshan't\b/g, "shall not").replace(/n't\b/g, " not").replace(/'m\b/g, " am").replace(/'re\b/g, " are").replace(/'ve\b/g, " have").replace(/'ll\b/g, " will").replace(/'d\b/g, " would").replace(/\blet's\b/g, "let us")
  .replace(/\b(it|he|she|that|what|there|here|where|who|how|nina|paul)'s\b/g, "$1 is").replace(/%/g, " percent ").replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim();
// Espagnol : les accents et ¿ ¡ ne comptent pas faux. Arabe : on compare les lettres, sans les voyelles brèves ni les formes de alif.
const normalAutre = t => String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u064b-\u0655\u0670\u0640]/g, "").replace(/ٱ/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[^\p{L}\p{N} ]+/gu, " ").replace(/\s+/g, " ").trim();
const normal = typeof LANGUE === "undefined" || LANGUE.code === "en" ? normalEn : normalAutre;
// Arabe : la prononciation en lettres latines, calculée à partir des voyelles écrites. â î oû sont longs ; un point souligne un son appuyé.
const translit = (() => {
  const C = { ب: "b", ت: "t", ث: "th", ج: "j", ح: "ḥ", خ: "kh", د: "d", ذ: "dh", ر: "r", ز: "z", س: "s", ش: "ch", ص: "ṣ", ض: "ḍ", ط: "ṭ", ظ: "ẓ", ع: "ʿ", غ: "gh", ف: "f", ق: "q", ك: "k", ل: "l", م: "m", ن: "n", ه: "h", و: "w", ي: "y", ء: "ʾ", أ: "", إ: "", ؤ: "ʾ", ئ: "ʾ" }, V = { "\u064e": "a", "\u064f": "ou", "\u0650": "i", "\u064b": "an", "\u064c": "oun", "\u064d": "in" }, SOL = "تثدذرزسشصضطظلن";
  const mot = m => { let r = "", i = 0; const L = [...m.normalize("NFC")], M = /[\u064b-\u0652]/, signes = k => { let v = "", d = false; while (M.test(L[k] || "")) { if (L[k] === "\u0651") d = true; else v += V[L[k]] || ""; k++; } return { v, d, k }; };
    const art = m.match(/^(وَ|بِ|فَ|لِ)?ال/); if (art) { const p = art[1] ? { وَ: "wa", بِ: "bi", فَ: "fa", لِ: "li" }[art[1]] : ""; i = [...art[0]].length; const c = L[i]; r = (p ? p + "-" : "a") + (SOL.includes(c) ? C[c] : "l") + "-"; }
    for (; i < L.length;) { const c = L[i], s = signes(i + 1), debut = !r || r.endsWith("-");
      if (c === "ا" || c === "ٱ") { r += /an$/.test(r) && !L[i + 1] ? "" : r.endsWith("a") && !debut ? "\u0302" : s.v || (debut ? L[i + 2] === "\u0652" ? "i" : "a" : "â"); } else if (c === "ى") r += r.endsWith("a") ? "\u0302" : "â"; else if (c === "آ") r += "â"; else if (c === "ة") r += r.endsWith("a") ? "" : "a";
      else if (c === "و" && !s.v && !s.d && r.endsWith("ou")) r += "\u0302"; else if (c === "ي" && !s.v && !s.d && r.endsWith("i")) r += "\u0302";
      else if (c in C) { const x = (c === "أ" || c === "إ") && !debut ? "ʾ" : C[c]; r += (s.d && !(art && debut) ? x + x : x) + s.v; } else if (!M.test(c)) r += c; i = s.k; }
    return r.normalize("NFC"); };
  return t => String(t).replace(/[\u0621-\u0652\u0670\u0671]+/g, mot).replace(/؟/g, "?").replace(/،/g, ",");
})();
const tl = t => typeof LANGUE !== "undefined" && LANGUE.code === "ar" && /[\u0600-\u06ff]/.test(t) ? `<small class="tl" lang="fr">${esc(translit(t))}</small>` : "";
const remplir = (g, r) => /^['’]/.test(r) ? g.replace(/ ?___/, r) : g.replace(/(^|[.!?«] )___|___/, (_, d) => d === undefined ? r : d + r[0].toUpperCase() + r.slice(1));
const pareil = (a, liste) => { const n = normal(a); return liste.some(x => normal(x) === n); };
function comparer(dit, but) { // mots du modèle retrouvés, dans l'ordre
  const a = normal(dit).split(" "), mots = but.split(/\s+/), b = mots.map(normal), bs = b.map(x => x.split(" ")), plat = bs.flat(), n = a.length, m = plat.length, T = [...Array(n + 1)].map(() => Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = a[i] === plat[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]);
  const vus = new Set(); for (let i = 0, j = 0; i < n && j < m;) a[i] === plat[j] ? (vus.add(j), i++, j++) : T[i + 1][j] >= T[i][j + 1] ? i++ : j++;
  let p = 0; const html = mots.map((w, k) => { const ok = bs[k].every((_, q) => vus.has(p + q)); p += bs[k].length; return ok ? esc(w) : `<mark>${esc(w)}</mark>`; }).join(" ");
  return { part: vus.size / m, html };
}
