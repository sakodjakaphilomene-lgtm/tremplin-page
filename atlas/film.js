// Les cours filmés : chaque leçon devient une petite vidéo jouée dans la page, avec une voix, des sous-titres
// et une démonstration. Rien n'est téléchargé : la voix est celle de l'appareil, les images sont dessinées ici,
// et les démonstrations de code et de tableur tournent dans les vrais moteurs d'Atlas.
//
//   Film.lecon(leçon, module)      // les scènes d'une leçon
//   Film.formation(module)         // la présentation d'une formation
//   Film.jouer(élément, scènes, { fini })   // renvoie { arreter() }
//
// Une démonstration (demos-*.js, ou le champ « demo » des leçons du robot) est un texte :
//   première ligne  : « type titre » ; ensuite, des étapes : quelques lignes à montrer, puis « > ce que dit la voix ».
//   types qui ajoutent des lignes à chaque étape : py, js, html, code, term, doc, chat, avant, flux, table
//   types qui remplacent l'image à chaque étape  : xl, sql, barres, courbe, colonnes
const DEMOS = {};
const Film = (() => {
  "use strict";
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
  const fmt = t => esc(t).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
  const nombre = x => typeof x === "number" ? x.toLocaleString("fr-FR", { maximumFractionDigits: 2 }) : x === true ? "VRAI" : x === false ? "FAUX" : x === null ? "NULL" : String(x);
  const el = (tag, classe, html) => { const e = document.createElement(tag); if (classe) e.className = classe; if (html !== undefined) e.innerHTML = html; return e; };
  const calme = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
  const lire = (c, d) => { try { return JSON.parse(localStorage.getItem(c)) ?? d; } catch { return d; } }, noter = (c, v) => { try { localStorage.setItem(c, JSON.stringify(v)); } catch {} };

  // ---- La voix ----
  const Voix = (() => {
    const S = window.speechSynthesis, choix = lire("atlas_voix", {}); let tour = 0;
    const qualite = v => (/natural|neural|premium|enhanced|améliorée/i.test(v.name) ? 8 : 0) + (/google|siri|online/i.test(v.name) ? 4 : 0) + (/^fr[-_]FR/i.test(v.lang) ? 2 : 0) - (/eloquence|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley/i.test(v.name) ? 6 : 0);
    const liste = () => (S?.getVoices() || []).filter(v => /^fr/i.test(v.lang)).sort((a, b) => qualite(b) - qualite(a));
    S?.getVoices(); S?.addEventListener?.("voiceschanged", () => {});
    return {
      liste, choix, garder: () => noter("atlas_voix", choix),
      actuelle: () => { const l = liste(); return l.find(v => v.name === choix.nom) || l[0]; },
      // La voix naturelle est commune aux agents (../voix/). Sans elle, ou si la personne préfère, celle de l'appareil.
      naturelle: () => typeof Parole !== "undefined" && !choix.appareil,
      taire: () => { tour++; S?.cancel(); if (typeof Parole !== "undefined") Parole.stop(); },
      // Tient sa promesse quand la phrase est dite. Sans voix ou en muet, le temps de la lire.
      async dire(t, vitesse, mot) {
        const n = ++tour, g = Presentateur.GENS[choix.qui] || Presentateur.GENS.ines;
        // Le rythme du prof, à moitié seulement : au-delà, une vraie voix sonne faux.
        if (!choix.muet && this.naturelle()) { const r = await Parole.dire(t, { langue: "fr", voix: "f", vitesse: vitesse * (1 + (g.rythme - 1) / 2), suivre: mot }); if (r !== null || n !== tour) return; }
        return this.appareil(t, vitesse, mot);
      },
      appareil(t, vitesse, mot) {
        const v = this.actuelle(), temps = Math.max(1100, t.length * 62) / vitesse;
        if (!S || !v || choix.muet) return new Promise(r => setTimeout(r, temps));
        return new Promise(fin => {
          const u = Voix_.u = new SpeechSynthesisUtterance(t); u.voice = v; u.lang = v.lang; { const g = Presentateur.GENS[choix.qui] || Presentateur.GENS.ines; u.rate = vitesse * g.rythme; u.pitch = g.ton; }
          let parti = false; const secours = setTimeout(() => { if (!parti) { S.cancel(); setTimeout(fin, temps); } }, 2500), max = setTimeout(fin, temps * 2.2 + 4000);
          const clore = () => { clearTimeout(secours); clearTimeout(max); fin(); };
          u.onstart = () => { parti = true; }; u.onend = clore; u.onboundary = e => e.name !== "sentence" && mot?.(e.charIndex);
          u.onerror = e => { if (e.error === "interrupted" || e.error === "canceled") return clore(); clearTimeout(secours); clearTimeout(max); setTimeout(fin, temps); };
          S.speak(u);
        });
      }
    };
  })(), Voix_ = {}; // garde la phrase en cours : sans cela, certains navigateurs l'oublient avant la fin

  // Du texte affiché au texte dit : les symboles deviennent des mots, le code trop long devient « cette écriture ».
  const oral = t => t.replace(/`([^`]+)`/g, (_, c, i) => {
    const s = { "==": "double égal", "=": "le signe égal", "$": "le dollar", "?": "le point d'interrogation", "#": "dièse", "*": "l'étoile", ">": "supérieur", "<": "inférieur", "/": "la barre oblique", "|": "la barre verticale", "%": "pour cent" }[c];
    if (s) return s;
    const p = c.replace(/\(\)$/, "").replace(/^[<.#$@-]+|>$/g, "");
    return /^[\p{L}\d][\p{L}\d .:'’_-]*$/u.test(p) && p.length < 28 ? p.replace(/[._]/g, " ") : i < 2 ? "Cette écriture" : "cette écriture";
  }).replace(/\*\*/g, "").replace(/\bCA\b/g, "chiffre d'affaires").replace(/\s?€/g, " euros").replace(/\s?%/g, " pour cent").replace(/\s?×\s?/g, " fois ").replace(/\s[=]\s/g, " égale ").replace(/\s>=?\s/g, " supérieur à ").replace(/\s<=?\s/g, " inférieur à ").replace(/\s[→]\s/g, ", puis ").replace(/(\S)\s\/\s(\S)/g, "$1 sur $2").replace(/&/g, " et ").replace(/[«»_{}[\]<>|#]/g, " ").replace(/\s+/g, " ").trim();
  // Coupe en phrases, sans couper un mot en gras ou un code. Une phrase trop longue se coupe à une virgule.
  function phrases(t) {
    const r = []; let c = "";
    for (const m of t.replace(/\s+/g, " ").trim().split(/(?<=[.!?…])\s+(?=[\p{Lu}\d«`*"(])/u)) {
      c = c ? c + " " + m : m;
      if ((c.match(/`/g) || []).length % 2 || (c.match(/\*\*/g) || []).length % 2 || c.length < 12) continue;
      r.push(c); c = "";
    }
    if (c) r.push(c);
    return r.flatMap(p => p.length < 230 ? [p] : p.split(/(?<=[;:,])\s+/).reduce((a, x) => { if (a.length && (a.at(-1) + x).length < 190 || a.length && (a.at(-1).match(/[`*]/g) || []).length % 2) a[a.length - 1] += " " + x; else a.push(x); return a; }, []));
  }
  const marque = h => { const d = document.createElement("div"); d.innerHTML = h.replace(/<br\s*\/?>/g, " ").replace(/<(?:b|strong)>/g, "**").replace(/<\/(?:b|strong)>/g, "**").replace(/<\/?(?:code|kbd)>/g, "`"); return d.textContent.trim(); };

  // ---- Couleurs du code ----
  const MOTS = {
    sql: /^(SELECT|FROM|WHERE|ORDER|BY|GROUP|HAVING|LIMIT|JOIN|LEFT|ON|AS|AND|OR|NOT|NULL|IS|IN|LIKE|BETWEEN|DISTINCT|CASE|WHEN|THEN|ELSE|END|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|INDEX|PRIMARY|KEY|REFERENCES|CHECK|UNIQUE|WITH|OVER|PARTITION|DESC|ASC|BEGIN|COMMIT|ROLLBACK|CONFLICT|DO|EXPLAIN|QUERY|PLAN|INTEGER|TEXT|REAL)$/i,
    autre: /^(if|elif|else|for|in|while|def|return|import|from|as|with|and|or|not|True|False|None|const|let|var|function|new|async|await|throw|try|catch|type|class|export|default|print|extends|unknown|string|number|boolean|on|jobs|steps|run|uses|FROM|WORKDIR|COPY|RUN|USER|CMD|EXPOSE)$/
  };
  const jetons = (l, g) => (l.match(/(?:--|\/\/|#(?=\s)).*$|"[^"]*"|'[^']*'|`[^`]*`|<\/?[\w-]+|[\p{L}_$][\p{L}\d_$]*|\d[\d.,]*|\s+|./gu) || []).map(t =>
    [t, /^(--|\/\/|#\s)/.test(t) ? "com" : /^["'`]/.test(t) ? "txt" : /^\d/.test(t) ? "num" : /^<\/?\w/.test(t) || (g === "sql" ? MOTS.sql : MOTS.autre).test(t) ? "mot" : ""]);
  const ligneCode = (l, g) => el("div", "lc", jetons(l, g).map(([t, c]) => `<span class="${c}">${esc(t)}</span>`).join("") || " ");

  // ---- Gestes d'animation. « f » est le film en cours : f.attendre s'arrête avec la pause. ----
  const montrer = e => e.classList.remove("att"), cacher = e => (e.classList.add("att"), e);
  async function taper(f, lignes) {
    const J = lignes.flatMap(l => [...l.childNodes].filter(x => x.nodeType === 1));
    lignes.forEach(montrer); if (f.vite || calme()) return;
    J.forEach(x => x.classList.add("inv")); const pas = Math.min(70, 2400 / J.length);
    for (const x of J) { if (!f.vivant()) break; x.classList.remove("inv"); x.classList.add("cur"); f.voir(x); await f.attendre(x.textContent.trim() ? pas : 8); x.classList.remove("cur"); }
    J.forEach(x => x.classList.remove("inv"));
  }
  const viser = (zone, phrase) => {
    const C = [...phrase.matchAll(/`([^`]+)`/g)].flatMap(m => m[1].match(/[\p{L}_$][\p{L}\d_$]*|[=$?*]+/gu) || []);
    zone.querySelectorAll(".vise").forEach(x => x.classList.remove("vise"));
    if (C.length) zone.querySelectorAll(".lc:not(.att) span").forEach(x => C.includes(x.textContent.replace(/^<\/?/, "")) && x.classList.add("vise"));
  };
  const battre = (dit, faire) => phrases(dit.replace(/([?!…])\.(?=\s|$)/g, "$1")).map((p, i) => ({ dit: p, faire: i ? undefined : faire }));

  // ---- Les scènes du cours ----
  const scene = (genre, monter) => ({ genre, monter });
  const titre = (fil, t, phrase, m) => Object.assign(scene("titre", z => {
    z.innerHTML = `<div class="embleme" style="--t:${m.id === "sujet" ? "#5fa4ff" : teinte(m)}"><svg viewBox="40 0 240 172" aria-hidden="true">${ILLUS.D[ILLUS.choisir(m, dessin(m))]()}</svg></div><p class="surt">${esc(fil)}</p><h3>${esc(t)}</h3>`;
    return battre(`${t}. ${phrase}`);
  }), { nom: t });
  const texte = (t, entete) => scene("texte", z => {
    const P = phrases(t); if (entete) z.append(el("h3", "", esc(entete)));
    const E = P.map(p => { const e = el("p", "ph att", fmt(p)); z.append(e); return e; });
    return P.map((p, i) => ({ dit: p, faire: () => { E.forEach((e, k) => { e.classList.toggle("att", k > i); e.classList.toggle("passe", k < i); }); } }));
  });
  const tableau = (T, dits, entete) => scene("table", z => {
    if (entete) z.append(el("h3", "", esc(entete)));
    const t = el("table"), R = T.map((l, i) => { const r = el("tr", i ? "att" : "", l.map(c => `<${i ? "td" : "th"}>${fmt(c)}</${i ? "td" : "th"}>`).join("")); t.append(r); return r; }); z.append(t);
    return dits.flatMap(([n, d]) => battre(d, () => R.forEach((r, i) => { r.classList.toggle("att", i > n && i > 0); r.classList.toggle("ici", i === n && n > 0); })));
  });
  const liste = (L, ordre) => scene("liste", z => {
    const u = el(ordre ? "ol" : "ul"), E = L.map(t => { const e = el("li", "att", `<span>${fmt(t)}</span>`); u.append(e); return e; }); z.append(u);
    return L.flatMap((t, i) => battre(t, () => E.forEach((e, k) => { e.classList.toggle("att", k > i); e.classList.toggle("ici", k === i); })));
  });
  const codeVu = (c, g, t) => scene("code", (z, f) => {
    const p = el("div", "editeur"), E = c.split("\n").map(l => cacher(ligneCode(l, g))); p.append(...E); z.append(p);
    const P = phrases(t); return P.map((x, i) => ({ dit: x, faire: async () => { if (!i) await taper(f, E); else E.forEach(montrer); viser(z, x); } }));
  });
  const retenir = t => scene("retenir", z => { z.innerHTML = `<p class="surt">À retenir</p><h3>${fmt(t)}</h3>`; return battre("À retenir. " + t); });
  const fin = () => scene("fin", z => { z.innerHTML = `<h3>À toi de jouer</h3><p class="ph">Quelques questions, puis tu pratiques.</p>`; return [{ dit: "À toi de jouer. Réponds aux questions, puis pratique." }]; });

  // Le texte de la leçon, transformé en scènes.
  function duCours(html) {
    const d = document.createElement("div"); d.innerHTML = html;
    const S = []; let entete = "", E = [...d.children];
    for (let i = 0; i < E.length; i++) {
      const e = E[i], n = e.tagName, t = e.querySelector?.("table") || (n === "TABLE" ? e : null);
      if (/^H\d$/.test(n)) { entete = e.textContent; continue; }
      if (e.classList.contains("cle")) { S.push(["cle", retenir(marque(e.innerHTML))]); continue; }
      if (t) {
        const T = [...t.rows].map(r => [...r.cells].map(c => marque(c.innerHTML)));
        S.push(["cours", tableau(T, T.slice(1).map((r, k) => [k + 1, r.map((c, j) => { const o = oral(c); return /^cette écriture$/i.test(o) ? (j ? "" : "") : o.replace(/[.\s]+$/, ""); }).filter(Boolean).join(" : ") + "."]), entete)]);
      } else if (n === "UL" || n === "OL") S.push(["cours", liste([...e.children].map(x => marque(x.innerHTML)), n === "OL")]);
      else if (n === "PRE") {
        const s = E[i + 1], suit = s?.tagName === "P" && !s.classList.contains("cle"), c = e.textContent.replace(/\n+$/, "");
        S.push(["cours", codeVu(c, /\b(SELECT|INSERT|CREATE TABLE|UPDATE)\b/.test(c) ? "sql" : "autre", suit ? marque(s.innerHTML) : "Voici à quoi ça ressemble.")]); if (suit) i++;
      } else {
        const m = marque(e.innerHTML); if (!m) continue;
        const s = E[i + 1]; // un paragraphe qui annonce une liste reste seul ; deux courts se suivent sur le même plan
        if (s?.tagName === "P" && !s.classList.contains("cle") && m.length + s.textContent.length < 260) { S.push(["cours", texte(m + " " + marque(s.innerHTML), entete)]); i++; } else S.push(["cours", texte(m, entete)]);
      }
      entete = "";
    }
    return S;
  }

  // ---- Les démonstrations ----
  function analyser(txt) {
    const L = txt.replace(/^\n+|\s+$/g, "").split("\n"), [, type, nom] = L.shift().match(/^(\w+)\s*(.*)$/) || [];
    const E = []; let c = [];
    for (const l of L) { if (/^> /.test(l)) { E.push({ l: c, dit: l.slice(2) }); c = []; } else c.push(l); }
    if (c.some(x => x.trim())) throw new Error("La démonstration finit sans phrase.");
    if (!GENRES[type] || !E.length) throw new Error("Démonstration inconnue : " + type);
    return { type, nom, E };
  }
  const cadre = (z, nom, classe) => { const c = el("div", "demo " + classe); if (nom) z.append(el("p", "surt", esc(nom))); z.append(c); return c; };
  // Étapes qui s'ajoutent : tout est posé d'avance, invisible, pour que rien ne bouge à l'écran.
  const ajoute = (z, f, E, poser, geste) => { const G = E.map(e => e.l.map(l => { const x = cacher(poser(l)); return x; })); return E.flatMap((e, i) => battre(e.dit, async () => { G.forEach((g, k) => k < i && g.forEach(montrer)); G.slice(i + 1).flat().forEach(cacher); await geste(G[i], e, i); })); };
  const enOrdre = async (f, g) => { for (const x of g) { montrer(x); f.voir(x); await f.attendre(420); } };
  function codeQuiTourne(lancer, g) {
    return (z, f, { nom, E }) => {
      const c = cadre(z, nom, "deux"), ed = el("div", "editeur"), so = el("div", "sortie att", "<small>Résultat</small><pre></pre>"); c.append(ed, so);
      return ajoute(z, f, E, l => { const x = l === "!" ? el("i") : l.startsWith("= ") ? el("div", "att montre", esc(l.slice(2))) : ligneCode(l, g); (l.startsWith("= ") ? so : ed).append(x); return x; }, async (G, e, i) => {
        await taper(f, G.filter(x => x.className.startsWith("lc"))); viser(ed, e.dit);
        const S = G.filter(x => x.classList.contains("montre")); if (S.length) { montrer(so); await enOrdre(f, S); }
        if (lancer && e.l.includes("!")) {
          const code = E.slice(0, i + 1).flatMap(x => x.l).filter(l => l !== "!" && !l.startsWith("= ")).join("\n"), r = await lancer(code);
          if (!f.vivant()) return; montrer(so); so.classList.toggle("rate", !r.ok); so.querySelector("pre").textContent = ((r.sortie || "").trimEnd() + (r.ok ? "" : "\n" + r.msg)).trim(); f.ajuster();
        }
      });
    };
  }
  const col = s => [...s].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1, LET = i => String.fromCharCode(65 + i);
  const TONS = ["#ffd166", "#ff9db8", "#9be7c4", "#cbb8ff"];
  const GENRES = {
    py: codeQuiTourne(c => verifierPython({}, c), "autre"), js: codeQuiTourne(c => verifierJS({ test: "" }, c), "autre"), code: codeQuiTourne(null, "autre"),
    html(z, f, { nom, E }) {
      const c = cadre(z, nom, "deux"), ed = el("div", "editeur"), cadreP = el("iframe", "vuepage"); cadreP.setAttribute("sandbox", ""); cadreP.title = "Aperçu de la page"; c.append(ed, cadreP);
      return ajoute(z, f, E, l => { const x = ligneCode(l, "autre"); ed.append(x); return x; }, async (G, e, i) => {
        await taper(f, G); viser(ed, e.dit);
        cadreP.srcdoc = `<!DOCTYPE html><meta charset="utf-8"><style>body{font:16px/1.4 system-ui;margin:12px;color:#0a2540}</style>` + E.slice(0, i + 1).flatMap(x => x.l).join("\n");
      });
    },
    term(z, f, { nom, E }) {
      const c = cadre(z, nom, "terminal");
      return ajoute(z, f, E, l => { const x = el("div", "lt" + (l.startsWith("$ ") ? " cmd" : ""), esc(l.replace(/^\$ /, "")) || " "); c.append(x); return x; }, async G => {
        for (const x of G) { if (x.classList.contains("cmd") && !f.vite && !calme()) { const t = x.textContent; montrer(x); for (let i = 1; i <= t.length && f.vivant(); i += 2) { x.textContent = t.slice(0, i); await f.attendre(38); } x.textContent = t; } else montrer(x); await f.attendre(300); }
      });
    },
    doc(z, f, { nom, E }) {
      const c = cadre(z, nom, "papier");
      return ajoute(z, f, E, l => { const s = l[1] === " " ? l[0] : "", x = el("p", { "#": "gt", "-": "non", "+": "oui" }[s] || "", fmt(/[#+-]/.test(s) ? l.slice(2) : l) || " "); c.append(x); return x; }, G => enOrdre(f, G));
    },
    chat(z, f, { nom, E }) {
      const c = cadre(z, nom, "bulles"), qui = E.flatMap(e => e.l).map(l => l.split(" : ")[0])[0];
      return ajoute(z, f, E, l => { const [n, ...r] = l.split(" : "), x = el("div", "bu" + (n === "Toi" || n !== qui && !/Toi/.test(qui) ? " moi" : ""), `<small>${esc(n)}</small>${fmt(r.join(" : "))}`); c.append(x); return x; }, G => enOrdre(f, G));
    },
    avant(z, f, { nom, E }) {
      const c = cadre(z, nom, "face"), a = el("div", "cote non", "<small>À éviter</small>"), b = el("div", "cote oui", "<small>À faire</small>"); c.append(a, b);
      return ajoute(z, f, E, l => { const x = el("p", "", fmt(l.slice(2))); (l[0] === "x" ? a : b).append(x); return x; }, G => enOrdre(f, G));
    },
    flux(z, f, { nom, E }) {
      const c = cadre(z, nom, "flux"), n = E.flatMap(e => e.l).length; c.classList.toggle("long", n > 4); let k = 0;
      return ajoute(z, f, E, l => { const [t, ...d] = l.split(" : "), x = el("div", "bo", `<b>${fmt(t)}</b>${d.length ? `<span>${fmt(d.join(" : "))}</span>` : ""}`); x.style.setProperty("--t", Object.values(TEINTES)[k++ % 8]); c.append(x); return x; }, async G => { c.querySelectorAll(".ici").forEach(x => x.classList.remove("ici")); G.forEach(x => x.classList.add("ici")); await enOrdre(f, G); });
    },
    table(z, f, { nom, E }) {
      const c = cadre(z, nom, "tab"), t = el("table"); c.append(t); let n = 0;
      return ajoute(z, f, E, l => { const h = n++ ? "td" : "th", x = el("tr", "", l.split(" | ").map(v => `<${h}>${fmt(v)}</${h}>`).join("")); t.append(x); return x; }, async G => { t.querySelectorAll(".ici").forEach(x => x.classList.remove("ici")); G.forEach(x => x.classList.add("ici")); await enOrdre(f, G); });
    },
    barres(z, f, { nom, E }) {
      const c = cadre(z, nom, "barres"), lire1 = l => { const m = l.match(/^(\*?)(.+?) (-?[\d.,]+)\s*(.*)$/); return { fort: !!m[1], n: m[2], v: +m[3].replace(",", "."), t: m[3] + (m[4] ? " " + m[4] : "") }; };
      return E.flatMap(e => battre(e.dit, () => {
        if (!e.l.length) return; const D = e.l.map(lire1), max = Math.max(...D.map(d => d.v)), un = D.some(d => d.fort);
        D.forEach((d, i) => { let r = c.children[i]; if (!r) { r = el("div", "ba", `<span></span><i><b></b></i><em></em>`); c.append(r); r.offsetWidth; } r.children[0].textContent = d.n; r.children[1].firstChild.style.width = Math.max(1, d.v / max * 100) + "%"; r.children[2].textContent = d.t; r.classList.toggle("gris", un && !d.fort); });
        while (c.children.length > D.length) c.lastChild.remove();
      }));
    },
    courbe(z, f, { nom, E }) {
      const c = cadre(z, nom, "courbe");
      return E.flatMap(e => battre(e.dit, () => {
        if (!e.l.length) return; const D = e.l.map(l => { const [n, v] = l.split(" : "); return [n, v.trim().split(/\s+/).map(Number)]; }), T = D.flatMap(d => d[1]), a = Math.min(0, ...T), b = Math.max(...T);
        c.innerHTML = `<svg viewBox="0 0 640 300" role="img" aria-label="${esc(D.map(d => d[0]).join(", "))}"><path class="axe" d="M20 270H620"/>${D.map(([n, v], k) => { const P = v.map((x, i) => [20 + i / Math.max(1, v.length - 1) * 470, 262 - (x - a) / (b - a || 1) * 230]); return `<path class="tr" pathLength="1" stroke="${["#ff3f74", "#3d8bff", "#f0a800"][k]}" d="M${P.map(p => p.map(q => q.toFixed(1)).join(" ")).join("L")}"/><text x="${P.at(-1)[0] + 12}" y="${P.at(-1)[1] + 6}" fill="${["#d61f55", "#1f63d6", "#9a6a00"][k]}">${esc(n)}</text>`; }).join("")}</svg>`;
      }));
    },
    colonnes(z, f, { nom, E }) {
      const c = cadre(z, nom, "kanban");
      return E.flatMap(e => battre(e.dit, () => {
        if (!e.l.length) return; const avant = new Map([...c.querySelectorAll("[data-c]")].map(x => [x.dataset.c, x.getBoundingClientRect()]));
        c.innerHTML = e.l.map(l => { const [n, v = ""] = l.split(" : "); return `<div class="co"><b>${esc(n)}</b>${v.split(" ; ").filter(x => x.trim()).map(x => `<span data-c="${esc(x)}">${fmt(x)}</span>`).join("")}</div>`; }).join("");
        if (!calme() && !f.vite) c.querySelectorAll("[data-c]").forEach(x => { const a = avant.get(x.dataset.c), b = x.getBoundingClientRect(); x.animate(a ? [{ transform: `translate(${a.x - b.x}px,${a.y - b.y}px)` }, { transform: "none" }] : [{ opacity: 0, transform: "scale(.8)" }, { opacity: 1, transform: "none" }], { duration: 650, easing: "cubic-bezier(.3,1.3,.5,1)" }); });
      }));
    },
    sql(z, f, { nom, E }) {
      const c = cadre(z, nom, "deux"), ed = el("div", "editeur"), so = el("div", "sortie att"); c.append(ed, so);
      return E.flatMap((e, i) => battre(e.dit, async () => {
        if (!e.l.length) { viser(ed, e.dit); return; } const avant = i ? E[i - 1].l : [];
        const L = e.l.map(l => cacher(ligneCode(l, "sql"))); ed.replaceChildren(...L);
        let k = 0; while (k < L.length && avant[k] === e.l[k]) montrer(L[k++]); await taper(f, L.slice(k)); viser(ed, e.dit);
        let h; const db = await baseSQL();
        try { const R = db.exec(e.l.join("\n")), r = R.at(-1); h = r ? `<small>${r.values.length} ligne${r.values.length > 1 ? "s" : ""}</small><table><tr>${r.columns.map(x => `<th>${esc(x)}</th>`).join("")}</tr>${r.values.slice(0, 6).map(v => `<tr>${v.map(x => `<td>${esc(nombre(x))}</td>`).join("")}</tr>`).join("")}</table>${r.values.length > 6 ? `<small>…</small>` : ""}` : `<small>Aucune ligne</small>`; so.classList.remove("rate"); }
        catch (x) { h = `<small>Erreur</small><pre>${esc(x.message)}</pre>`; so.classList.add("rate"); } finally { db.close(); }
        if (f.vivant()) { so.innerHTML = h; montrer(so); f.ajuster(); }
      }));
    },
    xl(z, f, { nom, E }) {
      const c = cadre(z, nom, "xl"), g = grille(), refs = E.flatMap(e => e.l).flatMap(l => [...l.matchAll(/\$?([A-L])\$?\d+/g)].map(m => col(m[1])));
      const grand = innerWidth > 640, C = [...new Set([1, ...refs, ...grand ? [2, 7] : [], ...grand && refs.some(r => r > 8) ? [9, 10] : []])].filter(x => x !== 8).sort((a, b) => a - b), R = [1, 2, 3, 4, 5, 6, 7, 25];
      c.innerHTML = `<div class="barre-f"><b>N2</b><span></span></div><table><tr><th></th>${C.map(x => `<th>${LET(x)}</th>`).join("")}<th>N</th></tr>${R.map(r => `<tr><th>${r === 25 ? "… 25" : r}</th>${C.map(x => `<td data-x="${x}" data-y="${r}" class="${typeof g[r - 1][x] === "number" ? "n" : ""}">${esc(g[r - 1][x] === null || g[r - 1][x] === undefined ? "" : nombre(g[r - 1][x]))}</td>`).join("")}<td class="rep n" data-r="${r}">${r === 1 ? "Résultat" : ""}</td></tr>`).join("")}</table>`;
      const F = c.querySelector(".barre-f span"), rep = r => c.querySelector(`[data-r="${r}"]`);
      return E.flatMap(e => battre(e.dit, async () => {
        c.querySelectorAll("[data-x]").forEach(t => t.style.removeProperty("--p")); if (!e.l.length) return;
        const formule = e.l[0].replace(/ ↓$/, ""), bas = / ↓$/.test(e.l[0]), P = [...new Set([...formule.replace(/"[^"]*"/g, "").matchAll(/\$?[A-L]\$?\d+(?::\$?[A-L]\$?\d+)?/g)].map(m => m[0]))];
        R.slice(1).forEach(r => { rep(r).textContent = ""; }); rep(2).classList.add("ici");
        P.forEach((p, i) => { const [a, b = a] = p.replace(/\$/g, "").split(":"), xa = col(a[0]), xb = col(b[0]), ya = +a.slice(1), yb = +b.slice(1); c.querySelectorAll("[data-x]").forEach(t => { if (+t.dataset.x >= xa && +t.dataset.x <= xb && +t.dataset.y >= ya && +t.dataset.y <= yb) t.style.setProperty("--p", TONS[i % 4]); }); });
        if (formule[0] !== "=") { F.textContent = ""; return; }
        const M = formule.split(/(\$?[A-L]\$?\d+(?::\$?[A-L]\$?\d+)?)/); F.innerHTML = "";
        for (const m of M) { if (!m) continue; const s = el("i", "", esc(m)), i = P.indexOf(m); if (i >= 0) s.style.color = TONS[i % 4]; F.append(s); await f.attendre(170); }
        await script("lib/hyperformula.full.min.js"); await script("lib/frFR.js"); if (!f.vivant()) return;
        const V = calculer(formule, bas), mettre = (r, v) => { rep(r).textContent = v?.err || nombre(v); rep(r).classList.toggle("ko", !!v?.err); };
        mettre(2, V[0]); if (bas) for (const r of R.slice(2)) { await f.attendre(190); mettre(r, V[r - 2]); }
        f.ajuster();
      }));
    }
  };
  const demonstration = txt => { const d = analyser(txt), s = scene("demonstration", (z, f) => GENRES[d.type](z, f, d)); s.type = d.type; s.etapes = d.E; return s; };

  // ---- Composer un film ----
  const MOTEUR = { sql: () => baseSQL().then(d => d.close()), xl: () => script("lib/hyperformula.full.min.js").then(() => script("lib/frFR.js")), py: () => verifierPython({}, "") };
  function lecon(l, m) {
    const n = m.lecons.findIndex(x => x.id === l.id) + 1, S = duCours(l.c), d = l.demo || DEMOS[l.id];
    const r = [titre(`${m.nom}, étape ${n}`, l.t, l.p, m), ...S.filter(x => x[0] === "cours").map(x => x[1])];
    if (d) try { const x = demonstration(d); r.push(x); r.prepare = MOTEUR[x.type]; } catch (e) { console.warn(l.id, e.message); }
    return Object.assign([...r, ...S.filter(x => x[0] === "cle").map(x => x[1]), fin()], { prepare: r.prepare });
  }
  const formation = m => [titre("Ta formation", m.nom, m.but + ".", m),
    texte(`Tu avances en ${m.lecons.length} étapes courtes, une par jour si tu veux.`, "Le chemin"),
    liste(m.lecons.slice(0, 12).map(l => l.t)),
    texte(`${m.fin.t}. ${m.fin.p}`, "La mission finale"), texte(m.preuve, "Ce que tu pourras montrer"),
    scene("fin", z => { z.innerHTML = "<h3>On commence ?</h3>"; return [{ dit: "On commence ? La première étape t'attend." }]; })];
  const duree = S => { let n = 0; for (const s of S) { const z = document.createElement("div"); try { for (const b of s.monter(z, { vite: true })) n += oral(b.dit).length; } catch {} } return Math.max(1, Math.round(n / 15 / 60)); };

  // ---- Le lecteur ----
  let courant = null, demos = null;
  // Les démonstrations se chargent au premier film. Sans elles, le film se joue quand même.
  const charger = () => demos ??= fetch("demos.txt").then(r => { if (!r.ok) throw new Error("demos " + r.status); return r.text(); }).then(t => {
    for (const b of t.split(/^@@ /m).slice(1)) { const [, id, reste] = b.match(/^(\S+) ([^]*)$/); DEMOS[id] = reste; }
  }).catch(e => { demos = null; console.warn(e.message); });
  function jouer(hote, scenes, { fini, auto = true } = {}) {
    courant?.arreter(); let s = 0, b = 0, jeton = 0, joue = false, monte = -1, beats = [], echelle = 100, termine = false;
    const V = Voix.choix; V.vitesse ??= 1;
    hote.innerHTML = `<div class="film" role="region" aria-label="Cours en vidéo"><div class="ecran">${rayons()}<div class="qui"></div><div class="plan"></div><div class="dit" data-nom="${esc(scenes[0].nom || "")}"><p aria-live="off"></p></div><button class="lancer" type="button" aria-label="Lancer la vidéo">${icone("aller", 44)}</button></div>
<div class="segs">${scenes.map((_, i) => `<button type="button" data-s="${i}" aria-label="Aller à la partie ${i + 1}"><i></i></button>`).join("")}</div>
<div class="cmd"><button type="button" data-a="moins" aria-label="Partie précédente">${icone("reculer")}</button><button type="button" data-a="play" class="pp"></button><button type="button" data-a="plus" aria-label="Partie suivante">${icone("avancer")}</button><span></span><button type="button" data-a="vite"></button><button type="button" data-a="son"></button><button type="button" data-a="voix">Présentation</button><button type="button" data-a="plein" aria-label="Plein écran">${icone("plein")}</button></div>
<div class="reglage" hidden><fieldset class="gens"><legend>Qui présente le cours</legend>${Object.entries(Presentateur.GENS).map(([k, g]) => `<button type="button" data-qui="${k}">${Presentateur.dessiner(k)}<span>${g.nom}</span></button>`).join("")}</fieldset><label for="fvoix">Voix française</label><select id="fvoix"></select><p class="aide"></p></div></div>`;
    const Q = q => hote.querySelector(q), film = Q(".film"), plan = Q(".plan"), dit = Q(".dit p");
    const f = {
      get vite() { return !!Film.vite; }, vivant: () => mien === jeton && joue,
      attendre: ms => Film.vite ? Promise.resolve() : new Promise(r => setTimeout(r, ms / V.vitesse)),
      ajuster() { // réduit l'image si elle déborde ; elle ne regrossit pas au milieu d'une scène
        const depasse = () => plan.scrollHeight > plan.clientHeight + 1 || plan.scrollWidth > plan.clientWidth + 1 || [...plan.querySelectorAll(".editeur,.sortie")].some(x => x.scrollWidth > x.clientWidth + 1) || [...plan.querySelectorAll("table")].some(x => x.offsetWidth > x.parentElement.clientWidth + 1);
        while (echelle > 60 && depasse()) { echelle -= 6; plan.style.fontSize = echelle + "%"; }
        plan.classList.toggle("defile", plan.scrollHeight > plan.clientHeight + 1); this.voir(plan.querySelector(".ici:not(.att)"));
      },
      voir(x) { // garde l'élément visible sans faire bouger la page
        if (!x || !plan.classList.contains("defile")) return; const a = x.getBoundingClientRect(), p = plan.getBoundingClientRect();
        if (a.bottom > p.bottom - 12) plan.scrollTop += a.bottom - p.bottom + 24; else if (a.top < p.top) plan.scrollTop -= p.top - a.top + 24;
      }
    };
    let mien = 0;
    const camper = () => { Q(".qui").innerHTML = Presentateur.dessiner(V.qui); hote.querySelectorAll("[data-qui]").forEach(x => x.setAttribute("aria-pressed", x.dataset.qui === (V.qui || "ines"))); };
    hote.querySelectorAll("[data-qui]").forEach(x => x.onclick = () => { V.qui = x.dataset.qui; Voix.garder(); camper(); dispatchEvent(new CustomEvent("atlas-prof", { detail: V.qui })); }); camper(); film.dataset.pose = "salue";
    const etat = () => {
      film.classList.toggle("joue", joue); film.classList.toggle("fini", termine); const p = Q("[data-a=play]"); p.innerHTML = icone(joue ? "pause" : termine ? "refaire" : "aller"); p.setAttribute("aria-label", joue ? "Pause" : termine ? "Revoir" : "Lecture");
      hote.querySelectorAll(".segs button").forEach((x, i) => { x.className = i < s || termine ? "f" : i === s ? "c" : ""; x.firstChild.style.width = i === s && !termine ? (b / Math.max(1, beats.length)) * 100 + "%" : ""; });
      Q("[data-a=vite]").textContent = String(V.vitesse).replace(".", ",") + "×"; Q("[data-a=vite]").setAttribute("aria-label", "Vitesse " + V.vitesse); const m = Q("[data-a=son]"); m.innerHTML = icone(V.muet ? "muet" : "son"); m.setAttribute("aria-label", V.muet ? "Remettre la voix" : "Couper la voix");
      Q(".lancer").hidden = joue || termine;
    };
    const monter = () => {
      if (monte === s) return; monte = s; echelle = 100; film.dataset.g = scenes[s].genre; plan.scrollTop = 0; plan.style.fontSize = ""; plan.className = "plan p-" + scenes[s].genre; plan.innerHTML = ""; const z = el("div", "zone"); plan.append(z);
      beats = scenes[s].monter(z, f); f.ajuster();
    };
    const afficher = t => { const T = oral(t); dit.innerHTML = fmt(t); return T; };
    async function lire_() {
      const j = ++jeton; mien = j; joue = true; termine = false; etat();
      const moi = { ...f, voir: x => f.voir(x), vivant: () => j === jeton, attendre: ms => j === jeton ? f.attendre(ms) : Promise.resolve(), get vite() { return !!Film.vite; } };
      while (s < scenes.length) {
        if (monte !== s) { monte = -1; monter(); beats = (plan.firstChild.innerHTML = "", scenes[s].monter(plan.firstChild, moi)); f.ajuster(); }
        while (b < beats.length) {
          if (!hote.isConnected) return arreter(); etat(); film.dataset.pose = Presentateur.pose(scenes[s].genre, b); const x = beats[b], t = afficher(x.dit);
          await Promise.all([Film.vite ? 0 : Voix.dire(t, V.vitesse), Promise.resolve(x.faire?.()).catch(e => console.warn("film", e))]);
          if (j !== jeton) return; f.ajuster(); b++; if (Film.vite) await Film.vite(s, b, beats.length, plan, t); else await f.attendre(220); if (j !== jeton) return;
        }
        s++; b = 0;
      }
      s = scenes.length - 1; joue = false; termine = true; etat(); fini?.();
    }
    const pause = () => { jeton++; joue = false; Voix.taire(); monte = -1; b = 0; etat(); }; // on reprend au début de la partie en cours
    const aller = (n, lire1 = joue) => { jeton++; Voix.taire(); s = Math.max(0, Math.min(scenes.length - 1, n)); b = 0; monte = -1; termine = false; joue = false; monter(); monte = -1; if (lire1) lire_(); else etat(); };
    const arreter = () => { jeton++; joue = false; Voix.taire(); document.removeEventListener("keydown", touches); if (courant === moi_) courant = null; };
    const basculer = () => joue ? pause() : termine ? aller(0, true) : lire_();
    const redire = () => { if (joue) { const k = s; pause(); s = k; lire_(); } else etat(); };
    const touches = e => { if (!hote.isConnected) return arreter(); if (/INPUT|TEXTAREA|SELECT|BUTTON|A/.test(document.activeElement?.tagName) && e.key === " " || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === " ") { e.preventDefault(); basculer(); } else if (e.key === "ArrowRight") aller(s + 1); else if (e.key === "ArrowLeft") aller(s - 1); };
    document.addEventListener("keydown", touches);
    Q(".lancer").onclick = basculer; Q("[data-a=play]").onclick = basculer; Q("[data-a=moins]").onclick = () => aller(s - 1); Q("[data-a=plus]").onclick = () => aller(s + 1); plan.onclick = basculer;
    hote.querySelectorAll("[data-s]").forEach(x => x.onclick = () => aller(+x.dataset.s, true));
    Q("[data-a=vite]").onclick = () => { const L = [.8, 1, 1.2, 1.5]; V.vitesse = L[(L.indexOf(V.vitesse) + 1) % 4]; Voix.garder(); redire(); };
    Q("[data-a=son]").onclick = () => { V.muet = !V.muet; Voix.garder(); redire(); };
    Q("[data-a=voix]").onclick = () => { const r = Q(".reglage"), L = Voix.liste(); r.hidden = !r.hidden; Q("#fvoix").innerHTML = (typeof Parole !== "undefined" ? `<option value="" ${Voix.naturelle() ? "selected" : ""}>Voix naturelle d'Atlas</option>` : "") + L.map(v => `<option value="${esc(v.name)}" ${!Voix.naturelle() && v === Voix.actuelle() ? "selected" : ""}>${esc(v.name)}</option>`).join(""); Q("#fvoix").hidden = !L.length && typeof Parole === "undefined"; Q(".reglage p").textContent = typeof Parole !== "undefined" ? "La voix naturelle arrive cours après cours. En attendant, la voix de ton appareil prend le relais." : L.length ? "La plus naturelle est choisie d'office. La voix vient de ton appareil, elle est gratuite." : "Ton navigateur n'a pas de voix française. La vidéo avance avec les sous-titres. Essaie avec Chrome ou Edge."; };
    Q("#fvoix").onchange = e => { V.appareil = e.target.value ? 1 : 0; if (e.target.value) V.nom = e.target.value; Voix.garder(); redire(); };
    Q("[data-a=plein]").onclick = () => document.fullscreenElement ? document.exitFullscreen() : film.requestFullscreen?.().catch(() => {});
    if (!film.requestFullscreen) Q("[data-a=plein]").hidden = true;
    const moi_ = { arreter, film: f, aller }; courant = moi_; scenes.prepare?.()?.catch?.(() => {}); monter(); monte = -1; etat(); dit.textContent = "Appuie pour lancer."; if (auto) lire_();
    return moi_;
  }
  // Pour le robot : joue une démonstration sans attendre et renvoie ce qui ne va pas, ou un texte vide.
  async function essayer(txt) {
    const h = document.body.appendChild(el("div")), avant = Film.vite; let pb = "", etapes = 0;
    try {
      const s = demonstration(txt); if (s.etapes.length < 2) return "Il faut au moins 2 étapes.";
      if (s.etapes.some(e => e.dit.length < 15 || e.dit.length > 320)) return "Chaque phrase dite fait entre 15 et 320 caractères.";
      if (["py", "js"].includes(s.type) && !s.etapes.some(e => e.l.includes("!"))) return "Aucune ligne « ! » : le code n'est jamais lancé.";
      Film.vite = async (_, __, ___, plan) => { etapes++; const r = plan.querySelector(".sortie.rate"), k = plan.querySelector(".xl .ko"); if (r) pb ||= "Le code échoue : " + r.textContent.slice(0, 200); if (k) pb ||= "La formule donne " + k.textContent; if (!plan.textContent.trim() && s.type !== "html") pb ||= "Une étape est vide."; };
      await new Promise((ok, ko) => { setTimeout(() => ko(new Error("La démonstration ne finit pas.")), 15000); jouer(h, [s], { fini: ok }); });
      return pb;
    } catch (e) { return e.message; } finally { Film.vite = avant; h.remove(); }
  }
  return { charger, essayer, lecon, formation, jouer, duree, analyser, demonstration, stop: () => courant?.arreter(), prof: k => { if (k && k !== Voix.choix.qui) { Voix.choix.qui = k; Voix.garder(); } return Voix.choix.qui; }, parler: t => { Voix.taire(); return Voix.dire(oral(t), 1); }, vite: null };
})();
