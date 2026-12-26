// La suite du programme : niveau d'études de chaque formation, logiciels, et formations ajoutées jusqu'au master.
// Le robot (atlas_auto/ecrire.cjs) écrit celles qui sont annoncées ici, puis en invente d'autres.
const NIVEAUX = [["Débutant", "Aucune base demandée"], ["Bac+2", "Le niveau du BTS"], ["Bac+3", "Licence, bachelor"], ["Master", "Bac+4 et bac+5"]];
// parcours d'accueil|identifiant|niveau (0 à 3)|L si logiciel|nom|mission|leçons
const AJOUTS = `
logiciels|word|0|L|Word|Un rapport de stage de 20 pages, sans mise en page à la main|Styles et titres;Sommaire automatique;Numéros de page et sections;Images et légendes;Tableaux propres;Suivi des modifications;Publipostage;Exporter un PDF net
logiciels|powerpoint|0|L|PowerPoint|Une présentation de 8 diapositives qui se comprend sans toi|Une idée par diapositive;Masque et thème;Aligner et espacer;Montrer un chiffre;Schémas simples;Animations utiles;Mode présentateur;Relire à voix haute
logiciels|canva|0|L|Canva|Le kit visuel d'une petite association|Choisir un format;Couleurs et polices;Hiérarchie visuelle;Images et droits;Modèles réutilisables;Présentations;Exporter pour l'écran et l'impression;Travailler à plusieurs
logiciels|teams|0|L|Teams, Outlook et SharePoint|L'espace de travail d'une équipe de 6|Canaux ou conversations;Réunions utiles;Agenda partagé;Règles de messagerie;Ranger les fichiers;Versions et droits;Planner;Bonnes habitudes d'équipe
logiciels|vscode|1|L|VS Code|Ton poste de développement, prêt à l'emploi|Se déplacer sans la souris;Chercher et remplacer;Extensions utiles;Terminal intégré;Git dans l'éditeur;Débogueur pas à pas;Extraits de code;Réglages d'équipe
logiciels|postman|1|L|Postman|La collection de tests d'une API|Première requête;Paramètres et en-têtes;Authentification;Variables et environnements;Tests automatiques;Enchaîner des requêtes;Documenter;Partager une collection
logiciels|msproject|2|L|MS Project et ses équivalents gratuits|Le planning d'un projet de 40 tâches|Tâches et durées;Dépendances;Ressources;Chemin critique;Planning de référence;Suivre l'avancement;Surcharges;Rapport de projet
logiciels|miro|1|L|Miro et les tableaux blancs|Un atelier de 45 minutes, prêt à animer|Préparer un tableau;Consignes visibles;Brise-glace;Trier des idées;Voter;Modèles d'atelier;Animer à distance;Exploiter le résultat
logiciels|drawio|1|L|draw.io|Le dossier de schémas d'une application|Choisir le bon schéma;Formes et connecteurs;Organigramme;Schéma réseau;Schéma de base de données;Couloirs d'activité;Calques et versions;Exporter proprement
logiciels|tableau|2|L|Tableau|Un tableau de bord public sur un sujet qui te plaît|Se connecter aux données;Dimensions et mesures;Premiers graphiques;Filtres;Calculs;Cartes;Tableau de bord;Raconter une histoire
logiciels|looker|1|L|Looker Studio|Le rapport d'audience d'un site|Sources de données;Tableaux et graphiques;Filtres et dates;Champs calculés;Mise en page;Mélanger deux sources;Partager;Entretenir un rapport
logiciels|docker|2|L|Docker|Une application et sa base lancées en une commande|Image et conteneur;Premier lancement;Écrire un Dockerfile;Volumes;Réseaux;Docker Compose;Images légères;Déboguer un conteneur
logiciels|odoo|2|L|Odoo et les ERP|Le cycle complet d'une vente dans un ERP|À quoi sert un ERP;Clients et produits;Du devis à la facture;Stock;Achats;Droits par métier;Importer des données;Paramétrer sans coder
logiciels|crm|2|L|Salesforce, HubSpot et les CRM|Le suivi commercial d'une petite entreprise|À quoi sert un CRM;Contacts et comptes;Le tunnel de vente;Activités et relances;Rapports;Automatisations;Qualité des données;Faire adopter l'outil
logiciels|sap|3|L|Comprendre SAP|La carte des processus d'un grand groupe|Le vocabulaire SAP;Les grands modules;Données de base;Achats, de la demande au paiement;Ventes, de la commande à l'encaissement;Projets d'intégration;Autorisations;Le métier de consultant
logiciels|photoshop|1|L|Retouche d'images : Photoshop, GIMP et Photopea|Dix visuels produits prêts pour une boutique|Formats et résolution;Calques;Sélections;Masques;Couleurs et lumière;Détourer un produit;Textes;Exporter pour le web
logiciels|video|1|L|Montage vidéo : CapCut et DaVinci Resolve|Une vidéo de démonstration de 60 secondes|Préparer son plan;Couper;Rythme;Son et voix;Sous-titres;Titres;Couleurs;Exporter au bon format
logiciels|servicenow|2|L|GLPI, ServiceNow et la gestion des tickets|Le centre de services d'une entreprise fictive|Incident ou demande;Qualifier;Priorité et délais;Catalogue de services;Base de connaissances;Gérer un parc;Indicateurs;Réduire les tickets répétés
etudes|apprendre|0||Apprendre vite et retenir|Ton programme de révision sur 4 semaines|Comment la mémoire marche;Se tester plutôt que relire;Espacer;Prendre des notes utiles;Gérer son attention;Comprendre un cours difficile;Préparer un examen;Garder l'élan
etudes|synthese|1||Rédiger une synthèse et un mémoire court|Une note de synthèse sur 5 documents|Lire vite et bien;Trouver l'idée centrale;Croiser les sources;Faire un plan;Écrire clair;Citer sans plagier;Bibliographie;Relecture
etudes|compta|2||Comptabilité et gestion|Le tableau de bord financier d'une PME|Bilan;Compte de résultat;Trésorerie;Amortissements;Coûts fixes et variables;Seuil de rentabilité;Budget;Écarts entre prévu et réel
etudes|marketing|2||Marketing fondamental|Le plan marketing d'un nouveau service|Étudier un marché;Segmenter;Cibler et se positionner;Offre et prix;Distribution;Communication;Fidéliser;Mesurer
etudes|economie|2||Économie de l'entreprise|L'analyse d'un secteur numérique|Offre et demande;Coûts et marges;Concurrence;Économie des plateformes;Innovation;Mondialisation;Politique économique;Lire un article économique
etudes|algebre|2||Algèbre linéaire pour la data|Un moteur de recommandation à la main|Vecteurs;Produit scalaire;Matrices;Systèmes linéaires;Transformations;Valeurs propres;Réduire des dimensions;Similarité
etudes|proba|2||Probabilités|Le simulateur de risque|Événements;Probabilité conditionnelle;Théorème de Bayes;Variables aléatoires;Lois usuelles;Espérance et variance;Loi des grands nombres;Simuler
etudes|inference|3||Statistique inférentielle|L'étude qui prouve ou réfute une idée reçue|De l'échantillon à la population;Intervalles de confiance;Test d'hypothèse;Valeur p sans contresens;Comparer deux groupes;Khi-deux;Régression et inférence;Puissance d'un test
etudes|ro|3||Recherche opérationnelle|La tournée de livraison optimisée|Modéliser une décision;Programmation linéaire;Affectation;Plus court chemin;Flots;Ordonnancement;Heuristiques;Interpréter une solution
etudes|theorie|3||Systèmes d'exploitation et complexité|L'analyse complète d'un programme lent|Processus et fils;Mémoire;Concurrence et verrous;Complexité en temps;Complexité en mémoire;Classes de problèmes;Mesurer un programme;Choisir un compromis
etudes|management|3||Management des organisations|Le diagnostic d'une organisation|Structures;Culture;Pouvoir et décision;Motivation;Équipes à distance;Apprentissage collectif;Responsabilité sociale;Transformer une organisation
etudes|urbanisation|3||Urbanisation du système d'information|La cartographie d'un système d'information|Processus, fonctions, applications;Cartographier;Règles d'urbanisme;Flux et interfaces;Référentiels;Cible et trajectoire;Gouvernance;Défendre une trajectoire
etudes|auditsi|3||Audit et contrôle du système d'information|Un rapport d'audit complet|Mission et périmètre;Évaluer les risques;Contrôles généraux;Collecter des preuves;Entretiens;Tester un contrôle;Écrire une recommandation;Restituer
etudes|recherche|3||Méthode de recherche et mémoire de master|Le projet de mémoire en 5 pages|Trouver une question;État de l'art;Lire un article scientifique;Méthode qualitative;Méthode quantitative;Éthique;Écrire;Soutenir
data|spark|3|L|Spark et le big data|L'analyse d'un gros volume de données|Pourquoi distribuer;Tables partitionnées;Transformations et actions;Jointures coûteuses;SQL sur Spark;Flux de données;Optimiser;Quand ne pas s'en servir
data|cloudata|3|L|Snowflake, BigQuery et Databricks|Le choix d'une plateforme de données|Séparer stockage et calcul;Charger des données;SQL à grande échelle;Partitions;Droits;Coûts;Partager;Comparer honnêtement
data|causal|3||Inférence causale|L'effet réel d'une promotion|Corrélation et cause;Graphes causaux;Groupe témoin;Appariement;Différence de différences;Discontinuité;Biais fréquents;Conclure avec prudence
data|bayes|3||Statistique bayésienne|Un test A/B lu autrement|Croyance de départ;Mise à jour;Loi bêta;Comparer deux variantes;Simulation;Modèles hiérarchiques;Décider;Expliquer
data|mlops|3||MLOps : un modèle en production|Un modèle suivi du début à la fin|Du notebook au service;Suivre ses expériences;Versionner données et modèles;Tester un modèle;Déployer;Détecter la dérive;Réentraîner;Documenter
data|stratdata|3||Stratégie data d'une entreprise|La feuille de route data sur 2 ans|Diagnostic de maturité;Cas d'usage;Valeur;Organisation des équipes;Architecture cible;Gouvernance;Feuille de route;Convaincre un comité
projet|prince|2||PRINCE2, PMI et les référentiels|Le choix argumenté d'une méthode|À quoi sert un référentiel;Les idées de PRINCE2;Les idées du PMI;Les idées d'ITIL;Comparer avec l'agile;Adapter;Vocabulaire commun;Choisir pour un contexte
projet|echelle|3||L'agilité à grande échelle|La synchronisation de 5 équipes|Pourquoi c'est difficile;Dépendances entre équipes;Planification commune;SAFe en bref;LeSS et Scrum de Scrums;Mesurer sans surveiller;Architecture et agilité;Limites
projet|programme|3||Diriger un programme|La gouvernance d'un programme de 3 ans|Projet, programme, portefeuille;Bénéfices attendus;Comités;Feuille de route;Budget pluriannuel;Fournisseurs;Arbitrages;Clôturer
projet|juridiquesi|3||Contrats et droit du numérique|La relecture d'un contrat informatique|Types de contrats;Engagement de moyens ou de résultat;Propriété du code;Sous-traitance de données;Niveaux de service;Pénalités;Réversibilité;Litiges
projet|conseil|3||Métier de consultant|Une mission de conseil en 5 livrables|Poser le problème;Arbre d'hypothèses;Entretiens;Analyser;Recommander;Raconter en 10 diapositives;Gérer la relation;Transmettre
web|graphql|2|L|GraphQL|L'API flexible de la boutique|Pourquoi GraphQL;Schéma et types;Requêtes;Mutations;Résolveurs;Pagination;Droits;Comparer avec REST
web|pwa|2||Applications web installables|Un carnet de notes qui marche hors ligne|Manifeste;Service worker;Cache;Travailler hors ligne;Synchroniser;Notifications;Installation;Tester
web|microservices|3||Microservices|Le découpage d'une boutique en services|Quand découper;Frontières de service;Communication;Données par service;Pannes partielles;Traçage;Déploiement;Revenir en arrière
web|scalabilite|3||Concevoir un système à grande échelle|La conception d'un service de réservation|Estimer la charge;Répartir;Mettre en cache;Bases répliquées;Partitionner;Cohérence;Files d'attente;Présenter son choix
logiciel|rust|2|L|Rust, découvrir la mémoire sûre|Un petit outil en ligne de commande|Premier programme;Possession;Emprunts;Structures;Énumérations;Erreurs;Modules;Tests
logiciel|go|2|L|Go|Un service web minuscule et rapide|Premier programme;Types et structures;Fonctions et erreurs;Interfaces;Concurrence;Serveur HTTP;Tests;Livrer
logiciel|ddd|3||Conception pilotée par le métier|Le modèle métier d'une assurance|Langage commun;Contextes délimités;Entités et valeurs;Agrégats;Événements métier;Architecture hexagonale;Atelier d'exploration;Refondre par étapes
logiciel|distribue|3||Systèmes distribués|Le compte rendu d'une panne inventée|Temps et ordre;Cohérence;Théorème CAP;Réplication;Consensus;Transactions réparties;Tolérance aux pannes;Observer
ia|llm|3||Comprendre les grands modèles de langage|Un mini modèle expliqué pas à pas|Jetons;Attention;Transformeurs;Entraînement;Ajustement;Évaluation;Hallucinations;Limites
ia|aiact|3||Gouvernance et conformité de l'IA|Le dossier de conformité d'un outil d'IA|Familles de risques;Inventaire des usages;Documentation;Données et biais;Contrôle humain;Transparence;Rôles;Audit
ia|vision|3||Vision par ordinateur|Le tri de photos de produits|Image et pixels;Filtres;Classer;Détecter;Annoter;Réutiliser un modèle;Mesurer;Vie privée
cyber|kubernetes|3|L|Kubernetes|Une application qui se répare toute seule|Pourquoi orchestrer;Pods et déploiements;Services;Configuration et secrets;Mise à l'échelle;Mises à jour;Observer;Quand s'en passer
cyber|terraform|2|L|Terraform et l'infrastructure en code|Une infrastructure recréée à l'identique|Déclarer plutôt que cliquer;Ressources;Variables;État;Modules;Relire un plan;Équipe et droits;Détruire proprement
cyber|iso|3||ISO 27001 et analyse de risques|L'analyse de risques d'une clinique|Actifs;Menaces et vulnérabilités;Échelle de risque;Méthode EBIOS;Mesures;Politique de sécurité;Indicateurs;Préparer un audit
cyber|soc|3||Détection et supervision de sécurité|L'enquête sur une alerte|Journaux;Corréler;Règles de détection;Trier les alertes;Enquêter;Réagir;Rapport;Améliorer
design|servicedesign|3||Design de service|Le parcours complet d'un service public|Écosystème;Parcours et points de contact;Coulisses;Irritants;Co-conception;Prototype de service;Mesurer;Déployer
design|motion|2||Animation d'interface|Cinq animations qui aident vraiment|Pourquoi animer;Durée et courbe;Transitions;Retours visuels;Chargements;Mouvement réduit;Performance;Documenter
digital|ads|2|L|Google Ads et Meta Ads|Le plan de campagne, sans dépenser|Enchères;Structure d'un compte;Mots-clés;Audiences;Annonces;Suivi des conversions;Lire un rapport;Optimiser
digital|stratdigital|3||Stratégie digitale|La stratégie digitale d'une marque|Diagnostic;Objectifs;Cibles;Canaux;Contenus;Budget;Indicateurs;Défendre sa stratégie
bts|licence|2||Préparer une licence ou un bachelor|Ton dossier de poursuite d'études|Choisir selon le métier;Lire un programme;Remise à niveau;Projet professionnel;Lettre de motivation;Entretien;Rythme de l'alternance;Plan B
bts|master|3||Préparer un master ou un diplôme d'ingénieur|Ton plan sur 3 ans|Panorama des masters;Management des SI, data, produit;Titres et diplômes;Attentes des jurys;Construire son dossier;Méthode de travail;Mémoire et alternance;Budget
emploi|reseau_pro|1||Créer son réseau|Dix échanges utiles en un mois|Vaincre la gêne;Qui contacter;Premier message;Salons et rencontres;Entretien réseau;Remercier;Entretenir;Donner en retour
emploi|salaire|2||Évoluer et négocier|Ton argumentaire d'évolution|Se situer sur le marché;Chiffrer ses résultats;Préparer l'entretien annuel;Négocier;Avantages;Changer de poste;Refuser une offre;Plan à 3 ans`;
PARCOURS.push(
  { id: "logiciels", nom: "Logiciels", vise: "Les outils demandés dans les offres, un par un", suite: ["excel", "word", "powerpoint", "figma", "git", "canva", "exceld", "teams", "outilsprojet", "data", "vscode", "powerquery", "wordpress", "n8n"] },
  { id: "etudes", nom: "Études jusqu'au master", vise: "Les matières de la licence et du master, reliées à ton métier", suite: ["apprendre", "stat", "synthese", "maths", "uml", "cejm"] });
const SPE = { niveau: {}, logiciel: new Set("excel exceld powerquery figma git outilsprojet data wordpress n8n nocode terminal".split(" ")) };
[ "excel stat sql bureautique opendata projet analyse outilsprojet figma web js git dom algo python terminal ia prompt nocode cyber reseau materiel bases contenu social vendre linkedin ecrire",
  "exceld powerquery data recit base kpi planif animer auto recette uml csspro api react ts node poo java csharp php n8n systeme hygiene ux textes proto seo analytics wordpress ecom campagne bts veille maths cejm e5 e6 e7 entretien arrivee droit",
  "sqla prep pandas modelisation ml experience agilepro produit sipro changement risques finance poia jspro test auth perf nextjs vue nosql symfony spring mobile kotlin patrons desktop qualite apiia iapro agents texte cloud deploy owasp incident systemdesign accessdesign cas refonte apres freelance projweb opensource legacy client",
  "pipe serie deep gouvernance projdata portefeuille strategie leadership archi projia localia continuite"
].forEach((l, i) => l.split(" ").forEach(id => SPE.niveau[id] = i));
for (const ligne of AJOUTS.trim().split("\n")) {
  const [p, id, niveau, log, nom, mission, t] = ligne.split("|"), suite = PARCOURS.find(x => x.id === p).suite;
  AVENIR.push({ id, nom, mission, prevu: t.split(";"), aVenir: true, but: "Ta mission à la fin : " + mission, lecons: [], liens: [], fin: { id: "fin-" + id } });
  SPE.niveau[id] = +niveau; if (log) SPE.logiciel.add(id);
  if (!suite.includes(id)) suite.push(id);
}
