// ============================================================
// INHOUD – Wiskunde 2de middelbaar · meetkunde, module 3: Hoeken, evenwijdigen en een snijlijn
// Bron: leerwerkboek module 03 (p. 1-35): instap, 1 complementaire en supplementaire hoeken,
// 2 overstaande hoeken, 3 aanliggende hoeken en nevenhoeken, 4 hoeken bij twee evenwijdigen en een
// snijlijn (terminologie, eigenschappen, omgekeerde eigenschappen), 5 som van de hoeken in een driehoek,
// signaaloefeningen en differentiatietraject. De figuren tekent vak.js zelf (eigen nummering 1-4).
// ============================================================
(function () {
  const GROUPS = [
    { id: "A", titel: "1 Complementaire en supplementaire hoeken", short: "complement/supplement", p: "3" },
    { id: "B", titel: "2-3 Overstaande hoeken, aanliggende hoeken en nevenhoeken", short: "overstaand/neven", p: "4-5" },
    { id: "C", titel: "4 Hoeken bij twee evenwijdigen en een snijlijn", short: "evenwijdigen", p: "6-10" },
    { id: "D", titel: "5 Som van de hoeken in een driehoek", short: "som driehoek", p: "11-12" },
  ];
  const UNITS = {
    a_bereken: { group: "A", label: "Complement en supplement berekenen (ook met minuten)", page: "3",
      rule: "Complement van α = 90° − α · supplement van α = 180° − α. Met minuten: 1° = 60′, dus 90° − 43°30′ = 89°60′ − 43°30′ = 46°30′." },
    a_benoem: { group: "A", label: "Complementair, supplementair of geen van beide?", page: "3",
      rule: "Complementair: samen 90°. Supplementair: samen 180°." },
    a_vraag: { group: "A", label: "Vraagstukken met complement en supplement", page: "16",
      rule: "Noem de hoek x. Complement = 90° − x, supplement = 180° − x. Schrijf de zin als vergelijking en los op." },
    a_waar: { group: "A", label: "Waar of niet waar? (complement en supplement)", page: "16-17",
      rule: "Een hoek heeft enkel een complement als hij kleiner is dan 90°. Het supplement is altijd 90° groter dan het complement." },
    b_naam: { group: "B", label: "Overstaande hoeken, nevenhoeken of aanliggende hoeken?", page: "4-5",
      rule: "Overstaande hoeken: hun benen liggen in elkaars verlengde (ze zijn even groot). Aanliggende hoeken: zelfde hoekpunt, één gemeenschappelijk been, de andere benen aan weerszijden. Nevenhoeken: aanliggend én supplementair." },
    b_bereken: { group: "B", label: "Hoeken berekenen bij twee snijdende rechten", page: "4-5, 18",
      rule: "Overstaande hoeken zijn even groot; nevenhoeken zijn samen 180°." },
    c_naam: { group: "C", label: "Benoem het paar hoeken (evenwijdigen en een snijlijn)", page: "6",
      rule: "Overeenkomstige hoeken: zelfde ligging. Binnenhoeken liggen tussen de twee rechten, buitenhoeken erbuiten. Verwisselend = aan verschillende kanten van de snijlijn; aan dezelfde kant = aan dezelfde kant." },
    c_bereken: { group: "C", label: "Hoeken berekenen als a // b", page: "8, 10",
      rule: "Bij evenwijdige rechten: overeenkomstige, verwisselende binnenhoeken en verwisselende buitenhoeken zijn even groot; binnenhoeken (of buitenhoeken) aan dezelfde kant van de snijlijn zijn supplementair." },
    c_evenwijdig: { group: "C", label: "Zijn de rechten evenwijdig? (omgekeerde eigenschappen)", page: "9",
      rule: "Zijn twee overeenkomstige hoeken (of verwisselende binnen-/buitenhoeken) even groot, of zijn binnenhoeken aan dezelfde kant supplementair, dan zijn de rechten evenwijdig." },
    c_eigenschap: { group: "C", label: "Eigenschappen: even groot of supplementair?", page: "8-9",
      rule: "Als a // b, dan: overeenkomstig = even groot · verwisselend binnen = even groot · verwisselend buiten = even groot · binnen dezelfde kant = supplementair · buiten dezelfde kant = supplementair." },
    d_derde: { group: "D", label: "De derde hoek van een driehoek", page: "11",
      rule: "De som van de hoeken in een driehoek is 180°. In een gelijkbenige driehoek zijn de basishoeken even groot; in een rechthoekige driehoek is één hoek 90°." },
    d_alg: { group: "D", label: "Hoeken met een onbekende (α, 2α …)", page: "11-12, 15",
      rule: "Tel alle hoeken op (met α) en stel gelijk aan 180°: α + 6α + 3α = 180° → 10α = 180° → α = 18°." },
  };
  // waar/niet waar
  const WAAR = [
    ["Het complement van een scherpe hoek is groter dan het supplement van die scherpe hoek.", false],
    ["Het supplement van een stompe hoek is kleiner dan 90°.", true],
    ["Er bestaat een hoek α waarvan het complement gelijk is aan het supplement.", false],
    ["Het supplement van een scherpe hoek is 90° groter dan het complement van die hoek.", true],
    ["Een stompe hoek heeft geen complement.", true],
    ["Twee nevenhoeken zijn altijd supplementair.", true],
    ["Twee aanliggende hoeken zijn altijd supplementair.", false],
    ["Overstaande hoeken zijn altijd even groot.", true],
    ["Twee complementaire hoeken zijn allebei scherp.", true],
    ["Een driehoek kan twee stompe hoeken hebben.", false],
    ["In een rechthoekige driehoek zijn de twee andere hoeken complementair.", true],
    ["Als twee rechten gesneden worden door een snijlijn, zijn de overeenkomstige hoeken altijd even groot.", false],
  ];
  // eigenschappen (zin, juist antwoord)
  const EIGEN = [
    ["Als twee evenwijdige rechten gesneden worden door een derde rechte, dan zijn elke twee overeenkomstige hoeken …", "even groot"],
    ["Als twee evenwijdige rechten gesneden worden door een derde rechte, dan zijn elke twee verwisselende binnenhoeken …", "even groot"],
    ["Als twee evenwijdige rechten gesneden worden door een derde rechte, dan zijn elke twee binnenhoeken aan dezelfde kant van de snijlijn …", "supplementair"],
    ["Als twee evenwijdige rechten gesneden worden door een derde rechte, dan zijn elke twee verwisselende buitenhoeken …", "even groot"],
    ["Als twee evenwijdige rechten gesneden worden door een derde rechte, dan zijn elke twee buitenhoeken aan dezelfde kant van de snijlijn …", "supplementair"],
    ["Als twee overeenkomstige hoeken, bepaald door twee rechten en een snijlijn, even groot zijn, dan zijn de twee rechten …", "evenwijdig"],
    ["Als twee binnenhoeken aan dezelfde kant van de snijlijn supplementair zijn, dan zijn de twee rechten …", "evenwijdig"],
    ["Overstaande hoeken zijn …", "even groot"],
    ["Nevenhoeken zijn …", "supplementair"],
    ["De som van de hoeken in een driehoek is …", "180°"],
  ];
  const TAGS = {
    compl_suppl: { title: "Complement en supplement verwisseld", short: "compl/suppl", advice: "Complement: samen 90°. Supplement: samen 180°.", page: "3" },
    minuten: { title: "Rekenen met minuten", short: "minuten", advice: "1° = 60′: wissel 1° in voor 60′ als je moet aftrekken (90° = 89°60′).", page: "3" },
    namen: { title: "Namen van hoekenparen", short: "namen", advice: "Zelfde ligging = overeenkomstig. Tussen de rechten = binnenhoeken, erbuiten = buitenhoeken. Verwisselend = aan verschillende kanten van de snijlijn.", page: "6" },
    gelijk_suppl: { title: "Even groot of supplementair verwisseld", short: "even groot/suppl", advice: "Overeenkomstig en verwisselend: even groot. Aan dezelfde kant van de snijlijn: supplementair (samen 180°).", page: "8" },
    driehoek: { title: "Som van de hoeken", short: "som 180°", advice: "Alle hoeken van een driehoek samen = 180°. Schrijf een vergelijking en los op.", page: "11" },
    vergelijking: { title: "Vergelijking opstellen", short: "vergelijking", advice: "Noem de onbekende hoek x en vertaal de zin stap voor stap.", page: "16" },
    fout: { title: "Fout", short: "fout", advice: "", page: "" },
  };
  Vakken.setInhoud("wiskunde-2-m03", {
    vak: "Wiskunde", icon: "📐", theme: "blue",
    titel: "Module 3 – Hoeken, evenwijdigen en een snijlijn", klas: "2de middelbaar",
    bron: "leerwerkboek wiskunde 2de middelbaar – module 3 (p. 1-35)",
    levels: {
      easy: { title: "🙂 Makkelijk", desc: "vooral meerkeuze" },
      normal: { title: "💪 Normaal", desc: "meerkeuze + zelf berekenen" },
      hard: { title: "🔥 Moeilijk", desc: "alles zelf berekenen en benoemen" },
    },
    allInfo: "<b>Eindtoets-modus:</b> elk soort oefening uit de gekozen onderdelen komt één keer aan bod (telkens met nieuwe hoeken en figuren).",
    GROUPS, UNITS, WAAR, EIGEN, TAGS,
  });
})();
