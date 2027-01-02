// La langue apprise. Elle est lue avant tout le reste ; en changer recharge la page. Chaque langue a sa route et ses cartes.
const LANGUES = {
  en: { code: "en", nom: "anglais", Nom: "Anglais", de: "d'anglais", adj: "anglaise", region: "en-GB", voix: "GB", style: "anglais britannique", attr: 'lang="en"', courants: "the a to is are was for in on at with not very have has do did will can it they we you my our", journal: "Today…" },
  es: { code: "es", nom: "espagnol", Nom: "Espagnol", de: "d'espagnol", adj: "espagnole", region: "es-ES", voix: "ES", style: "espagnol d'Espagne", attr: 'lang="es"', courants: "el la un una de en con por para no muy es está son tengo tiene que y mi tu su los las", journal: "Hoy…" },
  ar: { code: "ar", nom: "arabe", Nom: "Arabe", de: "d'arabe", adj: "arabe", region: "ar-SA", voix: "SA", style: "arabe standard moderne, avec toutes les voyelles brèves et les chadda sur chaque mot arabe (comme dans un livre pour débutants),", attr: 'lang="ar" dir="rtl"', courants: "فِي مِنْ إِلَى عَلَى هَذَا هَذِهِ أَنَا أَنْتَ هُوَ هِيَ لَا نَعَمْ وَ مَعَ", journal: "اَلْيَوْمَ…" }
};
const LANGUE = LANGUES[(() => { try { return new URLSearchParams(location.search).get("langue") || localStorage.getItem("langues-choix"); } catch { return ""; } })()] || LANGUES[typeof process !== "undefined" && process.env?.LANGUE] || LANGUES.en;
const LA = LANGUE.attr;
if (typeof module !== "undefined") module.exports = { LANGUES, LANGUE };
