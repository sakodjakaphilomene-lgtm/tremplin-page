// La voix commune aux agents : des sons fabriqués à l'avance avec Supertonic 3 (gratuit), rangés dans ../voix/<langue>/.
//   Parole.a("Bonjour", "fr")                          → vrai si le son existe
//   await Parole.dire("Bonjour", { langue, voix, vitesse, suivre })  → true (lu), false (coupé) ou null (pas de son : prendre la voix de l'appareil)
//   Parole.stop()
// voix : "f" (femme, la principale), "g" (autre femme), "m" (homme). suivre(position) est appelé pendant la lecture.
// Le nom d'un son vient de son texte : même texte, même son. La liste des sons à fabriquer est faite par voix_auto/.
const Parole = (() => {
  const nettoyer = t => String(t).normalize("NFC").toLowerCase().replace(/[’‘`]/g, "'").replace(/[“”«»"()…]/g, " ").replace(/\s+/g, " ").trim().replace(/^[.,;:\s]+|[.,;:\s]+$/g, "");
  function nom(t, v) { // empreinte de 53 bits, sans accent ni majuscule : sert de nom de fichier
    const s = nettoyer(t); let a = 0xdeadbeef, b = 0x41c6ce57;
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909);
    return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36).padStart(11, "0") + (v || "");
  }
  if (typeof window === "undefined" || !window.document) return { nom, nettoyer };
  const ICI = document.currentScript?.src || location.href, listes = {}, VIDE = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQQAAAAAAAAA";
  let son = null, tour = 0, fini = null;
  const pret = fetch(new URL("liste.json", ICI), { cache: "no-cache" }).then(r => r.ok ? r.json() : {}).then(j => { for (const l in j) listes[l] = new Set(j[l]); }).catch(() => {});
  // Sur téléphone, un son ne part qu'après un premier geste : on prépare le lecteur à ce moment-là.
  const lecteur = () => son ??= Object.assign(new Audio(), { preload: "auto" });
  const reveil = () => { const s = lecteur(); if (!s.src) { s.src = VIDE; s.play().catch(() => {}); } };
  addEventListener("pointerdown", reveil, { once: true, capture: true }); addEventListener("keydown", reveil, { once: true, capture: true });
  function trouver(t, langue, voix) { const L = listes[langue]; if (!L) return null; for (const v of [voix || "f", "f", "g", "m"]) { const n = nom(t, v); if (L.has(n)) return new URL(`${langue}/${n.slice(0, 2)}/${n}.mp3`, ICI).href; } return null; }
  function stop() { tour++; fini?.(false); fini = null; if (son && !son.paused) son.pause(); }
  async function dire(t, { langue = "fr", voix = "f", vitesse = 1, suivre } = {}) {
    stop(); const n = tour; await pret; if (n !== tour) return false;
    const u = trouver(t, langue, voix); if (!u) return null;
    const s = lecteur(); s.src = u; s.preservesPitch = true; s.defaultPlaybackRate = s.playbackRate = vitesse;
    return new Promise(ok => {
      let boucle; const fin = x => { if (fini !== fin) return; fini = null; clearTimeout(garde); cancelAnimationFrame(boucle); s.onended = s.onerror = s.onplaying = null; ok(x); }, garde = setTimeout(() => fin(null), 9000); fini = fin;
      s.onplaying = () => { clearTimeout(garde); const pas = () => { if (fini !== fin) return; if (s.duration) suivre?.(Math.floor(Math.min(.999, s.currentTime / s.duration) * String(t).length)); boucle = requestAnimationFrame(pas); }; suivre && pas(); };
      s.onended = () => fin(true); s.onerror = () => fin(null); s.play().catch(() => fin(null));
    });
  }
  return { dire, stop, pret, nom, nettoyer, a: (t, l, v) => !!trouver(t, l, v) };
})();
if (typeof module !== "undefined") module.exports = Parole;
