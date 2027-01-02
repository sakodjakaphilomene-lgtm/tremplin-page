// Données d'entraînement communes à Excel et à SQL : les ventes d'une boutique informatique (exemple inventé).
const PRODUITS = [ // id, nom, catégorie, prix, coût, fournisseur
  [1, "Portable Pro 14", "Ordinateur", 899, 690, "Novatek"],
  [2, "Portable Étude 15", "Ordinateur", 549, 430, "Novatek"],
  [3, "Écran 27 pouces", "Écran", 229, 160, "Visia"],
  [4, "Écran 24 pouces", "Écran", 149, 104, "Visia"],
  [5, "Clavier sans fil", "Accessoire", 45, 21, "Kliko"],
  [6, "Souris verticale", "Accessoire", 32, 14, "Kliko"],
  [7, "Casque micro", "Accessoire", 69, 38, "Kliko"],
  [8, "Station d'accueil", "Accessoire", 119, 78, "Visia"]
];
const CLIENTS = [ // id, nom, ville, segment
  [1, "Atelier Lumen", "Paris", "PME"], [2, "Mairie de Vertou", "Nantes", "Public"],
  [3, "Groupe Solane", "Lille", "Grand compte"], [4, "Studio Pixel", "Paris", "PME"],
  [5, "Lycée Colbert", "Toulouse", "Public"], [6, "Cabinet Roussel", "Nantes", "PME"],
  [7, "Transports Vial", "Lille", "PME"], [8, "Clinique du Parc", "Toulouse", "Grand compte"],
  [9, "Librairie Séquoia", "Caen", "PME"], [10, "Agence Miro", "Caen", "PME"]
];
const VENTES = [ // id, date, client, produit, vendeur, quantité
  [1, "2026-01-05", 1, 1, "Inès", 3], [2, "2026-01-07", 2, 4, "Karim", 10], [3, "2026-01-12", 3, 2, "Inès", 8],
  [4, "2026-01-14", 4, 5, "Léa", 4], [5, "2026-01-19", 5, 2, "Karim", 12], [6, "2026-01-22", 6, 3, "Léa", 2],
  [7, "2026-01-27", 1, 8, "Inès", 3], [8, "2026-01-30", 7, 6, "Karim", 15], [9, "2026-02-02", 8, 1, "Inès", 6],
  [10, "2026-02-04", 2, 7, "Léa", 9], [11, "2026-02-09", 3, 3, "Karim", 5], [12, "2026-02-11", 4, 1, "Léa", 1],
  [13, "2026-02-16", 5, 4, "Inès", 7], [14, "2026-02-18", 6, 5, "Karim", 6], [15, "2026-02-24", 8, 8, "Léa", 4],
  [16, "2026-02-26", 7, 2, "Inès", 2], [17, "2026-03-03", 1, 3, "Karim", 4], [18, "2026-03-05", 3, 1, "Léa", 5],
  [19, "2026-03-10", 2, 6, "Inès", 20], [20, "2026-03-12", 8, 7, "Karim", 11], [21, "2026-03-17", 4, 2, "Léa", 3],
  [22, "2026-03-19", 5, 5, "Inès", 14], [23, "2026-03-24", 6, 1, "Karim", 2], [24, "2026-03-30", 7, 4, "Léa", 6]
];
const SCHEMA_SQL = `
CREATE TABLE clients (id INTEGER PRIMARY KEY, nom TEXT, ville TEXT, segment TEXT);
CREATE TABLE produits (id INTEGER PRIMARY KEY, nom TEXT, categorie TEXT, prix REAL, cout REAL, fournisseur TEXT);
CREATE TABLE ventes (id INTEGER PRIMARY KEY, date TEXT, client_id INTEGER REFERENCES clients(id), produit_id INTEGER REFERENCES produits(id), vendeur TEXT, quantite INTEGER);`;

// La même histoire, à plat, pour le tableur : colonnes A à H, plus le catalogue en J:L.
const ENTETES = ["Date", "Ville", "Produit", "Catégorie", "Vendeur", "Qté", "Prix", "CA"];
const fr = d => d.split("-").reverse().join("/");
const LIGNES = VENTES.map(([, d, c, p, v, q]) => {
  const pr = PRODUITS[p - 1];
  return [fr(d), CLIENTS[c - 1][2], pr[1], pr[2], v, q, pr[3], q * pr[3]];
});
const CATALOGUE = PRODUITS.map(p => [p[1], p[4], p[5]]);

const MODULES = [];
const module_ = m => { m.lecons.forEach(l => l.m = m.id); MODULES.push(m); };
const tab = (h, ...r) => `<div class="scroll"><table><thead><tr>${h.map(x => `<th>${x}</th>`).join("")}</tr></thead><tbody>${r.map(l => `<tr>${l.map(x => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
const cle = h => `<p class="cle">${h}</p>`;
const code = c => `<pre><code>${c.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</code></pre>`;
