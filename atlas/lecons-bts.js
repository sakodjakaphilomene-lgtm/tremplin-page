// Numérotation et durées : documents officiels du SIEC (session 2026) et calendrier national 2027. À confirmer sur la convocation.
module_({ id: "bts", nom: "Épreuves du BTS", but: "Arriver aux oraux avec un dossier prêt et des réponses claires", parallele: 1,
  preuve: "Un portfolio en ligne, un tableau de synthèse rempli et deux réalisations maîtrisées.",
  cv: "",
  liens: [["Documents officiels du BTS SIO, SIEC", "https://siec.education.fr"]],
  lecons: [
{ id: "ex1", t: "Les épreuves, sans se tromper de numéro", d: 15,
  p: "Beaucoup de sites utilisent d'anciens numéros. Mieux vaut raisonner avec le nom de l'épreuve.",
  c: `${tab(["Épreuve", "Forme", "Durée"], ["<b>E4</b> Culture économique, juridique et managériale pour l'informatique", "Écrit", "4 h"], ["<b>E5</b> Support et mise à disposition de services informatiques", "Oral, avec ton portfolio", "40 min : 10 de présentation, 30 d'échange"], ["<b>E6</b> Conception et développement d'applications (SLAM)", "Pratique et oral, avec deux réalisations", "Préparation 1 h 30, puis 40 min"], ["<b>E7</b> Cybersécurité des services informatiques", "Écrit", "4 h"])}
<p>Les écrits nationaux des BTS tertiaires commencent le <b>mardi 11 mai 2027</b>. En 2026, les oraux E5 étaient en mai et les E6 en juin. Tes dates exactes sont sur ta convocation.</p>
${cle("Si ton école dit « E4 et E5 » pour les deux oraux, c'est l'ancienne habitude : ce sont l'E5 et l'E6 des textes actuels. Demande à ton référent les dates de dépôt du dossier.")}`,
  ex: [{ o: "Fais ton état des lieux : quelles réalisations as-tu déjà (stage, projets, école), qu'est-ce qui est documenté, qu'est-ce qui manque ?", min: 100, attendus: ["Tes deux réalisations candidates pour l'E6", "L'adresse de ton portfolio", "Les attestations de stage", "Une liste de ce qui manque, avec une date"] }],
  q: [["L'épreuve orale avec le portfolio et le tableau de synthèse est…", ["Support et mise à disposition de services informatiques", "Cybersécurité", "Culture économique et juridique"], 0, "C'est l'E5 dans les textes actuels."],
    ["Combien de temps dure ta présentation à l'E5 ?", ["10 minutes au maximum", "30 minutes", "40 minutes"], 0, "Puis 30 minutes d'échange avec le jury."]] },
{ id: "ex2", t: "Portfolio et tableau de synthèse", d: 25,
  p: "Un portfolio inaccessible le jour J peut coûter 10 points, un tableau de synthèse absent 2 points. Ce sont les points les plus faciles à sauver.",
  c: `<p>Le jury évalue tes compétences à partir de tes réalisations. Le tableau de synthèse croise <b>tes réalisations</b> en lignes et <b>les compétences</b> en colonnes :</p>
<ul><li>Gérer le patrimoine informatique</li><li>Répondre aux incidents et aux demandes d'assistance et d'évolution</li><li>Développer la présence en ligne de l'organisation</li><li>Travailler en mode projet</li><li>Mettre à disposition des utilisateurs un service informatique</li><li>Organiser son développement professionnel</li></ul>
<p>Pour chaque réalisation du portfolio : contexte, besoin, ton rôle, outils, résultat, compétences, preuves (captures, liens).</p>
${cle("Ta veille et tes formations comptent aussi : Atlas alimente directement « Organiser son développement professionnel ».")}`,
  ex: [{ o: "Choisis une réalisation et écris sa fiche : contexte, besoin, ton rôle exact, outils, résultat, 2 compétences couvertes avec la preuve de chacune.", min: 150, attendus: ["« J'ai fait », pas « nous avons fait »", "Un résultat observable", "Une preuve par compétence", "Pas de jargon non expliqué"] }],
  q: [["Que se passe-t-il si le portfolio ne s'ouvre pas pendant l'épreuve ?", ["Rien", "Une pénalité pouvant aller à 10 points", "L'épreuve est reportée"], 1, "Prévois une copie hors ligne, et teste le lien sur un autre appareil."]] },
{ id: "ex3", t: "Tes 10 minutes de présentation", d: 25,
  p: "C'est le seul moment que tu contrôles entièrement. Répété à voix haute, il devient ta force.",
  c: `${tab(["Temps", "Contenu"], ["1 min", "Qui tu es, ton parcours, ton projet"], ["2 min", "Tes contextes : école, stage, projets"], ["5 min", "2 ou 3 réalisations, chacune liée à une compétence"], ["1 min", "Ta veille et ta progression"], ["1 min", "Ce que tu veux faire ensuite"])}
<p>Chaque réalisation se raconte ainsi : <b>situation, tâche, action, résultat</b>. Une minute et demie, pas plus.</p>
${cle("Ne lis pas. Apprends seulement tes premières phrases et tes transitions, le reste vient en parlant.")}`,
  ex: [{ o: "Lance le minuteur et fais ta présentation à voix haute, sans t'arrêter. Note ensuite ce qui a coincé et la phrase d'ouverture que tu gardes.", min: 60, chrono: 10, attendus: ["Entre 9 et 10 minutes", "Une ouverture que tu connais par cœur", "Chaque réalisation liée à une compétence", "Une fin nette"] }],
  q: [["Au bout de 10 minutes, tu n'as pas fini. Que fait le jury ?", ["Il attend", "Il peut t'arrêter : 10 minutes est un maximum", "Il ajoute du temps"], 1, "Prépare une version courte de ta dernière partie."]] },
{ id: "ex4", t: "Les questions du jury", d: 25,
  p: "30 minutes d'échange pèsent plus que 10 minutes d'exposé. Le jury vérifie que c'est bien toi qui as fait le travail.",
  c: `<p>Les questions qui reviennent :</p>
<ul><li>Pourquoi cette technologie et pas une autre ?</li><li>Quelle difficulté as-tu rencontrée, et comment l'as-tu résolue ?</li><li>Qu'aurais-tu fait autrement ?</li><li>Comment as-tu réparti le travail dans l'équipe ?</li><li>Comment fais-tu ta veille ? Donne un exemple récent.</li></ul>
<p>Si tu ne sais pas : « Je ne l'ai pas utilisé. Je chercherais dans la documentation, et je commencerais par… » Un raisonnement vaut mieux qu'une invention.</p>
${cle("Une bonne réponse tient en trois temps : la réponse, la raison, un exemple vécu.")}`,
  ex: [{ o: "Réponds par écrit à : « Quelle a été ta plus grosse difficulté technique, et comment l'as-tu résolue ? »", min: 100, attendus: ["Une difficulté précise", "Ta démarche de recherche, étape par étape", "La solution et comment tu l'as vérifiée", "Ce que tu en as retenu"] }],
  q: [["Le jury pose une question dont tu ignores la réponse :", ["Tu inventes", "Tu dis que tu ne sais pas et comment tu chercherais", "Tu changes de sujet"], 1, "Le jury note aussi la méthode."]] },
{ id: "ex5", t: "Patrimoine et incidents", d: 20,
  p: "Deux compétences de l'E5 que les SLAM négligent, parce qu'elles paraissent réservées à l'autre option.",
  c: `<p><b>Patrimoine</b> : recenser les ressources (machines, logiciels, licences, comptes), gérer les droits, sauvegarder et tester la restauration.</p>
<p><b>Incident</b> : quelque chose ne marche plus. <b>Demande</b> : quelqu'un veut quelque chose de nouveau. Les deux passent par un ticket (GLPI, par exemple).</p>
<ol><li>Enregistrer et qualifier</li><li>Fixer la priorité : urgence × impact</li><li>Diagnostiquer</li><li>Résoudre, ou transmettre au niveau 2</li><li>Clore et documenter la solution</li></ol>
${cle("Une sauvegarde jamais restaurée n'est pas une sauvegarde. Dis au jury que tu as testé la restauration.")}`,
  ex: [{ o: "Raconte un incident que tu as déjà traité (même à la maison ou à l'école) comme un ticket : description, priorité, diagnostic, solution, documentation.", min: 80, attendus: ["Le symptôme décrit par l'utilisateur", "Une priorité justifiée", "Les hypothèses testées", "Une trace écrite de la solution"] }],
  q: [["« Je voudrais un second écran » est…", ["un incident", "une demande", "un problème de sécurité"], 1, "Rien n'est cassé : c'est une demande."],
    ["La priorité d'un ticket dépend de…", ["l'ordre d'arrivée", "l'urgence et l'impact", "l'humeur du demandeur"], 1, "Un serveur en panne passe avant une imprimante."]] },
{ id: "ex6", t: "Choisir tes deux réalisations", d: 20,
  p: "L'épreuve de développement repose sur deux réalisations décrites dans des fiches. Le choix fait une partie de la note.",
  c: `<p>Une bonne réalisation pour l'E6 :</p>
<ul><li>tu peux expliquer <b>chaque ligne importante</b> ;</li><li>elle a une <b>base de données</b> avec plusieurs tables liées ;</li><li>elle a une <b>authentification</b> et des rôles ;</li><li>elle est <b>modifiable</b> en 1 h 30 sans tout casser ;</li><li>elle est documentée : installation, schéma, comptes de test.</li></ul>
<p>Prends deux projets <b>différents</b> : par exemple une application web et une API ou une application mobile.</p>
${cle("Un projet simple et maîtrisé bat un projet impressionnant que tu ne sais pas modifier.")}`,
  ex: [{ o: "Compare tes projets avec les 5 critères ci-dessus. Lesquels choisis-tu, et que faut-il ajouter à chacun ?", min: 100, attendus: ["Deux projets nommés", "Les critères passés un par un", "Une liste de choses à ajouter", "Une date pour chaque ajout"] }],
  q: [["Quel projet présenter ?", ["Le plus gros, fait surtout par un camarade", "Un plus petit que tu maîtrises entièrement", "Un tutoriel recopié"], 1, "Le jury te demandera de le modifier."]] },
{ id: "ex7", t: "La modification demandée le jour J", d: 30,
  p: "Le jury remet une demande d'évolution. La méthode compte autant que le résultat.",
  c: `<ol><li><b>Lire</b> et reformuler la demande.</li><li><b>Repérer</b> ce qui change : base, modèle, contrôleur, vue.</li><li>Créer une <b>branche</b> Git.</li><li>Faire <b>la version la plus simple</b> qui marche.</li><li><b>Tester</b> : le cas normal, un cas d'erreur.</li><li>Préparer l'<b>explication</b> : ce que tu as changé, et pourquoi.</li></ol>
<p>Demandes typiques : ajouter un champ, un filtre, une statistique, un droit d'accès, une validation.</p>
${cle("Garde 20 minutes à la fin pour tester et préparer ton explication. Un code fini mais mal expliqué perd des points.")}`,
  ex: [{ o: "Entraîne-toi sur ton projet : ajoute un filtre de recherche à une liste en 45 minutes. Note les fichiers modifiés, dans l'ordre, et ce qui t'a ralentie.", min: 80, chrono: 45, attendus: ["La requête SQL modifiée, avec un paramètre préparé", "Le contrôleur ou la route", "La vue", "Un test avec une recherche vide"] }],
  q: [["Il reste 20 minutes et une partie ne marche pas. Que fais-tu ?", ["Je continue à coder jusqu'au bout", "Je reviens à une version qui marche et j'explique la suite", "Je supprime tout"], 1, "D'où l'intérêt de la branche Git."]] },
{ id: "ex8", t: "Expliquer ton code", d: 25,
  p: "MVC, API, session, hachage : si tu sais le dire simplement, le jury comprend que tu as compris.",
  c: `${tab(["Mot", "En une phrase"], ["MVC", "On sépare les données (modèle), l'affichage (vue) et le chef d'orchestre (contrôleur)"], ["API REST", "Des adresses qui renvoient du JSON : GET lit, POST crée, PUT modifie, DELETE supprime"], ["Hachage", "On ne stocke jamais le mot de passe, seulement une empreinte impossible à inverser (bcrypt)"], ["Session ou JWT", "Deux façons de se souvenir que l'utilisateur est connecté"], ["Clé étrangère", "Le lien entre deux tables, garanti par la base"])}
${cle("Entraîne-toi à expliquer le trajet d'un clic : navigateur, route, contrôleur, base, réponse, affichage.")}`,
  ex: [{ o: "Choisis une fonction de ton application et décris le trajet complet, du clic jusqu'à l'affichage, en nommant tes vrais fichiers.", min: 120, attendus: ["Le point de départ dans l'interface", "La route et le contrôleur, avec leur nom", "La requête SQL", "Ce qui revient et comment c'est affiché"] }],
  q: [["Quelle méthode HTTP crée une ressource ?", ["GET", "POST", "DELETE"], 1, "GET lit sans rien modifier."],
    ["Comment stocker un mot de passe ?", ["En clair", "Haché avec bcrypt ou argon2", "Chiffré avec une clé dans le code"], 1, "Un hachage lent et salé, impossible à inverser."]] },
{ id: "ex9", t: "Tests, Git et déploiement", d: 20,
  p: "Ce sont les réflexes professionnels que le jury aime voir, et ils ne demandent pas beaucoup de code.",
  c: `${tab(["Test", "Vérifie"], ["Unitaire", "Une fonction seule"], ["Intégration", "Plusieurs morceaux ensemble : la route et la base"], ["Fonctionnel", "Un parcours complet, comme un utilisateur"], ["Non-régression", "Que l'ancien marche encore"])}
<p>Côté Git : une branche par fonctionnalité, des messages clairs, une fusion après relecture. Les secrets (mots de passe, clés) vont dans un fichier <code>.env</code> qui n'est <b>jamais</b> envoyé sur GitHub.</p>
${cle("Trois tests bien choisis valent mieux que rien. Teste ce qui coûterait cher en cas d'erreur : la connexion, les droits, les montants.")}`,
  ex: [{ o: "Propose trois tests pour ton application : nom, données de départ, action, résultat attendu.", min: 100, attendus: ["Un cas normal", "Un cas d'erreur", "Un test de droits d'accès", "Un résultat attendu précis"] }],
  q: [["Une clé d'API est partie sur GitHub. Premier réflexe ?", ["Supprimer le fichier", "Révoquer la clé et en créer une autre", "Rendre le dépôt privé"], 1, "Elle reste dans l'historique : il faut la considérer comme volée."]] },
{ id: "ex10", t: "Cybersécurité : l'essentiel", d: 25,
  p: "L'épreuve écrite de cybersécurité dure 4 heures, et ces questions reviennent aussi dans les oraux.",
  c: `<p>Trois critères à citer partout : <b>disponibilité, intégrité, confidentialité</b> (et la preuve, ou traçabilité).</p>
${tab(["Faille", "Parade"], ["Injection SQL", "Requêtes préparées"], ["XSS", "Échapper tout ce qu'on affiche"], ["CSRF", "Un jeton dans chaque formulaire"], ["Contrôle d'accès cassé", "Vérifier les droits côté serveur, à chaque requête"], ["Mots de passe faibles", "Hachage lent, double authentification, limite d'essais"])}
<p><b>RGPD</b> : finalité claire, données minimales, durée limitée, droits des personnes, sécurité. Une violation de données se notifie à la CNIL sous <b>72 heures</b> si elle présente un risque.</p>
${cle("Un contrôle fait seulement dans le navigateur ne protège rien : on peut le contourner. La vérification se fait sur le serveur.")}`,
  ex: [{ o: "Ton application stocke des e-mails d'utilisateurs. Liste ce que tu dois faire pour respecter le RGPD, et deux failles que tu as déjà évitées dans ton code.", min: 100, attendus: ["La finalité et le minimum de données", "Une durée de conservation", "Le droit d'accès et de suppression", "Deux parades montrées dans ton code"] }],
  q: [["Un commentaire contient du code JavaScript qui s'exécute chez les autres. C'est…", ["une injection SQL", "une faille XSS", "une attaque DDoS"], 1, "La parade : échapper à l'affichage."],
    ["Délai pour notifier une violation à la CNIL ?", ["24 heures", "72 heures", "1 mois"], 1, "72 heures après en avoir pris connaissance."]] },
{ id: "ex11", t: "Culture économique et juridique", d: 25,
  p: "4 heures d'écrit. La méthode rapporte des points même sur un sujet que tu connais mal.",
  c: `<p>Pour une question juridique, quatre étapes :</p>
<ol><li><b>Les faits</b> : qui, quoi, qualifiés avec les bons mots.</li><li><b>Le problème de droit</b> : une question générale.</li><li><b>La règle</b> : le texte, ses conditions.</li><li><b>La solution</b> : la règle appliquée à ce cas.</li></ol>
<p>Thèmes fréquents en informatique : contrat de prestation (obligation de moyens ou de résultat), propriété du logiciel et licences, protection des données, charte informatique, responsabilité de l'employeur et du salarié.</p>
${cle("Par défaut, un logiciel créé par un salarié dans ses fonctions appartient à l'employeur. Pour un stagiaire ou un indépendant, il faut un contrat de cession.")}`,
  ex: [{ o: "Cas : un prestataire livre un site avec 3 semaines de retard, le contrat prévoit une date ferme. Rédige les quatre étapes.", min: 120, attendus: ["Les parties et le contrat qualifiés", "Une question de droit générale", "La force obligatoire du contrat et la responsabilité contractuelle", "Une conclusion, par exemple pénalités ou dommages-intérêts"] }],
  q: [["Obligation de résultat signifie…", ["faire de son mieux", "atteindre le résultat promis", "travailler sans délai"], 1, "À défaut, la responsabilité est engagée sans avoir à prouver une faute."],
    ["Un salarié développe un logiciel dans ses missions. À qui sont les droits ?", ["Au salarié", "À l'employeur, sauf accord contraire", "Au client"], 1, "C'est une exception prévue pour le logiciel."]] }
]});
