// Les niveaux écrits automatiquement (atlas_auto/ecrire.cjs). L'index donne les titres, chaque contenu se charge à l'ouverture.
// Tout le texte passe par « propre » : un contenu généré n'ajoute jamais de HTML à la page.
const AUTO = (() => {
  const prets = new Set(), encours = {}, lecons = {}, fins = {};
  const propre = t => String(t ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";").replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
  const corps = l => l.sections.map(s => `<h3 style="margin:26px 0 8px">${propre(s.titre)}</h3>` + String(s.texte).split(/\n{2,}/).map(p => {
    const lignes = p.split("\n"), puces = lignes.every(x => /^- /.test(x));
    return puces ? `<ul>${lignes.map(x => `<li>${propre(x.slice(2))}</li>`).join("")}</ul>` : `<p>${lignes.map(propre).join("<br>")}</p>`;
  }).join("") + (s.code ? code(s.code) : "")).join("") + cle(propre(l.cle));
  // Titres et résumés vont dans la page tels quels : on en retire tout ce qui ferait du HTML.
  const sain = x => typeof x === "string" ? x.replace(/[<>&"]/g, " ") : Array.isArray(x) ? x.map(sain) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, sain(v)])) : x;
  for (const e of sain(window.AUTO_INDEX || [])) {
    const ls = e.lecons.map(l => lecons[l.id] = { ...l, c: "", ex: [], q: [], auto: e.id });
    if (e.ajout) { const m = MODULES.find(x => x.id === e.ajout); if (m) { ls.forEach(l => { l.m = m.id; m.lecons.push(l); }); m.prevu = []; } continue; }
    const m = { id: e.id, nom: e.nom, but: e.but, preuve: e.preuve, cv: e.cv, liens: [], lecons: ls, prevu: [], auto: true, le: e.le };
    m.fin = fins[e.id] = { id: "fin-" + e.id, m: e.id, t: e.fin.t, d: e.fin.d, p: e.fin.b, c: "", ex: [], q: [], auto: e.id, mission: { b: e.fin.b, r: "", ok: [] } };
    module_(m); if (e.niveau !== undefined) SPE.niveau[e.id] = e.niveau;
    const i = AVENIR.findIndex(a => a.id === e.id); if (i >= 0) AVENIR.splice(i, 1);
    if (!PARCOURS.some(p => p.suite.includes(e.id))) PARCOURS.find(p => p.id === e.parcours)?.suite.push(e.id);
  }
  const charger = id => encours[id] ??= (async () => {
    const r = await fetch(`auto/${id}.json`); if (!r.ok) throw new Error("auto " + r.status);
    const d = await r.json();
    for (const l of d.lecons) Object.assign(lecons[l.id], { c: corps(l), ex: l.ex, q: l.q, demo: l.demo, atelier: l.atelier });
    if (d.fin) { fins[id].ex = d.fin.ex; Object.assign(fins[id].mission, { r: d.fin.r, ok: d.fin.ok }); }
    prets.add(id);
  })().catch(e => { delete encours[id]; throw e; });
  return { prets, charger };
})();
