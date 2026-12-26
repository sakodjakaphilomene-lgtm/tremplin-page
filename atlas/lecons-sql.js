module_({ id: "sql", nom: "SQL", but: "Interroger une vraie base de données sans aide",
  preuve: "Un fichier de 10 requêtes d'analyse commentées, à mettre sur ton GitHub.",
  cv: "SQL : jointures, agrégations, sous-requêtes et fonctions de fenêtre pour l'analyse de données.",
  liens: [["SQLBolt, exercices interactifs (en anglais)", "https://sqlbolt.com"]],
  lecons: [
{ id: "sq1", t: "Lire une table", d: 15,
  p: "Toute application stocke ses données dans des tables. SELECT est la première phrase à connaître, pour un développeur comme pour un analyste.",
  c: `<p>La base d'entraînement a trois tables : <code>clients</code>, <code>produits</code> et <code>ventes</code>. C'est la même boutique que dans Excel.</p>
${code("SELECT nom, ville\nFROM clients;")}
<p>Lecture : <b>affiche</b> le nom et la ville, <b>depuis</b> la table clients. <code>SELECT *</code> prend toutes les colonnes : pratique pour découvrir, à éviter dans une application.</p>
<p><code>AS</code> renomme une colonne dans le résultat : <code>SELECT prix AS prix_ht</code>. Tu peux aussi calculer : <code>prix - cout AS marge</code>.</p>
${cle("SQL ne modifie rien avec SELECT. Tu peux essayer autant que tu veux.")}`,
  ex: [{ s: "Affiche le nom et le prix de tous les produits.", sol: "SELECT nom, prix FROM produits", aide: "SELECT, les deux colonnes séparées par une virgule, puis FROM produits." },
    { s: "Affiche le nom de chaque produit et sa marge unitaire (prix moins coût), dans une colonne appelée marge.", sol: "SELECT nom, prix - cout AS marge FROM produits", aide: "Le calcul s'écrit directement dans le SELECT, suivi de AS marge." }],
  q: [["Que fait SELECT * ?", ["Il supprime tout", "Il affiche toutes les colonnes", "Il compte les lignes"], 1, "L'étoile veut dire « toutes les colonnes »."]] },
{ id: "sq2", t: "Filtrer avec WHERE", d: 15,
  p: "Une table réelle a des millions de lignes. WHERE garde seulement celles qui t'intéressent.",
  c: `${tab(["Condition", "Garde"], ["<code>ville = 'Paris'</code>", "Paris exactement"], ["<code>prix &gt; 100</code>", "Plus de 100 €"], ["<code>prix BETWEEN 50 AND 200</code>", "De 50 à 200 compris"], ["<code>ville IN ('Paris', 'Lille')</code>", "L'une des deux"], ["<code>nom LIKE 'Écran%'</code>", "Commence par Écran"], ["<code>a AND b</code>, <code>a OR b</code>", "Les deux, ou au moins une"])}
${cle("Le texte va entre apostrophes simples. Et quand tu mélanges AND et OR, mets des parenthèses : AND passe avant OR.")}`,
  ex: [{ s: "Affiche toutes les colonnes des clients de Paris.", sol: "SELECT * FROM clients WHERE ville = 'Paris'", aide: "WHERE ville = 'Paris', avec des apostrophes simples." },
    { s: "Affiche le nom et le prix des accessoires à moins de 50 €.", sol: "SELECT nom, prix FROM produits WHERE categorie = 'Accessoire' AND prix < 50", aide: "Deux conditions reliées par AND." },
    { s: "Affiche toutes les colonnes des ventes de février 2026.", sol: "SELECT * FROM ventes WHERE date BETWEEN '2026-02-01' AND '2026-02-28'", aide: "Les dates sont au format 'AAAA-MM-JJ'. BETWEEN marche bien." }],
  q: [["Comment trouver les noms qui contiennent « pro » ?", ["= 'pro'", "LIKE '%pro%'", "IN ('pro')"], 1, "% remplace n'importe quelle suite de caractères."]] },
{ id: "sq3", t: "Trier et limiter", d: 15,
  p: "« Le top 5 des ventes », « les derniers inscrits » : c'est un tri suivi d'une limite.",
  c: `${code("SELECT nom, prix\nFROM produits\nORDER BY prix DESC\nLIMIT 3;")}
<p><code>DESC</code> va du plus grand au plus petit, <code>ASC</code> (par défaut) du plus petit au plus grand. <code>SELECT DISTINCT</code> retire les doublons.</p>
<p>L'ordre d'écriture est fixe : <b>SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT</b>.</p>
${cle("Sans ORDER BY, l'ordre des lignes n'est pas garanti. Un LIMIT sans tri donne des lignes au hasard.")}`,
  ex: [{ s: "Affiche le nom et le prix des 3 produits les plus chers, du plus cher au moins cher.", sol: "SELECT nom, prix FROM produits ORDER BY prix DESC LIMIT 3", aide: "ORDER BY prix DESC, puis LIMIT 3." },
    { s: "Affiche la liste des villes des clients, sans doublon, par ordre alphabétique.", sol: "SELECT DISTINCT ville FROM clients ORDER BY ville", aide: "DISTINCT se place juste après SELECT." }],
  q: [["Où se place ORDER BY ?", ["Avant WHERE", "Après WHERE", "N'importe où"], 1, "On filtre, puis on trie."]] },
{ id: "sq4", t: "Compter, additionner, moyenner", d: 15,
  p: "Les fonctions d'agrégation transforment des milliers de lignes en un seul indicateur.",
  c: `${tab(["Fonction", "Donne"], ["<code>COUNT(*)</code>", "Le nombre de lignes"], ["<code>COUNT(DISTINCT client_id)</code>", "Le nombre de clients différents"], ["<code>SUM(quantite)</code>", "Le total"], ["<code>AVG(prix)</code>", "La moyenne"], ["<code>MIN</code> et <code>MAX</code>", "Les extrêmes"], ["<code>ROUND(x, 2)</code>", "x avec 2 décimales"])}
${cle("COUNT(*) compte les lignes. COUNT(colonne) ignore les valeurs vides (NULL). La différence tombe souvent en entretien.")}`,
  ex: [{ s: "Combien y a-t-il de ventes ? Appelle la colonne nb.", sol: "SELECT COUNT(*) AS nb FROM ventes", aide: "COUNT(*) AS nb." },
    { s: "Combien de clients différents ont acheté en mars 2026 ?", sol: "SELECT COUNT(DISTINCT client_id) AS nb FROM ventes WHERE date >= '2026-03-01' AND date < '2026-04-01'", aide: "COUNT(DISTINCT client_id), avec un WHERE sur la date." },
    { s: "Quel est le prix moyen des accessoires, arrondi à 2 décimales ?", sol: "SELECT ROUND(AVG(prix), 2) AS moyenne FROM produits WHERE categorie = 'Accessoire'", aide: "ROUND(AVG(prix), 2)." }],
  q: [["Une colonne a 10 lignes dont 2 vides. COUNT(colonne) donne…", ["10", "8", "2"], 1, "Les NULL ne sont pas comptés."]] },
{ id: "sq5", t: "Regrouper avec GROUP BY", d: 20,
  p: "C'est le tableau croisé dynamique de SQL. « Par vendeur », « par ville », « par mois » : chaque « par » devient un GROUP BY.",
  c: `${code("SELECT vendeur, COUNT(*) AS nb\nFROM ventes\nGROUP BY vendeur\nORDER BY nb DESC;")}
<p>SQL fait un paquet par vendeur, puis calcule la fonction dans chaque paquet. Pour regrouper par mois ici : <code>strftime('%m', date)</code> (SQLite) ou <code>MONTH(date)</code> (MySQL).</p>
${cle("Toute colonne affichée sans fonction de calcul doit être dans le GROUP BY.")}`,
  ex: [{ s: "Pour chaque vendeur, affiche le total des quantités vendues (colonne total).", sol: "SELECT vendeur, SUM(quantite) AS total FROM ventes GROUP BY vendeur", aide: "SUM(quantite), puis GROUP BY vendeur." },
    { s: "Combien de clients par ville ? Affiche la ville et nb, de la plus représentée à la moins représentée, puis par ordre alphabétique.", sol: "SELECT ville, COUNT(*) AS nb FROM clients GROUP BY ville ORDER BY nb DESC, ville", aide: "ORDER BY accepte deux colonnes : nb DESC, ville." }],
  q: [["Quel est l'équivalent Excel de GROUP BY ?", ["Le filtre", "Le tableau croisé dynamique", "La mise en forme conditionnelle"], 1, "Même idée : un paquet, un calcul."]] },
{ id: "sq6", t: "Filtrer les groupes avec HAVING", d: 15,
  p: "« Les villes avec plus de 2 clients », « les vendeurs au-dessus de l'objectif » : on filtre un résultat calculé.",
  c: `${tab(["", "WHERE", "HAVING"], ["Filtre", "des lignes", "des groupes"], ["Agit", "avant le regroupement", "après"], ["Accepte COUNT, SUM", "non", "oui"])}
${code("SELECT ville, COUNT(*) AS nb\nFROM clients\nGROUP BY ville\nHAVING COUNT(*) >= 2;")}
${cle("Si la condition porte sur une colonne de la table, WHERE. Si elle porte sur un calcul de groupe, HAVING.")}`,
  ex: [{ s: "Affiche les produit_id vendus à plus de 15 unités au total, avec ce total.", sol: "SELECT produit_id, SUM(quantite) AS total FROM ventes GROUP BY produit_id HAVING SUM(quantite) > 15", aide: "Regroupe par produit_id, puis HAVING SUM(quantite) > 15." },
    { s: "En ne regardant que les ventes d'au moins 5 unités, quels vendeurs en ont fait 5 ou plus ? Affiche vendeur et nb.", sol: "SELECT vendeur, COUNT(*) AS nb FROM ventes WHERE quantite >= 5 GROUP BY vendeur HAVING COUNT(*) >= 5", aide: "Les deux filtres : WHERE pour la ligne, HAVING pour le groupe." }],
  q: [["Pourquoi WHERE COUNT(*) > 2 ne marche-t-il pas ?", ["COUNT est interdit", "WHERE s'exécute avant le regroupement", "Il manque un point-virgule"], 1, "Les groupes n'existent pas encore à ce moment-là."]] },
{ id: "sq7", t: "Relier des tables avec JOIN", d: 25,
  p: "C'est LA question d'entretien. Les données sont rangées dans plusieurs tables, la jointure les rassemble.",
  c: `<p><code>ventes.client_id</code> est une <b>clé étrangère</b> : elle pointe vers <code>clients.id</code>, la <b>clé primaire</b>.</p>
${code("SELECT v.date, c.nom, v.quantite\nFROM ventes v\nJOIN clients c ON c.id = v.client_id;")}
<p><code>v</code> et <code>c</code> sont des surnoms de tables. Tu peux enchaîner une deuxième jointure vers <code>produits</code>.</p>
${cle("Oublier le ON multiplie toutes les lignes entre elles : 24 ventes × 10 clients = 240 lignes. Si le résultat explose, cherche là.")}`,
  ex: [{ s: "Affiche la date de chaque vente et le nom du client.", sol: "SELECT v.date, c.nom FROM ventes v JOIN clients c ON c.id = v.client_id", aide: "JOIN clients c ON c.id = v.client_id." },
    { s: "Quel est le CA par ville ? Affiche la ville et ca, du plus grand au plus petit. (CA = quantité × prix)", sol: "SELECT c.ville, SUM(v.quantite * p.prix) AS ca FROM ventes v JOIN clients c ON c.id = v.client_id JOIN produits p ON p.id = v.produit_id GROUP BY c.ville ORDER BY ca DESC", aide: "Deux JOIN (clients et produits), puis SUM(v.quantite * p.prix) et GROUP BY c.ville." }],
  q: [["Une clé étrangère, c'est…", ["un mot de passe", "une colonne qui pointe vers la clé d'une autre table", "une colonne en anglais"], 1, "Elle garantit le lien entre les deux tables."]] },
{ id: "sq8", t: "Ce qui manque : LEFT JOIN et NULL", d: 20,
  p: "Les questions les plus utiles portent sur l'absence : quels clients n'ont rien acheté ? quels tickets n'ont pas de responsable ?",
  c: `<p><code>JOIN</code> garde seulement les lignes qui ont une correspondance. <code>LEFT JOIN</code> garde <b>toutes</b> les lignes de gauche, et met <code>NULL</code> quand il n'y a rien à droite.</p>
${code("SELECT c.nom\nFROM clients c\nLEFT JOIN ventes v ON v.client_id = c.id\nWHERE v.id IS NULL;")}
${cle("NULL n'est ni zéro ni vide : c'est « inconnu ». On écrit IS NULL, jamais = NULL.")}`,
  ex: [{ s: "Quels clients n'ont passé aucune commande ? Affiche leur nom.", sol: "SELECT c.nom FROM clients c LEFT JOIN ventes v ON v.client_id = c.id WHERE v.id IS NULL", aide: "Pars de clients, LEFT JOIN ventes, puis garde les v.id IS NULL." },
    { s: "Affiche tous les clients avec leur nombre de ventes (nb), même ceux qui en ont zéro.", sol: "SELECT c.nom, COUNT(v.id) AS nb FROM clients c LEFT JOIN ventes v ON v.client_id = c.id GROUP BY c.id, c.nom", aide: "Compte v.id et pas *, sinon les clients sans vente affichent 1." }],
  q: [["Quelle écriture est correcte ?", ["WHERE fin = NULL", "WHERE fin IS NULL", "WHERE fin == ''"], 1, "Rien n'est « égal » à l'inconnu."]] },
{ id: "sq9", t: "Une requête dans une requête", d: 20,
  p: "« Les produits plus chers que la moyenne » : il faut d'abord calculer la moyenne, puis comparer.",
  c: `${code("SELECT nom, prix\nFROM produits\nWHERE prix > (SELECT AVG(prix) FROM produits);")}
<p>Pour les requêtes longues, <code>WITH</code> donne un nom à une étape. On lit alors de haut en bas, comme une recette :</p>
${code("WITH ca_client AS (\n  SELECT v.client_id, SUM(v.quantite * p.prix) AS ca\n  FROM ventes v JOIN produits p ON p.id = v.produit_id\n  GROUP BY v.client_id\n)\nSELECT * FROM ca_client WHERE ca > 5000;")}
${cle("Construis toujours l'intérieur d'abord, vérifie-le seul, puis emballe-le.")}`,
  ex: [{ s: "Affiche le nom et le prix des produits plus chers que le prix moyen.", sol: "SELECT nom, prix FROM produits WHERE prix > (SELECT AVG(prix) FROM produits)", aide: "La moyenne se calcule entre parenthèses." },
    { s: "Affiche le nom des clients qui ont déjà acheté un ordinateur, sans doublon.", sol: "SELECT DISTINCT c.nom FROM clients c JOIN ventes v ON v.client_id = c.id JOIN produits p ON p.id = v.produit_id WHERE p.categorie = 'Ordinateur'", aide: "Avec IN (SELECT …) ou avec deux JOIN et DISTINCT, les deux marchent." }],
  q: [["À quoi sert WITH ?", ["À créer une table définitive", "À nommer une étape de la requête", "À trier plus vite"], 1, "Le nom n'existe que pendant la requête."]] },
{ id: "sq10", t: "Classer avec CASE", d: 15,
  p: "CASE est le SI de SQL. Il sert à créer des catégories : petit, moyen, gros client.",
  c: `${code("SELECT nom, prix,\n  CASE\n    WHEN prix >= 500 THEN 'Haut'\n    WHEN prix >= 100 THEN 'Moyen'\n    ELSE 'Bas'\n  END AS gamme\nFROM produits;")}
<p>Dans une somme, il compte sous condition : <code>SUM(CASE WHEN quantite >= 10 THEN 1 ELSE 0 END)</code>.</p>
${cle("SQL s'arrête au premier WHEN vrai. Comme dans Excel, commence par le seuil le plus haut.")}`,
  ex: [{ s: "Affiche l'id de chaque vente et une colonne taille : 'Grosse' si la quantité est d'au moins 10, sinon 'Normale'.", sol: "SELECT id, CASE WHEN quantite >= 10 THEN 'Grosse' ELSE 'Normale' END AS taille FROM ventes", aide: "CASE WHEN … THEN … ELSE … END AS taille." },
    { s: "Affiche le CA par mois : mois (avec strftime('%m', date)) et ca, dans l'ordre des mois.", sol: "SELECT strftime('%m', v.date) AS mois, SUM(v.quantite * p.prix) AS ca FROM ventes v JOIN produits p ON p.id = v.produit_id GROUP BY mois ORDER BY mois", aide: "Regroupe par strftime('%m', v.date), avec un JOIN vers produits pour le prix." }],
  q: [["Que se passe-t-il sans ELSE quand aucun WHEN n'est vrai ?", ["Une erreur", "NULL", "0"], 1, "La valeur est inconnue, donc NULL."]] },
{ id: "sq11", t: "Ajouter, modifier, supprimer", d: 20,
  p: "Dans une application (et devant le jury du BTS), tu ne fais pas que lire. C'est le CRUD : créer, lire, modifier, supprimer.",
  c: `${code("INSERT INTO clients (nom, ville, segment)\nVALUES ('Maison Orso', 'Rennes', 'PME');\n\nUPDATE clients SET ville = 'Lyon' WHERE id = 4;\n\nDELETE FROM clients WHERE id = 10;")}
<p>Dans un programme, on n'assemble jamais la requête avec du texte saisi par l'utilisateur : on utilise une <b>requête préparée</b>, avec des <code>?</code>. C'est la protection contre l'injection SQL.</p>
${cle("UPDATE ou DELETE sans WHERE touche toute la table. Écris d'abord le SELECT avec le même WHERE pour voir ce qui sera modifié.")}`,
  ex: [{ s: "Ajoute un client : nom 'Maison Orso', ville 'Rennes', segment 'PME'.", sol: "INSERT INTO clients (nom, ville, segment) VALUES ('Maison Orso', 'Rennes', 'PME')", voir: "SELECT nom, ville, segment FROM clients ORDER BY id", aide: "INSERT INTO clients (colonnes) VALUES (valeurs)." },
    { s: "Augmente de 10 € le prix de tous les écrans.", sol: "UPDATE produits SET prix = prix + 10 WHERE categorie = 'Écran'", voir: "SELECT nom, prix FROM produits ORDER BY id", aide: "SET prix = prix + 10, et surtout le WHERE sur la catégorie." }],
  q: [["Comment se protéger de l'injection SQL ?", ["En cachant le code", "Avec des requêtes préparées", "En mettant tout en majuscules"], 1, "Les données sont envoyées à part, jamais collées dans la requête."]] },
{ id: "sq12", t: "Classements et comparaisons", d: 25,
  p: "Les fonctions de fenêtre distinguent un profil junior solide : classement, cumul, comparaison avec le mois précédent.",
  c: `<p><code>GROUP BY</code> écrase les lignes. Une <b>fenêtre</b> (<code>OVER</code>) fait le calcul en les gardant toutes.</p>
${tab(["Écriture", "Donne"], ["<code>RANK() OVER (ORDER BY ca DESC)</code>", "Le rang"], ["<code>SUM(ca) OVER (ORDER BY mois)</code>", "Le cumul"], ["<code>LAG(ca) OVER (ORDER BY mois)</code>", "La valeur du mois précédent"], ["<code>… OVER (PARTITION BY ville …)</code>", "Recommence pour chaque ville"])}
${cle("Lis OVER comme « en regardant » : le rang, en regardant toutes les lignes triées par CA.")}`,
  ex: [{ s: "Affiche le nom, le prix et le rang de chaque produit, du plus cher (rang 1) au moins cher.", sol: "SELECT nom, prix, RANK() OVER (ORDER BY prix DESC) AS rang FROM produits ORDER BY rang", aide: "RANK() OVER (ORDER BY prix DESC) AS rang." },
    { s: "Affiche l'id de chaque vente, sa quantité et le cumul des quantités dans l'ordre des id.", sol: "SELECT id, quantite, SUM(quantite) OVER (ORDER BY id) AS cumul FROM ventes ORDER BY id", aide: "SUM(quantite) OVER (ORDER BY id)." }],
  q: [["Quelle différence avec GROUP BY ?", ["Aucune", "La fenêtre garde toutes les lignes", "La fenêtre trie seulement"], 1, "Chaque ligne reste, avec le calcul à côté."]] }
]});
