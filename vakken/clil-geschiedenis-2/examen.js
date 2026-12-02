// ============================================================
// EXAMEN – CLIL geschiedenis 2A, eerste trimester: alle kleine toetsen (KT's), kahoots en taken
// zoals in het bundeltje met correctiesleutel van de leerkracht (vragen en verbetersleutel).
// Vorm van de items:
//   qa:    { q, a (getoond antwoord), acc: [[alternatieven] …] (elk groepje moet in het antwoord staan), f: [afleiders] }
//   multi: { q, opts: [...], good: [...] }   (alles aanduiden wat juist is)
//   trous: zin met {antwoord|alternatief} = open plaats
//   kahoot: { q, o: [4 opties], a: index van het juiste antwoord }
// Kahootvragen met een foto (zonder aangeduid antwoord) zijn weggelaten: die leerstof zit in de kaartoefeningen.
// ============================================================
(function () {
  const L13 = [
    { q: "Comment s'appelle la période avant 3000 av. J.-C. ?", a: "C'est la Préhistoire.", acc: [["prehistoire"]], f: ["C'est l'Antiquité.", "C'est le Moyen Âge.", "C'est l'époque contemporaine."] },
    { q: "Comment s'appelle la période entre 476 et 1492 ?", a: "C'est le Moyen Âge.", acc: [["moyen age", "moyen-age", "moyenage"]], f: ["C'est l'Antiquité.", "Ce sont les Temps modernes.", "C'est la Préhistoire."] },
    { q: "À quelle date commence l'époque contemporaine ?", a: "Ça commence en 1789.", acc: [["1789"]], f: ["Ça commence en 1492.", "Ça commence en 476.", "Ça commence en 1914."] },
    { q: "Pourquoi est-ce que notre calendrier s'appelle un calendrier chrétien ?", a: "Parce qu'il se base sur la naissance de Jésus-Christ.", acc: [["naissance", "est ne"], ["jesus", "christ"]], f: ["Parce qu'il commence avec la fondation de Rome.", "Parce qu'il se base sur la mort de Mahomet.", "Parce qu'il commence en 622."] },
    { q: "Une question historique: « POURQUOI ? » = …", a: "WAAROM ?", acc: [["waarom"]], f: ["HOE ?", "WANNEER ?", "WAAR ?"] },
    { q: "Une question historique: « COMMENT ? » = …", a: "HOE ?", acc: [["hoe"]], f: ["WAAROM ?", "WIE ?", "WAT ?"] },
    { q: "Une question historique: « QUAND ? » = …", a: "WANNEER ?", acc: [["wanneer"]], f: ["WAAR ?", "HOE ?", "WIE ?"] },
    { q: "Une question historique: « OÙ ? » = …", a: "WAAR ?", acc: [["waar"]], f: ["WANNEER ?", "WAT ?", "WAAROM ?"] },
    { q: "Une question historique: « QUI ? » = …", a: "WIE ?", acc: [["wie"]], f: ["WAT ?", "WAAR ?", "HOE ?"] },
    { q: "Qu'est-ce que c'est ? Une période de 10 ans.", a: "une décennie", acc: [["decennie"]], f: ["un siècle", "un millénaire", "une année"] },
    { q: "Qu'est-ce que c'est ? Une période de 100 ans.", a: "un siècle", acc: [["siecle"]], f: ["une décennie", "un millénaire", "un an"] },
    { q: "Qu'est-ce que c'est ? Une période de 1000 ans.", a: "un millénaire", acc: [["millenaire"]], f: ["un siècle", "une décennie", "une ère"] },
    { q: "Le domaine qui concerne l'argent, les professions …", a: "le domaine économique (et social)", acc: [["economique", "social"]], f: ["le domaine culturel", "le domaine politique", "le domaine religieux"] },
    { q: "Le domaine qui concerne l'art, la religion, la mode …", a: "le domaine culturel", acc: [["culturel"]], f: ["le domaine économique", "le domaine politique", "le domaine social"] },
    { q: "Le domaine qui concerne le parlement, les rois, les pays …", a: "le domaine politique", acc: [["politique"]], f: ["le domaine culturel", "le domaine économique", "le domaine social"] },
  ];
  const L4 = [
    { q: "Le Pô, c'est …", a: "une rivière (le grand fleuve du nord de l'Italie)", acc: [["riviere", "fleuve"]], f: ["une montagne en Grèce", "une ville en Italie", "une mer entre la Grèce et la Turquie"] },
    { q: "Les Apennins, c'est …", a: "des montagnes (la chaîne qui traverse l'Italie)", acc: [["montagne"]], f: ["une rivière à Rome", "une île grecque", "une région en Asie Mineure"] },
    { q: "Rome, c'est …", a: "une ville (au bord du Tibre, en Italie)", acc: [["ville"]], f: ["une rivière en Italie", "une péninsule grecque", "une montagne en Grèce"] },
    { q: "Le Tibre, c'est …", a: "une rivière (qui traverse Rome)", acc: [["riviere", "fleuve"]], f: ["une ville en Italie", "des montagnes en Italie", "une mer"] },
    { q: "Le Péloponnèse, c'est …", a: "une péninsule (une presqu'île) au sud de la Grèce", acc: [["peninsule", "presqu'ile", "presquile"]], f: ["une rivière en Italie", "une ville en Asie Mineure", "une mer"] },
    { q: "L'Asie Mineure, c'est …", a: "une région (l'actuelle Turquie), à l'est de la mer Égée", acc: [["region", "turquie"]], f: ["une île grecque", "une ville en Italie", "une rivière en Grèce"] },
    { q: "La mer Égée, c'est …", a: "une mer (entre la Grèce et l'Asie Mineure)", acc: [["mer"]], f: ["une rivière à Rome", "une montagne en Grèce", "une ville dans le Péloponnèse"] },
    { q: "Sparte, c'est …", a: "une ville (une polis dans le Péloponnèse)", acc: [["ville", "polis", "cite"]], f: ["une montagne en Italie", "une mer", "une rivière en Grèce"] },
    { q: "Donne un synonyme pour le mot « péninsule ».", a: "une presqu'île", acc: [["presqu'ile", "presquile", "presqu ile"]], f: ["une île", "une colline", "une falaise"] },
    { q: "Donne un exemple d'une péninsule.", a: "l'Italie (ou la Grèce, le Péloponnèse)", acc: [["italie", "grece", "peloponnese"]], f: ["la Crète", "la Sicile", "l'Égypte"] },
  ];
  const L4_MULTI = [
    { q: "Quels produits sont typiques pour la Grèce ? (duid alles aan)", opts: ["l'huile d'olive", "le tzatziki", "la feta", "le tarama", "le yaourt grec", "un bifteck", "les frites", "le sirop de Liège"], good: ["l'huile d'olive", "le tzatziki", "la feta", "le tarama", "le yaourt grec"] },
  ];
  // grille bassin occidental / oriental
  const GRILLE = [
    { q: "Le bassin occidental – nombre d'îles", a: "peu", o: ["peu", "beaucoup", "égal"] },
    { q: "Le bassin oriental – nombre d'îles", a: "beaucoup", o: ["peu", "beaucoup", "égal"] },
    { q: "Le bassin occidental – relief", a: "plat", o: ["plat", "montagneux"] },
    { q: "Le bassin oriental – relief", a: "montagneux", o: ["plat", "montagneux"] },
    { q: "Le bassin occidental – plaines fertiles", a: "beaucoup", o: ["peu", "beaucoup", "égal"] },
    { q: "Le bassin oriental – plaines fertiles", a: "peu", o: ["peu", "beaucoup", "égal"] },
    { q: "Le bassin occidental – production agricole", a: "plus de", o: ["plus de", "moins de", "égal"] },
    { q: "Le bassin oriental – production agricole", a: "moins de", o: ["plus de", "moins de", "égal"] },
  ];
  // textes à trous (leçon 5 en 6)
  const L5 = [
    "Pendant les siècles sombres, il y avait déjà une civilisation {minoenne}, ou crétoise, dont le point culminant s'est déroulé entre {-2000} et {-1400}.",
    "Le bâtiment le plus important, c'était le {palais} de {Knossos|Cnossos}.",
    "Ce palais avait deux caractéristiques: c'était un bâtiment {ouvert} et c'était fait de petits {magasins} autour d'une {cour} intérieure.",
    "Les peintures qu'on a trouvées sur les murs, ce sont des {fresques}. Parfois elles représentent des dauphins ou bien des taureaux.",
    "Sous le palais, on a retrouvé un {labyrinthe} où le {Minotaure} aurait été tué par Thésée. Mais ceci est une légende, bien sûr !",
    "La civilisation crétoise a été terminée par une {éruption} volcanique et par l'invasion des {Mycéniens}.",
    "Ensuite, on a eu la civilisation {mycénienne}: cette culture se déroulait à partir de {-1400} jusque {-1200}.",
    "Le bâtiment le plus important, c'était la {forteresse} de {Mycènes}.",
    "C'est une construction {fermée} avec des murs très lourds qui seraient construits par des {cyclopes} et qui se trouve sur une {colline}.",
  ];
  const L6 = [
    "Entre -2000 et -1200, les Grecs se sont installés dans le bassin {oriental} de la Méditerranée.",
    "Les Grecs appellent leur pays {Hellas}. Mais chez nous, on parle de la {Grèce}: ce nom dérive du latin « Magna Graecia ».",
    "Le pays était divisé en plusieurs {régions} et chaque région a plusieurs {villes-états|villes états|cités-états|polis}.",
    "Ces villes-états ont des problèmes de rester en contact, parce qu'il y a beaucoup de {montagnes} entre eux.",
    "D'abord, en Grèce, il n'y avait pas de grandes villes, mais de petits {villages} {agricoles}.",
    "Là-bas, on construit souvent une forteresse ou une {acropole} sur une {falaise} ou sur une {pente} raide.",
  ];
  const L7 = [
    { q: "En quelle année est-ce que les premiers jeux Olympiques sont organisés ?", a: "Ils sont organisés en 776 av. J.-C.", acc: [["776"]], f: ["Ils sont organisés en 394.", "Ils sont organisés en 1896.", "Ils sont organisés en 753 av. J.-C."] },
    { q: "Qui a fini les Jeux Olympiques antiques et en quelle année ?", a: "L'empereur chrétien Théodose, en 394.", acc: [["theodose"], ["394"]], f: ["Le baron de Coubertin, en 1896.", "Le roi Iphitos, en 776 av. J.-C.", "L'empereur Néron, en 67."] },
    { q: "Qui a relancé les Jeux Olympiques et en quelle année ?", a: "Le baron Pierre de Coubertin, en 1896.", acc: [["coubertin"], ["1896"]], f: ["L'empereur Théodose, en 394.", "Le baron de Coubertin, en 1869.", "Le roi Iphitos, en 776 av. J.-C."] },
    { q: "Donne un exemple des « 12 travaux d'Héraclès ».", a: "tuer un lion monstrueux (le lion de Némée)", acc: [["lion", "hydre", "sanglier", "biche", "oiseaux", "ecuries", "taureau", "juments", "ceinture", "boeufs", "bœufs", "pommes", "cerbere"]], f: ["gagner le pentathlon", "construire le labyrinthe", "tuer le Minotaure"] },
    { q: "Qu'est-ce qu'on donnait aux vainqueurs ? (2 choses)", a: "une couronne d'oliviers, et leurs noms étaient inscrits dans la pierre", acc: [["couronne"], ["pierre", "nom"]], f: ["une médaille d'or et beaucoup d'argent", "une couronne de laurier et une statue en or", "rien du tout"] },
    { q: "Comment est-ce qu'on finissait les jeux classiques ?", a: "avec des banquets, avec des processions et avec des hymnes chantés par les poètes", acc: [["banquet"], ["procession"], ["hymne"]], f: ["avec une course de chars et un feu d'artifice", "avec une cérémonie au stade et des médailles", "avec un sacrifice de cent taureaux"] },
  ];
  const L7_MULTI = [
    { q: "Quels sports est-ce qu'il y a dans le pentathlon ? (5)", opts: ["le lancer de disque", "le lancer de javelot", "la course à pied", "le saut en longueur", "la lutte", "la course de chars", "le pugilat", "le pancrace", "la natation"], good: ["le lancer de disque", "le lancer de javelot", "la course à pied", "le saut en longueur", "la lutte"] },
    { q: "Quels sont les 4 bâtiments les plus importants dans l'enceinte sacrée d'Olympie ?", opts: ["l'hippodrome", "le stade", "la palestre", "le gymnase", "le théâtre", "l'agora", "le palais royal", "la forteresse"], good: ["l'hippodrome", "le stade", "la palestre", "le gymnase"] },
  ];
  const COMBI = [
    ["Kallipateira", "la seule femme qui était tolérée à Olympie"],
    ["Hérodote", "le premier homme qui a écrit les histoires qu'on lui racontait en voyage"],
    ["Théodose", "un empereur chrétien romain"],
    ["Zeus", "selon la légende, il a créé les JO"],
    ["Héraclès", "le fils de Zeus, qui protège les athlètes"],
    ["Iphitos", "un roi du Péloponnèse"],
    ["Pythie", "la grande prêtresse à Delphes"],
    ["pugilat", "ancêtre de la boxe"],
    ["Homère", "un écrivain aveugle qui a écrit l'Iliade"],
    ["pancrace", "sport des anciens JO très dangereux"],
  ];
  const KAHOOT = [
    // le bassin méditerranéen et l'arrivée des Grecs
    { k: 1, q: "Comment s'appelle la mer qui se trouve au milieu du bassin méditerranéen ?", o: ["la Mère Méditerannée", "la Mer Méditerrannéen", "la Mer Mediterrannée", "la Mer Méditerranée"], a: 3 },
    { k: 1, q: "Donne un synonyme pour une péninsule ?", o: ["une île de près", "une île-au-pays", "une presqu'île", "une pré-île"], a: 2 },
    { k: 1, q: "Dans quelle époque et dans quelle région peut-on situer les Grecs et les Romains ?", o: ["dans l'Antiquité, dans le bassin méditerrannéen", "dans la Préhistoire, dans le bassin méditerranéen", "dans l'Antiquité, dans le bassin méditerranéen", "dans la Préhistoire, dans le bassin méditerannéen"], a: 2 },
    { k: 1, q: "Quel type de climat domine en Italie et en Grèce ?", o: ["un climat méditerranéen", "un climat continental", "un climat de montagne", "un climat océanique"], a: 0 },
    { k: 1, q: "Quel produit n'est PAS typique pour le bassin méditerranéen ?", o: ["de l'huile d'olive", "du tzatziki", "du jus d'orange", "un bifteck"], a: 3 },
    { k: 1, q: "Donne un synonyme pour la partie OUEST du bassin méditerranéen.", o: ["la partie orientale", "la partie occidentale", "la partie oriantal", "la partie oxidentale"], a: 1 },
    { k: 1, q: "Dans le bassin oriental, il y a …", o: ["beaucoup d'îles, peu de plaines fertiles et de montagnes", "beaucoup d'îles et de montagnes et peu de terres fertiles", "peu d'îles, beaucoup de plaines fertiles et peu de montagnes", "peu d'îles, peu de terres fertiles et beaucoup de montagnes"], a: 1 },
    { k: 1, q: "Comment s'appelle la civilisation de Crète ?", o: ["la civilisation minoenne", "la civilisation Crétense", "la civilisation mycénienne", "la civilisation de l'Antiquité"], a: 0 },
    { k: 1, q: "La civilisation minoenne a duré de …", o: ["de -2000 à -1200", "de -1400 à -1200", "de -2000 à -1400", "de -1400 à -753"], a: 2 },
    { k: 1, q: "Knossos est …", o: ["une forteresse", "une église", "un château", "un palais"], a: 3 },
    { k: 1, q: "Knossos: donne deux caractéristiques.", o: ["ouvert et des magasins autour d'une cour", "ouvert et sur une colline", "fermé et des magasins autour d'une cour", "fermé et sur une colline"], a: 0 },
    { k: 1, q: "Comment est-ce qu'on appelle les peintures sur les murs ?", o: ["des frigos", "des frescos", "des friscos", "des fresques"], a: 3 },
    { k: 1, q: "La civilisation minoenne est terminée par …", o: ["l'invasion des Doriens", "l'invasion des Mycéniens", "l'invasion des Doriens et une éruption volcanique", "l'invasion des Mycéniens et une éruption volcanique"], a: 3 },
    { k: 1, q: "Quel mot ne correspond PAS avec la forteresse de Mycènes ?", o: ["des cyclopes", "des murs d'enceinte", "de -1400 à -1200", "un labyrinthe"], a: 3 },
    // l'épanouissement du monde grec
    { k: 2, q: "La ville de Rome a été fondée en …", o: ["-864", "-642", "-753", "-531"], a: 2 },
    { k: 2, q: "La société grecque était unie en …", o: ["politique", "politique et en culture", "culture", "rien du tout"], a: 2 },
    { k: 2, q: "Qui était le premier: la Grèce ou Rome ?", o: ["la Grèce", "Ils sont formés en même temps", "Rome", "on ne sait pas exactement"], a: 1 },
    { k: 2, q: "La période AVANT l'Antiquité se compose de deux cultures: lesquelles ?", o: ["d'abord la Crète, ensuite Cnossos", "d'abord Mycènes, ensuite Cnossos", "d'abord Mycènes, ensuite la Crète", "d'abord la Crète, ensuite Mycènes"], a: 3 },
    { k: 2, q: "L'Antiquité a commencé pour de bon en …", o: ["-800", "-1600", "-1200", "-1800"], a: 0 },
    // les jeux Olympiques
    { k: 3, q: "Les premiers jeux Olympiques sont organisés en …", o: ["677 av. J.-C.", "766 av. J.-C.", "776 av. J.-C.", "667 av. J.-C."], a: 2 },
    { k: 3, q: "Qu'est-ce que les Diables Rouges font avant chaque match ?", o: ["Ils dansent le sirtaki.", "Ils chantent l'hymne national.", "Ils regardent la télé.", "Ils chantent « Aux Champs-Élysées »."], a: 1 },
    { k: 3, q: "Qui a fini les Jeux Olympiques et en quelle année ?", o: ["l'empereur chrétien Théodose en 394", "l'empereur français Napoléon Bonaparte en 1802", "le pharaon égyptien Toutânkhamon en 834 av. J.-C.", "le roi belge Philippe en 2013"], a: 0 },
    { k: 3, q: "Il y a combien de siècles entre les jeux Olympiques classiques et les nouveaux ?", o: ["210 siècles", "120 siècles", "15 siècles", "2 siècles"], a: 2 },
    { k: 3, q: "Qu'est-ce qu'on donnait aux vainqueurs ?", o: ["une BD d'Astérix et Obélix", "une couronne d'oliviers", "rien", "beaucoup d'argent et une médaille"], a: 1 },
    { k: 3, q: "En quelle année est-ce qu'on a relancé les Jeux Olympiques ?", o: ["en 1789", "en 1896", "en 1869", "en 1915"], a: 1 },
    { k: 3, q: "Qui a relancé les Jeux Olympiques en 1896 ?", o: ["Pierre de Coubertin", "Pierre de Cabernet", "Pierre de Cuberdon", "l'empereur chrétien Théodose"], a: 0 },
    { k: 3, q: "Quel dieu est-ce qu'on honore à Olympie ?", o: ["Apollon", "Athéna", "Poséidon", "Zeus"], a: 3 },
    { k: 3, q: "Le pugilat: qu'est-ce que c'est ?", o: ["l'ancêtre de la boxe", "le lancer de javelot", "une course de chars", "le saut en longueur"], a: 0 },
    // leçons 1 à 7: le premier trimestre
    { k: 4, q: "Quelle est la période juste après la Préhistoire ?", o: ["le Moyen Âge", "l'Antiquité", "les Temps modernes", "l'époque contemporaine"], a: 1 },
    { k: 4, q: "En quelle année se termine l'Antiquité ?", o: ["en -3000", "en 1492", "en 476", "en 1789"], a: 2 },
    { k: 4, q: "Une période de 100 ans, c'est …", o: ["un an", "un siècle", "un millénaire", "une décennie"], a: 1 },
    { k: 4, q: "Le calendrier islamique commence en l'an …", o: ["622", "666", "662", "226"], a: 0 },
    { k: 4, q: "Qui était Hérodote ?", o: ["un historien et géographe de l'Antiquité", "un consul", "un empereur romain", "un pharaon en Égypte"], a: 0 },
    { k: 4, q: "Donne un synonyme pour une presqu'île.", o: ["une péninsula", "une péninsule", "une pénéciline", "une pénule"], a: 1 },
    { k: 4, q: "Le bassin méditerranéen de l'Est s'appelle aussi …", o: ["le bassin oriental", "le bassin oriontal", "le bassin occidental", "le bassin accidental"], a: 0 },
    { k: 4, q: "Qui est Thésée ?", o: ["l'architecte qui a construit le labyrinthe", "le roi de Crète", "le roi de la Grèce", "le fils d'Égée"], a: 3 },
    { k: 4, q: "Le roi Minos envoie Dédale dans le labyrinthe: pourquoi ?", o: ["parce qu'il a trahi (verraden) Minos", "parce que Dédale n'a pas bien construit le labyrinthe", "parce qu'il veut le donner au Minotaure", "parce qu'il veut tuer Dédale avec un couteau"], a: 0 },
    { k: 4, q: "La culture minoenne s'est déroulée …", o: ["à Mycènes", "à Troie", "en Crète", "en Sicile"], a: 2 },
    { k: 4, q: "À Mycènes, on peut toujours visiter les restes …", o: ["de l'acropole", "de la forteresse", "de l'agora", "du palais"], a: 1 },
    { k: 4, q: "Un plateau rocheux au milieu d'une polis, avec une fonction religieuse ou politique, c'est …", o: ["une acropole", "une ville-état", "une polis", "un village agricole"], a: 0 },
    { k: 4, q: "Toutes les polis grecques ont la même direction politique.", o: ["VRAI", "VRAI pour toutes les polis sauf Athènes", "FAUX", "VRAI pour toutes les polis sauf Sparte"], a: 2 },
    { k: 4, q: "En quelle année est-ce qu'on a organisé pour la première fois les Jeux Olympiques classiques ?", o: ["en -789", "en -767", "en -798", "en -776"], a: 3 },
    { k: 4, q: "Et quand est-ce que le baron de Coubertin a commencé à les réorganiser ?", o: ["en 1986", "en 1698", "en 1896", "en 1869"], a: 2 },
    { k: 4, q: "À Olympie, les Grecs ont vénéré le dieu …", o: ["Zeus", "Apollon", "Héraclès", "Poséidon"], a: 0 },
    { k: 4, q: "Quel sport n'appartenait pas au pentathlon ?", o: ["la course de chars", "le lancer du javelot", "le saut en longueur", "la course à pied"], a: 0 },
    { k: 4, q: "Qui était Iphitos ?", o: ["une prêtresse à Delphes", "un roi du Péloponnèse, qui voulait finir la guerre", "un athlète grec qui a gagné beaucoup de pentathlons", "la seule femme tolérée aux Jeux Olympiques classiques"], a: 1 },
    { k: 4, q: "Comment s'appelle le sport brutal typique pour les vieux JO ?", o: ["le pugilat", "la kallipateira", "le pancrace", "la lutte"], a: 2 },
    { k: 4, q: "La rivière qui traverse Rome s'appelle …", o: ["la Tibre", "le Tibre", "le Tigre", "la Tigre"], a: 1 },
    { k: 4, q: "Rome a été fondée en …", o: ["-735", "-773", "-753", "-733"], a: 2 },
  ];
  const KAHOOT_TITELS = { 1: "Kahoot: le bassin méditerranéen et l'arrivée des Grecs", 2: "Kahoot: l'épanouissement du monde grec", 3: "Kahoot: les jeux Olympiques", 4: "Kahoot: leçons 1 à 7" };
  const MINOTAURE = [
    { q: "Quelle légende grecque est l'une des plus connues (titre) ?", a: "La légende du Minotaure est une des plus connues.", acc: [["minotaure"]] },
    { q: "Comment s'appelle le roi de la Grèce ? Et quel est le nom du roi de la Crète ?", a: "Le roi de la Grèce s'appelle Égée et le roi de Crète s'appelle Minos.", acc: [["egee"], ["minos"]] },
    { q: "Qu'est-ce que le fils d'Égée, Thésée, veut faire ?", a: "Thésée veut aller en Crète pour y tuer le monstre de Minos.", acc: [["tuer"], ["monstre", "minotaure"]] },
    { q: "Thésée va vers la Crète avec qui ? Et qu'est-ce qu'on va faire avec ces personnes ?", a: "Il va vers la Crète avec les garçons et les filles qui vont être offerts au monstre.", acc: [["garcons", "jeunes", "athenien"], ["offert", "monstre", "minotaure", "manger"]] },
    { q: "Qui accompagne le roi Minos quand les otages (de gijzelaars) arrivent ?", a: "Sa fille Ariane l'accompagne.", acc: [["ariane"]] },
    { q: "Pourquoi est-ce qu'Ariane veut sauver (redden) Thésée ?", a: "Parce qu'il lui plaît.", acc: [["plait", "aime", "amoureuse"]] },
    { q: "Que fait-on avec les Athéniens ?", a: "Les Athéniens sont jetés dans un cachot.", acc: [["cachot", "prison"]] },
    { q: "Où est-ce que le Minotaure vit (= habite) ?", a: "Le Minotaure vit enfermé dans un labyrinthe.", acc: [["labyrinthe"]] },
    { q: "Qui est Dédale ?", a: "C'est l'architecte qui avait construit le labyrinthe.", acc: [["architecte", "construit"]] },
    { q: "Ariane donne une pelote de fil à Thésée. Thésée doit faire quoi avec cette pelote ?", a: "Il doit dérouler la pelote en marchant; Ariane tient l'autre bout et pour sortir, Thésée n'a qu'à suivre le fil.", acc: [["derouler", "suivre"]] },
    { q: "Qu'est-ce que Thésée dit à ses amis athéniens ?", a: "Il ordonne à ses compagnons de l'attendre.", acc: [["attend"]] },
    { q: "Le Minotaure fait quoi quand il voit Thésée ?", a: "Le monstre se dresse sur ses jambes et il gronde.", acc: [["dresse", "gronde", "jambes"]] },
    { q: "Comment est-ce que Thésée tue le Minotaure ?", a: "Il le tue avec un couteau (une épée).", acc: [["couteau", "epee"]] },
    { q: "Qu'est-ce que les Athéniens font quand Thésée sort du labyrinthe ?", a: "Ils montent vite dans le bateau.", acc: [["bateau"]] },
    { q: "Le roi Minos envoie Dédale dans le labyrinthe. Pourquoi ?", a: "Parce qu'il a trahi Minos: il a aidé les Athéniens.", acc: [["trahi", "aide"]] },
  ];
  const PATROS = [
    { q: "Patros habite où ?", a: "Il habite à Delphes.", acc: [["delphes"]], f: ["Il habite à Olympie.", "Il habite à Athènes.", "Il habite à Sparte."] },
    { q: "Pourquoi est-ce que la mère de Patros ne l'accompagne pas au stade ?", a: "Parce que les femmes sont interdites.", acc: [["femme"], ["interdit", "pas permis", "pas le droit"]], f: ["Parce qu'elle est malade.", "Parce qu'elle doit travailler.", "Parce que le stade est trop loin."] },
    { q: "Les Jeux Olympiques ont lieu où ?", a: "Ils ont lieu à Olympie.", acc: [["olympie"]], f: ["Ils ont lieu à Delphes.", "Ils ont lieu à Athènes.", "Ils ont lieu sur le mont Olympe."] },
    { q: "Pas tout le monde peut participer aux Jeux Olympiques. Quelles conditions sont nécessaires pour pouvoir participer ?", a: "Être un citoyen grec et être un homme libre.", acc: [["citoyen", "grec"], ["libre"]], f: ["Être riche et avoir un cheval.", "Être un esclave fort.", "Être une femme ou un homme de plus de 18 ans."] },
    { q: "Les athlètes participent aux Jeux Olympiques pour honorer qui ?", a: "Ils honorent Zeus.", acc: [["zeus"]], f: ["Ils honorent Apollon.", "Ils honorent le roi.", "Ils honorent Héraclès."] },
    { q: "Que font les athlètes pour honorer les dieux ? (3 choses)", a: "Ils défilent autour de l'enceinte sacrée, ils prêtent serment au pied de la statue géante de Zeus, et un prêtre sacrifie un sanglier sur l'autel.", acc: [["defile"], ["serment"], ["sacrifi", "sanglier"]], f: ["Ils chantent l'hymne national et reçoivent une médaille.", "Ils dansent autour du stade et mangent un banquet.", "Ils allument la flamme olympique et courent un marathon."] },
    { q: "Qu'est-ce que Patros reçoit après avoir gagné la course simple ?", a: "Il reçoit une palme, symbole de sa victoire.", acc: [["palme"]], f: ["Il reçoit une couronne d'olivier.", "Il reçoit une médaille d'or.", "Il reçoit une statue."] },
    { q: "Et qu'est-ce que Patros reçoit après avoir gagné le pentathlon ?", a: "Il reçoit une couronne d'olivier.", acc: [["couronne"]], f: ["Il reçoit une palme.", "Il reçoit beaucoup d'argent.", "Il reçoit un cheval."] },
    { q: "Qu'est-ce que les citoyens de Delphes vont faire pour fêter la victoire de Patros ?", a: "On va faire une statue de Patros et l'installer à Olympie.", acc: [["statue"]], f: ["On va organiser un banquet à Delphes.", "On va lui donner une maison.", "On va écrire son nom sur un vase."] },
  ];
  const PATROS_MULTI = [
    { q: "Patros: quelles sont les 5 disciplines du pentathlon ?", opts: ["le lancer de disque", "le lancer de javelot", "la course à pied", "le saut en longueur", "la lutte", "la course de chars", "le pancrace", "le pugilat"], good: ["le lancer de disque", "le lancer de javelot", "la course à pied", "le saut en longueur", "la lutte"] },
  ];
  // in het Nederlands (taak "Het verhaal van Vlaanderen: de Romeinen komen")
  const ROMEINEN = [
    { q: "Door welk volk werden onze streken bewoond in 54 v.Chr.? En wat was het belangrijkste beroep van die bevolkingsgroep?", a: "De Galliërs; hun belangrijkste beroep was landbouwer.", acc: [["gallier", "galliër"], ["landbouw", "boer"]], f: ["De Germanen; ze waren vooral vissers.", "De Romeinen; ze waren vooral soldaten.", "De Grieken; ze waren vooral handelaars."] },
    { q: "Onze voorouders woonden in verschillende stammen: noem er enkele.", a: "de Remers, de Eburonen, de Morenen, de Nerviërs, de Menapiërs, de Atuatuci", acc: [["eburonen", "nervier", "menapier", "remers", "morenen", "atuatuci"]], f: ["de Spartanen, de Atheners, de Kretenzers", "de Vikingen, de Franken, de Saksen", "de Mycenieners, de Doriërs, de Minoërs"] },
    { q: "In welk soort huizen woonden deze stammen? Welke materialen? Hoe noemt men die huizen?", a: "In houten woningen van vergankelijke materialen (geen stenen huizen), waar mens en dier onder hetzelfde dak woonden: STALHUIZEN.", acc: [["stalhuis", "stalhuizen"]], f: ["In stenen villa's met een binnenplaats: atriumhuizen.", "In tenten van dierenhuiden: nomadententen.", "In houten burchten op een heuvel: mottes."] },
    { q: "Wat aten deze stammen? (welke dieren vooral?)", a: "Graan, peulvruchten, grootvee (zoals varkens – ze maakten toen al ham) en kleinvee (zoals kippen).", acc: [["graan", "peulvrucht"], ["varken", "ham", "vee", "kip"]], f: ["Vooral vis, olijven en wijn.", "Vooral rijst en groenten.", "Vooral brood, prei en mosselen."] },
    { q: "Over welke wapens beschikten de Romeinen die wij niet hadden? Noem er twee.", a: "katapulten en stormrammen", acc: [["katapult"], ["stormram"]], f: ["bogen en pijlen", "zwaarden en schilden", "kanonnen en geweren"] },
    { q: "Wat is een “pilum”?", a: "Een werpspeer die door dikke schilden kon komen.", acc: [["speer", "werpspeer"]], f: ["Een zwaard van ijzer om te steken en te hakken.", "Een houten draagstok.", "Een helm van brons."] },
    { q: "Wat is een “gladius”?", a: "Een zwaard van ijzer (toen heel zeldzaam), perfect om te steken en te hakken.", acc: [["zwaard"]], f: ["Een werpspeer die door schilden kon komen.", "Een maliënkolder van 10 kilo.", "Een katapult."] },
    { q: "Met welke drie onderdelen beschermden de Romeinse soldaten zichzelf?", a: "een maliënkolder (van 10 kilo), een helm en een groot schild", acc: [["malienkolder", "maliënkolder", "kolder"], ["helm"], ["schild"]], f: ["een zwaard, een speer en een boog", "een harnas van hout, laarzen en een mantel", "een helm, een furca en een pilum"] },
    { q: "Om welke reden kwamen de Romeinse soldaten dikwijls een boerderij lastigvallen?", a: "Om graan te stelen voor de duizenden soldaten.", acc: [["graan"]], f: ["Om er te slapen.", "Om er paarden te kopen.", "Om de boeren te leren schrijven."] },
    { q: "Wie was er gelegerd op het plateau van Caestert aan de Maas?", a: "Een Romeins winterkamp: anderhalf legioen, 7000 à 8000 man.", acc: [["winterkamp", "legioen", "romein"]], f: ["De Eburonen met hun koning Ambiorix.", "Een Gallisch dorp van 200 mensen.", "Julius Caesar met zijn familie."] },
    { q: "Hoe heet het boek dat Caesar schreef over zijn veroveringen (verslag voor de senaat)?", a: "Commentarii de bello Gallico", acc: [["bello gallico"]], f: ["De Ilias", "Historiae", "Res gestae"] },
    { q: "Hoe heette de leider van de opstand tegen de Romeinen bij Caestert? En wat was zijn functie?", a: "Ambiorix: hij was één van de twee koningen van de Eburonen.", acc: [["ambiorix"], ["koning"]], f: ["Vercingetorix: hij was de opperbevelhebber van alle Galliërs.", "Julius Caesar: hij was consul.", "Asterix: hij was de krijger van het dorp."] },
    { q: "Wat is een “furca”?", a: "Een houten draagstok waaraan een Romeinse soldaat zijn hele hebben en houden meedroeg (ongeveer 25 à 30 kilo).", acc: [["draagstok", "stok"]], f: ["Een werpspeer.", "Een Romeins kamp.", "Een helm met een pluim."] },
    { q: "Beschrijf de gemiddelde Gallische krijger.", a: "Een boer van zijn veld geplukt: geen training, beperkte wapens, misschien een helm, stenen om te slingeren (slingerkogels), een houten speer en een schild van planken of wilgentakken.", acc: [["boer"], ["slinger", "speer", "training", "schild"]], f: ["Een beroepssoldaat met een ijzeren zwaard en een maliënkolder.", "Een ruiter met pijl en boog.", "Een rijke edelman met een strijdwagen."] },
    { q: "Hoe heet het Vlaamse stadje waar ooit een Romeinse nederzetting was en nu een archeologisch museum is?", a: "Velzeke", acc: [["velzeke"]], f: ["Tongeren", "Oudenburg", "Kortrijk"] },
    { q: "Noem 4 voedingsmiddelen die de Romeinen meebrachten naar onze gebieden.", a: "brood, noten, prei, selder, mosselen, een nieuw soort appels", acc: [["brood", "noten", "prei", "selder", "mossel", "appel"]], f: ["aardappelen, tomaten, maïs en chocolade", "rijst, thee, suiker en peper", "frieten, koffie, bananen en sinaasappels"] },
  ];
  Vakken.setInhoud("clil-geschiedenis-2-examen", { L13, L4, L4_MULTI, GRILLE, L5, L6, L7, L7_MULTI, COMBI, KAHOOT, KAHOOT_TITELS, MINOTAURE, PATROS, PATROS_MULTI, ROMEINEN });
})();
