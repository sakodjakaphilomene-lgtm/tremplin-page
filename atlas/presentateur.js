// La personne qui anime les cours en vidéo : dessinée en SVG, des hanches à la tête, bras articulés, bouche et regard vivants.
// La pose se choisit avec data-pose sur le film : repos, montre (le tableau), explique, insiste, salue.
const Presentateur = (() => {
  // rythme et ton règlent la voix de l'appareil. monde : le grand aplat, les rayons et l'encre de toute la page.
  const GENS = {
    ines: { nom: "Inès", style: "Précise et posée", mot: "On prend une question réelle, et on la résout pas à pas.", monde: ["#ffcc1f", "#ff9a1f", "#1b1200"], salut: "Salut ! Prends un café, on démarre fort.", rythme: .98, ton: 1.04, peau: "#c98a5e", ombre: "#ab6e45", cheveux: "#2b1a17", veste: "#ff5c8a", pli: "#dd3f6e", haut: "#fff7ee", levre: "#8c3a3a" },
    malik: { nom: "Malik", style: "Droit au but", mot: "Je te montre, tu refais, et c'est acquis.", monde: ["#5fa4ff", "#9fd0ff", "#07132b"], salut: "Allez, quatre minutes et c'est plié.", rythme: 1.08, ton: .82, peau: "#8d5a3b", ombre: "#6f432a", cheveux: "#1a1413", veste: "#ffc845", pli: "#e2a51f", haut: "#ffffff", levre: "#5e2c25", barbe: 1 },
    alex: { nom: "Alex", style: "Curiosité et questions", mot: "Et si on se trompait exprès, pour voir ce qui casse ?", monde: ["#ff7f5c", "#ffb48f", "#2a0b03"], salut: "On va se tromper exprès. Tu vas voir, c'est drôle.", rythme: 1.02, ton: 1.1, peau: "#f0c3a0", ombre: "#d9a17c", cheveux: "#a4552b", veste: "#2f8f74", pli: "#22725b", haut: "#eef6fb", levre: "#a34b48", lunettes: 1 },
    awa: { nom: "Awa", style: "Énergie et élan", mot: "Tu l'as déjà fait sans le savoir. Regarde !", monde: ["#b8f23c", "#efff7a", "#142000"], salut: "Tu gères déjà. Viens, je te le prouve !", rythme: 1.1, ton: 1.15, peau: "#7a4a30", ombre: "#5e3623", cheveux: "#1c1210", veste: "#7a5cf0", pli: "#5f43cf", haut: "#ffe9d6", levre: "#7d2f36", creoles: 1 },
    noe: { nom: "Noé", style: "Calme, sans se presser", mot: "On ira à ton rythme. Rien ne presse.", monde: ["#ff8fc0", "#ffd1e4", "#2b0717"], salut: "Tranquille. On y va ensemble.", rythme: .9, ton: .92, peau: "#f3cdaa", ombre: "#dcab85", cheveux: "#d9a24a", veste: "#2c6fb0", pli: "#205a92", haut: "#f7f4ee", levre: "#a8534c" },
    mei: { nom: "Mei", style: "Schémas et exemples", mot: "Un bon dessin, et la formule devient évidente.", monde: ["#1fd1b8", "#8ff0df", "#00241f"], salut: "Je te fais un dessin, et tout devient clair.", rythme: 1, ton: 1.08, peau: "#eec39a", ombre: "#d3a078", cheveux: "#17131c", veste: "#f2f5f8", pli: "#cfd8e1", haut: "#e8475f", levre: "#b04a4f" }
  };
  const derriere = {
    ines: h => `<path d="M113 92C108 34 214 34 209 94C224 118 226 160 214 196C200 214 176 204 161 204S118 214 106 194C96 160 98 118 113 92Z" fill="${h}"/>`,
    malik: () => "", alex: h => `<circle cx="196" cy="42" r="19" fill="${h}"/>`,
    awa: h => `<path d="M160 6C214 4 246 44 240 94C240 130 216 154 190 156H130C104 154 80 130 80 94C74 44 106 4 160 6Z" fill="${h}"/>`, noe: () => "",
    mei: h => `<path d="M110 90C104 30 216 30 210 90C214 114 214 132 208 150C196 158 180 156 172 150H148C140 156 124 158 112 150C106 132 106 114 110 90Z" fill="${h}"/>`
  };
  const devant = {
    ines: h => `<path d="M119 104C112 44 150 36 164 38C204 38 210 74 202 106C200 84 188 70 170 62C156 82 134 80 119 104Z" fill="${h}"/><path d="M119 100C116 122 114 142 120 160C108 150 104 118 112 92Z" fill="${h}"/><path d="M203 100C206 122 208 142 202 162C214 150 218 118 210 92Z" fill="${h}"/>`,
    malik: h => `<path d="M118 96C112 40 138 30 162 30S210 40 203 96C201 82 198 74 193 66C176 60 146 60 128 66C123 74 120 84 118 96Z" fill="${h}"/>`,
    alex: h => `<path d="M118 100C108 42 148 32 170 36C202 38 210 66 203 100C200 82 192 70 180 64C160 74 134 70 118 100Z" fill="${h}"/>`,
    awa: h => `<path d="M117 98C112 48 144 34 162 34S210 48 203 98C200 78 190 64 160 62C130 64 120 78 117 98Z" fill="${h}"/><path d="M112 66C130 44 190 44 208 66L204 78C186 58 134 58 116 78Z" fill="#ffd166"/>`,
    noe: h => `<path d="M117 98C108 66 118 50 130 46C132 32 150 28 160 34C172 24 192 32 192 44C206 48 212 70 203 98C202 86 200 80 194 74C184 78 176 72 172 66C164 76 150 74 146 68C140 78 128 76 124 82C120 86 118 92 117 98Z" fill="${h}"/>`,
    mei: h => `<path d="M116 104C108 44 146 34 162 36C200 36 212 66 204 104C202 94 202 88 200 82H121C118 88 118 96 116 104Z" fill="${h}"/>`
  };
  const bras = (g, cote) => { // un bras articulé : épaule, coude, main
    const s = cote === "d" ? 1 : -1;
    return `<g class="bras ${cote}" transform="translate(${160 + s * 73} 232)"><g class="haut"><path d="M0 0V84" stroke="${cote === "d" ? g.veste : g.pli}" stroke-width="42" stroke-linecap="round"/><g transform="translate(0 84)"><g class="avant"><path d="M0 0V68" stroke="${cote === "d" ? g.veste : g.pli}" stroke-width="35" stroke-linecap="round"/><path d="M0 76V92" stroke="${g.haut}" stroke-width="29"/><g transform="translate(0 92) scale(${s} 1)"><g class="main"><path d="M0 2V20" stroke="${g.peau}" stroke-width="25" stroke-linecap="round"/><path class="doigts" d="M-8 22V37M0 24V41M8 22V37" stroke="${g.peau}" stroke-width="8.500" stroke-linecap="round"/><path class="index" d="M-7 22V52" stroke="${g.peau}" stroke-width="8.500" stroke-linecap="round"/><path class="poing" d="M1 22V29M8 21V27" stroke="${g.ombre}" stroke-width="8.500" stroke-linecap="round"/><path d="M-9 8L-19 20" stroke="${g.peau}" stroke-width="9" stroke-linecap="round"/></g></g></g></g></g></g>`;
  };
  function dessiner(qui = "ines") {
    const g = GENS[qui] || GENS.ines, q = GENS[qui] ? qui : "ines";
    return `<svg class="presente" viewBox="0 0 320 440" aria-hidden="true" fill="none"><g class="souffle">
<g class="tete">${derriere[q](g.cheveux)}</g>${bras(g, "g")}
<path d="M160 180C116 184 88 196 78 224C70 262 72 350 68 446H252C248 350 250 262 242 224C232 196 204 184 160 180Z" fill="${g.veste}"/>
<path d="M126 183C140 192 180 192 194 183L190 446H130Z" fill="${g.haut}"/>
<path d="M142 142H178V184C170 200 150 200 142 184Z" fill="${g.ombre}"/>
<path d="M130 180C104 206 104 236 122 252L112 268C118 330 122 390 120 446H138C140 350 138 262 130 180ZM190 180C216 206 216 236 198 252L208 268C202 330 198 390 200 446H182C180 350 182 262 190 180Z" fill="${g.pli}"/>
<g class="tete"><path d="M119 92C119 46 201 46 201 92C201 132 184 160 160 160S119 132 119 92Z" fill="${g.peau}"/>
<path d="M119 96C110 88 106 108 116 118ZM201 96C210 88 214 108 204 118Z" fill="${g.peau}"/>
${g.barbe ? `<path d="M119 104C122 146 140 164 160 164S198 146 201 104C196 122 188 126 178 124C168 120 152 120 142 124C132 126 124 122 119 104Z" fill="${g.cheveux}"/>` : ""}
<g class="yeux"><path d="M138 100q7-7 14 0M170 100q7-7 14 0" stroke="${g.ombre}" stroke-width="2"/><ellipse cx="145" cy="102" rx="4.200" ry="5" fill="#1d1514"/><ellipse cx="177" cy="102" rx="4.200" ry="5" fill="#1d1514"/><circle cx="146.600" cy="100" r="1.300" fill="#fff"/><circle cx="178.600" cy="100" r="1.300" fill="#fff"/></g>
<g class="sourcils"><path d="M136 89q9-6 17-2M169 87q9-4 17 2" stroke="${g.cheveux}" stroke-width="4.200" stroke-linecap="round"/></g>
<path d="M162 104q5 11-3 14" stroke="${g.ombre}" stroke-width="3" stroke-linecap="round"/>
<g class="b0"><path d="M148 134q13 9 26 0" stroke="${g.levre}" stroke-width="3.600" stroke-linecap="round"/></g><g class="b1"><path d="M149 133q12-4 24 0q-4 10-12 10t-12-10Z" fill="#5a1d20"/><path d="M152 133q9-2 18 0v2h-18Z" fill="#fff"/></g><g class="b2"><ellipse cx="161" cy="137" rx="7" ry="7.500" fill="#5a1d20"/></g>
${g.creoles ? `<circle cx="112" cy="128" r="9" stroke="#ffd166" stroke-width="3.500"/><circle cx="208" cy="128" r="9" stroke="#ffd166" stroke-width="3.500"/>` : ""}${g.lunettes ? `<g stroke="#17263a" stroke-width="3.400"><rect x="131" y="91" width="27" height="22" rx="9"/><rect x="164" y="91" width="27" height="22" rx="9"/><path d="M158 99q3-2 6 0M131 98l-12-3M191 98l10-3"/></g>` : ""}
${devant[q](g.cheveux)}</g>${bras(g, "d")}</g></svg>`;
  }
  const POSES = { titre: ["salue", "explique"], texte: ["explique", "repos", "montre"], liste: ["montre", "explique"], retenir: ["insiste"], fin: ["salue", "explique"] };
  const pose = (genre, n) => { const P = POSES[genre] || ["montre", "explique", "montre", "repos"]; return P[n % P.length]; };
  return { GENS, dessiner, pose };
})();
