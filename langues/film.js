// Les films : une scène jouée par des personnages, puis la règle expliquée au tableau, avec la voix de l'appareil.
// Un film est une liste de plans : { decor, detail, gens, qui, en, fr, voix: [{ t, l, qui }], carte, tableau, titre, role }.
const Film = (() => {
  const Z = document.createElement("div"); Z.id = "film"; Z.hidden = true; Z.setAttribute("role", "dialog"); Z.setAttribute("aria-modal", "true"); Z.setAttribute("aria-label", "Film"); document.body.append(Z);
  const I = Dessin.icones, ic = (d, plein) => `<svg viewBox="0 0 24 24" aria-hidden="true" ${plein ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"'}>${d}</svg>`;
  const IC = { jouer: ic(`<path d="M7 4v16l13-8Z"/>`, 1), pause: ic(`<path d="M6 4h4.500v16H6zM13.500 4H18v16h-4.500z"/>`, 1), avant: ic(`<path d="M18 5v14L8 12ZM5 5v14"/>`), apres: ic(`<path d="M6 5v14l10-7ZM19 5v14"/>`) };
  let F = null;

  // ---- Reconnaître la langue d'un bout de phrase : les règles mélangent français et exemples anglais ----
  const EN = /^(the|a|an|i|i'm|i've|i'd|i'll|you|he|she|it|we|they|is|are|was|were|do|does|did|don't|doesn't|didn't|have|has|had|will|would|can|could|should|must|to|of|in|at|for|and|but|not|this|that|my|your|his|her|our|their|with|from|there|it's|he's|she's|what|who|when|where|how|why|if|never|always|sometimes|please|let's|been|working|work|works|although|despite|however|whereas)$/i;
  const FR = /^(le|la|les|un|une|des|du|de|et|est|sont|on|pour|avec|dans|sur|pas|ne|que|qui|ce|cette|se|au|aux|en|ou|mais|plus|quand|après|avant|toujours|jamais|sans|verbe|mot|mots|phrase|dit|prend|il|elle|tu|ton|ta|tes|deux)$/i;
  const ETR = { en: EN, es: /^(el|la|los|las|un|una|de|del|en|con|por|para|no|muy|es|soy|eres|está|estoy|son|tengo|tienes|tiene|que|qué|y|mi|tu|su|me|te|se|yo|tú|él|ella|hay|hola|cómo|dónde|cuánto|buenos|buenas|días|gracias|a)$/i, ar: /^$/ }[LANGUE.code];
  // lex : les mots de la leçon, pour reconnaître « nice » ou « casa » au milieu d'une explication.
  const langue = (t, lex) => { const C = LANGUE.code; if (/[\u0600-\u06ff]/.test(t)) return "ar"; if (C === "ar") return "fr"; if (C === "es" ? /[¿¡]\p{L}|ñ/iu.test(t) : false) return "es"; if (C === "en" ? /[éèêàâùûîïôçœ«»]/i.test(t) : /[èêàâùûîïôçœ«»]/i.test(t)) return "fr"; let e = 0, f = 0; for (const m of t.toLowerCase().replace(/[’]/g, "'").split(/[^a-zá-úñü']+/)) { if (ETR.test(m) || lex?.has(m)) e++; if (FR.test(m)) f++; if (/^[ldjnscm]'[a-z]/.test(m) && !EN.test(m)) f++; } return e > f ? C : "fr"; };
  // Rend des bouts { t, l, qui }, chacun dans une seule langue, pour que chaque mot soit dit avec le bon accent.
  function couper(t, lex) { t = lettre(t);
    const r = [], poser = (x, l) => { x = x.trim(); const d = r.at(-1); if (!/\p{L}/u.test(x)) { if (d && /^[.,:;!?]/.test(x)) d.t += x[0]; return; } if (l === "fr") x = x.replace(/[¿¡]/g, ""); if (!/\p{L}{2}|^\p{L}$|[ay]/u.test(x)) return; d && d.l === l && d.t.length < 160 ? d.t += (/^[,.]/.test(x) ? "" : " ") + x : r.push({ t: x, l, qui: l === "fr" ? "Guide" : "T" }); };
    const etr = x => langue(x, lex) !== "fr";
    for (const p of t.replace(/\s+/g, " ").replace(/…/g, " ").trim().split(/(?<=[.:;!?؟])\s+|( = [^.,;:!?\u0001]+)|(«[^»]+»|\u0001[^\u0002]+\u0002|[\u0600-\u06ff][\u0600-\u06ff\s،؟]*)/)) { if (!p) continue; if (/^ = /.test(p)) { const d = r.at(-1), x = p.slice(3); if (d && !/[.!?]$/.test(d.t)) d.t += "."; poser(x, d && d.l !== "fr" ? "fr" : langue(x, lex)); continue; } const x = p.replace(/[«»\u0001\u0002]/g, " "); /^[«\u0001]/.test(p) ? poser(x, etr(x) ? LANGUE.code : "fr") : poser(x, langue(x, lex)); }
    return r;
  }

  // ---- Fabriquer le film d'une étape ----
  const autre = l => l.dia.find(d => d[0] !== "T")?.[0] || "Emma";
  function mot(l, en) { const n = en.toLowerCase(); return (l.mots || []).find(m => { const k = m[0].toLowerCase().replace(/^(an?|the|to) /, "").replace(/ (something|someone)$/, ""); return k.length > 2 && n.includes(k); }); }
  // Le gras montre presque toujours un mot de la langue apprise : on le marque pour couper().
  // Une lettre arabe seule se dit avec un a, pour qu'on entende son son.
  const LETTRE = { ا: "آ", ع: "عَيْن", غ: "غَيْن", ة: "تَاء مَرْبُوطَة", ء: "هَمْزَة" }, lettre = t => t.replace(/(?<![\u0600-\u06ff])[\u0621-\u064a](?![\u0600-\u06ff])/g, l => LETTRE[l] || l + "\u064eا");
  const parle_ = e => { const c = e.cloneNode(true); $$("span.ltr", c).forEach(x => x.remove()); $$("b", c).forEach(b => b.textContent = `\u0001${b.textContent}\u0002`); return c.textContent.replace(/(?<=[\s(])['‘]([^'’‘]{2,40})['’](?=[\s,.;)])/g, "\u0001$1\u0002"); };
  const lexique = l => new Set([...(l.dia || []).map(d => d[1]), ...(l.mots || []).map(m => m[0]), ...(l.ex || []).flatMap(e => [e.o, e.d, e.p, e.g, ...(e.ok || [])])].filter(Boolean).join(" ").toLowerCase().replace(/[’]/g, "'").split(/[^\p{L}']+/u).filter(m => m.length > 1 && !FR.test(m)));
  function regle(html, l) {
    const lex = lexique(l), d = document.createElement("div"); d.innerHTML = html || ""; const B = [];
    const cellule = c => { if ($("span.ltr", c)) return []; const t = c.textContent.replace(/ \/ /g, ". "); return langue(t, lex) === "fr" ? couper(parle_(c).replace(/ \/ /g, ". "), lex) : couper(t, lex); };
    for (const e of [...d.children]) { const T = $("table", e); if (T) { const tete = $$("th", T).map(x => x.innerHTML); $$("tbody tr", T).forEach(tr => B.push({ html: `<div class="rang">${[...tr.children].map((c, k) => `<div>${tete[k] ? `<small>${tete[k]}</small>` : ""}${c.innerHTML}</div>`).join("")}</div>`, voix: [...tr.children].flatMap(cellule) })); } else if (e.matches("ul")) $$("li", e).forEach(li => B.push({ html: `<p>${li.innerHTML}</p>`, voix: couper(parle_(li), lex) })); else B.push({ html: `<p>${e.innerHTML}</p>`, voix: couper(parle_(e), lex) }); }
    return B.filter(b => b.voix.length);
  }
  function plansDe(l, a) {
    const decor = Scenes.lieu(a), detail = `${a.id} ${a.nom} ${a.enseigne || ""}`.toLowerCase(), P = [];
    if (l.dia?.some(d => d[0] === "T") && l.dia.some(d => d[0] !== "T")) {
      const o = autre(l), gens = [{ nom: o, x: 370, sens: 1 }, { nom: "T", x: 910, sens: -1 }], vus = new Set();
      P.push({ decor, detail, gens, titre: l.t, sous: `${/^(Agent|Jury|Prof|Vendeur|Serveur|Passant|Accueil|Conseiller|PO|Client|Manager|Seller|Waiter|Man|Clerk)$/.test(o) ? "Toi et une autre personne" : `${o} et toi`}, ${a.nom.toLowerCase()}`, voix: [{ t: `${l.t.replace(/…/g, "")}. Regarde la scène.`, l: langue(l.t), qui: "Guide" }] });
      if (langue(l.t) !== "fr") P[0].voix = [{ t: l.t.replace(/…/g, ""), l: LANGUE.code, qui: "Guide" }, { t: "Regarde la scène.", l: "fr", qui: "Guide" }];
      for (const [q, en, fr] of l.dia) { const m = mot(l, en), carte = m && !vus.has(m[0]) && (vus.add(m[0]), m); P.push({ decor, detail, gens, qui: q === "T" ? "T" : o, en, fr, carte, voix: [{ t: en, l: LANGUE.code, qui: q === "T" ? "T" : o }], role: q === "T" }); }
    }
    const B = regle(l.g, l); if (B.length) { P.push({ decor: "tableau", gens: [{ nom: "Guide", x: 250, sens: 1 }], tableau: B, rang: -1, qui: "Guide", titreT: "Comment ça marche ?", voix: [{ t: "Maintenant, on t'explique comment ça marche.", l: "fr", qui: "Guide" }] }); B.forEach((b, i) => P.push({ decor: "tableau", gens: [{ nom: "Guide", x: 250, sens: 1 }], tableau: B, rang: i, qui: "Guide", titreT: "Comment ça marche ?", voix: b.voix })); }
    const W = (l.mots || []).slice(0, 6).map(m => ({ html: `<p class="motf"><b ${LA}>${esc(m[0])}</b>${tl(m[0])}<span>${esc(m[1])}</span></p>`, voix: [{ t: m[0], l: LANGUE.code, qui: "T" }, { t: m[1], l: "fr", qui: "Guide" }] }));
    W.forEach((b, i) => P.push({ decor: "tableau", gens: [{ nom: "Guide", x: 250, sens: 1 }], tableau: W, rang: i, qui: "Guide", titreT: "Les mots à garder", voix: b.voix }));
    return P;
  }
  // Un épisode de l'histoire : la voix raconte, les personnages disent ce qui est entre guillemets.
  function plansHistoire(t) {
    const P = [{ decor: "nuit", detail: "", titre: t.t, sous: "The Night Bus", voix: [{ t: `The Night Bus. ${t.t}.`, l: LANGUE.code, qui: "Guide" }] }]; let lieu = "nuit", detail = "", dernier = "Homme";
    for (const [en, fr] of t.s) {
      if (/kitchen|breakfast|\bhome\b|mother|\bmum\b/i.test(en)) lieu = "maison"; else if (/bridge|river/i.test(en)) { lieu = "nuit"; detail = "pont"; } else if (/suitcase|seat|inside|wheel|mirror|got on|stood up|stands up|passenger|the man|said|asked|says|asks/i.test(en)) lieu = lieu === "maison" && !/\bbus\b/i.test(en) ? "maison" : "dansbus"; else if (/street|road|midnight|drove|driving/i.test(en)) { lieu = "nuit"; detail = ""; }
      const cite = en.match(/["“]([^"”]+)["”]/g), hors = en.replace(/["“][^"”]+["”]/g, " "); let parle = null;
      if (cite) parle = /\bnora\b|\bshe\b/i.test(hors) && !/\bher (mother|mum)\b|mother (said|says|asked|answered)/i.test(hors) ? "Nora" : /mother|mum/i.test(hors) ? "Mère" : /\bhe\b|man|passenger/i.test(hors) ? "Homme" : dernier; if (parle) dernier = parle;
      const deux = lieu === "maison" ? "Mère" : "Homme", gens = lieu === "nuit" ? [] : cite || /\b(man|he|his|passenger|mother|mum)\b/i.test(en) ? [{ nom: "Nora", x: 370, sens: 1 }, { nom: parle && parle !== "Nora" ? parle : deux, x: 910, sens: -1 }] : [{ nom: "Nora", x: 370, sens: 1 }];
      P.push({ decor: lieu, detail: detail + (/suitcase/i.test(en) ? " valise" : ""), gens, qui: parle, en, fr, voix: (en.match(/["“][^"”]+["”]|[^"“”]+/g) || [en]).filter(x => /[a-z]/i.test(x)).map(x => ({ t: x.replace(/["“”]/g, "").trim(), l: LANGUE.code, qui: /["“]/.test(x) ? parle : "Guide", conte: !/["“]/.test(x) })) });
    }
    return P;
  }

  // ---- Jouer ----
  const portrait = () => { const s = $("#fscene"); return s.clientWidth / s.clientHeight < 1.3; };
  function lancer({ plans, ferme, fin, suite = "Continuer" }) {
    F = { plans, ferme, fin, suite, k: 0, joue: true, tour: 0, retour: document.activeElement, fr: true, vite: 1, role: false };
    Z.innerHTML = `<div id="fscene"></div><div id="ftexte"></div><div class="fbas"><div class="fpos" role="group" aria-label="Passages">${plans.map((_, i) => `<button type="button" data-k="${i}" aria-label="Passage ${i + 1}" tabindex="-1"></button>`).join("")}</div><div class="fbout"><button type="button" id="ffr" aria-pressed="true">Français</button><button type="button" id="fav" aria-label="Passage précédent">${IC.avant}</button><button type="button" id="fjo" aria-label="Pause">${IC.pause}</button><button type="button" id="fap" aria-label="Passage suivant">${IC.apres}</button><button type="button" id="fvi" aria-pressed="false">Lent</button></div></div><button type="button" id="fx" aria-label="Fermer le film">${I.croix}</button>`;
    Z.hidden = false; document.body.classList.add("enjeu");
    $("#fx").onclick = fermer; $("#fav").onclick = () => aller(F.k - 1); $("#fap").onclick = () => aller(F.k + 1); $("#fjo").onclick = () => F.joue ? pause() : reprendre(); $("#fscene").onclick = e => !e.target.closest("button") && F && F.k < F.plans.length && (F.joue ? pause() : reprendre());
    $("#ffr").onclick = e => { F.fr = !F.fr; e.currentTarget.setAttribute("aria-pressed", F.fr); Z.classList.toggle("sansfr", !F.fr); }; $("#fvi").onclick = e => { F.vite = F.vite === 1 ? .75 : 1; e.currentTarget.setAttribute("aria-pressed", F.vite !== 1); if (F.joue) aller(F.k); };
    $$("[data-k]", Z).forEach(b => b.onclick = () => aller(+b.dataset.k)); Z.classList.remove("sansfr"); $("#fjo").focus({ preventScroll: true }); aller(0);
  }
  function fermer() { if (!F) return; const f = F; F = null; Voix.stop(); clearInterval(levres); Z.hidden = true; Z.innerHTML = ""; document.body.classList.remove("enjeu"); f.ferme?.(); f.retour?.isConnected && f.retour.focus({ preventScroll: true }); }
  const bouton = () => { const b = $("#fjo"); if (b) { b.innerHTML = F.joue ? IC.pause : IC.jouer; b.setAttribute("aria-label", F.joue ? "Pause" : "Lire"); } Z.classList.toggle("fige", !F.joue); };
  function pause() { F.joue = false; F.tour++; Voix.stop(); parle(null); bouton(); }
  function reprendre() { F.joue = true; bouton(); aller(F.k < F.plans.length ? F.k : F.role ? 1 : 0); }
  let levres; function parle(nom) { clearInterval(levres); $$(".perso", Z).forEach(p => { p.dataset.b = 0; p.classList.toggle("parle", p.dataset.nom === nom); }); const p = nom && $(`.perso[data-nom="${CSS.escape(nom)}"]`, Z); if (!p) return; let d = 0; const change = () => { let b; do b = [1, 2, 3, 1, 2, 0][Math.random() * 6 | 0]; while (b === d); p.dataset.b = d = b; }; change(); levres = setInterval(change, 115); }

  function cadrer(P) {
    const c = $(".camera", Z), s = $("#fscene"); if (!c) return; const vu = 720 * s.clientWidth / s.clientHeight, g = P.gens?.find(x => x.nom === P.qui); let x = 640, z = 1;
    if (P.decor === "tableau" && vu < 900) return void (c.style.transform = `translate(640px,${vu < 560 ? 600 : 560}px) scale(.62) translate(-250px,-400px)`); // téléphone : le tableau en haut, la guide en dessous
    if (P.decor === "tableau" || !P.gens?.length) z = 1; else if (vu < 1100) { x = g ? g.x : P.gens.length > 1 ? 640 : P.gens[0].x; z = vu < 700 && !g && P.gens.length > 1 ? .82 : 1; } else if (g) { x = 640 + (g.x - 640) * .22; z = 1.1; }
    c.style.transform = `translate(640px,360px) scale(${z}) translate(${-x}px,${-(z < 1 ? 400 : z > 1 ? 340 : 360)}px)`;
  }
  function decor(P) {
    const cle = [P.decor, P.detail, ...(P.gens || []).map(g => g.nom)].join("|"), S = $("#fscene"); if (F.cle !== cle) { F.cle = cle; S.innerHTML = Scenes.dessiner(P.decor, P.detail, P.gens || []) + `<div class="fdessus"></div>`; $(".camera", S).style.transition = "none"; cadrer(P); S.offsetWidth; $(".camera", S).style.transition = ""; } else cadrer(P);
  }
  const mots = t => { let p = 0; return t.split(/(\s+)/).map(m => { const h = /\S/.test(m) ? `<span data-p="${p}">${esc(m)}</span>` : m; p += m.length; return h; }).join(""); };
  function montrer(P) {
    decor(P); const D = $(".fdessus", Z), T = $("#ftexte"); Z.classList.toggle("autableau", !!P.tableau);
    if (P.titre) { D.innerHTML = `<div class="ftitre"><p>${esc(P.sous || "")}</p><h1 ${langue(P.titre) !== "fr" ? LA : ""}>${esc(P.titre)}</h1></div>`; T.innerHTML = ""; }
    else if (P.tableau) { D.innerHTML = `<div class="ftableau"><h2>${P.titreT}</h2>${P.tableau.map((b, i) => `<div class="fl ${i < P.rang ? "vu" : i === P.rang ? "la" : "loin"}">${b.html}</div>`).join("")}</div>`; $(".fl.la", D)?.scrollIntoView({ block: "center" }); T.innerHTML = ""; }
    else { D.innerHTML = P.carte ? `<div class="fcarte ${P.gens.findIndex(g => g.nom === P.qui) ? "g" : "d"}"><b ${LA}>${esc(P.carte[0])}</b>${tl(P.carte[0])}<span>${esc(P.carte[1])}</span></div>` : ""; T.innerHTML = `${P.qui && !P.voix.some(v => v.conte) ? `<b class="fqui">${P.qui === "T" ? "Toi" : esc(P.qui)}</b>` : ""}<p class="fen" ${LA}>${mots(P.en)}</p>${tl(P.en)}<p class="ffr">${esc(P.fr)}</p>`; }
    $$("[data-k]", Z).forEach((b, i) => { b.className = i < F.k ? "vu" : i === F.k ? "la" : ""; }); $("#fav").disabled = !F.k;
  }
  const surligner = p => { const S = $$("#ftexte [data-p]"); let d = null; for (const s of S) if (+s.dataset.p <= p) d = s; S.forEach(s => s.classList.toggle("dit", s === d)); };
  const attendre = ms => new Promise(ok => setTimeout(ok, ms)); // la voix manque : on laisse le temps de lire
  async function aller(k) {
    if (!F) return; const f = F, n = ++F.tour, vif = () => F === f && F.tour === n; Voix.stop(); parle(null); if (k >= F.plans.length) return terminer(); F.k = k = Math.max(0, k); const P = F.plans[k]; montrer(P); if (!F.joue) return; bouton();
    await attendre(k ? 260 : 500); if (!vif()) return;
    if (F.role && P.role) return tour(P, vif);
    let base = 0;
    for (const v of P.voix) {
      const pos = P.en ? P.en.indexOf(v.t.slice(0, 12), base) : 0; if (pos > 0) base = pos; const bouge = P.gens?.some(g => g.nom === v.qui) ? v.qui : P.tableau ? "Guide" : null; parle(bouge);
      let vu = false; const duree = v.t.split(" ").length * 370 / F.vite, est = P.en && setTimeout(function pas(i = 0) { if (!vif() || vu) return; const M = $$("#ftexte [data-p]").filter(s => +s.dataset.p >= base && +s.dataset.p < base + v.t.length + 1); if (M[i]) { surligner(+M[i].dataset.p); setTimeout(pas, duree / M.length, i + 1); } }, 250);
      const r = await Voix.dire(v.t, { langue: v.l, qui: v.qui, vitesse: F.vite, suivre: c => { vu = true; if (P.en && vif()) surligner(base + c); } });
      if (!vif()) return; if (r === "muet") { if (!F.muet) { F.muet = 1; toast("Ton appareil n'a pas de voix pour lire : le film continue avec le texte."); } vu = false; await attendre(duree + 500); if (!vif()) return; } clearTimeout(est); vu = true; parle(null); base += v.t.length;
    }
    await attendre(P.titre ? 300 : P.tableau ? 450 : 550); if (vif()) aller(k + 1);
  }
  // « Joue ton rôle » : l'autre personnage parle avec sa voix, puis la place est laissée à l'élève.
  async function tour(P, vif) {
    const ms = 2200 + P.en.split(" ").length * 520 / F.vite; $("#ftexte").insertAdjacentHTML("beforeend", `<div class="fatoi"><span class="fmic">${I.parler}</span><b>À toi, dis ta réplique</b><i style="animation-duration:${ms}ms"></i></div>`);
    await attendre(ms); if (vif()) aller(F.k + 1);
  }
  function terminer() {
    parle(null); F.k = F.plans.length; F.joue = false; bouton(); $$("[data-k]", Z).forEach(b => b.className = "vu"); const role = F.plans.some(p => p.role); F.fini?.();
    if (!F.compte) { F.compte = 1; F.fin?.(); }
    $("#ftexte").innerHTML = ""; $(".fdessus", Z).innerHTML = `<div class="ffin"><h1>${F.role ? "Bien joué !" : "À toi maintenant"}</h1><div class="act"><button type="button" class="b" id="fsu">${esc(F.suite)}</button>${role ? `<button type="button" class="b c" id="fro">${F.role ? "Rejouer mon rôle" : "Jouer mon rôle"}</button>` : ""}<button type="button" class="b c" id="fre">Revoir le film</button></div></div>`;
    $("#fsu").onclick = () => { const s = F.apres; fermer(); s?.(); }; $("#fre").onclick = () => { F.role = false; F.joue = true; aller(0); }; if (role) $("#fro").onclick = () => { F.role = true; F.joue = true; aller(1); }; $("#fsu").focus({ preventScroll: true });
  }
  addEventListener("keydown", e => { if (!F) return; if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); fermer(); } else if (e.key === "ArrowRight") aller(Math.min(F.k + 1, F.plans.length)); else if (e.key === "ArrowLeft") aller(F.k - 1); else if (e.key === "Tab") { const B = $$("button:not(:disabled):not([tabindex='-1'])", Z), i = B.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === B.length - 1) { e.preventDefault(); B.at(e.shiftKey ? -1 : 0).focus(); } } }, true);
  addEventListener("resize", () => F && F.plans[F.k] && cadrer(F.plans[F.k])); document.addEventListener("visibilitychange", () => document.hidden && F?.joue && pause());
  return { lancer: o => { lancer(o); F.apres = o.apres; }, fermer, plansDe, plansHistoire, couper, langue, get ouvert() { return !!F; }, get etat() { return F && { k: F.k, n: F.plans.length, joue: F.joue, role: F.role }; } };
})();
