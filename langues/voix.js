// Écouter, parler, demander à une IA. Chaque fonction prend ce que l'endroit offre : navigateur (GitHub) ou claude.ai.
const Voix = (() => {
  let tts = null, dictee = null, sample = null, refus = false, tour = 0;
  const syn = window.speechSynthesis, Reco = window.SpeechRecognition || window.webkitSpeechRecognition;
  const naturelle = typeof Parole === "undefined" ? null : Parole, sexe = q => !q || q === "T" || q === "Guide" ? "f" : Scenes.qui(q).f ? "g" : "m";
  syn?.getVoices();
  const pret = Promise.all(["tts", "dictation", "sample"].map(n => window.claude?.use?.(n).catch(() => null))).then(r => { [tts, dictee, sample] = r; });
  // lignes : [{ text, moi }] ; suivre(i) est appelé au début de chaque ligne.
  async function lire(lignes, { lent, suivre } = {}) {
    const n = ++tour, L = lignes.map(l => typeof l === "string" ? { text: l } : l), rate = lent ? .75 : 1; syn?.cancel();
    if (tts && !naturelle) try {
      const off = tts.onLine?.(({ id, line }) => n === tour && suivre?.(+(id ?? line)));
      try { await tts.speak(L.map((l, i) => ({ text: l.text, id: String(i), voice: sexe(l.qui) === "m" ? "rounded" : "airy", language: LANGUE.code, rate }))); } finally { typeof off === "function" && off(); }
      return true;
    } catch (e) { if (n !== tour || /stop|replaced|cancel/.test(e?.code || "")) return false; }
    for (const [i, l] of L.entries()) {
      if (n !== tour) return false;
      suivre?.(i); const r = await dire(l.text, { qui: l.qui, vitesse: rate, suite: n }); if (n !== tour) return false;
      if (r === "muet") throw Error("Ton appareil n'a pas de voix pour lire cette phrase. Essaie Chrome ou Edge.");
    }
    return n === tour;
  }
  // Une réplique de film : dans la bonne langue, avec une voix par personnage. suivre(position) est appelé à chaque mot.
  // Rend false si on a coupé, "muet" si l'appareil n'a pas de voix.
  const FEMME = /female|woman|susan|hazel|libby|sonia|maisie|zira|jenny|aria|samantha|kate|serena|karen|moira|tessa|fiona|martha|stephanie|catherine|amelie|audrey|julie|hortense|denise|eloise|vivienne|marie/i, HOMME = /\bmale|\bman\b|george|ryan|thomas|daniel|david|mark|guy|arthur|oliver|james|alfie|henri|paul|claude|remy|nicolas/i;
  function choisir(langue, femme) {
    const V = (syn?.getVoices() || []).filter(v => v.lang.slice(0, 2).toLowerCase() === langue), note = v => (/natural|neural|premium|enhanced|google/i.test(v.name) ? 6 : 0) + (v.lang.slice(3, 5).toUpperCase() === (langue === "fr" ? "FR" : LANGUE.voix) ? 2 : 0) + ((femme ? FEMME : HOMME).test(v.name) ? 5 : (femme ? HOMME : FEMME).test(v.name) ? -3 : 0);
    const v = V.sort((a, b) => note(b) - note(a))[0]; return { v, sur: v && (femme ? FEMME : HOMME).test(v.name) };
  }
  // D'abord la voix naturelle fabriquée à l'avance, sinon celle de l'appareil (textes écrits à l'instant par l'IA).
  async function dire(texte, { langue = LANGUE.code, qui, vitesse = 1, suivre, suite } = {}) {
    const n = suite || ++tour, femme = sexe(qui) !== "m"; syn?.cancel();
    if (naturelle) { const r = await naturelle.dire(texte, { langue, voix: sexe(qui), vitesse, suivre }); if (n !== tour) return false; if (r !== null) return r; }
    if (tts) try { await tts.speak([{ text: texte, id: "0", voice: femme ? "airy" : "rounded", language: langue, rate: vitesse }]); return n === tour; } catch (e) { if (n !== tour || /stop|replaced|cancel/.test(e?.code || "")) return false; }
    if (!syn) return "muet";
    const { v, sur } = choisir(langue, femme);
    return new Promise(ok => {
      const u = new SpeechSynthesisUtterance(texte); if (v) u.voice = v; u.lang = v?.lang || (langue === "fr" ? "fr-FR" : LANGUE.region); u.rate = .95 * vitesse; if (!sur) u.pitch = femme ? 1.15 : .8;
      let lancee = false; const fini = x => { clearTimeout(garde); clearTimeout(absente); ok(n === tour ? x : false); }, garde = setTimeout(() => { syn.cancel(); fini(true); }, 5000 + texte.length * 180), absente = setTimeout(() => { if (!lancee) { syn.cancel(); fini("muet"); } }, 2500);
      u.onstart = () => { lancee = true; clearTimeout(absente); }; u.onboundary = e => n === tour && e.name !== "sentence" && suivre?.(e.charIndex); u.onend = () => fini(true); u.onerror = e => fini(/interrupted|canceled/.test(e.error) ? false : "muet"); syn.speak(u);
    });
  }
  const stop = () => { tour++; naturelle?.stop(); syn?.cancel(); tts?.stop?.(); };
  const navigateur = () => !!(Reco && !refus);
  const peutParler = () => !!(Reco && !refus) || !!dictee;
  // Rend une fonction d'arrêt. dire(texte, fini) reçoit ce qui est entendu ; etat("") à la fin.
  function ecouter(dire, etat) {
    stop();
    if (Reco && !refus) {
      const r = new Reco(); let final = ""; r.lang = LANGUE.region; r.interimResults = true; r.continuous = true;
      r.onresult = e => { let vu = ""; final = ""; for (const x of e.results) x.isFinal ? final += x[0].transcript + " " : vu += x[0].transcript; dire((final + vu).trim()); };
      r.onerror = e => { if (/not-allowed|service/.test(e.error)) { refus = true; etat(dictee ? "Appuie encore une fois sur Parler." : "Le micro n'est pas disponible ici. Dis la phrase à voix haute, puis coche-la."); } else if (e.error === "no-speech") etat("Je n'ai rien entendu."); else etat("Le micro s'est coupé. Réessaie."); };
      r.onend = () => etat(""); r.start(); return () => r.stop();
    }
    let texte = ""; const off = [dictee.onPartial(({ text }) => dire((texte + " " + text).trim())), dictee.onFinal(({ text }) => { texte = (texte + " " + text).trim(); dire(texte); }), dictee.onState(({ state }) => { if (state === "idle") { off.forEach(f => typeof f === "function" && f()); etat(""); } })];
    dictee.start().catch(e => { if (e?.code === "not_granted") dictee = null; etat("Le micro n'est pas autorisé. Tu peux écrire à la place."); });
    return () => dictee?.stop();
  }
  // IA : quota Claude sur claude.ai, ou clé Gemini gratuite fournie par l'espace personnel sur GitHub.
  const cleG = () => api.gemini;
  const peutDemander = () => !!sample || !!cleG();
  async function demander(messages, surTexte) {
    if (sample) return (await sample(messages, { cache: false, onText: t => surTexte?.(t.text) })).text;
    const { cle, modele } = cleG();
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modele}:generateContent`, { method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": cle }, body: JSON.stringify({ contents: messages.map(m => ({ role: m.role === "user" ? "user" : "model", parts: [{ text: m.content }] })) }) });
    if (!r.ok) throw { code: r.status === 429 ? "rate_limited" : "ko" };
    const t = (await r.json()).candidates?.[0]?.content?.parts?.map(p => p.text || "").join("") || ""; if (!t) throw { code: "ko" };
    surTexte?.(t); return t;
  }
  // Avis sur un enregistrement, avec la clé Gemini seulement : { entendu, bien, conseils }.
  const peutJuger = () => !!cleG();
  async function juger(wav, phrase) {
    const { cle, modele } = cleG(), r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modele}:generateContent`, { method: "POST", headers: { "content-type": "application/json", "x-goog-api-key": cle }, body: JSON.stringify({ generationConfig: { responseMimeType: "application/json", temperature: 0 }, contents: [{ role: "user", parts: [{ inline_data: { mime_type: "audio/wav", data: wav } }, { text: `Une élève francophone lit cette phrase ${LANGUE.adj} à voix haute : ${JSON.stringify(phrase)}\nÉcoute l'enregistrement. Réponds en JSON : {"entendu":"ce qui est réellement prononcé, en ${LANGUE.nom}, mot à mot, sans corriger ; chaîne vide si on n'entend rien","bien":"une réussite précise, en français simple, 12 mots au plus","conseils":["2 conseils de prononciation au plus, en français simple : le mot concerné et comment placer la bouche ou l'accent"]}` }] }] }) });
    if (!r.ok) throw { code: r.status === 429 ? "rate_limited" : "ko" };
    const t = (await r.json()).candidates?.[0]?.content?.parts?.map(p => p.text || "").join("") || "", j = JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1));
    return { entendu: String(j.entendu || ""), bien: String(j.bien || ""), conseils: (Array.isArray(j.conseils) ? j.conseils : []).slice(0, 2).map(String) };
  }
  const panne = e => e?.code === "rate_limited" ? "La limite gratuite est atteinte pour le moment. Tout le reste marche sans elle." : e?.code === "not_granted" ? "Il faut autoriser la page à utiliser l'IA pour cette partie." : "L'IA gratuite est très demandée en ce moment. Réessaie dans un instant.";
  const api = { gemini: null, pret, de: sexe, lire, dire, stop, ecouter, navigateur, peutParler, peutDemander, demander, peutJuger, juger, panne };
  return api;
})();
