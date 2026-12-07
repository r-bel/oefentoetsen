// ============================================================
// INHOUD – Nederlands 5de leerjaar · taalbeschouwing: zinsontleding, werkwoorden, signaalwoorden
// Geen werkboek: alles volgt de toetswijzer ("Wat moet ik kennen en kunnen?").
// Alle zinnen worden telkens nieuw samengesteld uit de bouwstenen hieronder (eigen zinnen).
// ============================================================
(function () {
  const GROUPS = [
    { id: "P", titel: "Persoonsvorm en onderwerp", short: "pv en onderwerp", p: "20-21" },
    { id: "W", titel: "Werkwoorden en tijd", short: "werkwoorden", p: "16, 22-23" },
    { id: "R", titel: "Persoon en getal", short: "persoon", p: "21" },
    { id: "Z", titel: "Zinnen vormen", short: "zinsbouw", p: "" },
    { id: "S", titel: "Signaalwoorden", short: "signaalwoorden", p: "17" },
    { id: "V", titel: "Verwijswoorden", short: "verwijswoorden", p: "13" },
    { id: "K", titel: "Woordsoorten herkennen en benoemen", short: "woordsoorten", p: "" },
    { id: "N", titel: "Woordvorming: verkleinwoord, meervoud, genus, samenstelling, afleiding", short: "woordvorming", p: "" },
    { id: "T", titel: "Woordbetekenis: tegengesteld, synoniem, bijvoeglijk naamwoord", short: "woordbetekenis", p: "" },
    { id: "B", titel: "Begrippen en trucjes", short: "begrippen", p: "" },
  ];
  const UNITS = {
    pv_aanduiden: { group: "P", label: "Persoonsvorm aanduiden in de zin",
      rule: "Truc 1: verander de tijd van de zin (vandaag ↔ gisteren). Het werkwoord dat verandert, is de persoonsvorm. Truc 2: maak er een vraagzin van (ja/nee): de persoonsvorm komt vooraan. In een gewone zin staat de persoonsvorm op de 2de plaats." },
    ow_aanduiden: { group: "P", label: "Onderwerp aanduiden in de zin",
      rule: "Zoek eerst de persoonsvorm. Vraag dan: wie of wat + persoonsvorm? Het antwoord is het onderwerp. Het onderwerp kan uit meer woorden bestaan (de kinderen, mijn broer). Onderwerp en persoonsvorm passen bij elkaar: enkelvoud ↔ meervoud." },
    pv_ow: { group: "P", label: "Persoonsvorm én onderwerp in één zin",
      rule: "Eerst de persoonsvorm (verander de tijd), dan het onderwerp (wie/wat + persoonsvorm?)." },
    ww_aanduiden: { group: "W", label: "Alle werkwoorden aanduiden in de zin",
      rule: "Een zin kan meer dan één werkwoord hebben: de persoonsvorm en de andere werkwoorden (vaak achteraan: spelen, gebakken). Mijn broer heeft een taart gebakken → heeft (persoonsvorm) en gebakken." },
    tijd_omzetten: { group: "W", label: "Persoonsvorm: tegenwoordige tijd ↔ verleden tijd",
      rule: "Tegenwoordige tijd: nu (ik speel, hij speelt). Verleden tijd: vroeger (ik speelde, wij speelden). Regelmatig: stam + te/de (’t kofschip: stam eindigt op t, k, f, s, ch, p → te). Onregelmatig leer je vanbuiten: lopen → liep, eten → at, zijn → was." },
    stam_inf: { group: "W", label: "Infinitief (= wij-vorm) en stam van een werkwoord",
      rule: "Infinitief = het hele werkwoord = de wij-vorm (wij lopen → lopen). Stam = de ik-vorm (ik loop, ik voorspel)." },
    ww_vorm: { group: "W", label: "De juiste werkwoordsvorm schrijven (persoon en tijd)",
      rule: "Zoek de stam (ik-vorm). Tegenwoordige tijd: ik loop · jij/hij loopt · wij/jullie/zij lopen. Verleden tijd: stam + te/de (’t kofschip) of onregelmatig: ik liep · wij liepen." },
    tijd_herkennen: { group: "W", label: "Tegenwoordige of verleden tijd?",
      rule: "Kijk naar de persoonsvorm: past ‘vandaag’ of ‘nu’ erbij, dan is het tegenwoordige tijd. Past ‘gisteren’ erbij, dan is het verleden tijd." },
    pv_getal: { group: "R", label: "Onderwerp en persoonsvorm: enkelvoud of meervoud?",
      rule: "Enkelvoud: het onderwerp is één persoon of ding (ik, jij, hij, de wind). Meervoud: meer dan één (wij, jullie, zij, de golven). De persoonsvorm past zich aan: hij loopt – zij lopen." },
    persoon_bepalen: { group: "R", label: "In welke persoon staat het onderwerp?",
      rule: "1e persoon: ik (enkelvoud), wij/we (meervoud). 2e persoon: jij/je/u (enkelvoud), jullie (meervoud). 3e persoon: hij, zij, het, de juf, mijn broer (enkelvoud) – zij/ze, de kinderen (meervoud)." },
    persoon_geven: { group: "R", label: "Een onderwerp geven in een gevraagde persoon",
      rule: "Kies een onderwerp dat past bij de persoon én bij de persoonsvorm: … fietsen → wij, jullie, zij (meervoud). … fiets → ik. … fietst → jij, u, hij, zij." },
    zin_vormen: { group: "Z", label: "Een zin vormen met de gegeven zinsdelen (ook: onderwerp niet vooraan)",
      rule: "In een gewone zin staat de persoonsvorm op de 2de plaats. Het onderwerp staat ervoor of er net achter. Andere werkwoorden (spelen, gebakken) komen achteraan." },
    signaal_tekst: { group: "S", label: "Signaalwoorden op de juiste plaats in een tekst",
      rule: "Volgorde: eerst, daarna, dan, vervolgens, ten slotte, tijdens. Reden: want, omdat. Gevolg: dus, daarom, daardoor, waardoor, dankzij. Tegenstelling: maar, toch, hoewel, behalve. Vergelijking: net zoals. Opsomming: ook, bovendien, ten eerste, ten tweede. Voorbeeld: bijvoorbeeld. Tijd: toen, intussen." },
    signaal_zin: { group: "S", label: "Welk signaalwoord past in de zin?",
      rule: "Let op de woordvolgorde! ‘want’ en ‘maar’: daarna gewone volgorde (want ik ben ziek). ‘omdat’: persoonsvorm achteraan (omdat ik ziek ben). ‘dus, daarom, toch’ vooraan: persoonsvorm meteen erna (daarom bleef ik thuis)." },
    signaal_vervolg: { group: "S", label: "Maak een goede zin (welk vervolg past bij het signaalwoord?)",
      rule: "Het signaalwoord bepaalt wat er volgt: maar/hoewel → een tegenstelling, want/omdat → een reden, daardoor/dus → een gevolg, net zoals → een vergelijking." },
    verwijs_naar: { group: "V", label: "Naar wie of wat verwijst het woord?",
      rule: "Verwijswoorden (hij, zij, ze, het, die, dat, daar, hun, haar …) verwijzen naar iets wat eerder in de tekst staat. Lees terug: wie of wat wordt bedoeld?" },
    verwijs_invullen: { group: "V", label: "Vul het juiste verwijswoord in",
      rule: "Kies het woord dat past: een de-woord → die, een het-woord → dat, een meervoud → ze/die, een plaats → daar, een persoon → hij/zij." },
    ws_aanduiden: { group: "K", label: "Woordsoorten aanduiden (zelfstandige naamwoorden, werkwoorden, signaal- en verwijswoorden)",
      rule: "Zelfstandig naamwoord: een persoon, dier, ding of begrip; je kan er de/het/een voor zetten (de hond, het weer, Gent). Werkwoord: wat iemand doet of wat er gebeurt (spelen, is). Signaalwoord: toont het verband (want, daarna, maar). Verwijswoord: verwijst naar iets wat eerder in de tekst staat (hij, ze, die, daar, haar)." },
    ws_benoem: { group: "K", label: "Welke woordsoort is het aangeduide woord?",
      rule: "Kan je er de/het/een voor zetten? → zelfstandig naamwoord. Kan je het in een andere tijd zetten? → werkwoord. Toont het een verband tussen zinnen? → signaalwoord. Verwijst het terug naar iets of iemand? → verwijswoord." },
    zin_getal: { group: "R", label: "Een zin omzetten van enkelvoud naar meervoud (en omgekeerd)",
      rule: "Zet het onderwerp in het meervoud (de hond → de honden, ik → wij, jij → jullie, hij → zij) en pas de persoonsvorm aan (blaft → blaffen). De rest van de zin blijft gelijk." },
    verklein: { group: "N", label: "Verkleinwoorden: +je, +tje, +etje of +pje",
      rule: "+je: de meeste woorden (boekje, huisje). +tje: na een klinker, na -el, -en, -er of een lange klank + l, n, r, w (autootje, tafeltje, stoeltje, vrouwtje). +etje: korte klank + l, m, n, r, ng (balletje, kammetje, ringetje). +pje: na een lange klank + m of na -lm, -rm (boompje, filmpje, armpje)." },
    meervoud_zn: { group: "N", label: "Het meervoud van een zelfstandig naamwoord",
      rule: "Meestal +en of +s (boeken, bakkers). Let op de klank: boom → bomen, bal → ballen. f wordt v (brief → brieven), s wordt z (huis → huizen). Na a, i, o, u, y: 's (auto's). Uitzonderingen: kind → kinderen, ei → eieren, stad → steden. Twijfel je? Kijk in het woordenboek." },
    genus: { group: "N", label: "Genus van een zelfstandig naamwoord (m., v. of o.)",
      rule: "In het woordenboek staat achter het woord m. (mannelijk), v. (vrouwelijk) of o. (onzijdig). Een het-woord is altijd o. Woorden op -heid, -ing, -schap en -te zijn meestal v. Verkleinwoorden (-je) zijn o." },
    samenstelling: { group: "N", label: "Samenstellingen vormen",
      rule: "Plak twee woorden aan elkaar: voet + bal = voetbal. Soms komt er een s of en tussen: dorp + plein = dorpsplein, boek + kast = boekenkast." },
    afleiding: { group: "N", label: "Afleidingen: voorvoegsel of achtervoegsel aan het grondwoord",
      rule: "Voorvoegsel vóór het grondwoord (on-, ver-, be-, ont-, her-): oneerlijk, verkopen. Achtervoegsel erachter (-heid, -schap, -ing, -ig, -lijk, -loos, -baar, -te, -er): gezondheid, vriendschap. Let op de spelling: zon → zonnig, lees → lezer." },
    tegengesteld: { group: "T", label: "Verbind het woord met het tegengestelde",
      rule: "Het tegengestelde betekent het omgekeerde: groot ↔ klein, winnen ↔ verliezen, binnen ↔ buiten." },
    synoniem: { group: "T", label: "Verbind het woord met het synoniem",
      rule: "Een synoniem betekent (bijna) hetzelfde: snel = vlug, boos = kwaad, de dokter = de arts." },
    bn_aanvullen: { group: "T", label: "Vul een passend bijvoeglijk naamwoord aan",
      rule: "Een bijvoeglijk naamwoord zegt iets over een zelfstandig naamwoord (de warme zon). Let op de e: een groot huis – het grote huis – grote huizen." },
    verwijs_tekst: { group: "V", label: "Verwijswoorden op de juiste plaats in een tekst",
      rule: "Kijk naar het woord waarnaar je verwijst: een persoon (hij, zij, hem, haar), meervoud (ze, hun), een de-woord (die), een het-woord (dat, het), een plaats (daar)." },
    begrippen: { group: "B", label: "Begrippen en trucjes",
      rule: "Persoonsvorm: verander de tijd of maak een vraagzin. Onderwerp: wie/wat + persoonsvorm? Signaalwoorden tonen het verband tussen zinnen." },
  };
  const PERSONEN = ["1e persoon enkelvoud", "2e persoon enkelvoud", "3e persoon enkelvoud", "1e persoon meervoud", "2e persoon meervoud", "3e persoon meervoud"];
  // onderwerpen per persoon (0-5)
  const SUBJ = [
    ["ik"],
    ["jij", "je", "u"],
    ["hij", "de juf", "mijn broer", "oma", "de hond", "het meisje", "onze buurman", "de bakker", "mijn zus", "de meester"],
    ["wij", "we"],
    ["jullie"],
    ["de kinderen", "mijn ouders", "de leerlingen", "de vogels", "onze buren", "de voetballers", "mijn vriendinnen"],
  ];
  // werkwoorden: ik, jij/u (t2), hij (t3), meervoud, vt enkelvoud, vt meervoud, voltooid deelwoord (h = met 'hebben')
  const V = {
    fietsen: { ik: "fiets", t2: "fietst", m: "fietsen", ve: "fietste", vm: "fietsten", c: ["naar school", "door het bos", "naar de bakker"] },
    spelen: { ik: "speel", t2: "speelt", m: "spelen", ve: "speelde", vm: "speelden", vd: "gespeeld", c: ["in de tuin", "met de bal", "op de speelplaats"] },
    werken: { ik: "werk", t2: "werkt", m: "werken", ve: "werkte", vm: "werkten", vd: "gewerkt", c: ["in de moestuin", "aan een groepswerk"] },
    wonen: { ik: "woon", t2: "woont", m: "wonen", ve: "woonde", vm: "woonden", c: ["in een groot huis", "naast de school", "aan zee"] },
    maken: { ik: "maak", t2: "maakt", m: "maken", ve: "maakte", vm: "maakten", vd: "gemaakt", c: ["een tekening", "een sneeuwpop", "het huiswerk"] },
    bakken: { ik: "bak", t2: "bakt", m: "bakken", ve: "bakte", vm: "bakten", vd: "gebakken", c: ["een taart", "pannenkoeken", "koekjes"] },
    praten: { ik: "praat", t2: "praat", m: "praten", ve: "praatte", vm: "praatten", vd: "gepraat", c: ["met de directeur", "over de vakantie"] },
    antwoorden: { ik: "antwoord", t2: "antwoordt", m: "antwoorden", ve: "antwoordde", vm: "antwoordden", vd: "geantwoord", c: ["op de vraag", "heel snel"] },
    dansen: { ik: "dans", t2: "danst", m: "dansen", ve: "danste", vm: "dansten", vd: "gedanst", c: ["op het feest", "in de turnzaal"] },
    poetsen: { ik: "poets", t2: "poetst", m: "poetsen", ve: "poetste", vm: "poetsten", vd: "gepoetst", c: ["de ramen", "de fiets"] },
    kijken: { ik: "kijk", t2: "kijkt", m: "kijken", ve: "keek", vm: "keken", vd: "gekeken", c: ["naar een film", "naar de sterren"] },
    lopen: { ik: "loop", t2: "loopt", m: "lopen", ve: "liep", vm: "liepen", c: ["naar huis", "door het park"] },
    zwemmen: { ik: "zwem", t2: "zwemt", m: "zwemmen", ve: "zwom", vm: "zwommen", c: ["in het zwembad", "in de zee"] },
    eten: { ik: "eet", t2: "eet", m: "eten", ve: "at", vm: "aten", vd: "gegeten", c: ["een appel", "spaghetti", "een boterham"] },
    lezen: { ik: "lees", t2: "leest", m: "lezen", ve: "las", vm: "lazen", vd: "gelezen", c: ["een spannend boek", "de krant", "een strip"] },
    schrijven: { ik: "schrijf", t2: "schrijft", m: "schrijven", ve: "schreef", vm: "schreven", vd: "geschreven", c: ["een brief", "een verhaal", "een kaartje"] },
    drinken: { ik: "drink", t2: "drinkt", m: "drinken", ve: "dronk", vm: "dronken", vd: "gedronken", c: ["een glas melk", "warme chocomelk"] },
    zingen: { ik: "zing", t2: "zingt", m: "zingen", ve: "zong", vm: "zongen", vd: "gezongen", c: ["een liedje", "in het koor"] },
    vinden: { ik: "vind", t2: "vindt", m: "vinden", ve: "vond", vm: "vonden", vd: "gevonden", c: ["een euro", "de sleutel"] },
    hebben: { ik: "heb", t2: "hebt", t3: "heeft", m: "hebben", ve: "had", vm: "hadden", c: ["een nieuwe fiets", "veel vrienden", "honger"] },
    zijn: { ik: "ben", t2: "bent", t3: "is", m: "zijn", ve: "was", vm: "waren", c: ["ziek", "op vakantie", "heel blij"] },
    gaan: { ik: "ga", t2: "gaat", m: "gaan", ve: "ging", vm: "gingen", c: ["naar de bibliotheek", "op reis"] },
    komen: { ik: "kom", t2: "komt", m: "komen", ve: "kwam", vm: "kwamen", c: ["te laat", "op bezoek"] },
    staan: { ik: "sta", t2: "staat", m: "staan", ve: "stond", vm: "stonden", c: ["aan de bushalte", "in de rij"] },
    // natuur (eigen onderwerpen, enkel 3e persoon)
    waaien: { nat: true, s2: ["de wind", "de storm"], s5: ["de winden", "de stormen"], ik: "waai", t2: "waait", m: "waaien", ve: "waaide", vm: "waaiden", vd: "gewaaid", c: ["hard over de zee", "door de straten"] },
    beven: { nat: true, s2: ["de aarde", "de grond"], s5: ["de huizen", "de muren"], ik: "beef", t2: "beeft", m: "beven", ve: "beefde", vm: "beefden", vd: "gebeefd", c: ["heel hevig", "een hele minuut"] },
    stromen: { nat: true, s2: ["het water", "de lava"], s5: ["de rivieren", "de beken"], ik: "stroom", t2: "stroomt", m: "stromen", ve: "stroomde", vm: "stroomden", vd: "gestroomd", c: ["over de straat", "naar de zee"] },
    vallen: { nat: true, s2: ["een glas", "een vaas"], s5: ["de glazen", "de borden"], ik: "val", t2: "valt", m: "vallen", ve: "viel", vm: "vielen", c: ["uit de kast", "op de grond"] },
    voorspellen: { ik: "voorspel", t2: "voorspelt", m: "voorspellen", ve: "voorspelde", vm: "voorspelden", vd: "voorspeld", c: ["het weer", "een zware storm"] },
    brengen: { ik: "breng", t2: "brengt", m: "brengen", ve: "bracht", vm: "brachten", vd: "gebracht", c: ["eten naar de dieren", "de post rond"] },
  };
  // hulpwerkwoorden met een tweede werkwoord achteraan (infinitief)
  const MODAAL = {
    moeten: { ik: "moet", t2: "moet", m: "moeten", ve: "moest", vm: "moesten" },
    mogen: { ik: "mag", t2: "mag", m: "mogen", ve: "mocht", vm: "mochten" },
    willen: { ik: "wil", t2: "wilt", t3: "wil", m: "willen", ve: "wilde", vm: "wilden" },
    gaan: { ik: "ga", t2: "gaat", m: "gaan", ve: "ging", vm: "gingen" },
  };
  const BEP = {
    tt: ["Elke dag", "Op woensdag", "Na school", "Vandaag", "Soms", "Morgen", "In de vakantie"],
    vt: ["Gisteren", "Vorige week", "Gisteravond", "Vorig jaar", "Toen", "Vroeger"],
  };
  // signaalwoorden in een tekst: {n} = plaats n; a[n] = aanvaarde woorden (eerste = getoond), x = afleiders
  const TEKSTEN = [
    { titel: "Pannenkoeken bakken", t: "{0} doe je de bloem in een kom. {1} voeg je de eieren en de melk toe. Je roert goed, {2} er mogen geen klontjes in het deeg zitten. {3} bak je de pannenkoeken in een hete pan.",
      a: [["eerst"], ["daarna", "dan", "vervolgens"], ["want"], ["ten slotte", "tot slot"]], x: ["maar", "dus"] },
    { titel: "Een regenachtige dag", t: "We wilden gisteren naar zee, {0} het regende pijpenstelen. {1} bleven we thuis. We speelden een gezelschapsspel en we bakten {2} nog koekjes. {3} was het een fijne dag.",
      a: [["maar"], ["daarom", "dus"], ["ook"], ["toch"]], x: ["want", "eerst"] },
    { titel: "Naar de bib", t: "Ik lees graag strips, {0} over ridders en draken. Mijn broer leest liever boeken, {1} hij die spannender vindt. {2} lenen we elke week samen iets in de bib. {3} gaan we er soms naar een voorleesuur.",
      a: [["bijvoorbeeld"], ["omdat"], ["toch"], ["bovendien", "ook"]], x: ["want", "eerst"] },
    { titel: "Speeltijd", t: "{0} de bel ging, liep iedereen naar buiten. Eén jongen bleef binnen, {1} hij moest zijn werk nog afmaken. {2} speelden de anderen al tikkertje. {3} mocht hij ook naar buiten.",
      a: [["toen"], ["want"], ["intussen"], ["daarna", "later", "dan"]], x: ["maar", "bijvoorbeeld"] },
    { titel: "Een klasdier", t: "Ik vind dat elke klas een huisdier moet hebben. {0} leren kinderen zo voor een dier zorgen. {1} is een dier gezellig in de klas. {2} je moet goed afspreken wie het eten geeft. {3} maak je best een beurtrol.",
      a: [["ten eerste"], ["ten tweede", "bovendien"], ["maar"], ["dus", "daarom"]], x: ["toen", "want"] },
    { titel: "Veilig fietsen", t: "{0} controleer je de banden van je fiets. {1} zet je je helm op. {2} het al donker wordt, doe je {3} je lichten aan.",
      a: [["eerst"], ["dan", "daarna", "vervolgens"], ["omdat"], ["ook"]], x: ["maar", "toch"] },
    { titel: "Het schoolfeest", t: "Op het schoolfeest was er veel te doen. Je kon {0} schminken of op een springkasteel. {1} begon de optocht. {2} het hard waaide, vlogen er ballonnen weg. {3} bleef iedereen vrolijk.",
      a: [["bijvoorbeeld"], ["daarna", "toen", "later"], ["omdat"], ["toch"]], x: ["want", "dus"] },
    { titel: "Een plant kweken", t: "{0} vul je een potje met aarde. {1} stop je er een zaadje in. Geef elke dag een beetje water, {2} een plant heeft water nodig om te groeien. Te veel water is {3} niet goed.",
      a: [["eerst"], ["daarna", "dan", "vervolgens"], ["want"], ["ook"]], x: ["toen", "maar"] },
  ];
  TEKSTEN.push(
    { titel: "Een hittegolf", t: "Tijdens een hittegolf is het lang heel warm. {0} krijgen de planten last van de droogte, {1} ook de dieren. {2} er bijna geen wind is, voelt het nog warmer aan. Een ventilator helpt, {3} hij blaast koele lucht in de kamer.",
      a: [["eerst"], ["daarna", "dan"], ["omdat"], ["want"]], x: ["hoewel", "behalve"] },
    { titel: "Een vulkaan", t: "Een vulkaan lijkt soms op een gewone berg, {0} bovenaan zit een krater. {1} een uitbarsting komt er lava uit. De lava stroomt naar beneden, {2} de dorpen in gevaar komen. {3} het meetsysteem kunnen de mensen op tijd weg.",
      a: [["maar"], ["tijdens"], ["waardoor"], ["dankzij"]], x: ["omdat", "behalve"] },
  );
  // signaalwoord in één zin: z (___ = plaats), a = juist (meerdere mogelijk), o = alle opties
  const ZINNEN = [
    { z: "Ik blijf vandaag thuis, ___ ik ben ziek.", a: ["want"], o: ["want", "omdat", "dus", "toch"], x: "Na ‘want’ volgt de gewone volgorde (ik ben). Na ‘omdat’ staat de persoonsvorm achteraan (omdat ik ziek ben)." },
    { z: "Ik blijf vandaag thuis, ___ ik ziek ben.", a: ["omdat"], o: ["want", "omdat", "dus", "maar"], x: "De persoonsvorm ‘ben’ staat achteraan → omdat." },
    { z: "Het regent hard, ___ ik neem een paraplu mee.", a: ["dus"], o: ["dus", "want", "omdat", "toch"], x: "Een gevolg → dus." },
    { z: "Het is koud buiten, ___ ik draag geen jas.", a: ["maar"], o: ["maar", "want", "omdat", "dus"], x: "Een tegenstelling → maar." },
    { z: "Het is koud buiten. ___ draag ik geen jas.", a: ["Toch"], o: ["Toch", "Want", "Omdat", "Eerst"], x: "Tegenstelling vooraan, persoonsvorm meteen erna → toch." },
    { z: "Ik eet graag fruit, ___ appels en peren.", a: ["bijvoorbeeld"], o: ["bijvoorbeeld", "want", "toch", "toen"], x: "Een voorbeeld → bijvoorbeeld." },
    { z: "Eerst eten we soep. ___ eten we spaghetti.", a: ["Daarna", "Dan", "Vervolgens"], o: ["Daarna", "Want", "Maar", "Omdat"], x: "Volgorde → daarna." },
    { z: "Hij was erg moe. ___ ging hij vroeg slapen.", a: ["Daarom", "Dus"], o: ["Daarom", "Want", "Maar", "Omdat"], x: "Gevolg → daarom." },
    { z: "Ik speel piano en ik speel ___ gitaar.", a: ["ook"], o: ["ook", "toch", "dus", "toen"], x: "Iets erbij → ook." },
    { z: "___ ik klein was, woonde ik aan zee.", a: ["Toen"], o: ["Toen", "Dus", "Maar", "Want"], x: "Tijd (in het verleden) → toen." },
    { z: "Papa kookt het eten. ___ dekken wij de tafel.", a: ["Intussen"], o: ["Intussen", "Want", "Omdat", "Bijvoorbeeld"], x: "Op hetzelfde moment → intussen." },
    { z: "We wilden buiten spelen, ___ het begon te regenen.", a: ["maar"], o: ["maar", "omdat", "dus", "eerst"], x: "Tegenstelling → maar." },
    { z: "De winkel was gesloten, ___ het was zondag.", a: ["want"], o: ["want", "dus", "toch", "daarna"], x: "Reden, gewone volgorde → want." },
    { z: "Ik heb hard gestudeerd. ___ had ik een goed rapport.", a: ["Daarom", "Dus"], o: ["Daarom", "Want", "Omdat", "Toen"], x: "Gevolg → daarom." },
    { z: "___ de film voorbij was, gingen we naar huis.", a: ["Toen", "Nadat"], o: ["Toen", "Want", "Dus", "Bijvoorbeeld"], x: "Tijd → toen." },
    { z: "Mijn zus is ziek. ___ gaat ze naar school.", a: ["Toch"], o: ["Toch", "Daarom", "Want", "Dus"], x: "Dat verwacht je niet: tegenstelling → toch." },
    { z: "Het sneeuwde de hele nacht, ___ reden er geen bussen.", a: ["daardoor", "daarom"], o: ["daardoor", "omdat", "maar", "hoewel"], x: "Een gevolg, persoonsvorm meteen erna → daardoor." },
    { z: "De sneeuw begon te schuiven, ___ er een lawine ontstond.", a: ["waardoor"], o: ["waardoor", "daardoor", "want", "toch"], x: "Een gevolg met de persoonsvorm achteraan → waardoor." },
    { z: "___ de alarmsirene konden de mensen op tijd vluchten.", a: ["Dankzij"], o: ["Dankzij", "Omdat", "Want", "Hoewel"], x: "Iets goeds dat je helpt (gevolgd door een zelfstandig naamwoord) → dankzij." },
    { z: "___ de storm bleven we binnen.", a: ["Tijdens"], o: ["Tijdens", "Want", "Daarom", "Omdat"], x: "Op hetzelfde moment als (gevolgd door een zelfstandig naamwoord) → tijdens." },
    { z: "Alle kinderen gingen mee op uitstap, ___ mijn broer.", a: ["behalve"], o: ["behalve", "want", "dankzij", "daarom"], x: "Een uitzondering → behalve." },
    { z: "___ het hard regende, gingen we toch wandelen.", a: ["Hoewel"], o: ["Hoewel", "Omdat", "Dankzij", "Daarom"], x: "Een tegenstelling in een bijzin → hoewel." },
    { z: "Een orkaan draait rond, ___ een draaikolk in het water.", a: ["net zoals"], o: ["net zoals", "omdat", "daardoor", "hoewel"], x: "Een vergelijking → net zoals." },
    { z: "De tsunami kwam onverwacht, ___ was niemand voorbereid.", a: ["daardoor", "daarom", "dus"], o: ["daardoor", "want", "hoewel", "behalve"], x: "Een gevolg → daardoor." },
  ];
  // maak een goede zin: begin + juist vervolg + fout vervolg
  const VERVOLG = [
    { b: "Het weerbericht voorspelde zon, maar", a: "het begon plots te regenen.", f: ["het was dus mooi weer.", "daarom scheen de zon."] },
    { b: "We bleven de hele dag binnen, want", a: "het stormde buiten.", f: ["we gingen buiten spelen.", "daarna gingen we naar buiten."] },
    { b: "De rivier trad buiten haar oevers, daardoor", a: "liepen de straten onder water.", f: ["was het droog in de straten.", "omdat het lang droog was."] },
    { b: "Een aardbeving kun je moeilijk voorspellen, net zoals", a: "een vulkaanuitbarsting moeilijk te voorspellen is.", f: ["ze veel schade aanrichten.", "het morgen zal regenen."] },
    { b: "Hoewel het vroor,", a: "fietste hij zonder handschoenen naar school.", f: ["trok hij zijn handschoenen aan.", "was het heel koud."] },
    { b: "Omdat de wind zo hard waaide,", a: "vielen er takken van de bomen.", f: ["was het windstil.", "maar de bomen bleven staan."] },
    { b: "Eerst schuilen we onder de tafel,", a: "daarna gaan we rustig naar buiten.", f: ["want we gaan naar buiten.", "hoewel we onder de tafel zitten."] },
    { b: "Dankzij de dijken", a: "bleef het dorp droog.", f: ["liep het dorp onder water.", "omdat het regende."] },
  ];
  // verwijswoorden: tekst met [woord] = het verwijswoord; a = waarnaar het verwijst; f = afleiders
  const VERWIJS = [
    { t: "Een geoloog bestudeert de aarde. [Hij] onderzoekt stenen en gesteenten.", a: "een geoloog", f: ["de aarde", "de stenen"] },
    { t: "De kinderen zagen de storm aankomen. [Ze] liepen snel naar binnen.", a: "de kinderen", f: ["de storm", "de bomen"] },
    { t: "Op de top van de berg ligt een krater. [Daar] komt de lava uit.", a: "de krater (op de top van de berg)", f: ["de berg", "de lava"] },
    { t: "Wetenschappers willen aardbevingen voorspellen, maar [dat] is bijna onmogelijk.", a: "aardbevingen voorspellen", f: ["de wetenschappers", "de aardbevingen"] },
    { t: "Je kunt de zon gebruiken om de weg te vinden. [Die] komt op in het oosten.", a: "de zon", f: ["de weg", "het oosten"] },
    { t: "Mijn oma woont aan zee. Elke zomer logeer ik in [haar] huis.", a: "mijn oma", f: ["de zee", "de zomer"] },
    { t: "De boeren zagen hoe droog het land was. [Hun] koeien hadden dorst.", a: "de boeren", f: ["het land", "de koeien"] },
    { t: "Het water in de ketel kookt. [Het] wordt heel heet.", a: "het water", f: ["de ketel", "het vuur"] },
    { t: "De Maya’s waren een oud volk. Een van [hun] goden heette Hurakan.", a: "de Maya’s", f: ["de goden", "Hurakan"] },
    { t: "In de tropen is het altijd warm. [Daar] groeien palmbomen.", a: "in de tropen", f: ["de palmbomen", "de warmte"] },
  ];
  const VERWIJS_INVUL = [
    { t: "Vulkanen zijn gevaarlijk. ___ zien eruit als gewone bergen.", a: "Ze", o: ["Ze", "Het", "Daar", "Dat"] },
    { t: "Bovenaan de vulkaan zit een krater. ___ komt de lava uit.", a: "Daar", o: ["Daar", "Die", "Ze", "Het"] },
    { t: "Gloeiend vloeibaar gesteente komt naar buiten. ___ noemen we lava.", a: "Dat", o: ["Dat", "Die", "Daar", "Hij"] },
    { t: "De stenen ___ uit de vulkaan komen, stapelen zich op.", a: "die", o: ["die", "dat", "daar", "het"] },
    { t: "Het meisje hoorde de sirene. ___ liep meteen naar huis.", a: "Ze", o: ["Ze", "Het", "Daar", "Die"] },
    { t: "We bezochten het museum. ___ zagen we een echte meteoriet.", a: "Daar", o: ["Daar", "Het", "Die", "Ze"] },
    { t: "De weerman gaf een waarschuwing. ___ was heel duidelijk.", a: "Die", o: ["Die", "Dat", "Daar", "Ze"] },
    { t: "Het huis ___ bij de dijk staat, is heel oud.", a: "dat", o: ["dat", "die", "daar", "ze"] },
    { t: "De jongen vond een fossiel. ___ was heel trots.", a: "Hij", o: ["Hij", "Het", "Ze", "Daar"] },
    { t: "Er kwam een orkaan aan. ___ raasde over de eilanden.", a: "Die", o: ["Die", "Dat", "Daar", "Het"] },
  ];

  // ---------- woordsoorten: {z:…} zelfstandig nw, {w:…} werkwoord, {s:…} signaalwoord, {v:…} verwijswoord ----------
  const WS = [
    "Mijn {z:broer} {w:kocht} een nieuwe {z:fiets}. {v:Hij} {w:is} heel trots.",
    "De {z:kinderen} {w:spelen} in de {z:tuin}, {s:want} de {z:zon} {w:schijnt}.",
    "{s:Eerst} {w:wast} {z:mama} de {z:groenten}. {s:Daarna} {w:snijdt} {v:ze} {v:die} in {z:stukjes}.",
    "De {z:juf} {w:vertelt} een {z:verhaal}. {v:Het} {w:gaat} over een {z:draak}.",
    "{z:Oma} {w:woont} in {z:Gent}. {v:Daar} {w:bezoeken} de {z:kleinkinderen} {v:haar} elke {z:zondag}.",
    "Het {z:weer} {w:was} slecht, {s:maar} de {z:wedstrijd} {w:begon} {s:toch}.",
    "De {z:hond} {w:had} {z:honger}. {s:Daarom} {w:at} {v:hij} al {v:zijn} {z:brokjes}.",
    "{z:Vulkanen} {w:zijn} gevaarlijk. {v:Ze} {w:kunnen} {z:lava} {w:spuwen}.",
    "In de {z:winter} {w:valt} er {z:sneeuw}, {s:dus} {w:dragen} de {z:kinderen} {v:hun} {z:laarzen}.",
    "De {z:leerlingen} {w:maken} een {z:tekening}. {s:Bovendien} {w:schrijven} {v:ze} een {z:gedicht}.",
    "{z:Papa} {w:kookt} {z:spaghetti}, {s:omdat} de {z:kinderen} {v:die} lekker {w:vinden}.",
    "De {z:vogel} {w:bouwt} een {z:nest}. {v:Dat} {w:maakt} {v:hij} van {z:takjes} en {z:veren}.",
    "Mijn {z:zus} {w:speelt} {z:piano}. {s:Ook} {w:zingt} {v:ze} in een {z:koor}.",
    "De {z:bus} {w:was} te laat. {s:Toch} {w:kwamen} de {z:leerlingen} op {z:tijd} op {z:school}.",
    "Het {z:museum} {w:ligt} naast het {z:station}. {v:Daar} {w:hangen} oude {z:schilderijen}.",
    "{s:Tijdens} de {z:storm} {w:vielen} er {z:bomen} op de {z:weg}.",
  ];
  const WS_NAAM = { z: "zelfstandig naamwoord", w: "werkwoord", s: "signaalwoord", v: "verwijswoord" };
  // verkleinwoorden: [woord, verkleinwoord, uitgang]
  const VERKLEIN = [
    ["boek", "boekje", "je"], ["huis", "huisje", "je"], ["kat", "katje", "je"], ["hond", "hondje", "je"], ["broek", "broekje", "je"], ["schrift", "schriftje", "je"], ["bed", "bedje", "je"], ["vis", "visje", "je"], ["kast", "kastje", "je"], ["hoed", "hoedje", "je"],
    ["stoel", "stoeltje", "tje"], ["tafel", "tafeltje", "tje"], ["auto", "autootje", "tje"], ["vrouw", "vrouwtje", "tje"], ["deur", "deurtje", "tje"], ["schoen", "schoentje", "tje"], ["ei", "eitje", "tje"], ["koe", "koetje", "tje"], ["sleutel", "sleuteltje", "tje"], ["zee", "zeetje", "tje"],
    ["bal", "balletje", "etje"], ["man", "mannetje", "etje"], ["kam", "kammetje", "etje"], ["ster", "sterretje", "etje"], ["ring", "ringetje", "etje"], ["pan", "pannetje", "etje"], ["bel", "belletje", "etje"], ["zon", "zonnetje", "etje"],
    ["boom", "boompje", "pje"], ["bloem", "bloempje", "pje"], ["arm", "armpje", "pje"], ["film", "filmpje", "pje"], ["raam", "raampje", "pje"], ["duim", "duimpje", "pje"], ["riem", "riempje", "pje"], ["worm", "wormpje", "pje"],
  ];
  // meervoud: [enkelvoud, [aanvaarde meervouden]]
  const MEERVOUD = [
    ["de boom", ["bomen"]], ["de bal", ["ballen"]], ["het kind", ["kinderen"]], ["het ei", ["eieren"]], ["de brief", ["brieven"]], ["het huis", ["huizen"]], ["de auto", ["auto's"]], ["de euro", ["euro's"]],
    ["het meisje", ["meisjes"]], ["de bakker", ["bakkers"]], ["de stad", ["steden"]], ["het schip", ["schepen"]], ["de dag", ["dagen"]], ["de weg", ["wegen"]], ["de kat", ["katten"]], ["de muis", ["muizen"]],
    ["de vriend", ["vrienden"]], ["de foto", ["foto's"]], ["de oma", ["oma's"]], ["de tafel", ["tafels"]], ["de deur", ["deuren"]], ["het been", ["benen"]], ["het lid", ["leden"]], ["de koe", ["koeien"]],
    ["de held", ["helden"]], ["de appel", ["appels", "appelen"]], ["de rivier", ["rivieren"]], ["de prijs", ["prijzen"]], ["de wolf", ["wolven"]], ["de film", ["films"]], ["het blad", ["bladeren", "bladen", "blaren"]], ["de zee", ["zeeën"]],
  ];
  // genus zoals in het woordenboek
  const GENUS = [
    ["boek", "o."], ["huis", "o."], ["raam", "o."], ["meisje", "o."], ["paard", "o."], ["kind", "o."], ["water", "o."], ["dak", "o."], ["bos", "o."], ["bed", "o."], ["glas", "o."], ["potlood", "o."], ["konijn", "o."],
    ["stoel", "m."], ["tuin", "m."], ["hond", "m."], ["boom", "m."], ["muur", "m."], ["sleutel", "m."], ["vis", "m."], ["vogel", "m."], ["appel", "m."], ["bal", "m."], ["voet", "m."], ["berg", "m."], ["wind", "m."],
    ["deur", "v."], ["kast", "v."], ["school", "v."], ["straat", "v."], ["tafel", "v."], ["kerk", "v."], ["kat", "v."], ["muis", "v."], ["hand", "v."], ["stad", "v."], ["schaar", "v."], ["ziekte", "v."], ["vrijheid", "v."], ["wandeling", "v."], ["vriendschap", "v."],
  ];
  // samenstellingen: [woord 1, woord 2, samenstelling, foute vormen]
  const SAMEN = [
    ["voet", "bal", "voetbal", ["balvoet", "voetenbal"]], ["school", "bel", "schoolbel", ["schoolsbel", "belschool"]], ["boek", "kast", "boekenkast", ["boekkast", "boekskast"]], ["kip", "soep", "kippensoep", ["kipsoep", "kipssoep"]],
    ["dorp", "plein", "dorpsplein", ["dorpplein", "dorpenplein"]], ["stad", "huis", "stadhuis", ["stadshuis", "stedenhuis"]], ["fiets", "pomp", "fietspomp", ["fietsenpomp", "pompfiets"]], ["hond", "hok", "hondenhok", ["hondhok", "hondshok"]],
    ["regen", "jas", "regenjas", ["regensjas", "jasregen"]], ["zee", "meeuw", "zeemeeuw", ["zeeënmeeuw", "zeesmeeuw"]], ["appel", "taart", "appeltaart", ["appelstaart", "appelentaart"]], ["boom", "hut", "boomhut", ["bomenhut", "hutboom"]],
    ["sneeuw", "pop", "sneeuwpop", ["sneeuwspop", "popsneeuw"]], ["zand", "kasteel", "zandkasteel", ["zandskasteel", "kasteelzand"]], ["schaap", "herder", "schapenherder", ["schaapherder", "schaapsherder"]], ["paard", "staart", "paardenstaart", ["paardstaart", "paardsstaart"]],
    ["kerst", "boom", "kerstboom", ["kerstenboom", "boomkerst"]], ["tafel", "laken", "tafellaken", ["tafelslaken", "tafelaken"]],
  ];
  // afleidingen: [voorvoegsel of grondwoord, grondwoord of achtervoegsel, afleiding, foute vormen]
  const AFLEID = [
    ["on-", "eerlijk", "oneerlijk", ["oneerlijkheid", "ontereerlijk"]], ["on-", "mogelijk", "onmogelijk", ["ommogelijk", "onnemogelijk"]], ["on-", "zichtbaar", "onzichtbaar", ["ontzichtbaar", "onzichbaar"]],
    ["ver-", "kopen", "verkopen", ["verkoopen", "vercopen"]], ["her-", "halen", "herhalen", ["herhaalen", "heerhalen"]], ["be-", "lonen", "belonen", ["beloonen", "bellonen"]], ["ont-", "dekken", "ontdekken", ["ondekken", "ontdeken"]],
    ["vriend", "-schap", "vriendschap", ["vriendschapp", "vrientschap"]], ["ziek", "-te", "ziekte", ["ziektte", "ziekete"]], ["gezond", "-heid", "gezondheid", ["gezondhijd", "gezondtheid"]], ["teken", "-ing", "tekening", ["tekenning", "tekeing"]],
    ["vriend", "-elijk", "vriendelijk", ["vriendlijk", "vrientelijk"]], ["zon", "-ig", "zonnig", ["zonig", "zonnich"]], ["werk", "-loos", "werkloos", ["werkelos", "werklos"]], ["drink", "-baar", "drinkbaar", ["drinkbar", "drinkebaar"]],
    ["lees", "-er", "lezer", ["leeser", "leezer"]], ["bak", "-er", "bakker", ["baker", "bakkerr"]], ["moed", "-ig", "moedig", ["moedich", "moeddig"]], ["dank", "-baar", "dankbaar", ["dankebaar", "dankbar"]], ["kleur", "-loos", "kleurloos", ["kleurlos", "kleurelos"]],
  ];
  const TEGEN = [
    ["groot", "klein"], ["warm", "koud"], ["snel", "traag"], ["open", "dicht"], ["vol", "leeg"], ["nat", "droog"], ["dik", "dun"], ["hoog", "laag"], ["lang", "kort"], ["sterk", "zwak"],
    ["vroeg", "laat"], ["winnen", "verliezen"], ["lachen", "huilen"], ["beginnen", "eindigen"], ["boven", "onder"], ["binnen", "buiten"], ["veel", "weinig"], ["de vriend", "de vijand"], ["de dag", "de nacht"],
    ["de zomer", "de winter"], ["arm", "rijk"], ["ziek", "gezond"], ["moeilijk", "makkelijk"], ["duur", "goedkoop"], ["licht", "donker"], ["vragen", "antwoorden"], ["kopen", "verkopen"], ["alles", "niets"],
  ];
  const SYNO = [
    ["snel", "vlug"], ["mooi", "prachtig"], ["beginnen", "starten"], ["stoppen", "ophouden"], ["praten", "spreken"], ["blij", "vrolijk"], ["bang", "angstig"], ["boos", "kwaad"], ["slim", "verstandig"],
    ["dapper", "moedig"], ["gemakkelijk", "eenvoudig"], ["rustig", "kalm"], ["de dokter", "de arts"], ["de fiets", "het rijwiel"], ["de auto", "de wagen"], ["gooien", "werpen"], ["vreemd", "raar"],
    ["misschien", "wellicht"], ["meteen", "onmiddellijk"],
  ];
  // bijvoeglijk naamwoord aanvullen: z (___), a = juiste, f = afleiders
  const BN = [
    { z: "De ___ zon scheen de hele dag.", a: ["warme", "felle", "stralende"], f: ["natte", "zure", "trage"] },
    { z: "Na de wandeling had ik ___ voeten.", a: ["natte", "koude", "vermoeide", "pijnlijke"], f: ["zoete", "ronde", "luide"] },
    { z: "Mijn opa vertelt altijd ___ verhalen.", a: ["spannende", "grappige", "mooie", "leuke"], f: ["vierkante", "natte", "zoute"] },
    { z: "De ___ hond blafte de hele nacht.", a: ["luide", "boze", "jonge", "kleine"], f: ["vierkante", "zoete", "droge"] },
    { z: "In de winter draag ik een ___ jas.", a: ["warme", "dikke", "lange"], f: ["dunne", "natte", "zure"] },
    { z: "Het ijs smaakte heel ___.", a: ["lekker", "zoet", "fris"], f: ["vierkant", "luid", "traag"] },
    { z: "De ___ kinderen speelden op de speelplaats.", a: ["vrolijke", "drukke", "blije"], f: ["houten", "zure", "vierkante"] },
    { z: "Het was een ___ film: ik moest de hele tijd lachen.", a: ["grappige", "leuke", "vrolijke"], f: ["saaie", "enge", "droevige"] },
    { z: "Dat is een ___ huis. (groot)", a: ["groot"], f: ["grote", "groots"], vorm: 1 },
    { z: "Het ___ huis staat al jaren leeg. (oud)", a: ["oude"], f: ["oud", "ouden"], vorm: 1 },
    { z: "Ik zag twee ___ katten op het dak. (zwart)", a: ["zwarte"], f: ["zwart", "zwarten"], vorm: 1 },
    { z: "Mijn zus heeft een ___ fiets gekregen. (nieuw)", a: ["nieuwe"], f: ["nieuw", "nieuws"], vorm: 1 },
    { z: "Dat is een ___ boek. (dik)", a: ["dik"], f: ["dikke", "dikk"], vorm: 1 },
  ];
  const VERWIJS_TEKST = [
    { titel: "Vulkanen", t: "Vulkanen zijn gevaarlijk. {0} zien er vaak uit als gewone bergen. Bovenaan zit een krater. {1} komt de lava uit. Alle stenen {2} uit de vulkaan komen, stapelen zich op.", a: [["ze", "zij"], ["daar"], ["die"]], o: ["ze", "daar", "die", "het", "hij"] },
    { titel: "De nieuwe fiets", t: "Mijn zus heeft een nieuwe fiets. {0} is rood met witte strepen. Elke dag rijdt {1} ermee naar school. {2} juf vindt de fiets ook heel mooi.", a: [["die", "hij"], ["ze", "zij"], ["haar"]], o: ["die", "ze", "haar", "het", "daar"] },
    { titel: "De hut", t: "De kinderen bouwen een hut in het bos. {0} maken ze van takken en bladeren. Het bos ligt achter de school. {1} spelen ze elke woensdag. {2} ouders mogen niet binnen!", a: [["die"], ["daar"], ["hun"]], o: ["die", "daar", "hun", "het", "hem"] },
    { titel: "Opa en Max", t: "Opa heeft een oude hond. {0} heet Max. Opa wandelt elke dag met {1}. {2} wandelingen duren soms een uur.", a: [["die", "hij"], ["hem"], ["hun"]], o: ["die", "hem", "hun", "het", "daar"] },
    { titel: "In het museum", t: "Het museum staat naast het station. {0} hangen schilderijen van Franse schilders. {1} zijn heel beroemd. De gids vertelt over de schilders. {2} leven was soms erg moeilijk.", a: [["daar"], ["die", "ze"], ["hun"]], o: ["daar", "die", "hun", "het", "hij"] },
  ];
  const BEGRIPPEN = [
    { q: "Hoe vind je de persoonsvorm? (truc 1)", a: "Verander de tijd van de zin: het werkwoord dat verandert, is de persoonsvorm.", f: ["Zoek het langste woord van de zin.", "Het is altijd het eerste woord van de zin.", "Zoek het woord na ‘de’ of ‘het’."] },
    { q: "Hoe vind je de persoonsvorm? (truc 2)", a: "Maak er een vraagzin van (ja/nee-vraag): de persoonsvorm komt vooraan.", f: ["Zet de zin in het meervoud.", "Schrap alle woorden met een hoofdletter.", "Zoek het laatste woord van de zin."] },
    { q: "Hoe vind je het onderwerp?", a: "Vraag: wie of wat + persoonsvorm?", f: ["Vraag: waar + persoonsvorm?", "Het onderwerp is altijd het eerste woord.", "Vraag: wanneer gebeurt het?"] },
    { q: "Onderwerp en persoonsvorm …", a: "passen bij elkaar: enkelvoud bij enkelvoud, meervoud bij meervoud", f: ["staan altijd naast elkaar", "staan altijd vooraan in de zin", "hebben niets met elkaar te maken"] },
    { q: "Hoeveel persoonsvormen heeft een gewone zin (zonder ‘en’ of ‘omdat’)?", a: "één", f: ["geen", "twee", "zoveel als er werkwoorden zijn"] },
    { q: "Waar staat de persoonsvorm in een gewone mededelende zin?", a: "op de tweede plaats", f: ["altijd achteraan", "altijd vooraan", "op de derde plaats"] },
    { q: "In welke persoon staat ‘jullie’?", a: "2e persoon meervoud", f: ["3e persoon meervoud", "1e persoon meervoud", "2e persoon enkelvoud"] },
    { q: "In welke persoon staat ‘u’?", a: "2e persoon enkelvoud (beleefdheidsvorm)", f: ["3e persoon enkelvoud", "1e persoon enkelvoud", "2e persoon meervoud"] },
    { q: "In welke persoon staat ‘de kinderen’?", a: "3e persoon meervoud", f: ["3e persoon enkelvoud", "2e persoon meervoud", "1e persoon meervoud"] },
    { q: "Wat zijn signaalwoorden?", a: "woorden die het verband tussen zinnen tonen (volgorde, reden, tegenstelling …)", f: ["woorden met een hoofdletter", "alle werkwoorden in een tekst", "woorden die je moeilijk kan schrijven"] },
    { q: "Welke signaalwoorden geven een reden?", a: "want, omdat", f: ["maar, toch", "eerst, daarna", "dus, daarom"] },
    { q: "Welke signaalwoorden geven een tegenstelling?", a: "maar, toch", f: ["want, omdat", "eerst, daarna", "ook, bovendien"] },
    { q: "Welke signaalwoorden geven een gevolg?", a: "dus, daarom", f: ["want, omdat", "maar, toch", "toen, intussen"] },
    { q: "Welke signaalwoorden geven een volgorde?", a: "eerst, daarna, ten slotte", f: ["want, omdat", "maar, toch", "bijvoorbeeld"] },
    { q: "Wat is de verleden tijd van ‘hij loopt’?", a: "hij liep", f: ["hij loopte", "hij heeft gelopen", "hij lopen"] },
    { q: "Wat is de infinitief van ‘hij loopt’?", a: "lopen", f: ["loop", "liep", "gelopen"] },
    { q: "Wat is de stam van ‘voorspellen’?", a: "voorspel (de ik-vorm)", f: ["voorspellen", "voorspelt", "voorspelde"] },
    { q: "Wat zijn verwijswoorden?", a: "woorden die verwijzen naar iets wat eerder in de tekst staat (hij, ze, die, dat, daar …)", f: ["woorden die een volgorde aangeven", "alle werkwoorden in een zin", "woorden met een hoofdletter"] },
    { q: "Wat wordt er in een zin over het onderwerp gezegd?", a: "de rest van de zin (met de persoonsvorm)", f: ["enkel het laatste woord", "niets, het onderwerp staat alleen", "alleen de werkwoorden"] },
    { q: "Wanneer schrijf je in de verleden tijd ‑te (en niet ‑de)?", a: "als de stam eindigt op een letter van ’t kofschip (t, k, f, s, ch, p)", f: ["als het werkwoord lang is", "altijd bij het meervoud", "als er een d in het werkwoord staat"] },
  ];
  const TAGS = {
    pv: { title: "Persoonsvorm", short: "persoonsvorm", advice: "Verander de tijd: het woord dat verandert, is de persoonsvorm. Of maak een vraagzin: de persoonsvorm komt vooraan.", page: "" },
    onderwerp: { title: "Onderwerp", short: "onderwerp", advice: "Wie of wat + persoonsvorm? Neem alle woorden van het onderwerp (ook ‘de’, ‘mijn’ …).", page: "" },
    werkwoorden: { title: "Werkwoorden", short: "werkwoorden", advice: "Vergeet het tweede werkwoord achteraan niet (spelen, gebakken).", page: "" },
    tijd: { title: "Tijd van de persoonsvorm", short: "tijd", advice: "Tegenwoordige tijd: nu. Verleden tijd: gisteren. Let op enkelvoud/meervoud: hij speelde, wij speelden.", page: "" },
    spelling: { title: "Spelling van de werkwoordsvorm", short: "spelling", advice: "’t kofschip: stam op t, k, f, s, ch, p → -te(n), anders -de(n). Hij vindt (stam + t), jij praat (stam eindigt al op t).", page: "" },
    persoon: { title: "Persoon van het onderwerp", short: "persoon", advice: "ik/wij = 1e persoon · jij, u/jullie = 2e persoon · hij, zij, de juf/zij, de kinderen = 3e persoon. Enkelvoud = één, meervoud = meer.", page: "" },
    zinsbouw: { title: "Zinsbouw", short: "zinsbouw", advice: "De persoonsvorm staat op de 2de plaats; het onderwerp ervoor of net erachter; andere werkwoorden achteraan.", page: "" },
    signaal: { title: "Signaalwoorden", short: "signaalwoorden", advice: "Vraag je af welk verband er is: volgorde, reden, gevolg, tegenstelling, voorbeeld of tijd? Let ook op de woordvolgorde (want/omdat).", page: "" },
    getal: { title: "Enkelvoud of meervoud", short: "getal", advice: "Eén persoon of ding = enkelvoud; meer dan één = meervoud. Kijk naar het onderwerp.", page: "21" },
    stam: { title: "Stam en infinitief", short: "stam/infinitief", advice: "Infinitief = het hele werkwoord (lopen). Stam = de ik-vorm (loop).", page: "22" },
    verwijs: { title: "Verwijswoorden", short: "verwijswoorden", advice: "Lees terug in de tekst: naar welke persoon, welk ding of welke plaats verwijst het woord?", page: "13" },
    woordsoort: { title: "Woordsoorten", short: "woordsoorten", advice: "Zelfstandig naamwoord: de/het/een ervoor. Werkwoord: in een andere tijd te zetten. Signaalwoord: verband. Verwijswoord: verwijst terug.", page: "" },
    woordvorming: { title: "Woordvorming en spelling", short: "woordvorming", advice: "Verkleinwoorden: je/tje/etje/pje. Meervoud: let op de klank (bomen, ballen), f → v, s → z. Samenstelling: soms s of en ertussen.", page: "" },
    genus: { title: "Genus", short: "genus", advice: "Zoek op in het woordenboek: m., v. of o. Een het-woord is o.", page: "" },
    betekenis: { title: "Woordbetekenis", short: "betekenis", advice: "Tegengesteld = het omgekeerde; synoniem = hetzelfde.", page: "" },
    inhoud: { title: "Inhoud van de teksten", short: "inhoud", advice: "Lees de teksten over aardbevingen, orkanen en tsunami's nog eens: ontstaan, plaats, meten, voorspellen, beschermen.", page: "4-17" },
    lezen: { title: "Lezen en samenvatten", short: "lezen", advice: "Voorspellen, voorkennis, moeilijke woorden opzoeken, sleutelwoorden, samenvatten in een schema, dia's met de 1-6-6-regel.", page: "" },
    fout: { title: "Fout", short: "fout", advice: "", page: "" },
  };
  Vakken.setInhoud("nederlands-5", {
    vak: "Nederlands", icon: "✏️", theme: "rose",
    titel: "Zinsontleding, werkwoorden en signaalwoorden", klas: "5de leerjaar",
    bron: "toetswijzer taalbeschouwing + werkboek taal 5de leerjaar, thema 3 en remediëringsblad (eigen oefenzinnen)",
    levels: {
      easy: { title: "🙂 Makkelijk", desc: "korte zinnen, meer meerkeuze" },
      normal: { title: "💪 Normaal", desc: "ook zinnen met twee werkwoorden of een woord vooraan" },
      hard: { title: "🔥 Moeilijk", desc: "langere zinnen, vraagzinnen, zelf schrijven" },
    },
    allInfo: "<b>Eindtoets-modus:</b> elk soort oefening uit de gekozen onderdelen komt één keer aan bod (telkens met een nieuwe zin).",
    GROUPS, UNITS, PERSONEN, SUBJ, V, MODAAL, BEP, TEKSTEN, ZINNEN, VERVOLG, VERWIJS, VERWIJS_INVUL, BEGRIPPEN, TAGS, WS, WS_NAAM, VERKLEIN, MEERVOUD, GENUS, SAMEN, AFLEID, TEGEN, SYNO, BN, VERWIJS_TEKST,
  });
})();
