// ============================================================
// Latijn 2de middelbaar – leerstofoverzicht 1e trimester: de tabellen zelf (om leeg in te vullen)
// Celnotatie (zie vak.js, sectie "LEGE TABELLEN"):
//   "=tekst"        vaste cel (wordt getoond)          "=" = lege grijze cel
//   "a / b"         invulcel: a én b moeten erin staan (volgorde vrij)
//   "a|b"           één van beide volstaat
//   "(x y)"         mag erbij staan, hoeft niet
//   "nl:…"          Nederlandse vertaling (één betekenis volstaat, gescheiden door |)
//   "lb:…"          afkorting/label (m., v., o., nom., LV, BWB, oorzaak …)
//   "kw:a|b»toon"   sleutelwoord: het antwoord moet één van de woorden bevatten
//   "… » toon"      hoe de oplossing getoond wordt
//   " & "           meerdere invulvakjes in één cel (bv. actief & passief)
//   "!…"            enkel leeg op 'moeilijk'
// ============================================================
(function () {
  const I = Vakken.inhoud("latijn-2"), G = I.GRAM;
  const NVH = ["nom.", "acc.", "gen.", "dat.", "abl."];
  const PH = ["enk. 1", "enk. 2", "enk. 3", "mv. 1", "mv. 2", "mv. 3"];
  const rows = (ths, data) => ths.map((th, i) => ({ th, cells: data[i] }));

  // ---------- NAAMWOORDEN ----------
  const NAAM = [
    { id: "wl", titel: "Woordenlijst: eindigt op … → middenkolom, geslacht en model",
      head: [[{ h: "woordenlijst: eindigt op" }, { h: "middenkolom" }, { h: "geslacht" }, { h: "model" }]],
      rows: [
        ["-us (-er)", ["ī", "lb:m", "avus"]], ["-a", ["ae", "lb:v", "rosa"]], ["-um", ["ī", "lb:o", "dōnum"]],
        ["anders", ["is", "lb:m / v", "dux / māter"]], ["anders (-us)", ["is", "lb:o", "corpus"]],
        ["-us", ["ūs", "lb:m", "fructus"]], ["-ēs", ["eī", "lb:v", "rēs"]],
      ].map(([th, c]) => ({ th, cells: c })) },
    { id: "k1", titel: "Substantieven en adjectieven 1e klasse (uitgangen)",
      head: [[{ h: "" }, { h: "enkelvoud", span: 3 }, { h: "meervoud", span: 3 }], [{ h: "" }, { h: "m." }, { h: "v." }, { h: "o." }, { h: "m." }, { h: "v." }, { h: "o." }]],
      rows: rows([...NVH, "voc."], [
        ["us (er vir) » us (er/vir)", "a", "um", "ī", "ae", "a"],
        ["um", "am", "um", "ōs", "ās", "a"],
        ["ī", "ae", "ī", "ōrum", "ārum", "ōrum"],
        ["ō", "ae", "ō", "īs", "īs", "īs"],
        ["ō", "ā", "ō", "īs", "īs", "īs"],
        ["e (eus fīlī mī) » e (eus, fīlī mī!)", "=", "=", "=", "=", "="],
      ]) },
    { id: "k2", titel: "Substantieven en adjectieven 2e klasse (uitgangen) – WL = vorm uit de woordenlijst; (i) = adjectief",
      head: [[{ h: "" }, { h: "enkelvoud", span: 3 }, { h: "meervoud", span: 3 }], [{ h: "" }, { h: "m." }, { h: "v." }, { h: "o." }, { h: "m." }, { h: "v." }, { h: "o." }]],
      rows: rows(NVH, [
        ["WL / is / er", "WL / is", "WL / e", "ēs", "ēs", "a|ia » (i)a"],
        ["em", "em", "WL / e", "ēs", "ēs", "a|ia » (i)a"],
        ["is", "is", "is", "um|ium » (i)um", "um|ium » (i)um", "um|ium » (i)um"],
        ["ī", "ī", "ī", "ibus", "ibus", "ibus"],
        ["e / ī", "e / ī", "e / ī", "ibus", "ibus", "ibus"],
      ]) },
    { id: "k3", titel: "Substantieven 3e klasse (uitgangen): fructus (m.) en rēs (v.)",
      head: [[{ h: "" }, { h: "m. ev." }, { h: "m. mv." }, { h: "v. ev." }, { h: "v. mv." }]],
      rows: rows(NVH, [
        ["us", "ūs", "ēs", "ēs"], ["um", "ūs", "em", "ēs"], ["ūs", "uum", "eī", "ērum"], ["uī", "ibus", "eī", "ēbus"], ["ū", "ibus", "ē", "ēbus"],
      ]) },
    { id: "nvf", titel: "Naamval – functie – rol",
      head: [[{ h: "naamval" }, { h: "functie" }, { h: "rol" }]],
      rows: rows(["nominatief", "accusatief", "genitief", "datief", "ablatief", "vocatief"], [
        ["lb:O / NWD", "="],
        ["lb:LV / BWB", "!lb:tijd / plaats / middel / wijze / oorzaak / richting / duur / verwijdering / begeleiding / HP (cum) » tijd, plaats, middel, wijze, oorzaak, richting, duur, verwijdering, begeleiding (cum), HP (handelende persoon)"],
        ["lb:BVB", "="], ["lb:MV", "="],
        ["lb:BWB", "=dezelfde als bij BWB van de acc."],
        ["lb:aanspreking", "="],
      ]) },
  ];

  // ---------- AANWIJZENDE VOORNAAMWOORDEN (uit grammatica.js) ----------
  const AW_NL = { hic: "deze, dit", ille: "die, dat", iste: "die, dat", is: "die, dat|hij, zij, het", idem: "dezelfde|hetzelfde", ipse: "zelf" };
  const VNW = ["hic", "ille", "iste", "is", "idem", "ipse"].map((id) => {
    const A = G.AANWIJZEND[id];
    const r = NVH.map((th, ni) => {
      const n = ["nom", "acc", "gen", "dat", "abl"][ni];
      return { th: th.replace(".", ""), cells: ["enk", "mv"].flatMap((g) => ["m", "v", "o"].map((gs) => A.t[gs][`${n}.${g}`].join(" / "))) };
    });
    r.push({ th: "betekenis", cells: [{ span: 6, s: "nl:" + AW_NL[id] + ` » ${AW_NL[id].replace("|", " · ")}` }] });
    return { id: "aw_" + id, titel: `Aanwijzend voornaamwoord ${A.titel}`,
      head: [[{ h: "" }, { h: "enkelvoud", span: 3 }, { h: "meervoud", span: 3 }], [{ h: "" }, { h: "m" }, { h: "v" }, { h: "o" }, { h: "m" }, { h: "v" }, { h: "o" }]], rows: r };
  });

  // ---------- WERKWOORDEN ----------
  const MOD = [
    { inf: "amāre", nl: "beminnen", s: "am", praes: ["ō", "ās", "at", "āmus", "ātis", "ant"], ppas: ["or", "āris", "ātur", "āmur", "āminī", "antur"], iv: "ā", imp: ["ā", "āte"], fut: "b", fv: "ā" },
    { inf: "monēre", nl: "waarschuwen", s: "mon", praes: ["eō", "ēs", "et", "ēmus", "ētis", "ent"], ppas: ["eor", "ēris", "ētur", "ēmur", "ēminī", "entur"], iv: "ē", imp: ["ē", "ēte"], fut: "b", fv: "ē" },
    { inf: "tegere", nl: "bedekken", s: "teg", praes: ["ō", "is", "it", "imus", "itis", "unt"], ppas: ["or", "eris", "itur", "imur", "iminī", "untur"], iv: "ē", imp: ["e", "ite"], fut: "e", fv: "" },
    { inf: "audīre", nl: "horen", s: "aud", praes: ["iō", "īs", "it", "īmus", "ītis", "iunt"], ppas: ["ior", "īris", "ītur", "īmur", "īminī", "iuntur"], iv: "iē", imp: ["ī", "īte"], fut: "e", fv: "i" },
    { inf: "capere", nl: "nemen", s: "cap", praes: ["iō", "is", "it", "imus", "itis", "iunt"], ppas: ["ior", "eris", "itur", "imur", "iminī", "iuntur"], iv: "iē", imp: ["e", "ite"], fut: "e", fv: "i" },
  ];
  const IMPF = { act: ["bam", "bās", "bat", "bāmus", "bātis", "bant"], pass: ["bar", "bāris", "bātur", "bāmur", "bāminī", "bantur"] };
  const FB = { act: ["bō", "bis", "bit", "bimus", "bitis", "bunt"], pass: ["bor", "beris", "bitur", "bimur", "biminī", "buntur"] };
  const FE = { act: ["am", "ēs", "et", "ēmus", "ētis", "ent"], pass: ["ar", "ēris", "ētur", "ēmur", "ēminī", "entur"] };
  function vorm(m, tijd, vrm) {
    if (tijd === "praes") return (vrm === "act" ? m.praes : m.ppas).map((e) => m.s + e);
    if (tijd === "imperf") return IMPF[vrm].map((e) => m.s + m.iv + e);
    return m.fut === "b" ? FB[vrm].map((e) => m.s + m.fv + e) : FE[vrm].map((e) => m.s + m.fv + e);
  }
  const TNAAM = { praes: "praesens (OTT)", imperf: "imperfectum (OVT)", fut: "futurum simplex (OToekT)" };
  const VNAAM = { act: "actief", pass: "passief", beide: "actief én passief" };
  const verbHead = (list) => [[{ h: "" }, ...list.map((m) => ({ h: `${m.inf.toUpperCase()}<br><small>${m.nl}</small>` }))]];
  const REG = [];
  ["praes", "imperf", "fut"].forEach((tijd) => ["act", "pass", "beide"].forEach((v) => {
    const r = PH.map((th, i) => ({ th, cells: MOD.map((m) => (v === "beide" ? `${vorm(m, tijd, "act")[i]} & ${vorm(m, tijd, "pass")[i]}` : vorm(m, tijd, v)[i])) }));
    if (tijd === "praes" && v !== "pass") r.push({ th: "imp. enk.", cells: MOD.map((m) => (v === "beide" ? [m.s + m.imp[0], "="].join(" & ") : m.s + m.imp[0])) }, { th: "imp. mv.", cells: MOD.map((m) => (v === "beide" ? [m.s + m.imp[1], "="].join(" & ") : m.s + m.imp[1])) });
    REG.push({ id: `r_${tijd}_${v}`, tijd, titel: `${TNAAM[tijd]} van de regelmatige werkwoorden – ${VNAAM[v]}`, head: verbHead(MOD), rows: r, wide: true, beide: v === "beide" });
  }));
  const ONRL = ["esse", "posse", "īre", "fierī", "ferre", "velle", "nōlle", "mālle"].map((k) => G.ONR[k]);
  const ONR = ["praes", "imperf", "fut"].map((tijd) => ({
    id: `o_${tijd}`, tijd, titel: `${TNAAM[tijd]} van de onregelmatige werkwoorden (ferre: actief én passief)`, head: verbHead(ONRL.map((o) => ({ inf: o.inf, nl: o.nl }))), wide: true,
    rows: PH.map((th, i) => ({ th, cells: ONRL.map((o) => { const f = o[tijd].split(" ")[i].replace("_", " "); return o.inf === "ferre" ? `${f} & ${o.pass[tijd].split(" ")[i]}` : f; }) })),
  }));
  const EXTRA_WW = [
    { id: "bevel", tijd: "praes", titel: "Bevelvormen van dīcere, dūcere, facere en ferre",
      head: [[{ h: "werkwoord" }, { h: "bevelvorm (imperatief)" }]],
      rows: [["dīcere (zeggen)", "dīc"], ["dūcere (leiden)", "dūc"], ["facere (doen)", "fac"], ["ferre (dragen)", "fer / ferte (mv) » fer + ferte (mv.)"]].map(([th, c]) => ({ th, cells: [c] })) },
    { id: "frisc", tijd: "praes", titel: "Voorzetsel + F-R-I-S-C-C-O: deze werkwoorden vervoegen zoals capere",
      head: [[{ h: "" }, { h: "werkwoord" }, { h: "betekenis" }]],
      rows: [["F", "facere", "nl:doen|maken"], ["R", "rapere", "nl:grijpen"], ["I", "iacere", "nl:werpen"], ["S", "spicere", "nl:kijken"], ["C", "capere", "nl:nemen"], ["C", "cupere", "nl:verlangen|willen"], ["F", "fugere", "nl:vluchten"]]
        .map(([th, la, nl]) => ({ th, cells: [la, nl] })) },
    { id: "perf", tijd: "perf", titel: "Perfectum (OVT/VTT) van alle werkwoorden: model amāre", wide: true,
      head: [[{ h: "" }, { h: "actief<br><small>ik beminde / heb bemind</small>" }, { h: "passief<br><small>ik werd bemind / ben bemind</small>" }]],
      rows: rows(PH, [
        ["amāvī", "amātus / sum (a) » amātus, a sum"], ["amāvistī", "amātus / es (a) » amātus, a es"], ["amāvit", "amātus / est (a um) » amātus, a, um est"],
        ["amāvimus", "amātī / sumus (ae) » amātī, ae sumus"], ["amāvistis", "amātī / estis (ae) » amātī, ae estis"], ["amāvērunt", "amātī / sunt (ae a) » amātī, ae, a sunt"],
      ]) },
    { id: "perfonr", tijd: "perf", titel: "Let op! Perfectum van esse, posse en ferre",
      head: [[{ h: "werkwoord" }, { h: "perfectum (1e p. enk.)" }, { h: "participium" }]],
      rows: [["esse", "fuī", "="], ["posse", "potuī", "="], ["ferre", "tulī", "lātum"]].map(([th, a, b]) => ({ th, cells: [a, b] })) },
  ];

  // ---------- WOORDENLIJST 3e KLASSE ----------
  const W3 = [["vultus", "gezicht", "fidēs", "trouw|vertrouwen"], ["senātus", "senaat", "faciēs", "gezicht|uitzicht"], ["currus", "renwagen", "spēs", "hoop"], ["magistrātus", "magistraat", "rēs", "zaak|ding"],
    ["domus", "huis"], ["manus", "hand|groep"], ["cursus", "het rennen|renbaan|koers"], ["exercitus", "leger"]];
  const WOORD = [{ id: "w3", titel: "Woordenlijst 3e klasse: vertaling",
    head: [[{ h: "model: FRUCTUS" }, { h: "vertaling" }, { h: "model: RĒS" }, { h: "vertaling" }]],
    rows: W3.map(([a, an, b, bn]) => ({ th: a, cells: [`nl:${an} » ${an.split("|").join(", ")}`, b ? `=${b}` : "=", bn ? `nl:${bn} » ${bn.split("|").join(", ")}` : "="] })) }];

  // ---------- OEFENING BIJ DE LEESTEKST OVER HET HOUTEN PAARD ----------
  // Zonder Latijnse tekst: de vertaling (in eigen woorden samengevat) staat er telkens als hulp bij.
  const TROIA = [
    { id: "nfr", titel: "Oefening bij de leestekst over het houten paard: naamval, functie, rol",
      head: [[{ h: "" }, { h: "naamval" }, { h: "functie" }, { h: "rol" }]],
      rows: [
        ["bellō<br><small>(vermoeid door de oorlog)</small>", "lb:abl", "lb:BWB", "lb:oorzaak"],
        ["eum<br><small>(ze vulden hem met soldaten)</small>", "lb:acc", "lb:LV", "lb:geen » /"],
        ["armātīs mīlitibus<br><small>(met gewapende soldaten)</small>", "lb:abl", "lb:BWB", "lb:middel"],
        ["sacrificium<br><small>(ze deden een offer)</small>", "lb:acc", "lb:LV", "lb:geen » /"],
        ["castra<br><small>(ze braken het kamp op)</small>", "lb:acc", "lb:LV", "lb:geen » /"],
        ["ad īnsulam Tenedum<br><small>(naar het eiland Tenedus)</small>", "lb:acc", "lb:BWB", "lb:richting"],
        ["longō lūctū<br><small>(bevrijd van het lange verdriet)</small>", "lb:abl", "lb:BWB", "lb:verwijdering"],
        ["Graecōrum<br><small>(de troepen van de Grieken)</small>", "lb:gen", "lb:BVB", "lb:geen » /"],
        ["classibus<br><small>(de plaats voor de vloot)</small>", "lb:dat", "lb:MV", "lb:geen » /"],
        ["aliī<br><small>(sommigen … anderen)</small>", "lb:nom", "lb:O", "lb:geen » /"],
        ["magnā admīrātiōne<br><small>(met grote bewondering)</small>", "lb:abl", "lb:BWB", "lb:wijze"],
        ["intrā mūrōs<br><small>(binnen de muren brengen)</small>", "lb:acc", "lb:BWB", "lb:richting|plaats » richting"],
      ].map(([th, ...c]) => ({ th, cells: c })) },
    { id: "tijd", titel: "Oefening bij de leestekst over het houten paard: gebruik van de tijd",
      head: [[{ h: "" }, { h: "tijd" }, { h: "gebruik" }]],
      rows: [
        ["aedificāvērunt<br><small>(r. 1: ze bouwden)</small>", "lb:perfectum", "kw:verhalend|voorgrond|opeenvolg » verhalend (opeenvolgende acties)"],
        ["abiērunt<br><small>(r. 4: ‘ze zijn weggegaan’)</small>", "lb:perfectum", "kw:mededelend|voltooid » mededelend (tussen aanhalingstekens)"],
        ["pandērunt<br><small>(r. 5: ze openden)</small>", "lb:perfectum", "kw:verhalend|voorgrond|opeenvolg » verhalend (opeenvolgende acties)"],
        ["manēbant<br><small>(r. 6: hier bleven …)</small>", "lb:imperfectum", "kw:beschrijving|achtergrond|duur » beschrijving / achtergrond (lange duur)"],
        ["solēbant<br><small>(r. 7: ze waren gewoon …)</small>", "lb:imperfectum", "kw:gewoonte|herhaling » gewoonte"],
        ["tendunt<br><small>(3e blokje: ze glijden)</small>", "lb:praesens", "kw:histori » historisch praesens"],
        ["lacerant<br><small>(3e blokje: ze verscheuren)</small>", "lb:praesens", "kw:histori » historisch praesens"],
      ].map(([th, ...c]) => ({ th, cells: c })) },
  ];

  // ---------- WEETJES BIJ DE TABELLEN (meerkeuze) ----------
  // [id, vraag, juist, fout…]
  const WEETJES = [
    ["deus1", "<i>deus</i>: wat is de nominatief meervoud?", "dī", "deus", "deōs", "deōrum"],
    ["deus2", "<i>deus</i>: wat is de datief/ablatief meervoud?", "dīs", "deibus", "deōs", "deōrum"],
    ["deus3", "<i>deus</i>: wat is de vocatief enkelvoud?", "deus", "dee", "deī", "dī"],
    ["ium", "2e klasse substantieven: de genitief meervoud eindigt meestal op -um, maar soms op …", "-ium (bv. urbium)", "-ōrum", "-ārum", "-uum"],
    ["mare", "Welke onzijdige substantieven volgen de adjectieven van de 2e klasse (abl. -ī, nom. mv. -ia, gen. mv. -ium)?", "mare, animal, mīlia, moenia", "corpus, nōmen, tempus", "vetus, dīves, pauper", "domus, manus, cornū"],
    ["vetus", "Welke adjectieven volgen de substantieven van de 2e klasse (abl. -e, gen. mv. -um)?", "vetus, dīves, pauper (oud, rijk, arm)", "fēlīx, fortis, ācer", "mare, animal, mīlia", "bonus, magnus, miser"],
    ["dies", "Welk woord van de 3e klasse is mannelijk én vrouwelijk?", "diēs", "rēs", "spēs", "fidēs"],
    ["domus1", "Welke woorden op -us van de 3e klasse zijn vrouwelijk?", "domus en manus", "vultus en senātus", "currus en cursus", "exercitus en magistrātus"],
    ["domus2", "<i>domus</i>: wat is de ablatief enkelvoud?", "domō", "domū", "domus", "dome"],
    ["domus3", "<i>domus</i>: wat is de accusatief meervoud?", "domōs", "domuum", "domibus", "domōrum"],
    ["domus4", "<i>domus</i>: wat is de genitief meervoud?", "domōrum", "domērum", "domibus", "domōs"],
    ["cornu", "<i>cornū</i> is onzijdig: wat is de nom./acc. meervoud?", "cornua", "cornūs", "cornuum", "cornibus"],
    ["inacc", "in + accusatief betekent …", "naar", "in, op", "uit", "met"],
    ["inabl", "in + ablatief betekent …", "in, op", "naar", "tegen", "door"],
    ["adjbvb", "Een adjectief is in de zin altijd een …", "BVB (bijvoeglijke bepaling)", "BWB (bijwoordelijke bepaling)", "LV (lijdend voorwerp)", "MV (meewerkend voorwerp)"],
    ["bwbbw", "Een bijwoord is in de zin altijd een …", "BWB (bijwoordelijke bepaling)", "BVB (bijvoeglijke bepaling)", "NWD (naamwoordelijk deel)", "O (onderwerp)"],
    ["nwg", "Een naamwoordelijk gezegde (NWG) bestaat uit …", "een koppelwerkwoord (KWW) + een naamwoordelijk deel (NWD)", "een werkwoord + een lijdend voorwerp", "een onderwerp + een persoonsvorm", "een voorzetsel + een substantief"],
    ["datmv", "De datief heeft als functie …", "MV (meewerkend voorwerp)", "LV (lijdend voorwerp)", "BVB (bijvoeglijke bepaling)", "O (onderwerp)"],
    ["genbvb", "De genitief heeft als functie …", "BVB (bijvoeglijke bepaling)", "MV (meewerkend voorwerp)", "BWB (bijwoordelijke bepaling)", "NWD (naamwoordelijk deel)"],
    ["iacere", "iacere (werpen) ≠ iacēre. Wat betekent iacēre?", "liggen", "werpen", "kijken", "grijpen"],
    ["frisc", "Welke werkwoorden vervoeg je (ook met een voorzetsel ervoor) zoals capere (capiō, capiunt)?", "facere, fugere, rapere, iacere, spicere, capere, cupere", "amāre, monēre, audīre", "esse, posse, īre", "tegere, dīcere, dūcere"],
    ["esseperf", "Wat is het perfectum van esse?", "fuī", "eram", "erō", "sum"],
    ["posseperf", "posse: wat is de perfectumstam en wat de praesensstam?", "potu- (perfectum) en pot- (praesens)", "pos- (perfectum) en pot- (praesens)", "potu- (praesens) en pot- (perfectum)", "poss- (beide)"],
    ["ferreperf", "Wat zijn de stamtijden (perfectum en participium) van ferre?", "tulī, lātum", "ferī, fertum", "tulī, tultum", "fēcī, factum"],
    ["perfverh", "Het <b>verhalend</b> perfectum (ik riep / werd geroepen) gebruik je voor …", "acties, opeenvolgende gebeurtenissen (= voorgrond)", "een beschrijving (= achtergrond)", "iets wat je gewoon was te doen", "een voltooide handeling tussen aanhalingstekens"],
    ["perfmed", "Het <b>mededelend</b> perfectum (ik heb geroepen / ben geroepen) gebruik je …", "wel tussen aanhalingstekens: een voltooide handeling", "niet tussen aanhalingstekens: opeenvolgende acties", "voor een beschrijving", "voor een gewoonte"],
    ["imperf", "Het <b>imperfectum</b> (ik riep) gebruik je voor …", "beschrijving (achtergrond), lange duur, herhaling, gewoonte", "opeenvolgende acties (voorgrond)", "een voltooide handeling tussen aanhalingstekens", "iets wat nog moet gebeuren"],
    ["histpr", "Een <b>historisch praesens</b> vertaal je met …", "ik roep of ik riep (een verleden gebeurtenis levendig verteld)", "ik zal roepen", "ik heb geroepen", "ik had geroepen"],
    ["stap1", "Stappenplan: je ziet <b>(e)ba</b> of <b>era</b> (esse) in een vorm. Welke tijd?", "imperfectum", "futurum simplex", "praesens", "perfectum"],
    ["stap2", "Stappenplan: je ziet <b>bi/bo/bu/be</b>, <b>ero/eri/eru</b> (esse) of een losse <b>a/e</b>. Welke tijd?", "futurum simplex", "imperfectum", "praesens", "perfectum"],
    ["stap3", "Stappenplan: perfectumstam + <b>ī, istī, it, imus, istis, ērunt</b> = …", "perfectum actief (ik heb gezien / ik zag)", "perfectum passief", "imperfectum actief", "futurum actief"],
    ["stap4", "Stappenplan: participium perfectum + <b>sum, es, est, sumus, estis, sunt</b> = …", "perfectum passief (ik ben gezien / ik werd gezien)", "perfectum actief", "praesens passief", "futurum passief"],
    ["stap5", "Stappenplan: uitgangen <b>o/m, s, t, mus, tis, nt</b> zijn …", "actief", "passief", "infinitief", "imperatief"],
    ["stap6", "Stappenplan: uitgangen <b>or/r, ris, tur, mur, minī, ntur</b> zijn …", "passief", "actief", "imperatief", "perfectum"],
    ["stap7", "Stappenplan: infinitief op <b>-re</b> is actief (zien). Infinitief op <b>-rī / -ī</b> is …", "passief (gezien worden)", "ook actief", "imperatief", "futurum"],
    ["stap8", "Stappenplan: hoe herken je een imperatief?", "stam (+e) in het enkelvoud, + te in het meervoud", "uitgang -ba-", "uitgang -ī, -istī", "uitgang -re"],
    ["stap9", "Stappenplan: <i>monēre, moneō</i> geven de praesensstam, <i>monitum</i> het participium perfectum. Wat geeft <i>monuī</i>?", "de perfectumstam", "de praesensstam", "het participium perfectum", "de infinitief"],
  ];

  // ---------- LEESTEKSTEN: INHOUD (eigen vragen, in eigen woorden) ----------
  const LEES = [
    ["ip1", "Iphigenia", "Waarom konden de Griekse schepen niet vertrekken?", "Er was geen wind.", "Er was een storm.", "De schepen waren kapot.", "De soldaten weigerden."],
    ["ip2", "Iphigenia", "Waarom was Diana woedend op Agamemnon?", "Zijn soldaten hadden een heilige hinde gedood.", "Hij had haar tempel vernield.", "Hij had geen offer gebracht voor de reis.", "Hij had het orakel niet geraadpleegd."],
    ["ip3", "Iphigenia", "Wat eiste de godin volgens Calchas?", "Agamemnons dochter Iphigenia als offer.", "Een stier als offer.", "Dat de Grieken naar huis gingen.", "Een nieuwe tempel."],
    ["ip4", "Iphigenia", "Hoe kreeg men Iphigenia naar het kamp (op idee van Odysseus)?", "Met een list: men beloofde haar een huwelijk met Achilles.", "Ze werd ontvoerd door soldaten.", "Ze kwam uit vrije wil om te helpen.", "Calchas ging haar zelf halen."],
    ["ip5", "Iphigenia", "Met wie kwam Iphigenia naar het kamp?", "Met haar moeder Clytaemnestra en haar broer Orestes.", "Met haar vader Agamemnon.", "Met Achilles.", "Alleen."],
    ["ip6", "Iphigenia", "Wat deed Diana op het altaar?", "Ze nam Iphigenia weg en legde een hinde in haar plaats.", "Ze doodde Iphigenia.", "Ze stuurde een storm.", "Ze doodde Agamemnon."],
    ["ip7", "Iphigenia", "Wat werd Iphigenia daarna?", "Priesteres van Diana's tempel in een ver gebied.", "De vrouw van Achilles.", "Koningin van Troje.", "Een slavin."],
    ["ip8", "Iphigenia", "Hoe keerde Clytaemnestra naar huis terug?", "Met haar zoon Orestes, droevig en woedend.", "Blij, met haar dochter.", "Samen met Agamemnon.", "Ze bleef in het kamp."],
    ["tr1", "het houten paard", "Wat stopten de Grieken in het houten paard?", "Gewapende soldaten.", "Goud en geschenken.", "Voedsel voor de Trojanen.", "Niets: het was leeg."],
    ["tr2", "het houten paard", "Waar verborgen de Grieken zich?", "Op de kust van het eiland Tenedus.", "In Mycene.", "In de burcht van Troje.", "In de tempel van Minerva."],
    ["tr3", "het houten paard", "Wat dachten de Trojanen toen het Griekse kamp leeg was?", "Dat de Grieken naar huis (Mycene) waren gevaren.", "Dat de Grieken zich verstopt hadden.", "Dat de goden de Grieken gedood hadden.", "Dat er een storm kwam."],
    ["tr4", "het houten paard", "Wie waarschuwde de Trojanen voor het paard?", "Laocoön, een priester van Neptunus.", "Calchas, de waarzegger.", "Odysseus.", "Achilles."],
    ["tr5", "het houten paard", "Wat deed Laocoön na zijn waarschuwing?", "Hij wierp een lans naar het paard.", "Hij stak het paard in brand.", "Hij duwde het paard in zee.", "Hij bracht het paard naar de burcht."],
    ["tr6", "het houten paard", "Wat gebeurde er met Laocoön en zijn twee zonen?", "Twee slangen uit de zee doodden hen.", "De Grieken doodden hen.", "Ze vluchtten naar Tenedus.", "Ze werden priesters van Minerva."],
    ["tr7", "het houten paard", "Hoe verklaarden de Trojanen de dood van Laocoön?", "Hij werd gestraft omdat hij het heilige paard had beschadigd.", "Hij was door de Grieken verraden.", "Hij had een stier geofferd.", "Hij had de goden beledigd met een lied."],
    ["tr8", "het houten paard", "Wat deden de Grieken in de nacht?", "Ze kwamen uit hun schuilplaats, doodden de wachters en openden de poorten.", "Ze voeren naar huis.", "Ze sloten vrede met de Trojanen.", "Ze bouwden een tweede paard."],
  ];
  const LEES_VOLG = {
    tr: ["De Grieken bouwen een houten paard vol soldaten.", "De Grieken verbergen zich bij Tenedus.", "De Trojanen openen de poorten en bekijken het paard.", "Laocoön werpt een lans naar het paard.", "Slangen doden Laocoön en zijn zonen.", "Het paard wordt de stad binnengebracht.", "De Grieken komen 's nachts uit het paard en openen de poorten."],
    ip: ["Er is geen wind voor de vloot.", "Calchas zegt dat Diana Iphigenia als offer eist.", "Odysseus lokt Iphigenia met een list naar het kamp.", "Iphigenia ligt op het altaar.", "Diana neemt haar weg en legt een hinde in haar plaats.", "Er is wind: de Grieken varen naar Troje."],
  };

  Object.assign(I, { TABELLEN: { NAAM, VNW, REG, ONR, EXTRA_WW, WOORD, TROIA, WEETJES, LEES, LEES_VOLG } });
})();
