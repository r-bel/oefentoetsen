// ============================================================
// VAK – Frans 5de leerjaar, deel A en B (thema 1-6)
// Vraagtypes, verbetering en foutanalyse. De leerstof zelf staat in inhoud.js.
//   - woordenschat: vertalen NL↔FR (meerkeuze of typen)
//   - grammatica: generatoren genXxx() per onderdeel (zie "units" hieronder)
// Onderdelen toevoegen/hernoemen: zie addVocab/addGram in build().
// Teksten bij fouttypes: zie TAGS onderaan.
// ============================================================
(function () {
  "use strict";

  // ---------- hulpfuncties ----------
  const rnd = (n) => Math.floor(Math.random() * n);
  const pick = (arr) => arr[rnd(arr.length)];
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  const uniq = (arr) => [...new Set(arr)];
  const stripAccents = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "");
  const isVowelStart = (w) => /^[aeiouyhâàäéèêëîïôöûùü]/i.test(w);

  function norm(s) {
    return (s || "")
      .toLowerCase()
      .replace(/[’‘`´]/g, "'")
      .replace(/[.,!?;:«»"…]/g, " ")
      .replace(/'\s+/g, "'")
      .replace(/\s+/g, " ")
      .trim();
  }

  // "een buur(man)" -> ["een buur", "een buurman"]; "a / b" en "a, b" -> alternatieven
  function variants(text) {
    // " / " scheidt altijd alternatieven; een komma enkel bij losse woorden (niet in zinnen zoals "Moi, j'ai 10 ans.")
    const isSentence = /[.!?]$/.test(text.trim());
    const sep = isSentence ? /\s+\/\s+/ : /\s+\/\s+|,\s+/;
    const parts = text.split(sep).map((t) => t.trim()).filter(Boolean);
    const out = [];
    for (const p of parts) {
      if (p.includes("(")) {
        out.push(p.replace(/\(([^)]*)\)/g, "$1").replace(/\s+/g, " ").trim());
        out.push(p.replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim());
      } else out.push(p);
    }
    return uniq(out);
  }

  function lev(a, b) {
    const m = a.length, n = b.length;
    if (Math.abs(m - n) > 2) return 3;
    const d = Array.from({ length: m + 1 }, (_, i) => [i]);
    for (let j = 1; j <= n; j++) d[0][j] = j;
    for (let i = 1; i <= m; i++)
      for (let j = 1; j <= n; j++)
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }

  // lidwoord van een Frans naamwoord scheiden
  function splitArticle(fr) {
    const m = fr.trim().match(/^(?:(une|un|des|les|le|la)\s+|(l'))(.+)$/i);
    return m ? { art: (m[1] || m[2]).toLowerCase(), noun: m[3].trim() } : { art: "", noun: fr.trim() };
  }
  const NL_ART = /^(een|de|het)\s+/i;

  // ---------- verbeteren ----------
  // result: correct | accent | article | spelling | wrong
  function check(answer, q, level) {
    const a = norm(answer);
    if (!a) return { status: "wrong", points: 0 };
    const acc = q.accepted.map(norm);
    if (acc.includes(a)) return { status: "correct", points: 1 };
    const aS = stripAccents(a);
    if (acc.some((x) => stripAccents(x) === aS))
      return { status: "accent", points: level === "hard" ? 0 : 1 };
    if (q.isNoun && q.direction === "nl-fr") {
      const nounOnly = (s) => stripAccents(splitArticle(s).noun);
      if (acc.some((x) => nounOnly(x) === nounOnly(a)))
        return { status: "article", points: 0 };
    }
    if (acc.some((x) => x.length > 3 && lev(stripAccents(x), aS) <= 1))
      return { status: "spelling", points: 0 };
    return { status: "wrong", points: 0 };
  }

  // ---------- leerstof ophalen ----------
  function build(course) {
    const M = Object.fromEntries(course.missions.map((m) => [m.id, m]));
    const rule = (mid, gid) => (M[mid].grammatica || []).find((g) => g.id === gid) || {};

    const nounsFrom = (mid) => M[mid].woordenschat.filter((w) => w.soort === "nw");
    const allNouns = [...nounsFrom("M2"), ...nounsFrom("M3")]
      .filter((n) => !/musique/.test(n.fr))
      .map((n) => {
        const base = variants(n.fr)[0]; // "une télévision" of "une télé"
        const sp = splitArticle(n.fr.replace(/\(.*?\)/, ""));
        return { ...n, art: sp.art, noun: sp.noun.trim(), g: n.geslacht, full: base };
      });
    // naamwoorden die zowel m als v voorkomen (un/une élève, un/une prof) zijn dubbelzinnig voor lidwoordvragen
    const AMBIG = new Set(allNouns.filter((n) => allNouns.some((o) => o.noun === n.noun && o.g !== n.g)).map((n) => n.noun));
    const genderNouns = allNouns.filter((n) => !AMBIG.has(n.noun));
    const PLURAL_IRR ={ tableau: "tableaux", bureau: "bureaux", GSM: "GSM" };
    const plural = (noun) => PLURAL_IRR[noun] || noun + "s";

    const PRON_NL = { je: "ik", tu: "jij", il: "hij", elle: "zij (enkelvoud)", nous: "wij", vous: "jullie", ils: "zij (meervoud, jongens of gemengd)", elles: "zij (meervoud, enkel meisjes)" };
    const BOYS = ["Antoine", "Ivo", "Samuel", "Hamza", "Mounir", "Toon", "Ahmed", "Gabriel", "Rayan", "Tim", "Léo", "Matheo"];
    const GIRLS = ["Marie", "Nina", "Aya", "Claire", "Isabelle", "Élise", "Emma", "Sylvie", "Lina", "Zoé", "Clara", "Sara"];
    const subjectPool = () => {
      const b = shuffle(BOYS), g = shuffle(GIRLS);
      return [
        { s: b[0], p: "il" }, { s: g[0], p: "elle" }, { s: "papa", p: "il" }, { s: "la prof", p: "elle" },
        { s: `${g[0]} et ${g[1]}`, p: "elles" }, { s: `${b[0]} et ${b[1]}`, p: "ils" },
        { s: `${b[0]} et ${g[0]}`, p: "ils" }, { s: `${g[1]} et moi`, p: "nous" },
        { s: `${b[1]} et toi`, p: "vous" }, { s: `les élèves`, p: "ils" },
      ];
    };

    const ETRE = M.M1.grammatica.find((g) => g.id === "etre").vervoeging;
    const etreForm = (p) => ({ je: "suis", tu: "es", il: "est", elle: "est", nous: "sommes", vous: "êtes", ils: "sont", elles: "sont" })[p];
    const ER_END = { je: "e", tu: "es", il: "e", elle: "e", nous: "ons", vous: "ez", ils: "ent", elles: "ent" };
    const ER_VERBS = ["aimer", "chanter", "danser", "écouter", "jouer", "regarder", "téléphoner"];
    const erForm = (v, p) => v.slice(0, -2) + ER_END[p];
    const withPron = (p, form) => (p === "je" && isVowelStart(form) ? "j'" + form : p + " " + form);
    const PRONS = ["je", "tu", "il", "elle", "nous", "vous", "ils", "elles"];

    // Een "unit" is een kleinste selecteerbaar onderdeel.
    const units = [];
    const addVocab = (mission, id, label, items, opts = {}) =>
      units.push({ id, mission, kind: "vocab", label, items, page: opts.page || (items[0] && items[0].p), isSentence: !!opts.sentence, defaultOn: opts.defaultOn !== false, rule: opts.rule || "" });
    const addGram = (mission, id, label, gen, r, opts = {}) =>
      units.push({ id, mission, kind: "gram", label, gen, page: r.p, rule: r.regel || "", defaultOn: opts.defaultOn !== false });

    // ---- M1 ----
    const m1 = M.M1;
    addVocab("M1", "m1-zinnen", "Klaar om te spreken (zinnen)", m1.zinnen, { sentence: true });
    addVocab("M1", "m1-woorden", "Woorden (être, hoe, wie, ja, nee, van…)", m1.woordenschat);
    addVocab("M1", "m1-getallen", "Getallen 0–12", m1.getallen.map((g) => ({ fr: g.fr, nl: String(g.n), p: 3, n: g.n })), { page: 3 });
    addVocab("M1", "m1-steden", "Belgische steden in het Frans", m1.steden.map((s) => ({ ...s, p: 3 })), { page: 3 });
    addGram("M1", "g-pronoms", "Persoonlijke voornaamwoorden", genPronoms, rule("M1", "pronoms-personnels"));
    addGram("M1", "g-etre", "Vervoeging être", genEtre, rule("M1", "etre"));
    addGram("M1", "g-de", "de of d'", genDe, rule("M1", "de-d"));
    addGram("M1", "g-rekenen", "Rekenen in het Frans (0–12)", genSums, { p: 4, regel: "Ken de getallen van 0 tot 12." });

    // ---- M2 ----
    const m2 = M.M2;
    addVocab("M2", "m2-nw", "Zelfstandige naamwoorden (klas)", m2.woordenschat.filter((w) => w.soort === "nw"));
    addVocab("M2", "m2-andere", "Andere woorden (avec, quoi, trop, vite, donner)", m2.woordenschat.filter((w) => w.soort !== "nw"));
    addVocab("M2", "m2-zinnen", "Klaar om te spreken (zinnen)", m2.zinnen, { sentence: true });
    addVocab("M2", "m2-extra", "Extra: schoolgerief uit de leestekst (p.24)", m2.extra_woordenschat.woorden.map((w) => ({ ...w, soort: "nw", p: 24 })), { page: 24, defaultOn: false });
    addGram("M2", "g-vous", "tu of vous (jij / jullie / u)", genVous, rule("M2", "vous"));
    addGram("M2", "g-indef", "Onbepaalde lidwoorden un / une / des", genIndef, rule("M2", "articles-indefinis"));
    addGram("M2", "g-pluriel", "Het meervoud", genPluriel, rule("M2", "pluriel"));
    addGram("M2", "g-cest", "C'est / Ce sont", genCest, rule("M2", "cest-cesont"));

    // ---- M3 ----
    const m3 = M.M3;
    addVocab("M3", "m3-nw", "Zelfstandige naamwoorden (vrije tijd)", m3.woordenschat.filter((w) => w.soort === "nw"));
    addVocab("M3", "m3-ww", "Werkwoorden", m3.woordenschat.filter((w) => w.soort === "ww"));
    addVocab("M3", "m3-dagen", "Dagen van de week", m3.woordenschat.filter((w) => w.soort === "dag"));
    addVocab("M3", "m3-zinnen", "Klaar om te spreken (zinnen)", m3.zinnen, { sentence: true });
    addVocab("M3", "m3-extra", "Extra: activiteiten uit de leestekst (p.26)", m3.extra_woordenschat.woorden.map((w) => ({ ...w, p: 26 })), { page: 26, defaultOn: false });
    addGram("M3", "g-aimerinf", "J'aime + infinitief", genAimerInf, rule("M3", "aimer-infinitif"));
    addGram("M3", "g-def", "Bepaalde lidwoorden le / la / l' / les", genDef, rule("M3", "articles-definis"));
    addGram("M3", "g-au", "au, à la, à l', aux", genAu, { p: 32, regel: "à + le = au; à + la = à la; à + l' = à l'; à + les = aux." });
    addGram("M3", "g-aimer", "Vervoeging aimer", genAimer, rule("M3", "aimer"));
    addGram("M3", "g-er", "Werkwoorden op -ER", genER, { p: 34, regel: "Stam (knip -ER weg) + uitgang: je -e, tu -es, il/elle -e, nous -ons, vous -ez, ils/elles -ent. je wordt j' voor een klinker." });

    // ---- herhaling deel A ----
    const da = M.DA.faits_divers;
    addVocab("DA", "da-prov", "Provincies (cultuur, p.38)", da.provincies.map((x) => ({ ...x, p: 38 })), { page: 38, defaultOn: false });
    addVocab("DA", "da-steden", "Vlaamse steden in het Frans (p.38)", da.steden.map((x) => ({ ...x, p: 38 })), { page: 38, defaultOn: false });

    // ---------- vraag-bouwers ----------
    function mcOrText(level, preferMc) {
      if (level === "easy") return "mc";
      if (level === "hard") return "text";
      if (preferMc) return "mc";
      if (Vakken.vast) return "text"; // doorloop: vaste vraagvorm
      return Math.random() < 0.5 ? "mc" : "text";
    }
    function mcOptions(correct, pool, n = 4) {
      const others = shuffle(uniq(pool.filter((x) => norm(x) !== norm(correct)))).slice(0, n - 1);
      return shuffle([correct, ...others]);
    }

    function vocabQuestion(unit, item, dir, level) {
      const sentence = unit.isSentence;
      const isNoun = item.soort === "nw";
      const mode = mcOrText(level, sentence && level !== "hard");
      const pool = unit.items.length >= 4 ? unit.items : unit.items.concat(units.filter((u) => u.kind === "vocab" && u.mission === unit.mission).flatMap((u) => u.items));
      let q;
      if (dir === "nl-fr") {
        q = {
          instruction: isNoun ? "Vertaal naar het Frans (met lidwoord)" : "Vertaal naar het Frans",
          prompt: item.nl, accepted: variants(item.fr), answerShown: item.fr,
          options: mcOptions(variants(item.fr)[0], pool.map((x) => variants(x.fr)[0])),
        };
        if (isNoun && level !== "hard") {
          // in normaal ook goed zonder (de) bij "(le) lundi"-achtige gevallen: al in variants
        }
      } else {
        const nl = variants(item.nl);
        const acc = uniq(nl.concat(nl.map((x) => x.replace(NL_ART, ""))));
        q = {
          instruction: "Vertaal naar het Nederlands",
          prompt: item.fr, accepted: acc, answerShown: item.nl,
          options: mcOptions(nl[0], pool.map((x) => variants(x.nl)[0])),
        };
      }
      if (unit.id === "m1-getallen") {
        q.instruction = dir === "nl-fr" ? "Schrijf het getal in het Frans" : "Welk getal is dit?";
      }
      q.hint = dir === "nl-fr" ? item.hint_nl : item.hint_fr;
      return { ...q, kind: "vocab", unitId: unit.id, direction: dir, isNoun, mode, page: item.p, rule: unit.rule, key: unit.id + ":" + item.fr + ":" + dir };
    }

    function gq(unit, o) {
      return { kind: "gram", unitId: unit.id, page: o.page || unit.page, rule: unit.rule, direction: null, isNoun: false, key: unit.id + ":" + o.prompt, ...o };
    }

    // Elke generator krijgt optioneel een "case" c: dan wordt precies dat geval gevraagd (eindtoets-modus).
    function genPronoms(unit, level, c) {
      if (c ? c.pron : Math.random() < 0.3) {
        const p = c ? c.pron : pick(PRONS);
        return gq(unit, { instruction: "Welk persoonlijk voornaamwoord is dit in het Frans?", prompt: PRON_NL[p], accepted: [p], answerShown: p, mode: mcOrText(level), options: shuffle([p, ...shuffle(PRONS.filter((x) => x !== p)).slice(0, 3)]) });
      }
      const pool = subjectPool();
      const s = c ? pool[c.subj] : pick(pool);
      return gq(unit, { instruction: "Welk voornaamwoord past?", prompt: s.s + " → ?", accepted: [s.p], answerShown: s.p, mode: mcOrText(level, true), options: ["il", "elle", "ils", "elles", "nous", "vous"] });
    }

    function genEtre(unit, level, c) {
      const ctx = pick(["de Bruxelles", "d'Anvers", "de Namur", "de Gand", "d'Arlon", "de Liège", "d'Ostende", "de Bruges"]);
      let subj, p;
      if (c) { p = c.p; subj = p; }
      else if (Math.random() < 0.5) { p = pick(PRONS); subj = p; } else { const s = pick(subjectPool()); subj = s.s; p = s.p; }
      const form = etreForm(p);
      const display = subj.charAt(0).toUpperCase() + subj.slice(1);
      return gq(unit, { instruction: "Vul de juiste vorm van être in", prompt: `${display} ___ ${ctx}.`, accepted: [form], answerShown: form, mode: mcOrText(level), options: ["suis", "es", "est", "sommes", "êtes", "sont"], verbForm: true });
    }

    const DE_CITIES = M.M1.steden.map((s) => s.fr).concat(["Ostende", "Esneux", "Ath", "Ottignies", "Pepinster", "Durbuy", "Charleroi", "Avignon"]);
    function genDe(unit, level, c) {
      const city = c ? c.city : pick(DE_CITIES);
      const ans = isVowelStart(city) ? "d'" : "de";
      return gq(unit, { instruction: "de of d'?", prompt: `Je suis ___ ${city}.`, accepted: ans === "d'" ? ["d'", "d"] : ["de"], answerShown: ans, mode: "mc", options: ["de", "d'"] });
    }

    function genSums(unit, level) {
      const G = M.M1.getallen;
      const a = rnd(13), b = rnd(13 - a), plus = Math.random() < 0.7;
      let x = a, y = b, r = a + b, op = "+";
      if (!plus) { x = a + b; y = b; r = a; op = "−"; }
      const ans = G[r].fr;
      return gq(unit, { instruction: "Reken uit en schrijf het resultaat in het Frans", prompt: `${G[x].fr} ${op} ${G[y].fr} =`, accepted: [ans], answerShown: ans, mode: mcOrText(level), options: mcOptions(ans, G.map((g) => g.fr)) });
    }

    const VOUS_T = [
      { p: "Je spreekt je vriend aan: \"Wie ben jij?\"", a: "Tu es qui?", o: ["Tu es qui?", "Vous êtes qui?"] },
      { p: "Je spreekt een onbekende mevrouw aan: \"Wie bent u?\"", a: "Vous êtes qui?", o: ["Tu es qui?", "Vous êtes qui?"] },
      { p: "Je spreekt twee kinderen aan: \"Zijn jullie van Luik?\"", a: "Vous êtes de Liège?", o: ["Tu es de Liège?", "Vous êtes de Liège?"] },
      { p: "Je vraagt de juf iets: \"Wat is het, alstublieft?\"", a: "C'est quoi, s'il vous plaît?", o: ["C'est quoi, s'il te plaît?", "C'est quoi, s'il vous plaît?"] },
      { p: "Je vraagt je buur iets: \"Wat is het, alsjeblieft?\"", a: "C'est quoi, s'il te plaît?", o: ["C'est quoi, s'il te plaît?", "C'est quoi, s'il vous plaît?"] },
      { p: "Hoe zeg je \"jullie\" in het Frans?", a: "vous", o: ["tu", "vous", "nous"] },
      { p: "Hoe zeg je de beleefde vorm \"u\" in het Frans?", a: "vous", o: ["tu", "vous", "nous"] },
    ];
    function genVous(unit, level, c) {
      const t = c ? VOUS_T[c.i] : pick(VOUS_T);
      return gq(unit, { instruction: "tu of vous? Kies de juiste vraag", prompt: t.p, accepted: [t.a], answerShown: t.a, mode: "mc", options: shuffle(t.o) });
    }

    function genIndef(unit, level, c) {
      const pl = c ? !!c.pl : Math.random() < 0.3;
      const n = c && c.n ? c.n : pick(pl ? allNouns : genderNouns);
      const ans = pl ? "des" : n.g === "m" ? "un" : "une";
      const word = pl ? plural(n.noun) : n.noun;
      return gq(unit, { instruction: "Vul het onbepaald lidwoord in: un, une of des", prompt: `___ ${word}`, accepted: [ans], answerShown: `${ans} ${word}`, mode: mcOrText(level, true), options: ["un", "une", "des"], page: n.p });
    }

    const PLURAL_NOUNS = allNouns.filter((x) => !/télé/.test(x.noun));
    function genPluriel(unit, level, c) {
      const n = c ? c.n : pick(PLURAL_NOUNS);
      const tpl = pick([["", ""], ["C'est ", "Ce sont "], ["Il y a ", "Il y a "], ["Voici ", "Voici "]]);
      const sing = `${tpl[0]}${n.art} ${n.noun}`.trim();
      const pl = `${tpl[1]}des ${plural(n.noun)}`;
      const wrongs = [`${tpl[1]}des ${n.noun}`, `${tpl[1]}les ${plural(n.noun)}`, `${tpl[0]}des ${plural(n.noun)}`].map((s) => s.trim());
      return gq(unit, { instruction: "Zet in het meervoud", prompt: sing + (tpl[0] ? "." : ""), accepted: [pl], answerShown: pl, mode: mcOrText(level), options: shuffle(uniq([pl, ...wrongs])) });
    }

    function genCest(unit, level, c) {
      const t = c ? c.t : Math.random() < 0.3 ? pick(["qui", "quoi"]) : pick(["cest", "cesont"]);
      if (t === "qui" || t === "quoi") {
        const person = t === "qui";
        const n = pick(allNouns.filter((x) => (/élève|prof|voisin|ami/.test(x.noun)) === person));
        const ans = person ? "C'est qui?" : "C'est quoi?";
        return gq(unit, { instruction: "Welke vraag hoort bij het antwoord?", prompt: `▸ C'est ${n.full}.`, accepted: [ans], answerShown: ans, mode: "mc", options: ["C'est qui?", "C'est quoi?"] });
      }
      const n = pick(allNouns);
      const pl = t === "cesont";
      const ans = pl ? "Ce sont" : "C'est";
      const rest = pl ? `des ${plural(n.noun)}` : n.full;
      return gq(unit, { instruction: "C'est of Ce sont?", prompt: `___ ${rest}.`, accepted: [ans], answerShown: `${ans} ${rest}.`, mode: mcOrText(level, true), options: ["C'est", "Ce sont"] });
    }

    // kandidaten per bepaald lidwoord (zonder dubbelzinnige un/une élève/prof in het enkelvoud)
    const DEF_POOL = {
      le: genderNouns.filter((n) => n.g === "m" && !isVowelStart(n.noun)),
      la: genderNouns.filter((n) => n.g === "v" && !isVowelStart(n.noun)),
      "l'": allNouns.filter((n) => isVowelStart(n.noun)),
      les: allNouns,
    };
    function genDef(unit, level, c) {
      const ans = c ? c.art : (() => { const pl = Math.random() < 0.3; if (pl) return "les"; return pick(["le", "la", "l'"]); })();
      const n = pick(DEF_POOL[ans]);
      const pl = ans === "les";
      const word = pl ? plural(n.noun) : n.noun;
      const prompt = Math.random() < 0.4 && !pl && !AMBIG.has(n.noun) ? `${n.full} → ___ ${word}` : `___ ${word}`;
      return gq(unit, { instruction: "Vul het bepaald lidwoord in: le, la, l' of les", prompt, accepted: ans === "l'" ? ["l'", "l"] : [ans], answerShown: (ans === "l'" ? "l'" : ans + " ") + word, mode: mcOrText(level, true), options: ["le", "la", "l'", "les"] });
    }

    const isPerson = (n) => /élève|prof|voisin|ami/.test(n.noun);
    const isThing = (n) => /cinéma|école|radio|ordinateur|télé|tableau|page/.test(n.noun);
    const AU_POOL = {
      au: genderNouns.filter((n) => n.g === "m" && !isVowelStart(n.noun) && (isPerson(n) || isThing(n))),
      "à la": genderNouns.filter((n) => n.g === "v" && !isVowelStart(n.noun) && (isPerson(n) || isThing(n))),
      "à l'": allNouns.filter((n) => isVowelStart(n.noun) && (isPerson(n) || isThing(n))),
      aux: allNouns.filter(isPerson),
    };
    function genAu(unit, level, c) {
      const ans = c ? c.ans : pick(["au", "à la", "à l'", "aux"]);
      const n = pick(AU_POOL[ans]);
      const pl = ans === "aux";
      const word = pl ? plural(n.noun) : n.noun;
      const start = isPerson(n) ? pick(["Je téléphone", "Nous téléphonons", "La prof donne un livre", "Il dit bonjour"]) :
        /cinéma|école/.test(n.noun) ? pick(["Les élèves sont", "Nous sommes", "Je suis"]) :
        /radio|télé/.test(n.noun) ? pick(["J'écoute des chansons", "Je regarde un film"]) : pick(["Timothy joue", "Les exercices sont", "Le texte est"]);
      return gq(unit, { instruction: "Vul in: au, à la, à l' of aux", prompt: `${start} ___ ${word}.`, accepted: [ans, ans.replace("'", "")], answerShown: `${start} ${ans}${ans.endsWith("'") ? "" : " "}${word}.`, mode: mcOrText(level, true), options: ["au", "à la", "à l'", "aux"] });
    }

    const INF_VERBS = ER_VERBS.filter((x) => x !== "aimer");
    function genAimerInf(unit, level, c) {
      const v = c ? c.v : pick(INF_VERBS);
      const s = pick([{ s: "J'aime", p: "je" }, { s: "Tu aimes", p: "tu" }, { s: "Nous aimons", p: "nous" }, { s: "Elles aiment", p: "elles" }]);
      const obj = { chanter: "des chansons", danser: "avec un ami", écouter: "la radio", jouer: "au basket", regarder: "la télé", téléphoner: "à une amie" }[v];
      const opts = uniq([v, erForm(v, "je"), erForm(v, "nous"), erForm(v, "vous")]);
      return gq(unit, { instruction: `Vul de juiste vorm van ${v} in`, prompt: `${s.s} ___ ${obj}.`, accepted: [v], answerShown: `${s.s} ${v} ${obj}.`, mode: mcOrText(level, true), options: shuffle(opts), verbForm: true });
    }

    function conjQuestion(unit, level, v, forcedP) {
      let p, subj;
      if (forcedP) { p = forcedP; subj = null; }
      else if (Math.random() < 0.6) { p = pick(PRONS); subj = null; } else { const s = pick(subjectPool()); p = s.p; subj = s.s; }
      const form = erForm(v, p);
      const all = uniq(PRONS.map((x) => erForm(v, x)));
      if (subj) {
        return gq(unit, { instruction: `Vervoeg ${v}`, prompt: `${subj.charAt(0).toUpperCase() + subj.slice(1)} ___ (${v})`, accepted: [form], answerShown: `${subj} ${form}`, mode: mcOrText(level), options: shuffle(all), verbForm: true });
      }
      const full = withPron(p, form);
      return gq(unit, { instruction: `Vervoeg ${v} (schrijf het voornaamwoord mee)`, prompt: `${p} … (${v})`, accepted: [full, form], answerShown: full, mode: mcOrText(level), options: shuffle(all.map((f) => withPron(p, f))), verbForm: true });
    }
    function genAimer(unit, level, c) { return conjQuestion(unit, level, "aimer", c && c.p); }
    function genER(unit, level, c) { return c ? conjQuestion(unit, level, c.v, c.p) : conjQuestion(unit, level, pick(INF_VERBS)); }

    const COVERAGE_B = {};
    // =====================================================================
    // DEEL B: thema 4-6 + herhaling + consignes
    // =====================================================================
    const cap1 = (x) => x.charAt(0).toUpperCase() + x.slice(1);
    const CLOTHES = [["pantalon", "m"], ["pull", "m"], ["short", "m"], ["t-shirt", "m"], ["jean", "m"], ["chemise", "f"], ["jupe", "f"], ["robe", "f"], ["veste", "f"], ["botte", "f"], ["basket", "f"], ["chaussure", "f"]].map(([n, g]) => ({ n, g }));
    const COL4 = [["bleu", "bleue", "blauw"], ["brun", "brune", "bruin"], ["vert", "verte", "groen"], ["jaune", "jaune", "geel"], ["rouge", "rouge", "rood"], ["rose", "rose", "roze"], ["mauve", "mauve", "paars"], ["orange", "orange", "oranje"]];
    const adjPl = (x) => (/[sx]$/.test(x) ? x : /eau$/.test(x) ? x + "x" : x + "s");
    const colForm = (c, g, pl) => { const b = g === "f" ? c[1] : c[0]; return pl ? (b === "orange" ? "orange" : adjPl(b)) : b; };
    function genKleur(unit, level, c) {
      const g = c ? c.g : pick(["m", "f"]), pl = c ? c.pl : Math.random() < 0.35;
      const n = pick(CLOTHES.filter((x) => x.g === g)), col = pick(COL4.filter((x) => !pl || x[0] !== "orange"));
      const form = colForm(col, g, pl), art = pl ? "des" : g === "m" ? "un" : "une", word = pl ? n.n + "s" : n.n;
      const subj = pick(["Je porte", "Tu cherches", "Elle porte", "Nous cherchons", "Il aime"]);
      return gq(unit, { instruction: `Vul de kleur in de juiste vorm in (${col[2]})`, prompt: `${subj} ${art} ${word} ___ .`, accepted: [form], answerShown: `${subj} ${art} ${word} ${form}.`, mode: mcOrText(level),
        options: shuffle(uniq([col[0], col[1], adjPl(col[0]), adjPl(col[1])])) });
    }
    const DEM_NOUNS = [...CLOTHES.map((x) => ({ w: x.n, g: x.g })), { w: "garçon", g: "m" }, { w: "fille", g: "f" }, { w: "sport", g: "m" }, { w: "couleur", g: "f" }, { w: "ami", g: "m" }, { w: "exercice", g: "m" }, { w: "ordinateur", g: "m" }, { w: "homme", g: "m" }, { w: "enfant", g: "m" }];
    const demOf = (n, pl) => (pl ? "ces" : n.g === "f" ? "cette" : isVowelStart(n.w) ? "cet" : "ce");
    function genDem(unit, level, c) {
      const want = c ? c.d : pick(["ce", "cet", "cette", "ces"]);
      const pl = want === "ces";
      const n = pick(DEM_NOUNS.filter((x) => pl || demOf(x, false) === want));
      const word = pl ? n.w + "s" : n.w;
      const start = CLOTHES.some((x) => x.n === n.w) ? pick(["J'aime", "Tu cherches", "Regarde", "Je n'aime pas", "Elle porte"]) : pick(["J'aime", "Regarde", "Je n'aime pas", "Tu cherches"]);
      return gq(unit, { instruction: "Vul in: ce, cet, cette of ces", prompt: `${start} ___ ${word}.`, accepted: [want], answerShown: `${start} ${want} ${word}.`, mode: mcOrText(level, true), options: ["ce", "cet", "cette", "ces"] });
    }
    const AVOIR = { je: "ai", tu: "as", il: "a", elle: "a", nous: "avons", vous: "avez", ils: "ont", elles: "ont" };
    const ALLER = { je: "vais", tu: "vas", il: "va", elle: "va", nous: "allons", vous: "allez", ils: "vont", elles: "vont" };
    function irrQuestion(unit, level, c, TAB, verb, ctxs) {
      let subj, p;
      if (c) { p = c.p; subj = p; } else if (Math.random() < 0.5) { p = pick(PRONS); subj = p; } else { const s = pick(subjectPool()); subj = s.s; p = s.p; }
      const form = TAB[p], ctx = pick(ctxs);
      const lead = subj === "je" && isVowelStart(form) ? "J'" : cap1(subj) + " ";
      return gq(unit, { instruction: `Vul de juiste vorm van ${verb} in`, prompt: `${lead}___ ${ctx}.`, accepted: [form], answerShown: `${lead}${form} ${ctx}.`, mode: mcOrText(level), options: uniq(Object.values(TAB)), verbForm: true });
    }
    const genAvoir = (unit, level, c) => irrQuestion(unit, level, c, AVOIR, "avoir", ["des baskets", "un pull rouge", "onze ans", "des amis", "un GSM", "les cheveux noirs", "une veste brune"]);
    const genAller = (unit, level, c) => irrQuestion(unit, level, c, ALLER, "aller", ["à l'école", "au cinéma", "à pied", "en bus", "à Bruxelles", "tout droit", "à vélo"]);
    const ETRE_AVOIR = [["Je ___ Aline.", "suis"], ["J'___ 10 ans.", "ai"], ["Tu ___ de Bruxelles?", "es"], ["Tu ___ des bottes?", "as"], ["Les bottes ___ vertes?", "sont"], ["Nous ___ de Louvain.", "sommes"],
      ["Vous ___ une télévision?", "avez"], ["Nous ___ aussi deux radios.", "avons"], ["Ces radios ___ brunes?", "sont"], ["Ils ___ des cahiers.", "ont"], ["Mil ___ un cahier jaune.", "a"], ["La veste ___ verte.", "est"], ["Vous ___ d'Anvers aussi?", "êtes"], ["Il y ___ deux enfants.", "a"]];
    const EA_ALL = ["suis", "es", "est", "sommes", "êtes", "sont", "ai", "as", "a", "avons", "avez", "ont"];
    function genEtreAvoir(unit, level, c) {
      const [z, a] = c ? ETRE_AVOIR[c.i] : pick(ETRE_AVOIR);
      const twin = { suis: "ai", es: "as", est: "a", sommes: "avons", êtes: "avez", sont: "ont" }, inv = Object.fromEntries(Object.entries(twin).map(([k, v]) => [v, k]));
      return gq(unit, { instruction: "être of avoir? Vul de juiste vorm in", prompt: z, accepted: [a], answerShown: z.replace("___", a).replace("'" + " ", "'"), mode: mcOrText(level), options: shuffle(uniq([a, twin[a] || inv[a], ...shuffle(EA_ALL.filter((x) => x !== a)).slice(0, 2)])), verbForm: true });
    }
    const ER4 = ["porter", "chercher"], ER6 = ["montrer", "aider", "arriver", "continuer"];
    const genEr4 = (unit, level, c) => (c ? conjQuestion(unit, level, c.v, c.p) : conjQuestion(unit, level, pick(ER4)));
    const genEr6 = (unit, level, c) => (c ? conjQuestion(unit, level, c.v, c.p) : conjQuestion(unit, level, pick(ER6)));

    // ---- thema 5: bijvoeglijke naamwoorden ----
    const ADJ = [
      { m: "petit", f: "petite", nl: "klein", v: 1 }, { m: "grand", f: "grande", nl: "groot", v: 1 }, { m: "joli", f: "jolie", nl: "mooi", v: 1 }, { m: "beau", f: "belle", nl: "mooi", v: 1, x: 1 },
      { m: "jeune", f: "jeune", nl: "jong", v: 1 }, { m: "vieux", f: "vieille", nl: "oud", v: 1, x: 1 }, { m: "nouveau", f: "nouvelle", nl: "nieuw", v: 1, x: 1 },
      { m: "noir", f: "noire", nl: "zwart" }, { m: "blanc", f: "blanche", nl: "wit", x: 1 }, { m: "long", f: "longue", nl: "lang", x: 1 }, { m: "court", f: "courte", nl: "kort" },
      { m: "fort", f: "forte", nl: "sterk" }, { m: "blond", f: "blonde", nl: "blond" }, { m: "gris", f: "grise", nl: "grijs" }, { m: "roux", f: "rousse", nl: "ros", x: 1 },
    ];
    const N5 = { m: ["garçon", "pantalon", "pull", "livre", "monsieur", "bébé", "chat", "short", "t-shirt"], f: ["fille", "femme", "dame", "robe", "jupe", "chemise", "veste", "photo", "personne"] };
    const N5PL = { garçon: "garçons", pantalon: "pantalons", pull: "pulls", livre: "livres", monsieur: "messieurs", bébé: "bébés", chat: "chats", short: "shorts", "t-shirt": "t-shirts", fille: "filles", femme: "femmes", dame: "dames", robe: "robes", jupe: "jupes", chemise: "chemises", veste: "vestes", photo: "photos", personne: "personnes" };
    const PERS5 = /garçon|fille|femme|dame|monsieur|bébé|personne/;
    const fits = (a, n) => (/^(blond|roux)$/.test(a.m) ? PERS5.test(n) || n === "chat" : /^(noir|blanc|gris|court|long)$/.test(a.m) ? !PERS5.test(n) : true);
    const wrongFem = (a) => uniq([a.f, a.m, a.m + "e", a.m.replace(/x$/, "se"), a.m + "le"]).filter((x) => x !== a.f).slice(0, 3);
    function genFem(unit, level, c) {
      const a = c ? ADJ.find((x) => x.m === c.a) : pick(ADJ);
      const n = pick(N5.f.filter((w) => fits(a, w)));
      const prompt = a.v ? `une ___ ${n} (${a.m})` : `une ${n} ___ (${a.m})`;
      return gq(unit, { instruction: "Zet het bijvoeglijk naamwoord in de vrouwelijke vorm", prompt, accepted: [a.f], answerShown: a.v ? `une ${a.f} ${n}` : `une ${n} ${a.f}`, mode: mcOrText(level), options: shuffle([a.f, ...wrongFem(a)]) });
    }
    function genAdjPl(unit, level, c) {
      const a = c ? ADJ.find((x) => x.m === c.a) : pick(ADJ);
      const g = c ? c.g : pick(["m", "f"]);
      const n = pick(N5[g].filter((w) => fits(a, w) && w !== "monsieur"));
      const form = adjPl(g === "f" ? a.f : a.m), pl = N5PL[n];
      const prompt = a.v ? `de ___ ${pl} (${g === "f" ? a.f : a.m})` : `des ${pl} ___ (${g === "f" ? a.f : a.m})`;
      const wr = uniq([form, (g === "f" ? a.f : a.m) + "s", g === "f" ? a.f : a.m, (g === "f" ? a.f : a.m) + "x"]).filter((x) => x !== form);
      return gq(unit, { instruction: "Zet het bijvoeglijk naamwoord in het meervoud", prompt, accepted: [form], answerShown: a.v ? `de ${form} ${pl}` : `des ${pl} ${form}`, mode: mcOrText(level), options: shuffle([form, ...wr.slice(0, 3)]) });
    }
    function genPlace(unit, level, c) {
      const a = c ? ADJ.find((x) => x.m === c.a) : pick(ADJ);
      const pl = c ? !!c.pl : Math.random() < 0.4;
      const g = pick(["m", "f"]);
      const n = pick(N5[g].filter((w) => fits(a, w) && w !== "monsieur" && !(isVowelStart(w) && a.v)));
      const adj = g === "f" ? a.f : a.m, adjP = adjPl(adj), noun = pl ? N5PL[n] : n, art = pl ? "des" : g === "f" ? "une" : "un";
      const right = pl ? (a.v ? `de ${adjP} ${noun}` : `des ${noun} ${adjP}`) : a.v ? `${art} ${adj} ${noun}` : `${art} ${noun} ${adj}`;
      const opts = pl ? [`de ${adjP} ${noun}`, `des ${adjP} ${noun}`, `des ${noun} ${adjP}`, `de ${noun} ${adjP}`] : [`${art} ${adj} ${noun}`, `${art} ${noun} ${adj}`];
      return gq(unit, { instruction: "Schrijf in de juiste volgorde (let op de plaats van het bijvoeglijk naamwoord" + (pl ? " en op de/des" : "") + ")", prompt: `${pl ? "des" : art} ${noun} / ${pl ? adjP : adj}`, accepted: [right], answerShown: right, mode: mcOrText(level, true), options: shuffle(uniq(opts)) });
    }
    const NEG_PAS = [["Tu as les cheveux noirs?", "Non, je n'ai pas les cheveux noirs."], ["Vous aimez la musique?", "Non, nous n'aimons pas la musique."], ["Sophie montre cette photo?", "Non, elle ne montre pas cette photo."],
      ["Madame, vous êtes jeune?", "Non, je ne suis pas jeune."], ["Nous sommes petits?", "Non, vous n'êtes pas petits."], ["Anouar a les cheveux blonds?", "Non, il n'a pas les cheveux blonds."],
      ["Vous montrez les chats roux?", "Non, nous ne montrons pas les chats roux."], ["Tu es au cinéma?", "Non, je ne suis pas au cinéma."], ["La dame regarde la télé?", "Non, elle ne regarde pas la télé."], ["Tu aimes chanter?", "Non, je n'aime pas chanter."]];
    const NEG_PLUS = [["Zizou aime les vêtements noirs? (niet meer)", "Non, il n'aime plus les vêtements noirs."], ["Céline porte ce short blanc? (niet meer)", "Non, elle ne porte plus ce short blanc."],
      ["Tu vas à l'école en tram? (niet meer)", "Non, je ne vais plus en tram."], ["Vous allez à Ostende en bus? (niet meer)", "Non, nous n'allons plus en bus."],
      ["Tu aimes cette chanson? (niet meer)", "Non, je n'aime plus cette chanson."], ["Vous arrivez près de l'école? (niet)", "Non, nous n'arrivons pas près de l'école."]];
    function negQuestion(unit, level, LIST, c) {
      const [qz, a] = c ? LIST[c.i] : pick(LIST);
      const m = /^Non, (\S+) (ne |n')(\S+) (pas|plus) (.*)$/.exec(a);
      const wr = m ? [`Non, ${m[1]} ${m[3]} ${m[4]} ${m[5]}`, `Non, ${m[1]} ne ${m[4]} ${m[3]} ${m[5]}`, `Non, ${m[1]} ${m[2]}${m[3]} ${m[5].replace(/\.$/, "")} ${m[4]}.`] : [];
      return gq(unit, { instruction: "Antwoord ontkennend (ne … pas / ne … plus)", prompt: qz, accepted: [a], answerShown: a, mode: mcOrText(level), options: shuffle([a, ...wr]) });
    }
    const genNePas = (unit, level, c) => negQuestion(unit, level, NEG_PAS, c);
    const genNePlus = (unit, level, c) => negQuestion(unit, level, NEG_PLUS, c);

    // ---- thema 6 ----
    const VERVOER = [["bus", "en"], ["tram", "en"], ["voiture", "en"], ["vélo", "à"], ["pied", "à"]];
    function genEnA(unit, level, c) {
      const [v, a] = c ? VERVOER[c.i] : pick(VERVOER);
      const s = pick(["Je vais à l'école", "Tu vas au cinéma", "Nous allons à Anvers", "Simon va à l'école", "Vous allez au musée"]);
      return gq(unit, { instruction: "en of à?", prompt: `${s} ___ ${v}.`, accepted: [a], answerShown: `${s} ${a} ${v}.`, mode: "mc", options: ["en", "à"] });
    }
    const IMP = [["regarder", "le tableau"], ["chercher", "un stylo"], ["chanter", "cette chanson"], ["danser", "avec une amie"], ["écouter", "la musique"], ["jouer", "avec ce ballon"], ["porter", "une veste"], ["aider", "le prof"], ["continuer", "tout droit"], ["montrer", "la photo"], ["aller", "à droite"], ["téléphoner", "à un ami"]];
    const impForm = (v, who) => (v === "aller" ? (who === "tu" ? "va" : "allez") : erForm(v, who === "tu" ? "je" : "vous"));
    const negImp = (f) => (isVowelStart(f) ? `N'${f} pas` : `Ne ${f} pas`);
    const WHO = { tu: "aan één vriend(in)", plus: "aan meerdere personen", inc: "aan een onbekende volwassene" };
    function genImp(unit, level, c) {
      const [v, obj] = c ? IMP[c.i] : pick(IMP);
      const who = c ? c.who : pick(["tu", "plus", "inc"]), neg = c ? !!c.neg : Math.random() < 0.35;
      const f = impForm(v, who === "tu" ? "tu" : "vous"), other = impForm(v, who === "tu" ? "vous" : "tu");
      const mk = (x) => (neg ? negImp(x) : cap1(x)) + " " + obj + "!";
      const right = mk(f);
      const wr = [mk(other), (who === "tu" ? "Tu " + (v === "aller" ? "vas" : erForm(v, "tu")) : "Vous " + (v === "aller" ? "allez" : erForm(v, "vous"))) + " " + obj + "!", neg ? `Ne pas ${f} ${obj}!` : `${cap1(v)} ${obj}!`];
      return gq(unit, { instruction: `Geef een bevel ${WHO[who]}${neg ? " (ontkennend)" : ""}`, prompt: `${v} ${obj}`, accepted: [right], answerShown: right, mode: mcOrText(level), options: shuffle(uniq([right, ...wr])), verbForm: true });
    }
    const DU_N = [["carrefour", "du"], ["rondpoint", "du"], ["cinéma", "du"], ["tram", "du"], ["garçon", "du"], ["place", "de la"], ["rue", "de la"], ["fille", "de la"], ["radio", "de la"], ["école", "de l'"], ["enfant", "de l'"], ["ami", "de l'"], ["feux", "des"], ["élèves", "des"], ["enfants", "des"], ["garçons", "des"]];
    const DU_T = ["Le cinéma est près ___", "C'est à côté ___", "Je suis loin ___", "C'est à droite ___", "Tu arrives près ___"];
    const DU_T2 = ["Ce sont les vélos ___", "C'est le livre ___", "Je n'aime pas la couleur ___"];
    function genDu(unit, level, c) {
      const ans = c ? c.a : pick(["du", "de la", "de l'", "des"]);
      const [n] = pick(DU_N.filter((x) => x[1] === ans));
      const t = /garçon|fille|enfant|ami|élèves/.test(n) ? pick(DU_T2) : pick(DU_T);
      return gq(unit, { instruction: "Vul in: du, de la, de l' of des", prompt: `${t} ${n}.`, accepted: [ans, ans.replace("'", "")], answerShown: `${t.replace(" ___", "")} ${ans}${ans.endsWith("'") ? "" : " "}${n}.`, mode: mcOrText(level, true), options: ["du", "de la", "de l'", "des"] });
    }

    // ---- units deel B ----
    const m4 = M.M4, m5 = M.M5, m6 = M.M6;
    if (m4) {
      addVocab("M4", "m4-nw", "Kleding (zelfstandige naamwoorden)", m4.woordenschat.filter((w) => w.soort === "nw"));
      addVocab("M4", "m4-kleur", "Kleuren", m4.woordenschat.filter((w) => w.soort === "bn"));
      addVocab("M4", "m4-andere", "Werkwoorden en andere woorden (avoir, porter, aussi …)", m4.woordenschat.filter((w) => w.soort === "ww" || w.soort === "ander"));
      addVocab("M4", "m4-zinnen", "Klaar om te spreken (zinnen)", m4.zinnen, { sentence: true });
      addGram("M4", "g-kleur", "Bijvoeglijk naamwoord: kleur aanpassen (+e, +s)", genKleur, rule("M4", "adjectif"));
      addGram("M4", "g-dem", "ce, cet, cette, ces", genDem, rule("M4", "demonstratif"));
      addGram("M4", "g-avoir", "Vervoeging avoir", genAvoir, rule("M4", "avoir"));
      addGram("M4", "g-etreavoir", "être of avoir?", genEtreAvoir, { p: "B10", regel: "être: suis, es, est, sommes, êtes, sont · avoir: ai, as, a, avons, avez, ont. Leeftijd met avoir: j'ai 10 ans." });
      addGram("M4", "g-er4", "Vervoeging porter en chercher", genEr4, rule("M4", "er4"));
    }
    if (m5) {
      addVocab("M5", "m5-nw", "Personen en uiterlijk (zelfstandige naamwoorden)", m5.woordenschat.filter((w) => w.soort === "nw"));
      addVocab("M5", "m5-bn", "Bijvoeglijke naamwoorden (beau, vieux, roux …)", m5.woordenschat.filter((w) => w.soort === "bn"));
      addVocab("M5", "m5-andere", "montrer, ne … pas", m5.woordenschat.filter((w) => w.soort === "ww" || w.soort === "ander"));
      addVocab("M5", "m5-zinnen", "Klaar om te spreken (zinnen)", m5.zinnen, { sentence: true });
      addVocab("M5", "m5-extra", "Extra: woorden uit de leestekst (B14)", m5.extra_woordenschat.woorden, { page: "B14", defaultOn: false });
      addGram("M5", "g-fem", "Vrouwelijk bijvoeglijk naamwoord (+ uitzonderingen)", genFem, rule("M5", "feminin"));
      addGram("M5", "g-adjpl", "Meervoud bijvoeglijk naamwoord", genAdjPl, rule("M5", "pluriel-adj"));
      addGram("M5", "g-place", "Plaats van het bijvoeglijk naamwoord (en de/des)", genPlace, rule("M5", "place-adj"));
      addGram("M5", "g-nepas", "Ontkennend antwoorden met ne … pas", genNePas, rule("M5", "ne-pas"));
    }
    if (m6) {
      addVocab("M6", "m6-nw", "Verkeer en de weg (zelfstandige naamwoorden)", m6.woordenschat.filter((w) => w.soort === "nw"));
      addVocab("M6", "m6-weg", "Richting en plaats (à droite, près de …)", m6.woordenschat.filter((w) => w.soort === "ander" || w.soort === "bn"));
      addVocab("M6", "m6-ww", "Werkwoorden (aller, aider, arriver, continuer)", m6.woordenschat.filter((w) => w.soort === "ww"));
      addVocab("M6", "m6-rang", "Rangtelwoorden (premier … dernier)", m6.woordenschat.filter((w) => w.soort === "rang"));
      addVocab("M6", "m6-zinnen", "Klaar om te spreken (de weg vragen)", m6.zinnen, { sentence: true });
      addVocab("M6", "m6-extra", "Extra: woorden uit de leestekst (B26)", m6.extra_woordenschat.woorden, { page: "B26", defaultOn: false });
      addGram("M6", "g-aller", "Vervoeging aller", genAller, rule("M6", "aller"));
      addGram("M6", "g-ena", "en of à bij vervoersmiddelen", genEnA, rule("M6", "en-a"));
      addGram("M6", "g-imp", "De bevelvorm", genImp, rule("M6", "imperatif"));
      addGram("M6", "g-du", "du, de la, de l', des", genDu, rule("M6", "du"));
      addGram("M6", "g-neplus", "ne … plus (en ne … pas)", genNePlus, rule("M6", "ne-plus"));
      addGram("M6", "g-er6", "Vervoeging montrer, aider, arriver, continuer", genEr6, { p: "B32", regel: "Stam + uitgang: j'aide, tu aides, il aide, nous aidons, vous aidez, ils aident. je wordt j' voor een klinker." });
    }
    if (M.DB) {
      addVocab("DB", "db-zinnen", "Révision: zinnen vertalen (B41-42)", M.DB.zinnen, { sentence: true });
      addVocab("DB", "db-kunst", "Faits divers: schilderijen en schilders (B38)", M.DB.faits_divers.schilders.map((x) => ({ ...x, p: "B38" })), { page: "B38", defaultOn: false });
    }
    if (M.CO) addVocab("CO", "co-consignes", "Opdrachten in het Frans (Complétez, Barrez …)", M.CO.woordenschat);

    Object.assign(COVERAGE_B, {
      "g-kleur": () => [{ g: "m" }, { g: "f" }, { g: "m", pl: true }, { g: "f", pl: true }, { g: "f" }, { g: "m", pl: true }],
      "g-dem": () => ["ce", "ce", "cet", "cet", "cette", "cette", "ces", "ces"].map((d) => ({ d })),
      "g-avoir": () => PRONS.map((p) => ({ p })),
      "g-etreavoir": () => ETRE_AVOIR.map((_, i) => ({ i })),
      "g-er4": () => ER4.flatMap((v, i) => PRONS.filter((_, k) => k % 2 === i).map((p) => ({ v, p }))),
      "g-fem": () => ADJ.map((a) => ({ a: a.m })),
      "g-adjpl": () => [["gris", "m"], ["vieux", "m"], ["beau", "m"], ["nouveau", "m"], ["roux", "m"], ["noir", "f"], ["blanc", "f"], ["petit", "f"], ["grand", "m"], ["fort", "f"]].map(([a, g]) => ({ a, g })),
      "g-place": () => [["nouveau"], ["jeune"], ["fort"], ["bleu"], ["vieux"], ["grand", 1], ["noir", 1], ["petit", 1], ["blanc", 1], ["roux", 1]].map(([a, pl]) => ({ a: ADJ.some((x) => x.m === a) ? a : "noir", pl })),
      "g-nepas": () => NEG_PAS.map((_, i) => ({ i })),
      "g-aller": () => PRONS.map((p) => ({ p })),
      "g-ena": () => VERVOER.map((_, i) => ({ i })),
      "g-imp": () => IMP.map((_, i) => ({ i, who: ["tu", "plus", "inc"][i % 3], neg: i % 4 === 3 })),
      "g-du": () => ["du", "du", "de la", "de la", "de l'", "de l'", "des", "des"].map((a) => ({ a })),
      "g-neplus": () => NEG_PLUS.map((_, i) => ({ i })),
      "g-er6": () => ER6.flatMap((v, i) => [{ v, p: PRONS[(2 * i) % 8] }, { v, p: PRONS[(2 * i + 1) % 8] }]),
    });

    // ---------- volledige dekking per grammatica-onderdeel (eindtoets) ----------
    const COVERAGE = {
      "g-pronoms": () => [...PRONS.map((pron) => ({ pron })), ...subjectPool().map((_, subj) => ({ subj }))],
      "g-etre": () => PRONS.map((p) => ({ p })),
      "g-de": () => [...DE_CITIES.filter(isVowelStart).slice(0, 3), ...DE_CITIES.filter((x) => !isVowelStart(x)).slice(0, 3)].map((city) => ({ city })),
      "g-rekenen": () => [{}, {}, {}, {}],
      "g-vous": () => VOUS_T.map((_, i) => ({ i })),
      "g-indef": () => [...genderNouns.map((n) => ({ n })), ...shuffle(allNouns).slice(0, 3).map((n) => ({ n, pl: true }))],
      "g-pluriel": () => {
        const irr = PLURAL_NOUNS.filter((n) => PLURAL_IRR[n.noun]);
        return [...irr, ...shuffle(PLURAL_NOUNS.filter((n) => !PLURAL_IRR[n.noun])).slice(0, 4)].map((n) => ({ n }));
      },
      "g-cest": () => ["qui", "quoi", "cest", "cest", "cesont", "cesont"].map((t) => ({ t })),
      "g-aimerinf": () => INF_VERBS.map((v) => ({ v })),
      "g-def": () => ["le", "le", "la", "la", "l'", "l'", "les", "les"].map((art) => ({ art })),
      "g-au": () => ["au", "au", "à la", "à la", "à l'", "à l'", "aux", "aux"].map((ans) => ({ ans })),
      "g-aimer": () => PRONS.map((p) => ({ p })),
      "g-er": () => INF_VERBS.flatMap((v, i) => [{ v, p: PRONS[(2 * i) % 8] }, { v, p: PRONS[(2 * i + 1) % 8] }]),
    };
    Object.assign(COVERAGE, COVERAGE_B);
    units.forEach((u) => { if (u.kind === "gram") u.cases = COVERAGE[u.id]; });

    // ---------- toets samenstellen ----------
    // "Alle": elk woord/elke zin precies één keer + een vast aantal vragen per grammatica-onderdeel
    const GRAM_PER_UNIT_ALL = 6;
    function countAll(settings) {
      const sel = units.filter((u) => settings.units.includes(u.id));
      const mult = settings.dir === "both" && settings.bothDirs ? 2 : 1;
      return sel.reduce((s, u) => s + (u.kind === "vocab" ? u.items.length * mult : u.cases ? u.cases().length : GRAM_PER_UNIT_ALL), 0);
    }
    function makeAllQuiz(settings, sel) {
      const qs = [];
      for (const u of sel) {
        if (u.kind === "vocab") {
          for (const item of u.items) {
            const dirs = settings.dir === "both" ? (settings.bothDirs ? ["nl-fr", "fr-nl"] : [Math.random() < 0.5 ? "nl-fr" : "fr-nl"]) : [settings.dir];
            for (const dir of dirs) qs.push({ ...vocabQuestion(u, item, dir, settings.level), unitLabel: u.label, mission: u.mission });
          }
        } else {
          if (u.cases) {
            const seen = new Set();
            for (const c of u.cases()) {
              let q, tries = 0;
              do { q = u.gen(u, settings.level, c); } while (seen.has(q.key) && ++tries < 15);
              seen.add(q.key);
              qs.push({ ...q, unitLabel: u.label, mission: u.mission, coverage: true });
            }
            continue;
          }
          const seen = new Set();
          for (let i = 0, guard = 0; i < GRAM_PER_UNIT_ALL && guard < 200; guard++) {
            const q = u.gen(u, settings.level);
            if (seen.has(q.key)) continue;
            seen.add(q.key); i++;
            qs.push({ ...q, unitLabel: u.label, mission: u.mission });
          }
        }
      }
      qs.forEach((q) => { if (q.mode === "mc" && (!q.options || q.options.length < 2)) q.mode = "text"; });
      return settings.ordered ? qs : shuffle(qs);
    }

    function makeQuiz(settings) {
      const sel = units.filter((u) => settings.units.includes(u.id));
      if (!sel.length) return [];
      if (settings.count === "all") return makeAllQuiz(settings, sel);
      const questions = [];
      const seen = new Set();
      let guard = 0;
      // per unit een geschudde stapel items zodat woorden niet snel herhalen
      const decks = {};
      while (questions.length < settings.count && guard++ < settings.count * 40) {
        const u = sel[questions.length % sel.length === 0 ? rnd(sel.length) : rnd(sel.length)];
        let q;
        if (u.kind === "vocab") {
          if (!decks[u.id] || !decks[u.id].length) decks[u.id] = shuffle(u.items);
          const item = decks[u.id].pop();
          const dir = settings.dir === "both" ? (Math.random() < 0.5 ? "nl-fr" : "fr-nl") : settings.dir;
          q = vocabQuestion(u, item, dir, settings.level);
        } else {
          q = u.gen(u, settings.level);
        }
        if (seen.has(q.key) && guard < settings.count * 30) continue;
        seen.add(q.key);
        q.unitLabel = u.label; q.mission = u.mission;
        if (q.mode === "mc" && (!q.options || q.options.length < 2)) q.mode = "text";
        questions.push(q);
      }
      return shuffle(questions);
    }

    // foutgerichte toets: woord (unit:fr:richting) of grammatica-onderdeel (unit:prompt) opnieuw vragen
    function fromKey(key, level) {
      const i = key.indexOf(":"), u = units.find((x) => x.id === key.slice(0, i));
      if (!u) return null;
      let q;
      if (u.kind === "vocab") {
        const rest = key.slice(i + 1), j = rest.lastIndexOf(":"), fr = rest.slice(0, j), dir = rest.slice(j + 1);
        const item = u.items.find((x) => x.fr === fr);
        if (!item) return null;
        q = vocabQuestion(u, item, dir === "fr-nl" ? "fr-nl" : "nl-fr", level);
      } else q = u.gen(u, level);
      q.unitLabel = u.label; q.mission = u.mission;
      if (q.mode === "mc" && (!q.options || q.options.length < 2)) q.mode = "text";
      return q;
    }

    return { units, makeQuiz, check, countAll, fromKey };
  }

  // ---------- foutanalyse ----------
  function analyse(results, units, missionTitles) {
    const total = results.length;
    const points = results.reduce((s, r) => s + r.points, 0);
    const byUnit = {};
    for (const r of results) {
      const k = r.q.unitId;
      byUnit[k] = byUnit[k] || { label: r.q.unitLabel, mission: r.q.mission, kind: r.q.kind, page: r.q.page, rule: r.q.rule, n: 0, ok: 0 };
      byUnit[k].n++; byUnit[k].ok += r.points;
    }
    const mistakes = results.filter((r) => r.status !== "correct");
    const count = (st) => results.filter((r) => r.status === st).length;
    const c = [];
    const pct = total ? Math.round((points / total) * 100) : 0;

    if (pct >= 90) c.push({ type: "good", text: `Knap! ${pct}% juist. Deze leerstof zit goed.` });
    else if (pct >= 70) c.push({ type: "ok", text: `${pct}% juist: een goede basis, maar er zijn nog enkele werkpunten.` });
    else c.push({ type: "bad", text: `${pct}% juist: deze leerstof moet nog grondig herhaald worden.` });

    const weak = Object.values(byUnit).filter((u) => u.n >= 2 && u.ok / u.n < 0.7).sort((a, b) => a.ok / a.n - b.ok / b.n);
    for (const u of weak.slice(0, 4))
      c.push({ type: "bad", text: `Werkpunt: <b>${u.label}</b> <small>(${u.mission})</small> (${Math.round((u.ok / u.n) * 100)}%). Herhaal p.${u.page}${u.rule ? ` — ${u.rule}` : ""}` });
    const strong = Object.values(byUnit).filter((u) => u.n >= 2 && u.ok === u.n);
    if (strong.length) c.push({ type: "good", text: `Foutloos: ${strong.map((u) => u.label).join(", ")}.` });

    const acc = count("accent");
    if (acc >= 2) c.push({ type: "ok", text: `${acc}× een accent vergeten of verkeerd (é, è, ê, à, ç…). De woorden ken je, let op de schrijfwijze.` });
    const art = count("article");
    if (art >= 1) c.push({ type: "bad", text: `${art}× het juiste woord, maar het verkeerde lidwoord. Leer elk naamwoord samen met un/une (p.19): dan ken je ook het geslacht.` });
    const sp = count("spelling");
    if (sp >= 2) c.push({ type: "ok", text: `${sp}× bijna juist (één letter fout). Schrijf deze woorden een paar keer over.` });

    const verbErr = mistakes.filter((r) => r.q.verbForm).length;
    if (verbErr >= 2) c.push({ type: "bad", text: `${verbErr} fouten bij werkwoordsvormen. Tip: stam + uitgang (-e, -es, -e, -ons, -ez, -ent). être is onregelmatig: suis, es, est, sommes, êtes, sont.` });

    const dirStat = (d) => { const rs = results.filter((r) => r.q.direction === d); return rs.length ? { n: rs.length, ok: rs.reduce((s, r) => s + r.points, 0) } : null; };
    const nf = dirStat("nl-fr"), fn = dirStat("fr-nl");
    if (nf && fn && nf.n >= 3 && fn.n >= 3) {
      const a = nf.ok / nf.n, b = fn.ok / fn.n;
      if (b - a > 0.2) c.push({ type: "ok", text: `Frans → Nederlands lukt beter (${Math.round(b * 100)}%) dan Nederlands → Frans (${Math.round(a * 100)}%). Je herkent de woorden, maar kan ze nog niet zelf schrijven. Oefen extra in de richting NL → FR.` });
      else if (a - b > 0.2) c.push({ type: "ok", text: `Nederlands → Frans lukt beter dan Frans → Nederlands. Lees de Franse woorden hardop en vertaal ze.` });
    }
    const typed = results.filter((r) => r.q.mode === "text"), mc = results.filter((r) => r.q.mode === "mc");
    if (typed.length >= 4 && mc.length >= 4) {
      const t = typed.reduce((s, r) => s + r.points, 0) / typed.length, m = mc.reduce((s, r) => s + r.points, 0) / mc.length;
      if (m >= 0.6 && m - t > 0.25) c.push({ type: "ok", text: `Meerkeuze gaat vlot (${Math.round(m * 100)}%), zelf typen minder (${Math.round(t * 100)}%). Volgende stap: oefen op 'Moeilijk'.` });
    }
    if (!mistakes.length) c.push({ type: "good", text: "Geen enkele fout. Probeer eens een hoger niveau of meer vragen." });

    return { total, points, pct, byUnit, mistakes, conclusions: c };
  }


  // ============================================================
  // Aansluiting op de gedeelde app (zie js/core/vakken.js)
  // ============================================================
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const course = Vakken.inhoud("frans-5a");
  const eng = build(course);
  const GROUPS = course.missions.map((m) => ({
    id: m.id, short: m.id,
    titel: m.id.startsWith("M") ? `Thema ${m.id.slice(1)} – ${m.titel}` : m.titel,
    p: m.paginas || "",
  }));
  const missionTitle = Object.fromEntries(course.missions.map((m) => [m.id, m.titel]));

  // vraag uit de oude engine → gedeeld vraagformaat
  function adapt(q) {
    const opts = (q.options || []).map((o) => ({ v: o, html: esc(o) }));
    const acc = q.accepted.map(norm);
    const right = opts.find((o) => acc.includes(norm(o.v)));
    return Object.assign(q, {
      unit: q.unitId, group: q.mission,
      instruction: esc(q.instruction), prompt: esc(q.prompt), rule: esc(q.rule),
      answerShown: esc(q.answerShown), itemLabel: `${q.prompt} → ${q.answerShown}`,
      options: opts, answer: right ? right.v : null,
      mode: q.mode === "mc" && !right ? "text" : q.mode,
    });
  }
  const TAGS = {
    accent: { title: "Accenten", short: "accent", advice: "Let op é, è, ê, à, ç… Je kent het woord, schrijf het nauwkeurig.", page: "" },
    article: { title: "Lidwoord / geslacht", short: "lidwoord", advice: "Leer elk naamwoord samen met un/une: dan ken je ook het geslacht.", page: "19" },
    spelling: { title: "Bijna juist (één letter)", short: "spelling", advice: "Schrijf deze woorden een paar keer over.", page: "" },
    werkwoord: { title: "Werkwoordsvormen", short: "werkwoord", advice: "Stam + uitgang (-e, -es, -e, -ons, -ez, -ent). être is onregelmatig: suis, es, est, sommes, êtes, sont.", page: "8, 34" },
    vertaling: { title: "Woordenschat", short: "woord", advice: "Herhaal de woordenlijst van dit thema: lees, dek af, schrijf.", page: "" },
    fout: { title: "Fout", short: "fout", advice: "", page: "" },
  };

  // KAARTEN (studiemodule): per woord eerst FR → NL, dan NL → FR
  const g5 = (fr) => (/^(un|le)\s/i.test(fr) ? "m" : /^(une|la)\s/i.test(fr) ? "f" : "");
  function kaarten(s) {
    const sel = s && Array.isArray(s.units) ? s.units : null;
    const dir = (s && s.dir) || "both", dirs = dir === "both" ? ["fr-nl", "nl-fr"] : [dir];
    const out = [];
    eng.units.filter((u) => u.kind === "vocab" && (sel ? sel.includes(u.id) : true)).forEach((u) => u.items.forEach((it) => {
      const g = it.soort === "nw" ? g5(it.fr) : "", k = u.id + ":" + it.fr + ":";
      dirs.forEach((d) => out.push(d === "fr-nl"
        ? { key: k + "fr-nl", unit: u.id, soort: "FR ➔ NL", ask: "Wat betekent dit?", front: esc(it.fr), g, back: esc(it.nl), tip: it.hint_fr ? esc(it.hint_fr) : "", page: it.p || u.page, label: `${it.fr} = ${it.nl}`, lang: "fr" }
        : { key: k + "nl-fr", unit: u.id, soort: "NL ➔ FR", ask: it.soort === "nw" ? "Hoe zeg je dit in het Frans (met un/une)?" : "Hoe zeg je dit in het Frans?", front: esc(it.nl), back: esc(it.fr), backG: g, tip: it.hint_nl ? esc(it.hint_nl) : "", page: it.p || u.page, label: `${it.nl} = ${it.fr}`, lang: "fr", na: dirs.length > 1 ? k + "fr-nl" : undefined }));
    }));
    return out;
  }

  Vakken.register({
    id: "frans-5a", vak: "Frans", icon: "🇫🇷", theme: "rose",
    titel: "Deel A en B – thema 1-6 + herhaling", klas: "5de leerjaar", bron: course.cursus.replace(/\s*\(.*\)$/, ""),
    groups: GROUPS,
    units: eng.units.map((u) => ({ id: u.id, group: u.mission, label: u.label, page: u.page, kind: u.kind, defaultOn: u.defaultOn })),
    kinds: { vocab: "Woordenschat", gram: "Grammatica" },
    quick: [
      { label: "Alles", select: (u) => u.defaultOn !== false },
      { label: "📚 Enkel woordenschat", select: (u) => u.kind === "vocab" && u.defaultOn !== false },
      { label: "🧩 Enkel grammatica", select: (u) => u.kind === "gram" && u.defaultOn !== false },
      { label: "📘 Deel A (thema 1-3)", select: (u) => ["M1", "M2", "M3", "DA"].includes(u.group) && u.defaultOn !== false },
      { label: "📗 Deel B (thema 4-6)", select: (u) => ["M4", "M5", "M6", "DB"].includes(u.group) && u.defaultOn !== false },
      { label: "👕 Thema 4", select: (u) => u.group === "M4" && u.defaultOn !== false },
      { label: "🙋 Thema 5", select: (u) => u.group === "M5" && u.defaultOn !== false },
      { label: "🚦 Thema 6", select: (u) => u.group === "M6" && u.defaultOn !== false },
      { label: "🗣️ Consignes", select: (u) => u.group === "CO" },
    ],
    settings: [
      { key: "dir", label: 'Richting <span class="muted">(woordenschat)</span>', type: "radio", default: "both",
        options: [{ v: "nl-fr", label: "NL ➔ FR" }, { v: "fr-nl", label: "FR ➔ NL" }, { v: "both", label: "Beide" }] },
      { key: "bothDirs", type: "checkbox", default: false, label: "Elk woord in <b>beide</b> richtingen vragen (NL ➔ FR én FR ➔ NL)", showIf: (s) => s.dir === "both" },
    ],
    levels: {
      easy: { title: "🙂 Makkelijk", desc: "alles meerkeuze" },
      normal: { title: "💪 Normaal", desc: "meerkeuze + typen, accentfout telt nog als goed" },
      hard: { title: "🔥 Moeilijk", desc: "alles typen, accent en lidwoord moeten juist zijn" },
    },
    allInfo: "<b>Eindtoets-modus:</b> elk gekozen woord en elke zin komt precies één keer aan bod, plus een vaste lijst gevallen per grammatica-onderdeel.",
    keyboard: ["é", "è", "ê", "à", "â", "ç", "ù", "û", "ô", "î", "ë", "ï", "'"],
    keyboardLabel: "Klik om accenten in te voegen:",
    statusText: { accent: "Bijna: let op het accent.", article: "Het woord is juist, maar het lidwoord niet.", spelling: "Bijna: één letter fout." },
    tags: TAGS,
    makeQuiz: (s) => eng.makeQuiz(s).map(adapt),
    countAll: (s) => eng.countAll(s),
    fromKey: (k, level) => { const q = eng.fromKey(k, level); return q ? adapt(q) : null; },
    kaarten, kaartUnits: eng.units.filter((u) => u.kind === "vocab").map((u) => u.id),
    woord(key) { const i = key.indexOf(":"), u = eng.units.find((x) => x.id === key.slice(0, i) && x.kind === "vocab"); if (!u) return null; const rest = key.slice(i + 1), j = rest.lastIndexOf(":"), fr = rest.slice(0, j), dir = rest.slice(j + 1);
      if (!/^(nl-fr|fr-nl)$/.test(dir)) return null; const it = u.items.find((x) => x.fr === fr); return it ? { id: `${u.id}:${fr}`, label: `${it.fr} = ${it.nl}` } : null; },
    woordKeys: (id) => [`${id}:nl-fr`],
    check(given, q, level) {
      const r = check(given, q, level);
      if (r.status === "accent" && level === "hard") r.strictNote = "(op 'Moeilijk' telt een accentfout als fout)";
      if (r.status === "wrong") r.tag = q.verbForm ? "werkwoord" : q.kind === "vocab" ? "vertaling" : "fout";
      else if (r.status !== "correct") r.tag = r.status;
      return r;
    },
    conclusions: (results) => analyse(results, eng.units, missionTitle).conclusions,
  });
})();
