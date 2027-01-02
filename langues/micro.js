// S'enregistrer et se réécouter. Les enregistrements restent sur l'appareil (carnet dans IndexedDB), rien n'est envoyé sans un geste de l'élève.
const Micro = (() => {
  let refus = "", son = null;
  const possible = () => !refus && !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
  // niveau(0..1) est appelé pendant l'enregistrement ; max en secondes. Rend une fonction qui arrête et donne { blob, url, duree }.
  async function enregistrer(niveau, max, coupe) {
    arreterSon(); let flux;
    try { flux = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch (e) { refus = e.name === "NotFoundError" ? "Aucun micro n'est branché sur cet appareil." : "Le micro n'est pas autorisé ici. Autorise-le dans ton navigateur, ou dis la phrase à voix haute sans l'enregistrer."; throw Error(refus); }
    const type = ["audio/webm;codecs=opus", "audio/mp4", "audio/webm", "audio/ogg"].find(t => MediaRecorder.isTypeSupported?.(t)), R = new MediaRecorder(flux, type ? { mimeType: type } : {}), bouts = [], debut = Date.now();
    let ctx, boucle, fin; const stop = new Promise(ok => fin = ok);
    R.ondataavailable = e => e.data.size && bouts.push(e.data);
    R.onstop = () => { cancelAnimationFrame(boucle); clearTimeout(garde); flux.getTracks().forEach(t => t.stop()); ctx?.close().catch(() => {}); const blob = new Blob(bouts, { type: R.mimeType || type || "audio/webm" }); fin({ blob, url: URL.createObjectURL(blob), duree: (Date.now() - debut) / 1000 }); };
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); const a = ctx.createAnalyser(), v = new Uint8Array(512); a.fftSize = 512; ctx.createMediaStreamSource(flux).connect(a); const lire = () => { a.getByteTimeDomainData(v); niveau?.(Math.min(1, Math.sqrt(v.reduce((s, x) => s + (x - 128) ** 2, 0) / 512) / 32)); boucle = requestAnimationFrame(lire); }; lire(); } catch {}
    const arreter = () => { if (R.state !== "inactive") R.stop(); return stop; }, garde = setTimeout(() => { arreter(); coupe?.(); }, max * 1000);
    R.start(); return arreter;
  }
  function arreterSon() { son?.pause(); son = null; }
  const jouer = url => new Promise((ok, ko) => { arreterSon(); const a = son = new Audio(url); a.onended = a.onpause = () => ok(); a.onerror = () => ko(Error("L'enregistrement ne se lit pas ici.")); a.play().catch(ko); });
  // WAV mono 16 kHz en base64, le format que l'IA sait écouter partout.
  async function wav(blob) {
    const C = window.AudioContext || window.webkitAudioContext, c = new C(), b = await c.decodeAudioData(await blob.arrayBuffer()); c.close();
    const o = new OfflineAudioContext(1, Math.ceil(b.duration * 16000), 16000), s = o.createBufferSource(); s.buffer = b; s.connect(o.destination); s.start();
    const d = (await o.startRendering()).getChannelData(0), v = new DataView(new ArrayBuffer(44 + d.length * 2)), t = (p, x) => [...x].forEach((k, i) => v.setUint8(p + i, k.charCodeAt(0)));
    t(0, "RIFF"); v.setUint32(4, 36 + d.length * 2, true); t(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); t(36, "data"); v.setUint32(40, d.length * 2, true);
    d.forEach((x, i) => v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x)) * 32767, true));
    const u = new Uint8Array(v.buffer); let r = ""; for (let i = 0; i < u.length; i += 8192) r += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(r);
  }
  // ---- Carnet : les 80 derniers enregistrements gardés ----
  const base = () => new Promise((ok, ko) => { const r = indexedDB.open("langues-voix", 1); r.onupgradeneeded = () => r.result.createObjectStore("voix", { keyPath: "id" }); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); });
  const faire = async (mode, f) => { const b = await base(); return new Promise((ok, ko) => { const t = b.transaction("voix", mode), r = f(t.objectStore("voix")); t.oncomplete = () => { b.close(); ok(r?.result); }; t.onerror = () => { b.close(); ko(t.error); }; }); };
  const carnet = async () => { try { return (await faire("readonly", s => s.getAll())).sort((a, b) => b.id - a.id); } catch { return []; } };
  async function garderVoix(phrase, { blob, duree }) { try { await faire("readwrite", s => s.put({ id: Date.now(), phrase, blob, duree })); for (const x of (await carnet()).slice(80)) await oublier(x.id); return true; } catch { return false; } }
  const oublier = id => faire("readwrite", s => s.delete(id)).catch(() => {});
  return { possible, enregistrer, jouer, arreterSon, wav, carnet, garderVoix, oublier, get refus() { return refus; } };
})();
