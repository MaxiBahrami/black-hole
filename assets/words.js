/* The words of the home page in three languages. The fixed English words stand in index.html; the choice is shared with the labs. */
(function () {
"use strict";
const HOME = window.HOME = { calm: false, heard: [] };
/* words that the programs put in: {0} is a number */
const EN = { edge: "{0} × the edge", min: "{0} h {1} min", days: "{0} days", lost: "Too close. It never comes back.", bends: "It bends by {0}° and flies on.", round: "It goes round the hole, and gets away.", straight: "It bends only a little: {0}°.", found: "You found the limit! Einstein's exact answer is 2.598.", away: "{0} × the edge.", playing: "Playing" };
const WORDS = {
  sv: { doc: "Utforska svarta hål", desc: "Flyg till ett svart hål, fall in och hör två av dem krocka. Riktig fysik, direkt i webbläsaren, gratis för alla.",
    skip: "Gå till labben", name: "Utforska svarta hål", main: "Huvudmeny", language: "Språk", labs: "Labb", sound: "Ljud", physics: "Fysiken", teachers: "För lärare",
    heroAlt: "Ett svart hål med en glödande skiva av gas. Gravitationen böjer ljuset från skivans baksida upp över toppen.", distance: "Avstånd till kanten", hour: "1 timme här, därhemma:",
    title: "Fall in i ett svart hål", lead: "Riktig fysik, direkt i webbläsaren. Scrolla, så faller du.", start: "Börja utforska", tour: "Ta rundturen på 5 minuter",
    f1: "Bågen är skivans baksida", g1: "Gasen ligger platt, som Saturnus ringar. Gravitationen böjer dess ljus upp och över hålet, så att du ser det som är gömt bakom.",
    f2: "Ena sidan lyser starkare", g2: "Där rusar gasen mot dig, med upp till halva ljusets fart.",
    f3: "Här går ljuset i cirklar", g3: "Du tittar åt sidan. I rätt riktning skulle du kunna se ditt eget bakhuvud.",
    f4: "Din klocka går med halv fart", g4: "Stanna här i 3 år, så går det 6 år därhemma. Hela himlen börjar krympa ovanför dig.",
    f5: "Himlen stängs", g5: "Du tittar upp igen. Alla stjärnor ryms i ett litet fönster, och det blir mindre. Vid kanten händer inget särskilt. Du kan bara inte komma ut längre.",
    aimTitle: "Kasta lite ljus", aimLead: "Siktar du nära försvinner det. Siktar du långt ifrån böjs det. Någonstans däremellan finns en exakt gräns. Kan du hitta den?", aimAt: "Sikta", raysAlt: "Ljus flyger förbi ett svart hål från vänster till höger.",
    labsTitle: "Sex labb. Ingen ger dig svaret.", labsLead: "Varje labb är ett litet experiment som du gör själv. Välj Skola, Högskola eller Master och börja var du vill.",
    l1: "Ett svart hål", p1: "Sväva över den glödande gasen, kasta in saker och stäng sedan av raketen.", l2: "Två svarta hål krockar", p2: "Ändra hålen och lös en mystisk signal.", l3: "Ta fotot", p3: "Bygg ett teleskop stort som jorden och väg hålet.",
    l4: "Hitta en riktig krock", p4: "Rensa bruset från LIGO:s riktiga inspelning från 2015.", l5: "Vårt eget svarta hål", p5: "Följ fem riktiga stjärnor i mitten av vår galax.", l6: "Solen och en sönderriven stjärna", p6: "Testa Einstein med en solförmörkelse och slit sedan sönder en stjärna.",
    hearTitle: "Hör två svarta hål krocka", hearLead: "Den 14 september 2015 gick den här vågen genom jorden, och genom alla på den. Det var den första som någonsin mätts.", high: "Spela den, 4 gånger högre ton", real: "Spela den riktiga tonen", phones: "Den riktiga tonen är mycket låg. Använd hörlurar.", slow: "Bilden är beräknad, och ungefär 60 gånger långsammare än den riktiga krocken.",
    proofTitle: "Är det sant?", proofLead: "Ljus nära ett svart hål följer en enda kort ekvation. Vi löser den och jämför svaren med det som forskare vet.", what: "Vad", here: "Här", known: "Känt värde", r1: "Hur mycket solen böjer stjärnljus", r2: "Hur nära ljus kan passera, i horisonter", r3: "De två hålen från 2015, i solar", r4: "Hålet i M87, i miljarder solar", simple: "Vad som är förenklat, och varför",
    teachTitle: "En lektion, klar att använda", teachLead: "45 minuter med en guide på en sida, två arbetsblad och svaren.", atlasTitle: "Riktiga data, med felstaplar", atlasLead: "Alla 492 uppmätta krockar. Filtrera dem, rita diagram och ladda ner siffrorna.", bookTitle: "Din egen forskning", bookLead: "En ny utmaning varje måndag. Skicka hela experimentet till en vän i en enda länk.",
    end: "Flyg dit själv nu", free: "Gratis. Inget konto, inget att installera.", help: "Var något svårt att förstå?", tell: "Berätta på GitHub", or: "eller se", next: "vad som kommer härnäst", made: "Gjord av Maximilian.", private: "Dina svar stannar i din webbläsare.",
    edge: "{0} × kanten", min: "{0} h {1} min", days: "{0} dagar", lost: "För nära. Det kommer aldrig tillbaka.", bends: "Det böjs {0}° och flyger vidare.", round: "Det går runt hålet och kommer undan.", straight: "Det böjs bara lite: {0}°.", found: "Du hittade gränsen! Einsteins exakta svar är 2,598.", away: "{0} × kanten.", playing: "Spelar" },
  fr: { doc: "Explorer un trou noir", desc: "Vole vers un trou noir, tombe dedans et écoute deux trous noirs se heurter. De la vraie physique, en direct dans ton navigateur, gratuite pour tous.",
    skip: "Aller aux labos", name: "Explorer un trou noir", main: "Menu principal", language: "Langue", labs: "Labos", sound: "Son", physics: "La physique", teachers: "Pour les enseignants",
    heroAlt: "Un trou noir avec un disque de gaz brillant. La gravité courbe la lumière de l'arrière du disque par-dessus le trou.", distance: "Distance du bord", hour: "1 heure ici, chez toi :",
    title: "Tombe dans un trou noir", lead: "De la vraie physique, en direct dans ton navigateur. Fais défiler, et tu tombes.", start: "Commencer à explorer", tour: "Faire la visite de 5 minutes",
    f1: "L'arche est l'arrière du disque", g1: "Le gaz est plat, comme les anneaux de Saturne. La gravité courbe sa lumière par-dessus le trou : tu vois ce qui est caché derrière.",
    f2: "Un côté brille plus", g2: "Là, le gaz fonce vers toi, jusqu'à la moitié de la vitesse de la lumière.",
    f3: "Ici, la lumière tourne en rond", g3: "Tu regardes de côté. Dans la bonne direction, tu pourrais voir l'arrière de ta propre tête.",
    f4: "Ton horloge va à la moitié de sa vitesse", g4: "Reste ici 3 ans, et 6 ans passent chez toi. Tout le ciel commence à rétrécir au-dessus de toi.",
    f5: "Le ciel se ferme", g5: "Tu regardes à nouveau vers le haut. Toutes les étoiles tiennent dans une petite fenêtre, et elle rétrécit. Au bord, rien de spécial ne se passe. Tu ne peux juste plus sortir.",
    aimTitle: "Lance de la lumière", aimLead: "Vise près, et elle est perdue. Vise loin, et elle se courbe. Entre les deux, il y a une limite exacte. Peux-tu la trouver ?", aimAt: "Viser", raysAlt: "De la lumière passe près d'un trou noir, de gauche à droite.",
    labsTitle: "Six labos. Personne ne te donne la réponse.", labsLead: "Chacun est une petite expérience que tu fais toi-même. Choisis ton niveau et commence où tu veux.",
    l1: "Un trou noir", p1: "Plane au-dessus du gaz brillant, lance des choses, puis coupe ta fusée.", l2: "Deux trous noirs se heurtent", p2: "Change les trous et résous un signal mystère.", l3: "Prends la photo", p3: "Construis un télescope grand comme la Terre et pèse le trou.",
    l4: "Trouve un vrai choc", p4: "Enlève le bruit du vrai enregistrement de LIGO de 2015.", l5: "Notre propre trou noir", p5: "Suis cinq vraies étoiles au centre de notre galaxie.", l6: "Le Soleil et une étoile déchirée", p6: "Teste Einstein avec une éclipse, puis déchire une étoile.",
    hearTitle: "Écoute deux trous noirs se heurter", hearLead: "Le 14 septembre 2015, cette onde a traversé la Terre et tous ses habitants. C'était la première jamais mesurée.", high: "L'écouter, 4 fois plus aigu", real: "Écouter la vraie hauteur", phones: "Le vrai son est très grave. Mets un casque.", slow: "L'image est calculée, et environ 60 fois plus lente que le vrai choc.",
    proofTitle: "Est-ce vrai ?", proofLead: "Près d'un trou noir, la lumière suit une seule équation très courte. Nous la résolvons, puis nous comparons les réponses avec ce que savent les scientifiques.", what: "Quoi", here: "Ici", known: "Valeur connue", r1: "Combien le Soleil courbe la lumière des étoiles", r2: "À quelle distance la lumière peut passer, en horizons", r3: "Les deux trous de 2015, en Soleils", r4: "Le trou de M87, en milliards de Soleils", simple: "Ce qui est simplifié, et pourquoi",
    teachTitle: "Une leçon prête à l'emploi (en anglais)", teachLead: "45 minutes avec un guide d'une page, deux fiches et les réponses.", atlasTitle: "De vraies données, avec barres d'erreur", atlasLead: "Les 492 collisions mesurées. Filtre-les, trace des graphiques et télécharge les chiffres.", bookTitle: "Ta propre recherche", bookLead: "Un nouveau défi chaque lundi. Envoie toute l'expérience à un ami dans un seul lien.",
    end: "Maintenant, vas-y toi-même", free: "Gratuit. Pas de compte, rien à installer.", help: "Quelque chose n'est pas clair ?", tell: "Dis-le-nous sur GitHub", or: "ou regarde", next: "ce qui vient ensuite", made: "Fait par Maximilian.", private: "Tes réponses restent dans ton navigateur.",
    edge: "{0} × le bord", min: "{0} h {1} min", days: "{0} jours", lost: "Trop près. Elle ne revient jamais.", bends: "Elle se courbe de {0}° et continue.", round: "Elle fait le tour du trou, puis s'échappe.", straight: "Elle se courbe à peine : {0}°.", found: "Tu as trouvé la limite ! La réponse exacte d'Einstein est 2,598.", away: "{0} × le bord.", playing: "Lecture" }
};
const KNOWN = ["en", "sv", "fr"], all = s => [...document.querySelectorAll(s)], keep = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const desc = document.querySelector("meta[name=description]"), texts = all("[data-t]").map(e => [e, e.textContent]), names = all("[data-l]").map(e => [e, e.getAttribute("aria-label")]), alts = all("[data-a]").map(e => [e, e.alt]), numbers = all("[data-n]").map(e => [e, e.textContent]), first = [document.title, desc.content];
let lang = "en"; const neat = s => lang === "fr" ? s.replace(/ ([?!:;])/g, "\u00a0$1") : s;
HOME.dec = v => lang === "en" ? String(v) : String(v).replace(".", ",");
HOME.tr = (key, ...n) => neat(((WORDS[lang] || {})[key] || EN[key]).replace(/\{(\d)\}/g, (_, i) => HOME.dec(n[i])));
HOME.words = WORDS; HOME.dynamic = Object.keys(EN);
const show = l => { lang = l; const w = WORDS[l] || {}; document.documentElement.lang = l; document.title = w.doc || first[0]; desc.content = w.desc || first[1];
  for (const [e, en] of texts) e.textContent = neat(w[e.dataset.t] || en);
  for (const [e, en] of names) e.setAttribute("aria-label", w[e.dataset.l] || en);
  for (const [e, en] of alts) e.alt = neat(w[e.dataset.a] || en);
  for (const [e, en] of numbers) e.textContent = l === "en" ? en : en.replace(/\./g, ",");
  for (const b of all("[data-lang]")) b.setAttribute("aria-pressed", b.dataset.lang === l);
  for (const a of all('a[href*="teachers.html"]')) a.href = "explorer/teachers.html" + (l === "sv" ? "?lang=sv" : "?lang=en");
  HOME.heard.forEach(f => f()); };
const asked = new URLSearchParams(location.search).get("lang"), mine = (navigator.languages || ["en"]).map(l => l.slice(0, 2).toLowerCase()).find(l => KNOWN.includes(l)), kept = keep.get("bh-lang"), calm = keep.get("bh-calm");
if (KNOWN.includes(asked)) keep.set("bh-lang", asked);
/* less movement: the same choice as in the labs, or what the device says */
HOME.calm = calm === null ? matchMedia("(prefers-reduced-motion:reduce)").matches : calm === "1"; document.documentElement.classList.toggle("calm", HOME.calm);
show(KNOWN.includes(asked) ? asked : KNOWN.includes(kept) ? kept : mine || "en");
for (const b of all("[data-lang]")) b.onclick = () => { keep.set("bh-lang", b.dataset.lang); show(b.dataset.lang); };
/* over the fall the menu lies on the picture; below it, it gets its own dark bar */
new IntersectionObserver(e => document.querySelector(".top").classList.toggle("solid", !e[e.length - 1].isIntersecting), { rootMargin: "-70px 0px 0px" }).observe(document.querySelector(".fall"));
/* the list of labs: the picture follows the pointer, the keyboard, and the scroll (for screens without a mouse) */
const labs = all(".labs li"), choose = li => { for (const l of labs) l.classList.toggle("on", l === li); }, middle = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) choose(e.target); }, { rootMargin: "-60% 0px -39% 0px" });
for (const li of labs) { middle.observe(li); for (const k of ["pointerenter", "focus"]) li.firstElementChild.addEventListener(k, () => choose(li)); }
})();
