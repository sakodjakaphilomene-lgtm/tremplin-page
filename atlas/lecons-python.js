module_({ id: "python", nom: "Python", but: "Automatiser et analyser avec du code",
  preuve: "Un notebook qui lit un fichier de ventes, le nettoie et en tire 3 résultats.",
  cv: "Python : structures de données, fonctions, lecture de fichiers CSV, notions de pandas pour l'analyse.",
  liens: [["Python pour débutants, Microsoft Learn", "https://learn.microsoft.com/fr-fr/training/paths/beginner-python/"]],
  lecons: [
{ id: "py1", t: "Variables et premiers calculs", d: 15,
  p: "Tu connais déjà un langage. Python est plus léger : pas d'accolades, pas de point-virgule, et il est partout en data.",
  c: `${code('prix = 899\nquantite = 3\nville = "Paris"\nca = prix * quantite\nprint(f"{ville} : {ca} euros")')}
<p>Le <code>f</code> devant le texte permet d'y glisser des variables entre accolades. Les types courants : <code>int</code>, <code>float</code>, <code>str</code>, <code>bool</code>. <code>int("12")</code> transforme un texte en nombre.</p>
${cle("Un clic sur Exécuter lance ton code ici, dans la page. Si une erreur s'affiche, lis la dernière ligne : elle dit quoi, et à quelle ligne.")}`,
  ex: [{ y: "Calcule le montant TTC de 3 écrans à 229 € avec 20 % de TVA. Range le résultat dans la variable ttc, arrondi à 2 décimales.", dep: "prix = 229\nquantite = 3\n\nttc = ", sol: "prix = 229\nquantite = 3\nttc = round(prix * quantite * 1.2, 2)", test: "assert abs(ttc - 824.4) < 0.001, 'ttc devrait valoir 824.4'", aide: "round(prix * quantite * 1.2, 2)" }],
  q: [["Que donne \"3\" * 2 en Python ?", ["6", "\"33\"", "une erreur"], 1, "Multiplier un texte le répète. Il faut int(\"3\") * 2."]] },
{ id: "py2", t: "Décider avec if", d: 15,
  p: "Même logique que SI dans Excel et CASE dans SQL. Tu la reconnaîtras tout de suite.",
  c: `${code('if ca > 3000:\n    niveau = "A"\nelif ca > 1000:\n    niveau = "B"\nelse:\n    niveau = "C"')}
<p>Les deux-points et le <b>décalage de 4 espaces</b> remplacent les accolades. On compare avec <code>==</code>, et on combine avec <code>and</code>, <code>or</code>, <code>not</code>.</p>
${cle("Le décalage n'est pas de la décoration : c'est lui qui dit ce qui appartient au if.")}`,
  ex: [{ y: "Écris le code qui met dans statut : \"Rupture\" si stock vaut 0, \"Bas\" s'il est inférieur à 10, sinon \"OK\".", dep: "stock = 7\n\n", sol: "stock = 7\nif stock == 0:\n    statut = 'Rupture'\nelif stock < 10:\n    statut = 'Bas'\nelse:\n    statut = 'OK'", rejouer: { nom: "stock", valeurs: [[0, "Rupture"], [7, "Bas"], [10, "OK"], [50, "OK"]], sortie: "statut" }, aide: "if stock == 0:, puis elif stock < 10:, puis else:" }],
  q: [["Quelle différence entre = et == ?", ["Aucune", "= range une valeur, == compare", "== range une valeur, = compare"], 1, "Confondre les deux est l'erreur classique."]] },
{ id: "py3", t: "Listes et boucles", d: 20,
  p: "Une boucle fait en une seconde ce qui prendrait une heure à la main.",
  c: `${code('ventes = [2697, 1490, 4392]\nfor v in ventes:\n    print(v)\n\ntotal = sum(ventes)\ngrosses = [v for v in ventes if v > 2000]')}
<p>La dernière ligne est une <b>liste en compréhension</b> : « v, pour chaque v dans ventes, si v dépasse 2000 ». <code>len(liste)</code> compte, <code>liste[0]</code> prend le premier élément, <code>liste.append(x)</code> ajoute.</p>
${cle("Les positions commencent à 0. Le dernier élément s'écrit liste[-1].")}`,
  ex: [{ y: "À partir de la liste ventes, crée la liste petites qui contient les montants inférieurs à 500, et la variable moyenne de toutes les ventes.", dep: "ventes = [2697, 180, 4392, 458, 357, 6588]\n\n", sol: "ventes = [2697, 180, 4392, 458, 357, 6588]\npetites = [v for v in ventes if v < 500]\nmoyenne = sum(ventes) / len(ventes)", test: "assert petites == [180, 458, 357], 'petites devrait contenir 180, 458 et 357'\nassert abs(moyenne - 2445.3333) < 0.01, 'la moyenne est sum(ventes) / len(ventes)'", aide: "[v for v in ventes if v < 500], puis sum(ventes) / len(ventes)" }],
  q: [["Pour a = [5, 8, 9], que vaut a[1] ?", ["5", "8", "9"], 1, "On compte à partir de 0."]] },
{ id: "py4", t: "Les dictionnaires", d: 20,
  p: "Un dictionnaire Python ressemble au JSON d'une API. Tu vas l'utiliser tout le temps.",
  c: `${code('client = {"nom": "Studio Pixel", "ville": "Paris"}\nprint(client["ville"])\nclient["segment"] = "PME"\n\nca = {}\nfor ville, montant in [("Paris", 100), ("Lille", 50), ("Paris", 30)]:\n    ca[ville] = ca.get(ville, 0) + montant')}
<p>Le dernier bloc est un <b>GROUP BY</b> écrit à la main : <code>get(ville, 0)</code> donne 0 si la ville n'est pas encore là.</p>
${cle("On accède par la clé, pas par une position.")}`,
  ex: [{ y: "Compte le nombre de ventes par vendeur dans le dictionnaire nb.", dep: 'vendeurs = ["Inès", "Karim", "Inès", "Léa", "Karim", "Inès"]\n\nnb = {}\n', sol: 'vendeurs = ["Inès", "Karim", "Inès", "Léa", "Karim", "Inès"]\nnb = {}\nfor v in vendeurs:\n    nb[v] = nb.get(v, 0) + 1', test: "assert nb == {'Inès': 3, 'Karim': 2, 'Léa': 1}, 'On attend Inès 3, Karim 2, Léa 1'", aide: "for v in vendeurs: puis nb[v] = nb.get(v, 0) + 1" }],
  q: [["Que renvoie d.get(\"x\", 0) si x n'existe pas ?", ["une erreur", "0", "None"], 1, "Le second argument est la valeur par défaut."]] },
{ id: "py5", t: "Écrire ses fonctions", d: 20,
  p: "Une fonction bien nommée se teste, se réutilise et s'explique devant un jury.",
  c: `${code('def marge(prix, cout, quantite=1):\n    """Marge totale en euros."""\n    return (prix - cout) * quantite\n\nmarge(229, 160)       # 69\nmarge(229, 160, 5)    # 345')}
<p><code>quantite=1</code> est une valeur par défaut. <code>return</code> renvoie le résultat ; <code>print</code> ne fait que l'afficher.</p>
${cle("Une fonction fait une seule chose. Si son nom contient « et », coupe-la en deux.")}`,
  ex: [{ y: "Écris la fonction evolution(ancien, nouveau) qui renvoie l'évolution en % arrondie à 1 décimale. Si ancien vaut 0, renvoie None.", dep: "def evolution(ancien, nouveau):\n    ", sol: "def evolution(ancien, nouveau):\n    if ancien == 0:\n        return None\n    return round((nouveau - ancien) / ancien * 100, 1)", test: "assert evolution(8000, 10000) == 25, 'evolution(8000, 10000) doit donner 25.0'\nassert evolution(300, 200) == -33.3, 'evolution(300, 200) doit donner -33.3'\nassert evolution(0, 50) is None, 'Si ancien vaut 0, renvoie None'", aide: "Teste ancien == 0 d'abord, puis round((nouveau - ancien) / ancien * 100, 1)" }],
  q: [["Une fonction sans return renvoie…", ["0", "None", "le dernier calcul"], 1, "Il faut écrire return pour récupérer le résultat."]] },
{ id: "py6", t: "Lire un fichier CSV", d: 20,
  p: "Le CSV est le format d'échange le plus courant : export de CRM, de tickets, de ventes.",
  c: `${code('import csv\n\nwith open("ventes.csv", encoding="utf-8") as f:\n    lignes = list(csv.DictReader(f))\n\nprint(lignes[0]["ville"])')}
<p>Chaque ligne devient un dictionnaire. Attention : <b>tout arrive en texte</b>, il faut convertir avec <code>int()</code> ou <code>float()</code>. En France, le séparateur est souvent <code>;</code> : <code>csv.DictReader(f, delimiter=";")</code>.</p>
${cle("Des accents illisibles ? C'est l'encodage. Essaie utf-8, puis cp1252 pour un vieux fichier Excel.")}`,
  ex: [{ y: "Le fichier ventes.csv est déjà là (colonnes : date, ville, produit, vendeur, quantite, prix). Calcule ca, le CA total.", dep: 'import csv\n\nwith open("ventes.csv", encoding="utf-8") as f:\n    lignes = list(csv.DictReader(f))\n\nca = 0\n', sol: 'import csv\nwith open("ventes.csv", encoding="utf-8") as f:\n    lignes = list(csv.DictReader(f))\nca = 0\nfor l in lignes:\n    ca += int(l["quantite"]) * int(l["prix"])', test: "assert ca == __CA__, 'Pense à convertir quantite et prix avec int()'", aide: 'for l in lignes: puis ca += int(l["quantite"]) * int(l["prix"])' }],
  q: [["lignes[0][\"quantite\"] vaut \"3\". Son type ?", ["int", "str", "float"], 1, "Un CSV ne contient que du texte."]] },
{ id: "py7", t: "Une vraie petite analyse", d: 30,
  p: "Tu assembles tout : lire, regrouper, trier, conclure. C'est le cœur de ton futur notebook.",
  c: `<p>Pour trier un dictionnaire par valeur, du plus grand au plus petit :</p>
${code('classement = sorted(ca.items(), key=lambda x: x[1], reverse=True)\nmeilleure = classement[0][0]')}
<p><code>items()</code> donne des couples (clé, valeur), et <code>x[1]</code> dit « trie sur la valeur ».</p>
${cle("Vérifie toujours ton résultat autrement : la somme des villes doit redonner le CA total.")}`,
  ex: [{ y: "Avec ventes.csv, construis ca_ville (un dictionnaire ville vers CA), puis meilleure, le nom de la ville au plus gros CA.", dep: 'import csv\n\nwith open("ventes.csv", encoding="utf-8") as f:\n    lignes = list(csv.DictReader(f))\n\nca_ville = {}\n', sol: 'import csv\nwith open("ventes.csv", encoding="utf-8") as f:\n    lignes = list(csv.DictReader(f))\nca_ville = {}\nfor l in lignes:\n    m = int(l["quantite"]) * int(l["prix"])\n    ca_ville[l["ville"]] = ca_ville.get(l["ville"], 0) + m\nmeilleure = max(ca_ville, key=ca_ville.get)', test: "assert sum(ca_ville.values()) == __CA__, 'La somme des villes doit redonner le CA total'\nassert meilleure == max(ca_ville, key=ca_ville.get), 'meilleure doit être la ville au plus gros CA'", aide: "Le même geste que pour compter par vendeur, mais en ajoutant quantite × prix." }],
  q: [["Comment vérifier un regroupement ?", ["En le relançant", "La somme des groupes doit redonner le total", "En regardant la première ligne"], 1, "Un contrôle simple qui attrape la plupart des erreurs."]] },
{ id: "py8", t: "Découvrir pandas", d: 30,
  p: "pandas est l'outil quotidien du data analyst en Python. Ce que tu as écrit en 8 lignes tient en une.",
  c: `${code('import pandas as pd\n\ndf = pd.read_csv("ventes.csv")\ndf.head()\ndf["ca"] = df["quantite"] * df["prix"]\ndf[df["ville"] == "Paris"]\ndf.groupby("ville")["ca"].sum().sort_values(ascending=False)')}
${tab(["pandas", "SQL"], ['<code>df[df["ville"] == "Paris"]</code>', "WHERE"], ['<code>groupby("ville")["ca"].sum()</code>', "GROUP BY et SUM"], ["<code>merge</code>", "JOIN"], ["<code>sort_values</code>", "ORDER BY"])}
<p>Pour pratiquer sans rien installer, ouvre un notebook gratuit sur Google Colab. Le bouton ci-dessous copie le contenu de ventes.csv.</p>
${cle("Commence toujours par df.head(), df.info() et df.describe() : tu vois tout de suite les types faux et les trous.")}`,
  ex: [{ o: "Écris la ligne pandas qui donne le CA moyen par vendeur, du plus grand au plus petit. Puis dis à quelle requête SQL elle correspond.", min: 50, attendus: ['df.groupby("vendeur")["ca"].mean()', ".sort_values(ascending=False)", "SELECT vendeur, AVG(ca) … GROUP BY vendeur ORDER BY … DESC"] }],
  q: [["Quel est l'équivalent pandas de JOIN ?", ["concat", "merge", "groupby"], 1, "concat empile, merge relie par une clé."]] }
]});
