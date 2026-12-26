module_({ id: "analyse", nom: "Analyse métier", but: "Transformer une demande floue en besoin clair, puis en livraison qui marche",
  preuve: "Un cahier des charges de 3 pages avec processus, règles de gestion et plan de recette.",
  cv: "Analyse fonctionnelle : recueil du besoin, modélisation de processus, cahier des charges, plan de recette.",
  liens: [["Dessiner un processus gratuitement avec draw.io", "https://app.diagrams.net/"]],
  lecons: [
{ id: "b1", t: "Trouver le vrai besoin", d: 20,
  p: "Le responsable de la boutique dit : « Il me faut une appli mobile. » En réalité, il perd des commandes prises au téléphone. Ton métier commence dans cet écart.",
  c: `<p>On te donne une <b>solution</b>, tu cherches le <b>problème</b>. Quatre questions suffisent souvent :</p>
<ul><li>Raconte-moi la dernière fois que c'est arrivé.</li><li>Combien de fois par semaine ? Combien ça coûte ?</li><li>Comment faites-vous aujourd'hui, et qu'est-ce qui marche déjà ?</li><li>À quoi verra-t-on que c'est réussi ?</li></ul>
<p>Termine en reformulant : « Si je comprends bien… ». La personne corrige, et vous êtes d'accord.</p>
${cle("Un besoin s'écrit sans nommer de solution : « ne plus perdre de commande téléphonique », pas « une appli ».")}`,
  ex: [{ o: "La comptable dit : « Il nous faut un nouveau logiciel, Excel c'est l'enfer. » Écris 5 questions ouvertes, puis une hypothèse de besoin reformulée.", min: 150, attendus: ["Les questions commencent par comment, quand, combien, raconte", "Au moins une question sur la fréquence ou le coût", "Aucune question ne souffle la réponse", "Le besoin reformulé ne cite pas de logiciel"] }],
  q: [["« Je veux un bouton d'export PDF. » Ta première réaction ?", ["Je l'ajoute au backlog", "Je demande ce qui est fait de ce PDF ensuite", "Je refuse"], 1, "Le PDF sert peut-être à recopier des chiffres ailleurs."]] },
{ id: "b2", t: "Dessiner un processus", d: 25,
  p: "Avant d'informatiser une pagaille, on la dessine. Le schéma montre où ça attend, où ça double et qui décide.",
  c: `<p>Les bases de la notation <b>BPMN</b> :</p>
${tab(["Forme", "Sens"], ["Cercle fin, puis cercle épais", "Début, puis fin"], ["Rectangle arrondi", "Une tâche : verbe et objet, « Valider la commande »"], ["Losange", "Une décision, avec une question"], ["Couloir horizontal", "Qui fait quoi"])}
<p>Dessine d'abord <b>l'existant</b>, tel qu'il se passe vraiment, puis <b>la cible</b>. L'écart entre les deux, c'est ton projet.</p>
${cle("Cherche les flèches qui changent de couloir : c'est là que les informations se perdent.")}`,
  ex: [{ o: "Décris en étapes numérotées le retour d'un produit cassé à la boutique : qui fait quoi, les décisions, la fin. Puis marque les 2 étapes à améliorer.", min: 200, attendus: ["Chaque étape a un acteur", "Au moins une décision avec ses deux sorties", "Un début et une fin clairs", "Deux points de friction expliqués"] }],
  q: [["Que représente un losange ?", ["Une tâche", "Une décision", "Un document"], 1, "Il pose une question et a plusieurs sorties."]] },
{ id: "b3", t: "Règles de gestion et cahier des charges", d: 30,
  p: "« Livraison offerte pour les grosses commandes. » Grosse, c'est combien ? Avant ou après la remise ? Un développeur a besoin d'une réponse.",
  c: `<p>Une <b>règle de gestion</b> est précise et testable :</p>
${code('RG-04  La livraison est offerte si le total TTC, remise déduite,\n       est supérieur ou égal à 100 €.')}
<p>Un cahier des charges court tient en six parties : contexte et objectif, utilisateurs, périmètre (<b>et ce qui est exclu</b>), fonctionnalités et règles, contraintes (budget, délai, RGPD, accessibilité), critères de réussite.</p>
${cle("Numérote tes règles. En réunion, « la RG-04 » évite dix minutes de malentendu.")}`,
  ex: [{ o: "Réécris en règles de gestion testables : « Un bon client a une remise, sauf en promo, et on ne peut pas commander trop. » Invente des valeurs et signale-les comme à valider.", min: 150, attendus: ["Des règles numérotées, une idée par règle", "Des seuils chiffrés", "Le cas limite est traité (égal au seuil)", "Les valeurs inventées sont marquées à valider"] }, { j: "Code la RG-04 : livraisonOfferte(total, remise) renvoie true si le total moins la remise est supérieur ou égal à 100.", dep: "function livraisonOfferte(total, remise) {\n  \n}", sol: "function livraisonOfferte(total, remise) {\n  return total - remise >= 100;\n}\nconsole.log(livraisonOfferte(110, 10));", test: "verifier(livraisonOfferte(110,10)===true,'110 moins 10 font 100 : la livraison est offerte');verifier(livraisonOfferte(105,10)===false,'105 moins 10 font 95 : pas offerte');", aide: "Attention au cas égal : >= et non >." }],
  q: [["À quoi sert la partie « hors périmètre » ?", ["À faire plus long", "À éviter les demandes qui s'ajoutent sans fin", "À lister les bugs"], 1, "Ce qui n'est pas écrit comme exclu sera réclamé."]] },
{ id: "b4", t: "La recette : prouver que ça marche", d: 25,
  p: "La recette est le moment où le client dit oui ou non. Un bon plan de test évite les « ce n'est pas ce que j'avais demandé ».",
  c: `${tab(["Cas", "Étapes", "Résultat attendu"], ["Total de 100 € pile", "Ajouter 100 € d'articles, ouvrir le panier", "Livraison : 0 €"], ["Total de 99,99 €", "Même chemin", "Livraison : 5,90 €"])}
<p>Pour chaque règle, prévois : le cas normal, <b>la limite</b>, l'erreur. Classe ensuite les anomalies : <b>bloquante</b> (on ne livre pas), <b>majeure</b> (gênante, contournable), <b>mineure</b>.</p>
${cle("Un bon ticket d'anomalie : les étapes, le résultat obtenu, le résultat attendu, une capture. Rien d'autre à deviner.")}`,
  ex: [{ o: "Écris 4 cas de test pour « le mot de passe doit contenir au moins 12 caractères », avec étapes et résultat attendu.", min: 150, attendus: ["Un cas à 12 caractères exactement", "Un cas à 11", "Un cas vide ou avec des espaces", "Chaque cas a un résultat attendu précis"] }, { n: "Règle : quantité entre 1 et 10. Combien de valeurs testes-tu au minimum pour couvrir juste autour et sur les deux limites (0, 1, 10, 11) ?", rep: 4, aide: "Compte les valeurs citées." }],
  q: [["Le paiement échoue une fois sur deux. Quelle gravité ?", ["Mineure", "Majeure", "Bloquante"], 2, "On ne met pas en ligne une boutique qui n'encaisse pas."]] },
{ id: "b5", t: "Faire adopter le changement", d: 20,
  p: "L'outil est parfait, et personne ne l'utilise. C'est la fin la plus fréquente d'un projet informatique.",
  c: `<ul><li>Repère qui gagne, qui perd et qui décide. Rencontre d'abord ceux qui perdent quelque chose.</li><li>Trouve deux personnes volontaires dans l'équipe : on écoute un collègue avant un chef de projet.</li><li>Une formation courte sur <b>leurs</b> cas vaut mieux qu'un manuel.</li><li>Mesure l'usage à 1 semaine et à 1 mois, puis corrige.</li></ul>
<p>Pour défendre le projet, calcule son <b>gain</b> : temps gagné × nombre de personnes × coût horaire, à comparer au coût total.</p>
${cle("La résistance est une information. Derrière « avant c'était mieux », il y a souvent un cas oublié.")}`,
  ex: [{ n: "L'outil fait gagner 30 minutes par semaine à 8 personnes, à 25 € de l'heure, sur 46 semaines. Quel gain annuel en euros ?", rep: 4600, aide: "0,5 × 8 × 25 × 46" }, { o: "Écris le message qui annonce le nouvel outil à l'équipe de vente : 8 lignes maximum, dans leurs mots.", min: 120, attendus: ["Commence par ce que ça change pour eux", "Donne une date et la marche à suivre", "Dit à qui parler en cas de souci", "Aucun jargon technique"] }],
  q: [["Un vendeur refuse l'outil. Tu commences par…", ["En parler à son chef", "Lui demander de te montrer comment il travaille", "Refaire une formation"], 1, "Tu découvriras un cas que tu n'avais pas prévu."]] }
]});

module_({ id: "figma", nom: "Figma", but: "Maquetter et tester une idée avant de la développer",
  preuve: "Le prototype cliquable d'une appli, testé par 3 personnes, avec ce que tu as changé après.",
  cv: "Figma : maquettes, auto layout, composants, prototype interactif et test utilisateur.",
  liens: [["Figma, l'offre gratuite suffit pour tout le parcours", "https://www.figma.com/"], ["Aide officielle de Figma", "https://help.figma.com/"]],
  lecons: [
{ id: "f1", t: "Du papier à l'écran", d: 25,
  p: "Sur papier, une idée coûte 2 minutes. En code, 2 jours. Tu vas maquetter l'application de prise de rendez-vous d'un salon de coiffure.",
  c: `<ul><li>Dessine 3 versions du même écran sur papier, puis choisis.</li><li>Dans Figma, la touche <kbd>F</kbd> crée une <b>frame</b> : prends un format de téléphone.</li><li><kbd>R</kbd> rectangle, <kbd>T</kbd> texte, <kbd>Ctrl</kbd>+<kbd>D</kbd> duplique, <kbd>Maj</kbd>+<kbd>A</kbd> ajoute un auto layout.</li><li>Reste en gris, sans image ni couleur : on juge l'ordre et la clarté.</li></ul>
${cle("Un écran, une question : que doit faire la personne ici ? Si tu hésites, elle hésitera aussi.")}`,
  ex: [{ o: "Fais le wireframe de l'écran « choisir un créneau » dans Figma. Puis décris ici tes choix : ce qu'on voit en premier, le bouton principal, ce que tu as retiré.", min: 120, attendus: ["L'action principale est visible sans défiler", "Un seul bouton principal", "Un choix est justifié par le besoin de la cliente ou du client", "Un élément a été retiré, avec la raison"] }, { g: "Quelle touche crée une frame dans Figma ?", ok: /^[fa]$/i, sol: "F", aide: "L'initiale du mot." }],
  q: [["Pourquoi commencer en gris ?", ["Figma l'impose", "Pour parler de la structure, pas des goûts", "C'est plus joli"], 1, "Avec des couleurs, la réunion parle du bleu."]] },
{ id: "f2", t: "Auto layout : des écrans qui s'adaptent", d: 25,
  p: "Sans auto layout, allonger un texte casse tout. Avec, le bouton s'agrandit seul. C'est Flexbox, en version visuelle.",
  c: `${tab(["Figma", "CSS"], ["Auto layout horizontal", "<code>display: flex</code>"], ["Espacement entre éléments", "<code>gap</code>"], ["Marge intérieure", "<code>padding</code>"], ["Hug contents", "La taille du contenu"], ["Fill container", "<code>flex: 1</code>"])}
<p>Travaille avec une échelle d'espaces : 4, 8, 16, 24, 32. Pas de 13 ni de 27 : l'œil sent le désordre, et l'équipe de développement aussi.</p>
${cle("Teste chaque carte avec un texte court et un texte très long. Si elle casse, revois l'auto layout.")}`,
  ex: [{ o: "Construis la carte d'un créneau (heure, coiffeur ou coiffeuse, durée, prix, bouton) en auto layout. Décris ta structure : quelles boîtes, quelle direction, hug ou fill.", min: 120, attendus: ["Des auto layouts imbriqués avec leur direction", "Hug et fill utilisés à bon escient", "Des espaces pris dans l'échelle", "Testée avec un nom très long"] }],
  q: [["Un bouton doit grandir avec son texte. Tu choisis…", ["Fixed", "Hug contents", "Fill container"], 1, "Hug colle au contenu."]] },
{ id: "f3", t: "Composants et styles", d: 25,
  p: "Le client veut des boutons plus ronds. Avec des composants, tu changes une fois et 40 écrans suivent.",
  c: `<p><kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>K</kbd> transforme une sélection en <b>composant</b>. Ses copies s'appellent des <b>instances</b>. Les <b>variantes</b> regroupent ses états : normal, survolé, désactivé, en erreur.</p>
<p>Range aussi tes couleurs et tes textes en <b>styles</b> nommés par leur rôle : « texte/discret », pas « gris 3 ». C'est le début d'un <b>design system</b>.</p>
${cle("N'oublie pas les états tristes : vide, erreur, chargement. Ce sont eux que l'équipe de développement réclame la veille de la livraison.")}`,
  ex: [{ o: "Crée un mini design system : bouton (3 états), champ (normal et erreur), 4 couleurs et 3 styles de texte. Colle ici la liste des noms que tu as choisis.", min: 100, attendus: ["Des noms par rôle, pas par apparence", "Les trois états du bouton", "L'erreur ne repose pas que sur la couleur", "Un contraste vérifié d'au moins 4,5 pour 1"] }],
  q: [["Quel nom de couleur tiendra dans le temps ?", ["bleu-clair-2", "action/principal", "couleur3"], 1, "Le jour où le bleu devient vert, le nom reste juste."]] },
{ id: "f4", t: "Un prototype cliquable", d: 20,
  p: "Un prototype se met dans les mains de quelqu'un. Il répond à la question « est-ce qu'on comprend ? » avant la première ligne de code.",
  c: `<p>Onglet <b>Prototype</b> : tire une flèche d'un bouton vers l'écran suivant, choisis « Au clic » et une transition simple. Règle l'écran de départ, puis partage le lien.</p>
<p>Ne relie que <b>le parcours à tester</b>, du début à la fin : choisir un soin, un créneau, confirmer. Prévois aussi le retour en arrière.</p>
${cle("Cinq écrans bien reliés valent mieux que trente à moitié.")}`,
  ex: [{ o: "Relie tes écrans du salon en un parcours complet. Décris-le étape par étape, avec ce qui se passe si le créneau vient d'être pris.", min: 120, attendus: ["Un début, une fin et une confirmation", "Le retour en arrière est possible", "Le cas du créneau déjà pris est prévu", "Pas d'écran sans issue"] }],
  q: [["Que montres-tu en premier à un client ?", ["Tous les écrans côte à côte", "Le parcours principal, cliquable", "Le design system"], 1, "Il doit vivre l'expérience, pas lire un plan."]] },
{ id: "f5", t: "Tester, corriger, transmettre", d: 30,
  p: "Cinq personnes suffisent souvent à trouver les gros problèmes. Ta famille et tes camarades feront très bien l'affaire pour commencer.",
  c: `<ul><li>Donne un <b>but</b>, pas un mode d'emploi : « Prends rendez-vous pour samedi. »</li><li>Puis tais-toi et note où la personne hésite.</li><li>Ne demande pas « ça te plaît ? » mais « que penses-tu qu'il va se passer si tu cliques ici ? ».</li></ul>
<p>Pour transmettre : des noms de calques propres, les états, les règles (« 3 créneaux maximum par ligne »), et le <b>Dev Mode</b> ou l'inspection pour les mesures.</p>
${cle("Si deux personnes sur trois se trompent au même endroit, c'est l'écran qui a tort.")}`,
  ex: [{ o: "Fais tester ton prototype par 2 ou 3 personnes. Note pour chacune : la tâche, où elle a hésité, ce que tu changes.", min: 150, attendus: ["Un but donné sans mode d'emploi", "Des faits observés, pas des avis", "Un changement précis par problème", "Un point qui a bien marché"] }],
  q: [["La personne est bloquée depuis 10 secondes. Tu…", ["lui montres le bouton", "lui demandes ce qu'elle cherche", "arrêtes le test"], 1, "Sa réponse t'apprend ce qui manque."]] }
]});

module_({ id: "auto", nom: "Automatisation", but: "Faire disparaître les tâches répétitives, avec ou sans code",
  preuve: "Une automatisation qui tourne vraiment, avec son schéma et le temps gagné mesuré.",
  cv: "Automatisation : analyse de tâches répétitives, scénarios no-code, échanges JSON et webhooks.",
  liens: [["n8n, à installer gratuitement chez soi", "https://docs.n8n.io/hosting/"], ["Power Automate, formation Microsoft", "https://learn.microsoft.com/fr-fr/training/powerplatform/power-automate"]],
  lecons: [
{ id: "n1", t: "Repérer ce qui mérite d'être automatisé", d: 20,
  p: "Tout le monde veut automatiser, peu de gens calculent. Une tâche de 5 minutes par mois ne vaut pas deux jours de travail.",
  c: `<p>Bon candidat : fréquent, répétitif, avec des <b>règles claires</b> et des données déjà numériques. Mauvais candidat : chaque cas est différent, ou une erreur coûte cher.</p>
${code('temps gagné par an = durée × fréquence × 46 semaines\nrentable quand : temps gagné > temps de création + entretien')}
${cle("Simplifie avant d'automatiser. Automatiser une étape inutile, c'est la faire inutilement plus vite.")}`,
  ex: [{ n: "Recopier les commandes prend 15 minutes par jour, 5 jours par semaine, 46 semaines par an. Combien d'heures par an ?", rep: 57.5, aide: "0,25 × 5 × 46" }, { o: "Liste 3 tâches répétitives que tu as vues en stage ou dans tes études. Pour chacune : fréquence, durée, règle claire ou non. Laquelle automatiser d'abord ?", min: 150, attendus: ["Trois tâches réelles avec des chiffres", "Le choix est justifié par le temps et la clarté des règles", "Un risque est cité"] }],
  q: [["Quelle tâche automatiser d'abord ?", ["Négocier avec un fournisseur", "Copier chaque facture reçue dans un tableau", "Écrire la stratégie annuelle"], 1, "Fréquent, identique, avec une règle claire."]] },
{ id: "n2", t: "Déclencheur, filtre, action", d: 25,
  p: "Make, n8n, Power Automate, Zapier : les noms changent, la logique est la même. Apprends-la une fois.",
  c: `${tab(["Brique", "Question", "Exemple"], ["Déclencheur", "Quand ?", "Un formulaire est envoyé"], ["Filtre", "À quelle condition ?", "Le budget dépasse 1 000 €"], ["Transformation", "Sous quelle forme ?", "Nom en majuscules, date en français"], ["Action", "Que faire ?", "Créer une ligne, prévenir l'équipe"])}
<p>Écris ton scénario en une phrase avant d'ouvrir l'outil : « <b>Quand</b> un formulaire arrive, <b>si</b> le budget dépasse 1 000 €, <b>alors</b> créer la fiche et prévenir Karim ».</p>
${cle("Garde une personne dans la boucle pour ce qui engage : un envoi à un client, un paiement, une suppression.")}`,
  ex: [{ o: "Écris en « quand, si, alors » le traitement des demandes de devis de la boutique, avec un cas où un humain doit valider.", min: 120, attendus: ["Un déclencheur précis", "Au moins un filtre", "Deux actions", "La validation humaine est placée au bon endroit"] }],
  q: [["« Chaque lundi à 8 h » est…", ["une action", "un déclencheur", "un filtre"], 1, "Une heure peut lancer un scénario, comme un événement."]] },
{ id: "n3", t: "Lire le JSON d'un webhook", d: 25,
  p: "Quand un outil prévient un autre, il lui envoie un paquet de JSON. Savoir y piocher la bonne valeur te rend autonome dans tous les outils.",
  c: `${code('{\n  "evenement": "commande.creee",\n  "client": { "nom": "Studio Pixel", "ville": "Paris" },\n  "lignes": [ { "produit": "Souris", "qte": 3 } ]\n}')}
<p>On descend avec des points et des crochets : <code>donnees.client.ville</code> donne Paris, <code>donnees.lignes[0].qte</code> donne 3.</p>
<p>Un <b>webhook</b> est une adresse qui attend ces messages. L'inverse, aller voir toutes les 5 minutes s'il y a du nouveau, s'appelle le <b>polling</b>.</p>
${cle("Une valeur peut manquer. Prévois-le avec ?. et ?? : donnees.client?.ville ?? \"inconnue\".")}`,
  ex: [{ j: "Écris message(donnees) qui renvoie « Studio Pixel (Paris) : 5 articles ». Le nombre est la somme des qte. Si la ville manque, écris « ville inconnue ».", dep: 'const recu = {\n  client: { nom: "Studio Pixel", ville: "Paris" },\n  lignes: [{ produit: "Souris", qte: 3 }, { produit: "Clavier", qte: 2 }]\n};\n\nfunction message(donnees) {\n  \n}\nconsole.log(message(recu));', sol: 'const recu = {\n  client: { nom: "Studio Pixel", ville: "Paris" },\n  lignes: [{ produit: "Souris", qte: 3 }, { produit: "Clavier", qte: 2 }]\n};\nfunction message(donnees) {\n  const total = donnees.lignes.reduce((s, l) => s + l.qte, 0);\n  return `${donnees.client.nom} (${donnees.client.ville ?? "ville inconnue"}) : ${total} articles`;\n}\nconsole.log(message(recu));', test: "verifier(message(recu)==='Studio Pixel (Paris) : 5 articles','On attend exactement : Studio Pixel (Paris) : 5 articles');verifier(message({client:{nom:'Lumen'},lignes:[{qte:4}]})==='Lumen (ville inconnue) : 4 articles','Sans ville, on attend : Lumen (ville inconnue) : 4 articles');", aide: "Un reduce pour la somme, puis un texte entre accents graves avec ${ }." }],
  q: [["Quel est l'avantage d'un webhook sur une vérification toutes les 5 minutes ?", ["Il est plus joli", "L'information arrive tout de suite, sans appels inutiles", "Il n'a pas besoin d'internet"], 1, "On est prévenu au lieu de demander."]] },
{ id: "n4", t: "Une automatisation qu'on peut laisser seule", d: 25,
  p: "Le jour où elle échoue en silence, tu perds des commandes sans le savoir. La différence entre un bricolage et un outil, c'est la surveillance.",
  c: `<ul><li><b>Doublons</b> : si le même message arrive deux fois, le résultat ne doit pas doubler. Garde l'identifiant déjà traité.</li><li><b>Pannes</b> : réessaie après 1, 5, 15 minutes, puis préviens quelqu'un.</li><li><b>Journal</b> : date, entrée, résultat.</li><li><b>Mode d'emploi</b> : à quoi ça sert, qui prévenir, comment l'arrêter.</li></ul>
${cle("Une automatisation sans alerte d'échec n'est pas terminée.")}`,
  ex: [{ j: "Écris nouvelles(commandes, dejaVues) : les commandes dont l'id n'est pas dans dejaVues, sans doublon à l'intérieur de la liste reçue.", dep: "function nouvelles(commandes, dejaVues) {\n  \n}", sol: "function nouvelles(commandes, dejaVues) {\n  const vues = new Set(dejaVues);\n  return commandes.filter(c => !vues.has(c.id) && vues.add(c.id));\n}\nconsole.log(nouvelles([{ id: 1 }, { id: 2 }, { id: 2 }], [1]));", test: "const __r=nouvelles([{id:1},{id:2},{id:2},{id:3}],[1]);verifier(Array.isArray(__r)&&__r.map(c=>c.id).join()==='2,3','Pour 1, 2, 2, 3 avec 1 déjà vue, on attend 2 et 3');", aide: "Un Set des identifiants vus, que tu complètes au fur et à mesure." }],
  q: [["Le même message arrive deux fois. Que doit faire ton scénario ?", ["Créer deux fiches", "Reconnaître l'identifiant et ne rien refaire", "S'arrêter définitivement"], 1, "On appelle cela l'idempotence."]] }
]});

module_({ id: "vendre", nom: "Décrocher ton alternance", but: "Transformer ce que tu apprends en entretiens réussis",
  preuve: "Un pitch de 2 minutes enregistré, 3 histoires prêtes et un profil LinkedIn à jour.",
  cv: "", libre: 1,
  liens: [["Le portail de l'alternance", "https://www.alternance.emploi.gouv.fr/"]],
  lecons: [
{ id: "v1", t: "Des lignes de CV qui prouvent", d: 20,
  p: "« Maîtrise d'Excel » ne dit rien. « Tableau de bord des ventes, 24 ventes, 3 graphiques » se vérifie.",
  c: `<p>La formule : <b>verbe d'action + ce que tu as fait + avec quoi + résultat</b>.</p>
${tab(["Avant", "Après"], ["Bonnes bases en SQL", "Écrit 10 requêtes d'analyse (jointures, agrégations) pour classer clients et produits"], ["Travail en équipe", "Priorisé et livré 12 user stories en 2 sprints à trois"])}
<p>Niveaux honnêtes : <b>notions</b> (j'ai suivi une formation), <b>pratique</b> (j'ai fait un projet), <b>autonome</b> (je peux dépanner quelqu'un).</p>
${cle("N'écris que ce que tu peux raconter pendant 2 minutes. Le recruteur choisira justement cette ligne-là.")}`,
  ex: [{ o: "Réécris 3 lignes de ton CV actuel avec la formule. Aucun chiffre inventé : si tu n'en as pas, donne un fait vérifiable.", min: 120, attendus: ["Chaque ligne commence par un verbe d'action", "Un outil et un résultat par ligne", "Tout est vrai et racontable", "Le niveau annoncé est honnête"] }],
  q: [["Tu as suivi une formation Python sans projet. Tu écris…", ["Python : expert", "Python : notions", "Rien, jamais"], 1, "Et tu ajoutes un petit projet pour passer à « pratique »."]] },
{ id: "v2", t: "Te présenter en 2 minutes", d: 25,
  p: "« Parlez-moi de vous » est la seule question dont tu es sûre. Prépare-la mieux que toutes les autres.",
  c: `<ul><li><b>Aujourd'hui</b> (30 s) : ta formation, ce que tu sais faire.</li><li><b>Une preuve</b> (60 s) : un projet, ton rôle, le résultat.</li><li><b>Demain</b> (30 s) : le poste, pourquoi cette entreprise, ton rythme d'alternance.</li></ul>
<p>Ton atout : tu comprends la technique <b>et</b> tu sais parler aux utilisateurs. Dis-le avec un exemple.</p>
${cle("Enregistre-toi. À la troisième prise, ce sera déjà une autre personne.")}`,
  ex: [{ o: "Écris ton pitch pour un poste précis, puis dis-le à voix haute avec le minuteur.", chrono: 2, min: 200, attendus: ["Les trois temps y sont", "Un projet précis avec ton rôle", "Une raison de choisir cette entreprise", "Moins de 2 minutes à voix haute"] }],
  q: [["Que faut-il éviter dans un pitch ?", ["Un exemple concret", "Raconter tout son CV dans l'ordre", "Parler du poste"], 1, "Le recruteur a ton CV sous les yeux."]] },
{ id: "v3", t: "Répondre avec des histoires", d: 25,
  p: "« Citez une difficulté. » Une histoire vraie et courte vaut mieux qu'une liste de qualités.",
  c: `<p>La méthode <b>STAR</b> :</p>
${tab(["Étape", "Question"], ["Situation", "Où, quand, avec qui ?"], ["Tâche", "Que devais-tu faire ?"], ["Action", "Qu'as-tu fait, toi ?"], ["Résultat", "Qu'est-ce que ça a donné, qu'as-tu appris ?"])}
<p>Trois histoires couvrent presque tout : une difficulté dépassée, un travail en équipe, une erreur et ce qu'elle t'a appris.</p>
${cle("Dis « je », pas « on ». On recrute une personne, pas un groupe.")}`,
  ex: [{ o: "Écris une histoire STAR sur une difficulté réelle d'un projet de BTS.", min: 200, attendus: ["La situation tient en deux phrases", "Ce que tu as fait, toi, est clair", "Un résultat concret", "Une leçon tirée"] }, { o: "Prépare 3 questions à poser au recruteur, qui montrent que tu as regardé l'entreprise.", min: 80, attendus: ["Une question sur les missions des premiers mois", "Une question sur l'équipe ou l'accompagnement", "Aucune réponse n'est sur la page d'accueil du site"] }],
  q: [["« Votre plus gros défaut ? » Tu réponds…", ["Le perfectionnisme", "Un vrai défaut et ce que tu fais pour le corriger", "Aucun"], 1, "La franchise et la méthode comptent plus que le défaut."]] },
{ id: "v4", t: "Relancer et se rendre visible", d: 20,
  p: "Beaucoup de candidatures restent sans réponse. Une relance polie et un profil clair remontent ton dossier.",
  c: `<ul><li>Relance après 7 à 10 jours, 5 lignes, avec <b>un élément nouveau</b> : un projet terminé, une certification.</li><li>Titre LinkedIn : le métier visé, pas « étudiante ». Par exemple « Alternance chef de projet IT, septembre 2027 ».</li><li>Épingle un projet et raconte en 5 lignes ce que tu as appris.</li></ul>
${cle("Chaque badge d'Atlas te donne une bonne raison d'écrire à quelqu'un : « depuis ma candidature, j'ai terminé… ».")}`,
  ex: [{ o: "Écris une relance de 5 lignes pour une offre de ta page Tremplin, avec un élément nouveau.", min: 120, attendus: ["Le poste et la date de candidature", "Un élément nouveau et vrai", "Une demande simple", "Cinq à sept lignes"] }],
  q: [["Quand relancer ?", ["Le lendemain", "Après 7 à 10 jours", "Jamais"], 1, "Assez tôt pour compter, assez tard pour ne pas presser."]] }
]});
