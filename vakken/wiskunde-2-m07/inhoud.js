// ============================================================
// INHOUD – Wiskunde 2de middelbaar · algebra, module 7: Methodes om vraagstukken op te lossen – deel 1
// Bron: leerwerkboek module 07: instap, 1 eigenschappen van gelijkheden, 2 vergelijkingen oplossen
// in Q (x + a = b, ax = b, ax + b = c, ax + b = cx + d, met haakjes), 3 vraagstukken oplossen met een
// vergelijking (4 stappen), 4 vraagstukken met procenten en verhoudingen (formules), signaal-
// oefeningen en differentiatietraject. Alle opgaven worden met nieuwe getallen gemaakt.
// ============================================================
(function () {
  const GROUPS = [
    { id: "A", titel: "1 Eigenschappen van gelijkheden", short: "eigenschappen", p: "4-5" },
    { id: "B", titel: "2 Vergelijkingen oplossen in ℚ", short: "vergelijkingen", p: "6-9" },
    { id: "C", titel: "3 Vraagstukken oplossen met een vergelijking", short: "vraagstukken", p: "10-13" },
    { id: "D", titel: "4 Vraagstukken met procenten en verhoudingen", short: "procenten/formules", p: "14-16" },
  ];
  const UNITS = {
    a_eigenschap: { group: "A", label: "Welke eigenschap van gelijkheden werd toegepast?", page: "4-5",
      rule: "In beide leden hetzelfde getal optellen of aftrekken, of beide leden vermenigvuldigen of delen door hetzelfde getal (verschillend van 0): je krijgt opnieuw een gelijkheid." },
    a_controle: { group: "A", label: "Is dit getal een oplossing?", page: "2, 6",
      rule: "Vervang de onbekende door het getal en reken linker- en rechterlid uit. Zijn ze gelijk, dan is het een oplossing." },
    b_xa: { group: "B", label: "x + a = b", page: "6",
      rule: "Trek in beide leden a af (of tel het tegengestelde op): x − 3/7 = 1/2 → x = 1/2 + 3/7 = 13/14." },
    b_ax: { group: "B", label: "ax = b", page: "6",
      rule: "Deel beide leden door a (≠ 0): −3/2 x = 5/4 → x = 5/4 : (−3/2) = 5/4 · (−2/3) = −5/6." },
    b_axb: { group: "B", label: "ax + b = c", page: "7",
      rule: "Eerst b naar het andere lid (in beide leden b aftrekken), dan delen door a." },
    b_beide: { group: "B", label: "ax + b = cx + d (onbekende in beide leden)", page: "7-8",
      rule: "Breng alle termen met de onbekende naar één lid en alle andere termen naar het andere lid, vereenvoudig en deel door de coëfficiënt." },
    b_haakjes: { group: "B", label: "Vergelijkingen met haakjes", page: "7-8",
      rule: "Stap 1: werk de haakjes weg (distributiviteit). Stap 2: onbekenden naar één lid, getallen naar het andere. Stap 3: vereenvoudig. Stap 4: deel door de coëfficiënt." },
    c_vertaal: { group: "C", label: "Vertaal in symbolen", page: "12, 20",
      rule: "Vermeerder met = +, verminder met = −, het dubbel/drievoud = 2·, 3·, de helft = : 2, het quotiënt van a met b = a : b." },
    c_vergelijking: { group: "C", label: "Welke vergelijking hoort bij de opgave?", page: "17",
      rule: "Noem het onbekende getal x en vertaal de zin stap voor stap. Let op de volgorde bij ‘minder dan’: vijf minder dan x = x − 5." },
    c_vraagstuk: { group: "C", label: "Vraagstukken oplossen met een vergelijking", page: "10-13",
      rule: "1 Kies een letter voor het onbekende en schrijf de gegevens met die letter. 2 Stel de vergelijking op en los op. 3 Controleer. 4 Formuleer een antwoord." },
    d_procent: { group: "D", label: "Vraagstukken met procenten", page: "14, 16",
      rule: "p % van x = p/100 · x. Is 8 % van x gelijk aan 1200, dan is 8/100 · x = 1200 → x = 1200 : 0,08 = 15 000. 30 % extra: nieuw = 1,30 · oud." },
    d_formule: { group: "D", label: "Vraagstukken met formules (oppervlakte, volume …)", page: "15-16",
      rule: "Vul de gegevens in de formule in en los de vergelijking op: A = D · d : 2 → 20 = 16 · d : 2 → d = 2,5." },
    d_breuk: { group: "D", label: "Vraagstukken met breuken en verhoudingen", page: "13",
      rule: "Noem het geheel x en druk elk deel uit met x: een derde = x/3, 25 % = 0,25x. Stel deel + deel + rest = x." },
  };
  const EIGEN = [
    "In beide leden hetzelfde getal optellen",
    "In beide leden hetzelfde getal aftrekken",
    "Beide leden vermenigvuldigen met hetzelfde getal (≠ 0)",
    "Beide leden delen door hetzelfde getal (≠ 0)",
  ];
  const TAGS = {
    eigenschap: { title: "Eigenschappen van gelijkheden", short: "eigenschappen", advice: "Kijk wat er in béide leden gebeurd is: +, −, · of : met hetzelfde getal.", page: "4" },
    teken: { title: "Tekenfout", short: "teken", advice: "Een term naar het andere lid brengen = in beide leden het tegengestelde optellen: het teken verandert.", page: "6" },
    delen: { title: "Delen door de coëfficiënt", short: "delen", advice: "ax = b → x = b : a (niet a : b). Delen door een breuk = vermenigvuldigen met het omgekeerde.", page: "6" },
    haakjes: { title: "Haakjes wegwerken", short: "haakjes", advice: "Vermenigvuldig het getal vóór de haakjes met élke term, let op het minteken.", page: "7" },
    vertalen: { title: "Vertalen naar symbolen", short: "vertalen", advice: "Lees de zin stukje per stukje: ‘vier minder dan 2g’ = 2g − 4.", page: "12" },
    vergelijking: { title: "Vergelijking opstellen", short: "vergelijking", advice: "Schrijf eerst alle gegevens met de letter, zoek dan wat gelijk moet zijn.", page: "10" },
    procent: { title: "Procenten", short: "procenten", advice: "p % van x = p/100 · x. Bij ‘30 % extra’ is het nieuwe 130 % van het oude, niet oud + 30 % van het nieuwe.", page: "14" },
    formule: { title: "Formule gebruiken", short: "formules", advice: "Schrijf de formule op, vul in wat je kent en los op naar de onbekende.", page: "15" },
    fout: { title: "Fout", short: "fout", advice: "", page: "" },
  };
  Vakken.setInhoud("wiskunde-2-m07", {
    vak: "Wiskunde", icon: "🧠", theme: "blue",
    titel: "Module 7 – Methodes om vraagstukken op te lossen (deel 1)", klas: "2de middelbaar",
    bron: "leerwerkboek wiskunde 2de middelbaar – module 7",
    levels: {
      easy: { title: "🙂 Makkelijk", desc: "meerkeuze, gehele getallen" },
      normal: { title: "💪 Normaal", desc: "meerkeuze + zelf oplossen, ook breuken" },
      hard: { title: "🔥 Moeilijk", desc: "alles zelf oplossen" },
    },
    allInfo: "<b>Eindtoets-modus:</b> elk soort oefening uit de gekozen onderdelen komt één keer aan bod (telkens met nieuwe getallen).",
    GROUPS, UNITS, EIGEN, TAGS,
  });
})();
