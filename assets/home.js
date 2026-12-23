/* The languages of the home page. The English words stand in index.html; the choice is shared with the labs. */
{
  const WORDS = {
    sv: { doc: "Utforska svarta hål", desc: "Flyg till ett svart hål, fall in och hör två av dem krocka. Riktig fysik, direkt i webbläsaren, gratis för alla.",
      skip: "Gå till labben", name: "Utforska svarta hål", main: "Huvudmeny", language: "Språk", labs: "Labb", physics: "Fysiken", teachers: "För lärare",
      heroAlt: "Ett svart hål med en glödande skiva av gas. Gravitationen böjer ljuset från skivans baksida upp över toppen.",
      title: "Fall in i ett svart hål", lead: "Flyg dit, kretsa runt det, passera kanten och hör två av dem krocka. Riktig fysik, direkt i webbläsaren.",
      start: "Börja utforska", tour: "Ta rundturen på 5 minuter", free: "Gratis. Inget konto, inget att installera.", credit: "Ingen konstnärs bild: det böjda ljuset är beräknat med Einsteins ekvation.",
      labsTitle: "Sex labb att försvinna i", labsLead: "Varje labb är ett litet experiment som du gör själv. Välj Skola, Högskola eller Master och börja var du vill.",
      l1: "Ett svart hål", p1: "Sväva över den glödande gasen, kasta ljus mot hålet, stäng sedan av raketen och fall in.",
      l2: "Två svarta hål krockar", p2: "Se vågorna de skickar genom rymden, och hör dem i deras riktiga tonhöjd.",
      l3: "Ta fotot", p3: "Bygg ett teleskop stort som jorden, mät ringen och väg hålet.",
      l4: "Hitta en riktig krock", p4: "Den riktiga inspelningen från LIGO den 14 september 2015. Rensa bort bruset tills den första krock som någonsin mätts syns.",
      l5: "Vårt eget svarta hål", p5: "Följ fem riktiga stjärnor i mitten av vår galax och ta reda på vad de kretsar kring.",
      l6: "Solen och en sönderriven stjärna", p6: "Testa Einstein med en solförmörkelse och skicka sedan en stjärna för nära ett svart hål.",
      proofTitle: "Jämför med det riktiga universum", proofLead: "Ljus nära ett svart hål följer en enda kort ekvation. Vi löser den och jämför sedan svaren med vad forskare har mätt.",
      what: "Vad", here: "Här", known: "Känt värde", r1: "Hur mycket solen böjer stjärnljus", r2: "Hur nära ljus kan passera, i horisonter", r3: "De två hålen från 2015, i solar", r4: "Hålet i M87, i miljarder solar",
      simple: "Vad som är förenklat, och varför", pathsAlt: "Ljusstrålar som passerar ett svart hål: några böjs, en går runt det och några kommer aldrig tillbaka.", paths: "Ljus passerar ett svart hål. Långt bort böjs det. För nära kommer det aldrig tillbaka.",
      teachTitle: "En lektion, klar att använda", teachLead: "45 minuter med en guide på en sida, två arbetsblad och svaren. Klassläget visar en uppgift i taget med stor text.", teachGo: "Öppna lektionen",
      bookTitle: "Din egen forskning", bookLead: "En ny utmaning varje måndag. Mät, skriv ner det och skicka hela experimentet till en vän i en enda länk.", bookGo: "Öppna labboken",
      help: "Var något svårt att förstå? Saknar du något?", tell: "Berätta på GitHub", or: "eller se", next: "vad som kommer härnäst", made: "Gjord av Maximilian.", private: "Inga konton. Dina svar stannar i din webbläsare.", data: "Inspelning: LIGO och Virgo, gwosc.org, CC BY 4.0." },
    fr: { doc: "Explorer un trou noir", desc: "Vole vers un trou noir, tombe dedans et écoute deux trous noirs se heurter. De la vraie physique, en direct dans ton navigateur, gratuite pour tous.",
      skip: "Aller aux labos", name: "Explorer un trou noir", main: "Menu principal", language: "Langue", labs: "Labos", physics: "La physique", teachers: "Pour les enseignants",
      heroAlt: "Un trou noir avec un disque de gaz brillant. La gravité courbe la lumière de l'arrière du disque par-dessus le trou.",
      title: "Tombe dans un trou noir", lead: "Vole jusqu'à lui, tourne autour, passe le bord et écoute deux trous noirs se heurter. De la vraie physique, en direct dans ton navigateur.",
      start: "Commencer à explorer", tour: "Faire la visite de 5 minutes", free: "Gratuit. Pas de compte, rien à installer.", credit: "Ce n'est pas une image d'artiste : la lumière courbée est calculée avec l'équation d'Einstein.",
      labsTitle: "Six labos où se perdre", labsLead: "Chacun est une petite expérience que tu fais toi-même. Choisis ton niveau et commence où tu veux.",
      l1: "Un trou noir", p1: "Plane au-dessus du gaz brillant, lance de la lumière vers le trou, puis coupe ta fusée et tombe.",
      l2: "Deux trous noirs se heurtent", p2: "Vois les ondes qu'ils envoient dans l'espace, et écoute-les à leur vraie hauteur.",
      l3: "Prends la photo", p3: "Construis un télescope grand comme la Terre, mesure l'anneau et pèse le trou.",
      l4: "Trouve un vrai choc", p4: "Le vrai enregistrement de LIGO du 14 septembre 2015. Enlève le bruit jusqu'à voir le premier choc jamais mesuré.",
      l5: "Notre propre trou noir", p5: "Suis cinq vraies étoiles au centre de notre galaxie et découvre autour de quoi elles tournent.",
      l6: "Le Soleil et une étoile déchirée", p6: "Teste Einstein avec une éclipse, puis envoie une étoile trop près d'un trou noir.",
      proofTitle: "Compare avec le véritable univers", proofLead: "Près d'un trou noir, la lumière suit une seule équation très courte. Nous la résolvons, puis nous comparons les réponses avec les mesures des scientifiques.",
      what: "Quoi", here: "Ici", known: "Valeur connue", r1: "Combien le Soleil courbe la lumière des étoiles", r2: "À quelle distance la lumière peut passer, en horizons", r3: "Les deux trous de 2015, en Soleils", r4: "Le trou de M87, en milliards de Soleils",
      simple: "Ce qui est simplifié, et pourquoi", pathsAlt: "Des rayons de lumière passent près d'un trou noir : certains se courbent, un tourne autour et d'autres ne reviennent jamais.", paths: "La lumière passe près d'un trou noir. Loin, elle se courbe. Trop près, elle ne revient jamais.",
      teachTitle: "Une leçon prête à l'emploi", teachLead: "45 minutes avec un guide d'une page, deux fiches et les réponses, en anglais et en suédois. Le mode classe montre une tâche à la fois en grand.", teachGo: "Ouvrir la leçon (en anglais)",
      bookTitle: "Ta propre recherche", bookLead: "Un nouveau défi chaque lundi. Mesure, note tes résultats et envoie toute l'expérience à un ami dans un seul lien.", bookGo: "Ouvrir le cahier de labo",
      help: "Quelque chose n'est pas clair ? Il manque quelque chose ?", tell: "Dis-le-nous sur GitHub", or: "ou regarde", next: "ce qui vient ensuite", made: "Fait par Maximilian.", private: "Pas de compte. Tes réponses restent dans ton navigateur.", data: "Enregistrement : LIGO et Virgo, gwosc.org, CC BY 4.0." }
  };
  const KNOWN = ["en", "sv", "fr"], all = s => [...document.querySelectorAll(s)], keep = { get() { try { return localStorage.getItem("bh-lang"); } catch { return null; } }, set(v) { try { localStorage.setItem("bh-lang", v); } catch {} } };
  const desc = document.querySelector("meta[name=description]"), texts = all("[data-t]").map(e => [e, "t", e.textContent]), names = all("[data-l]").map(e => [e, "l", e.getAttribute("aria-label")]), alts = all("[data-a]").map(e => [e, "a", e.alt]), numbers = all("[data-n]").map(e => [e, e.textContent]);
  const first = { doc: document.title, desc: desc.content };
  const show = lang => {
    const w = WORDS[lang] || {}, neat = s => lang === "fr" ? s.replace(/ ([?!:;])/g, "\u00a0$1") : s; document.documentElement.lang = lang;
    document.title = w.doc || first.doc; desc.content = w.desc || first.desc;
    for (const [e, , en] of texts) e.textContent = neat(w[e.dataset.t] || en);
    for (const [e, , en] of names) e.setAttribute("aria-label", w[e.dataset.l] || en);
    for (const [e, , en] of alts) e.alt = neat(w[e.dataset.a] || en);
    for (const [e, en] of numbers) e.textContent = lang === "en" ? en : en.replace(/\./g, ",");
    for (const b of all("[data-lang]")) b.setAttribute("aria-pressed", b.dataset.lang === lang);
    for (const a of all('a[href*="teachers.html"]')) a.href = "explorer/teachers.html" + (lang === "sv" ? "?lang=sv" : "?lang=en");
  };
  const asked = new URLSearchParams(location.search).get("lang"), mine = (navigator.languages || ["en"]).map(l => l.slice(0, 2).toLowerCase()).find(l => KNOWN.includes(l));
  if (KNOWN.includes(asked)) keep.set(asked);
  show(KNOWN.includes(asked) ? asked : KNOWN.includes(keep.get()) ? keep.get() : mine || "en");
  for (const b of all("[data-lang]")) b.onclick = () => { keep.set(b.dataset.lang); show(b.dataset.lang); };
}
