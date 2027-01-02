// Transforme une étape (dialogue, mots, règle, exercices) en leçons courtes : une liste d'activités posées une par une.
// dur : 0 = mots à assembler, 1 = mélange, 2 = tout écrire. Il monte quand on avance dans le parcours ou qu'on réussit bien.
const Fabrique = (() => {
  const melanger = t => t.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const mots = t => t.split(/\s+/), long = t => mots(t).length, nu = t => normal(t);
  const COURANTS = LANGUE.courants.split(" "), sansClavier = LANGUE.code === "ar"; // en arabe, on choisit et on assemble : pas besoin de clavier arabe
  // Quatre réponses au plus, toutes différentes.
  function choix(consigne, q, bonne, autres, plus = {}) {
    const vus = new Set([nu(bonne) || bonne]), faux = melanger(autres).filter(x => { const k = nu(x) || x; return !vus.has(k) && vus.add(k); }).slice(0, plus.nb || 3), c = melanger([bonne, ...faux]);
    return { type: "choix", consigne, q, choix: c, bon: c.indexOf(bonne), ...plus };
  }
  const sens = (m, V, ecoute) => choix(ecoute ? "Écoute et choisis le sens" : "Que veut dire ?", ecoute ? "" : m[0], m[1], V.map(x => x[1]), { dire: m[0], langue: LANGUE.code, en: m[0], fr: m[1] });
  const inverse = (m, V) => choix("Comment dit-on ?", m[1], m[0], V.map(x => x[0]), { reponse: LANGUE.code, en: m[0], fr: m[1] });
  function banque(consigne, fr, ok, plus = {}) {
    const but = ok[0], M = mots(but), deja = new Set(M.map(nu)), l = plus.leurres === 0 ? [] : melanger([...(plus.autour || []).flatMap(mots).map(x => x.replace(/[.,!?;:"¿¡؟،]/g, "")).filter(x => x && !/^[A-Z]/.test(x)), ...COURANTS]).filter(x => nu(x) && !deja.has(nu(x)) && deja.add(nu(x))).slice(0, 3);
    return { type: "banque", consigne, fr, ok, jetons: melanger([...M, ...l]), en: but, ...plus, autour: undefined };
  }
  const LETTRES = V => V.filter(x => x && x.length < 30);
  const ecrire = (fr, ok, plus) => sansClavier ? (long(ok[0]) > 1 ? banque(`Traduis en ${LANGUE.nom}`, fr, ok, plus) : choix("Comment dit-on ?", fr, ok[0], LETTRES(RUE.flatMap(a => a.etapes).flatMap(l => l.mots || []).map(m => m[0])), { reponse: LANGUE.code, en: ok[0], fr })) : ({ type: "ecrire", consigne: `Traduis en ${LANGUE.nom}`, fr, ok, en: ok[0], ...plus });
  const ecoute = (en, fr, dur, autour) => (sansClavier || dur < 1 && long(en) < 13) ? banque("Écoute et reconstruis la phrase", "", [en], { dire: en, sens: fr, autour }) : { type: "dictee", consigne: "Écoute et écris", dire: en, en, sens: fr, ok: [en] };
  const dire = (en, fr, avant) => ({ type: "dire", consigne: avant ? "Réponds à voix haute" : "Dis cette phrase", en, fr, avant });
  const ex = (e, dur, autour) => e.g && sansClavier ? choix(e.h ? `Complète : ${e.h}` : "Complète", e.g, e.ok[0], e.c || RUE.flatMap(a => a.etapes).flatMap(l => l.ex || []).filter(x => x.g).map(x => x.ok[0]), { langue: LANGUE.code, reponse: LANGUE.code, nb: 2, en: remplir(e.g, e.ok[0]), fr: e.f || "" })
    : e.g ? { type: "trou", consigne: e.h ? `Complète avec : ${e.h}` : "Complète", g: e.g, ok: e.ok }
    : e.o ? banque("Remets dans l'ordre", e.f, [e.o], { leurres: 0 }) : e.t ? (dur < 1 && long(e.ok[0]) < 13 ? banque(`Traduis en ${LANGUE.nom}`, e.t, e.ok, { autour }) : ecrire(e.t, e.ok))
    : e.d ? ecoute(e.d, "", dur, autour) : e.p ? dire(e.p) : { type: "redac", consigne: "Écris librement", ...e };
  const question = q => ({ type: "choix", consigne: "Tu as compris ?", q: q[0], choix: q[1], bon: q[2], expl: q[3], revoir: 1 });
  // Alterner sans mettre deux fois la même chose à la suite.
  const tresser = (...L) => { const r = []; for (let i = 0; L.some(l => i < l.length); i++) for (const l of L) if (l[i]) r.push(l[i]); return r; };
  const phrases = l => (l.dia || []).map((d, i) => ({ q: d[0], en: d[1], fr: d[2], avant: i ? l.dia[i - 1] : null }));

  function lecon(n, { dur = 0, V = [], rappels = [] } = {}) {
    const l = n.l, P = l && phrases(l), autour = P?.map(x => x.en) || [], courtes = melanger((P || []).filter(x => long(x.en) > 2 && long(x.en) < 13)); let I;
    if (n.genre === "a") {
      const M = melanger(l.mots), W = [...l.mots, ...V], c = courtes;
      I = [...tresser(M.map((m, i) => sens(m, W, i > 2)), melanger(M).map(m => dur > 1 ? ecrire(m[1], [m[0]], { mot: 1 }) : inverse(m, W)).slice(0, 4), c.slice(0, 3).map((x, i) => i === 1 ? ecoute(x.en, x.fr, dur, autour) : banque(`Traduis en ${LANGUE.nom}`, x.fr, [x.en], { autour }))), { type: "paires", consigne: "Relie les paires", p: melanger(l.mots).slice(0, 5) }];
    } else if (n.genre === "b") {
      const E = l.ex.filter(e => !e.p && !e.e), c = courtes.filter(x => x.q === "T").slice(0, 2);
      I = [{ type: "regle", consigne: "La règle utile", html: l.g }, ...tresser(E.filter(e => e.g).map(e => ex(e, dur)), E.filter(e => !e.g).map(e => ex(e, dur, autour)), [...c.map(x => banque(`Traduis en ${LANGUE.nom}`, x.fr, [x.en], { autour })), ...melanger(l.mots).slice(0, 2).map(m => ecrire(m[1], [m[0]], { mot: 1 }))])];
    } else if (n.genre === "c") {
      const moi = P.filter(x => x.q === "T"), R = melanger(moi.filter(x => x.avant && x.avant[0] !== "T")).slice(0, 2).map(x => choix("Que réponds-tu ?", x.avant[1], x.en, moi.map(y => y.en), { nb: 2, dire: x.avant[1], langue: LANGUE.code, reponse: LANGUE.code, en: x.en, fr: x.fr }));
      I = [...(l.dia ? [{ type: "dialogue", consigne: "Écoute la conversation", dia: l.dia }] : []), ...(l.txt ? [{ type: "lire", consigne: "Lis le texte", t: "", s: l.txt.map(x => [x]), source: l.source }] : []), ...(l.q || []).map(question),
        ...(l.lire ? [{ type: "lire", consigne: "Lis le texte", ...l.lire }, ...l.lire.q.map(question)] : []), ...tresser(moi.slice(0, 4).map(x => dire(x.en, x.fr, x.avant)), R), ...l.ex.filter(e => e.p || e.e).map(e => ex(e, dur))];
    } else if (n.genre === "lire") {
      const S = n.txt.s.map(([en, fr]) => ({ en, fr })), c = melanger(S.filter(x => long(x.en) < 13)), au = S.map(x => x.en);
      I = [{ type: "lire", consigne: "Lis le texte", t: n.txt.t, s: n.txt.s }, ...n.txt.q.map(question), ...c.slice(0, 1).map(x => banque(`Traduis en ${LANGUE.nom}`, x.fr, [x.en], { autour: au })), ...c.slice(1, 2).map(x => ecoute(x.en, x.fr, dur, au)), ...S.slice(0, 2).map(x => dire(x.en, x.fr)), { type: "dire", consigne: "Lis tout le texte à voix haute", en: au.join(" "), long: 1 }];
    } else if (n.genre === "fin") {
      const v = melanger(n.a.etapes.filter(e => e.dia).flatMap(e => phrases(e).filter(x => x.q === "T"))).slice(0, 3);
      I = [...tresser(l.ex.filter(e => !e.e).map(e => ex(e, 2)), v.map(x => dire(x.en, x.fr, x.avant))), ...l.ex.filter(e => e.e).map(e => ex(e, 2))];
    }
    rappels.forEach((c, i) => I.splice(Math.min(I.length, 4 + i * 3), 0, rappel(c, dur, V)));
    return I;
  }
  // Une carte de mémoire : reconnaître d'abord, puis retrouver, puis dire.
  const rappel = (c, dur, V) => ({ ...(long(c.en) > 5 ? banque(`Traduis en ${LANGUE.nom}`, c.fr, [c.en]) : (c.boite || 0) < 1 && V.length > 3 ? inverse([c.en, c.fr], V) : ecrire(c.fr, [c.en], { mot: 1 })), carte: c.id, rappel: 1 });
  return { melanger, lecon, rappel, choix, sens, inverse, banque, ecrire, ecoute, dire, ex, long };
})();
if (typeof module !== "undefined") module.exports = Fabrique;
