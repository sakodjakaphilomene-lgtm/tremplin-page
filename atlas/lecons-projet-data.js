module_({ id: "projet", nom: "Gestion de projet", but: "Parler et travailler comme une assistante chef de projet ou une PO",
  preuve: "Un backlog complet pour un de tes projets, avec 2 sprints et une fiche projet d'une page.",
  cv: "Gestion de projet agile : backlog, user stories, critères d'acceptation, priorisation, suivi des risques.",
  liens: [["Le Guide Scrum officiel", "https://scrumguides.org"], ["Jira, version gratuite", "https://www.atlassian.com/fr/software/jira/free"]],
  lecons: [
{ id: "gp1", t: "Qui fait quoi dans un projet", d: 15,
  p: "Un recruteur te demandera la différence entre chef de projet, product owner et business analyst. Trois phrases claires suffisent.",
  c: `${tab(["Rôle", "Sa question"], ["Chef de projet", "Est-ce qu'on livre à temps, dans le budget ?"], ["Product owner", "Est-ce qu'on construit la bonne chose ?"], ["Business analyst", "De quoi le métier a-t-il vraiment besoin ?"], ["Équipe de développement", "Comment le construire proprement ?"], ["MOA et MOE", "Celui qui commande, celui qui réalise"])}
<p>Tout projet tient dans un triangle : <b>périmètre, délai, coût</b>. Si on touche à un côté, un autre bouge.</p>
${cle("Cycle en V : on fixe tout au début. Agile : on livre par petits morceaux et on ajuste.")}`,
  ex: [{ o: "Présente-toi en 4 phrases pour un poste d'assistante chef de projet : ta formation, un projet où tu as organisé quelque chose, ce que tu sais faire, ce que tu cherches.", min: 120, attendus: ["Un exemple concret, pas seulement des qualités", "Un résultat ou un livrable", "Le vocabulaire du métier (besoin, planning, livraison)", "Une fin tournée vers le poste"] }],
  q: [["Le client ajoute 5 fonctionnalités sans changer la date. Que dis-tu ?", ["D'accord, on fera au mieux", "Il faut retirer autre chose, décaler ou ajouter des moyens", "Non, c'est impossible"], 1, "C'est le triangle périmètre, délai, coût."],
    ["Qui décide des priorités du produit en Scrum ?", ["Le product owner", "Le Scrum Master", "Le développeur le plus ancien"], 0, "Il est responsable de la valeur du produit."]] },
{ id: "gp2", t: "Scrum en une page", d: 20,
  p: "La majorité des équipes numériques s'en inspirent. Connaître les mots exacts montre que tu sauras t'intégrer.",
  c: `<p>Un <b>sprint</b> dure un mois au maximum, souvent deux semaines. À la fin, quelque chose fonctionne.</p>
${tab(["Moment", "Pour quoi faire"], ["Sprint Planning", "Choisir l'objectif et ce qu'on prend"], ["Daily Scrum, 15 min", "S'ajuster chaque jour vers l'objectif"], ["Sprint Review", "Montrer le résultat et recueillir les retours"], ["Sprint Retrospective", "Améliorer la façon de travailler"])}
<p>Trois responsabilités : <b>Product Owner</b>, <b>Scrum Master</b>, <b>Developers</b>. Trois artefacts : <b>Product Backlog</b>, <b>Sprint Backlog</b>, <b>Increment</b>.</p>
${cle("Le Daily n'est pas un compte rendu au chef : c'est l'équipe qui se coordonne.")}`,
  ex: [{ o: "Ton équipe finit toujours ses sprints avec la moitié des tâches non terminées. Que proposes-tu, et à quel moment Scrum en parles-tu ?", min: 60, attendus: ["En parler à la rétrospective", "Prendre moins au Sprint Planning", "Découper les tâches plus finement", "Regarder la cause : interruptions, dépendances, estimation"] }],
  q: [["Où montre-t-on le produit aux utilisateurs ?", ["Au Daily", "À la Sprint Review", "À la rétrospective"], 1, "La rétrospective parle de l'équipe, la review parle du produit."],
    ["Combien de temps dure le Daily ?", ["15 minutes", "1 heure", "Le temps qu'il faut"], 0, "15 minutes au maximum."]] },
{ id: "gp3", t: "Écrire une user story", d: 20,
  p: "C'est le document que tu écriras le plus souvent comme PO ou business analyst.",
  c: `<p>Le modèle : <b>En tant que</b> [qui], <b>je veux</b> [quoi] <b>afin de</b> [pourquoi].</p>
<p>« En tant que cliente, je veux recevoir un e-mail de confirmation afin d'être sûre que ma commande est prise en compte. »</p>
<p>Les <b>critères d'acceptation</b> disent quand c'est fini. On les écrit souvent ainsi :</p>
${code("Étant donné que ma commande est payée\nQuand le paiement est validé\nAlors je reçois un e-mail en moins de 5 minutes\nEt il contient le numéro de commande")}
${cle("Une bonne story se teste. « L'écran doit être ergonomique » ne se teste pas.")}`,
  ex: [{ o: "Prends un de tes projets. Écris une user story et trois critères d'acceptation, dont un cas d'erreur.", min: 120, attendus: ["Un rôle précis, pas « un utilisateur » vague", "Un vrai « afin de »", "Des critères vérifiables par oui ou non", "Un cas d'erreur"] }],
  q: [["Quel critère est bien écrit ?", ["La page est rapide", "La page s'affiche en moins de 2 secondes", "La page est moderne"], 1, "On peut le mesurer."]] },
{ id: "gp4", t: "Choisir quoi faire en premier", d: 15,
  p: "Tout est toujours urgent. Le métier consiste à choisir, et à savoir expliquer pourquoi.",
  c: `${tab(["MoSCoW", "Sens"], ["Must", "Sans ça, on ne livre pas"], ["Should", "Important, mais on peut s'en passer une version"], ["Could", "Un plus, s'il reste du temps"], ["Won't", "Pas cette fois, et on l'écrit"])}
<p>Autre outil simple : croiser <b>valeur</b> et <b>effort</b>. On commence par forte valeur et petit effort.</p>
${cle("Si tout est Must, rien n'est priorisé. Force-toi à remplir la ligne Won't.")}`,
  ex: [{ o: "Pour une application de réservation de salles : réserver, annuler, notification, mode sombre, statistiques, connexion. Classe ces 6 fonctions en MoSCoW et justifie les Must.", min: 100, attendus: ["Réserver et se connecter en Must", "Au moins un Won't assumé", "Une justification par la valeur pour l'utilisateur", "Le mode sombre n'est pas un Must"] }],
  q: [["À quoi sert « Won't » ?", ["À dire non clairement pour cette version", "À lister les bugs", "À punir les mauvaises idées"], 0, "Cela évite que le sujet revienne à chaque réunion."]] },
{ id: "gp5", t: "Planning et risques", d: 20,
  p: "Suivre un planning et alerter tôt, c'est la mission quotidienne d'une assistante chef de projet.",
  c: `<p>Un planning (diagramme de Gantt) montre les tâches, leur durée et leurs <b>dépendances</b>. Le <b>chemin critique</b> est la suite de tâches qui, si elles glissent, décalent la date de fin.</p>
<p>Un risque se note sur deux axes : <b>probabilité × impact</b>, de 1 à 5. Chaque risque a une action et un responsable.</p>
${tab(["Risque", "P", "I", "Score", "Action"], ["Le développeur clé absent", "2", "5", "10", "Documenter, former un second"], ["Maquettes en retard", "4", "3", "12", "Valider par lots dès lundi"])}
${cle("Annoncer un retard tôt, avec une solution, est une qualité. Le cacher est une faute.")}`,
  ex: [{ n: "Tâches : A dure 3 jours. B (5 jours) et C (2 jours) commencent après A. D (4 jours) commence quand B et C sont finies. En combien de jours finit le projet ?", rep: 12, aide: "Suis le chemin le plus long : A, puis B, puis D." },
    { n: "Dans ce projet, de combien de jours C peut-elle glisser sans décaler la fin ?", rep: 3, aide: "B dure 5 jours, C en dure 2." }],
  q: [["Une tâche du chemin critique prend 2 jours de retard. Conséquence ?", ["Aucune", "La fin du projet recule de 2 jours", "Cela dépend du budget"], 1, "C'est la définition du chemin critique."]] },
{ id: "gp6", t: "Du besoin à la recette", d: 20,
  p: "Cahier des charges, spécifications, recette : ces mots sont dans presque toutes les offres AMOA et chef de projet.",
  c: `<ol><li><b>Recueil du besoin</b> : entretiens, observation. On note le problème, pas la solution.</li><li><b>Cahier des charges</b> : contexte, objectifs, périmètre, contraintes, délais.</li><li><b>Spécifications</b> : ce que fait chaque écran, règle par règle.</li><li><b>Recette</b> (UAT) : le métier vérifie avec un cahier de tests.</li><li><b>Mise en production</b> et accompagnement.</li></ol>
<p>Un test de recette a toujours : des étapes, un <b>résultat attendu</b>, un <b>résultat obtenu</b>, un statut.</p>
${cle("Quand on te demande une solution (« il faut un bouton »), demande « pour faire quoi ? ». Le vrai besoin est derrière.")}`,
  ex: [{ o: "Rédige deux cas de test pour un formulaire de connexion : un qui réussit, un qui échoue. Donne étapes et résultat attendu.", min: 100, attendus: ["Des étapes numérotées", "Des données de test précises", "Un résultat attendu vérifiable", "Un message d'erreur qui ne dit pas si c'est l'e-mail ou le mot de passe"] }],
  q: [["Qui valide la recette ?", ["Le développeur", "Le métier ou le client", "L'hébergeur"], 1, "Celui qui a exprimé le besoin vérifie qu'il est couvert."]] }
]});
module_({ id: "data", nom: "Data et Power BI", but: "Passer de tables brutes à un rapport qui fait décider",
  preuve: "Un tableau de bord Power BI publié, avec un modèle en étoile et 3 mesures.",
  cv: "Power BI : préparation Power Query, modèle en étoile, mesures DAX, conception de tableaux de bord.",
  liens: [["Microsoft Learn, parcours Power BI gratuit", "https://learn.microsoft.com/fr-fr/training/powerplatform/power-bi"]],
  lecons: [
{ id: "da1", t: "Choisir un bon indicateur", d: 15,
  p: "Avant le graphique, il y a la question : quelle décision ce chiffre va-t-il aider à prendre ?",
  c: `<p>Un bon KPI est <b>lié à un objectif</b>, <b>calculable</b> chaque semaine, <b>compris</b> de tous et <b>déclenche une action</b>.</p>
${tab(["Vague", "Utile"], ["Nombre de visites", "Taux de conversion : commandes / visites"], ["CA total", "CA par rapport à l'objectif du mois"], ["Nombre de tickets", "Part des tickets résolus en moins de 24 h"])}
${cle("Un taux a toujours deux morceaux. Écris la définition exacte, sinon deux équipes calculeront deux chiffres différents.")}`,
  ex: [{ n: "Un site a 4 000 visites et 130 commandes. Quel est le taux de conversion, en % (une décimale) ?", rep: 3.3, tol: 0.05, aide: "130 divisé par 4 000, fois 100." },
    { n: "Objectif du mois : 50 000 €. Réalisé : 43 500 €. Quel pourcentage de l'objectif est atteint ?", rep: 87, tol: 0.05, aide: "Réalisé divisé par objectif, fois 100." }],
  q: [["Quel chiffre pousse le plus à agir ?", ["1 200 abonnés", "8 % des abonnés partent chaque mois", "Un site très visité"], 1, "On sait quoi améliorer, et on peut suivre l'effet."]] },
{ id: "da2", t: "Le bon graphique", d: 15,
  p: "Un mauvais graphique fait douter d'une bonne analyse. Le choix dépend seulement de ce que tu veux montrer.",
  c: `${tab(["Tu veux montrer", "Prends"], ["Une évolution dans le temps", "Une courbe"], ["Une comparaison", "Des barres triées"], ["Une part d'un tout", "Des barres empilées, ou un anneau à 2 ou 3 parts"], ["Un lien entre deux mesures", "Un nuage de points"], ["Un chiffre clé", "Le chiffre, en grand, avec son évolution"])}
${cle("Pour des barres, l'axe part de zéro. Sinon un écart de 2 % ressemble à un écart de 50 %.")}`,
  ex: [{ o: "Regarde le dernier graphique que tu as vu (cours, article, application). Que montre-t-il, et que changerais-tu pour qu'on comprenne en 5 secondes ?", min: 60, attendus: ["Le message principal en une phrase", "Le type de graphique est-il adapté ?", "Un titre qui conclut", "Moins de couleurs, moins d'étiquettes"] }],
  q: [["Comparer le CA de 12 villes :", ["Un camembert", "Des barres triées", "Une courbe"], 1, "L'œil compare bien des longueurs, mal des angles."],
    ["Montrer le CA mois par mois sur 2 ans :", ["Une courbe", "Des barres triées par valeur", "Un anneau"], 0, "Trier par valeur casserait l'ordre du temps."]] },
{ id: "da3", t: "Le modèle en étoile", d: 20,
  p: "La première cause de chiffres faux dans Power BI est un mauvais modèle, pas une mauvaise formule.",
  c: `<p>Au centre, une table de <b>faits</b> : ce qui se passe, avec des nombres (les ventes). Autour, des tables de <b>dimensions</b> : ce qui décrit (clients, produits, calendrier).</p>
${tab(["Table", "Type", "Exemple de colonnes"], ["ventes", "Faits", "date, client_id, produit_id, quantite"], ["clients", "Dimension", "id, nom, ville, segment"], ["produits", "Dimension", "id, nom, categorie, prix"], ["calendrier", "Dimension", "date, mois, trimestre, année"])}
<p>Les relations vont de la dimension (<b>1</b>) vers les faits (<b>plusieurs</b>). Tu connais déjà ça : ce sont tes clés primaires et étrangères.</p>
${cle("On filtre par les dimensions, on calcule sur les faits.")}`,
  ex: [{ o: "Dessine en mots le modèle en étoile d'une bibliothèque : quelle est la table de faits, quelles sont les 3 ou 4 dimensions, avec leurs colonnes ?", min: 100, attendus: ["Les emprunts comme table de faits", "Livres, abonnés, calendrier en dimensions", "Une clé dans chaque dimension", "Une mesure : nombre d'emprunts, durée, retards"] }],
  q: [["« Nombre d'unités vendues » va dans…", ["une dimension", "la table de faits", "le calendrier"], 1, "C'est une mesure d'un événement."]] },
{ id: "da4", t: "Nettoyer avec Power Query", d: 20,
  p: "Power Query est dans Excel et dans Power BI. Il enregistre chaque étape de nettoyage : le mois suivant, tu cliques sur Actualiser et tout se refait.",
  c: `<p>Dans Excel : <b>Données</b>, <b>Obtenir des données</b>. Les gestes de base :</p>
<ol><li>Vérifier le <b>type</b> de chaque colonne (date, nombre, texte).</li><li>Supprimer les colonnes et les lignes inutiles.</li><li>Remplacer les valeurs, supprimer les espaces.</li><li><b>Dépivoter</b> : transformer des colonnes janvier, février, mars en deux colonnes « mois » et « valeur ».</li><li><b>Fusionner</b> deux requêtes : c'est une jointure.</li></ol>
${cle("Un fichier avec un mois par colonne se lit bien, mais s'analyse mal. Dépivoter est le réflexe à avoir.")}`,
  ex: [{ n: "Un tableau a 5 villes en lignes et 12 mois en colonnes. Combien de lignes obtiens-tu après l'avoir dépivoté ?", rep: 60, aide: "Une ligne par ville et par mois." }],
  q: [["« Fusionner » dans Power Query correspond à…", ["UNION", "JOIN", "GROUP BY"], 1, "« Ajouter » correspond à UNION : on empile."],
    ["Quel est l'intérêt par rapport à un nettoyage à la main ?", ["C'est plus joli", "Les étapes se rejouent toutes seules", "Le fichier est plus petit"], 1, "Un clic sur Actualiser suffit."]] },
{ id: "da5", t: "Tes premières mesures DAX", d: 25,
  p: "DAX est le langage de calcul de Power BI. Cinq fonctions couvrent la plupart des besoins d'un débutant.",
  c: `${code("CA = SUMX(ventes, ventes[quantite] * RELATED(produits[prix]))\n\nNb ventes = COUNTROWS(ventes)\n\nPanier moyen = DIVIDE([CA], [Nb ventes])\n\nCA Paris = CALCULATE([CA], clients[ville] = \"Paris\")\n\nPart du total = DIVIDE([CA], CALCULATE([CA], ALL(ventes)))")}
<p><code>CALCULATE</code> est la plus importante : elle refait un calcul en <b>changeant le filtre</b>. C'est le SOMME.SI de Power BI.</p>
${cle("Utilise DIVIDE et pas / : elle gère la division par zéro toute seule.")}`,
  ex: [{ o: "Écris une mesure DAX qui calcule le CA des ordinateurs, puis une autre qui donne leur part dans le CA total.", min: 60, attendus: ['CALCULATE([CA], produits[categorie] = "Ordinateur")', "DIVIDE pour la part", "Le total sans filtre avec ALL", "Des noms de mesures clairs"] }],
  q: [["Que fait CALCULATE ?", ["Une addition", "Un calcul avec un filtre modifié", "Un tri"], 1, "C'est la clé de DAX."],
    ["Une mesure est calculée…", ["une fois, à l'import", "selon les filtres de la page, à la demande", "seulement la nuit"], 1, "C'est ce qui la distingue d'une colonne calculée."]] },
{ id: "da6", t: "Raconter avec des données", d: 20,
  p: "La différence entre « elle sait faire des graphiques » et « elle nous aide à décider ».",
  c: `<p>Une présentation de résultats en quatre temps :</p>
<ol><li><b>La réponse</b> d'abord : « Toulouse est première, mais avec deux clients seulement. »</li><li><b>La preuve</b> : un chiffre, un graphique.</li><li><b>La limite</b> : ce que les données ne disent pas.</li><li><b>La suite</b> : ce que tu proposes.</li></ol>
${cle("Corrélation n'est pas cause. Les glaces et les coups de soleil montent ensemble : c'est l'été qui explique les deux.")}`,
  ex: [{ o: "Avec les ventes d'entraînement (reviens dans le module Excel si besoin), prépare un message de 5 phrases pour la directrice commerciale, en suivant les quatre temps.", min: 150, attendus: ["La conclusion en première phrase", "Un chiffre exact", "Une limite : seulement 3 mois, 24 ventes", "Une proposition concrète"] }],
  q: [["Le CA a monté juste après une nouvelle page d'accueil. Que peux-tu affirmer ?", ["La page a fait monter le CA", "Les deux se suivent, il faut vérifier la cause", "Rien d'utile"], 1, "Un test ou une comparaison dirait si la page y est pour quelque chose."]] }
]});
