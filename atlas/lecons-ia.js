module_({ id: "ia", nom: "Intelligence artificielle", but: "Utiliser l'IA avec méthode, la mesurer et cadrer un projet",
  preuve: "La fiche de cadrage d'un projet d'IA, avec un jeu de 10 cas de test et ses résultats.",
  cv: "IA générative : rédaction de consignes, évaluation des réponses, cadrage de cas d'usage, notions de machine learning.",
  liens: [["Elements of AI, le cours gratuit en français", "https://www.elementsofai.fr/"]],
  lecons: [
{ id: "i1", t: "Ce que fait vraiment un modèle de langage", d: 20,
  p: "Tu travailleras avec des gens qui croient que l'IA sait tout, et d'autres qu'elle ne sert à rien. Ton rôle est d'expliquer calmement.",
  c: `<p>Un <b>modèle de langage</b> prédit la suite la plus probable d'un texte, par petits morceaux appelés <b>tokens</b>. Il ne consulte pas une base de faits, sauf si on lui en donne une.</p>
${tab(["Fort", "Fragile"], ["Reformuler, résumer, classer, traduire", "Citer une source exacte de mémoire"], ["Proposer une première version", "Calculer sans outil"], ["Écrire du code courant", "Connaître tes règles internes"])}
<p>Une réponse fausse et sûre d'elle s'appelle une <b>hallucination</b>. Elle a la même allure qu'une réponse juste.</p>
${cle("Pour ce qui compte, demande la source et ouvre-la. Le ton assuré n'est pas une preuve.")}`,
  ex: [{ o: "Un collègue dit : « ChatGPT me l'a dit, donc c'est vrai. » Réponds-lui en 5 lignes, sans jargon.", min: 100, attendus: ["Explique qu'il prédit du texte probable", "Donne un exemple d'erreur possible", "Propose une façon de vérifier", "Reste bienveillant"] }],
  q: [["Pourquoi un modèle peut-il inventer une référence ?", ["Il ment", "Il produit un texte plausible, pas un fait vérifié", "Il est mal connecté"], 1, "La forme d'une référence est facile à imiter."]] },
{ id: "i2", t: "Écrire une consigne professionnelle", d: 25,
  p: "« Résume ce compte rendu » donne un texte moyen. Une vraie consigne donne un document qu'on peut envoyer.",
  c: `<p>Cinq ingrédients : <b>contexte</b>, <b>tâche</b>, <b>format</b>, <b>exemple</b>, <b>limites</b>.</p>
${code('Tu aides une cheffe de projet. Voici le compte rendu d\'une réunion.\nExtrais les décisions et les actions.\nFormat : tableau Action | Responsable | Échéance.\nSi une échéance n\'est pas dite, écris « à préciser ».\nN\'ajoute rien qui ne soit pas dans le texte.\n\n<compte_rendu> … </compte_rendu>')}
${cle("La meilleure ligne d'une consigne est souvent la permission de ne pas savoir : « si l'information manque, dis-le ».")}`,
  ex: [{ o: "Écris la consigne qui trie les messages reçus par la boutique en : commande, réclamation, question, autre. Prévois le format et les cas ambigus.", min: 200, attendus: ["Le contexte et la tâche sont clairs", "Les catégories sont définies, pas seulement nommées", "Un format de sortie strict", "Un exemple et une règle pour les cas ambigus"] }],
  q: [["Quel ajout réduit le plus les inventions ?", ["« Sois très intelligent »", "« Si l'information n'est pas dans le texte, écris : non précisé »", "« Réponds vite »"], 1, "On donne une sortie honnête au modèle."]] },
{ id: "i3", t: "Données, droits et bon sens", d: 20,
  p: "Coller un fichier client dans un outil gratuit peut coûter sa place à quelqu'un. Voici les réflexes à avoir dès le premier jour.",
  c: `<ul><li>Pas de donnée personnelle ni confidentielle dans un outil <b>non validé par l'entreprise</b>. Remplace les noms par A, B, C.</li><li>Une décision qui touche une personne (embauche, crédit) garde un contrôle humain réel.</li><li>L'<b>AI Act</b> européen classe les usages par risque : interdit, haut risque, obligation de transparence, risque minimal. Trier des CV est un usage à haut risque.</li><li>Dis quand un contenu a été produit avec l'IA si cela change la confiance du lecteur.</li></ul>
${cle("La question à poser : si ce texte paraissait demain dans la presse, qui serait gêné ?")}`,
  ex: [{ o: "Le service RH veut coller 200 CV dans un outil d'IA gratuit pour les classer. Écris ta réponse : les risques, puis une alternative.", min: 150, attendus: ["Les données personnelles et l'outil non validé", "Le risque de biais et l'usage à haut risque", "Le contrôle humain", "Une alternative concrète, pas un simple non"] }],
  q: [["Un tri automatique de CV, selon l'AI Act, est…", ["interdit", "à haut risque, donc très encadré", "sans contrainte"], 1, "Il touche à l'accès à l'emploi."]] },
{ id: "i4", t: "Une machine qui apprend d'exemples", d: 30,
  p: "Prédire si un client va commander à nouveau : le machine learning cherche la règle dans des exemples, au lieu qu'on l'écrive.",
  c: `<ul><li><b>Variables</b> : ce qu'on sait (nombre d'achats, ancienneté).</li><li><b>Cible</b> : ce qu'on veut prédire (revient ou non).</li><li><b>Entraînement</b> : on apprend sur une partie des données.</li><li><b>Test</b> : on mesure sur l'autre, jamais vue.</li></ul>
<p>Un modèle parfait sur l'entraînement et mauvais sur le test a appris par cœur : c'est le <b>surapprentissage</b>. Commence toujours par une <b>règle simple</b> comme point de comparaison.</p>
${cle("Ne teste jamais un modèle sur les données qui l'ont entraîné : c'est donner le corrigé avant l'examen.")}`,
  ex: [{ y: "Trouve le meilleur seuil. Prédiction : un client revient si ses achats sont supérieurs ou égaux au seuil. Écris justes(seuil), le nombre de bonnes prédictions, puis meilleur, le seuil de 1 à 6 qui en donne le plus.", dep: "# (nombre d'achats, est revenu)\nclients = [(1, False), (2, False), (2, False), (3, True), (4, True), (5, True), (1, False), (3, False)]\n\ndef justes(seuil):\n    ", sol: "clients = [(1, False), (2, False), (2, False), (3, True), (4, True), (5, True), (1, False), (3, False)]\ndef justes(seuil):\n    n = 0\n    for achats, revenu in clients:\n        if (achats >= seuil) == revenu:\n            n += 1\n    return n\nmeilleur = max(range(1, 7), key=justes)\nprint(meilleur, justes(meilleur))", test: "assert justes(1) == 3, 'Avec un seuil de 1, tout le monde est prédit « revient » : 3 bonnes réponses'\nassert justes(3) == 7, 'Avec un seuil de 3, on attend 7 bonnes réponses'\nassert justes(meilleur) == 7, 'meilleur doit donner 7 bonnes réponses'", aide: "Compare (achats >= seuil) == revenu dans une boucle, puis max(range(1, 7), key=justes)." }],
  q: [["99 % de réussite à l'entraînement, 60 % au test. C'est…", ["un excellent modèle", "du surapprentissage", "un problème d'affichage"], 1, "Il a retenu les exemples, pas la règle."]] },
{ id: "i5", t: "Mesurer si l'IA est bonne", d: 30,
  p: "« Ça a l'air de marcher » ne suffit pas pour décider. Il faut des cas, des réponses attendues et deux chiffres.",
  c: `${tab(["Mesure", "Question", "Priorité quand…"], ["Précision", "Parmi les alertes, combien sont vraies ?", "une fausse alerte coûte cher"], ["Rappel", "Parmi les vrais cas, combien sont trouvés ?", "en rater un est grave"])}
<p>Pour 1 000 messages dont 10 fraudes, répondre « jamais de fraude » donne 99 % de réussite et ne sert à rien. Le taux de réussite seul trompe quand un cas est rare.</p>
${cle("Avant de lancer un projet d'IA, écris 30 cas réels avec la bonne réponse. C'est le meilleur investissement du projet.")}`,
  ex: [{ y: "Calcule precision et rappel, arrondis à 2 décimales. attendu et predit contiennent True pour une réclamation.", dep: "attendu = [True, True, True, False, False, False, True, False]\npredit  = [True, False, True, True, False, False, True, False]\n\n", sol: "attendu = [True, True, True, False, False, False, True, False]\npredit  = [True, False, True, True, False, False, True, False]\nvrais = sum(1 for a, p in zip(attendu, predit) if a and p)\nprecision = round(vrais / sum(predit), 2)\nrappel = round(vrais / sum(attendu), 2)\nprint(precision, rappel)", test: "assert abs(precision - 0.75) < 0.001, 'precision : vraies alertes divisées par toutes les alertes, soit 0.75'\nassert abs(rappel - 0.75) < 0.001, 'rappel : vraies alertes divisées par tous les vrais cas, soit 0.75'", aide: "Compte d'abord les cas où a et p sont vrais, avec zip. sum() compte les True." }],
  q: [["Détecter une maladie grave : tu privilégies…", ["la précision", "le rappel", "la vitesse"], 1, "Mieux vaut une fausse alerte qu'un malade raté."]] },
{ id: "i6", t: "Cadrer un projet d'IA", d: 30,
  p: "Beaucoup de projets d'IA s'arrêtent après la démonstration. Un bon cadrage évite la plupart de ces échecs.",
  c: `<ol><li>Quel problème, combien de fois, quel coût aujourd'hui ?</li><li>Une règle simple suffirait-elle ?</li><li>A-t-on les données, et le droit de les utiliser ?</li><li>Que se passe-t-il quand l'IA se trompe ?</li><li>Quel chiffre dira « on continue » ou « on arrête » ?</li></ol>
<p>Pour répondre à partir des documents de l'entreprise, on utilise souvent le <b>RAG</b> : on cherche d'abord les bons passages, puis le modèle répond avec eux et cite sa source. Un <b>agent</b> va plus loin : il choisit et utilise des outils, donc il lui faut des limites claires.</p>
${cle("Commence petit : une équipe, un cas, deux semaines, un chiffre.")}`,
  ex: [{ o: "Cadre ce projet : « une IA qui répond aux questions des clients de la boutique ». Réponds aux cinq questions.", min: 250, attendus: ["Un problème chiffré ou un chiffre à mesurer", "Une solution sans IA est envisagée", "Les données et le RGPD", "Le passage à un humain est prévu", "Un critère d'arrêt"] }],
  q: [["À quoi sert le RAG ?", ["À entraîner un nouveau modèle", "À répondre à partir de documents retrouvés", "À dessiner des images"], 1, "Recherche d'abord, rédaction ensuite."]] }
]});

module_({ id: "cyber", nom: "Cybersécurité et RGPD", but: "Protéger des données et réagir quand ça tourne mal", libre: 1,
  preuve: "L'audit de sécurité d'un de tes projets : 5 risques, leur gravité, tes corrections.",
  cv: "Cybersécurité et RGPD : analyse de risques, prévention des failles web courantes, réaction à incident.",
  liens: [["Les conseils de cybermalveillance.gouv.fr", "https://www.cybermalveillance.gouv.fr/"], ["Le guide RGPD de la CNIL pour les développeurs", "https://www.cnil.fr/fr/guide-rgpd-du-developpeur"]],
  lecons: [
{ id: "c1", t: "Penser risque, pas gadget", d: 20,
  p: "La sécurité n'est pas une liste d'outils. C'est une question : qu'est-ce qui nous ferait vraiment mal ?",
  c: `${tab(["Critère", "Ce qu'on protège", "Exemple d'atteinte"], ["Disponibilité", "Le service répond", "Site bloqué la veille de Noël"], ["Intégrité", "La donnée est juste", "Un prix modifié"], ["Confidentialité", "Seules les bonnes personnes voient", "Une base clients publiée"], ["Preuve", "On sait qui a fait quoi", "Pas de journal"])}
<p>Un risque = <b>vraisemblance × gravité</b>. On traite d'abord ce qui est probable <b>et</b> grave. L'hameçonnage reste une porte d'entrée très courante.</p>
${cle("Trois mesures simples protègent déjà beaucoup : double authentification, mises à jour, sauvegardes testées.")}`,
  ex: [{ o: "Liste 4 risques pour la boutique en ligne, avec vraisemblance et gravité de 1 à 4, puis une mesure pour les deux plus forts.", min: 150, attendus: ["Quatre risques précis, pas « piratage »", "Une note de vraisemblance et de gravité", "Les deux plus forts sont traités", "Au moins deux critères différents touchés"] }],
  q: [["Un rançongiciel chiffre tes fichiers. Quel critère est touché en premier ?", ["La disponibilité", "La preuve", "Aucun"], 0, "Tu n'y as plus accès. La confidentialité suit si les fichiers sont aussi volés."]] },
{ id: "c2", t: "Injection SQL et contrôle d'accès", d: 25,
  p: "Deux failles classiques, toujours présentes, et que le jury du BTS adore. Tu dois savoir les montrer et les corriger.",
  c: `${code('// Faille : le texte de l\'utilisateur devient du SQL\ndb.query("SELECT * FROM clients WHERE nom = \'" + nom + "\'");\n// avec nom = \' OR 1=1 --   toute la table sort\n\n// Correction : requête préparée\ndb.query("SELECT * FROM clients WHERE nom = ?", [nom]);')}
<p>Autre faille courante : <code>/factures/41</code> devient <code>/factures/42</code> et on lit la facture d'un autre. Le serveur doit vérifier que la facture appartient bien à la personne connectée.</p>
${cle("Teste ces failles seulement sur tes propres projets. Ailleurs, sans autorisation écrite, c'est un délit.")}`,
  ex: [{ s: "Vois l'effet par toi-même : affiche id et nom des clients avec la condition qu'un attaquant ajouterait, nom = '' OR 1=1.", sol: "SELECT id, nom FROM clients WHERE nom = '' OR 1=1", aide: "WHERE nom = '' OR 1=1 : la seconde partie est toujours vraie." }, { j: "Écris peutLire(utilisateur, facture) : vrai si la facture lui appartient (facture.clientId égal à utilisateur.id) ou si son role est « admin ». Sans utilisateur, c'est faux.", dep: "function peutLire(utilisateur, facture) {\n  \n}", sol: 'function peutLire(utilisateur, facture) {\n  if (!utilisateur) return false;\n  return utilisateur.role === "admin" || facture.clientId === utilisateur.id;\n}\nconsole.log(peutLire({ id: 1 }, { clientId: 2 }));', test: "verifier(peutLire({id:1},{clientId:1})===true,'Sa propre facture : vrai');verifier(peutLire({id:1},{clientId:2})===false,'La facture d\\'un autre : faux');verifier(peutLire({id:9,role:'admin'},{clientId:2})===true,'Un admin peut lire');verifier(peutLire(null,{clientId:2})===false,'Sans utilisateur : faux, sans planter');", aide: "Traite d'abord le cas sans utilisateur." }],
  q: [["La bonne défense contre l'injection SQL ?", ["Interdire les apostrophes", "Les requêtes préparées", "Cacher le nom des tables"], 1, "La donnée reste une donnée, jamais du code."]] },
{ id: "c3", t: "Le RGPD dans un vrai projet", d: 25,
  p: "Un formulaire de contact suffit pour être concerné. Six questions à te poser avant de créer une table.",
  c: `<ol><li><b>Finalité</b> : pourquoi cette donnée ?</li><li><b>Base légale</b> : contrat, obligation, intérêt légitime, consentement…</li><li><b>Minimisation</b> : ai-je besoin de la date de naissance ?</li><li><b>Durée</b> : quand est-elle effacée ?</li><li><b>Droits</b> : accès, rectification, effacement. Réponse sous un mois en principe.</li><li><b>Sécurité</b> : qui y accède, est-ce protégé ?</li></ol>
<p>Le tout s'écrit dans le <b>registre des traitements</b>. Une donnée <b>pseudonymisée</b> (un numéro à la place du nom) reste personnelle ; une donnée vraiment anonyme ne l'est plus.</p>
${cle("La donnée la mieux protégée est celle que tu n'as pas collectée.")}`,
  ex: [{ o: "Remplis la ligne de registre du formulaire de contact de la boutique : finalité, données, base légale, durée, accès, mesure de sécurité.", min: 150, attendus: ["Une finalité précise", "Seulement les données utiles", "Une durée avec un point de départ", "Qui y accède, et une mesure concrète"] }],
  q: [["Une newsletter commerciale à des particuliers demande en général…", ["rien", "un consentement préalable", "un contrat"], 1, "Une case déjà cochée ne vaut pas consentement."]] },
{ id: "c4", t: "Le jour de l'incident", d: 25,
  p: "Il est 9 h, un collègue a donné son mot de passe sur une fausse page. Les dix premières minutes comptent.",
  c: `<ol><li><b>Contenir</b> : changer le mot de passe, fermer les sessions, isoler le poste du réseau.</li><li><b>Garder les preuves</b> : captures, journaux, heures. On n'efface rien.</li><li><b>Prévenir</b> : responsable, équipe sécurité, délégué à la protection des données.</li><li><b>Notifier</b> : si des données personnelles sont touchées avec un risque pour les personnes, la CNIL sous <b>72 heures</b>. Les personnes aussi, si le risque est élevé.</li><li><b>Apprendre</b> : ce qui a manqué, ce qu'on change, sans chercher un coupable.</li></ol>
${cle("Une équipe qui a peur de dire « j'ai cliqué » découvre ses incidents trop tard.")}`,
  ex: [{ o: "Écris la chronologie des deux premières heures de cet incident : qui fait quoi, dans quel ordre, et le message envoyé au collègue.", min: 200, attendus: ["Contenir vient en premier", "Les preuves sont conservées", "La question de la CNIL est posée", "Le message ne culpabilise pas"] }, { n: "Combien d'heures pour notifier la CNIL d'une violation à risque, une fois qu'on en a connaissance ?", rep: 72, aide: "Trois jours." }],
  q: [["Premier geste après un mot de passe volé ?", ["Réinstaller le poste", "Changer le mot de passe et fermer les sessions", "Écrire à tous les clients"], 1, "On coupe l'accès, puis on enquête."]] }
]});
