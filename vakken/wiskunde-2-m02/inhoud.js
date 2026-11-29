// ============================================================
// INHOUD – Wiskunde 2de middelbaar · algebra, module 2: Algebraïsche uitdrukkingen
// Bron: leerwerkboek module 02 (p. 1-31): instap, 1 algebraïsche uitdrukkingen gebruiken
// (letters, eentermen, gelijksoortige eentermen, veeltermen, graad), 2 herleiden, 3 getalwaarde,
// 4 som en verschil van veeltermen, 5 distributiviteit, signaaloefeningen, differentiatietraject (D1-D56).
// De oefeningen zelf rekent vak.js telkens opnieuw uit (andere getallen); hier staan de teksten.
// Notatie in de lijsten: x^2 = macht · {2/3} = breuk · * = maal (wordt ·) · - = minteken
// ============================================================
(function () {
  const GROUPS = [
    { id: "A", titel: "1 Algebraïsche uitdrukkingen gebruiken: eentermen, veeltermen, graad", short: "eentermen", p: "3-7" },
    { id: "V", titel: "Van woorden en patronen naar een lettervorm", short: "lettervorm", p: "3, 6-7, 14" },
    { id: "B", titel: "2 Herleiden", short: "herleiden", p: "8" },
    { id: "C", titel: "3 Getalwaarde", short: "getalwaarde", p: "9" },
    { id: "D", titel: "4 Som en verschil van veeltermen", short: "som en verschil", p: "10-11" },
    { id: "E", titel: "5 Distributiviteit (vermenigvuldigen)", short: "distributiviteit", p: "12-13" },
    { id: "F", titel: "Vraagstukken: omtrek, oppervlakte en situaties", short: "vraagstukken", p: "13, 15, 20-31" },
  ];

  const UNITS = {
    a_begrip: { group: "A", label: "Begrippen: eenterm, coëfficiënt, lettergedeelte, veelterm, graad", page: "5-6",
      rule: "Een eenterm is een product van een coëfficiënt en letterfactoren met positieve exponenten (−2ab: coëfficiënt −2, lettergedeelte ab). Een veelterm is een som van eentermen. De graad in één letter is de grootste exponent van die letter in de herleide veelterm." },
    a_coef: { group: "A", label: "Coëfficiënt en lettergedeelte van een eenterm", page: "5",
      rule: "De coëfficiënt is het getal vooraan (met het teken!), het lettergedeelte zijn de letters met hun exponenten. −b heeft coëfficiënt −1, ab heeft coëfficiënt 1." },
    a_afspraak: { group: "A", label: "Eentermen noteren volgens de afspraken", page: "5",
      rule: "1) de coëfficiënt vooraan (x·2 → 2x) · 2) geen maalteken tussen getal en letters (4·a·b → 4ab) · 3) letters alfabetisch (ba → ab) · 4) coëfficiënt 1 en −1 schrijf je niet (1ab → ab, −1ab → −ab)." },
    a_gelijk: { group: "A", label: "Gelijksoortige eentermen herkennen", page: "5",
      rule: "Gelijksoortige eentermen hebben hetzelfde lettergedeelte (zelfde letters met dezelfde exponenten): 3x en x wel, 7x en 4x² niet." },
    a_graad: { group: "A", label: "Graad van een veelterm in één letter", page: "6",
      rule: "Herleid eerst! De graad is de grootste exponent van de letter in de herleide veelterm: x³ + 8x − x³ = 8x is van de eerste graad. Een constante (bv. 7) is van graad 0." },
    a_soort: { group: "A", label: "Eenterm, tweeterm of drieterm?", page: "6",
      rule: "Tel de termen van de herleide veelterm: 1 term = eenterm, 2 termen = tweeterm, 3 termen = drieterm." },
    v_woord: { group: "V", label: "Woorden omzetten naar een algebraïsche uitdrukking", page: "18",
      rule: "Het dubbel = 2·, het drievoud = 3·, het kwadraat = ², vermeerderd met = +, verminderd met / … minder dan = −, het verschil van a en b = a − b." },
    v_patroon: { group: "V", label: "Patronen: woordformule → lettervorm → getalwaarde", page: "3, 6-7",
      rule: "Zoek hoeveel er telkens bijkomt (de sprong): dat getal staat voor n. Controleer met figuur 1: bv. 5, 7, 9 … → 2n + 3." },
    b_herleid: { group: "B", label: "Herleiden (gelijksoortige eentermen samennemen)", page: "8",
      rule: "Enkel gelijksoortige eentermen tel je samen: tel de coëfficiënten op, het lettergedeelte blijft (9x + 3x = 12x, niet 12x²). 9p + 2q kun je niet herleiden. Rangschik volgens dalende machten." },
    b_gelijk: { group: "B", label: "= of ≠ ? (val niet in de valkuil)", page: "19",
      rule: "3 + 5y ≠ 8y (niet gelijksoortig) · 4x + 5x = 9x ≠ 9x² (de exponent blijft) · 8x² − x² = 7x²." },
    c_getal: { group: "C", label: "Getalwaarde berekenen", page: "9",
      rule: "Vervang de letter door het getal tussen haakjes en reken uit met de volgorde van de bewerkingen: 2x² − 4x + 1 voor x = −1 → 2·(−1)² − 4·(−1) + 1 = 2 + 4 + 1 = 7." },
    c_formule: { group: "C", label: "Getalwaarde van een formule (situaties)", page: "9, 22-25",
      rule: "Zoek welk getal je voor welke letter invult en reken dan de formule uit." },
    d_som: { group: "D", label: "Som van veeltermen", page: "10",
      rule: "Laat de haakjes weg en tel de gelijksoortige eentermen samen: (2a + 5) + (4a + 10) = 6a + 15." },
    d_verschil: { group: "D", label: "Verschil van veeltermen", page: "10",
      rule: "Een min vóór de haakjes: verander het teken van ALLE termen tussen de haakjes: (x + 5) − (3x − 8) = x + 5 − 3x + 8 = −2x + 13." },
    d_teken: { group: "D", label: "Vul het juiste bewerkingsteken in (+ of −)", page: "26",
      rule: "Probeer + en −: werk telkens de haakjes weg en vergelijk met de uitkomst." },
    e_eenterm: { group: "E", label: "Eentermen vermenigvuldigen", page: "12",
      rule: "Vermenigvuldig de coëfficiënten en de letters apart: −4·(7y) = −28y · x·(3x) = 3x²." },
    e_distri: { group: "E", label: "Distributiviteit: a·(b + c) = ab + ac", page: "12",
      rule: "Vermenigvuldig het getal of de eenterm vóór de haakjes met ELKE term tussen de haakjes, met het teken: −2·(−1,6x + 1,3) = 3,2x − 2,6." },
    e_herleid: { group: "E", label: "Uitwerken en herleiden", page: "28-30",
      rule: "Werk eerst elke distributiviteit uit (let op het teken vóór elk product) en herleid daarna: 2(a + 3) + 4(a − 5) = 2a + 6 + 4a − 20 = 6a − 14." },
    f_meet: { group: "F", label: "Omtrek en oppervlakte met letters", page: "3, 20, 30",
      rule: "Omtrek = som van alle zijden (rechthoek: 2·(l + b)). Oppervlakte rechthoek = l · b, driehoek = b·h/2. Werk uit en herleid." },
    f_situatie: { group: "F", label: "Situaties: schrijf een algebraïsche uitdrukking", page: "13, 15",
      rule: "Lees per stuk: wat stelt de letter voor, hoeveel keer komt het voor, wat komt erbij of gaat eraf?" },
  };

  const BEGRIPPEN = [
    { q: "Een product van een coëfficiënt en letterfactoren met positieve exponenten noemen we een …", a: "eenterm", f: ["veelterm", "coëfficiënt", "constante"] },
    { q: "In −2ab is −2 de …", a: "coëfficiënt (getalgedeelte)", f: ["lettergedeelte", "graad", "constante"] },
    { q: "In −2ab is ab het …", a: "lettergedeelte", f: ["getalgedeelte", "coëfficiënt", "variabele"] },
    { q: "Eentermen met hetzelfde lettergedeelte noemen we …", a: "gelijksoortige eentermen", f: ["gelijke eentermen", "tweetermen", "veeltermen"] },
    { q: "Een som van eentermen is een …", a: "veelterm", f: ["eenterm", "product", "graad"] },
    { q: "Een veelterm met precies twee termen is een …", a: "tweeterm", f: ["eenterm", "drieterm", "constante"] },
    { q: "In 2n + 3 is 3 de …", a: "constante", f: ["coëfficiënt", "variabele", "graad"] },
    { q: "In 2n + 3 is n de …", a: "variabele (letter)", f: ["constante", "coëfficiënt", "term"] },
    { q: "De grootste exponent van een letter in de herleide veelterm is de …", a: "graad van de veelterm in die letter", f: ["coëfficiënt", "lettergedeelte", "constante"] },
    { q: "Gelijksoortige eentermen samentellen noemen we …", a: "herleiden", f: ["ontbinden", "vereenvoudigen tot breuk", "getalwaarde bepalen"] },
    { q: "Als je de letters vervangt door getallen en uitrekent, bepaal je de …", a: "getalwaarde", f: ["graad", "coëfficiënt", "herleiding"] },
    { q: "a·(b + c) = ab + ac: de vermenigvuldiging is … ten opzichte van de optelling.", a: "distributief", f: ["commutatief", "associatief", "gelijksoortig"] },
    { q: "Hoe trek je een veelterm af?", a: "tel het tegengestelde op: elk teken tussen de haakjes verandert", f: ["enkel de eerste term verandert van teken", "je laat de haakjes gewoon weg", "je trekt de exponenten af"] },
    { q: "Met ∀a, b ∈ ℚ: a + b = b + a noteer je een eigenschap met …", a: "kwantoren", f: ["coëfficiënten", "veeltermen", "constanten"] },
  ];

  // woorden → uitdrukking: [tekst, verwachte uitdrukking (in de notatie van vak.js)]
  const WOORDEN = [
    ["3 minder dan een getal x", "x-3"], ["het drievoud van een getal y", "3y"], ["zes keer het kwadraat van het getal z", "6z^2"],
    ["twee meer dan het getal m", "m+2"], ["het dubbel van de lengte l vermeerderd met het dubbel van de breedte b", "2l+2b"],
    ["het kwadraat van een getal c vermeerderd met het dubbel van het getal c", "c^2+2c"], ["de som van de getallen a, b en c", "a+b+c"],
    ["het verschil van het kwadraat van x en het kwadraat van y", "x^2-y^2"], ["de helft van een getal p verminderd met 4", "{1/2}p-4"],
    ["het tegengestelde van een getal t vermeerderd met 7", "-t+7"], ["het vijfvoud van het verschil van a en 2", "5a-10"],
    ["het product van x en y verminderd met het drievoud van x", "xy-3x"],
  ];
  // patronen: [situatie, a, b] → aantal = a·n + b
  const PATRONEN = [
    ["Vogels vliegen in een V-formatie: figuur 1 heeft 5 vogels, elke nieuwe formatie heeft er 2 meer.", 2, 3, "vogels"],
    ["Tafels in een rij: aan 1 tafel passen 5 stoelen, elke extra tafel geeft 3 stoelen meer.", 3, 2, "stoelen"],
    ["Een patroon van stippen: figuur 1 heeft 4 stippen, elke volgende figuur heeft er 3 meer.", 3, 1, "stippen"],
    ["Lucifers: 1 vierkantje maak je met 4 lucifers, elk extra vierkantje ernaast vraagt 3 lucifers.", 3, 1, "lucifers"],
    ["Een fanfare: de punt heeft 3 muzikanten, elke rij erachter heeft er 4.", 4, 3, "muzikanten"],
    ["Een patroon met munten: figuur 1 heeft 2 munten, elke volgende figuur 4 meer.", 4, -2, "munten"],
  ];
  // situaties → uitdrukking: [tekst, verwachte uitdrukking, uitleg]
  const SITUATIES = [
    ["Een geurkaars kost x euro. Als je er 5 koopt, krijg je per kaars 1 euro korting. Wat betaal je voor vijf kaarsen?", "5x-5", "5·(x − 1) = 5x − 5"],
    ["In een tank zit b liter benzine. Met 5 liter erbij is ze vol. Hoeveel liter zit er in 8 volle tanks?", "8b+40", "8·(b + 5) = 8b + 40"],
    ["In een zak zitten x tennisballen, in een tube y. Er liggen 2 zakken, 7 tubes en 2 losse ballen. Hoeveel ballen zijn er?", "2x+7y+2", "2x + 7y + 2"],
    ["Een granolareep weegt x gram. 22 leerlingen eten elk een reep die 2 gram lichter is. Wat is de totale massa?", "22x-44", "22·(x − 2) = 22x − 44"],
    ["Fleur en Pablo krijgen elk een koekjesdoos met k koekjes. Mama geeft elk 5 koekjes extra mee. Hoeveel koekjes hebben ze samen?", "2k+10", "2·(k + 5) = 2k + 10"],
    ["Op tafel staan 3 bokalen met elk x knikkers. Ernaast liggen nog 5 losse knikkers. Hoeveel knikkers zijn er?", "3x+5", "3x + 5"],
    ["In een etui zitten p potloden, ernaast liggen er nog 2. Hoeveel potloden zijn er in totaal?", "p+2", "p + 2"],
    ["Een ticket kost t euro. Een groep van 12 krijgt 3 euro korting per ticket. Wat betaalt de groep?", "12t-36", "12·(t − 3) = 12t − 36"],
  ];
  // formules (getalwaarde in een situatie): [tekst, formule-HTML, functie, waarden, eenheid]
  const FORMULES = [
    { t: "Temperatuur: C = 5/9·(F − 32). Hoeveel graden Celsius is", v: [32, 50, 77, 212, 41, 95], f: (F) => [5 * (F - 32), 9], e: "°C", vraag: (F) => `${F} °F`, fm: "C = {5/9}*(F-32)" },
    { t: "De som van de eerste n natuurlijke getallen is n·(n + 1)/2. Hoeveel is de som van de eerste", v: [8, 10, 20, 50, 100, 30], f: (n) => [n * (n + 1), 2], e: "", vraag: (n) => `${n} getallen`, fm: "{n*(n+1)/2}" },
    { t: "Het aantal diagonalen van een n-hoek is n·(n − 3)/2. Hoeveel diagonalen heeft een", v: [5, 6, 8, 10, 12, 18], f: (n) => [n * (n - 3), 2], e: "", vraag: (n) => `${n}-hoek`, fm: "{n*(n-3)/2}" },
    { t: "Een bal wordt opgegooid. Zijn hoogte (in m) na t seconden is −5t² + 20t + 1,5. Hoe hoog is de bal na", v: [1, 2, 3, 0.5], f: (t) => [Math.round((-5 * t * t + 20 * t + 1.5) * 100), 100], e: "m", vraag: (t) => `${String(t).replace(".", ",")} s`, fm: "-5t^2+20t+1,5" },
    { t: "Stoelen aan tafels in een rij: s = 3t + 2. Hoeveel stoelen heb je nodig bij", v: [10, 15, 25, 40], f: (t) => [3 * t + 2, 1], e: "", vraag: (t) => `${t} tafels`, fm: "s = 3t+2" },
  ];
  // = of ≠ (links, rechts, gelijk?)
  const GELIJK = [
    ["9x+2x", "11x", true], ["3+5y", "8y", false], ["-4x+6x", "-10x", false], ["14x-x", "14", false], ["8x^2-x^2", "7x^2", true],
    ["16m+m", "17m", true], ["-7t+15t", "8t", true], ["4x+5x", "9x^2", false], ["2a*3a", "6a^2", true], ["5p-5p", "0", true],
    ["x+x", "x^2", false], ["x*x", "x^2", true], ["3a+2b", "5ab", false], ["-x-x", "-2x", true], ["6y^2-y", "5y", false], ["2*(x+3)", "2x+3", false],
  ];
  const TAGS = {
    exponent: { title: "Exponent opgeteld bij herleiden", short: "exponent", advice: "Bij optellen blijft het lettergedeelte gelijk: 9x + 3x = 12x (niet 12x²). Enkel bij vermenigvuldigen tel je exponenten op (x·x = x²).", page: "8, 12" },
    niet_gelijksoortig: { title: "Niet-gelijksoortige termen samengeteld", short: "gelijksoortig", advice: "Enkel eentermen met hetzelfde lettergedeelte kun je samentellen: 3 + 5y blijft 3 + 5y.", page: "5, 8" },
    haakjes_min: { title: "Min vóór de haakjes", short: "min-haakjes", advice: "Staat er een min vóór de haakjes, dan verandert het teken van ALLE termen erin: −(3x − 8) = −3x + 8.", page: "10" },
    distri: { title: "Distributiviteit", short: "distributiviteit", advice: "Vermenigvuldig met ELKE term tussen de haakjes, met het teken erbij: 2·(x − 3) = 2x − 6.", page: "12" },
    getalwaarde: { title: "Getalwaarde", short: "getalwaarde", advice: "Vervang de letter door het getal TUSSEN HAAKJES: −x² voor x = −2 is −(−2)² = −4. Eerst machten, dan vermenigvuldigen, dan optellen.", page: "9" },
    niet_herleid: { title: "Niet volledig herleid", short: "herleiden", advice: "Tel alle gelijksoortige eentermen samen en laat geen haakjes staan.", page: "8" },
    afspraken: { title: "Afspraken bij eentermen", short: "afspraken", advice: "Coëfficiënt vooraan, geen maalteken, letters alfabetisch, geen 1 of −1 als coëfficiënt.", page: "5" },
    graad: { title: "Graad", short: "graad", advice: "Herleid eerst; daarna is de graad de grootste exponent van die letter (constante = graad 0).", page: "6" },
    vertalen: { title: "Woorden → lettervorm", short: "vertalen", advice: "Dubbel = 2·, drievoud = 3·, kwadraat = ², 3 minder dan x = x − 3.", page: "18" },
    teken: { title: "Tekenfout", short: "teken", advice: "Let op het minteken: −3·(−2) = +6 en −(−x) = +x.", page: "10, 12" },
    fout: { title: "Fout", short: "fout", advice: "", page: "" },
  };

  Vakken.setInhoud("wiskunde-2-m02", {
    vak: "Wiskunde", icon: "🔤", theme: "blue",
    titel: "Module 2 – Algebraïsche uitdrukkingen", klas: "2de middelbaar",
    bron: "leerwerkboek wiskunde 2de middelbaar – module 2 (p. 1-31)",
    levels: {
      easy: { title: "🙂 Makkelijk", desc: "vooral meerkeuze" },
      normal: { title: "💪 Normaal", desc: "meerkeuze + zelf uitwerken en typen" },
      hard: { title: "🔥 Moeilijk", desc: "alles zelf typen; de uitkomst moet volledig herleid zijn" },
    },
    allInfo: "<b>Eindtoets-modus:</b> elk soort oefening uit de gekozen onderdelen komt één keer aan bod (telkens met nieuwe getallen).",
    GROUPS, UNITS, BEGRIPPEN, WOORDEN, PATRONEN, SITUATIES, FORMULES, GELIJK, TAGS,
  });
})();
