module_({ id: "excel", nom: "Excel", but: "Transformer une liste de ventes en tableau de bord",
  preuve: "Un classeur d'analyse des ventes : synthèse par ville, tableau croisé et 3 graphiques.",
  cv: "Excel : formules conditionnelles, RECHERCHEX, tableaux croisés dynamiques, tableau de bord de suivi des ventes.",
  liens: [["Aide Excel de Microsoft, en français", "https://support.microsoft.com/fr-fr/excel"]],
  lecons: [
{ id: "xl1", t: "Un tableau bien rangé", d: 15,
  p: "Avant toute analyse, un data analyst passe du temps à ranger. Un tableau bancal donne des chiffres faux, même avec de bonnes formules.",
  c: `<p>La règle tient en trois lignes : <b>une ligne = un fait</b> (ici une vente), <b>une colonne = une information</b>, <b>une cellule = une seule valeur</b>.</p>
${tab(["À éviter", "Pourquoi", "À faire"], ["« 3 portables » dans une cellule", "Impossible à additionner", "3 dans Qté, Portable dans Produit"], ["Cellules fusionnées", "Le tri et le filtre cassent", "Répéter la valeur sur chaque ligne"], ["Une ligne « Total » au milieu", "Elle sera comptée deux fois", "Le total à part, dans une autre zone"])}
<p>Une cellule se désigne par sa colonne et sa ligne : <code>H2</code> est le CA de la première vente. Une plage va d'un coin à l'autre : <code>H2:H25</code>.</p>
${cle("Une formule commence toujours par =. Elle pointe des cellules, elle ne recopie pas des nombres : si la donnée change, le résultat suit.")}`,
  ex: [{ x: "Le CA d'une vente est la quantité multipliée par le prix. Écris la formule pour la ligne 2, Atlas la recopie jusqu'en bas.", sol: "=F2*G2", tirer: 1, aide: "La quantité est en F2, le prix en G2, et multiplier s'écrit *." },
    { x: "Combien de lignes de ventes contient le tableau ? Compte les cellules remplies de la colonne Produit (C).", sol: "=NBVAL(C2:C25)", aide: "NBVAL compte les cellules non vides, NB ne compte que les nombres." }],
  q: [["Que doit représenter une ligne du tableau des ventes ?", ["Un mois", "Une vente", "Un vendeur"], 1, "Une ligne = un fait. Les mois et les vendeurs se calculent ensuite."],
    ["Pourquoi éviter les cellules fusionnées ?", ["Elles gênent le tri, le filtre et les tableaux croisés", "Elles prennent trop de place", "Elles sont interdites par Excel"], 0, "Excel les accepte, mais les outils d'analyse les supportent mal."]] },
{ id: "xl2", t: "Les premiers indicateurs", d: 15,
  p: "Total, moyenne, plus haut, plus bas : ce sont les quatre chiffres qu'on te demandera en premier dans une réunion.",
  c: `${tab(["Formule", "Réponse"], ["<code>=SOMME(H2:H25)</code>", "Le CA total"], ["<code>=MOYENNE(H2:H25)</code>", "Le panier moyen"], ["<code>=MAX(H2:H25)</code>", "La plus grosse vente"], ["<code>=MIN(H2:H25)</code>", "La plus petite"], ["<code>=ARRONDI(x;2)</code>", "x avec 2 décimales"])}
<p>Une fonction peut en contenir une autre : <code>=ARRONDI(MOYENNE(H2:H25);2)</code> calcule d'abord la moyenne, puis l'arrondit.</p>
${cle("Une moyenne seule peut tromper : quelques très grosses ventes la tirent vers le haut. Donne toujours le nombre de ventes avec elle.")}`,
  ex: [{ x: "Calcule le CA total des 24 ventes.", sol: "=SOMME(H2:H25)", aide: "Le CA est dans la colonne H, de la ligne 2 à la ligne 25." },
    { x: "Calcule le panier moyen, arrondi à 2 décimales.", sol: "=ARRONDI(MOYENNE(H2:H25);2)", aide: "Mets MOYENNE à l'intérieur de ARRONDI, puis ;2 avant la dernière parenthèse." },
    { x: "Quel est l'écart entre la plus grosse et la plus petite vente ?", sol: "=MAX(H2:H25)-MIN(H2:H25)", aide: "Un MAX moins un MIN." }],
  q: [["En français, qu'est-ce qui sépare les arguments d'une fonction Excel ?", ["La virgule", "Le point-virgule", "L'espace"], 1, "La virgule sert déjà pour les décimales : 12,5."],
    ["Le panier moyen passe de 500 à 900 € après une seule vente énorme. Que fais-tu ?", ["J'annonce une forte progression", "Je regarde aussi le nombre de ventes et la médiane", "Je supprime la grosse vente"], 1, "On garde la donnée, mais on précise ce qui tire la moyenne."]] },
{ id: "xl3", t: "Le $ qui bloque une cellule", d: 15,
  p: "Calculer la part de chaque vente dans le total, un pourcentage de budget, une TVA : tout passe par une cellule qui ne doit pas bouger.",
  c: `<p>Quand tu recopies une formule vers le bas, ses références descendent aussi : <code>H2</code> devient <code>H3</code>. C'est pratique, sauf pour le total, qui doit rester au même endroit.</p>
${tab(["Écriture", "En recopiant vers le bas"], ["<code>H2</code>", "Devient H3, H4, H5"], ["<code>$H$2</code>", "Reste H2"], ["<code>H$2</code>", "La ligne reste, la colonne peut bouger"])}
<p>La touche <kbd>F4</kbd> ajoute les $ pour toi pendant que tu écris.</p>
${cle("Pose-toi la question avant de recopier : cette cellule doit-elle suivre la ligne, ou rester fixe ?")}`,
  ex: [{ x: "Pour chaque vente, calcule sa part dans le CA total (un nombre entre 0 et 1). La formule doit marcher sur toutes les lignes.", sol: "=H2/SOMME($H$2:$H$25)", tirer: 1, aide: "La vente H2 bouge, la plage du total ne bouge pas : $H$2:$H$25." }],
  q: [["Tu recopies =A1*$B$1 une ligne plus bas. Que devient-elle ?", ["=A2*$B$2", "=A2*$B$1", "=A1*$B$1"], 1, "A1 suit, $B$1 reste bloquée."],
    ["Tes parts dépassent 100 % en bas du tableau. Cause probable ?", ["La plage du total a glissé, il manque les $", "Excel arrondit mal", "Il faut trier avant"], 0, "Sans $, le total rétrécit à chaque ligne et les parts gonflent."]] },
{ id: "xl4", t: "Compter et additionner selon une condition", d: 20,
  p: "« Combien de ventes à Paris ? Quel CA pour Inès ? » NB.SI et SOMME.SI répondent en une ligne, sans filtrer à la main.",
  c: `${tab(["Formule", "Lecture"], ['<code>=NB.SI(B2:B25;"Paris")</code>', "Compte les lignes où la ville est Paris"], ['<code>=SOMME.SI(B2:B25;"Paris";H2:H25)</code>', "Additionne le CA de ces lignes"], ['<code>=MOYENNE.SI(B2:B25;"Paris";H2:H25)</code>', "Leur CA moyen"], ['<code>=NB.SI(H2:H25;">1000")</code>', "Compte les ventes au-dessus de 1 000 €"])}
<p>L'ordre de SOMME.SI : <b>où je cherche</b>, <b>ce que je cherche</b>, <b>ce que j'additionne</b>. Le critère va entre guillemets, signe compris.</p>
${cle("Les deux plages doivent avoir la même hauteur : B2:B25 avec H2:H25.")}`,
  ex: [{ x: "Combien de ventes ont été faites à Nantes ?", sol: '=NB.SI(B2:B25;"Nantes")', aide: "La ville est en colonne B." },
    { x: "Quel est le CA total d'Inès ?", sol: '=SOMME.SI(E2:E25;"Inès";H2:H25)', aide: "Cherche dans E (vendeur), additionne H." },
    { x: "Combien de ventes dépassent 2 000 € de CA ?", sol: '=NB.SI(H2:H25;">2000")', aide: 'Le critère s\'écrit ">2000", avec les guillemets.' }],
  q: [["Dans SOMME.SI, à quoi sert le troisième argument ?", ["C'est la condition", "C'est la plage à additionner", "C'est le nombre de décimales"], 1, "Plage du critère, critère, puis plage à additionner."]] },
{ id: "xl5", t: "Croiser plusieurs conditions", d: 20,
  p: "Un reporting croise presque toujours deux axes : la ville et la catégorie, le vendeur et le mois.",
  c: `<p>Avec <code>.ENS</code>, tu ajoutes autant de couples « plage ; critère » que tu veux, et <b>toutes</b> les conditions doivent être vraies.</p>
${tab(["Formule", "Lecture"], ['<code>=NB.SI.ENS(B2:B25;"Paris";E2:E25;"Léa")</code>', "Ventes de Léa à Paris"], ['<code>=SOMME.SI.ENS(H2:H25;B2:B25;"Paris";D2:D25;"Écran")</code>', "CA des écrans à Paris"])}
${cle("Attention à l'ordre : dans SOMME.SI.ENS, la plage à additionner passe en premier. C'est l'inverse de SOMME.SI.")}`,
  ex: [{ x: "Quel CA Karim a-t-il fait à Lille ?", sol: '=SOMME.SI.ENS(H2:H25;E2:E25;"Karim";B2:B25;"Lille")', aide: "D'abord H2:H25, puis les couples vendeur et ville." },
    { x: "Combien de ventes d'accessoires portent sur 10 unités ou plus ?", sol: '=NB.SI.ENS(D2:D25;"Accessoire";F2:F25;">=10")', aide: 'Deuxième critère : F2:F25 et ">=10".' }],
  q: [["Quelle est la première plage de SOMME.SI.ENS ?", ["Celle du premier critère", "Celle à additionner", "Celle des dates"], 1, "La plage à additionner, puis les critères."],
    ["Avec NB.SI.ENS, une ligne est comptée si…", ["une condition au moins est vraie", "toutes les conditions sont vraies", "la première est vraie"], 1, "C'est un ET logique."]] },
{ id: "xl6", t: "Faire décider le tableur", d: 20,
  p: "Une règle de gestion (« prime si… », « à relancer si… ») devient une formule. C'est aussi ce qu'un product owner écrit dans ses critères d'acceptation.",
  c: `${tab(["Formule", "Lecture"], ['<code>=SI(H2>1000;"Grosse";"Normale")</code>', "Si vrai, premier texte ; sinon le second"], ['<code>=SI(ET(a;b);"Oui";"Non")</code>', "Les deux doivent être vraies"], ['<code>=SI(OU(a;b);"Oui";"Non")</code>', "Une seule suffit"], ['<code>=SI(H2>3000;"A";SI(H2>1000;"B";"C"))</code>', "Trois niveaux, un SI dans l'autre"])}
${cle("Quand tu enchaînes des seuils, commence par le plus haut. Sinon une vente à 5 000 € s'arrête au premier test « > 1000 ».")}`,
  ex: [{ x: 'Écris "Prime" quand la vente dépasse 1 500 €, sinon "Non".', sol: '=SI(H2>1500;"Prime";"Non")', tirer: 1, aide: "Trois arguments : le test, le texte si vrai, le texte si faux." },
    { x: 'Écris "Prioritaire" si la catégorie est Ordinateur ET la quantité au moins 5, sinon "Standard".', sol: '=SI(ET(D2="Ordinateur";F2>=5);"Prioritaire";"Standard")', tirer: 1, aide: 'Le test est ET(D2="Ordinateur";F2>=5).' }],
  q: [["=SI(OU(VRAI;FAUX);1;0) donne…", ["1", "0", "une erreur"], 0, "OU est vrai dès qu'une condition l'est."],
    ["Pour trois niveaux A > 3000, B > 1000, sinon C, quel test écrire en premier ?", ["> 1000", "> 3000", "peu importe"], 1, "Le seuil le plus haut d'abord."]] },
{ id: "xl7", t: "Relier deux tableaux avec RECHERCHEX", d: 20,
  p: "Les ventes sont dans un fichier, les coûts dans un autre. Les relier, c'est calculer une marge. C'est la version Excel d'une jointure SQL.",
  c: `<p>Le catalogue est à droite : produit en J, coût en K, fournisseur en L.</p>
${code('=RECHERCHEX(C2;$J$2:$J$9;$K$2:$K$9)')}
<p>Lecture : <b>je cherche C2</b>, <b>dans la colonne J</b>, <b>et je rapporte la colonne K</b>.</p>
<p>Un quatrième argument prévoit le cas « introuvable » : <code>=RECHERCHEX(C2;$J$2:$J$9;$K$2:$K$9;"Absent")</code>. Dans les anciens fichiers, tu verras <code>RECHERCHEV</code> : elle ne cherche que dans la première colonne et compte les colonnes à la main.</p>
${cle("Bloque les plages du catalogue avec des $, sinon elles glissent en recopiant.")}`,
  ex: [{ x: "Pour chaque vente, rapporte le coût unitaire du produit.", sol: "=RECHERCHEX(C2;$J$2:$J$9;$K$2:$K$9)", tirer: 1, aide: "Cherche C2 dans $J$2:$J$9, rapporte $K$2:$K$9." },
    { x: "Calcule maintenant la marge de chaque vente : CA moins quantité × coût.", sol: "=H2-F2*RECHERCHEX(C2;$J$2:$J$9;$K$2:$K$9)", tirer: 1, aide: "Réutilise ta formule précédente à la place du coût." }],
  q: [["Quel est l'équivalent SQL de RECHERCHEX ?", ["ORDER BY", "JOIN", "COUNT"], 1, "On relie deux tables par une colonne commune."],
    ["Quel avantage de RECHERCHEX sur RECHERCHEV ?", ["Elle peut chercher dans n'importe quelle colonne", "Elle est plus courte", "Elle trie les données"], 0, "Et elle ne casse pas quand on insère une colonne."]] },
{ id: "xl8", t: "Faire parler les dates", d: 15,
  p: "« Ce mois-ci par rapport au mois dernier » : presque tous les indicateurs de pilotage ont une période.",
  c: `<p>Une date est un nombre de jours déguisé. C'est pour ça qu'on peut soustraire deux dates et obtenir un délai.</p>
${tab(["Formule", "Résultat pour le 02/02/2026"], ["<code>=MOIS(A2)</code>", "2"], ["<code>=ANNEE(A2)</code>", "2026"], ["<code>=JOURSEM(A2;2)</code>", "1, donc lundi"], ["<code>=A25-A2</code>", "Le nombre de jours entre les deux dates"])}
<p>L'évolution se calcule toujours de la même façon : <code>(nouveau - ancien) / ancien</code>.</p>
${cle("Une vraie date s'aligne à droite dans sa cellule. Alignée à gauche, c'est du texte et les calculs échouent.")}`,
  ex: [{ x: "Extrais le numéro du mois de chaque vente.", sol: "=MOIS(A2)", tirer: 1, aide: "Une seule fonction, sur A2." },
    { x: "Combien de jours séparent la première vente (A2) de la dernière (A25) ?", sol: "=A25-A2", aide: "La plus récente moins la plus ancienne." }],
  q: [["Le CA passe de 8 000 à 10 000 €. Évolution ?", ["+20 %", "+25 %", "+2 %"], 1, "2 000 / 8 000 = 25 %. On divise par l'ancienne valeur."]] },
{ id: "xl9", t: "Nettoyer un fichier sale", d: 20,
  p: "Un export réel arrive avec des espaces en trop et des majuscules au hasard. « paris » et « Paris  » deviennent alors deux villes différentes.",
  c: `${tab(["Formule", "Effet"], ['<code>=SUPPRESPACE("  Paris ")</code>', "Paris"], ['<code>=NOMPROPRE("paris")</code>', "Paris"], ['<code>=MAJUSCULE("paris")</code>', "PARIS"], ['<code>=GAUCHE("PRD-014";3)</code>', "PRD"], ['<code>=B2&" / "&D2</code>', "Colle deux textes"], ['<code>=SIERREUR(formule;"À vérifier")</code>', "Remplace une erreur par un texte"])}
<p>L'ordre de travail : supprimer les espaces, uniformiser la casse, retirer les doublons (Données, Supprimer les doublons), puis vérifier le nombre de lignes.</p>
${cle("Garde toujours l'original intact, et nettoie dans une copie ou une nouvelle colonne.")}`,
  ex: [{ x: "Fabrique un code pour chaque vente : les 3 premières lettres de la ville en majuscules (PAR, NAN…).", sol: "=MAJUSCULE(GAUCHE(B2;3))", tirer: 1, aide: "GAUCHE(B2;3), puis MAJUSCULE autour." },
    { x: 'Écris « Ville / Catégorie » pour chaque vente, par exemple « Paris / Ordinateur ».', sol: '=B2&" / "&D2', tirer: 1, aide: "Le & colle les textes, sans oublier les espaces autour du /." }],
  q: [["Un tableau croisé affiche deux lignes « Paris ». Que vérifies-tu d'abord ?", ["Un espace invisible en fin de texte", "La version d'Excel", "La couleur des cellules"], 0, "SUPPRESPACE règle le cas le plus fréquent."]] },
{ id: "xl10", t: "Le tableau croisé dynamique", d: 25,
  p: "C'est un classique des entretiens d'assistante chef de projet et de data analyst. Il résume des milliers de lignes en quelques clics.",
  c: `<p>Dans Excel : clique dans ton tableau, puis <b>Insertion</b>, <b>Tableau croisé dynamique</b>. Ensuite tu glisses des champs dans quatre zones.</p>
${tab(["Zone", "Ce que tu y mets"], ["Lignes", "Ce que tu veux comparer : les villes"], ["Colonnes", "Un second axe : les catégories"], ["Valeurs", "Le chiffre à calculer : somme du CA"], ["Filtres", "Ce que tu veux isoler : un vendeur"])}
<p>Traduis d'abord la question. « Quel CA <u>par vendeur</u> et <u>par catégorie</u> ? » : ce qui suit « par » va en lignes et en colonnes.</p>
${cle("Après une modification des données, pense à Actualiser : le tableau croisé ne se met pas à jour tout seul.")}`,
  ex: [{ tcd: "Construis le tableau qui répond à : quel est le CA par vendeur et par catégorie ?", but: { l: "Vendeur", c: "Catégorie", v: "CA", f: "Somme" }, aide: "Vendeur en lignes, Catégorie en colonnes, CA en somme." },
    { tcd: "Et maintenant : combien de ventes par ville (sans deuxième axe) ?", but: { l: "Ville", c: "", v: "CA", f: "Nombre" }, aide: "Ville en lignes, aucune colonne, et Nombre à la place de Somme." }],
  q: [["« Nombre moyen d'unités par mois » : que mets-tu en Valeurs ?", ["Moyenne de la quantité", "Somme du CA", "Le mois"], 0, "Le mois va en lignes, la quantité en valeurs, avec Moyenne."],
    ["Tu corriges une vente et le tableau croisé ne bouge pas. Pourquoi ?", ["Il est cassé", "Il faut l'actualiser", "Il faut le recréer"], 1, "Clic droit, Actualiser."]] },
{ id: "xl11", t: "Ton tableau de bord", d: 30,
  p: "C'est la pièce que tu montres en entretien : une page, trois chiffres, trois graphiques, une conclusion.",
  c: `<p>Assemble tout ce que tu sais dans un vrai classeur. Recopie le tableau d'entraînement avec le bouton « Copier les données », puis colle-le dans Excel, WPS ou Google Sheets.</p>
<ol><li>Une ligne de <b>trois chiffres clés</b> : CA total, nombre de ventes, panier moyen.</li><li>Une <b>courbe</b> du CA par mois.</li><li>Des <b>barres</b> du CA par ville, triées de la plus grande à la plus petite.</li><li>Des <b>barres</b> de la marge par catégorie.</li><li>Une <b>phrase de conclusion</b> en haut, comme en réunion.</li></ol>
${cle("Le titre d'un graphique dit ce qu'il faut comprendre : « Toulouse porte le CA du trimestre », pas « CA par ville ».")}`,
  ex: [{ o: "Écris la phrase de conclusion de ton tableau de bord : le constat, le chiffre qui le prouve, et ce que tu recommandes.", min: 60, attendus: ["Un constat clair en premier", "Un chiffre précis tiré du tableau", "Une recommandation ou une question à creuser", "Pas plus de trois phrases"] }],
  q: [["Quel graphique pour l'évolution du CA sur 12 mois ?", ["Un camembert", "Une courbe", "Un nuage de points"], 1, "Le temps se lit de gauche à droite sur une courbe."],
    ["Que mettre tout en haut du tableau de bord ?", ["Le détail des ventes", "Les chiffres clés et la conclusion", "Les formules utilisées"], 1, "On lit d'abord la réponse, le détail ensuite."]] }
]});
