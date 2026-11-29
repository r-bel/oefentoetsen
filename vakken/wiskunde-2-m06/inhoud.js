// ============================================================
// INHOUD – Wiskunde 2de middelbaar · algebra, module 6: Veeltermen vermenigvuldigen
// Bron: leerwerkboek module 06: instap, 1.1 product van een eenterm met een veelterm,
// 1.2 product van een veelterm met een veelterm (uitgebreide distributiviteit), 2 merkwaardige
// producten: 2.1 kwadraat van een tweeterm, 2.2 product van twee toegevoegde tweetermen,
// verwerkingsopdrachten, signaaloefeningen en differentiatietraject.
// De opgaven worden telkens nieuw gemaakt; de veeltermrekenaar van module 2 verbetert ze.
// ============================================================
(function () {
  const GROUPS = [
    { id: "A", titel: "1.1 Product van een eenterm met een veelterm", short: "eenterm · veelterm", p: "4, 6" },
    { id: "B", titel: "1.2 Product van een veelterm met een veelterm", short: "veelterm · veelterm", p: "5-7" },
    { id: "C", titel: "2.1 Kwadraat van een tweeterm", short: "(a + b)²", p: "8-9, 11" },
    { id: "D", titel: "2.2 Product van twee toegevoegde tweetermen", short: "(a + b)(a − b)", p: "10-11" },
    { id: "E", titel: "Gemengd en toepassingen", short: "gemengd", p: "12, 16-23" },
  ];
  const UNITS = {
    a_eenterm: { group: "A", label: "Eenterm · veelterm uitwerken", page: "4, 6",
      rule: "Vermenigvuldig de eenterm met elke term van de veelterm (distributiviteit) en werk de producten uit: 2a · (a² − 3a) = 2a³ − 6a²." },
    a_opp: { group: "A", label: "Oppervlakte als veelterm (eenterm · veelterm)", page: "6, 15",
      rule: "Rechthoek en parallellogram: basis · hoogte. Driehoek: basis · hoogte : 2. Ruit: d · D : 2. Trapezium: (B + b) · h : 2." },
    b_tweeterm: { group: "B", label: "Tweeterm · tweeterm uitwerken", page: "5, 7",
      rule: "Uitgebreide distributiviteit: vermenigvuldig elke term van de eerste veelterm met elke term van de tweede, werk uit en herleid: (a + 3)(b + 2) = ab + 2a + 3b + 6." },
    b_drieterm: { group: "B", label: "Tweeterm · drieterm uitwerken", page: "5, 7",
      rule: "Elke term met elke term (2 · 3 = 6 producten), daarna gelijksoortige termen samen nemen en rangschikken naar dalende macht." },
    b_opp: { group: "B", label: "Oppervlakte en volume (veelterm · veelterm)", page: "7, 12",
      rule: "Rechthoek: lengte · breedte. Balk: grondvlak = lengte · breedte, volume = lengte · breedte · hoogte." },
    c_formule: { group: "C", label: "Formules en begrippen", page: "8, 10",
      rule: "(a + b)² = a² + 2ab + b² · (a − b)² = a² − 2ab + b² · (a + b)(a − b) = a² − b². Toegevoegde tweetermen: één term gelijk, de andere tegengesteld." },
    c_kwadraat: { group: "C", label: "Kwadraat van een tweeterm uitwerken", page: "8-9, 11",
      rule: "Kwadraat van de eerste term + dubbel product + kwadraat van de tweede term. De kwadraten zijn altijd positief; het dubbel product is negatief als de termen een verschillend teken hebben." },
    c_fout: { group: "C", label: "Juist of fout? (merkwaardige producten)", page: "19",
      rule: "Controleer: is het dubbel product er (en is het 2ab, niet ab)? Zijn beide termen gekwadrateerd, ook de coëfficiënt ((3x)² = 9x²)?" },
    d_toegevoegd: { group: "D", label: "Product van toegevoegde tweetermen uitwerken", page: "10-11",
      rule: "(gelijke term)² − (tegengestelde term)²: (m + 7)(−m + 7) = 7² − m² = 49 − m²." },
    d_herken: { group: "D", label: "Welk merkwaardig product herken je?", page: "11",
      rule: "Twee keer dezelfde tweeterm (ook in een andere volgorde) = kwadraat van een tweeterm. Eén term gelijk en één term tegengesteld = toegevoegde tweetermen. Anders: uitgebreide distributiviteit." },
    e_herleid: { group: "E", label: "Werk uit en herleid (gemengd)", page: "12, 20",
      rule: "Werk elk product apart uit (tussen haakjes!), let op een minteken vóór een product: −(x − 2)² = −(x² − 4x + 4) = −x² + 4x − 4." },
    e_vulaan: { group: "E", label: "Vul aan: van welke tweeterm is dit het kwadraat?", page: "20",
      rule: "a² + 2ab + b²: zoek de twee kwadraten (a en b) en controleer het dubbel product: 9x² + 6x + 1 = (3x + 1)²." },
    e_hoofd: { group: "E", label: "Hoofdrekenen met merkwaardige producten", page: "18",
      rule: "99² = (100 − 1)² = 10 000 − 200 + 1 = 9801 · 52 · 48 = (50 + 2)(50 − 2) = 2500 − 4 = 2496." },
    e_opp: { group: "E", label: "Toepassing: oppervlakte van een gebied", page: "12",
      rule: "Oppervlakte van het gebied = oppervlakte van het geheel − oppervlakte van wat eruit valt. Zet elk product tussen haakjes." },
  };
  // theorie (meerkeuze + kaarten): [vraag, antwoord, fouten…]
  const FORMULES = [
    ["(a + b)² = …", "a² + 2ab + b²", ["a² + b²", "a² + ab + b²", "2a + 2b"]],
    ["(a − b)² = …", "a² − 2ab + b²", ["a² − b²", "a² + 2ab + b²", "a² − 2ab − b²"]],
    ["(a + b) · (a − b) = …", "a² − b²", ["a² + b²", "a² − 2ab + b²", "b² − a²"]],
    ["Het kwadraat van een tweeterm is gelijk aan …", "het kwadraat van de eerste term + het dubbel product van de twee termen + het kwadraat van de tweede term", ["het kwadraat van de eerste term + het kwadraat van de tweede term", "het dubbel van de eerste term + het dubbel van de tweede term", "het product van de twee termen + het kwadraat van de tweede term"]],
    ["Het product van twee toegevoegde tweetermen is gelijk aan …", "het kwadraat van de gelijke term − het kwadraat van de tegengestelde term", ["het kwadraat van de tegengestelde term − het kwadraat van de gelijke term", "de som van de kwadraten van de twee termen", "het dubbel product van de twee termen"]],
    ["Toegevoegde tweetermen zijn …", "tweetermen waarbij één term gelijk is en de andere term tegengesteld", ["tweetermen met dezelfde termen", "tweetermen waarvan beide termen tegengesteld zijn", "tweetermen met dezelfde graad"]],
    ["Hoe vermenigvuldig je een veelterm met een veelterm?", "elke term van de eerste veelterm met elke term van de tweede, dan herleiden", ["de eerste termen met elkaar en de laatste termen met elkaar", "alleen de eerste term van de eerste veelterm met elke term van de tweede", "de coëfficiënten optellen en de exponenten vermenigvuldigen"]],
    ["Welke eigenschap gebruik je bij a · (b + c) = ab + ac?", "distributiviteit van het vermenigvuldigen t.o.v. het optellen", ["commutativiteit van het optellen", "associativiteit van het vermenigvuldigen", "het neutraal element"]],
  ];
  const TAGS = {
    distri: { title: "Niet elke term vermenigvuldigd", short: "distributiviteit", advice: "Vermenigvuldig met élke term: bij twee tweetermen krijg je 4 producten.", page: "4-5" },
    teken: { title: "Tekenfout", short: "teken", advice: "Neem het teken mee bij elke term: − · − = +, − · + = −.", page: "4" },
    dubbel_product: { title: "Dubbel product vergeten of fout", short: "dubbel product", advice: "(a + b)² ≠ a² + b²: het dubbel product 2ab hoort erbij.", page: "8" },
    kwadraat_coef: { title: "Coëfficiënt niet gekwadrateerd", short: "(3x)² = 9x²", advice: "Kwadrateer de hele term: (3x)² = 3x · 3x = 9x², (−2a³)² = 4a⁶.", page: "9" },
    toegevoegd: { title: "Toegevoegde tweetermen", short: "a² − b²", advice: "Kwadraat van de gelijke term mín kwadraat van de tegengestelde term – geen dubbel product.", page: "10" },
    herkennen: { title: "Merkwaardig product herkennen", short: "herkennen", advice: "Zelfde tweeterm twee keer = kwadraat; één term gelijk, één tegengesteld = toegevoegd.", page: "11" },
    haakjes_min: { title: "Minteken vóór een product", short: "− ( … )", advice: "Werk eerst het product uit tussen haakjes; het minteken verandert daarna het teken van élke term.", page: "12" },
    exponent: { title: "Exponenten", short: "exponenten", advice: "Bij vermenigvuldigen tel je de exponenten op: x² · x³ = x⁵.", page: "4" },
    niet_herleid: { title: "Niet volledig herleid", short: "herleiden", advice: "Neem gelijksoortige termen samen en schrijf zonder haakjes.", page: "5" },
    hoofdrekenen: { title: "Hoofdrekenen", short: "hoofdrekenen", advice: "Schrijf het getal als 100 ± k of 50 ± k en gebruik een merkwaardig product.", page: "18" },
    theorie: { title: "Formules en begrippen", short: "theorie", advice: "Leer de formules in woorden én in symbolen.", page: "8, 10" },
    fout: { title: "Fout", short: "fout", advice: "", page: "" },
  };
  Vakken.setInhoud("wiskunde-2-m06", {
    vak: "Wiskunde", icon: "✖️", theme: "blue",
    titel: "Module 6 – Veeltermen vermenigvuldigen", klas: "2de middelbaar",
    bron: "leerwerkboek wiskunde 2de middelbaar – module 6",
    levels: {
      easy: { title: "🙂 Makkelijk", desc: "meerkeuze, gehele getallen" },
      normal: { title: "💪 Normaal", desc: "meerkeuze + zelf uitwerken, ook breuken en decimalen" },
      hard: { title: "🔥 Moeilijk", desc: "alles zelf uitwerken, volledig herleid" },
    },
    allInfo: "<b>Eindtoets-modus:</b> elk soort oefening uit de gekozen onderdelen komt één keer aan bod (telkens met nieuwe getallen).",
    GROUPS, UNITS, FORMULES, TAGS,
  });
})();
