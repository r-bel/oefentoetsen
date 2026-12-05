// ============================================================
// INHOUD – Nederlands 2de middelbaar · DEEL 2 "Aan de lijn" (p.76-128)
// les 1 luisterstrategieën · 2 telefoneren · 3 inlichtingen vragen en geven · 4 notities nemen ·
// 5 taalregisters en taalvarianten · 6 homoniemen · 7 verwijzen met voornaamwoorden ·
// 8 de bijwoordelijke bepaling · taalschat: codetalen
// Eigen zinnen in de stijl van het werkboek; de theorie is in eigen woorden samengevat.
// Wordt geladen na deel1.js en vóór vak.js.
// ============================================================
(function () {
  const I = Vakken.inhoud("nederlands-2");

  // ---------- les 1: luisterstrategieën (p.76-81) ----------
  const STRAT = [
    { id: "orienterend", naam: "oriënterend luisteren", def: "Je bepaalt wie de zender is, waarom en voor wie de boodschap bedoeld is, en of de tekst nuttig is voor je taak." },
    { id: "voorspellend", naam: "voorspellend luisteren", def: "Je doet vooraf enkele voorspellingen over de inhoud van de tekst." },
    { id: "globaal", naam: "globaal luisteren", def: "Je vormt een beeld van de hoofdzaken of hoofdvragen; details en randinformatie laat je links liggen." },
    { id: "zoekend", naam: "zoekend/gericht luisteren", def: "Je luistert specifiek naar de uitspraken die een antwoord geven op een vraag." },
    { id: "intensief", naam: "intensief luisteren", def: "Je probeert een zo volledig mogelijk beeld te krijgen: de structuur, extra informatie en details. Je noteert kernwoorden." },
    { id: "genietend", naam: "genietend luisteren", def: "Je luistert of kijkt vooral om te ontspannen en te genieten." },
    { id: "kritisch", naam: "kritisch luisteren", def: "Je luistert om een oordeel te vellen: heeft de zender gelijk? Je onderscheidt feiten en meningen en vergelijkt met je eigen visie." },
  ];
  // [situatie, strategie-id]
  const STRAT_SIT = [
    ["Je luistert tijdens het fietsen naar je favoriete muziekplaylist.", "genietend"],
    ["Je kijkt 's avonds ontspannen naar een komische serie.", "genietend"],
    ["Je wilt in een weerbericht alleen weten of het morgen regent in jouw provincie.", "zoekend"],
    ["Je zoekt in een podcast het fragment waarin de gast vertelt hoe oud hij is.", "zoekend"],
    ["Je luistert naar de busomroeper om te horen of jouw halte al aan de beurt is.", "zoekend"],
    ["De leerkracht legt stap voor stap uit hoe het groepswerk moet verlopen; je wilt niets missen.", "intensief"],
    ["Je bekijkt een les-video die je straks volledig moet kunnen navertellen en noteert kernwoorden.", "intensief"],
    ["Je wilt na een nieuwsreportage in een paar zinnen vertellen waarover het ging.", "globaal"],
    ["Je bepaalt na een eerste keer luisteren wat de hoofdgedachte van een interview is.", "globaal"],
    ["Een influencer beweert dat een nieuw energiedrankje je slimmer maakt. Je vraagt je af of dat wel klopt.", "kritisch"],
    ["Je luistert naar een debat en wilt weten welke spreker de beste argumenten heeft.", "kritisch"],
    ["Je beluistert de trailer van een film om te beslissen of je hem wilt gaan zien.", "kritisch"],
    ["Voor je een podcast opzet, kijk je wie hem maakt en voor welk publiek hij bedoeld is.", "orienterend"],
    ["Je checkt bij het begin van een filmpje of het wel bruikbaar is voor je spreekbeurt.", "orienterend"],
    ["Je leest de titel 'Waarom slapen jongeren te weinig?' en denkt na over wat er in het fragment zal komen.", "voorspellend"],
    ["Voor de documentaire begint, bedenk je welke onderwerpen er waarschijnlijk aan bod komen.", "voorspellend"],
  ];
  // [tip, "voor" | "tijdens" | "na"]
  const LUISTER_TIPS = [
    ["Zorg dat je de spreker goed kunt horen en verstaan.", "voor"], ["Concentreer je op de opdracht.", "voor"], ["Leg je pen en papier klaar.", "voor"],
    ["Zet je gsm stil en vermijd storende geluiden.", "voor"], ["Ga rechtop zitten.", "voor"],
    ["Let op de lichaamstaal van de spreker.", "tijdens"], ["Noteer zo veel mogelijk in kernwoorden.", "tijdens"], ["Probeer de hoofdgedachte snel te achterhalen.", "tijdens"],
    ["Luister actief mee: denk mee en herhaal in gedachten wat de spreker zegt.", "tijdens"], ["Kijk naar de spreker.", "tijdens"],
    ["Luister een tweede keer om je informatie te controleren.", "na"], ["Vervolledig je notities voor je aan iets anders begint.", "na"],
  ];
  // communicatieschema: situaties
  const COMM_EL = { zender: "de zender", ontvanger: "de ontvanger", boodschap: "de boodschap", doel: "het doel", kanaal: "het kanaal" };
  const COMM = [
    { sit: "Mama stuurt Lotte een sms: 'Vergeet je turnzak niet, je hebt vanavond training!'", zender: "mama", ontvanger: "Lotte", boodschap: "vergeet je turnzak niet", doel: "Lotte eraan herinneren", kanaal: "een sms" },
    { sit: "De directeur spreekt via de luidsprekers alle leerlingen toe: de les van het vierde uur valt weg door een brandoefening.", zender: "de directeur", ontvanger: "alle leerlingen", boodschap: "het vierde uur valt weg door een brandoefening", doel: "de leerlingen informeren", kanaal: "de luidsprekers" },
    { sit: "Een sportwinkel maakt op Instagram reclame voor nieuwe voetbalschoenen met 20% korting.", zender: "de sportwinkel", ontvanger: "de volgers op Instagram", boodschap: "nieuwe voetbalschoenen met 20% korting", doel: "mensen overtuigen om de schoenen te kopen", kanaal: "Instagram" },
    { sit: "Opa belt Jonas om te vragen of hij zondag mee komt vissen.", zender: "opa", ontvanger: "Jonas", boodschap: "kom je zondag mee vissen?", doel: "Jonas uitnodigen", kanaal: "de telefoon" },
    { sit: "De gemeente hangt affiches op: 'Het zwembad is van 1 tot 15 juli gesloten voor werken.'", zender: "de gemeente", ontvanger: "de inwoners", boodschap: "het zwembad is gesloten van 1 tot 15 juli", doel: "de inwoners informeren", kanaal: "affiches" },
  ];

  // ---------- les 2: telefoneren (p.81-87) ----------
  // [zin, "vriend" | "onbekend"] – hoe start of eindig je het gesprek?
  const TEL_REGISTER = [
    ["Hoi!", "vriend"], ["Hallo, met Dina.", "vriend"], ["Ja, wat is er?", "vriend"], ["Hey, alles goed?", "vriend"], ["Yo, met Mo.", "vriend"], ["Dáág, tot morgen!", "vriend"], ["Ciao, ik moet ervandoor!", "vriend"],
    ["Goedemorgen, met Stefan Wilken.", "onbekend"], ["Dag mevrouw, u spreekt met Vincent Peeters.", "onbekend"], ["Goedemiddag, mijn naam is Hugo De Smet.", "onbekend"],
    ["Bedankt voor de informatie, tot ziens.", "onbekend"], ["Graag gedaan, nog een prettige dag verder.", "onbekend"], ["Met Sara Claes, goedenavond.", "onbekend"],
  ];
  // [zin, "start" | "onderhouden" | "afsluiten"]
  const TEL_FASE = [
    ["Goedemorgen, met Lisa Janssens.", "start"], ["Hallo, met Tom.", "start"], ["Dag meneer, u spreekt met Noor Pauwels.", "start"],
    ["Ja, ja …", "onderhouden"], ["Hmm, inderdaad.", "onderhouden"], ["Sorry, wilt u dat nog eens herhalen?", "onderhouden"], ["Oké, ik begrijp het.", "onderhouden"],
    ["Bedankt, tot ziens.", "afsluiten"], ["Graag gedaan, nog een prettige dag.", "afsluiten"], ["Dáág, tot straks!", "afsluiten"],
  ];

  // ---------- les 3-5: stellingen (juist/fout) ----------
  // [stelling, juist?, uitleg, les]
  const STELLING_D2 = [
    // les 2
    ["Communicatie kan mislopen door achtergrondlawaai of een storing op de lijn.", true, "Dan komt de boodschap maar gedeeltelijk of verkeerd aan.", 2],
    ["Als je iemand belt die je niet kent, bereid je het gesprek best voor.", true, "Zo vermijd je een black-out, vergeten vragen of misverstanden.", 2],
    ["Bij een telefoontje naar een onbekende noem je alleen je voornaam.", false, "Bij een onbekende vermeld je je volledige naam en start je beleefd.", 2],
    ["Je mag een gesprek met een onbekende gewoon afbreken zonder groet.", false, "Zonder beleefde afsluiter laat je een slechte indruk na.", 2],
    ["Met kleine woordjes zoals 'ja', 'hmm' en 'inderdaad' toon je dat je betrokken bent.", true, "Zo merkt de ander dat je de uitleg volgt.", 2],
    ["Als iets niet duidelijk is, wacht je tot het einde van het gesprek om uitleg te vragen.", false, "Vraag onmiddellijk om meer uitleg.", 2],
    ["Kernwoorden noteren voor je belt, helpt om niets te vergeten.", true, "Dat hoort bij een goede voorbereiding.", 2],
    // les 3
    ["Als je inlichtingen vraagt, stel je je vraag klaar en duidelijk.", true, "De ontvanger moet snel begrijpen wat je bedoelt.", 3],
    ["Met lichaamstaal (knikken, de ander aankijken) toon je dat je aandachtig luistert.", true, "Ook bij het geven van informatie ondersteunt lichaamstaal je boodschap.", 3],
    ["Is de informatie niet duidelijk, dan kun je in een ik-boodschap vragen om ze te herhalen.", true, "Bv. 'Ik heb het niet goed begrepen, kunt u dat herhalen?'", 3],
    ["Als je iemand niet kunt helpen, draai je best wat rond de pot.", false, "Maak beleefd en duidelijk met een ik-boodschap dat je niet kunt helpen.", 3],
    ["Met signaalwoorden zoals 'eerst' en 'vervolgens' geef je je antwoord structuur.", true, "Neem gerust de tijd om je antwoord op te bouwen.", 3],
    ["Op het einde van een gesprek waarin je informatie kreeg, bedank je de ander.", true, "En wie informatie gaf, rondt af met 'graag gedaan' of 'geen probleem'.", 3],
    // les 4
    ["Notities neem je in volledige zinnen, zodat je niets vergeet.", false, "Bij een gesproken boodschap heb je geen tijd voor volzinnen: noteer kernwoorden.", 4],
    ["Goede notities vatten de boodschap duidelijk en grondig samen.", true, "Zo kun je de inhoud later navertellen of studeren.", 4],
    ["Afkortingen, pijlen en symbolen maken je notities sneller en overzichtelijker.", true, "Bv. → voor een gevolg, + voor 'en'.", 4],
    ["Een titel of onderwerp bovenaan je notities is overbodig.", false, "Een titel toont meteen waarover je notities gaan.", 4],
    ["De W-vragen (wie, wat, waar, wanneer …) kunnen je notities structureren.", true, "Zo vind je de belangrijkste informatie snel terug.", 4],
    // les 5
    ["Bij formeel taalgebruik spreek je een onbekende niet aan met 'ge' of 'gij'.", true, "'Ge' en 'gij' gebruik je wel bij vrienden (informeel).", 5],
    ["Standaardnederlands is bruikbaar en verstaanbaar in heel het Nederlandse taalgebied.", true, "Je kunt het in alle situaties gebruiken.", 5],
    ["Een dialect kun je in alle situaties gebruiken.", false, "Een dialect is regionaal; buiten de streek begrijpen mensen je misschien niet.", 5],
    ["Tussentaal is geen standaardtaal en ook geen dialect.", true, "Het ligt ertussen, bv. 'ge' in plaats van 'je' en 'goe' in plaats van 'goed'.", 5],
    ["Een nieuwslezer gebruikt meestal tussentaal.", false, "Van een nieuwslezer verwacht je standaardtaal.", 5],
    ["Voor sommige mensen in België is Nederlands een tweede taal.", true, "Hun moedertaal is bv. Turks of Pools.", 5],
  ];
  // les 3: beste reactie (MC) [situatie, goed, fout…]
  const INLICHT = [
    ["Je belt naar het zwembad om de openingsuren te vragen. Wat zeg je het best?", "Goedemiddag, met Emma Peeters. Ik zou graag de openingsuren van het zwembad willen weten.", "Yo, wanneer zijn jullie open?", "Euh … ik wou iets vragen, maar ik weet niet goed meer wat.", "Hallo, zijn jullie dat zwembad?"],
    ["Iemand vraagt je de weg naar het station, maar je weet het niet. Wat zeg je?", "Sorry, ik ben hier niet van de streek, dus ik kan u niet helpen.", "Euh, misschien links, of rechts, of rechtdoor …", "Geen idee, zoek het zelf maar.", "Het station? Ik ben daar vorige week nog geweest met mijn tante, die woont daar in de buurt …"],
    ["De bibliothecaris legt iets te snel uit hoe je een boek reserveert. Wat zeg je?", "Ik heb het niet helemaal begrepen. Kunt u het nog eens herhalen?", "U praat veel te snel.", "Laat maar, ik vraag het wel aan iemand anders.", "Wat?"],
    ["Een toerist vraagt je hoe ze bij het museum komt. Hoe antwoord je gestructureerd?", "Eerst gaat u hier rechtdoor, vervolgens neemt u de tweede straat links en daarna ziet u het museum.", "Rechtdoor, links, ah nee, eerst rechts … of toch niet.", "Het is daar ergens.", "Het museum is heel mooi, ik ben er vorig jaar nog geweest."],
    ["Je hebt de informatie gekregen die je nodig had. Hoe rond je af?", "Bedankt voor de informatie, nog een prettige dag.", "Oké.", "(je legt meteen in)", "Dat had ik eigenlijk al gevonden op internet."],
  ];
  // les 4: welke notitie is het best?
  const NOTITIE = [
    ["De voetbaltraining van zaterdag om 10 uur gaat niet door wegens het slechte weer; ze wordt verplaatst naar zondag om 14 uur.", "training za 10 u → afgelast (weer) → zo 14 u", "De voetbaltraining van zaterdag om tien uur gaat niet door wegens het slechte weer en wordt verplaatst naar zondag om 14 uur.", "training", "voetbal zaterdag weer"],
    ["Voor de schooluitstap naar Brugge op 12 mei moet je een lunchpakket, een regenjas en 5 euro meebrengen.", "uitstap Brugge 12/5: lunchpakket + regenjas + € 5", "uitstap: iets meebrengen", "Op 12 mei gaan we op uitstap naar Brugge en dan moet je een lunchpakket en een regenjas meebrengen en ook 5 euro.", "Brugge, mei"],
    ["De tandarts belt: je afspraak van dinsdag 9.30 uur wordt verplaatst naar donderdag 16 uur.", "tandarts: di 9.30 u → do 16 u", "tandarts dinsdag", "De tandarts heeft gebeld en mijn afspraak van dinsdag om half tien wordt verplaatst naar donderdag om vier uur.", "afspraak verplaatst"],
  ];

  // ---------- les 5: taalregisters en taalvarianten (p.93-100) ----------
  const REGISTER_SIT = [
    ["een verjaardagsfeestje van je neef", "informeel"], ["een babbel met je vrienden op de speelplaats", "informeel"], ["een berichtje aan je zus", "informeel"], ["een spelletjesavond met je gezin", "informeel"], ["een koffiepauze met je collega's", "informeel"],
    ["een sollicitatiegesprek", "formeel"], ["een bezoek aan de burgemeester", "formeel"], ["een gesprek met de dokter", "formeel"], ["een mail aan de directeur", "formeel"], ["een telefoontje naar een onbekend bedrijf", "formeel"], ["een spreekbeurt voor de klas", "formeel"],
  ];
  // [zin, "standaardtaal" | "tussentaal" | "dialect"]
  const VARIANT_ZIN = [
    ["Heb je je huiswerk al gemaakt?", "standaardtaal"], ["Kunt u mij zeggen hoe laat de trein vertrekt?", "standaardtaal"], ["Wij gaan morgen naar de zee.", "standaardtaal"], ["Dat is een heel goed idee.", "standaardtaal"],
    ["Hebt ge uwen huiswerk al gemaakt?", "tussentaal"], ["Da's nen goeien film, zenne.", "tussentaal"], ["Gaat ge mee naar 't zwembad?", "tussentaal"], ["Kunde gij da efkes doen?", "tussentaal"], ["Goe, ik kom direct.", "tussentaal"],
    ["Ge moe ni zagen, 't is nie woar.", "dialect"], ["Wuk zeg je gie?", "dialect"], ["Ik goan noar huus.", "dialect"],
  ];
  // [kenmerk, variant]
  const VARIANT_KENMERK = [
    ["De woorden staan in het woordenboek en de taal is verstaanbaar voor iedereen.", "standaardtaal"], ["Je kunt deze taal in alle situaties gebruiken.", "standaardtaal"], ["Een nieuwslezer gebruikt deze taal.", "standaardtaal"],
    ["Je hoort 'ge' en 'gij' in plaats van 'je' en 'jij'.", "tussentaal"], ["Eindmedeklinkers vallen weg: 'goed' wordt 'goe', 'dat' wordt 'da'.", "tussentaal"], ["Lidwoorden bij mannelijke woorden worden verbogen: 'nen hond'.", "tussentaal"],
    ["Ze wordt alleen in één streek gesproken.", "dialect"], ["Klanken, woorden en zinsbouw verschillen sterk van de standaardtaal; iemand van een andere streek begrijpt je moeilijk.", "dialect"],
  ];
  const DIALECTEN = ["West-Vlaams", "Oost-Vlaams", "Antwerps", "Brabants", "Limburgs"];

  // ---------- les 6: homoniemen (p.101-107) ----------
  // [zin met [homoniem], juiste betekenis, andere betekenis(sen)]
  const HOMONIEM = [
    ["Ik zit op de [bank] in het park.", "zitmeubel", "instelling waar je geld bewaart"],
    ["Ik zet mijn spaargeld op de [bank].", "instelling waar je geld bewaart", "zitmeubel"],
    ["Na de zin zet je een [punt].", "leesteken", "score", "uiteinde van een voorwerp", "plaats, locatie"],
    ["Onze ploeg scoorde het beslissende [punt].", "score", "leesteken", "uiteinde van een voorwerp"],
    ["De [punt] van het potlood is afgebroken.", "uiteinde van een voorwerp", "score", "leesteken"],
    ["Hij brak zijn [arm] bij het skiën.", "lichaamsdeel", "niet rijk"],
    ["De [arme] man had geen geld voor eten.", "niet rijk", "lichaamsdeel"],
    ["De gids zal ons door het museum [leiden].", "de weg tonen", "de baas zijn"],
    ["Zij zal het bedrijf binnenkort [leiden].", "de baas zijn", "de weg tonen"],
    ["Na het feest had papa een flinke [kater].", "hoofdpijn na te veel drinken", "mannetjeskat"],
    ["De [kater] van de buren zit weer in onze tuin.", "mannetjeskat", "hoofdpijn na te veel drinken"],
    ["Er lag [vorst] op de autoruiten.", "koude, temperatuur onder nul", "koning, heerser"],
    ["De [vorst] regeerde veertig jaar over zijn land.", "koning, heerser", "koude, temperatuur onder nul"],
    ["Ik hing het schilderij op aan een [nagel].", "spijker", "hoornplaatje op je vinger"],
    ["Ze lakte haar [nagel] rood.", "hoornplaatje op je vinger", "spijker"],
    ["De poes ligt tevreden te [spinnen] op de zetel.", "zacht snorrend geluid maken", "beestjes met acht poten"],
    ["In de kelder zitten veel [spinnen].", "beestjes met acht poten", "zacht snorrend geluid maken"],
    ["Mijn zus speelt tennis met een nieuw [net].", "net om de bal over te slaan", "zonet, juist (bijwoord)"],
    ["Ik ben [net] thuis.", "zonet, juist", "net om de bal over te slaan"],
    ["Doe het [licht] maar uit.", "lamp, schijnsel", "niet zwaar"],
    ["Deze rugzak is heel [licht].", "niet zwaar", "lamp, schijnsel"],
    ["Op het [bal] droeg ze een lange jurk.", "dansfeest", "rond voorwerp om mee te spelen"],
    ["Hij schopte de [bal] over het doel.", "rond voorwerp om mee te spelen", "dansfeest"],
    ["Ik doe de deur op [slot].", "sluitmechanisme", "einde"],
    ["Het [slot] van het verhaal was verrassend.", "einde", "sluitmechanisme"],
    ["Er kroop een [pad] over het tuinpad.", "dier (soort kikker)", "weg, wegje"],
    ["We wandelden over een smal [pad] door het bos.", "weg, wegje", "dier (soort kikker)"],
  ];
  // raadsels (homoniem raden): [omschrijving, antwoord]
  const RAADSEL = [
    ["een dier na een avondje doordrinken (5 letters)", "kater"], ["een koude koning (5)", "vorst"], ["een gelakt lichaamsdeel om een schilderij aan op te hangen (5)", "nagel"],
    ["een zitplek waar je veilig je geld kunt bewaren (4)", "bank"], ["het geluid dat tevreden katten met acht poten maken (7)", "spinnen"],
    ["een feest waar je met een voetbal naartoe gaat (3)", "bal"], ["een niet-zware lamp (5)", "licht"], ["een einde dat je deur dichthoudt (4)", "slot"],
  ];
  // homofonen: [zin met {juist|fout}]
  const HOMOFOON = [
    ["De vrouw {ligt|licht} op de vloer.", "ligt = liggen; licht = schijnsel of niet zwaar"], ["Doe het {licht|ligt} eens aan.", ""],
    ["Hij {lag|lach} al twee dagen in bed.", "lag = verleden tijd van liggen"], ["Haar {lach|lag} klonk door de hele klas.", "lach = het lachen"],
    ["'Ik kom morgen,' {zei|zij} ze.", "zei = verleden tijd van zeggen"], ["{Zij|Zei} woont in Gent.", "zij = persoonlijk voornaamwoord"],
    ["Hij {lijdt|leidt} aan een ernstige ziekte.", "lijden = pijn of verdriet hebben"], ["De gids {leidt|lijdt} ons door de stad.", "leiden = de weg tonen, de baas zijn"],
    ["De indiaan schoot een {pijl|peil} af.", "pijl = een projectiel"], ["Het water staat op hoog {peil|pijl}.", "peil = niveau"],
    ["Wat is de {grootte|grote} van je kamer?", "grootte = afmeting"], ["Ze woont in een {grote|grootte} stad.", "grote = bijvoeglijk naamwoord"],
    ["In de winter ligt er {ijs|eis} op de vijver.", "ijs = bevroren water"], ["De ouders stelden een duidelijke {eis|ijs}.", "eis = wat je verlangt"],
    ["De familie is in de {rouw|rauw}.", "rouw = verdriet om een overlijden"], ["Ik eet graag {rauwe|rouwe} wortelen.", "rauw = niet gekookt"],
    ["Mijn {hart|hard} klopt snel.", "hart = orgaan"], ["Hij werkt heel {hard|hart}.", "hard = met veel inzet"],
  ];

  // ---------- les 7: verwijzen met voornaamwoorden (p.107-114) ----------
  // aanwijzend: [zin met ___, juist, (opties)]
  const AANW = [
    ["Kijk, ___ boek hier op tafel is van mij.", "dit"], ["___ fiets daar aan de overkant is van mijn broer.", "die"], ["___ huis ginder op de heuvel is te koop.", "dat"],
    ["___ schoenen hier passen perfect.", "deze"], ["Onthoud ___ goed: morgen is er geen school.", "dit"], ["Mijn oma heeft me een strip gegeven. ___ heb ik al drie keer gelezen.", "die"],
    ["Het nieuwe album van die zanger? ___ heb ik al.", "dat"], ["___ zijn mijn favoriete vakken: Frans en geschiedenis.", "deze"], ["Zie je ___ vogels daar in de boom?", "die"],
    ["Ik neem ___ appel hier, jij mag de andere.", "deze"], ["___ meisje in de verte is mijn zus.", "dat"], ["___ jaar gaan we op reis naar Spanje.", "dit"],
  ];
  // onbepaald: [zin met ___, juist]
  const ONBEP_LIJST = ["iemand", "niemand", "iets", "niets", "iedereen", "alles", "men", "sommige", "enkele"];
  const ONBEP = [
    ["Ik hoor ___ aan de deur, maar ik weet niet wie.", "iemand"], ["Er was ___ thuis: het huis was leeg.", "niemand"], ["Heb je ___ gezien? Ik hoorde een vreemd geluid.", "iets"],
    ["Ik heb honger, maar er ligt ___ meer in de koelkast.", "niets"], ["___ in de klas was op tijd, zelfs Jonas!", "iedereen"], ["Hij at ___ op: er bleef geen kruimel over.", "alles"],
    ["Vroeger dacht ___ dat de aarde plat was.", "men"], ["___ leerlingen vonden de toets moeilijk, andere niet.", "sommige"], ["Er stonden maar ___ mensen aan de bushalte.", "enkele"],
  ];
  // wederkerend: [zin met ___, juist(en)]
  const WEDERK = [
    ["Ik verveel ___ op een regenachtige zondag.", ["me", "mij"]], ["Jij vergist ___ in de datum.", ["je"]], ["Hij schaamt ___ voor zijn fout.", ["zich"]],
    ["We haasten ___ naar de bus.", ["ons"]], ["Jullie amuseren ___ wel op het feest.", ["je"]], ["Ze verstoppen ___ achter de muur.", ["zich"]],
    ["Ontspant u ___, mevrouw.", ["zich", "u"]], ["Ik herinner ___ die dag nog goed.", ["me", "mij"]], ["Wij realiseren ___ dat het moeilijk was.", ["ons"]],
    ["Zij kleedt ___ snel aan.", ["zich"]], ["Vergis ___ niet!", ["je"]], ["Het kind wast ___ voor het slapengaan.", ["zich"]],
  ];
  // verwijzen naar de-/het-woorden en hen/hun: [zin met ___, juist, opties]
  const VERWIJS_D2 = [
    ["Kijk naar de band (m.): ___ is lek.", "hij", ["hij", "zij", "het"]], ["Ik kocht een nieuwe laptop (m.), maar ___ werkt al niet meer.", "hij", ["hij", "zij", "het"]],
    ["De fabriek (v.) zal binnenkort ___ deuren sluiten.", "haar", ["haar", "zijn", "hun"]], ["De school (v.) viert ___ honderdste verjaardag.", "haar", ["haar", "zijn", "hun"]],
    ["Het schip en ___ bemanning kwamen veilig aan.", "zijn", ["zijn", "haar", "hun"]], ["Het team won ___ eerste wedstrijd.", "zijn", ["zijn", "haar", "hun"]],
    ["De regering (v.) maakte ___ plannen bekend.", "haar", ["haar", "zijn", "hun"]], ["De tafel (v.) is te oud: we gooien ___ weg.", "haar", ["haar", "hem", "het"]],
    ["De stoel (m.) is kapot: we moeten ___ herstellen.", "hem", ["hem", "haar", "het"]], ["Het boek is spannend: ik heb ___ in één dag uitgelezen.", "het", ["het", "hem", "haar"]],
    // hen/hun
    ["De leerkracht gaf ___ een extra oefening. (= aan hen)", "hun", ["hun", "hen"]], ["We zagen ___ gisteren in de winkel.", "hen", ["hen", "hun"]],
    ["___ eerste album werd meteen een succes. (= van hen)", "Hun", ["Hun", "Hen"]], ["Ik heb een cadeau voor ___ gekocht.", "hen", ["hen", "hun"]],
    ["De trainer bezorgde ___ een droomstart. (= aan hen)", "hun", ["hun", "hen"]], ["We vroegen een handtekening aan ___.", "hen", ["hen", "hun"]],
    ["De buren zijn op reis; ik geef ___ planten water. (= van hen)", "hun", ["hun", "hen"]], ["De politie verhoorde ___ urenlang.", "hen", ["hen", "hun"]],
  ];
  // soort voornaamwoord: [zin met [vnw], soort]
  const VNW_SOORT_NAAM = { aanw: "aanwijzend voornaamwoord", onbep: "onbepaald voornaamwoord", wederk: "wederkerend voornaamwoord" };
  const VNW_SOORT = [
    ["[Die] film heb ik al gezien.", "aanw"], ["Ik wil [deze] trui.", "aanw"], ["[Dat] heb ik nooit gezegd.", "aanw"], ["Hij draagt altijd [zulke] rare hoeden.", "aanw"], ["Ik wil ook [zo'n] gsm.", "aanw"],
    ["[Iemand] heeft mijn fiets gestolen.", "onbep"], ["[Niemand] wist het antwoord.", "onbep"], ["Ik heb [alles] gezien.", "onbep"], ["[Men] zegt dat het morgen sneeuwt.", "onbep"], ["[Sommige] mensen houden niet van chocolade.", "onbep"],
    ["Hij wast [zich] elke ochtend.", "wederk"], ["We vervelen [ons] te pletter.", "wederk"], ["Ik vergis [me] vaak.", "wederk"], ["Jullie schamen [je] toch niet?", "wederk"],
  ];

  // ---------- les 8: de bijwoordelijke bepaling (p.115-119) ----------
  // [zin met [BWB] en zinsdelen gescheiden door " / ", soort] – de persoonsvorm is het 2de stuk (wordt nooit als afleider gebruikt)
  const BWB_NAAM = { tijd: "tijd (wanneer?)", plaats: "plaats (waar?)", wijze: "wijze (hoe?)", reden: "reden (waarom?)" };
  const BWB_VRAAG = { tijd: "Wanneer?", plaats: "Waar?", wijze: "Hoe?", reden: "Waarom?" };
  const BWB = [
    ["[Gisteren] / won / mijn zus / de wedstrijd.", "tijd"], ["De bus / vertrekt / [om acht uur].", "tijd"], ["[Na de les] / gaan / we / zwemmen.", "tijd"], ["[In 1969] / bekeek / mijn opa / de maanlanding.", "tijd"], ["Ik / heb / [twee jaar geleden] / leren skiën.", "tijd"], ["[Elke zaterdag] / speel / ik / voetbal.", "tijd"],
    ["[Op de speelplaats] / lag / een vergeten jas.", "plaats"], ["De kat / slaapt / [onder het bed].", "plaats"], ["We / logeren / [in een hotel aan zee].", "plaats"], ["[In de keuken] / ruikt / het / naar pannenkoeken.", "plaats"], ["Hij / verstopte / de sleutel / [achter de bloempot].", "plaats"],
    ["De bakker / bereidt / zijn taarten / [met veel liefde].", "wijze"], ["Ze / beklom / [vliegensvlug] / de trap.", "wijze"], ["De leerkracht / legde / het / [heel duidelijk] / uit.", "wijze"], ["Hij / sloop / [stiekem] / de kamer / uit.", "wijze"], ["Ze / zong / het lied / [zonder fouten].", "wijze"],
    ["[Door de sneeuw] / was / de trein / vertraagd.", "reden"], ["Ik / spaar / [om een nieuwe fiets te kopen].", "reden"], ["[Vanwege de storm] / werd / de match / afgelast.", "reden"], ["Ze / miste / de toets / [wegens ziekte].", "reden"], ["[Dankzij jouw hulp] / is / het / gelukt.", "reden"],
  ];
  // weglaten: [zin met [zinsdeel], BWB? , zinsdeel-naam]
  const BWB_WEG = [
    ["De politie ondervroeg [gisteren] alle verdachten.", true, "BWB"], ["De politie ondervroeg gisteren [alle verdachten].", false, "LV"],
    ["[Mijn broer] speelt elke dag piano.", false, "onderwerp"], ["Mijn broer speelt [elke dag] piano.", true, "BWB"],
    ["Ze gaf [haar vriendin] een cadeau.", false, "MV"], ["Ze gaf haar vriendin [met plezier] een cadeau.", true, "BWB"],
    ["We eten [in de tuin].", true, "BWB"], ["Mijn oom is [dokter].", false, "naamwoordelijk deel"],
  ];

  // ---------- taalschat: codetalen (p.120-124) ----------
  const SYN_D2 = [
    ["miraculeus", "wonderbaarlijk"], ["tragisch", "triest"], ["catastrofaal", "rampzalig"], ["permanent", "blijvend"], ["omslachtig", "onpraktisch"], ["militair", "leger-"],
    ["efficiënt", "doeltreffend"], ["aanvankelijk", "oorspronkelijk"], ["stelselmatig", "systematisch"], ["universeel", "wereldwijd"],
    ["razen", "briesen"], ["genezen", "revalideren"], ["bewonderen", "adoreren"], ["wantrouwen", "argwanen"], ["uitschelden", "uitkafferen"], ["terugdenken", "mijmeren"], ["lachen", "gniffelen"], ["inspecteren", "monsteren"],
  ];
  const WOORDFAM_D2 = [["miraculeus", "het mirakel"], ["tragisch", "de tragedie"], ["catastrofaal", "de catastrofe"], ["permanent", "de permanentie"], ["omslachtig", "de omslachtigheid"], ["efficiënt", "de efficiëntie"], ["aanvankelijk", "de aanvang"], ["stelselmatig", "het stelsel"], ["universeel", "het universum"]];
  const GEVOEL_NAAM = { blij: "blij 😀", boos: "boos 😠", verdrietig: "verdrietig 😢", verbaasd: "verbaasd 😮", belachelijk: "belachelijk, gek 🤪", verlegen: "verlegen ☺️" };
  const GEVOEL = [["opgetogen", "blij"], ["euforisch", "blij"], ["ziedend", "boos"], ["furieus", "boos"], ["neerslachtig", "verdrietig"], ["bedroefd", "verdrietig"], ["verbijsterd", "verbaasd"], ["verbouwereerd", "verbaasd"], ["ridicuul", "belachelijk"], ["bespottelijk", "belachelijk"], ["schuchter", "verlegen"], ["timide", "verlegen"]];
  // uitdrukkingen met lichaamsdelen: [uitdrukking met ___, lichaamsdeel, betekenis]
  const LICHAAM = [
    ["iemand onder vier ___ spreken", "ogen", "met iemand alleen praten, zonder dat anderen het horen"],
    ["iets op je ___ hebben", "lever", "iets willen vertellen wat je dwarszit"],
    ["je ___ in andermans zaken steken", "neus", "je bemoeien met dingen die je niet aangaan"],
    ["het hart op de ___ hebben", "tong", "altijd zeggen wat je denkt of voelt"],
    ["op je ___ bijten", "lip", "je inhouden, iets niet zeggen of niet laten merken"],
    ["met de mond vol ___ staan", "tanden", "niet weten wat je moet zeggen"],
    ["met het verkeerde ___ uit bed stappen", "been", "slechtgehumeurd zijn"],
    ["iemand een ___ onder de riem steken", "hart", "iemand moed geven, aanmoedigen"],
    ["zich geen ___ laten aannaaien", "oor", "zich niet laten bedriegen"],
    ["iemand op de ___ tikken", "vingers", "iemand terechtwijzen"],
  ];
  // [woord, juiste verklaring, foute verklaring(en)]
  const VERKLARING = [
    ["de variant", "de vorm die afwijkt van de gewone versie", "de unieke, oorspronkelijke versie"], ["ontplooien", "ontwikkelen, opgroeien", "uitsluiten, verbannen"],
    ["etaleren", "tentoonspreiden, uitstallen", "vermijden, omzeilen"], ["oplaaien", "aanwakkeren, heviger worden", "uitdoven, rustiger worden"],
    ["inclusief", "alles en iedereen omvattend, niemand uitsluitend", "cliché, onveranderlijk"], ["innovatief", "vernieuwend, baanbrekend", "verschillend, verscheiden"],
    ["stereotiep", "cliché, onveranderlijk", "vernieuwend, baanbrekend"], ["divers", "verschillend, verscheiden", "bekend, wereldberoemd"],
    ["visueel", "met betrekking tot het zien, met de ogen", "niet lijkend op de werkelijkheid"], ["onrealistisch", "niet lijkend op de werkelijkheid", "met betrekking tot het zien"],
    ["iconisch", "bekend, wereldberoemd", "alles omvattend, niemand uitsluitend"],
  ];

  // ---------- begrippen deel 2 (flashcards) ----------
  const BEGRIPPEN_D2 = [
    { q: "Wat is een luisterstrategie?", a: "de manier waarop je luistert, afhankelijk van je doel en de communicatiesituatie", p: 77 },
    { q: "Wat zijn de onderdelen van het communicatieschema?", a: "context, zender, ontvanger, boodschap, doel en kanaal", p: 82 },
    { q: "Wanneer spreek je van falende communicatie?", a: "als de boodschap maar gedeeltelijk, niet of verkeerd aankomt (bv. door lawaai, storing, onoplettendheid)", p: 83 },
    { q: "Hoe bereid je een telefoongesprek voor?", a: "nadenken waarvoor je belt, kernwoorden noteren en bedenken hoe je opent en afsluit", p: 84 },
    { q: "Hoe start je een telefoongesprek met een onbekende?", a: "beleefd, met je volledige naam: 'Goedemorgen, met …'", p: 85 },
    { q: "Hoe toon je aan de telefoon dat je betrokken bent?", a: "met kleine woordjes en klanken zoals 'ja', 'hmm', 'inderdaad' en meteen om uitleg vragen als iets niet duidelijk is", p: 86 },
    { q: "Wat doe je als je informatie geeft maar de ander niet kunt helpen?", a: "niet rond de pot draaien: beleefd met een ik-boodschap zeggen dat je niet kunt helpen", p: 90 },
    { q: "Waarom neem je notities in kernwoorden?", a: "bij een gesproken boodschap heb je geen tijd voor volzinnen; kernwoorden vatten de boodschap samen", p: 91 },
    { q: "Wanneer gebruik je formeel taalgebruik?", a: "als je spreekt met iemand die je niet kent of iemand met een hoger aanzien", p: 95 },
    { q: "Wat is standaardtaal?", a: "de taal die als model dient voor het hele taalgebied, verstaanbaar voor iedereen en bruikbaar in alle situaties", p: 97 },
    { q: "Wat is tussentaal?", a: "taal tussen standaardtaal en dialect, bv. 'ge' in plaats van 'je', 'goe' in plaats van 'goed'", p: 98 },
    { q: "Wat is een dialect?", a: "een taalvariant die regionaal gebruikt wordt, met eigen klanken, woorden en zinsbouw", p: 98 },
    { q: "Wat zijn homoniemen?", a: "woorden die er hetzelfde uitzien en hetzelfde klinken, maar een andere betekenis hebben (bank, arm, punt)", p: 101 },
    { q: "Wat zijn homofonen?", a: "woorden die hetzelfde klinken maar anders geschreven worden (ligt/licht, zei/zij, pijl/peil)", p: 104 },
    { q: "Wat is een aanwijzend voornaamwoord?", a: "een woord dat iets of iemand aanwijst of ernaar verwijst: deze, dit, die, dat, zo'n, zulke …", p: 109 },
    { q: "Wanneer gebruik je 'deze' en 'dit'?", a: "voor iets dichtbij of voor iets wat je nog zal zeggen (deze bij de-woorden en meervouden, dit bij het-woorden)", p: 109 },
    { q: "Wanneer gebruik je 'die' en 'dat'?", a: "voor iets veraf of voor iets wat je al gezegd hebt (die bij de-woorden en meervouden, dat bij het-woorden)", p: 109 },
    { q: "Wat is een onbepaald voornaamwoord?", a: "een woord voor een persoon of zaak die niet of onvoldoende bekend is: iemand, niemand, iets, niets, men, alles …", p: 109 },
    { q: "Wat is een wederkerend voornaamwoord?", a: "een woord dat naar het onderwerp verwijst en niet te vervangen is: me, je, zich, ons", p: 110 },
    { q: "Wanneer gebruik je 'hij', 'hem' en 'zijn'?", a: "als je verwijst naar een mannelijk woord (of naar 'zijn' bij een het-woord)", p: 111 },
    { q: "Wanneer gebruik je 'hun'?", a: "voor 'aan hen'/'voor hen' (meewerkend voorwerp) of 'van hen' (bezit); in alle andere gevallen 'hen'", p: 111 },
    { q: "Wat is een bijwoordelijke bepaling (BWB)?", a: "een zinsdeel dat meer info geeft over de tijd, plaats, wijze of reden van de handeling", p: 116 },
    { q: "Welke vragen stel je om een BWB te vinden?", a: "Wanneer? (tijd) · Waar? (plaats) · Hoe? (wijze) · Waarom? (reden)", p: 116 },
    { q: "Wat gebeurt er als je een BWB weglaat?", a: "de zin blijft volledig en correct, anders dan bij het onderwerp, de persoonsvorm of meestal het lijdend en meewerkend voorwerp", p: 116 },
  ];

  Object.assign(I, { STRAT, STRAT_SIT, LUISTER_TIPS, COMM_EL, COMM, TEL_REGISTER, TEL_FASE, STELLING_D2, INLICHT, NOTITIE, REGISTER_SIT, VARIANT_ZIN, VARIANT_KENMERK, DIALECTEN,
    HOMONIEM, RAADSEL, HOMOFOON, AANW, ONBEP_LIJST, ONBEP, WEDERK, VERWIJS_D2, VNW_SOORT_NAAM, VNW_SOORT, BWB_NAAM, BWB_VRAAG, BWB, BWB_WEG,
    SYN_D2, WOORDFAM_D2, GEVOEL_NAAM, GEVOEL, LICHAAM, VERKLARING, BEGRIPPEN_D2 });
  I.titel = "Deel 1 en 2 – Een warm welkom · Aan de lijn";
  I.bron = "deel 1 (p. 23-74) en deel 2 (p. 76-128): lessen + taalschat";
})();
