// ============================================================
// INHOUD – Nederlands 5de leerjaar · thema "De kracht van de aarde" (lezen, luisteren, informatie verwerken)
// Aardbevingen, orkanen en tsunami's: begrippen, woordenlijst, inhoud van de informatieve teksten,
// leesstrategieën, samenvatten, informatie zoeken en een presentatie maken.
// Vragen en uitleg in eigen woorden. Wordt geladen na inhoud.js en vóór vak.js.
// ============================================================
(function () {
  const I = Vakken.inhoud("nederlands-5");

  // begrippen uit de teksten: [begrip, betekenis]
  const KR_BEGRIP = [
    ["de aardkorst", "de buitenste laag van de aarde (de 'schil')"],
    ["de mantel", "de laag van heet, stroperig gesteente tussen de aardkorst en de kern (het 'vruchtvlees')"],
    ["de kern", "het binnenste deel van de aarde (het 'klokhuis')"],
    ["de aardplaat", "een stuk van de aardkorst dat drijft op de mantel en kan bewegen"],
    ["de aardbevingshaard", "de plaats diep in de aardkorst waar een aardbeving begint"],
    ["het epicentrum", "de plaats aan het aardoppervlak (recht boven de haard) waar de schokken het sterkst zijn"],
    ["de naschokken", "het natrillen van de aarde na een aardbeving"],
    ["de aardschok", "een ander woord (synoniem) voor aardbeving"],
    ["de breuklijn", "de plaats waar twee aardplaten tegen of langs elkaar schuiven"],
    ["de intensiteit", "de gevolgen van een aardbeving voor mensen, gebouwen en landschap (schaal van Mercalli)"],
    ["de magnitude", "de kracht van de trillingen, gemeten met een seismograaf (schaal van Richter)"],
    ["de geoloog", "een wetenschapper die de opbouw en het ontstaan van de aardkorst bestudeert"],
    ["de seismoloog", "een wetenschapper die aardbevingen bestudeert"],
    ["de seismograaf", "een toestel dat de trillingen in de aardkorst meet"],
    ["de slenk", "een breuk in de aardkorst (zoals bij Roermond)"],
    ["het rampenpakket", "een pakket met EHBO-kistje, voedsel, water, radio en zaklamp om te overleven na een ramp"],
    ["de meteoroloog", "een wetenschapper die het weer bestudeert en voorspelt"],
    ["het orkaanseizoen", "de warme maanden van het jaar, wanneer orkanen het vaakst voorkomen"],
  ];
  // woordenlijst achteraan het werkboek: [woord, betekenis]
  const KR_WOORDEN = [
    ["bestand zijn tegen", "ergens tegen kunnen, opgewassen zijn tegen"],
    ["buitengewoon", "uitzonderlijk, boven het gewone"],
    ["de dekking", "bescherming"],
    ["te kampen hebben met iets", "last hebben van iets"],
    ["maximaal", "hoogstens"],
    ["ontketenen", "iets veroorzaken, iets laten beginnen"],
    ["op til zijn", "op komst zijn"],
    ["rampzalig", "ellendig, catastrofaal"],
    ["de schokgolf", "een golfbeweging door een plotse verandering van druk"],
    ["de uitslag", "het resultaat"],
    ["de weersatelliet", "een onbemand ruimtetuig rond de aarde dat gegevens over het weer verzamelt"],
    ["wereldwijd", "over de hele wereld"],
    ["woeden", "wild tekeergaan, fel en hevig aan de gang zijn"],
    ["de wrijving", "weerstand als twee dingen langs en tegen elkaar bewegen"],
  ];
  // inhoudsvragen: [tekst, vraag, juist, fout…]
  const KR_VRAGEN = [
    ["aardbevingen", "Waarmee wordt de opbouw van de aarde vergeleken?", "met een appel (schil, vruchtvlees, klokhuis)", "met een ui (allemaal laagjes)", "met een ei (schaal, wit, dooier)", "met een sinaasappel (schil en partjes)"],
    ["aardbevingen", "Waarom lijkt de aarde wel een puzzel?", "omdat de aardkorst in stukken (aardplaten) gebroken is", "omdat er zoveel landen op liggen", "omdat de aarde vierkant is", "omdat niemand weet hoe ze eruitziet"],
    ["aardbevingen", "Hoe ontstaat een aardbeving?", "aardplaten duwen en schuren tegen elkaar en verschuiven plots met een schok", "door zware stormen boven zee", "doordat de maan aan de aarde trekt", "door te veel regen in de bodem"],
    ["aardbevingen", "Waar zijn de schokken van een aardbeving het sterkst?", "in het epicentrum, recht boven de aardbevingshaard", "zo ver mogelijk van de haard", "altijd in de hoofdstad van een land", "diep in de kern van de aarde"],
    ["aardbevingen", "Hoe lang duren de meeste aardbevingen?", "minder dan een minuut", "een paar uur", "een hele dag", "een week"],
    ["aardbevingen", "Waar is de kans op aardbevingen het grootst?", "dicht bij de randen van aardplaten", "midden op een aardplaat", "in vlakke landen zoals België", "aan de Noordpool"],
    ["aardbevingen", "Waarom zijn er in Griekenland, Italië en Turkije vaak aardbevingen?", "de Afrikaanse plaat duikt er onder de Euraziatische plaat: veel wrijving", "omdat het er zo warm is", "omdat er veel vulkanen in zee liggen", "omdat die landen op de Pacifische plaat liggen"],
    ["aardbevingen", "Waarom is San Francisco een gevaarlijke plek?", "de stad ligt op de San Andreasbreuk tussen twee aardplaten", "er waaien vaak orkanen", "de stad ligt onder de zeespiegel", "er zijn veel vulkanen in de stad"],
    ["aardbevingen", "Waarom hebben België en Nederland bijna geen aardbevingen?", "ze liggen midden op de Euraziatische plaat", "ze liggen aan zee", "er wonen te veel mensen", "het is er te koud"],
    ["aardbevingen", "Wat geeft de schaal van Mercalli weer?", "de gevolgen van een aardbeving (de intensiteit), in twaalf delen", "de kracht van de trillingen gemeten met een toestel", "de windsnelheid van een storm", "de hoogte van een golf"],
    ["aardbevingen", "Waarop is de schaal van Richter gebaseerd?", "op metingen met een seismograaf (de magnitude)", "op verslagen van ooggetuigen", "op het aantal slachtoffers", "op de temperatuur van de aarde"],
    ["aardbevingen", "Een aardbeving met kracht 5 op de schaal van Richter is … dan een met kracht 4.", "tien keer sterker", "een beetje sterker", "twee keer sterker", "even sterk"],
    ["aardbevingen", "Hoe ver op voorhand kunnen wetenschappers een aardbeving zien aankomen?", "maximaal één uur", "één week", "één jaar", "helemaal niet: nooit"],
    ["aardbevingen", "Wat moet je doen als je 's nachts wakker wordt van een aardbeving?", "onder een stevige tafel of bureau kruipen", "zo snel mogelijk naar buiten rennen en hulp zoeken", "in bed blijven liggen en je armen boven je hoofd kruisen", "bij het raam gaan staan"],
    ["aardbevingen", "Je bent op straat tijdens een aardbeving. Wat doe je?", "wegblijven van gebouwen en bomen", "snel een gebouw binnengaan", "onder een boom gaan schuilen", "tegen een muur gaan staan"],
    ["aardbevingen", "Wat voor tekst is 'Waarom de aarde soms hevig beeft'?", "een informatieve tekst", "een verhaal", "een gedicht", "een reclametekst"],
    ["aardbevingen", "Waardoor vallen de meeste slachtoffers bij een aardbeving?", "door instortende gebouwen, branden, overstromingen of tsunami's", "door de trillingen zelf", "door de kou", "door de schokgolf in de lucht"],
    ["aardbevingen", "Welke maatregel beperkt de gevolgen van een aardbeving NIET?", "een aardbeving tegenhouden met een muur", "sterke gebouwen bouwen", "voorlichting op school", "een rampenpakket klaarzetten"],
    ["aardbevingen", "Waar en wanneer was de zwaarste aardbeving ooit in onze streken?", "in Verviers (provincie Luik) in 1692", "in Luik in 1983", "in Antwerpen in 1906", "in Roermond in 1995"],
    ["aardbevingen", "Waarom weten we niet precies hoe zwaar de aardbeving van 1692 was?", "er bestond toen nog geen meetapparatuur", "niemand heeft ze gevoeld", "alle boeken zijn verbrand", "ze was in het buitenland"],
    ["aardbevingen", "Om de hoeveel jaar zou er in onze streken een zware aardbeving plaatsvinden?", "om de 240 tot 260 jaar", "elk jaar", "om de 10 jaar", "om de 1000 jaar"],
    ["orkanen", "Wat is het verschil tussen een orkaan en een tyfoon?", "de plaats waar ze voorkomen (tyfoons in het oosten, bij China en Japan)", "een tyfoon is veel zwakker", "een orkaan komt alleen in de winter", "er is geen enkel verschil in naam"],
    ["orkanen", "Wanneer ontstaat er gemakkelijk een orkaan?", "als het zeewater 26,5 °C of warmer wordt", "als het zeewater bevriest", "als er een aardbeving is", "als het heel lang droog is"],
    ["orkanen", "Vanaf welke windsnelheid spreken we van een orkaan?", "117 kilometer per uur (windkracht 12)", "50 kilometer per uur", "10 kilometer per uur", "500 kilometer per uur"],
    ["orkanen", "Hoe krijgen orkanen een naam?", "volgens het alfabet, om beurten een jongens- en een meisjesnaam", "naar de stad die ze het eerst raken", "naar de wetenschapper die ze ontdekt", "ze krijgen alleen een nummer"],
    ["orkanen", "Waarvan komt het woord 'hurricane' (orkaan)?", "van Hurakan, een god van de Maya's", "van een Engelse koning", "van een Japans woord voor golf", "van het Latijnse woord voor wind"],
    ["orkanen", "Waarvan komt het woord 'tyfoon'?", "van Typhon, een gevaarlijk monster uit de Griekse verhalen", "van een Chinese stad", "van een Maya-god", "van het Engelse woord 'type'"],
    ["orkanen", "Wie verzamelen gegevens van weersatellieten om orkanen te volgen?", "meteorologen", "seismologen", "geologen", "piloten van passagiersvliegtuigen"],
    ["tsunami's", "Wat betekent het Japanse woord 'tsunami'?", "havengolf", "grote storm", "vuurberg", "zeebeving"],
    ["tsunami's", "Wat is meestal de oorzaak van een tsunami?", "een aardbeving onder de zeebodem", "een orkaan", "eb en vloed", "een hittegolf"],
    ["tsunami's", "Welke andere oorzaken van een tsunami zijn er nog?", "vulkaanuitbarstingen en aardverschuivingen", "regen en sneeuw", "volle maan", "harde wind op het strand"],
    ["tsunami's", "Is een tsunami hetzelfde als een vloedgolf?", "nee: een vloedgolf ontstaat door eb en vloed, een tsunami door bv. een aardbeving", "ja, het zijn twee woorden voor hetzelfde", "nee: een vloedgolf is altijd hoger", "nee: een tsunami komt alleen in Japan voor"],
    ["tsunami's", "Waar was de hoogste tsunami ooit (1958)?", "in Lituya Bay: de golven waren 520 meter hoog", "in Antwerpen: 123 meter hoog", "in Japan: 10 meter hoog", "in Sumatra: 1000 meter hoog"],
    ["tsunami's", "Kun je een tsunami voorspellen?", "zo goed als niet, want aardbevingen en vulkaanuitbarstingen zijn moeilijk te voorspellen", "ja, altijd een week op voorhand", "ja, aan de kleur van de zee", "ja, door naar de maan te kijken"],
  ];
  // tijdlijn
  const KR_TIJDLIJN = [["1692", "Verviers (provincie Luik): de zwaarste aardbeving ooit in onze streken"], ["1906", "San Francisco wordt bijna volledig verwoest"], ["1983", "aardbeving in Luik: de meeste schade in België"], ["1995", "vernietigende aardbeving in Kobe (Japan)"]];
  // lezen, samenvatten, informatie zoeken, presenteren: [stelling, juist?, uitleg]
  const KR_LEZEN = [
    ["Een informatieve tekst wil je iets bijleren of informeren.", true, "Het doel van de schrijver is informeren."],
    ["Voor je een tekst leest, kun je met de titel en de tussentitels voorspellen waarover hij gaat.", true, "Dat is de leesstrategie 'voorspellen'."],
    ["Voorkennis oproepen betekent: nadenken over wat je al weet over het onderwerp.", true, "Bv. met een woordenweb 'Wat weet ik al?'."],
    ["Als je een moeilijk woord tegenkomt, stop je meteen met lezen.", false, "Lees een stukje verder (soms staat de uitleg erbij) of zoek de betekenis op."],
    ["Sleutelwoorden zijn de belangrijkste woorden van een tekst.", true, "Met sleutelwoorden kun je de tekst samenvatten."],
    ["Bij sleutelwoorden duid je bijna elk woord van de tekst aan.", false, "Duid alleen de belangrijkste woorden aan (bv. vijf tot tien per stukje)."],
    ["In een samenvatting schrijf je alle details van de tekst over.", false, "Een samenvatting bevat alleen de belangrijkste informatie."],
    ["Met een schema of een woordenweb kun je informatie overzichtelijk samenvatten.", true, "Bv. oorzaak – gevolg of een woordenweb rond een onderwerp."],
    ["De hoofdgedachte vat de hele tekst samen in één zin.", true, "Bv. 'Een orkaan en een tyfoon verschillen door de plaats waar ze voorkomen.'"],
    ["Bij een informatief videofragment is de zender de spreker en de ontvanger de luisteraar of kijker.", true, "Zender → boodschap → ontvanger."],
    ["Om informatie te zoeken op het internet, gebruik je best goede zoektermen (sleutelwoorden).", true, "Bv. 'tsunami oorzaak' in plaats van een hele zin."],
    ["Op een dia van een presentatie zet je lange volzinnen.", false, "Gebruik sleutelwoorden, geen volzinnen."],
    ["De 1-6-6-regel: 1 idee per dia, maximaal 6 woorden per regel en maximaal 6 regels per dia.", true, "Zo blijft je dia overzichtelijk."],
    ["Bovenaan een dia zet je een titel of hoofdgedachte.", true, "Zo weet iedereen meteen waarover de dia gaat."],
    ["Beelden, tabellen of grafieken mag je niet gebruiken in een presentatie.", false, "Die mag je gebruiken: ze maken je uitleg duidelijker."],
    ["Bij een spreekopdracht spreek je duidelijk hoorbaar en in een goed tempo.", true, "Zo kan iedereen je volgen."],
  ];
  // twee delen van een zin (les 8): [onderwerp, wat erover gezegd wordt (met de persoonsvorm)]
  const KR_ZINNEN = [
    ["Een orkaan", "is een heel zware storm"], ["De wind", "blaast hard tussen de bomen"], ["Palmbomen", "groeien in tropische landen"], ["Strooiwagens", "strooien zout in de straten"],
    ["Een iglo", "biedt goede bescherming tegen sneeuwstormen"], ["De lava", "stroomt snel naar buiten"], ["Wetenschappers", "bestuderen de natuur en het weer"], ["De vulkaan", "spuwt as en stenen"],
    ["Mijn zus", "heeft een spreekbeurt over tsunami's"], ["De reddingshelikopter", "tolt door de lucht"],
  ];

  Object.assign(I, { KR_BEGRIP, KR_WOORDEN, KR_VRAGEN, KR_TIJDLIJN, KR_LEZEN, KR_ZINNEN });
  I.GROUPS.push({ id: "L", titel: "Thema 'De kracht van de aarde': lezen en informatie verwerken", short: "thema lezen", p: "2-31" });
  Object.assign(I.UNITS, {
    gezegde: { group: "P", label: "De twee delen van een zin: onderwerp en wat erover gezegd wordt",
      rule: "Elke zin heeft twee delen: het onderwerp (over wie of wat gaat het? – groen) en de rest van de zin: wat er over het onderwerp gezegd wordt (blauw). De persoonsvorm hoort bij dat tweede deel." },
    kr_begrip: { group: "L", label: "Begrippen uit de teksten (aardkorst, epicentrum, seismograaf …)",
      rule: "aardkorst – mantel – kern · aardplaat · aardbevingshaard (diep) · epicentrum (aan het oppervlak, het sterkst) · naschokken · intensiteit (gevolgen, Mercalli) · magnitude (kracht, Richter, seismograaf) · geoloog · seismoloog." },
    kr_woord: { group: "L", label: "Woordenlijst van het thema (op til zijn, woeden, rampzalig …)",
      rule: "Leer de woordenlijst van het thema: bestand zijn tegen, buitengewoon, dekking, te kampen hebben met, maximaal, ontketenen, op til zijn, rampzalig, schokgolf, uitslag, weersatelliet, wereldwijd, woeden, wrijving." },
    kr_inhoud: { group: "L", label: "Inhoud van de teksten: aardbevingen, orkanen en tsunami's",
      rule: "Lees de informatieve teksten opnieuw en let op: hoe ontstaat het, waar komt het voor, hoe meet of voorspel je het en hoe bescherm je je ertegen?" },
    kr_tijdlijn: { group: "L", label: "Tijdlijn: bekende aardbevingen (1692, 1906, 1983, 1995)",
      rule: "1692 Verviers (zwaarste in onze streken) · 1906 San Francisco bijna volledig verwoest · 1983 Luik (meeste schade in België) · 1995 Kobe (Japan)." },
    kr_lezen: { group: "L", label: "Lezen, samenvatten, informatie zoeken en presenteren (juist of fout?)",
      rule: "Voorspellen met titel en tussentitels · voorkennis oproepen · moeilijke woorden opzoeken · sleutelwoorden aanduiden · samenvatten in een schema of hoofdgedachte · zoektermen · dia's: titel, sleutelwoorden, 1-6-6-regel." },
  });
})();
