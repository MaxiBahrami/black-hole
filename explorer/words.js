/* The word list: hard words, each explained in one sentence, in all three languages side by side.
   For each language: the word, the explanation, and how the word looks in a text (all its endings). The order matters: a longer
   word stands before a shorter one that is part of it. A word without the third part is only in the list, because it is too common to mark.
   explain.js puts the dotted line under the words. tests/words.test.js checks that every word is really used in the labs. */
(function () {
"use strict";
const BH = globalThis.BH = globalThis.BH || {};
BH.GLOSSARY = {
  hole: {
    en: ["Black hole", "So much mass in so small a space that nothing can get away from it, not even light."],
    sv: ["Svart hål", "Så mycket massa på så liten plats att inget kan ta sig därifrån, inte ens ljus."],
    fr: ["Trou noir", "Tant de masse dans un si petit espace que rien ne peut s'en échapper, pas même la lumière."] },
  horizon: {
    en: ["Horizon", "The edge of a black hole: nothing that crosses it, not even light, can come back out.", "horizons?|edge"],
    sv: ["Horisont", "Kanten på ett svart hål: inget som passerar den, inte ens ljus, kan komma ut igen.", "horisont(?:en|er|erna)?s?|kantens?|hålets kant"],
    fr: ["Horizon", "Le bord d'un trou noir : rien de ce qui le franchit, pas même la lumière, ne peut ressortir.", "horizons?|bord"] },
  shadow: {
    en: ["Shadow", "The dark disk in the picture: it is bigger than the hole itself, because light that passes too close is caught too.", "shadow"],
    sv: ["Skugga", "Den mörka skivan i bilden: den är större än själva hålet, eftersom ljus som passerar för nära också fångas.", "skugga(?:n|ns)?"],
    fr: ["Ombre", "Le disque sombre dans l'image : il est plus grand que le trou lui-même, car la lumière qui passe trop près est capturée aussi.", "ombre"] },
  photon: {
    en: ["Photon orbit", "The distance from a black hole where light itself can go round in a circle.", "photon (?:orbit|sphere)"],
    sv: ["Fotonbana", "Avståndet från ett svart hål där själva ljuset kan gå runt i en cirkel.", "foton(?:banan?|sfären?)"],
    fr: ["Orbite des photons", "La distance d'un trou noir où la lumière elle-même peut tourner en rond.", "(?:orbite des|sphère de) photons"] },
  isco: {
    en: ["Last stable orbit", "The closest you can steadily circle a black hole: any nearer, and one small push sends you in.", "last (?:stable|safe) orbit"],
    sv: ["Sista stabila banan", "Så nära du stadigt kan kretsa runt ett svart hål: kommer du närmare räcker en liten knuff för att du ska falla in.", "sista (?:stabila|säkra) banan"],
    fr: ["Dernière orbite stable", "Le plus près où tu peux tourner de façon stable autour d'un trou noir : plus près, une petite poussée te fait tomber dedans.", "dernière orbite (?:stable|sûre)"] },
  orbit: {
    en: ["Orbit", "The path of something that keeps going round something heavier, like the Moon round the Earth."],
    sv: ["Omloppsbana", "Vägen för något som hela tiden går runt något tyngre, som månen runt jorden."],
    fr: ["Orbite", "Le chemin de ce qui tourne sans arrêt autour de quelque chose de plus lourd, comme la Lune autour de la Terre."] },
  ergosphere: {
    en: ["Ergosphere", "The region just outside a spinning black hole where space is dragged along so fast that nothing can stand still.", "ergosphere"],
    sv: ["Ergosfär", "Området precis utanför ett roterande svart hål där rummet dras med så snabbt att inget kan stå stilla.", "ergosfär(?:en)?s?"],
    fr: ["Ergosphère", "La région juste à l'extérieur d'un trou noir en rotation, où l'espace est entraîné si vite que rien ne peut rester immobile.", "ergosphère"] },
  spin: {
    en: ["Spin", "How fast a black hole turns: from 0, not at all, to 1, the fastest that is possible.", "spin"],
    sv: ["Spinn", "Hur snabbt ett svart hål roterar: från 0, inte alls, till 1, det snabbaste som är möjligt.", "spinn(?:et)?|rotation(?:en)?"],
    fr: ["Rotation", "La vitesse à laquelle un trou noir tourne : de 0, pas du tout, à 1, la plus rapide possible.", "rotation(?! (?:est dessinée|totale))"] },
  singularity: {
    en: ["Singularity", "Where Einstein's equations give infinite answers and stop working, such as deep inside a black hole.", "singularit(?:y|ies)"],
    sv: ["Singularitet", "Där Einsteins ekvationer ger oändliga svar och slutar fungera, till exempel djupt inne i ett svart hål.", "singularitet(?:en|er|erna)?s?"],
    fr: ["Singularité", "Là où les équations d'Einstein donnent des réponses infinies et ne marchent plus, par exemple au fond d'un trou noir.", "singularités?"] },
  wormhole: {
    en: ["Wormhole", "A tunnel between two places far apart: Einstein's equations allow it, but nobody has ever found one.", "wormholes?"],
    sv: ["Maskhål", "En tunnel mellan två platser långt från varandra: Einsteins ekvationer tillåter den, men ingen har någonsin hittat en.", "maskhål(?:et|en)?s?"],
    fr: ["Trou de ver", "Un tunnel entre deux endroits très éloignés : les équations d'Einstein le permettent, mais personne n'en a jamais trouvé.", "trous? de ver"] },
  fall: {
    en: ["Free fall", "Falling with no rocket and no ground to stop you: you feel weightless, like an astronaut in a space station.", "free fall"],
    sv: ["Fritt fall", "Att falla utan raket och utan mark som stoppar dig: du känner dig tyngdlös, som en astronaut i en rymdstation.", "fritt fall"],
    fr: ["Chute libre", "Tomber sans fusée et sans sol pour t'arrêter : tu te sens en apesanteur, comme un astronaute dans une station spatiale.", "chute libre"] },
  tides: {
    en: ["Tides", "Gravity pulls harder on your near side than on your far side, and that stretches you.", "tides?|tidal"],
    sv: ["Tidvattenkraft", "Gravitationen drar hårdare i den sida av dig som är närmast än i den som är längst bort, och det töjer ut dig.", "tidvatten(?:kraft(?:en|er|erna)?)?"],
    fr: ["Marées", "La gravité tire plus fort sur ton côté le plus proche que sur l'autre, et cela t'étire.", "marées?"] },
  wave: {
    en: ["Gravitational wave", "A ripple in space itself that travels at the speed of light, made when heavy things race round each other.", "gravitational waves?"],
    sv: ["Gravitationsvåg", "En krusning i själva rummet som färdas med ljusets fart och uppstår när tunga saker rusar runt varandra.", "gravitationsvåg(?:en|or|orna)?"],
    fr: ["Onde gravitationnelle", "Une ride de l'espace lui-même, qui voyage à la vitesse de la lumière et naît quand des objets lourds tournent très vite l'un autour de l'autre.", "ondes? gravitationnelles?"] },
  chirpmass: {
    en: ["Chirp mass", "One number made from both masses: it decides how fast the tone rises, so the wave shows it best.", "chirp mass"],
    sv: ["Chirpmassa", "Ett enda tal av båda massorna: det bestämmer hur snabbt tonen stiger, så det är det som vågen visar bäst.", "chirpmassan?"],
    fr: ["Masse de chirp", "Un seul nombre tiré des deux masses : il décide de la vitesse à laquelle le ton monte, donc c'est lui que l'onde montre le mieux.", "masse de chirp"] },
  chirp: {
    en: ["Chirp", "The signal of two black holes just before they crash: turned into sound, it gets higher and louder, faster and faster.", "chirp"],
    sv: ["Chirp", "Signalen från två svarta hål precis innan de krockar: som ljud blir den ljusare och starkare, allt snabbare.", "chirp(?:en|et)?"],
    fr: ["Chirp (gazouillis)", "Le signal de deux trous noirs juste avant leur collision : transformé en son, il devient plus aigu et plus fort, de plus en plus vite.", "chirp|gazouillis"] },
  ringdown: {
    en: ["Ringdown", "The last tone of a new black hole, which fades away like a bell after one hit.", "ringdown"],
    sv: ["Ringning", "Den sista tonen från ett nytt svart hål, som dör bort som en klocka efter ett slag.", "ringning(?:en)?s?"],
    fr: ["Relaxation", "Le dernier ton d'un nouveau trou noir, qui s'éteint comme une cloche après un seul coup.", "relaxation"] },
  detector: {
    en: ["Detector", "Here: an instrument with two arms, each 4 km long, that feels when a wave makes them a tiny bit longer or shorter.", "detectors?"],
    sv: ["Detektor", "Här: ett instrument med två armar, 4 km långa var, som känner när en våg gör dem en aning längre eller kortare.", "detektor(?:n|er|erna)?s?"],
    fr: ["Détecteur", "Ici : un instrument avec deux bras de 4 km chacun, qui sent quand une onde les rend un tout petit peu plus longs ou plus courts.", "détecteurs?"] },
  strain: {
    en: ["Strain", "How much a wave stretches a length, as a share of the whole length.", "strain"],
    sv: ["Töjning", "Hur mycket en våg töjer en längd, som en andel av hela längden.", "råa töjningen|töjningen(?= h\\()"],
    fr: ["Déformation", "De combien une onde étire une longueur, comparé à la longueur entière.", "déformation"] },
  noise: {
    en: ["Noise", "Everything a measurement picks up that is not the signal, such as the shaking of the ground.", "noise"],
    sv: ["Brus", "Allt som en mätning fångar upp och som inte är signalen, till exempel markens skakningar.", "brus(?:et)?"],
    fr: ["Bruit", "Tout ce qu'une mesure capte et qui n'est pas le signal, comme les tremblements du sol.", "bruit"] },
  filter: {
    en: ["Matched filter", "A way to find a known shape in noise: slide the computed wave along the recording, and see where it fits best.", "matched filter"],
    sv: ["Matchat filter", "Ett sätt att hitta en känd form i brus: skjut den beräknade vågen längs inspelningen och se var den passar bäst.", "matchat filter"],
    fr: ["Filtre adapté", "Une façon de trouver une forme connue dans du bruit : fais glisser l'onde calculée le long de l'enregistrement et regarde où elle correspond le mieux.", "filtre adapté"] },
  doppler: {
    en: ["Doppler effect", "Waves from something that comes towards you are squeezed, and from something that leaves they are stretched, like the siren of a passing ambulance.", "Doppler effect"],
    sv: ["Dopplereffekt", "Vågor från något som kommer mot dig trycks ihop, och från något som åker bort dras de ut, som sirenen på en ambulans som kör förbi.", "dopplereffekt(?:en)?"],
    fr: ["Effet Doppler", "Les ondes de ce qui vient vers toi sont serrées, et celles de ce qui s'éloigne sont étirées, comme la sirène d'une ambulance qui passe.", "effet Doppler"] },
  redshift: {
    en: ["Redshift", "How much light or a wave is stretched on its way to us: light gets redder, and a tone gets lower.", "redshift"],
    sv: ["Rödförskjutning", "Hur mycket ljus eller en våg dras ut på vägen till oss: ljus blir rödare och en ton blir mörkare.", "rödförskjutning(?:en)?"],
    fr: ["Décalage vers le rouge", "De combien la lumière ou une onde est étirée en venant vers nous : la lumière devient plus rouge, et un ton plus grave.", "décalage vers le rouge"] },
  neutron: {
    en: ["Neutron star", "What is left of a big star after it has exploded: heavier than the Sun, but only about 25 km wide.", "neutron stars?"],
    sv: ["Neutronstjärna", "Det som är kvar av en stor stjärna när den har exploderat: tyngre än solen, men bara ungefär 25 km bred.", "neutronstjärn(?:a|an|or|orna)s?"],
    fr: ["Étoile à neutrons", "Ce qui reste d'une grosse étoile après son explosion : plus lourd que le Soleil, mais large d'environ 25 km seulement.", "étoiles? à neutrons"] },
  quasar: {
    en: ["Quasar", "The very bright centre of a distant galaxy, where gas falls into a giant black hole.", "quasars?"],
    sv: ["Kvasar", "Den mycket ljusa mitten av en avlägsen galax, där gas faller in i ett jättestort svart hål.", "kvasar(?:en|er|erna)?s?"],
    fr: ["Quasar", "Le centre très lumineux d'une galaxie lointaine, où du gaz tombe dans un trou noir géant.", "quasars?"] },
  lightyear: {
    en: ["Light year", "The distance that light travels in one year, about 9,500 billion km.", "light[ -]years?"],
    sv: ["Ljusår", "Sträckan som ljuset hinner på ett år, ungefär 9 500 miljarder km.", "ljusår(?:en|et)?s?"],
    fr: ["Année-lumière", "La distance que la lumière parcourt en un an, environ 9 500 milliards de km.", "années?-lumière"] },
  galaxy: {
    en: ["Galaxy", "A huge island of stars, gas and dust: ours, the Milky Way, has more than 100 billion stars.", "galax(?:y|ies)"],
    sv: ["Galax", "En jättestor ö av stjärnor, gas och stoft: vår egen, Vintergatan, har mer än 100 miljarder stjärnor.", "galax(?:en|er|erna)?s?"],
    fr: ["Galaxie", "Une île immense d'étoiles, de gaz et de poussière : la nôtre, la Voie lactée, a plus de 100 milliards d'étoiles.", "galaxies?"] },
  eclipse: {
    en: ["Eclipse of the Sun", "The Moon moves in front of the Sun and hides it: if it hides all of it, the day goes dark for a few minutes.", "eclipse"],
    sv: ["Solförmörkelse", "Månen rör sig in framför solen och döljer den: om den döljer hela solen blir dagen mörk i några minuter.", "solförmörkelse(?:n|r|rna)?s?"],
    fr: ["Éclipse de Soleil", "La Lune passe devant le Soleil et le cache : si elle le cache entièrement, il fait nuit en plein jour pendant quelques minutes.", "éclipse"] },
  arcsecond: {
    en: ["Arc second (″)", "A tiny angle: there are 3,600 of them in one degree, and a coin 5 km away is about one arc second wide.", "arc ?seconds?"],
    sv: ["Bågsekund (″)", "En mycket liten vinkel: det går 3 600 på en grad, och ett mynt på 5 km avstånd är ungefär en bågsekund brett.", "bågsekund(?:er)?"],
    fr: ["Seconde d'arc (″)", "Un angle minuscule : il y en a 3 600 dans un degré, et une pièce de monnaie à 5 km est large d'environ une seconde d'arc.", "secondes? d'arc"] },
  au: {
    en: ["AU (astronomical unit)", "The distance from the Earth to the Sun, about 150 million km.", "AU"],
    sv: ["AU (astronomisk enhet)", "Avståndet från jorden till solen, ungefär 150 miljoner km.", "AU"],
    fr: ["UA (unité astronomique)", "La distance de la Terre au Soleil, environ 150 millions de km.", "UA"] },
  muas: {
    en: ["µas (microarcsecond)", "A tiny angle: an orange on the Moon, seen from the Earth, is about 40 µas wide.", "µas|microarcseconds?"],
    sv: ["µas (mikrobågsekund)", "En mycket liten vinkel: en apelsin på månen är ungefär 40 µas bred, sedd från jorden.", "µas|mikrobågsekund(?:er)?"],
    fr: ["µas (microseconde d'arc)", "Un angle minuscule : une orange sur la Lune, vue de la Terre, est large d'environ 40 µas.", "µas|microsecondes? d'arc"] },
  length: {
    en: ["Gravity length", "The ruler for black holes: 1.48 km for every Sun of mass, half the radius of a hole that doesn't spin.", "gravity lengths?"],
    sv: ["Gravitationslängd", "Måttstocken för svarta hål: 1,48 km för varje sol av massa, halva radien hos ett hål som inte roterar.", "gravitationslängd(?:en|er|erna)?"],
    fr: ["Longueur de gravité", "La règle pour mesurer les trous noirs : 1,48 km par Soleil de masse, la moitié du rayon d'un trou qui ne tourne pas.", "longueurs? de gravité"] },
  proper: {
    en: ["Proper time", "The time that a clock shows when it travels with you.", "proper time"],
    sv: ["Egentid", "Den tid som en klocka visar när den reser med dig.", "egentid(?:en)?"],
    fr: ["Temps propre", "Le temps qu'indique une horloge qui voyage avec toi.", "temps propre"] },
  geodesic: {
    en: ["Geodesic", "The straightest possible path through curved space and time: everything that falls freely follows one.", "geodesics?"],
    sv: ["Geodet", "Den rakaste möjliga vägen genom krökt rum och tid: allt som faller fritt följer en sådan.", "(?:noll)?geodet(?:en|er|erna)?"],
    fr: ["Géodésique", "Le chemin le plus droit possible dans l'espace et le temps courbés : tout ce qui tombe librement en suit une.", "géodésiques?"] },
  metric: {
    en: ["Metric", "The formula that gives the distance between two nearby points in space and time.", "metric"],
    sv: ["Metrik", "Formeln som ger avståndet mellan två närliggande punkter i rum och tid.", "metrik(?:en)?"],
    fr: ["Métrique", "La formule qui donne la distance entre deux points voisins dans l'espace et le temps.", "métrique"] },
  penrose: {
    en: ["Penrose process", "A way to take energy from a spinning black hole: something splits near it, one part falls in, and the other flies out with more energy than before.", "Penrose process"],
    sv: ["Penroseprocessen", "Ett sätt att ta energi från ett roterande svart hål: något delar sig nära hålet, den ena delen faller in och den andra flyger ut med mer energi än förut.", "penroseprocessen"],
    fr: ["Processus de Penrose", "Une façon de prendre de l'énergie à un trou noir en rotation : un objet se casse tout près, un morceau tombe dedans et l'autre repart avec plus d'énergie qu'avant.", "processus de Penrose"] },
  hawking: {
    en: ["Hawking radiation", "The very weak glow that black holes should have, according to Stephen Hawking: nobody has seen it yet.", "Hawking radiation"],
    sv: ["Hawkingstrålning", "Det mycket svaga sken som svarta hål borde ha, enligt Stephen Hawking: ingen har sett det än.", "hawkingstrålning(?:en)?"],
    fr: ["Rayonnement de Hawking", "La lueur très faible que les trous noirs devraient avoir, selon Stephen Hawking : personne ne l'a encore vue.", "rayonnement de Hawking"] }
};
/* places that hold one of the words but mean something else: names, and the edges of other things */
const NAMES = ["Event Horizon Telescope|Gravitational Wave Open Science Center|Cauchy horizon|horizon de Cauchy", "edge of the (?=shadow|ergosphere|Sun|orbit)|(?:second|inner|outer) edge|not close to the edge|0\\.88 at the edge|Edge, Firefox",
  "inre kanten|låg nära kanten|0,88 vid kanten", "bord (?=de l'(?:ombre|ergosphère|orbite)|du Soleil|extérieur|intérieur)|d'un bord à l'autre|deuxième bord|pas près du bord|0,88 au bord"].join("|");
/* find(text, lang): the places in a text where a word of the list stands, each word once: [{ id, at, end }] */
const made = {}, letter = /[\p{L}\p{N}]/u;
BH.findWords = (text, lang) => {
  if (!made[lang]) { const ids = [], parts = [NAMES]; for (const [id, w] of Object.entries(BH.GLOSSARY).map(([id, w]) => [id, w[lang]]).sort((a, b) => (b[1][0].length - a[1][0].length))) if (w[2]) { ids.push(id); parts.push(w[2]); } made[lang] = { ids, re: new RegExp(parts.map((p, i) => i ? `(${p})(?![\\p{L}\\p{N}])` : `(${p})`).join("|"), "giu") }; }
  const { ids, re } = made[lang], out = [], had = new Set(); let m; re.lastIndex = 0;
  while ((m = re.exec(text))) { const at = m.index, end = at + m[0].length; if (letter.test(text[at - 1] || "")) { re.lastIndex = at + 1; continue; }
    const n = m.slice(1).findIndex(g => g !== undefined); if (n > 0 && !had.has(ids[n - 1])) { had.add(ids[n - 1]); out.push({ id: ids[n - 1], at, end }); } }
  return out; };
if (typeof module !== "undefined") module.exports = BH;
})();
