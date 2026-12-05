// ============================================================
// VAK – Latijn 2de middelbaar: woordenschat + woordvorming + herkennen
// Afspraken (op vraag van de ouder):
//   - nooit vertalen van Nederlands naar Latijn, enkel Latijn → Nederlands
//   - de middenkolom (genitief/geslacht, vormen, stamtijden) wordt apart geoefend
//   - de leerling kiest zelf "van nr. … tot nr. …" (geldt voor alle woordvragen)
//   - grammatica: woordvorming, verbuiging, geslacht, vervoeging, + datief
// De woorden en teksten staan in inhoud.js.
// ============================================================
(function () {
  "use strict";
  const I = Vakken.inhoud("latijn-2");
  const { WOORDEN, ACHTERVOEGSELS, VOORVOEGSELS, DEKL_NAAM, DEKL_REGEL, VERV_NAAM, GS_NAAM, TAGS, CAPITA } = I;

  // ---------- hulpfuncties ----------
  const rnd = (n) => Math.floor(Math.random() * n);
  const pick = (a) => a[rnd(a.length)];
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const uniq = (arr) => [...new Set(arr)];
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const noMacron = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").normalize("NFC");
  const norm = (s) => String(s ?? "").toLowerCase().replace(/[’‘`´]/g, "'").replace(/[.!?:"()…]/g, " ").replace(/\s+/g, " ").trim();
  const lev = (a, b) => {
    if (Math.abs(a.length - b.length) > 2) return 3;
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  };
  const head = (la) => la.split(/,|\s\+|\sof\s/)[0].trim();            // "crēdere, ~ō + dat." → "crēdere"
  const typed = (level, p = 0.6) => (level === "easy" ? false : level === "hard" || Vakken.vast ? true : Math.random() < p);
  const nOpts = (level) => (level === "easy" ? 3 : 4);
  const NUMS = WOORDEN.map((w) => w.nr);
  const MIN = Math.min(...NUMS), MAX = Math.max(...NUMS);
  const SECTIES = uniq(WOORDEN.map((w) => w.sec)).map((sec) => { const n = WOORDEN.filter((w) => w.sec === sec).map((w) => w.nr); return { sec, v: [Math.min(...n), Math.max(...n)] }; });
  // snelkeuzes per caput (de paragrafen kan je met de nummers kiezen)
  const CAPS = uniq(WOORDEN.map((w) => w.sec.split(".")[0])).map((c) => { const n = WOORDEN.filter((w) => w.sec.split(".")[0] === c).map((w) => w.nr); return { c, naam: (CAPITA || {})[c] || "", v: [Math.min(...n), Math.max(...n)] }; });
  // woordsoorten: nw (substantieven), bn (adjectieven), ww (werkwoorden), rest (alle andere woorden)
  const soortGroep = (w) => (w.soort === "nw" || w.soort === "bn" || w.soort === "ww" ? w.soort : "rest");
  const soortOk = (s, w) => !s || !Array.isArray(s.woordsoorten) || s.woordsoorten.includes(soortGroep(w));
  const inRange = (s) => { const r = s.bereik || [MIN, MAX]; return WOORDEN.filter((w) => w.nr >= r[0] && w.nr <= r[1] && (s.welke !== "vet" || w.vet) && soortOk(s, w)); };
  const show = (w) => `${esc(w.la)}${w.mid ? `<span class="midcol">${esc(w.mid)}</span>` : ""}`;

  // ---------- vertaling Latijn → Nederlands ----------
  function nlVariants(nl) {
    const out = [];
    nl.split(/;|,/).map((x) => x.trim()).filter(Boolean).forEach((p) => {
      const forms = p.includes("(") ? [p.replace(/\(([^)]*)\)/g, "$1"), p.replace(/\s*\([^)]*\)\s*/g, " ")] : [p];
      // "zegt hij/zij" → ook "zegt hij", "zegt zij"
      const sl = []; forms.forEach((f) => { const m = f.match(/^(.*?)(\S+)\/(\S+)(.*)$/); if (m) sl.push(m[1] + m[2] + m[4], m[1] + m[3] + m[4], f.replace("/", " ")); });
      forms.push(...sl);
      forms.forEach((f) => { f = norm(f); out.push(f, f.replace(/^(de|het|een)\s+/, ""), f.replace(/^zich\s+/, "")); });
    });
    return uniq(out.filter(Boolean));
  }
  // komma's, puntkomma's, schuine strepen en "of" tussen betekenissen zijn nooit verplicht:
  // "bewaren redden" = "bewaren; redden"
  function checkNl(given, q) {
    const clean = norm(given).replace(/[;,/]+/g, " ").replace(/\s+/g, " ").trim();
    if (!clean) return { status: "wrong", tag: "betekenis" };
    const ok = (seg) => q.accepted.includes(seg) || q.accepted.includes(seg.replace(/^(de|het|een)\s+/, ""));
    // 1. elk expliciet gescheiden deel of het geheel
    const parts = norm(given).split(/\s*[;,/]\s*|\s+of\s+/).map((x) => x.trim()).filter(Boolean);
    if (ok(clean) || parts.some(ok)) return { status: "correct" };
    // 2. zonder leestekens: kan de zin opgesplitst worden in aanvaarde betekenissen (eventueel met "of")?
    const w = clean.split(" ").filter((x) => x !== "of");
    const dp = [true];
    for (let i = 1; i <= w.length; i++) { dp[i] = false; for (let j = 0; j < i && !dp[i]; j++) if (dp[j] && ok(w.slice(j, i).join(" "))) dp[i] = true; }
    if (dp[w.length]) return { status: "correct" };
    const cand = [...parts, clean];
    if (cand.some((p) => q.accepted.some((a) => a.length > 4 && lev(a, p.replace(/^(de|het|een)\s+/, "")) <= 1))) return { status: "spelling", tag: "spelling" };
    return { status: "wrong", tag: "betekenis" };
  }

  // ---------- middenkolom ----------
  // verwachte delen per woord: [{ label, forms:[…aanvaarde vormen met lengtetekens] }]
  // middenkolom werkwoorden: perfectum(stam) en/of supinum (participiumstam) – instelling midWW
  const midDelen = (s) => (s && Array.isArray(s.midWW) ? s.midWW : ["perf", "sup"]);
  function midSpec(w, s) {
    const m = w.mid;
    if (!m || /^\(/.test(m)) return null;
    if (w.soort === "nw") {
      const [gen, gsRaw] = m.split(",").map((x) => x.trim());
      const g = gsRaw && gsRaw.match(/^(m|v|o)\./);
      if (/geen/.test(gen)) return null;
      const spec = { kind: "nw", gen, gs: g ? g[1] : null };
      spec.prompt = `Geef de genitief${w.mv ? " (meervoud)" : ""}${spec.gs ? " én het geslacht (m., v. of o.)" : ""}`;
      return spec;
    }
    if (w.soort === "bn") {
      if (/;\s*\S/.test(m)) return { kind: "bn3", gen: m.split(";")[1].trim(), prompt: "Geef de genitief (m., v. en o. zijn in de nominatief gelijk)" };
      if (/^~ae, ~a$/.test(m)) { const st = head(w.la).replace(/ī$/, ""); return { kind: "bn", f: st + "ae", n: st + "a", sf: "ae", sn: "a", prompt: "Geef de vrouwelijke en onzijdige vorm (meervoud, middenkolom)" }; }
      if (!m.startsWith("~")) { const [f, n] = m.split(",").map((x) => x.trim().replace(/;$/, "")); return { kind: "bn", f, n, prompt: "Geef de vrouwelijke en onzijdige vorm (middenkolom)" }; }
      const stem = head(w.la).replace(/us$/, "");
      return { kind: "bn", f: stem + "a", n: stem + "um", prompt: "Geef de vrouwelijke en onzijdige vorm (middenkolom)" };
    }
    if (w.soort === "ww" && /\bsum$/.test(m)) return midDelen(s).length ? { kind: "dep", perf: m, prompt: "Geef het perfectum (middenkolom)" } : null;
    if (w.soort === "ww") {
      const [perf, sup0] = m.split(",").map((x) => x.trim()), sup = sup0 === "-" || !sup0 ? null : sup0, D = midDelen(s);
      if (D.includes("perf") && D.includes("sup")) return { kind: "ww", part: "both", perf, sup, ans: m, prompt: sup ? "Geef het perfectum en het supinum (middenkolom)" : "Geef het perfectum (middenkolom; dit werkwoord heeft geen supinum)" };
      if (D.includes("perf")) return { kind: "ww", part: "perf", perf, sup: null, ans: perf, prompt: "Geef enkel het perfectum (middenkolom, perfectumstam + ī)" };
      if (D.includes("sup") && sup) return { kind: "ww", part: "sup", perf: null, sup, ans: sup, prompt: "Geef enkel het supinum (middenkolom, participiumstam + um)" };
      return null;
    }
    return null;
  }
  const tokens = (s) => String(s ?? "").toLowerCase().replace(/[~]/g, " ").replace(/[,;/]/g, " ").split(/\s+/).map((t) => t.replace(/^-+|\.+$/g, "")).filter(Boolean);
  // vergelijk één token met een verwachte vorm: "ok" | "macron" | "spelling" | null
  // een gewone i (met punt) in plaats van ī telt altijd als juist, ook op moeilijk
  const iEq = (x) => x.replace(/[īíìïî]/g, "i");
  function cmpTok(t, exp) {
    if (!t) return null;
    t = iEq(t); exp = iEq(exp.toLowerCase());
    if (t === exp) return "ok";
    if (noMacron(t) === noMacron(exp)) return "macron";
    if (exp.length > 4 && lev(noMacron(t), noMacron(exp)) <= 1) return "spelling";
    return null;
  }
  const worst = (rs) => (rs.includes(null) ? null : rs.includes("spelling") ? "spelling" : rs.includes("macron") ? "macron" : "ok");
  function checkMid(given, q, level) {
    const sp = q.spec, t = tokens(given).filter((x) => x !== "-");
    let res, partial = null;
    if (sp.kind === "nw") {
      const gsTok = t.find((x) => /^(m|v|o|f|n|mannelijk|vrouwelijk|onzijdig)$/.test(x));
      const g = cmpTok(t.filter((x) => x !== gsTok)[0], sp.gen);
      if (!g) return { status: "wrong", tag: "middenkolom" };
      res = g;
      if (sp.gs) {
        const map = { f: "v", n: "o", mannelijk: "m", vrouwelijk: "v", onzijdig: "o" };
        const gs = gsTok ? map[gsTok] || gsTok : null;
        if (gs && gs !== sp.gs) return { status: "wrong", tag: "geslacht", note: "De genitief is juist, maar het geslacht niet." };
        if (!gs) partial = "Genitief juist, maar het geslacht ontbreekt.";
      }
    } else if (sp.kind === "bn") {
      const ok = (a, b) => worst([cmpTok(a, sp.f) || cmpTok(a, sp.sf || "a"), cmpTok(b, sp.n) || cmpTok(b, sp.sn || "um")]);
      res = ok(t[0], t[1]);
      if (!res) return { status: "wrong", tag: "middenkolom" };
    } else if (sp.kind === "dep") {
      const exp = tokens(sp.perf);
      res = worst(exp.map((e, i) => cmpTok(t[i], e)));
      if (!res) return { status: "wrong", tag: "middenkolom" };
    } else if (sp.kind === "bn3") {
      res = cmpTok(t[t.length - 1], sp.gen);
      if (!res) return { status: "wrong", tag: "middenkolom" };
    } else if (sp.part === "perf" || sp.part === "sup") {
      res = cmpTok(t[0], sp.part === "perf" ? sp.perf : sp.sup);
      if (!res) return { status: "wrong", tag: "middenkolom" };
    } else {
      const p = cmpTok(t[0], sp.perf), s = sp.sup ? cmpTok(t[1], sp.sup) : "ok";
      if (!p && s && sp.sup) return { status: "wrong", tag: "middenkolom", note: "Het supinum is juist, het perfectum niet." };
      if (p && !s) return { status: "wrong", tag: "middenkolom", note: t[1] ? "Het perfectum is juist, het supinum niet." : "Het perfectum is juist, maar het supinum ontbreekt." };
      res = worst([p, s]);
      if (!res) return { status: "wrong", tag: "middenkolom" };
    }
    if (res === "spelling") return { status: "spelling", tag: "spelling" };
    if (partial) return { status: "partial", tag: "geslacht", note: partial };
    // ontbrekende of verkeerde lengtetekens zijn nooit fout (op geen enkel niveau); we tonen enkel de schrijfwijze
    if (res === "macron") return { status: "correct", note: `Met lengtetekens: ${(q.spec && q.spec.ans) || q.answerShown.replace(/&amp;/g, "&")}` };
    return { status: "correct" };
  }
  // geloofwaardige foute middenkolommen voor meerkeuze
  function midDistractors(w, sp) {
    const out = [];
    if (sp.kind === "nw") {
      const st = sp.gen.replace(/(ae|ī|is|ūs|ōrum)$/, "");
      const ends = w.mv ? ["ārum", "ōrum", "um", "uum"] : ["ae", "ī", "is", "ūs"];
      ends.forEach((e) => out.push(st + e + (sp.gs ? ", " + sp.gs + "." : "")));
      if (sp.gs) ["m", "v", "o"].filter((g) => g !== sp.gs).forEach((g) => out.push(`${sp.gen}, ${g}.`));
    } else if (sp.kind === "bn") out.push("~is, ~e", "~a, ~ō", "~ī, ~ae", "~ae, ~ī");
    else if (sp.kind === "bn3") out.push("~, ~; fēlīcī", "~a, ~um", "~, ~; fēlīcae");
    else if (sp.kind === "dep") { const st = sp.perf.replace(/(ātus|itus|tus|sus|us) sum$/, ""); out.push(st + "ātus sum", st + "itus sum", st + "sus sum", st + "tus est"); out.push(...shuffle(WOORDEN.filter((x) => x.dep && x.mid && x !== w)).slice(0, 2).map((x) => x.mid)); }
    else {
      const stem = head(w.la).replace(/(āre|ēre|ere|īre|esse|re)$/, "");
      ["āvī, ātum", "uī, itum", "sī, sum", "xī, ctum"].forEach((e) => out.push(stem + e.split(", ")[0] + ", " + stem + e.split(", ")[1]));
      const others = WOORDEN.filter((x) => x.soort === "ww" && x.mid && x !== w);
      out.push(...shuffle(others).slice(0, 2).map((x) => x.mid));
      if (sp.sup) out.push(`${sp.perf}, ${sp.sup.replace(/um$/, "us")}`);
    }
    return uniq(out).filter((x) => noMacron(x) !== noMacron(w.mid));
  }

  // ---------- vorm herkennen (middenkolom → woord) ----------
  function recogForms(w, s) {
    const sp = midSpec(w, s);
    if (!sp) return [];
    if (sp.kind === "nw") return noMacron(sp.gen) !== noMacron(head(w.la)) ? [{ f: sp.gen, wat: w.mv ? "de genitief meervoud" : "de genitief" }] : [];
    if (sp.kind === "ww") return [...(sp.perf ? [{ f: sp.perf, wat: "het perfectum" }] : []), ...(sp.sup ? [{ f: sp.sup, wat: "het supinum" }] : [])];
    if (sp.kind === "dep") return [{ f: sp.perf, wat: "het perfectum" }];
    return [];
  }

  // ============================================================
  // ONDERDELEN
  // ============================================================
  const UNITS = [];
  const unit = (u) => { UNITS.push(u); return u; };
  const base = (u, o) => Object.assign({ unit: u.id, unitLabel: u.label, group: u.group, page: u.page, rule: u.rule }, o);

  // 1. vertalen Latijn → Nederlands
  unit({
    id: "vertalen", group: "W", label: "Vertalen: Latijn → Nederlands", page: "woordenlijst",
    rule: "Leer per woord de Nederlandse betekenis(sen). Eén juiste betekenis volstaat.",
    items: (s) => inRange(s),
    gen(level, w, s) {
      const q = base(this, {
        instruction: "Vertaal naar het Nederlands", prompt: esc(w.la), promptClass: "latin",
        hint: level !== "hard" && w.afl ? `denk aan: ${w.afl}` : "", page: `§${w.sec} · nr. ${w.nr}`,
        answerShown: esc(w.nl), accepted: nlVariants(w.nl), key: `vertalen:${w.nr}`, itemLabel: `${w.nr}. ${w.la} → ${w.nl}`, nr: w.nr,
      });
      if (typed(level, 0.6)) return Object.assign(q, { mode: "text", lang: "nl", noKeyboard: true });
      const pool = shuffle(inRange(s).length >= 6 ? inRange(s) : WOORDEN).filter((x) => x.nl !== w.nl);
      const same = pool.filter((x) => x.soort === w.soort), other = pool.filter((x) => x.soort !== w.soort);
      const opts = shuffle([w.nl, ...uniq([...same, ...other].map((x) => x.nl)).slice(0, nOpts(level))]);
      return Object.assign(q, { mode: "mc", options: opts.map((o) => ({ v: o, html: esc(o) })), answer: w.nl });
    },
  });

  // 2. middenkolom aanvullen
  unit({
    id: "midden", group: "W", label: "Middenkolom: genitief, vormen, stamtijden", page: "woordenlijst",
    rule: "Naamwoord: genitief (+ geslacht bij de 3e verbuiging). Bijvoeglijk naamwoord: vrouwelijke en onzijdige vorm. Werkwoord: perfectum en supinum. Onveranderlijk woord: de woordsoort.",
    items: (s) => inRange(s).filter((w) => w.mid && (/^\(/.test(w.mid) || midSpec(w, s))),
    gen(level, w, s) {
      const common = { prompt: show({ la: w.la }), promptClass: "latin", page: `§${w.sec} · nr. ${w.nr}`, key: `midden:${w.nr}`, itemLabel: `${w.nr}. ${w.la} – ${w.mid}`, nr: w.nr };
      if (/^\(/.test(w.mid)) { // onveranderlijk woord: woordsoort
        const opts = ["(bijwoord)", "(ondersch. voegw.)", "(nevensch. voegw.)", "(voorzetsel)"];
        return base(this, { ...common, mode: "mc", instruction: "Wat staat er in de middenkolom (welke woordsoort)?", options: shuffle(uniq([w.mid, ...opts]).slice(0, 4)).map((o) => ({ v: o, html: esc(o) })), answer: w.mid, answerShown: esc(w.mid), tag: "woordsoort" });
      }
      const sp = midSpec(w, s), ans = sp.ans || w.mid;
      const q = base(this, { ...common, instruction: sp.prompt, spec: sp, answerShown: esc(ans) + (ans !== w.mid ? ` <small>(middenkolom: ${esc(w.mid)})</small>` : "") });
      if (typed(level, 0.6)) return Object.assign(q, { mode: "text", lang: "la", short: false, check: "mid" });
      let dis = midDistractors(w, sp);
      if (sp.part === "perf" || sp.part === "sup") dis = uniq(dis.map((x) => (x.split(",")[sp.part === "perf" ? 0 : 1] || "").trim())).filter((x) => x && noMacron(x) !== noMacron(ans) && x !== "-");
      const opts = shuffle([ans, ...shuffle(dis).slice(0, nOpts(level))]);
      return Object.assign(q, { mode: "mc", options: opts.map((o) => ({ v: o, html: esc(o) })), answer: ans, tag: "middenkolom" });
    },
  });
  // 3. vorm herkennen (middenkolom → woord)
  unit({
    id: "herkennen", group: "W", label: "Vorm herkennen: van welk woord?", page: "woordenlijst",
    rule: "Leer de middenkolom zo dat je ook in een tekst herkent van welk woord een vorm komt (bv. attulī → afferre).",
    items: (s) => inRange(s).filter((w) => recogForms(w, s).length),
    gen(level, w, s) {
      const f = pick(recogForms(w, s)), ans = head(w.la);
      const q = base(this, {
        instruction: `Van welk woord is dit ${f.wat}? Geef de eerste kolom (het woord zoals in de woordenlijst).`,
        prompt: esc(f.f), promptClass: "latin", page: `§${w.sec} · nr. ${w.nr}`, answerShown: esc(w.la) + " – " + esc(w.nl),
        key: `herkennen:${w.nr}`, itemLabel: `${w.nr}. ${f.f} → ${w.la}`, nr: w.nr, target: ans,
      });
      if (typed(level, 0.5)) return Object.assign(q, { mode: "text", lang: "la", check: "lemma" });
      const pool = uniq(shuffle(WOORDEN.filter((x) => x.soort === w.soort && head(x.la) !== ans)).map((x) => head(x.la)));
      const opts = shuffle([ans, ...pool.slice(0, nOpts(level))]);
      return Object.assign(q, { mode: "mc", options: opts.map((o) => ({ v: o, html: esc(o) })), answer: ans, tag: "middenkolom" });
    },
  });

  // 4. woordvorming: achtervoegsels
  const SFX_ITEMS = [
    ...ACHTERVOEGSELS.map((g) => ({ t: "duidt", g })),
    ...ACHTERVOEGSELS.flatMap((g) => g.woorden.map((w) => ({ t: "woord", g, w }))),
  ];
  unit({
    id: "achtervoegsels", group: "G", label: "Woordvorming: achtervoegsels -tor, -or, -ium", page: "kader woordvorming",
    rule: "-tor / -sor = de persoon die handelt (scrīptor = de schrijver); -or = de handeling (amor = de liefde); -ium = het resultaat van de handeling (aedificium = het gebouw).",
    items: () => SFX_ITEMS, noRange: true,
    gen(level, it) {
      if (it.t === "duidt") {
        const all = ACHTERVOEGSELS.map((g) => g.duidt);
        return base(this, { mode: "mc", instruction: "Wat duidt dit achtervoegsel aan?", prompt: esc(it.g.sfx), promptClass: "latin", options: shuffle(all).map((o) => ({ v: o, html: esc(o) })), answer: it.g.duidt, answerShown: esc(it.g.duidt), tag: "woordvorming", key: `sfx:${it.g.sfx}`, itemLabel: `achtervoegsel ${it.g.sfx}` });
      }
      const [ww, wwNl, afg, afgNl] = it.w, first = afgNl.split(";")[0].trim();
      const q = base(this, {
        instruction: `Het woord komt van <b>${esc(ww)}</b> (${esc(wwNl)}). Wat betekent het?`, prompt: esc(afg), promptClass: "latin",
        answerShown: esc(afgNl), accepted: nlVariants(afgNl), key: `sfx:${afg}`, itemLabel: `${afg} (← ${head(ww)}) = ${first}`, tag: "woordvorming",
      });
      if (typed(level, 0.5)) return Object.assign(q, { mode: "text", lang: "nl", noKeyboard: true });
      const others = uniq(shuffle(ACHTERVOEGSELS.flatMap((g) => g.woorden).filter((x) => x !== it.w)).map((x) => x[3].split(";")[0].trim()));
      const opts = shuffle([first, ...others.slice(0, nOpts(level))]);
      return Object.assign(q, { mode: "mc", options: opts.map((o) => ({ v: o, html: esc(o) })), answer: first });
    },
  });

  // 5. woordvorming: voorvoegsels
  const VV_ALL = ["naar; (tot) bij", "weg van", "over", "uit", "in; binnen", "samen met"];
  unit({
    id: "voorvoegsels", group: "G", label: "Woordvorming: voorvoegsels ad-, ab-, trāns-", page: "kader woordvorming",
    rule: "ad- = naar; (tot) bij · ab- = weg van · trā(ns)- = over. Let op: ad- en ab- veranderen soms van vorm (afferre, attulī, allātum ← ad-; auferre, āmittere ← ab-).",
    items: (s) => inRange(s).filter((w) => w.vv),
    gen(level, w) {
      const V = VOORVOEGSELS[w.vv], h = head(w.la);
      const hidden = !noMacron(h).startsWith(noMacron(V.vorm.replace(/[()-]/g, "").slice(0, 2))) || /^(af|au|ā|trād)/.test(h);
      if (hidden || Math.random() < 0.35) {
        const opts = ["ad-", "ab-", "trā(ns)-", "ex-", "in-"];
        return base(this, { mode: "mc", instruction: "Welk voorvoegsel zit in dit werkwoord?", prompt: esc(w.la), promptClass: "latin", page: `§${w.sec} · nr. ${w.nr}`,
          options: shuffle([V.vorm, ...shuffle(opts.filter((o) => o !== V.vorm)).slice(0, nOpts(level))]).map((o) => ({ v: o, html: esc(o) })), answer: V.vorm,
          answerShown: `${esc(V.vorm)} (${esc(V.betekenis)})`, tag: "woordvorming", key: `vv:${w.nr}`, itemLabel: `${w.nr}. ${h}: voorvoegsel`, nr: w.nr });
      }
      return base(this, { mode: "mc", instruction: `Wat betekent het voorvoegsel <b>${esc(V.vorm)}</b> in dit werkwoord?`, prompt: `${esc(w.la)} <small>= ${esc(w.nl)}</small>`, promptClass: "latin", page: `§${w.sec} · nr. ${w.nr}`,
        options: shuffle([V.betekenis, ...shuffle(VV_ALL.filter((o) => o !== V.betekenis)).slice(0, nOpts(level))]).map((o) => ({ v: o, html: esc(o) })), answer: V.betekenis,
        answerShown: esc(V.betekenis), tag: "woordvorming", key: `vv:${w.nr}`, itemLabel: `${w.nr}. ${h}: betekenis ${V.vorm}`, nr: w.nr });
    },
  });

  // 7. geslacht
  unit({
    id: "geslacht", group: "G", label: "Geslacht van zelfstandige naamwoorden", page: "woordenlijst",
    rule: "1e klasse: -a, -ae (rosa) meestal vrouwelijk, -us/-er, -ī (avus) mannelijk, -um, -ī (dōnum) onzijdig · 2e klasse: leer het geslacht uit de middenkolom (m., v., o.) · 3e klasse: -us, -ūs (fructus) meestal mannelijk (manus en domus: vrouwelijk), -ēs, -eī (rēs) vrouwelijk (diēs: m. en v.).",
    items: (s) => inRange(s).filter((w) => w.soort === "nw" && w.gs),
    gen(level, w) {
      const gen = w.mid.split(",")[0];
      return base(this, { mode: "mc", instruction: "Welk geslacht heeft dit woord?", prompt: `${esc(w.la)}, ${esc(gen)} <small>(${esc(w.nl)})</small>`, promptClass: "latin", page: `§${w.sec} · nr. ${w.nr}`,
        options: ["m", "v", "o"].map((g) => ({ v: g, html: esc(GS_NAAM[g]) })), answer: w.gs, answerShown: esc(GS_NAAM[w.gs]), tag: "geslacht", key: `gs:${w.nr}`, itemLabel: `${w.nr}. ${w.la}: geslacht`, nr: w.nr });
    },
  });

  // 8. vervoeging
  unit({
    id: "vervoeging", group: "G", label: "Vervoeging van werkwoorden", page: "woordenlijst",
    rule: "Kijk naar de infinitief én de 1e persoon: -āre, ~ō = 1e · -ēre, ~eō = 2e · -ere, ~ō = 3e · -ere, ~iō = 3e op -iō · -īre, ~iō = 4e · samenstellingen van esse, īre en ferre zijn onregelmatig.",
    items: (s) => inRange(s).filter((w) => w.soort === "ww" && w.verv),
    gen(level, w) {
      const keys = Object.keys(VERV_NAAM), k = String(w.verv);
      const chosen = level === "hard" ? keys : [k, ...shuffle(keys.filter((x) => x !== k)).slice(0, nOpts(level))];
      return base(this, { mode: "mc", instruction: "Tot welke vervoeging behoort dit werkwoord?", prompt: esc(w.la.replace(/\s*\+\s*dat\./, "")), promptClass: "latin", page: `§${w.sec} · nr. ${w.nr}`,
        options: shuffle(chosen).map((x) => ({ v: x, html: esc(VERV_NAAM[x]) })), answer: k, answerShown: esc(VERV_NAAM[k]), tag: "vervoeging", key: `verv:${w.nr}`, itemLabel: `${w.nr}. ${head(w.la)}: vervoeging`, nr: w.nr });
    },
  });

  // 9. werkwoorden met datief
  unit({
    id: "datief", group: "G", label: "Werkwoorden met datief (+ dat.)", page: "woordenlijst",
    rule: "In de woordenlijst staat '+ dat.' bij werkwoorden die met een datief gebruikt worden: crēdere, accēdere, adesse, placēre …",
    items: (s) => inRange(s).filter((w) => w.naamval === "dat."),
    gen(level, w, s) {
      const pool = uniq(shuffle((inRange(s).filter((x) => x.soort === "ww" && !x.naamval).length >= 3 ? inRange(s) : WOORDEN).filter((x) => x.soort === "ww" && !x.naamval)).map((x) => head(x.la)));
      const ans = head(w.la);
      return base(this, { mode: "mc", instruction: "Welk werkwoord wordt met een datief gebruikt?", prompt: "", page: `§${w.sec} · nr. ${w.nr}`,
        options: shuffle([ans, ...pool.slice(0, nOpts(level))]).map((o) => ({ v: o, html: `<span class="latin">${esc(o)}</span>` })), answer: ans,
        answerShown: `${esc(w.la)} (${esc(w.nl)})`, tag: "naamval", key: `dat:${w.nr}`, itemLabel: `${w.nr}. ${ans} + dat.`, nr: w.nr });
    },
  });

  // ============================================================
  // GRAMMATICA: NAAMWOORDEN (klassen) EN WERKWOORDEN (tijden) – tabellen in grammatica.js
  // ============================================================
  const G = I.GRAM;
  const NVL = { nom: "nom.", acc: "acc.", gen: "gen.", dat: "dat.", abl: "abl.", voc: "voc." };
  const GSL = { m: "m.", v: "v.", o: "o." };
  const GTL = { enk: "enk.", mv: "mv." };
  const cellTxt = (c) => { const [n, g] = c.split("."); return `${NVL[n]} ${GTL[g]}`; };
  const cellLang = (c) => { const [n, g] = c.split("."); return `${G.NV_NAAM[n]} ${g === "mv" ? "meervoud" : "enkelvoud"}`; };
  const anTxt = (a) => `${NVL[a.n]} ${GSL[a.gs]} ${GTL[a.g]}`;
  const lat = (x) => `<span class="latin">${esc(x)}</span>`;
  const cmpForm = (given, exp) => cmpTok(String(given || "").trim().toLowerCase().replace(/[.!?]/g, "").replace(/\s+/g, " "), exp);
  function bestOf(given, list) {
    let best = null;
    for (const e of list) { const r = cmpForm(given, e); if (r === "ok") return "ok"; if (r === "macron") best = "macron"; else if (r === "spelling" && !best) best = "spelling"; }
    return best;
  }
  const formResult = (res, shown, tag) => (res === "ok" ? { status: "correct" } : res === "macron" ? { status: "correct", note: `Met lengtetekens: ${shown}` } : res === "spelling" ? { status: "spelling", tag: "spelling" } : { status: "wrong", tag });
  const memo = (fn) => { const m = new Map(); return (w) => { if (!m.has(w)) m.set(w, fn(w)); return m.get(w); }; };
  const nf = memo(G.nounForms), af = memo(G.adjForms), vs = memo(G.verbSpec);
  const vf = memo((w) => (vs(w) ? G.verbForms(vs(w)) : null));
  const NOUNS = WOORDEN.filter((w) => nf(w)), ADJS = WOORDEN.filter((w) => af(w)), VERBS = WOORDEN.filter((w) => vs(w));
  const rangeOr = (s, all, min = 4) => { const r = inRange(s).filter((w) => all.includes(w)); return r.length >= min ? r : all.filter((w) => soortOk(s, w)); };
  const genOf = (w) => (w.mid || "").split(",")[0].trim();
  // klassen: nieuwe instelling = lijst (nwKlassen), oude = één waarde (nwKlasse)
  const klassenOf = (s) => (s && Array.isArray(s.nwKlassen) ? s.nwKlassen : s && s.nwKlasse && s.nwKlasse !== "alle" ? [s.nwKlasse] : null);
  const klOk = (s, w) => { const K = klassenOf(s); if (!K) return true; return w.soort === "nw" ? nf(w) && K.includes(String(G.modelKlasse(nf(w).model))) : G.adjInfo(w) && K.includes(String(G.adjInfo(w).klasse)); };
  const nounShow = (w) => `${esc(head(w.la))}, ${esc(w.mid)}`;
  // cellen met een vorm (vocatief minder vaak)
  function cellsOf(forms, opts = {}) {
    let c = Object.keys(forms).filter((k) => forms[k]);
    if (opts.noVoc || Math.random() < 0.75) c = c.filter((k) => !k.startsWith("voc")) ;
    return c;
  }
  // in welke cellen staat deze vorm? → [{n, g}]
  const cellsWith = (forms, f) => Object.keys(forms).filter((k) => forms[k] && forms[k].includes(f)).map((k) => { const [n, g] = k.split("."); return { n, g }; });
  const ALL_AN = G.NV.flatMap((n) => G.GS.flatMap((gs) => G.GETAL.map((g) => ({ n, gs, g }))));
  const anKey = (a) => `${a.n}|${a.gs}|${a.g}`;
  const PICK_NW = [
    { label: "naamval", opts: G.NV.map((n) => ({ v: n, html: NVL[n] })) },
    { label: "genus", opts: G.GS.map((g) => ({ v: g, html: GSL[g] })) },
    { label: "getal", opts: G.GETAL.map((g) => ({ v: g, html: GTL[g] })) },
  ];

  // ---------- N1. klasse en model ----------
  const MODEL_OPTS = ["avus", "rosa", "dōnum", "dux", "corpus", "fructus", "rēs"];
  unit({
    id: "verbuiging", group: "N", label: "Klasse en model herkennen", page: "leerstofoverzicht klassen",
    rule: "Kijk naar de woordenlijst (nominatief + genitief): -us/-er, -ī (m.) = avus · -a, -ae = rosa · -um, -ī (o.) = dōnum → 1e klasse. Anders, -is = dux/māter · anders, -is + o. = corpus → 2e klasse. -us, -ūs = fructus · -ēs, -eī = rēs → 3e klasse. Adjectieven: ~a, ~um = 1e klasse; genitief op -is = 2e klasse.",
    items: (s) => inRange(s).filter((w) => ((w.soort === "nw" && nf(w)) || (w.soort === "bn" && G.adjInfo(w))) && klOk(s, w)),
    gen(level, w) {
      const common = { promptClass: "latin", page: `§${w.sec} · nr. ${w.nr}`, tag: "verbuiging", key: `dekl:${w.nr}`, nr: w.nr };
      if (w.soort === "bn") {
        const A = G.adjInfo(w), opts = [{ v: "1", html: "1e klasse (zoals bonus, bona, bonum)" }, { v: "2", html: "2e klasse (zoals fēlīx, fortis, ācer)" }];
        return base(this, { ...common, mode: "mc", instruction: "Tot welke klasse behoort dit adjectief?", prompt: `${esc(w.la)}<span class="midcol">${esc(w.mid)}</span>`, options: opts, answer: String(A.klasse),
          answerShown: `${A.klasse}e klasse${A.groep ? " – " + esc(G.ADJ_GROEP[A.groep]) : ""}`, itemLabel: `${w.nr}. ${w.la}: klasse` });
      }
      const m = nf(w).model, k = G.modelKlasse(m), kOnly = level === "easy" || !MODEL_OPTS.includes(m);
      const shown = `${G.KLASSE_NAAM[k]} – model ${esc(G.modelNaam(m))}`;
      if (kOnly) return base(this, { ...common, mode: "mc", instruction: "Tot welke klasse behoort dit substantief?", prompt: nounShow(w),
        options: [1, 2, 3].map((x) => ({ v: String(x), html: G.KLASSE_NAAM[x] })), answer: String(k), answerShown: shown, itemLabel: `${w.nr}. ${head(w.la)}: klasse` });
      const opts = level === "hard" ? MODEL_OPTS : [m, ...shuffle(MODEL_OPTS.filter((x) => x !== m)).slice(0, 3)];
      return base(this, { ...common, mode: "mc", instruction: "Welk model volgt dit substantief?", prompt: nounShow(w),
        options: (level === "hard" ? opts : shuffle(opts)).map((x) => ({ v: x, html: `<span class="latin">${esc(G.MODEL_LABEL[x])}</span> <small>(${G.KLASSE_NAAM[G.MODELLEN[x].klasse]})</small>` })),
        answer: m, answerShown: shown, itemLabel: `${w.nr}. ${head(w.la)}: model` });
    },
  });

  // ---------- N2. vorm maken ----------
  unit({
    id: "nw_vorm", group: "N", label: "Substantief: gevraagde vorm maken", page: "leerstofoverzicht klassen",
    rule: "Zoek eerst het model (via de genitief), neem de stam (genitief zonder uitgang) en plak de uitgang van de gevraagde naamval en het getal erachter.",
    items: (s) => inRange(s).filter((w) => nf(w) && klOk(s, w)),
    gen(level, w) {
      const F = nf(w).forms, cell = pick(cellsOf(F)), ans = F[cell];
      const q = base(this, { instruction: `Geef de <b>${cellLang(cell)}</b>`, prompt: nounShow(w), promptClass: "latin", hint: level === "easy" ? `model ${G.modelNaam(nf(w).model)}` : "",
        page: `§${w.sec} · nr. ${w.nr}`, answerShown: esc(ans.join(" of ")), accepted: ans, tag: "vormen", key: `nvorm:${w.nr}`, itemLabel: `${w.nr}. ${head(w.la)}: ${cellTxt(cell)}`, nr: w.nr });
      if (typed(level, 0.6)) return Object.assign(q, { mode: "text", lang: "la", check: "form", short: true });
      const others = uniq(Object.values(F).filter(Boolean).flat()).filter((f) => !ans.includes(f));
      const opts = shuffle([ans[0], ...shuffle(others).slice(0, nOpts(level))]);
      return Object.assign(q, { mode: "mc", options: opts.map((o) => ({ v: o, html: lat(o) })), answer: ans[0] });
    },
  });

  // ---------- N3. tabel invullen ----------
  unit({
    id: "nw_tabel", group: "N", label: "Substantief: tabel invullen (verbuigen)", page: "leerstofoverzicht klassen",
    rule: "Leer de tabellen per model: nom. – acc. – gen. – dat. – abl. (enkelvoud en meervoud). Bij dux/māter is de gen. mv. meestal -um, soms -ium (urbium).",
    items: (s) => inRange(s).filter((w) => nf(w) && klOk(s, w)),
    gen(level, w) {
      const R = nf(w), F = R.forms;
      let getallen = R.mvOnly ? ["mv"] : level === "easy" ? [pick(["enk", "mv"])] : ["enk", "mv"];
      const cells = getallen.flatMap((g) => ["nom", "acc", "gen", "dat", "abl"].map((n) => `${n}.${g}`));
      const st = genOf(w).replace(/is$/, "");
      const acc = cells.map((c) => F[c] || (c === "gen.mv" ? [st + "um", st + "ium"] : []));
      return base(this, { mode: "fields", instruction: `Verbuig: vul de tabel aan${getallen.length === 1 ? ` (${getallen[0] === "mv" ? "meervoud" : "enkelvoud"})` : ""}`,
        prompt: nounShow(w), promptClass: "latin", page: `§${w.sec} · nr. ${w.nr}`,
        fields: cells.map((c) => ({ label: cellTxt(c), short: false })), cells, acc,
        answerShown: cells.map((c, i) => `${cellTxt(c)} <span class="latin">${esc(acc[i].join("/"))}</span>`).join(" · "),
        tag: "vormen", key: `ntab:${w.nr}`, itemLabel: `${w.nr}. ${head(w.la)}: tabel`, nr: w.nr, check: "table" });
    },
  });

  // ---------- N4. naamval, genus, getal bepalen ----------
  function nounAnalyses(w, f, gsList) {
    return cellsWith(nf(w).forms, f).flatMap((c) => (gsList || G.gsOf(w)).map((gs) => ({ ...c, gs })));
  }
  function adjCellsFor(a, gs, f) { return cellsWith(af(a).forms[gs], f); }
  unit({
    id: "nw_bepalen", group: "N", label: "Naamval, genus en getal bepalen", page: "leerstofoverzicht klassen",
    rule: "Zoek het woord in de woordenlijst (model + geslacht), vergelijk de uitgang met de tabel. Eén vorm kan soms meer naamvallen zijn (rosae = gen. of dat. enk., of nom. mv.). Een adjectief stemt overeen in naamval, genus en getal.",
    items: (s) => inRange(s).filter((w) => nf(w) && klOk(s, w)),
    gen(level, w, s) {
      const F = nf(w).forms, cell = pick(cellsOf(F, { noVoc: level === "easy" })), f = F[cell][0];
      let gsList = G.gsOf(w), prompt = lat(f), valid, phrase = null;
      if (gsList.length > 1) gsList = [pick(gsList)];
      valid = nounAnalyses(w, f, gsList);
      // naamwoordgroep: adjectief + substantief
      if (level !== "easy" && Math.random() < 0.5) {
        const gs = gsList[0], adjs = shuffle(rangeOr(s, ADJS)).filter((a) => af(a).forms[gs][cell]);
        if (adjs.length) {
          const a = adjs[0], af0 = af(a).forms[gs][cell][0], ac = adjCellsFor(a, gs, af0);
          valid = valid.filter((x) => ac.some((c) => c.n === x.n && c.g === x.g));
          phrase = Math.random() < 0.5 ? `${af0} ${f}` : `${f} ${af0}`;
          prompt = lat(phrase) + `<small> (${esc(head(a.la))} + ${esc(head(w.la))})</small>`;
        }
      }
      if (!phrase) prompt += `<small> (${esc(head(w.la))}, ${esc(w.mid)})</small>`;
      const vk = new Set(valid.map(anKey));
      const q = base(this, { instruction: phrase ? "Geef naamval, genus en getal van de naamwoordgroep." : "Geef naamval, genus en getal.", prompt, promptClass: "latin",
        page: `§${w.sec} · nr. ${w.nr}`, valid: [...vk], answerShown: uniq(valid.map(anTxt)).join(" <i>of</i> "), tag: "bepalen",
        key: `nbep:${w.nr}`, itemLabel: `${w.nr}. ${phrase || f}: naamval/genus/getal`, nr: w.nr });
      if (level === "easy") {
        const right = pick(valid), wrong = shuffle(ALL_AN.filter((a) => !vk.has(anKey(a)) && (a.gs === right.gs || a.n === right.n)));
        const opts = shuffle([right, ...wrong.slice(0, 3)]);
        return Object.assign(q, { mode: "mc", options: opts.map((a) => ({ v: anKey(a), html: anTxt(a) })), answer: anKey(right) });
      }
      return Object.assign(q, { mode: "pick", picks: PICK_NW, check: "pick" });
    },
  });

  // ---------- N5. congruentie: juiste vorm in de naamwoordgroep ----------
  unit({
    id: "congruentie", group: "N", label: "Naamwoordgroep: vervang door de juiste vorm", page: "oefening klassen",
    rule: "Bepaal eerst naamval en getal van de naamwoordgroep (adjectief + substantief), en geef dan het andere substantief in dezelfde naamval en hetzelfde getal.",
    items: (s) => inRange(s).filter((w) => nf(w) && klOk(s, w)),
    gen(level, w, s) {
      for (let t = 0; t < 30; t++) {
        const n1 = pick(rangeOr(s, NOUNS)), F1 = nf(n1).forms, gs = pick(G.gsOf(n1)), F2 = nf(w).forms;
        if (n1 === w) continue;
        const adjs = rangeOr(s, ADJS);
        const cell = pick(Object.keys(F1).filter((k) => F1[k] && F2[k] && !k.startsWith("voc")));
        if (!cell) continue;
        const a = shuffle(adjs).find((x) => af(x).forms[gs][cell]);
        if (!a) continue;
        const f1 = F1[cell][0], fa = af(a).forms[gs][cell][0];
        const ac = adjCellsFor(a, gs, fa), nc = cellsWith(F1, f1);
        const P = nc.filter((c) => ac.some((x) => x.n === c.n && x.g === c.g)).map((c) => `${c.n}.${c.g}`).filter((c) => !c.startsWith("voc"));
        const good = uniq(P.flatMap((c) => F2[c] || []));
        if (!good.length) continue;
        const bad = uniq(Object.keys(F2).filter((k) => F2[k] && !k.startsWith("voc")).flatMap((k) => F2[k])).filter((f) => !good.includes(f) && !cellsWith(F2, f).some((c) => P.includes(`${c.n}.${c.g}`)));
        if (bad.length < 2) continue;
        const ans = F2[pick(P.filter((c) => F2[c]))][0];
        const ph = `${fa} ${f1}`;
        const q = base(this, { instruction: `Vervang <b>${esc(f1)}</b> door de juiste vorm van <b>${esc(head(w.la))}</b> (${esc(w.mid)}).`, prompt: lat(ph), promptClass: "latin",
          page: `§${w.sec} · nr. ${w.nr}`, accepted: good, answerShown: `${esc(good.join(" of "))} <small>(${uniq(P.map(cellTxt)).join(" of ")})</small>`, tag: "congruentie",
          key: `cong:${w.nr}`, itemLabel: `${w.nr}. ${ph} → ${head(w.la)}`, nr: w.nr });
        if (level === "hard") return Object.assign(q, { mode: "text", lang: "la", check: "form", short: true });
        const opts = shuffle([ans, ...shuffle(bad).slice(0, level === "easy" ? 2 : 3)]);
        return Object.assign(q, { mode: "mc", options: opts.map((o) => ({ v: o, html: lat(o) })), answer: ans });
      }
      return this.genFallback(level, w);
    },
    genFallback(level, w) { return UNITS.find((u) => u.id === "nw_vorm").gen(level, w); },
  });

  // ---------- N6. adjectieven 2e klasse ----------
  unit({
    id: "bn2", group: "N", label: "Adjectieven 2e klasse (fēlīx, fortis, ācer)", page: "theorie adjectieven 2e klasse",
    rule: "Groep 1: één vorm (fēlīx, fēlīx, fēlīx) · groep 2: twee vormen (fortis, fortis, forte) · groep 3: drie vormen (ācer, ācris, ācre). Uitgangen: acc. -em (o. = nom.), gen. -is, dat. -ī, abl. -ī · mv.: -ēs (o. -ia), gen. -ium, dat./abl. -ibus.",
    items: (s) => inRange(s).filter((w) => af(w) && af(w).info.klasse === 2),
    gen(level, w) {
      const A = af(w), common = { promptClass: "latin", page: `§${w.sec} · nr. ${w.nr}`, nr: w.nr };
      if (Math.random() < 0.35 && !A.info.mvOnly) {
        return base(this, { ...common, mode: "mc", instruction: "Tot welke groep behoort dit adjectief?", prompt: `${esc(w.la)}<span class="midcol">${esc(w.mid)}</span>`,
          options: [1, 2, 3].map((g) => ({ v: String(g), html: esc(G.ADJ_GROEP[g]) })), answer: String(A.info.groep), answerShown: esc(G.ADJ_GROEP[A.info.groep]), tag: "adjectief",
          key: `bn2:${w.nr}`, itemLabel: `${w.nr}. ${head(w.la)}: groep` });
      }
      const gs = pick(A.info.groep === 3 ? ["m", "v", "o"] : ["m", "o"]), F = A.forms[gs], cell = pick(cellsOf(F, { noVoc: true })), ans = F[cell];
      const q = base(this, { ...common, instruction: `Geef de <b>${cellLang(cell)}</b>, <b>${{ m: "mannelijk", v: "vrouwelijk", o: "onzijdig" }[gs]}</b>`,
        prompt: `${esc(w.la)}<span class="midcol">${esc(w.mid)}</span>`, answerShown: esc(ans.join(" of ")), accepted: ans, tag: "adjectief",
        key: `bn2:${w.nr}`, itemLabel: `${w.nr}. ${head(w.la)}: ${cellTxt(cell)} ${gs}.` });
      if (typed(level, 0.6)) return Object.assign(q, { mode: "text", lang: "la", check: "form", short: true });
      const others = uniq(G.GS.flatMap((g) => Object.values(A.forms[g]).filter(Boolean).flat())).filter((f) => !ans.includes(f));
      return Object.assign(q, { mode: "mc", options: shuffle([ans[0], ...shuffle(others).slice(0, nOpts(level))]).map((o) => ({ v: o, html: lat(o) })), answer: ans[0] });
    },
  });

  // ---------- N7. modellen (de tabellen zelf) ----------
  const MODEL_WOORDEN = [
    { la: "avus", mid: "avī", nl: "de grootvader", soort: "nw", gs: "m", dekl: 2 },
    { la: "rosa", mid: "rosae", nl: "de roos", soort: "nw", gs: "v", dekl: 1 },
    { la: "dōnum", mid: "dōnī", nl: "het geschenk", soort: "nw", gs: "o", dekl: 2 },
    { la: "dux", mid: "ducis, m.", nl: "de leider", soort: "nw", gs: "m", dekl: 3 },
    { la: "māter", mid: "mātris, v.", nl: "de moeder", soort: "nw", gs: "v", dekl: 3 },
    { la: "corpus", mid: "corporis, o.", nl: "het lichaam", soort: "nw", gs: "o", dekl: 3 },
    { la: "fructus", mid: "fructūs", nl: "de vrucht", soort: "nw", gs: "m", dekl: 4 },
    { la: "rēs", mid: "reī", nl: "de zaak", soort: "nw", gs: "v", dekl: 5 },
  ];
  const MODEL_ADJ = Object.values(G.ADJ_MODELLEN).map((x) => ({ ...x, nl: "" }));
  const MOD_ITEMS = [
    ...MODEL_WOORDEN.flatMap((w) => Object.keys(nf(w).forms).filter((c) => nf(w).forms[c] && !c.startsWith("voc")).map((c) => ({ w, c }))),
    ...MODEL_ADJ.flatMap((w) => (w.klasse === 1 || w.groep === 3 ? ["m", "v", "o"] : ["m", "o"]).flatMap((gs) => Object.keys(af(w).forms[gs]).filter((c) => !c.startsWith("voc")).map((c) => ({ w, c, gs })))),
  ];
  const modKey = (it) => `mod:${head(it.w.la)}:${it.c}${it.gs ? ":" + it.gs : ""}`;
  unit({
    id: "modellen", nom: true, group: "N", label: "Modeltabellen (avus … rēs, bonus, fēlīx, fortis, ācer)", page: "leerstofoverzicht klassen",
    rule: "Ken de modeltabellen vanbuiten: 1e klasse avus, rosa, dōnum · 2e klasse dux/māter, corpus · 3e klasse fructus, rēs · adjectieven bonus (1e klasse) en fēlīx, fortis, ācer (2e klasse).",
    items: () => MOD_ITEMS, noRange: true,
    gen(level, it) {
      const F = it.gs ? af(it.w).forms[it.gs] : nf(it.w).forms, ans = F[it.c];
      const gsTxt = it.gs ? `, ${{ m: "mannelijk", v: "vrouwelijk", o: "onzijdig" }[it.gs]}` : "";
      const q = base(this, { instruction: `Geef de <b>${cellLang(it.c)}${gsTxt}</b> van het model`, prompt: `${esc(it.w.la)}<span class="midcol">${esc(it.w.mid)}</span>`, promptClass: "latin",
        answerShown: esc(ans.join(" of ")), accepted: ans, tag: "vormen", key: modKey(it), itemLabel: `${head(it.w.la)}: ${cellTxt(it.c)}${it.gs ? " " + it.gs + "." : ""}` });
      if (typed(level, 0.6)) return Object.assign(q, { mode: "text", lang: "la", check: "form", short: true });
      const all = it.gs ? G.GS.flatMap((g) => Object.values(af(it.w).forms[g])) : Object.values(F);
      const others = uniq(all.filter(Boolean).flat()).filter((f) => !ans.includes(f));
      return Object.assign(q, { mode: "mc", options: shuffle([ans[0], ...shuffle(others).slice(0, nOpts(level))]).map((o) => ({ v: o, html: lat(o) })), answer: ans[0] });
    },
  });

  // ============================================================
  // WERKWOORDEN
  // ============================================================
  const TIJDL = { praes: "praes.", imperf: "imperf.", fut: "fut. s.", perf: "perf.", plqpf: "plqpf.", futex: "fut. ex." };
  const persL = (p) => `${p}${p === "1" ? "ste" : "de"} p.`;
  // "act. ind. fut. s. 3de p. mv." (zoals in de klas)
  const wwTxt = (k) => {
    const x = G.keyParts(k);
    if (x.tijd === "inf") return `${x.vorm}. inf. praes.`;
    if (x.tijd === "imp") return `${x.vorm}. imp. praes. ${persL(x.p)} ${GTL[x.g]}`;
    return `${x.vorm}. ind. ${TIJDL[x.tijd]} ${persL(x.p)} ${GTL[x.g]}`;
  };
  const wwLang = (k) => {
    const x = G.keyParts(k);
    if (x.tijd === "inf") return `${G.VORM_NAAM[x.vorm]}e infinitief praesens`.replace("actiefe", "actieve").replace("passiefe", "passieve");
    if (x.tijd === "imp") return `imperatief ${x.g === "mv" ? "meervoud" : "enkelvoud"}`;
    return `${G.VORM_NAAM[x.vorm]} · ${G.TIJD_NAAM[x.tijd]} · ${persL(x.p)} ${x.g === "mv" ? "meervoud" : "enkelvoud"}`;
  };
  const anWW = (k) => {
    const x = G.keyParts(k);
    if (x.tijd === "inf") return `${x.vorm}|inf|praes|-|-`;
    if (x.tijd === "imp") return `${x.vorm}|imp|praes|${x.p}|${x.g}`;
    return `${x.vorm}|ind|${x.tijd}|${x.p}|${x.g}`;
  };
  // keuzerijen voor de tempel: enkel de tijden die in de oefening kunnen voorkomen
  function pickWW(tijden) {
    const T = (tijden || G.TIJD_ALLE).filter((t) => G.TIJD_ALLE.includes(t));
    return [
      { label: "vorm", opts: [{ v: "act", html: "act." }, { v: "pass", html: "pass." }] },
      { label: "wijs", opts: [{ v: "ind", html: "ind." }, { v: "imp", html: "imp." }, { v: "inf", html: "inf." }] },
      { label: "tijd", opts: G.TIJD_ALLE.filter((t) => T.includes(t) || t === "praes").map((t) => ({ v: t, html: TIJDL[t] })) },
      { label: "persoon", opts: [...G.PERS.map((p) => ({ v: p, html: persL(p) })), { v: "-", html: "–" }] },
      { label: "getal", opts: [...G.GETAL.map((g) => ({ v: g, html: GTL[g] })), { v: "-", html: "–" }] },
    ];
  }
  const verbShow = (w) => `${esc(head(w.la))} <small>(${esc(w.nl)})</small>`;
  const isRegular = (w) => vs(w) && vs(w).kind !== "onr";
  // welke tijden mogen? (instelling "welke tijd" of de keuze van een caput)
  // tijden: keuze van het caput (_tijden) ∩ keuze van de leerling (wwTijden; oud: wwTijd)
  const userTijden = (s) => (s && Array.isArray(s.wwTijden) ? s.wwTijden : s && s.wwTijd && s.wwTijd !== "alle" ? [s.wwTijd] : null);
  const tijdenOf = (s) => { const a = s && s._tijden, b = userTijden(s); return a && b ? a.filter((t) => b.includes(t)) : a || b || null; };
  const tijdOk = (s, t) => { const T = tijdenOf(s); return !T || T.includes(t); };
  function keyOk(s, k) {
    const x = G.keyParts(k), T = tijdenOf(s);
    if (s && s._passVolt === false && x.vorm === "pass" && G.TIJD_VOLT.includes(x.tijd)) return false;
    if (s && s._onlyPass && x.vorm !== "pass") return false;
    if (!T) return true;
    return T.includes(x.tijd);
  }
  // willekeurige vormsleutel (imperatief en infinitief zelden)
  function pickKey(F, s, opt = {}) {
    let ks = Object.keys(F).filter((k) => keyOk(s, k) && (!opt.only || opt.only.includes(G.keyParts(k).tijd)));
    const rare = (k) => /\.(imp|inf)\./.test(k);
    if (opt.noImp || Math.random() < 0.85) { const r = ks.filter((k) => !rare(k)); if (r.length) ks = r; }
    return ks.length ? pick(ks) : null;
  }
  const keysWith = (F, f) => Object.keys(F).filter((k) => F[k].includes(f));
  const hasKey = (s) => (w) => vs(w) && Object.keys(vf(w)).some((k) => keyOk(s, k));
  const hasKeyInd = (s) => (w) => vs(w) && Object.keys(vf(w)).some((k) => keyOk(s, k) && !/\.(imp|inf)\./.test(k));

  // ---------- V1. werkwoordsvorm bepalen (de tempel) ----------
  unit({
    id: "ww_bepalen", group: "V", label: "Werkwoordsvorm bepalen (vorm, wijs, tijd, persoon, getal)", page: "tempel van het werkwoord",
    rule: "Tempel van het werkwoord: vorm (act./pass.) · wijs (ind./imp./inf.) · tijd (praes./imperf./fut. s./perf./plqpf./fut. ex.) · persoon (1-2-3) · getal (enk./mv.). Imperfectum = -ba-/-ēba- · futurum = -b- + bindklinker of -ē-/-a- · perfectum = perfectumstam + -ī, -istī … · plqpf. = -era- · fut. ex. = -eri-/-er-.",
    items: (s) => inRange(s).filter(hasKey(s)),
    gen(level, w, s) {
      const F = vf(w), k = pickKey(F, s), f = F[k][0], valid = uniq(keysWith(F, f).map(anWW));
      const q = base(this, { instruction: "Determineer deze werkwoordsvorm.", prompt: lat(f), promptClass: "latin", hint: level === "easy" ? `van ${head(w.la)} (${w.nl})` : "",
        page: `§${w.sec} · nr. ${w.nr}`, valid, answerShown: uniq(keysWith(F, f).map(wwTxt)).join(" <i>of</i> ") + ` <small>(${esc(head(w.la))})</small>`, tag: "bepalen_ww",
        key: `wbep:${w.nr}`, itemLabel: `${w.nr}. ${f}: bepalen`, nr: w.nr });
      if (level === "easy") {
        const other = Object.keys(F).filter((x) => !F[x].includes(f) && wwTxt(x) !== wwTxt(k));
        const same = shuffle(other.filter((x) => keyOk(s, x) && G.keyParts(x).p === G.keyParts(k).p)), rest = shuffle(other);
        const opts = shuffle([wwTxt(k), ...uniq([...same, ...rest].map(wwTxt)).slice(0, 3)]);
        return Object.assign(q, { mode: "mc", options: opts.map((o) => ({ v: o, html: esc(o) })), answer: wwTxt(k) });
      }
      return Object.assign(q, { mode: "pick", picks: pickWW(tijdenOf(s)), check: "pick" });
    },
  });

  // ---------- V2. vorm maken ----------
  unit({
    id: "ww_vorm", group: "V", label: "Werkwoord: gevraagde vorm maken", page: "leerstofoverzicht werkwoord",
    rule: "Zoek het vervoegingsmodel en de stamtijden in de woordenlijst. Onvoltooide tijden: praesensstam + kenletters + uitgang. Actieve voltooide tijden: perfectumstam + uitgang (amāv-ī, amāv-eram, amāv-erō). Passieve voltooide tijden: participium perfectum + vorm van esse (amātus sum, eram, erō).",
    items: (s) => inRange(s).filter(hasKey(s)),
    gen(level, w, s) {
      const F = vf(w), k = pickKey(F, s), ans = F[k];
      const q = base(this, { instruction: `Geef: <b>${esc(wwTxt(k))}</b> <small>(${esc(wwLang(k))})</small>`, prompt: verbShow(w) + (w.mid ? `<span class="midcol">${esc(w.mid)}</span>` : ""), promptClass: "latin",
        page: `§${w.sec} · nr. ${w.nr}`, accepted: ans, answerShown: esc(ans.join(" of ")), tag: "vormen_ww", key: `wvorm:${w.nr}`, itemLabel: `${w.nr}. ${head(w.la)}: ${wwTxt(k)}`, nr: w.nr });
      if (typed(level, 0.6)) return Object.assign(q, { mode: "text", lang: "la", check: "form", short: false });
      const x = G.keyParts(k);
      const other = Object.keys(F).filter((y) => !F[y].some((z) => ans.includes(z)));
      const near = shuffle(other.filter((y) => G.keyParts(y).p === x.p && G.keyParts(y).g === x.g)).concat(shuffle(other)).map((y) => F[y][0]);
      const opts = shuffle([ans[0], ...uniq(near).slice(0, nOpts(level))]);
      return Object.assign(q, { mode: "mc", options: opts.map((o) => ({ v: o, html: lat(o) })), answer: ans[0] });
    },
  });

  // ---------- V3. tabel vervoegen ----------
  unit({
    id: "ww_tabel", group: "V", label: "Werkwoord: tabel invullen (vervoegen)", page: "leerstofoverzicht werkwoord",
    rule: "Vervoeg per persoon: 1ste, 2de, 3de p. enkelvoud en meervoud. Actief: -ō/-m, -s, -t, -mus, -tis, -nt · passief: -or/-r, -ris, -tur, -mur, -minī, -ntur · perfectum: -ī, -istī, -it, -imus, -istis, -ērunt.",
    items: (s) => inRange(s).filter(hasKeyInd(s)),
    gen(level, w, s) {
      const F = vf(w);
      const combos = uniq(Object.keys(F).filter((k) => keyOk(s, k) && !/\.(imp|inf)\./.test(k)).map((k) => { const x = G.keyParts(k); return `${x.vorm}.${x.tijd}`; }));
      const [vorm, tijd] = pick(combos).split(".");
      const cells = ["1.enk", "2.enk", "3.enk", "1.mv", "2.mv", "3.mv"].map((x) => `${vorm}.${tijd}.${x}`), acc = cells.map((c) => F[c]);
      return base(this, { mode: "fields", instruction: `Vervoeg in de <b>${G.VORM_NAAM[vorm]}e indicatief ${G.TIJD_NAAM[tijd]}</b>`.replace("actiefe", "actieve").replace("passiefe", "passieve"),
        prompt: verbShow(w) + (w.mid ? `<span class="midcol">${esc(w.mid)}</span>` : ""), promptClass: "latin", page: `§${w.sec} · nr. ${w.nr}`,
        fields: cells.map((c) => { const x = G.keyParts(c); return { label: `${persL(x.p)} ${GTL[x.g]}` }; }), cells, acc,
        answerShown: acc.map((a) => `<span class="latin">${esc(a[0])}</span>`).join(", "), tag: "vormen_ww", key: `wtab:${w.nr}`, itemLabel: `${w.nr}. ${head(w.la)}: ${vorm}. ${G.TIJD_NAAM[tijd]}`, nr: w.nr, check: "table" });
    },
  });

  // ---------- V4. futurum splitsen ----------
  const splitTxt = (parts) => parts.filter(Boolean).join("-");
  unit({
    id: "ww_splitsen", group: "V", label: "Futurum: splitsen in stam – kenletter – (bindklinker) – uitgang", page: "futurum simplex",
    rule: "amāre, monēre: stam + kenletter b + eventueel bindklinker + uitgang (amā-b-i-t, amā-b-u-nt, amā-b-e-ris). tegere, audīre, capere: stam + kenletter ē (a in de 1ste p. enk.) + uitgang (teg-a-m, audi-ē-s, capi-e-nt).",
    items: (s) => (tijdOk(s, "fut") ? inRange(s).filter(isRegular) : []),
    gen(level, w) {
      const v = vs(w), vorm = v.pass && Math.random() < 0.4 ? "pass" : "act", i = rnd(6), parts = G.futSplit(v, vorm)[i], f = parts.join(""), ans = splitTxt(parts);
      const key = `${vorm}.fut.${(i % 3) + 1}.${i < 3 ? "enk" : "mv"}`;
      const q = base(this, { instruction: "Splits deze futurumvorm in stam – kenletter – (bindklinker) – uitgang.", prompt: lat(f) + `<small> (${esc(head(w.la))})</small>`, promptClass: "latin",
        page: `§${w.sec} · nr. ${w.nr}`, parts: parts.filter(Boolean), answerShown: `<span class="latin">${esc(ans)}</span> <small>(${esc(wwTxt(key))})</small>`, tag: "splitsen",
        key: `wspl:${w.nr}`, itemLabel: `${w.nr}. ${f}: splitsen`, nr: w.nr });
      if (level === "hard" || (level === "normal" && Math.random() < 0.5)) return Object.assign(q, { mode: "text", lang: "la", check: "split", instruction: q.instruction + " Typ de delen met streepjes ertussen (bv. amā-b-u-nt)." });
      const p = parts.filter(Boolean), wrongs = [];
      if (p[0].length > 2) wrongs.push([p[0].slice(0, -1), p[0].slice(-1) + p[1], ...p.slice(2)].join("-"));
      wrongs.push([p[0] + p[1], ...p.slice(2)].join("-"));
      if (p.length > 2) wrongs.push([p[0], p[1] + p[2], ...p.slice(3)].join("-"));
      wrongs.push([p[0], p.slice(1).join("")].join("-"));
      const opts = shuffle([ans, ...uniq(wrongs).filter((x) => x !== ans).slice(0, 3)]);
      return Object.assign(q, { mode: "mc", options: opts.map((o) => ({ v: o, html: lat(o) })), answer: ans });
    },
  });

  // ---------- V5. verwar niet: welke tijd? ----------
  unit({
    id: "ww_verwar", group: "V", label: "Verwar niet: welke tijd?", page: "futurum simplex",
    rule: "Verwar niet: tegēs (fut.) ↔ tegis (praes.) · tegēris (pass. fut.) ↔ tegeris (pass. praes.) · monēs is praesens! · monēbit (fut.) ↔ monēbat (imperf.) · erunt (fut.) ↔ erant (imperf.) · amāverant (plqpf.) ↔ amāverint (fut. ex.) ↔ amāvērunt (perf.).",
    items: (s) => inRange(s).filter(hasKeyInd(s)).filter(() => (tijdenOf(s) || G.TIJD).some((t) => G.TIJD_ALLE.includes(t))),
    gen(level, w, s) {
      const F = vf(w), v = vs(w), T = (tijdenOf(s) || G.TIJD).filter((t) => G.TIJD_ALLE.includes(t));
      const k0 = pickKey(F, s, { noImp: true, only: T }), x = G.keyParts(k0), p = x.p, g = x.g, vorm = x.vorm, tijd = x.tijd;
      const target = F[k0][0];
      const pool = [...G.TIJD_ALLE.filter((t) => T.includes(t) || (T.length === 1 && G.TIJD.includes(t)))];
      let cand = pool.map((t) => F[`${vorm}.${t}.${p}.${g}`]).filter(Boolean).map((a) => a[0]);
      const otherV = vorm === "act" ? "pass" : "act";
      if (level === "hard") cand = cand.concat(pool.map((t) => F[`${otherV}.${t}.${p}.${g}`]).filter(Boolean).map((a) => a[0]));
      cand = uniq(cand).filter((c) => c !== target && !keysWith(F, c).some((kk) => G.keyParts(kk).tijd === tijd && G.keyParts(kk).vorm === vorm));
      const opts = shuffle([target, ...shuffle(cand).slice(0, level === "easy" ? 2 : 4)]);
      const what = level === "hard" ? `${G.VORM_NAAM[vorm]} ${G.TIJD_NAAM[tijd]}` : G.TIJD_NAAM[tijd];
      return base(this, { mode: "mc", instruction: `Welke vorm is <b>${esc(what)}</b>?`, prompt: verbShow(w), promptClass: "latin", page: `§${w.sec} · nr. ${w.nr}`,
        options: opts.map((o) => ({ v: o, html: lat(o) })), answer: target, answerShown: `${lat(target)} <small>(${esc(wwTxt(k0))})</small>`, tag: "tijd",
        key: `verw:${w.nr}`, itemLabel: `${w.nr}. ${head(w.la)}: ${what}`, nr: w.nr });
    },
  });

  // ---------- V6. van welk werkwoord? ----------
  unit({
    id: "ww_inf", group: "V", label: "Van welk werkwoord? (grondwoord = infinitief praesens)", page: "stamtijden",
    rule: "Haal tijdkenmerk en uitgang weg en zoek het werkwoord (met de stamtijden) in de woordenlijst. Let op onregelmatige vormen: ībō → īre, fīent → fierī, poterunt → posse, feram → ferre, volam → velle, tulit → ferre, fuit → esse.",
    items: (s) => inRange(s).filter(hasKey(s)),
    gen(level, w, s) {
      const F = vf(w), k = pickKey(F, s, { noImp: true }), f = F[k][0], ans = head(w.la);
      const q = base(this, { instruction: "Van welk werkwoord komt deze vorm? Geef het grondwoord (de actieve infinitief praesens).", prompt: lat(f), promptClass: "latin", page: `§${w.sec} · nr. ${w.nr}`,
        target: ans, answerShown: `${lat(ans)} – ${esc(w.nl)} <small>(${esc(wwTxt(k))})</small>`, tag: "herkennen_ww", key: `winf:${w.nr}`, itemLabel: `${w.nr}. ${f} → ${ans}`, nr: w.nr });
      if (typed(level, 0.5)) return Object.assign(q, { mode: "text", lang: "la", check: "lemma" });
      const v = vs(w), pool = rangeOr(s, VERBS, 6).filter((x) => head(x.la) !== ans);
      const like = pool.filter((x) => vs(x).kind === v.kind || head(x.la).slice(0, 3) === ans.slice(0, 3));
      const opts = shuffle([ans, ...uniq(shuffle(like).concat(shuffle(pool)).map((x) => head(x.la))).slice(0, nOpts(level))]);
      return Object.assign(q, { mode: "mc", options: opts.map((o) => ({ v: o, html: lat(o) })), answer: ans });
    },
  });

  // ---------- V7. vervoegingsmodel ----------
  const MODELS_WW = ["1", "2", "3", "4", "3io"];
  unit({
    id: "ww_model", group: "V", label: "Vervoegingsmodel herkennen (amāre, monēre, tegere, audīre, capere)", page: "futurum simplex",
    rule: "Zoek het werkwoord in de woordenlijst: -āre = amāre · -ēre, ~eō = monēre · -ere, ~ō = tegere · -īre, ~iō = audīre · -ere, ~iō = capere ('Oh zo lekker': facere, fugere, rapere, iacere, capere, cupere).",
    items: (s) => (G.TIJD.some((t) => tijdOk(s, t)) ? inRange(s).filter(isRegular) : []),
    gen(level, w, s) {
      const F = vf(w), k = pickKey(F, s, { noImp: true, only: G.TIJD }), f = F[k][0], m = vs(w).kind;
      return base(this, { mode: "mc", instruction: "Volgens welk model wordt dit werkwoord vervoegd?", prompt: lat(f), promptClass: "latin", hint: level === "easy" ? `van ${head(w.la)}` : "",
        page: `§${w.sec} · nr. ${w.nr}`, options: MODELS_WW.map((x) => ({ v: x, html: `<span class="latin">${G.MODEL_WW[x]}</span>` })), answer: m,
        answerShown: `${lat(G.MODEL_WW[m])} <small>(${esc(head(w.la))}, ${esc(w.nl)} · ${esc(wwTxt(k))})</small>`, tag: "vervoeging", key: `wmod:${w.nr}`, itemLabel: `${w.nr}. ${head(w.la)}: model`, nr: w.nr });
    },
  });

  // ---------- V8. vertalen ----------
  const NL_ALT = [["ik"], ["jij", "je"], ["hij", "zij", "ze", "het"], ["wij", "we"], ["jullie"], ["zij", "ze"]];
  const VERT_ITEMS = Object.keys(G.NL_WW).map((inf) => WOORDEN.find((w) => w.soort === "ww" && head(w.la) === inf && vs(w))).filter(Boolean);
  function nlAccepted(nl, k) {
    const x = G.keyParts(k), i = G.slot(x.p, x.g), rest = nl.split(" ").slice(1).join(" ");
    return NL_ALT[i].map((p) => norm(`${p} ${rest}`));
  }
  unit({
    id: "ww_vertalen", group: "V", label: "Werkwoordsvorm vertalen (ik zal …, hij heeft …, hij was …)", page: "vertaling van de tijden",
    rule: "praesens OTT: hij bemint · imperfectum OVT: hij beminde · futurum OTkT: hij zal beminnen · perfectum OVT of VTT: hij beminde / hij heeft bemind · plqpf. VVT: hij had bemind · fut. ex. VTkT: hij zal bemind hebben. Passief met worden / zijn: hij wordt, werd, is, was bemind.",
    items: (s) => VERT_ITEMS.filter((w) => soortOk(s, w)).filter((w) => Object.keys(vf(w)).some((k) => keyOk(s, k) && G.nlAlle(head(w.la), k).length)), noRange: true,
    gen(level, w, s) {
      const inf = head(w.la), F = vf(w);
      const keys = Object.keys(F).filter((k) => !/\.(imp|inf)\./.test(k) && keyOk(s, k) && G.nlAlle(inf, k).length);
      const k = pick(keys), alle = G.nlAlle(inf, k), nl = pick(alle), f = F[k][0];
      const acc = uniq(alle.flatMap((x) => nlAccepted(x, k)));
      const q = base(this, { instruction: "Vertaal deze werkwoordsvorm.", prompt: lat(f) + `<small> (${esc(inf)}: ${esc(/;/.test(G.NL_WW[inf]) ? w.nl : G.NL_WW[inf].split("|")[3])})</small>`, promptClass: "latin", page: "vertaling van de tijden",
        answerShown: `${esc(alle.join(" / "))} <small>(${esc(wwTxt(k))})</small>`, accepted: acc, tag: "vertalen_ww", key: `wvert:${inf}`, itemLabel: `${f} = ${alle.join(" / ")}` });
      if (level === "hard") return Object.assign(q, { mode: "text", lang: "nl", noKeyboard: true, check: "nlww" });
      const x = G.keyParts(k);
      const other = (filt) => keys.filter((y) => y !== k && filt(G.keyParts(y))).flatMap((y) => G.nlAlle(inf, y)).filter((o) => !alle.includes(o));
      const near = other((y) => y.p === x.p && y.g === x.g), far = other((y) => y.tijd === x.tijd);
      const opts = shuffle([nl, ...uniq(shuffle(near).concat(shuffle(far))).slice(0, nOpts(level))]);
      return Object.assign(q, { mode: "mc", options: opts.map((o) => ({ v: o, html: esc(o) })), answer: nl });
    },
  });

  // ---------- R. regels en begrippen ----------
  const REGEL_ITEMS = G.REGELS.map(([id, vraag, antw, ...fout]) => ({ id, vraag, antw, fout }));
  unit({
    id: "regels", group: "R", label: "Regels en begrippen (klassen, datief, futurum, verwar niet)", page: "samenvatting grammatica",
    rule: "Lees de samenvatting nog eens na in de leerkaarten (studeren → kaarten 'Regels').",
    items: () => REGEL_ITEMS, noRange: true,
    gen(level, it) {
      const opts = shuffle([it.antw, ...it.fout.slice(0, level === "easy" ? 2 : 3)]);
      return base(this, { mode: "mc", instruction: it.vraag, prompt: "", options: opts.map((o) => ({ v: o, html: o })), answer: it.antw, answerShown: it.antw, tag: "regels",
        key: `regel:${it.id}`, itemLabel: `regel: ${it.vraag.replace(/<[^>]+>/g, "")}` });
    },
  });

  // ============================================================
  // TAALSTUDIE UIT HET LEERWERKBOEK (caput 1-3): functies, voorzetsels, voornaamwoorden, praesens of perfectum
  // Deze onderdelen hangen in de groepen per caput (zie verder: CAPUT-GROEPEN).
  // ============================================================
  const capOf = (w) => +String(w.sec).split(".")[0];
  const markZin = (z) => esc(z).replace(/\[\[(.*?)\]\]/g, "<u><b>$1</b></u>");
  const plainZin = (z) => z.replace(/\[\[(.*?)\]\]/g, "$1");
  const zinDoel = (z) => (z.match(/\[\[(.*?)\]\]/) || [])[1] || "";

  // ---------- naamval en functie in een zin ----------
  const FZ_ITEMS = G.ZINNEN_FUNCTIE.map(([z, n, f, rol], i) => ({ i, z, n, f, rol }));
  const PICK_FZ = [
    { label: "naamval", opts: G.NV.map((n) => ({ v: n, html: NVL[n] })) },
    { label: "functie", opts: Object.keys(G.FUNCTIES).map((f) => ({ v: f, html: f === "AANSPR" ? "aanspr." : f })) },
  ];
  const fzTxt = (it) => `${NVL[it.n]} – ${G.FUNCTIES[it.f]}${it.rol ? ` (${it.rol})` : ""}`;
  unit({
    id: "functies", nom: true, group: "X", label: "Naamval en functie in de zin", page: "naamvallen en functies",
    rule: "nominatief: onderwerp of naamwoordelijk deel · accusatief: lijdend voorwerp (met voorzetsel: BWB, vaak richting) · genitief: bijvoeglijke bepaling ('van') · datief: meewerkend voorwerp ('aan', 'voor') · ablatief: bijwoordelijke bepaling (middel, tijd, plaats, wijze, oorzaak) of met ā/ab bij een passief: handelend voorwerp · vocatief: aanspreking.",
    items: () => FZ_ITEMS, noRange: true,
    gen(level, it) {
      const q = base(this, { instruction: `Geef naamval en functie van <b>${esc(zinDoel(it.z))}</b>.`, prompt: markZin(it.z), promptClass: "latin", answerShown: esc(fzTxt(it)),
        valid: [`${it.n}|${it.f}`], tag: "functies", key: `fz:${it.i}`, itemLabel: `${zinDoel(it.z)}: ${NVL[it.n]} ${it.f}` });
      if (level === "easy") {
        const all = G.NV.flatMap((n) => Object.keys(G.FUNCTIES).map((f) => ({ n, f }))).filter((x) => !(x.n === it.n && x.f === it.f));
        const opts = shuffle([{ n: it.n, f: it.f }, ...shuffle(all.filter((x) => x.n === it.n || x.f === it.f)).slice(0, 3)]);
        return Object.assign(q, { mode: "mc", options: opts.map((x) => ({ v: `${x.n}|${x.f}`, html: `${NVL[x.n]} – ${esc(G.FUNCTIES[x.f])}` })), answer: `${it.n}|${it.f}` });
      }
      return Object.assign(q, { mode: "pick", picks: PICK_FZ, check: "pick" });
    },
    byKey(rest) { return FZ_ITEMS[+rest]; },
  });

  // ---------- voorzetsels ----------
  const VZ = G.VOORZETSELS.map(([vz, nv, nl], i) => ({ i, vz, nv, nl }));
  const VZ_UNIEK = uniq(VZ.map((x) => x.vz));
  const VZ_ITEMS = [...VZ_UNIEK.map((vz) => ({ t: "nv", vz })), ...VZ.map((x) => ({ t: "nl", x })), ...VZ.filter((x) => !["in", "sub"].includes(x.vz)).map((x) => ({ t: "vorm", x }))];
  const vzKey = (it) => `vz:${it.t}:${it.t === "nv" ? it.vz : it.x.i}`;
  unit({
    id: "voorzetsels", nom: true, group: "X", label: "Voorzetsels: naamval, betekenis en juiste vorm", page: "voorzetsels",
    rule: "+ acc.: ad, ante, apud, circum, inter, ob, per, post, praeter, trāns · + abl.: ā/ab, cum, dē, ē/ex, prō, sine · in en sub: + acc. = richting (naar, tot onder), + abl. = plaats (in, op, onder).",
    items: () => VZ_ITEMS, noRange: true,
    gen(level, it, s) {
      if (it.t === "nv") {
        const both = VZ.filter((x) => x.vz === it.vz).length > 1, ans = both ? "beide" : VZ.find((x) => x.vz === it.vz).nv;
        return base(this, { mode: "mc", instruction: "Door welke naamval wordt dit voorzetsel gevolgd?", prompt: lat(it.vz), promptClass: "latin",
          options: [{ v: "acc", html: "accusatief" }, { v: "abl", html: "ablatief" }, { v: "beide", html: "allebei (met een andere betekenis)" }], answer: ans,
          answerShown: VZ.filter((x) => x.vz === it.vz).map((x) => `+ ${x.nv}.: ${esc(x.nl)}`).join(" · "), tag: "voorzetsels", key: vzKey(it), itemLabel: `${it.vz}: naamval` });
      }
      if (it.t === "nl") {
        const x = it.x, others = uniq(VZ.filter((y) => y.nl !== x.nl).map((y) => y.nl));
        const label = VZ.filter((y) => y.vz === x.vz).length > 1 ? `${x.vz} + ${x.nv}.` : x.vz;
        return base(this, { mode: "mc", instruction: "Wat betekent dit voorzetsel?", prompt: lat(label), promptClass: "latin",
          options: shuffle([x.nl, ...shuffle(others).slice(0, nOpts(level))]).map((o) => ({ v: o, html: esc(o) })), answer: x.nl, answerShown: esc(x.nl),
          tag: "voorzetsels", key: vzKey(it), itemLabel: `${label} = ${x.nl}` });
      }
      // juiste vorm na het voorzetsel
      const x = it.x, pool = rangeOr(s, NOUNS).filter((w) => !nf(w).mvOnly);
      for (let t = 0; t < 20 && pool.length; t++) {
        const w = pick(pool), F = nf(w).forms, g = pick(G.GETAL), cell = `${x.nv}.${g}`;
        if (!F[cell]) continue;
        const ans = F[cell][0];
        const bad = uniq(Object.keys(F).filter((k) => F[k] && !k.startsWith("voc")).flatMap((k) => F[k])).filter((f) => !cellsWith(F, f).some((c) => c.n === x.nv));
        if (bad.length < 2) continue;
        return base(this, { mode: "mc", instruction: `Welke vorm past na het voorzetsel? <small>(${esc(head(w.la))}, ${esc(w.mid)})</small>`, prompt: `${esc(x.vz.split(" / ")[0])} …`, promptClass: "latin",
          options: shuffle([ans, ...shuffle(bad).slice(0, level === "easy" ? 2 : 3)]).map((o) => ({ v: o, html: lat(o) })), answer: ans,
          answerShown: `${lat(x.vz.split(" / ")[0] + " " + ans)} <small>(${x.vz} + ${x.nv}.: ${esc(x.nl)})</small>`, tag: "voorzetsels", key: vzKey(it), itemLabel: `${x.vz} + ${x.nv}.` });
      }
      return this.gen(level, { t: "nl", x }, s);
    },
    byKey(rest) { const [t, v] = rest.split(":"); return t === "nv" ? { t, vz: v } : { t, x: VZ[+v] }; },
  });

  // ---------- persoonlijke voornaamwoorden ----------
  const PERS_FORMS = uniq(G.PERSOONLIJK.map((r) => r[0]));
  const persAn = (f) => G.PERSOONLIJK.filter((r) => r[0] === f).flatMap((r) => r[2].split("/").map((g) => `${r[1]}|${g}|${r[3]}`));
  const PICK_PERS = [
    { label: "persoon", opts: [{ v: "1", html: "1ste p." }, { v: "2", html: "2de p." }, { v: "3", html: "3de p. (sē)" }] },
    { label: "getal", opts: G.GETAL.map((g) => ({ v: g, html: GTL[g] })) },
    { label: "naamval", opts: G.NV.slice(0, 5).map((n) => ({ v: n, html: NVL[n] })) },
  ];
  const persTxt = (a) => { const [p, g, n] = a.split("|"); return `${p === "3" ? "3de p. reflexief" : persL(p)} ${GTL[g]} ${NVL[n]}`; };
  unit({
    id: "vnw_pers", nom: true, group: "X", label: "Persoonlijke voornaamwoorden (ego, tū, sē, nōs, vōs)", page: "persoonlijke voornaamwoorden",
    rule: "ego, mē, meī, mihi, mē · tū, tē, tuī, tibi, tē · (refl.) –, sē, suī, sibi, sē · nōs, nōs, nostrī/nostrum, nōbīs, nōbīs · vōs, vōs, vestrī/vestrum, vōbīs, vōbīs. Met cum: mēcum, tēcum, sēcum, nōbīscum, vōbīscum.",
    items: () => PERS_FORMS, noRange: true,
    gen(level, f) {
      const an = uniq(persAn(f)), rows = G.PERSOONLIJK.filter((r) => r[0] === f);
      if (level === "easy" || Math.random() < 0.4) {
        const ans = uniq(rows.map((r) => r[4])).join(" / "), others = uniq(G.PERSOONLIJK.filter((r) => r[0] !== f).map((r) => r[4])).filter((x) => !ans.includes(x));
        return base(this, { mode: "mc", instruction: "Wat betekent dit voornaamwoord?", prompt: lat(f), promptClass: "latin",
          options: shuffle([ans, ...shuffle(others).slice(0, nOpts(level))]).map((o) => ({ v: o, html: esc(o) })), answer: ans, answerShown: `${esc(ans)} <small>(${an.map(persTxt).join(" of ")})</small>`,
          tag: "voornaamwoorden", key: `vnwp:${f}`, itemLabel: `${f} = ${ans}` });
      }
      return base(this, { mode: "pick", instruction: "Geef persoon, getal en naamval.", prompt: lat(f), promptClass: "latin", picks: PICK_PERS, check: "pick", valid: an,
        answerShown: an.map(persTxt).join(" <i>of</i> "), tag: "voornaamwoorden", key: `vnwp:${f}`, itemLabel: `${f}: bepalen` });
    },
    byKey(rest) { return PERS_FORMS.includes(rest) ? rest : null; },
  });

  // ---------- voornaamwoorden in een zin: reflexief of niet, wie is bedoeld? ----------
  const VZIN_ITEMS = G.VNW_ZINNEN.map(([z, ok, ...fout], i) => ({ i, z, ok, fout }));
  unit({
    id: "vnw_zin", nom: true, group: "X", label: "Voornaamwoord in de zin: vertaling en wie bedoeld wordt", page: "persoonlijke en bezittelijke voornaamwoorden",
    rule: "sē en suus zijn reflexief: ze verwijzen naar het onderwerp (zich, zijn/haar/hun eigen). eum, eam, eōs … en eius, eōrum, eārum verwijzen naar iemand anders (hem, haar, hen · zijn, haar, hun). Staat er geen bezittelijk voornaamwoord, dan voeg je het in het Nederlands toe volgens de context.",
    items: () => VZIN_ITEMS, noRange: true,
    gen(level, it) {
      const d = zinDoel(it.z);
      return base(this, { mode: "mc", instruction: d ? `Hoe vertaal je <b>${esc(d)}</b> en naar wie verwijst het?` : "Welke vertaling is juist?", prompt: markZin(it.z), promptClass: "latin",
        options: shuffle([it.ok, ...it.fout.slice(0, level === "easy" ? 2 : 3)]).map((o) => ({ v: o, html: esc(o) })), answer: it.ok, answerShown: esc(it.ok),
        tag: "voornaamwoorden", key: `vnwz:${it.i}`, itemLabel: `${d || plainZin(it.z)}: ${it.ok}` });
    },
    byKey(rest) { return VZIN_ITEMS[+rest]; },
  });

  // ---------- bezittelijke voornaamwoorden: congruentie ----------
  const BEZ = G.BEZITTELIJK;
  unit({
    id: "vnw_bez", nom: true, group: "X", label: "Bezittelijke voornaamwoorden (meus, tuus, suus, noster, vester) bij een substantief", page: "bezittelijke voornaamwoorden",
    rule: "meus, tuus, suus, noster en vester volgen bonus, bona, bonum en congrueren met hun kern in naamval, genus en getal (fīliam tuam, mīlitēs tuī).",
    items: (s) => rangeOr(s, NOUNS).filter((w) => !nf(w).mvOnly), noRange: true,
    gen(level, w) {
      const F = nf(w).forms, gs = pick(G.gsOf(w)), b = pick(BEZ), A = af(b).forms[gs];
      const cell = pick(Object.keys(F).filter((k) => F[k] && A[k] && !k.startsWith("voc")));
      const nfm = F[cell][0], nc = cellsWith(F, nfm).map((c) => `${c.n}.${c.g}`);
      const good = uniq(nc.flatMap((c) => A[c] || []));
      const bad = uniq(Object.values(af(b).forms).flatMap((X) => Object.keys(X).filter((k) => X[k] && !k.startsWith("voc")).flatMap((k) => X[k]))).filter((f) => !good.includes(f));
      const ans = A[cell][0];
      const q = base(this, { instruction: `Welke vorm van <b>${esc(b.la)}</b> (${esc(b.nl)}) past bij dit substantief?`, prompt: `${lat(nfm)} <small>(${esc(head(w.la))}, ${esc(w.mid)})</small>`, promptClass: "latin",
        accepted: good, answerShown: `${lat(nfm + " " + good.join(" / "))} <small>(${nc.map(cellTxt).join(" of ")})</small>`, tag: "voornaamwoorden",
        key: `bez:${w.nr}`, itemLabel: `${nfm} + ${b.la}`, nr: w.nr });
      if (level === "hard") return Object.assign(q, { mode: "text", lang: "la", check: "form", short: true });
      return Object.assign(q, { mode: "mc", options: shuffle([ans, ...shuffle(bad).slice(0, level === "easy" ? 2 : 3)]).map((o) => ({ v: o, html: lat(o) })), answer: ans });
    },
  });

  // ---------- aanwijzende voornaamwoorden (hic, iste, ille · is, idem, ipse) ----------
  const AW = G.AANWIJZEND;
  const awSel = (s) => (s && s._vnw) || Object.keys(AW);
  const awForms = (id) => uniq(G.GS.flatMap((g) => Object.values(AW[id].t[g]).flat()));
  const awAn = (id, f) => G.GS.flatMap((g) => Object.keys(AW[id].t[g]).filter((c) => AW[id].t[g][c].includes(f)).map((c) => { const [n, n2] = c.split("."); return `${n}|${g}|${n2}`; }));
  const AW_ITEMS = Object.keys(AW).flatMap((id) => awForms(id).map((f) => ({ id, f })));
  unit({
    id: "aanw_bep", nom: true, group: "X", label: "Aanwijzende voornaamwoorden: naamval, genus en getal", page: "aanwijzende voornaamwoorden",
    rule: "Enkelvoud: gen. -ius, dat. -ī, nom./acc. o. meestal -d (illud, istud, id) · meervoud: zoals bonus (behalve haec = nom./acc. o. mv. van hic). Let op dubbelgangers: haec, illī, istī, eī, hīs, eīs.",
    items: (s) => AW_ITEMS.filter((it) => awSel(s).includes(it.id)), noRange: true,
    gen(level, it) {
      const an = uniq(awAn(it.id, it.f)), vk = new Set(an);
      const q = base(this, { instruction: `Geef naamval, genus en getal <small>(${esc(AW[it.id].titel)})</small>.`, prompt: lat(it.f), promptClass: "latin", valid: an,
        answerShown: an.map((a) => { const [n, gs, g] = a.split("|"); return anTxt({ n, gs, g }); }).join(" <i>of</i> "), tag: "voornaamwoorden",
        key: `aw:${it.id}:${it.f}`, itemLabel: `${it.f} (${it.id}): bepalen` });
      if (level === "easy") {
        const right = pick(an), [rn, rgs, rg] = right.split("|");
        const wrong = shuffle(ALL_AN.filter((a) => a.n !== "voc" && !vk.has(anKey(a)) && (a.gs === rgs || a.n === rn)));
        const opts = shuffle([{ n: rn, gs: rgs, g: rg }, ...wrong.slice(0, 3)]);
        return Object.assign(q, { mode: "mc", options: opts.map((a) => ({ v: anKey(a), html: anTxt(a) })), answer: right });
      }
      return Object.assign(q, { mode: "pick", picks: PICK_NW.map((r) => (r.label === "naamval" ? { ...r, opts: r.opts.filter((o) => o.v !== "voc") } : r)), check: "pick" });
    },
    byKey(rest) { const [id, f] = rest.split(":"); return AW[id] ? { id, f } : null; },
  });
  unit({
    id: "aanw_cong", nom: true, group: "X", label: "Aanwijzend voornaamwoord bij een substantief (congruentie)", page: "aanwijzende voornaamwoorden",
    rule: "Een bijvoeglijk gebruikt aanwijzend voornaamwoord congrueert met zijn kern in naamval, genus en getal (illīs regiōnibus, huic praedae, hunc rēgem).",
    items: (s) => rangeOr(s, NOUNS).filter((w) => !nf(w).mvOnly), noRange: true,
    gen(level, w, s) {
      const F = nf(w).forms, gs = pick(G.gsOf(w)), id = pick(awSel(s)), T = AW[id].t[gs];
      const cell = pick(Object.keys(F).filter((k) => F[k] && T[k] && !k.startsWith("voc")));
      const nfm = F[cell][0], nc = cellsWith(F, nfm).map((c) => `${c.n}.${c.g}`).filter((c) => T[c]);
      const good = uniq(nc.flatMap((c) => T[c]));
      const bad = awForms(id).filter((f) => !good.includes(f));
      const ans = T[cell][0];
      const q = base(this, { instruction: `Welke vorm van <b>${esc(AW[id].titel)}</b> past bij dit substantief?`, prompt: `${lat(nfm)} <small>(${esc(head(w.la))}, ${esc(w.mid)})</small>`, promptClass: "latin",
        accepted: good, answerShown: `${lat(good.join(" / ") + " " + nfm)} <small>(${nc.map(cellTxt).join(" of ")} ${GSL[gs]})</small>`, tag: "voornaamwoorden",
        key: `awc:${w.nr}`, itemLabel: `${id} + ${nfm}`, nr: w.nr });
      if (level === "hard") return Object.assign(q, { mode: "text", lang: "la", check: "form", short: true });
      return Object.assign(q, { mode: "mc", options: shuffle([ans, ...shuffle(bad).slice(0, level === "easy" ? 2 : 3)]).map((o) => ({ v: o, html: lat(o) })), answer: ans });
    },
  });
  const AWV_ITEMS = Object.keys(AW).flatMap((id) => G.GS.flatMap((gs) => Object.keys(AW[id].t[gs]).map((c) => ({ id, gs, c }))));
  unit({
    id: "aanw_vorm", nom: true, group: "X", label: "Aanwijzende voornaamwoorden: gevraagde vorm (tabel)", page: "aanwijzende voornaamwoorden",
    rule: "Ken de tabellen van hic, iste, ille, is, īdem en ipse (zie leerkaarten 'Tabel').",
    items: (s) => AWV_ITEMS.filter((it) => awSel(s).includes(it.id)), noRange: true,
    gen(level, it) {
      const ans = AW[it.id].t[it.gs][it.c], gsN = { m: "mannelijk", v: "vrouwelijk", o: "onzijdig" }[it.gs];
      const q = base(this, { instruction: `Geef de <b>${cellLang(it.c)}, ${gsN}</b>`, prompt: lat(AW[it.id].titel), promptClass: "latin", accepted: ans, answerShown: esc(ans.join(" of ")),
        tag: "voornaamwoorden", key: `awv:${it.id}:${it.gs}:${it.c}`, itemLabel: `${it.id}: ${cellTxt(it.c)} ${it.gs}.` });
      if (typed(level, 0.6)) return Object.assign(q, { mode: "text", lang: "la", check: "form", short: true });
      const bad = awForms(it.id).filter((f) => !ans.includes(f));
      return Object.assign(q, { mode: "mc", options: shuffle([ans[0], ...shuffle(bad).slice(0, nOpts(level))]).map((o) => ({ v: o, html: lat(o) })), answer: ans[0] });
    },
    byKey(rest) { const [id, gs, c] = rest.split(":"); return AW[id] ? { id, gs, c } : null; },
  });

  // ---------- praesens of perfectum? ----------
  function ppAmbig(w) {
    const F = vf(w);
    return ["3.enk", "1.mv"].filter((c) => F[`act.praes.${c}`] && F[`act.perf.${c}`] && noMacron(F[`act.praes.${c}`][0]) === noMacron(F[`act.perf.${c}`][0]));
  }
  unit({
    id: "praes_perf", group: "X", label: "Praesens of perfectum? (accidit, venit/vēnit …)", page: "praesens of perfectum",
    rule: "Bij sommige werkwoorden zijn praesens- en perfectumstam gelijk (accidit, solvit, metuimus, incendimus: praesens én perfectum mogelijk). Bij andere verschillen ze enkel in de lengte van de klinker: venit (praes.) ↔ vēnit (perf.), fugimus ↔ fūgimus, videt ↔ vīdit.",
    items: (s) => (tijdOk(s, "perf") ? inRange(s).filter((w) => vs(w) && vs(w).pst && vs(w).kind !== "onr") : []),
    gen(level, w) {
      const F = vf(w), amb = ppAmbig(w);
      const c = amb.length && Math.random() < 0.75 ? pick(amb) : pick(["1.enk", "2.enk", "3.enk", "1.mv", "2.mv", "3.mv"]);
      const t = pick(["praes", "perf"]), f = F[`act.${t}.${c}`][0];
      const isP = (F[`act.praes.${c}`] || []).includes(f), isF = (F[`act.perf.${c}`] || []).includes(f);
      const ans = isP && isF ? "beide" : isP ? "praes" : "perf";
      return base(this, { mode: "mc", instruction: "Praesens, perfectum of allebei mogelijk?", prompt: lat(f) + `<small> (${esc(head(w.la))}: ${esc(w.mid || "")})</small>`, promptClass: "latin",
        options: [{ v: "praes", html: "praesens" }, { v: "perf", html: "perfectum" }, { v: "beide", html: "allebei mogelijk" }], answer: ans,
        answerShown: `${{ praes: "praesens", perf: "perfectum", beide: "praesens én perfectum" }[ans]} <small>(praes. ${esc(F[`act.praes.${c}`][0])} · perf. ${esc(F[`act.perf.${c}`][0])})</small>`,
        tag: "tijd", key: `pp:${w.nr}`, itemLabel: `${w.nr}. ${f}: praes. of perf.`, nr: w.nr });
    },
  });

  // ---------- stappenplan: werkwoorden determineren en vertalen ----------
  const STAP_TIJD = ["praes", "imperf", "fut", "perf", "imp", "inf"];
  const STAP_KEN = { perf: "perfectumstam + -ī, -istī, -it …", imperf: "(ē)ba – bij esse: era", fut: "b + i/o/u/e – erō/eri/eru – losse a/e", praes: "geen kenmerk", inf: "-re (act.) / -rī, -ī (pass.)", imp: "stam (+e) / -te" };
  const PICK_STAP = [
    { label: "stap 1: stam", opts: [{ v: "praesst", html: "praesensstam" }, { v: "perfst", html: "perfectumstam" }] },
    { label: "stap 2: kenmerk", opts: ["perf", "imperf", "fut", "praes", "inf", "imp"].map((t) => ({ v: t, html: esc(STAP_KEN[t]) })) },
    { label: "stap 3: tijd", opts: ["praes", "imperf", "fut", "perf"].map((t) => ({ v: t, html: TIJDL[t] })) },
    { label: "stap 4: vorm", opts: [{ v: "act", html: "actief" }, { v: "pass", html: "passief" }] },
  ];
  const stapKey = (k) => { const x = G.keyParts(k); return x.tijd === "perf" ? `perfst|perf|perf|${x.vorm}` : `praesst|${x.tijd}|${["imp", "inf"].includes(x.tijd) ? "praes" : x.tijd}|${x.vorm}`; };
  const stapOk = (s, k) => { const x = G.keyParts(k); return keyOk(s, k) && STAP_TIJD.includes(x.tijd) && !(x.vorm === "pass" && x.tijd === "perf"); };
  unit({
    id: "stappenplan", group: "V", label: "Stappenplan: werkwoord determineren en vertalen", page: "stappenplan werkwoorden",
    rule: "Stap 1: praesensstam of perfectumstam? (3de stamtijd) → perfectumstam = perfectum actief (-ī, -istī, -it, -imus, -istis, -ērunt: ik zag / ik heb gezien). Stap 2: (ē)ba of era (esse)? → imperfectum. Stap 3: b + i/o/u/e, erō/eri/eru (esse) of een losse a/e? → futurum simplex. Anders → praesens. Uitgang -ō/-m, -s, -t … = actief; -or/-r, -ris, -tur … = passief. Infinitief: -re (act.), -rī/-ī (pass.); imperatief: stam (+e) / -te.",
    items: (s) => inRange(s).filter((w) => vs(w) && Object.keys(vf(w)).some((k) => stapOk(s, k))),
    gen(level, w, s) {
      const F = vf(w), ks = Object.keys(F).filter((k) => stapOk(s, k));
      const ind = ks.filter((k) => !/\.(imp|inf)\./.test(k)), k = pick(ind.length && Math.random() < 0.85 ? ind : ks), f = F[k][0];
      const all = keysWith(F, f).filter((x) => STAP_TIJD.includes(G.keyParts(x).tijd) && !(G.keyParts(x).vorm === "pass" && G.keyParts(x).tijd === "perf"));
      const inf = head(w.la), nl = uniq(all.flatMap((x) => G.nlAlle(inf, x)));
      return base(this, { mode: "pick", check: "pick", picks: PICK_STAP, valid: uniq(all.map(stapKey)), instruction: "Volg het stappenplan: stam, kenmerk, tijd en vorm.",
        prompt: lat(f), promptClass: "latin", hint: level === "hard" ? "" : `van ${inf}${w.mid ? ", " + w.mid : ""} – ${w.nl}`,
        answerShown: uniq(all.map(wwTxt)).join(" <i>of</i> ") + (nl.length ? ` – <i>${esc(nl.join(" / "))}</i>` : "") + ` <small>(${esc(inf)})</small>`,
        page: `§${w.sec} · nr. ${w.nr}`, tag: "bepalen_ww", key: `stap:${w.nr}`, itemLabel: `${w.nr}. ${f}: stappenplan`, nr: w.nr });
    },
  });

  // ---------- bordschema: praesens én perfectum ----------
  const BORD = G.BORD_PP.map(([f, pr, pf, uitleg]) => ({ f, pr, pf, uitleg }));
  unit({
    id: "bord_pp", group: "X", label: "Praesens én perfectum: welke vertaling? (solvit, venit, fugī …)", page: "bordschema perfectum actief",
    rule: "Let vooral op bij -it / -i-t, -imus / -i-mus en -ī: solvit = hij maakt los én hij heeft losgemaakt; venit = hij komt (veni-t) of hij is gekomen (vēn-it); solvī = losgemaakt worden of ik heb losgemaakt; venī = kom! of ik ben gekomen. Soms maar 1 letter verschil: iuvat ↔ iuvit, videt ↔ vidit, respondet ↔ respondit.",
    items: (s) => (tijdOk(s, "perf") && tijdOk(s, "praes") && soortOk(s, { soort: "ww" }) ? BORD : []), noRange: true,
    gen(level, it) {
      const both = it.pr && it.pf, one = it.pr || it.pf;
      const partner = BORD.find((x) => x !== it && x.f.slice(0, 3) === it.f.slice(0, 3) && !(x.pr && x.pf));
      const ans = both ? `${it.pr} <i>én</i> ${it.pf}` : one;
      const fout = both ? [`enkel: ${it.pr}`, `enkel: ${it.pf}`]
        : [partner ? partner.pr || partner.pf : "", partner ? `${partner.pr || it.pr} <i>én</i> ${partner.pf || it.pf}` : ""];
      const extra = shuffle(BORD.filter((x) => x !== it && x !== partner).map((x) => x.pr || x.pf)).find((x) => x !== one);
      if (level !== "easy" && extra) fout.push(extra);
      const opts = shuffle([ans, ...uniq(fout).filter((x) => x && x !== ans)]);
      return base(this, { mode: "mc", instruction: both ? "Welke vertaling(en) zijn mogelijk?" : "Wat betekent deze vorm?", prompt: lat(it.f), promptClass: "latin",
        options: opts.map((o) => ({ v: o, html: o })), answer: ans, answerShown: `${ans} <small>(${esc(it.uitleg)})</small>`, tag: "tijd",
        key: `bord:${it.f}`, itemLabel: `${it.f}: praesens én perfectum` });
    },
    byKey(rest) { return BORD.find((x) => x.f === rest); },
  });

  // ============================================================
  // KLEINE TOETS (zoals in de klas): vormen zonder lengtetekens, alle mogelijkheden,
  // wat past niet, zet in de juiste tabel, determineren met grondwoord
  // ============================================================
  const KT_TIJD = ["praes", "imperf", "fut", "perf", "imp", "inf"];
  const KT_NAAM = { praes: "praesens", imperf: "imperfectum", fut: "futurum simplex", perf: "perfectum", imp: "imperatief", inf: "infinitief" };
  // welke sleutels tellen mee: enkel de tijden van de kleine toets (perfectum enkel actief)
  const ktOk = (s, k) => { const x = G.keyParts(k); return KT_TIJD.includes(x.tijd) && !(x.vorm === "pass" && x.tijd === "perf") && keyOk(s, k); };
  const ktKeys = (w, s) => Object.keys(vf(w)).filter((k) => ktOk(s, k));
  const plain = (f) => noMacron(f);
  // alle lezingen van een vorm zonder lengtetekens (binnen de toegelaten tijden)
  // index per werkwoord (en per keuze van tijden): vorm zonder lengtetekens → sleutels
  const LEZ = new Map();
  function lezIndex(w, s) {
    const sig = `${w.nr}|${JSON.stringify(tijdenOf(s))}|${s && s._passVolt}|${s && s._onlyPass}`;
    let m = LEZ.get(sig);
    if (!m) { m = new Map(); const F = vf(w); Object.keys(F).forEach((k) => { if (!ktOk(s, k)) return; F[k].forEach((x) => { const p = plain(x); if (!m.has(p)) m.set(p, []); if (!m.get(p).includes(k)) m.get(p).push(k); }); }); LEZ.set(sig, m); }
    return m;
  }
  const lezingen = (w, f, s) => lezIndex(w, s).get(plain(f)) || [];
  const ktItems = (s) => (tijdenOf(s) && !tijdenOf(s).some((t) => KT_TIJD.includes(t)) ? [] : inRange(s).filter((w) => vs(w) && soortOk(s, w) && ktKeys(w, s).length));
  // feedforward per lezing (zoals de leerkracht het noteert)
  function waarom(w, k) {
    const v = vs(w), x = G.keyParts(k), kind = v.kind === "onr" ? v.base : v.kind;
    if (x.tijd === "perf") return v.pst ? `perfectumstam ${v.pst}- (3de stamtijd ${v.perf}) + uitgang` : "perfectum";
    if (x.tijd === "imperf") return kind === "esse" ? "era = imperfectum van esse" : "kenletters -ba- / -ēba-";
    if (x.tijd === "fut") {
      if (kind === "esse") return "erō, eris … erunt = futurum van esse";
      if (kind === "1" || kind === "2" || kind === "īre") return "kenletter -b- + bindklinker (bō, bis … bunt)";
      return "kenletter -ē- (in de 1ste p. enk. -a-): futurum van tegere/audīre/capere-werkwoorden";
    }
    if (x.tijd === "imp") return "imperatief: stam (+e) / -te";
    if (x.tijd === "inf") return x.vorm === "act" ? "infinitief actief op -re" : "infinitief passief op -rī / -ī";
    if (kind === "2") return "de e hoort bij de stam (monē-): praesens, géén futurum";
    if (kind === "3" || kind === "3io") return "geen kenletter; bindklinker -i- / -u- (tegis, tegitis, tegunt)";
    return "geen kenletter: praesens";
  }
  const lezingTxt = (w, k) => `${esc(wwTxt(k))} <small>– ${esc(waarom(w, k))}</small>`;
  function nlNodig(w, ks) { const inf = head(w.la); return ks.filter((k) => !/\.(imp|inf)\./.test(k)).map((k) => ({ k, acc: uniq(G.nlAlle(inf, k).flatMap((x) => nlAccepted(x, k))), toon: G.nlAlle(inf, k) })); }
  const nosp = (x) => x.replace(/\s+/g, "");
  function checkNlAlle(text, nodig) {
    const segs = String(text || "").split(/\s*(?:\/|,|;|\+|\bof\b|\ben\b)\s*/i).map(norm).filter(Boolean);
    const hit = (n) => segs.some((sg) => n.acc.includes(sg) || n.acc.some((a) => nosp(a) === nosp(sg) || (a.length > 8 && lev(a, sg) <= 1)));
    return nodig.filter((n) => !hit(n));
  }

  // ---------- K1. geef de tijd en vertaal: alle mogelijkheden ----------
  unit({
    id: "alle_mog", group: "V", label: "Geef de tijd en vertaal – alle mogelijkheden (zoals op de toets)", page: "kleine toets",
    rule: "Een vorm zonder lengtetekens kan meer dan één tijd zijn: invenimus = praesens (wij vinden) én perfectum (wij vonden / hebben gevonden). Kijk eerst: perfectumstam (3de stamtijd)? Kenletters ba / bi-bo-bu-be / losse e? Geef álle mogelijkheden.",
    items: (s) => ktItems(s),
    gen(level, w, s) {
      const F = vf(w), ks = ktKeys(w, s), inf = head(w.la);
      const amb = ks.filter((k) => uniq(lezingen(w, F[k][0], s).map((x) => G.keyParts(x).tijd)).length > 1);
      const k = amb.length && Math.random() < 0.5 ? pick(amb) : pick(ks), f = plain(F[k][0]);
      const lez = lezingen(w, F[k][0], s), cats = uniq(lez.map((x) => G.keyParts(x).tijd));
      const nodig = nlNodig(w, lez), metNl = level !== "easy" && nodig.length && nodig.every((n) => n.acc.length);
      const toonNl = nodig.filter((n) => n.toon.length).map((n) => n.toon.join(" / "));
      return base(this, { mode: "multi", check: "allemog", instruction: `Geef de tijd${metNl ? " en vertaal" : ""}. Geef <b>alle</b> mogelijkheden.`, prompt: lat(f) + `<small> (${esc(inf)}${w.mid ? ", " + esc(w.mid) : ""})</small>`, promptClass: "latin",
        multiLabel: "tijd(en)", opts: KT_TIJD.map((t) => ({ v: t, html: KT_NAAM[t] })), answerSet: cats, cats, nodig: metNl ? nodig : [],
        textLabel: metNl ? "vertaling(en) – scheid met / " : "", textPh: "bv. wij vinden / wij vonden",
        answerShown: lez.map((x) => lezingTxt(w, x)).join("<br>") + (toonNl.length ? `<br><b>${esc(toonNl.join(" · "))}</b>` : ""),
        page: `§${w.sec} · nr. ${w.nr}`, tag: "tijd", key: `allm:${w.nr}`, itemLabel: `${w.nr}. ${f}: ${cats.map((c) => KT_NAAM[c]).join(" + ")}`, nr: w.nr });
    },
  });

  // ---------- K2. wat past niet in het rijtje, en waarom? ----------
  const ODD_SLOTS = Array.from({ length: 15 }, (_, i) => ({ slot: i }));
  unit({
    id: "odd_one", group: "V", label: "Wat past niet in het rijtje, en waarom?", page: "kleine toets",
    rule: "Zoek wat de vormen gemeen hebben (bv. allemaal perfectum: -ī, -ērunt na de perfectumstam). De indringer lijkt erop, maar is iets anders: redi = imperatief van redīre, poterunt = futurum van posse.",
    items: (s) => (ktItems(s).length >= 6 ? ODD_SLOTS : []), noRange: true,
    gen(level, it, s) {
      const ws = ktItems(s);
      for (let poging = 0; poging < 60; poging++) {
        const w0 = pick(ws), kA = pick(ktKeys(w0, s)), tA = G.keyParts(kA).tijd;
        // vier vormen van dezelfde tijd, persoon en getal
        const A = uniq(shuffle(ws).filter((w) => vf(w)[kA] && ktOk(s, kA)).map((w) => plain(vf(w)[kA][0]))).slice(0, 4);
        if (A.length < 4) continue;
        const end = (f) => f.slice(-2), ends = new Set(A.map(end));
        const kand = [];
        shuffle(ws).slice(0, 80).forEach((w) => lezIndex(w, s).forEach((ks, f) => {
          if (A.includes(f)) return;
          const cats = uniq(ks.map((y) => G.keyParts(y).tijd)); if (cats.includes(tA)) return;
          kand.push({ f, cats, w, k: ks[0], mooi: ends.has(end(f)) });
        }));
        const mooi = kand.filter((x) => x.mooi), I = pick(mooi.length ? mooi : kand);
        if (!I) continue;
        const rij = shuffle([...A, I.f]);
        const redenen = KT_TIJD.filter((t) => t !== tA);
        return base(this, { mode: "pick", check: "pick", instruction: "Wat past niet in het rijtje? Zeg ook waarom.", prompt: rij.map(lat).join(" – "), promptClass: "latin",
          picks: [{ label: "past niet", opts: rij.map((f) => ({ v: f, html: lat(f) })) }, { label: "waarom", opts: redenen.map((t) => ({ v: t, html: `is ${KT_NAAM[t]} <small>(de rest: ${KT_NAAM[tA]})</small>` })) }],
          valid: I.cats.map((c) => `${I.f}|${c}`),
          answerShown: `<b>${esc(I.f)}</b> = ${I.cats.map((c) => KT_NAAM[c]).join(" of ")} van ${esc(head(I.w.la))} (${esc(waarom(I.w, I.k))}); de andere zijn ${KT_NAAM[tA]}`,
          tag: "tijd", key: `odd:${it.slot}`, itemLabel: `rijtje ${it.slot + 1}: ${I.f} past niet` });
      }
      return null;
    },
    byKey(rest) { return ODD_SLOTS[+rest]; },
  });

  // ---------- K3. zet in de juiste tabel ----------
  const TAB_SLOTS = Array.from({ length: 10 }, (_, i) => ({ slot: i }));
  const KOL = ["praes", "imperf", "fut", "perf"], kolOf = (t) => (t === "imp" || t === "inf" ? "praes" : t);
  unit({
    id: "tabel_sort", group: "V", label: "Zet in de juiste tabel (praesens, imperfectum, futurum, perfectum)", page: "kleine toets",
    rule: "Perfectum = perfectumstam (3de stamtijd) + -ī, -istī, -it … · kenletters bi/bo/bu/be of losse e = futurum simplex · ba = imperfectum · -itis (praesens) ≠ -istis (perfectum) · dubbele vormen (occidit, veni) in twee kolommen · imperatief en infinitief bij het praesens · een kolom mag leeg blijven.",
    items: (s) => (ktItems(s).length >= 6 ? TAB_SLOTS : []), noRange: true,
    gen(level, it, s) {
      const ws = ktItems(s), n = level === "easy" ? 6 : level === "hard" ? 12 : 10, rows = [], seen = new Set();
      const leeg = Math.random() < 0.25 ? pick(KOL.filter((c) => c !== "perf" && c !== "praes")) : null;
      const doelen = KOL.filter((c) => c !== leeg && (c === "praes" || tijdOk(s, c)));
      for (let t = 0; rows.length < n && t < 600; t++) {
        const doel = doelen[rows.length % doelen.length]; // evenwichtig over de kolommen
        const w = pick(ws), ks = ktKeys(w, s).filter((k) => kolOf(G.keyParts(k).tijd) === doel);
        if (!ks.length) continue;
        const k = pick(ks), f = plain(vf(w)[k][0]);
        if (seen.has(f)) continue;
        const cols = uniq(lezingen(w, vf(w)[k][0], s).map((x) => kolOf(G.keyParts(x).tijd)));
        if (leeg && cols.includes(leeg)) continue;
        const dubbel = cols.length > 1;
        if (!dubbel && rows.filter((r) => r.cols.length > 1).length < 2 && rows.length >= n - 2) continue; // minstens twee dubbele vormen
        seen.add(f); rows.push({ f, w, k, cols, lez: lezingen(w, vf(w)[k][0], s) });
      }
      const answerShown = KOL.map((c) => `<b>${KT_NAAM[c]}</b>: ${rows.filter((r) => r.cols.includes(c)).map((r) => esc(r.f)).join(", ") || "<i>geen</i>"}`).join("<br>");
      rows.sort(() => Math.random() - 0.5);
      return base(this, { mode: "grid", check: "grid", instruction: "Zet in de juiste tabel. Een vorm kan in twee kolommen horen; een kolom mag leeg blijven.", prompt: "", rowClass: "latin",
        rows: rows.map((r) => ({ html: esc(r.f) })), cols: KOL.map((c) => ({ v: c, html: { praes: "praes.", imperf: "imperf.", fut: "fut. s.", perf: "perf." }[c] })), answerGrid: rows.map((r) => r.cols),
        uitleg: rows.map((r) => `${r.f}: ${r.lez.map((x) => `${wwTxt(x)} van ${head(r.w.la)}`).join(" of ")}`),
        answerShown, tag: "tijd", key: `tab:${it.slot}`, itemLabel: `tabel ${it.slot + 1}: ${rows.map((r) => r.f).join(", ")}` });
    },
    byKey(rest) { return TAB_SLOTS[+rest]; },
  });

  // ---------- K4. determineren mét grondwoord ----------
  unit({
    id: "det_lemma", group: "V", label: "Determineer en geef het grondwoord (fiebat, rettulistis, feretis …)", page: "kleine toets",
    rule: "Tempel: vorm – wijs – tijd – persoon – getal, en van welk werkwoord (de infinitief uit de woordenlijst). Let op samengestelde werkwoorden: rettulistis → referre, reditis → redīre. Losse e na de stam = futurum (feretis).",
    items: (s) => ktItems(s),
    gen(level, w, s) {
      const F = vf(w), k = pick(ktKeys(w, s)), f = plain(F[k][0]), lez = lezingen(w, F[k][0], s), inf = head(w.la);
      const pre = (a, b) => { let i = 0; while (i < a.length && i < b.length && plain(a[i]) === plain(b[i])) i++; return i; };
      const v0 = vs(w), kin = (x) => vs(x) && (vs(x).base || vs(x).kind) === (v0.base || v0.kind);
      const andere = uniq(shuffle(WOORDEN.filter((x) => x.soort === "ww" && vs(x) && head(x.la) !== inf)).sort((a, b) => pre(head(b.la), f) + (kin(b) ? 1 : 0) - (pre(head(a.la), f) + (kin(a) ? 1 : 0))).map((x) => head(x.la))).slice(0, 3);
      const lem = shuffle([inf, ...andere]);
      return base(this, { mode: "pick", check: "pick", instruction: "Determineer en geef het grondwoord.", prompt: lat(f), promptClass: "latin",
        picks: [...pickWW(KT_TIJD.filter((t) => tijdOk(s, t) || t === "imp" || t === "inf")), { label: "werkwoord", opts: lem.map((x) => ({ v: x, html: lat(x) })) }],
        valid: lez.map((x) => `${anWW(x)}|${inf}`), answerShown: lez.map((x) => lezingTxt(w, x)).join("<br>") + ` <small>van <b>${esc(inf)}</b>${w.mid ? ", " + esc(w.mid) : ""} (${esc(w.nl)})</small>`,
        page: `§${w.sec} · nr. ${w.nr}`, tag: "bepalen_ww", key: `detl:${w.nr}`, itemLabel: `${w.nr}. ${f}: determineren + grondwoord`, nr: w.nr });
    },
  });

  // ============================================================
  // TOETS SAMENSTELLEN
  // ============================================================
  // naamwoord-grammatica (naamvallen, voorzetsels, voornaamwoorden, modeltabellen) valt weg als substantieven én adjectieven uitgevinkt zijn
  const nomOk = (s) => !s || !Array.isArray(s.woordsoorten) || s.woordsoorten.includes("nw") || s.woordsoorten.includes("bn");
  const items = (u, s) => (u.nom && !nomOk(s) ? [] : u.items(s));
  function makeQuiz(s) {
    const sel = UNITS.filter((u) => s.units.includes(u.id) && items(u, s).length);
    if (!sel.length) return [];
    const out = [];
    if (s.count === "all") {
      sel.forEach((u) => items(u, s).forEach((it) => { const q = u.gen(s.level, it, s); if (q) out.push(q); }));
      return s.ordered ? out : shuffle(out);
    }
    const decks = {};
    for (let i = 0; out.length < s.count && i < s.count * 4; i++) {
      // vertaling en middenkolom krijgen meer gewicht dan grammatica
      const weighted = sel.flatMap((u) => (/W$/.test(u.group) ? [u, u, u] : [u]));
      const u = pick(weighted);
      if (!decks[u.id] || !decks[u.id].length) decks[u.id] = shuffle(items(u, s));
      const q = u.gen(s.level, decks[u.id].pop(), s);
      if (q) out.push(q);
    }
    return shuffle(out);
  }
  const countAll = (s) => UNITS.filter((u) => s.units.includes(u.id)).reduce((a, u) => a + items(u, s).length, 0);
  // foutgerichte toets: vraag opnieuw maken op basis van de bewaarde sleutel (bv. "vertalen:352")
  const KEY_UNIT = { vertalen: "vertalen", midden: "midden", herkennen: "herkennen", vv: "voorvoegsels", dekl: "verbuiging", gs: "geslacht", verv: "vervoeging", dat: "datief", sfx: "achtervoegsels",
    nvorm: "nw_vorm", ntab: "nw_tabel", nbep: "nw_bepalen", cong: "congruentie", bn2: "bn2", mod: "modellen",
    wbep: "ww_bepalen", wvorm: "ww_vorm", wtab: "ww_tabel", wspl: "ww_splitsen", verw: "ww_verwar", winf: "ww_inf", wmod: "ww_model", wvert: "ww_vertalen", regel: "regels",
    fz: "functies", vz: "voorzetsels", vnwp: "vnw_pers", vnwz: "vnw_zin", bez: "vnw_bez", aw: "aanw_bep", awc: "aanw_cong", awv: "aanw_vorm", pp: "praes_perf", cr: "cregels", pvt: "p_tabel", pvtn: "p_tabnl", pvv: "p_vorm", pvn: "p_nl", pvz: "p_invul", pvb: "p_bez", pvr: "p_bez", pvtb: "p_tabblanco", stap: "stappenplan", bord: "bord_pp", allm: "alle_mog", odd: "odd_one", tab: "tabel_sort", detl: "det_lemma" };
  // unitHint (doorloop): het onderdeel waaruit de vraag kwam, bv. een caput-onderdeel dat dezelfde sleutels gebruikt als het algemene
  function fromKey(key, level, s = {}, unitHint) {
    const i = key.indexOf(":"), pre = key.slice(0, i), rest = key.slice(i + 1), u = UNITS.find((x) => x.id === KEY_UNIT[pre]);
    if (!u) return null;
    const all = { bereik: [MIN, MAX] };
    Object.assign(all, { nwKlasse: s.nwKlasse, wwTijd: s.wwTijd, nwKlassen: s.nwKlassen, wwTijden: s.wwTijden, woordsoorten: s.woordsoorten, midWW: s.midWW });
    if (unitHint && unitHint !== u.id) {
      const W = UNITS.find((x) => x.id === unitHint), S = { ...s, ...all };
      if (W) {
        const it = W.byKey ? W.byKey(rest) : pre === "wvert" ? W.items(S).find((x) => head(x.la) === rest) : W.items(S).find((x) => x.nr === +rest);
        if (it) return W.gen(level, it, S);
      }
    }
    if (pre === "sfx") { const it = SFX_ITEMS.find((x) => (x.t === "duidt" ? x.g.sfx : x.w[2]) === rest); return it ? u.gen(level, it, all) : null; }
    if (pre === "mod") { const it = MOD_ITEMS.find((x) => modKey(x) === key); return it ? u.gen(level, it, all) : null; }
    if (pre === "wvert") { const it = VERT_ITEMS.find((x) => head(x.la) === rest); return it ? u.gen(level, it, all) : null; }
    if (pre === "regel") { const it = REGEL_ITEMS.find((x) => x.id === rest); return it ? u.gen(level, it, all) : null; }
    if (u.byKey) { const it = u.byKey(rest); return it ? u.gen(level, it, all) : null; }
    const nr = +rest, r = s.bereik || [MIN, MAX];
    if (!u.noRange && (nr < r[0] || nr > r[1])) return null; // buiten het gekozen bereik
    const it = u.items({ bereik: [nr, nr] }).find((x) => x.nr === nr);
    return it ? u.gen(level, it, all) : null;
  }
  function regen(q, level) {
    return (q.key && fromKey(q.key, level)) || { ...q };
  }

  // ============================================================
  // VERBETEREN
  // ============================================================
  function check(given, q, level) {
    let r;
    if (q.mode === "mc") r = given === q.answer ? { status: "correct" } : { status: "wrong", tag: q.tag || (q.unit === "vertalen" ? "betekenis" : "fout") };
    else if (q.check === "mid") r = checkMid(given, q, level);
    else if (q.check === "form") r = formResult(bestOf(given, q.accepted), q.accepted[0], q.tag);
    else if (q.check === "ovnl") { const x = nlCell(given, q.nlAcc); r = x === "ok" ? { status: "correct" } : x === "spelling" ? { status: "spelling", tag: "spelling" } : { status: "wrong", tag: q.tag }; }
    else if (q.check === "ttab") {
      const ok = q.spec.map((p, i) => ttOk(given[i], p));
      const n = ok.filter(Boolean).length;
      r = n === ok.length ? { status: "correct", cellOk: ok } : { status: "wrong", tag: q.tag, cellOk: ok, note: `${n} van ${ok.length} vakjes juist. De juiste antwoorden staan in het groen onder de foute vakjes.` };
    }
    else if (q.check === "vertaalzin") r = vzCheck(given, q);
    else if (q.check === "volg") r = given === q.accepted[0] ? { status: "correct" } : { status: "wrong", tag: q.tag };
    else if (q.check === "vtab") {
      const ok = q.spec.map((x, i) => (x.soort === "la" ? latAll(given[i], x.exp) : nlCell(given[i], x.exp) === "ok"));
      const n = ok.filter(Boolean).length;
      r = n === ok.length ? { status: "correct", cellOk: ok } : { status: "wrong", tag: q.tag, cellOk: ok, note: `${n} van ${ok.length} vakjes juist. De juiste vormen staan in het groen onder de foute vakjes.` };
    }
    else if (q.check === "ovtab") {
      const res = q.spec.map((c, i) => (c.la ? bestOf(given[i], c.la) : nlCell(given[i], c.nl)));
      const bad = q.spec.filter((c, i) => res[i] !== "ok" && res[i] !== "macron").map((c) => c.lbl);
      r = !bad.length ? { status: "correct" } : { status: "wrong", tag: q.tag, note: `${q.spec.length - bad.length} van ${q.spec.length} juist. Fout: ${bad.join(", ")}.` };
    }
    else if (q.check === "table") {
      const res = given.map((g, i) => bestOf(g, q.acc[i]));
      const bad = q.cells.map((c, i) => (res[i] === "ok" || res[i] === "macron" ? null : q.fields[i].label)).filter(Boolean);
      if (!bad.length) r = res.includes("macron") ? { status: "correct", note: "Let wel op de lengtetekens (zie hieronder)." } : { status: "correct" };
      else r = { status: "wrong", tag: q.tag, note: `${q.cells.length - bad.length} van ${q.cells.length} juist. Fout: ${bad.join(", ")}.` };
      if (r.status === "correct" && res.includes("macron")) r.note = `Met lengtetekens: ${q.acc.map((a) => a[0]).join(", ")}`;
    } else if (q.check === "allemog") {
      const sel = (given && given.sel) || [], te = q.cats.filter((c) => !sel.includes(c)), teveel = sel.filter((c) => !q.cats.includes(c));
      const mis = q.nodig.length ? checkNlAlle(given && given.text, q.nodig) : [];
      if (!te.length && !teveel.length && !mis.length) r = { status: "correct" };
      else r = { status: "wrong", tag: te.length && q.cats.length > 1 ? "dubbel" : "tijd",
        note: [te.length ? `Vergeten: ${te.map((c) => KT_NAAM[c]).join(", ")}.` : "", teveel.length ? `Niet mogelijk: ${teveel.map((c) => KT_NAAM[c]).join(", ")}.` : "", !te.length && !teveel.length && mis.length ? "De tijden zijn juist, de vertaling niet (volledig)." : mis.length ? "Ook de vertaling is niet (volledig) juist." : ""].filter(Boolean).join(" ") };
    } else if (q.check === "grid") {
      const fout = q.answerGrid.map((a, i) => { const g = (given || [])[i] || []; return a.length === g.length && a.every((c) => g.includes(c)) ? null : q.rows[i].html; }).filter(Boolean);
      r = !fout.length ? { status: "correct" } : { status: "wrong", tag: fout.length && q.answerGrid.some((a) => a.length > 1) ? "dubbel" : "tijd", note: `${q.rows.length - fout.length} van ${q.rows.length} juist. Fout: ${fout.join(", ")}. (${q.uitleg.filter((u) => fout.includes(u.split(":")[0])).join(" · ")})` };
    } else if (q.check === "pick") {
      const key = given.join("|");
      if (q.valid.includes(key)) r = { status: "correct" };
      else {
        const lbl = q.picks.map((x) => x.label);
        const best = q.valid.map((v) => v.split("|")).map((v) => v.map((x, i) => x === given[i])).sort((a, b) => b.filter(Boolean).length - a.filter(Boolean).length)[0];
        const ok = lbl.filter((_, i) => best[i]), ko = lbl.filter((_, i) => !best[i]);
        r = { status: "wrong", tag: q.tag, note: ok.length ? `Juist: ${ok.join(", ")}. Fout: ${ko.join(", ")}.` : "" };
      }
    } else if (q.check === "split") {
      const t = String(given).trim().toLowerCase().split(/\s*[-\/|·.\s]\s*/).filter(Boolean);
      const res = t.length === q.parts.length ? worst(q.parts.map((p, i) => (iEq(t[i]) === iEq(p) ? "ok" : noMacron(iEq(t[i])) === noMacron(iEq(p)) ? "macron" : null))) : null;
      r = res === "ok" ? { status: "correct" } : res === "macron" ? { status: "correct", note: `Met lengtetekens: ${q.parts.join("-")}` } : { status: "wrong", tag: "splitsen" };
    } else if (q.check === "nlww") {
      const g = norm(given);
      r = q.accepted.includes(g) ? { status: "correct" } : q.accepted.some((a) => lev(a, g) <= 1) ? { status: "spelling", tag: "spelling" } : { status: "wrong", tag: "vertalen_ww" };
    }
    else if (q.check === "lemma") {
      const t = tokens(given)[0], c = cmpTok(t, q.target);
      r = c === "ok" ? { status: "correct" } : c === "macron" ? { status: "correct", note: `Met lengtetekens: ${q.target}` } : c === "spelling" ? { status: "spelling", tag: "spelling" } : { status: "wrong", tag: "middenkolom" };
    } else r = checkNl(given, q);
    // punten: lengtetekens tellen nooit mee; "bijna volledig" (geslacht vergeten) telt niet op niveau moeilijk
    r.points = r.status === "correct" ? 1 : (r.status === "lengteteken" || r.status === "partial") ? (level === "hard" ? 0 : 1) : 0;
    if (r.status === "partial" && level === "hard") r.strictNote = "(op 'Moeilijk' moet alles volledig zijn)";
    return r;
  }

  // ============================================================
  // FOUTANALYSE
  // ============================================================
  function conclusions(results) {
    const out = [], total = results.length, pts = results.reduce((a, r) => a + r.points, 0), pct = total ? Math.round((pts / total) * 100) : 0;
    out.push(pct >= 90 ? { type: "good", text: `Knap! ${pct}% juist.` } : pct >= 70 ? { type: "ok", text: `${pct}% juist: een goede basis, nog enkele werkpunten.` } : { type: "bad", text: `${pct}% juist: deze woorden moeten nog grondig herhaald worden.` });
    const tags = {};
    results.forEach((r) => { if (r.status !== "correct" && r.tag && TAGS[r.tag]) tags[r.tag] = (tags[r.tag] || 0) + 1; });
    Object.entries(tags).sort((a, b) => b[1] - a[1]).forEach(([t, n]) => out.push({ type: n >= 2 ? "bad" : "ok", text: `<b>${TAGS[t].title}</b> (${n}×): ${TAGS[t].advice}` }));
    const pRes = results.filter((r) => r.q && r.q.group === "P");
    if (pRes.length) {
      const pf = pRes.filter((r) => r.status !== "correct");
      out.push(!pf.length ? { type: "good", text: `🎯 Voornaamwoorden: <b>perfect</b> (${pRes.length}/${pRes.length}). Herhaal af en toe op 'Moeilijk' om het zo te houden.` }
        : { type: "bad", text: `🎯 Voornaamwoorden: ${pRes.length - pf.length}/${pRes.length}. Het doel is <b>100%</b>: oefen de fouten opnieuw (knop hieronder) tot alles juist is, en doe daarna de doorloop op 'Moeilijk'. Fout: ${uniq(pf.map((r) => r.q.itemLabel)).slice(0, 8).map(esc).join(" · ")}` });
    }
    const wrongNrs = uniq(results.filter((r) => !r.points && r.q.nr).map((r) => r.q.nr)).sort((a, b) => a - b);
    if (wrongNrs.length) out.push({ type: "ok", text: `Herhaal de woorden met nummer: ${wrongNrs.join(", ")}.` });
    if (!results.some((r) => r.status !== "correct") && total) out.push({ type: "good", text: "Geen enkele fout. Probeer eens <i>moeilijk</i> of een groter bereik." });
    return out;
  }

  // ============================================================
  // KAARTEN (studiemodule): eerst de betekenis, pas daarna de middenkolom
  //   na: "vertalen:<nr>" → de middenkolomkaart komt pas als de betekenis zit
  // ============================================================
  const SOORT_NAAM = { nw: "zelfst. naamwoord", bn: "bijv. naamwoord", ww: "werkwoord", bw: "bijwoord", vw: "voegwoord" };
  const wordInfo = (w) => [
    w.soort === "nw" && w.gs ? `${GS_NAAM[w.gs]}${w.dekl ? " · " + DEKL_NAAM[w.dekl] : ""}` : w.soort === "ww" && w.verv ? VERV_NAAM[w.verv] : SOORT_NAAM[w.soort] || "",
    w.naamval ? "+ " + w.naamval : "",
  ].filter(Boolean).join(" · ");
  // ============================================================
  // P. OVERZICHT PERSOONLIJK EN BEZITTELIJK VOORNAAMWOORD (perfect kennen)
  // Examenvorm = invuloefeningen: op elk niveau zelf invullen (geen meerkeuze).
  // makkelijk = met hulp (vertaling of woordenbank) · normaal = zonder hulp · moeilijk = zonder hulp, elk vakje moet juist zijn
  // ============================================================
  const OV = G.VNW_OV, OV_NV = ["nom", "acc", "gen", "dat", "abl"];
  const ovCells = (k) => OV_NV.filter((n) => k.c[n]);
  const ovLa = (k, n) => k.c[n][0].split("/");
  const NV_VOL = { nom: "nominatief", acc: "accusatief", gen: "genitief", dat: "datief", abl: "ablatief" };
  const nlVar = (x) => { const v = [x]; if (/\(/.test(x)) v.push(x.replace(/\(([^)]*)\)/g, "$1"), x.replace(/\s*\([^)]*\)\s*/g, " ")); return uniq(v.map((y) => norm(y).replace(/[,/]+/g, " ").replace(/\s+/g, " ").trim())); };
  function nlCell(given, list) {
    const g = norm(given).replace(/[,/]+/g, " ").replace(/\s+/g, " ").trim(), acc = uniq(list.flatMap(nlVar));
    if (!g) return null;
    if (acc.includes(g)) return "ok";
    return acc.some((a) => a.length > 4 && lev(a, g) <= 1) ? "spelling" : null;
  }
  const ovRule = "Ken het overzicht perfect: ego, mē, mihi, mē · tū, tē, tibi, tē · nōs, nōs, nōbīs, nōbīs · vōs, vōs, vōbīs, vōbīs · (refl.) sē, sibi, sē · is, eum, eius, eī, eō · ea, eam, eius, eī, eā · id, id, eius, eī, eō · iī, eōs, eōrum, eīs/iīs · eae, eās, eārum, eīs/iīs · ea, ea, eōrum, eīs/iīs.";
  unit({
    id: "p_tabel", group: "P", label: "Tabel invullen: de Latijnse vormen (per kolom)", page: "overzicht persoonlijk vnw",
    rule: ovRule,
    items: () => OV, noRange: true,
    gen(level, k) {
      const cells = ovCells(k);
      return base(this, { mode: "fields", check: "ovtab", instruction: `Vul de tabel in: <b>${esc(k.titel)}</b>`, prompt: level === "easy" ? `<small>hulp: ${cells.map((n) => esc(k.c[n][1])).join(" · ")}</small>` : "",
        fields: cells.map((n) => ({ label: NVL[n] + (level === "easy" ? ` <small>(${esc(k.c[n][1])})</small>` : ""), short: true })),
        spec: cells.map((n) => ({ la: ovLa(k, n), lbl: NVL[n] })),
        answerShown: cells.map((n) => `${NVL[n]} <span class="latin">${esc(k.c[n][0])}</span> <small>(${esc(k.c[n][1])})</small>`).join(" · "),
        tag: "vnw_ov", key: `pvt:${k.id}`, itemLabel: `tabel ${k.kort} (${k.titel})` });
    },
    byKey(rest) { return OV.find((k) => k.id === rest); },
  });
  unit({
    id: "p_tabnl", group: "P", label: "Tabel invullen: de vertalingen (ik, mij, aan mij, door mij …)", page: "overzicht persoonlijk vnw",
    rule: "Vertaal zoals op het overzicht: nom. ik/jij/wij/jullie/hij/zij/het · acc. mij/jou/ons/jullie/zich(zelf)/hem/haar/het/hen · gen. zijn/haar/hun · dat. aan … (eraan) · abl. door … (erdoor).",
    items: () => OV, noRange: true,
    gen(level, k) {
      const cells = ovCells(k);
      return base(this, { mode: "fields", check: "ovtab", instruction: `Vul de vertalingen in: <b>${esc(k.titel)}</b>`, prompt: "",
        fields: cells.map((n) => ({ label: `${NVL[n]} <span class="latin">${esc(k.c[n][0])}</span>` })),
        spec: cells.map((n) => ({ nl: [k.c[n][1]], lbl: NVL[n] })),
        answerShown: cells.map((n) => `<span class="latin">${esc(k.c[n][0])}</span> = ${esc(k.c[n][1])}`).join(" · "),
        tag: "vnw_ov", key: `pvtn:${k.id}`, itemLabel: `vertalingen ${k.kort} (${k.titel})` });
    },
    byKey(rest) { return OV.find((k) => k.id === rest); },
  });
  const OV_ITEMS = OV.flatMap((k) => ovCells(k).map((n) => ({ k, n })));
  const ovItem = (rest) => { const [id, n] = rest.split(":"); return OV_ITEMS.find((x) => x.k.id === id && x.n === n); };
  unit({
    id: "p_vorm", group: "P", label: "Vul de Latijnse vorm in (naamval + persoon gegeven)", page: "overzicht persoonlijk vnw",
    rule: ovRule,
    items: () => OV_ITEMS, noRange: true,
    gen(level, { k, n }) {
      const bank = level === "easy" ? uniq(ovCells(k).flatMap((m) => ovLa(k, m))) : null;
      return base(this, { mode: "text", lang: "la", check: "form", short: true, accepted: ovLa(k, n),
        instruction: `Vul in: <b>${NV_VOL[n]}</b> – ${esc(k.titel)}`, prompt: `<span class="icon">✍️</span>${esc(k.c[n][1])}`,
        hint: bank ? `kies uit: ${shuffle(bank).join(" · ")}` : "", answerShown: `<span class="latin">${esc(k.c[n][0])}</span>`,
        tag: "vnw_ov", key: `pvv:${k.id}:${n}`, itemLabel: `${NVL[n]} ${k.titel} = ${k.c[n][0]}` });
    },
    byKey: ovItem,
  });
  unit({
    id: "p_nl", group: "P", label: "Vul de vertaling in (Latijn → Nederlands)", page: "overzicht persoonlijk vnw",
    rule: "Vertaal zoals op het overzicht: dat. = aan … (onzijdig: eraan), abl. = door … (onzijdig: erdoor), gen. van is/ea/id = zijn/haar/hun.",
    items: () => OV_ITEMS, noRange: true,
    gen(level, { k, n }) {
      return base(this, { mode: "text", check: "ovnl", nlAcc: [k.c[n][1]], noKeyboard: true,
        instruction: `Vul de vertaling in <small>(${NV_VOL[n]}, ${esc(k.titel)})</small>`, prompt: lat(k.c[n][0]), promptClass: "latin",
        hint: level === "easy" ? `begint met: ${esc(k.c[n][1].slice(0, k.c[n][1].startsWith("aan") || k.c[n][1].startsWith("door") ? k.c[n][1].indexOf(" ") + 2 : 1))}…` : "",
        answerShown: esc(k.c[n][1]), tag: "vnw_ov", key: `pvn:${k.id}:${n}`, itemLabel: `${k.c[n][0]} (${NVL[n]} ${k.titel}) = ${k.c[n][1]}` });
    },
    byKey: ovItem,
  });
  const INV = G.VNW_INVUL.map(([z, nl, la, kol, wat], i) => ({ i, z, nl, la: la.split("/"), kol, wat }));
  const INV_BANK = uniq(INV.flatMap((x) => x.la));
  unit({
    id: "p_invul", group: "P", label: "Invulzinnen: het juiste voornaamwoord (persoonlijk, reflexief, bezittelijk)", page: "overzicht persoonlijk en bezittelijk vnw",
    rule: "Bepaal eerst persoon, getal en naamval (ik/mij/aan mij/door mij …). Verwijst het naar het onderwerp? Dan sē/sibi of suus (zijn/haar/hun eigen). Naar iemand anders? Dan eum, eam, eōs … of eius (zijn/haar) en eōrum/eārum (hun).",
    items: () => INV, noRange: true,
    gen(level, it) {
      const gat = it.z.replace(/\[\[[^\]]+\]\]/, "<b>_______</b>");
      const near = level === "easy" ? uniq([...it.la.slice(0, 1), ...shuffle(INV_BANK.filter((f) => !it.la.includes(f))).slice(0, 4)]) : null;
      return base(this, { mode: "text", lang: "la", check: "form", short: true, accepted: it.la,
        instruction: "Vul het juiste voornaamwoord in.", prompt: `<span class="latin">${gat.replace(/<b>_______<\/b>/, "</span><b>_______</b><span class=\"latin\">")}</span><div class="muted small">${esc(it.nl).replace(/\*([^*]+)\*/, "<b>$1</b>")}</div>`,
        hint: near ? `kies uit: ${shuffle(near).join(" · ")}` : "", answerShown: lat(it.z.replace(/\[\[([^\]]+)\]\]/, "$1")) + ` <small>(${esc(it.la.join(" / "))})</small>`,
        tag: it.kol === "bez" ? "vnw_refl" : "vnw_ov", key: `pvz:${it.i}`, itemLabel: `${it.z.replace(/\[\[([^\]]+)\]\]/, "[$1]")}` });
    },
    byKey(rest) { return INV[+rest]; },
  });
  const BEZ_ITEMS = [...G.BEZ_OV.flatMap((b) => [{ t: "la", b }, { t: "nl", b }]), ...G.BEZ_NIETREFL.map((r) => ({ t: "refl", r }))];
  unit({
    id: "p_bez", group: "P", label: "Bezittelijk voornaamwoord: meus, tuus, suus, noster, vester · eius, eōrum, eārum", page: "overzicht bezittelijk vnw",
    rule: "meus, mea, meum (mijn) · tuus, tua, tuum (jouw) · suus, sua, suum (zijn/haar/hun eigen, reflexief) · noster, nostra, nostrum (ons, onze) · vester, vestra, vestrum (jullie). Alle uitgangen zoals de 1ste klasse. Niet-reflexief: eius (zijn/haar), eōrum/eārum (hun).",
    items: () => BEZ_ITEMS, noRange: true,
    gen(level, it) {
      if (it.t === "la") return base(this, { mode: "fields", check: "ovtab", instruction: "Vul het bezittelijk voornaamwoord in (m. – v. – o.)", prompt: `<span class="icon">✍️</span>${esc(it.b.nl)}`,
        fields: ["m.", "v.", "o."].map((l) => ({ label: l, short: true })), spec: it.b.la.map((f, i) => ({ la: [f], lbl: ["m.", "v.", "o."][i] })),
        answerShown: lat(it.b.la.join(", ")), tag: "vnw_bez", key: `pvb:${it.b.id}:la`, itemLabel: `${it.b.nl} = ${it.b.la.join(", ")}` });
      if (it.t === "nl") return base(this, { mode: "text", check: "ovnl", nlAcc: it.b.acc, noKeyboard: true, instruction: "Vul de betekenis in.", prompt: lat(it.b.la.join(", ")), promptClass: "latin",
        answerShown: esc(it.b.nl), tag: "vnw_bez", key: `pvb:${it.b.id}:nl`, itemLabel: `${it.b.la.join(", ")} = ${it.b.nl}` });
      return base(this, { mode: "text", lang: "la", check: "form", short: true, accepted: it.r.la, instruction: "Welk Latijns woord gebruik je?", prompt: `<span class="icon">✍️</span>${esc(it.r.vraag)}`,
        answerShown: lat(it.r.la[it.r.la.length - 1]), tag: "vnw_refl", key: `pvr:${it.r.id}`, itemLabel: `${it.r.vraag} = ${it.r.la[0]}` });
    },
    byKey(rest) { const [id, t] = rest.split(":"); return t ? BEZ_ITEMS.find((x) => x.b && x.b.id === id && x.t === t) : BEZ_ITEMS.find((x) => x.r && x.r.id === id); },
  });
  // ---------- de tabellen van het overzicht letterlijk: tabel met lege vakjes ----------
  const VT_TABS = [
    { id: "t12", titel: "Persoonlijk voornaamwoord (zelfstandig) – 1ste en 2de persoon", head: [[{ h: "" }, { h: "1e p. ev." }, { h: "2e p. ev." }, { h: "1e p. mv." }, { h: "2e p. mv." }]], cols: ["ego", "tu", "nos", "vos"] },
    { id: "t3", titel: "Persoonlijk voornaamwoord – 3de persoon", head: [[{ h: "" }, { h: "3e p. ev." }, { h: "3e p. ev.", span: 3 }, { h: "3e p. mv.", span: 3 }], [{ h: "" }, { h: "reflexief" }, { h: "niet-reflexief", span: 3 }, { h: "niet-reflexief", span: 3 }]], cols: ["se", "is", "ea", "id", "ii", "eae", "eao"] },
    { id: "tb", titel: "Bezittelijk voornaamwoord (bijvoeglijk / bij een substantief) – alle uitgangen zoals de 1ste klasse", head: [[{ h: "" }, { h: "Latijn" }, { h: "betekenis" }]], bez: true },
  ];
  const VT_MODES = { la: "de Latijnse vormen", nl: "de vertalingen", mix: "Latijn én vertaling" };
  const VT_ITEMS = VT_TABS.flatMap((t) => Object.keys(VT_MODES).map((m) => ({ t, m })));
  // opbouw: rijen met cellen, elke cel = lijst van delen { t (vast) } of { soort: "la"|"nl", exp, lbl }
  function vtBuild(t) {
    if (t.bez) {
      const rows = G.BEZ_OV.map((b) => ({ th: b.id === "suus" ? "reflexief" : "", cells: [[{ soort: "la", exp: b.la, toon: b.la.join(", "), lbl: b.acc[0], wide: true }], [{ soort: "nl", exp: [...b.acc, b.nl], toon: b.acc[0], lbl: b.la[0] }]] }));
      rows.push({ th: "niet-reflexief", cells: [[{ soort: "la", exp: ["eius"], toon: "eius", lbl: "niet-refl. zijn/haar", wide: true }], [{ t: "zijn/haar", cls: "nl" }]] });
      rows.push({ th: "niet-reflexief", cells: [[{ soort: "la", exp: ["eōrum", "eārum"], toon: "eōrum/eārum", lbl: "niet-refl. hun", wide: true }], [{ t: "hun", cls: "nl" }]] });
      return rows;
    }
    return OV_NV.map((n) => ({ th: NVL[n].replace(/^./, (x) => x.toUpperCase()), cells: t.cols.map((id) => {
      const k = OV.find((x) => x.id === id);
      if (!k.c[n]) return [{ t: n === "gen" ? "/" : "", cls: "latin" }];
      return [{ soort: "la", exp: k.c[n][0].split("/"), toon: k.c[n][0], lbl: `${NVL[n]} ${k.kort}` }, { soort: "nl", exp: [k.c[n][1]], toon: k.c[n][1], lbl: `${NVL[n]} ${k.kort} (vert.)` }];
    }) }));
  }
  function latAll(given, exp) {
    const toks = String(given || "").toLowerCase().split(/[\s,\/;]+/).filter((x) => x && x !== "of" && x !== "en");
    if (toks.length !== exp.length) return false;
    const used = new Set();
    return exp.every((e) => { const i = toks.findIndex((t, j) => !used.has(j) && ["ok", "macron"].includes(bestOf(t, [e]))); if (i < 0) return false; used.add(i); return true; });
  }
  unit({
    id: "p_tabblanco", group: "P", label: "De tabellen letterlijk: vul de lege vakjes in", page: "overzicht persoonlijk en bezittelijk vnw",
    rule: "Leer de drie tabellen van het overzicht letterlijk: elke vorm én elke vertaling, op de juiste plaats. Bij eis/iis schrijf je beide vormen; bij meus, mea, meum alle drie.",
    items: () => VT_ITEMS, noRange: true,
    gen(level, { t, m }) {
      const rows = vtBuild(t), parts = rows.flatMap((r) => r.cells.flat()).filter((x) => x.soort && (m === "mix" || x.soort === m));
      const frac = level === "easy" ? 0.25 : level === "hard" ? 1 : 0.5;
      const kies = new Set(shuffle(parts).slice(0, Math.max(1, Math.round(parts.length * frac))));
      const spec = [];
      const outRows = rows.map((r) => ({ th: r.th, cells: r.cells.map((cell) => cell.map((x) => {
        if (!x.soort) return x;
        if (!kies.has(x)) return { t: x.toon, cls: x.soort === "la" ? "latin" : "nl" };
        spec.push(x); return { blank: spec.length - 1, cls: (x.soort === "nl" ? "nl" : "latin") + (x.wide ? " wide" : ""), ph: x.soort === "nl" ? "vertaling" : "" };
      })) }));
      return base(this, { mode: "tabel", check: "vtab", instruction: `Vul de tabel aan (${VT_MODES[m]}): <b>${esc(t.titel)}</b>`, prompt: "",
        tabel: { head: t.head, rows: outRows }, nBlank: spec.length, spec, blankAns: spec.map((x) => x.toon),
        answerShown: spec.length <= 3 ? spec.map((x) => `${esc(x.lbl)}: <span class="${x.soort === "la" ? "latin" : ""}">${esc(x.toon)}</span>`).join(" · ") : "zie de groene vormen in de tabel",
        tag: t.bez ? "vnw_bez" : "vnw_ov", key: `pvtb:${t.id}:${m}`, itemLabel: `tabel ${t.titel} – ${VT_MODES[m]}` });
    },
    byKey(rest) { const [id, m] = rest.split(":"); return VT_ITEMS.find((x) => x.t.id === id && x.m === m); },
  });
  UNITS.splice(UNITS.findIndex((u) => u.id === "p_tabel"), 0, UNITS.pop()); // vooraan in de sectie
  const vtCard = (t) => ({ key: `pvtb:${t.id}:mix`, unit: "p_tabel", soort: "Tabel (overzicht)", ask: "Schrijf de volledige tabel op en controleer", front: esc(t.titel), frontCls: "",
    back: `<div class="vtabwrap"><table class="vtab">${t.head.map((r) => `<tr>${r.map((c) => `<th${c.span ? ` colspan="${c.span}"` : ""}>${c.h}</th>`).join("")}</tr>`).join("")}${vtBuild(t).map((r) => `<tr><th>${r.th}</th>${r.cells.map((cell) => `<td>${cell.map((x) => `<span class="tfix ${x.soort === "nl" || x.cls === "nl" ? "nl" : "latin"}">${esc(x.toon ?? x.t) || "&nbsp;"}</span>`).join("")}</td>`).join("")}</tr>`).join("")}</table></div>`,
    page: "overzicht persoonlijk en bezittelijk vnw", label: `volledige tabel: ${t.titel}` });
  const ovCards = () => [
    ...VT_TABS.map(vtCard),
    ...OV.map((k) => ({ key: `pvt:${k.id}`, unit: "p_tabel", soort: "Tabel", ask: "Geef de vormen en hun vertaling", front: esc(k.titel), info: `<span class="latin">${esc(k.kort)}</span>`,
      back: ptab(["", "Latijn", "vertaling"], ovCells(k).map((n) => [NVL[n], k.c[n][0], k.c[n][1]])), page: "overzicht persoonlijk vnw", label: `tabel ${k.kort}` })),
    ...G.BEZ_OV.map((b) => ({ key: `pvb:${b.id}:la`, unit: "p_tabel", soort: "Bezittelijk", ask: "Latijn (m., v., o.)?", front: esc(b.nl), back: esc(b.la.join(", ")), backCls: "latin", page: "overzicht bezittelijk vnw", label: `${b.nl} = ${b.la.join(", ")}` })),
    ...G.BEZ_NIETREFL.map((r) => ({ key: `pvr:${r.id}`, unit: "p_tabel", soort: "Reflexief?", ask: "Welk Latijns woord?", front: esc(r.vraag), back: esc(r.la[r.la.length - 1]), backCls: "latin", page: "overzicht bezittelijk vnw", label: r.vraag })),
  ];

  // ============================================================
  // LEGE TABELLEN – leerstofoverzicht 1e trimester (data in tabellen.js)
  // Elke tabel wordt getoond zoals op het overzicht; een deel van de vakjes (of alles) is leeg.
  // ============================================================
  const TB = I.TABELLEN;
  const LB_ALIAS = { nominatief: "nom", n: "nom", accusatief: "acc", genitief: "gen", datief: "dat", ablatief: "abl", vocatief: "voc",
    mannelijk: "m", vrouwelijk: "v", onzijdig: "o", f: "v", onderwerp: "o", hv: "hp", aanspreking: "aanspreking", aanspr: "aanspreking",
    perf: "perfectum", imperf: "imperfectum", impf: "imperfectum", praes: "praesens", "x": "geen" };
  const LB_ZIN = [[/lijdend voorwerp/g, "lv"], [/meewerkend voorwerp/g, "mv"], [/bijvoeglijke bepaling/g, "bvb"], [/bijwoordelijke bepaling/g, "bwb"], [/naamwoordelijk deel/g, "nwd"],
    [/handelende? (persoon|voorwerp)/g, "hp"], [/historisch praesens/g, "praesens"]];
  // één invulvakje ontleden
  function ttPart(src) {
    let s = src.trim(), hardOnly = false;
    if (s[0] === "!") { hardOnly = true; s = s.slice(1); }
    let toon = null; const k = s.indexOf("»"); if (k >= 0) { toon = s.slice(k + 1).trim(); s = s.slice(0, k).trim(); }
    let kind = "la"; const m = /^(nl|lb|kw):/.exec(s); if (m) { kind = m[1]; s = s.slice(m[0].length); }
    if (kind === "nl" || kind === "kw") { const alts = s.split("|").map((x) => x.trim()); if (kind === "nl") alts.push(...alts.flatMap((a) => a.split(",").map((x) => x.trim()))); return { kind, alts: uniq(alts), toon: toon || alts.join(", "), hardOnly }; }
    const opt = [...s.matchAll(/\(([^)]*)\)/g)].flatMap((x) => x[1].split(/[\s\/]+/)).filter(Boolean).map((x) => x.toLowerCase());
    const slots = s.replace(/\([^)]*\)/g, " ").split("/").map((x) => x.trim()).filter(Boolean).map((x) => x.split("|").map((y) => y.trim().toLowerCase()));
    return { kind, slots, opt, toon: toon || s.replace(/\s*\|\s*/g, "/").replace(/\s*\/\s*/g, "/"), hardOnly };
  }
  // cel = { fix } of { parts: [...] }
  function ttCell(c) {
    const span = c && c.span, s = typeof c === "string" ? c : c.s;
    if (s[0] === "=") return { span, fix: s.slice(1) };
    return { span, parts: s.split(" & ").map((p) => (p.trim()[0] === "=" ? { fix: p.trim().slice(1) } : ttPart(p))) };
  }
  const ttTok = (given, lb) => {
    let g = String(given || "").toLowerCase().replace(/\((\p{L}+)\)(?=\p{L})/gu, "$1");
    if (lb) LB_ZIN.forEach(([re, v]) => { g = g.replace(re, v); });
    return g.split(/[\s,\/;()+!.?:]+/).map((t) => t.replace(/-/g, "")).filter((t) => t && t !== "of" && t !== "en").map((t) => (lb ? LB_ALIAS[t] || t : t));
  };
  function ttOk(given, p) {
    const g = String(given || "").trim();
    if (!g) return false;
    if (p.kind === "nl") {
      const ok1 = (x) => { const r = nlCell(x, p.alts); return r === "ok" || r === "spelling"; };
      if (ok1(g)) return true;
      const stukken = g.split(/[,;\/·]+|\s+of\s+/).map((x) => x.trim()).filter(Boolean);
      return stukken.length > 1 && stukken.every(ok1);
    }
    if (p.kind === "kw") { const n = norm(g); return p.alts.some((a) => n.includes(a.toLowerCase())); }
    const lb = p.kind === "lb", eq = (t, a) => (lb ? t === a : ["ok", "macron"].includes(bestOf(t, [a])));
    // één vorm (ook met spatie, bv. nōn vīs): het geheel vergelijken
    if (!lb && p.slots.length === 1 && p.slots[0].some((a) => ["ok", "macron"].includes(bestOf(g.replace(/-/g, "").replace(/[()]/g, ""), [a])))) return true;
    let toks = ttTok(g, lb);
    if (lb && !toks.length) toks = ["geen"];
    const used = new Set();
    for (const slot of p.slots) {
      const i = toks.findIndex((t, j) => !used.has(j) && slot.some((a) => eq(t, a)));
      if (i < 0) return false;
      used.add(i);
    }
    const extra = p.slots.flat().concat(p.opt);
    return toks.every((t, j) => used.has(j) || extra.some((a) => eq(t, a)));
  }
  const ttRows = (t) => t.rows.map((r) => ({ th: r.th, cells: r.cells.map(ttCell) }));
  const ttCls = (p, wide) => (p.kind === "nl" || p.kind === "kw" ? "nl wide" : p.kind === "lb" ? "lb" : "latin") + (wide ? " mid" : "");
  function ttHtml(t) {
    const head = (t.head || []).map((r) => `<tr>${r.map((c) => `<th${c.span ? ` colspan="${c.span}"` : ""}>${c.h}</th>`).join("")}</tr>`).join("");
    return `<div class="vtabwrap"><table class="vtab">${head}${ttRows(t).map((r) => `<tr><th>${r.th}</th>${r.cells.map((c) => `<td${c.span ? ` colspan="${c.span}"` : ""}>${(c.parts || [c]).map((p) => `<span class="tfix ${p.kind === "nl" || p.kind === "kw" ? "nl" : "latin"}">${p.fix !== undefined ? esc(p.fix) || "&nbsp;" : esc(p.toon)}</span>`).join("")}</td>`).join("")}</tr>`).join("")}</table></div>`;
  }
  const TT_FRAC = { easy: 0.35, normal: 0.65, hard: 1 };
  function ttGen(u, level, t, pre) {
    const rws = ttRows(t), all = rws.flatMap((r) => r.cells.flatMap((c) => (c.parts || []).filter((p) => p.fix === undefined)));
    const kanLeeg = all.filter((p) => !p.hardOnly || level === "hard");
    const kies = new Set(shuffle(kanLeeg).slice(0, Math.max(1, Math.round(kanLeeg.length * TT_FRAC[level]))));
    const spec = [];
    const out = rws.map((r) => ({ th: r.th, cells: r.cells.map((c) => ({ span: c.span, parts: (c.parts || [c]).map((p) => {
      if (p.fix !== undefined) return { t: p.fix, cls: "latin" };
      if (!kies.has(p)) return { t: p.toon, cls: p.kind === "nl" || p.kind === "kw" ? "nl" : "latin" };
      spec.push(p);
      const ph = c.parts.length > 1 ? (c.parts.indexOf(p) === 0 ? "act." : "pass.") : p.kind === "nl" ? "vertaling" : p.slots && p.slots.length > 1 ? "…/…" : "";
      return { blank: spec.length - 1, cls: ttCls(p, t.wide), ph };
    }) })) }));
    return base(u, { mode: "tabel", check: "ttab", instruction: `Vul de lege vakjes in: <b>${t.titel}</b>`, prompt: "",
      tabel: { head: t.head, rows: out }, nBlank: spec.length, spec, blankAns: spec.map((p) => p.toon),
      answerShown: spec.length <= 3 ? spec.map((p) => esc(p.toon)).join(" · ") : "zie de groene antwoorden in de tabel",
      tag: u.tag || "tabel", key: `${pre}:${t.id}`, itemLabel: `tabel: ${t.titel.replace(/<[^>]+>/g, "")}` });
  }
  const TT_UNITS = [];
  function ttUnit(o) {
    const u = unit({ group: "T", noRange: true, ...o, items: (s) => o.list(s),
      gen(level, t) { return ttGen(this, level, t, o.pre); },
      byKey(rest) { return o.all.find((t) => t.id === rest); } });
    KEY_UNIT[o.pre] = o.id; TT_UNITS.push(u);
    return u;
  }
  const wwT = (s) => (t) => !t.tijd || tijdOk(s, t.tijd);
  ttUnit({ id: "t_naam", pre: "ttn", label: "Tabellen: woordenlijst-overzicht, klassen 1-2-3 (uitgangen), naamval–functie–rol", page: "leerstofoverzicht 1e trimester", tag: "vormen",
    rule: "1e klasse: avus/rosa/dōnum · 2e klasse: WL-em-is-ī-e/ī · ēs-ēs-(i)um-ibus-ibus · 3e klasse: fructus (us um ūs uī ū) en rēs (ēs em eī eī ē). Naamval → functie: nom. O/NWD · acc. LV/BWB · gen. BVB · dat. MV · abl. BWB · voc. aanspreking.",
    all: TB.NAAM, list: () => TB.NAAM });
  ttUnit({ id: "t_aanw", pre: "tta", label: "Tabellen: aanwijzende voornaamwoorden (hic, ille, iste, is, īdem, ipse)", page: "leerstofoverzicht 1e trimester", tag: "voornaamwoorden",
    rule: "Let op de geel gemarkeerde vormen: gen. enk. -ius (huius, illīus, istīus, eius, eiusdem, ipsīus) en dat. enk. -ī (huic, illī, istī, eī, eīdem, ipsī) zijn voor de drie geslachten gelijk. Acc. hunc/hanc, eundem/eandem, gen. mv. eōrundem/eārundem.",
    all: TB.VNW, list: () => TB.VNW });
  const TT_WW = [...TB.REG, ...TB.ONR, ...TB.EXTRA_WW];
  ttUnit({ id: "t_ww", pre: "ttw", label: "Tabellen: werkwoorden (praesens, imperfectum, futurum, perfectum; regelmatig en onregelmatig)", page: "leerstofoverzicht 1e trimester", tag: "vormen_ww",
    rule: "Praesens: stam + o/m, s, t, mus, tis, nt (pass. or/r, ris, tur, mur, minī, ntur). Imperfectum: -ba- / -ēba- (eram, poteram, ībam). Futurum: amā-b-ō, monē-b-ō · teg-a-m, teg-ē-s (erō, poterō, ībō, fīam, feram, volam). Perfectum: amāv-ī … amāv-ērunt · amātus, a, um sum …",
    all: TT_WW, list: (s) => TT_WW.filter(wwT(s)) });
  ttUnit({ id: "t_woord", pre: "ttv", label: "Tabel: woordenlijst 3e klasse (vultus … fidēs, spēs)", page: "woordenlijst 3e klasse", tag: "betekenis",
    rule: "Model fructus: vultus, senātus, currus, magistrātus, domus, manus, cursus, exercitus · model rēs: fidēs, faciēs, spēs, rēs.",
    all: TB.WOORD, list: () => TB.WOORD });
  ttUnit({ id: "t_troia", pre: "ttt", label: "Oefening leestekst houten paard: naamval–functie–rol en gebruik van de tijd (tabel)", page: "oefeningen bij de leestekst", tag: "functies",
    rule: "Bepaal eerst de naamval, dan de functie (nom. O · acc. LV/BWB · gen. BVB · dat. MV · abl. BWB) en bij een BWB de rol. Tijden: perfectum verhalend (acties) of mededelend (tussen aanhalingstekens) · imperfectum = beschrijving, duur, herhaling, gewoonte · praesens in een verhaal = historisch praesens. Typ bij 'rol' een / als er geen rol is.",
    all: TB.TROIA, list: () => TB.TROIA });
  // weetjes (meerkeuze)
  const WEET = TB.WEETJES.map(([id, vraag, antw, ...fout]) => ({ id, vraag, antw, fout }));
  unit({ id: "t_weetjes", group: "T", noRange: true, label: "Weetjes bij de tabellen + gebruik van de tijden + stappenplan", page: "leerstofoverzicht 1e trimester",
    rule: "Lees de opmerkingen naast de tabellen, het blad 'gebruik van de tijden' en het stappenplan werkwoorden vertalen en determineren.",
    items: () => WEET,
    gen(level, it) {
      const opts = shuffle([it.antw, ...it.fout.slice(0, level === "easy" ? 2 : 3)]);
      return base(this, { mode: "mc", instruction: it.vraag, prompt: "", options: opts.map((o) => ({ v: o, html: o })), answer: it.antw, answerShown: it.antw, tag: "regels", key: `ttr:${it.id}`, itemLabel: `weetje: ${it.vraag.replace(/<[^>]+>/g, "")}` });
    },
    byKey(rest) { return WEET.find((x) => x.id === rest); } });
  KEY_UNIT.ttr = "t_weetjes";
  // leesteksten: inhoud
  const LEES = [...TB.LEES.map(([id, tekst, vraag, antw, ...fout]) => ({ id, tekst, vraag, antw, fout })), ...Object.keys(TB.LEES_VOLG).map((id) => ({ id: "volg_" + id, volg: TB.LEES_VOLG[id], tekst: id === "tr" ? "het houten paard" : "Iphigenia" }))];
  unit({ id: "t_lees", group: "T", noRange: true, label: "Leesteksten: inhoud (Iphigenia · het houten paard)", page: "vertaling leesteksten",
    rule: "Ken het verhaal van de leesteksten: wie, wat, waarom en in welke volgorde.",
    items: () => LEES,
    gen(level, it) {
      if (it.volg) return base(this, { mode: "order", instruction: `Zet de gebeurtenissen van <b>${it.tekst}</b> in de juiste volgorde.`, prompt: "", chunks: shuffle(it.volg), check: "volg", accepted: [it.volg.join(" ")], orderPh: "… tik de gebeurtenissen in de juiste volgorde …",
        answerShown: it.volg.map((x, i) => `${i + 1}. ${esc(x)}`).join("<br>"), tag: "inhoud", key: `ttl:${it.id}`, itemLabel: `volgorde: ${it.tekst}` });
      const opts = shuffle([it.antw, ...it.fout.slice(0, level === "easy" ? 2 : 3)]);
      return base(this, { mode: "mc", instruction: `<small>${esc(it.tekst)}</small><br>${esc(it.vraag)}`, prompt: "", options: opts.map((o) => ({ v: o, html: esc(o) })), answer: it.antw, answerShown: esc(it.antw), tag: "inhoud", key: `ttl:${it.id}`, itemLabel: `${it.tekst}: ${it.vraag}` });
    },
    byKey(rest) { return LEES.find((x) => x.id === rest); } });
  KEY_UNIT.ttl = "t_lees";
  const ttCards = () => [...TB.NAAM, ...TB.VNW, ...TT_WW, ...TB.WOORD].map((t) => ({ key: `tt:${t.id}`, unit: "t_naam", soort: "Tabel (overzicht)", ask: "Schrijf de volledige tabel op en controleer", front: t.titel, frontCls: "",
    back: ttHtml(t), page: "leerstofoverzicht 1e trimester", label: `volledige tabel: ${t.titel.replace(/<[^>]+>/g, "")}` }));

  // ============================================================
  // LEESTEKSTEN ZIN PER ZIN VERTALEN (data in teksten.js)
  // Nagekeken: is elk Latijns woord / elke uitdrukking terug te vinden in de vertaling? Volgorde en formulering zijn vrij.
  // ============================================================
  const vzNorm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’‘'`´]/g, "").replace(/[^a-z0-9*~ ]+/g, " ").replace(/\s+/g, " ").trim();
  function vzPat(tok, pat) {
    if (pat.endsWith("*")) return tok.startsWith(pat.slice(0, -1));
    if (pat.endsWith("~")) { const p = pat.slice(0, -1); return tok === p || lev(tok, p) <= (p.length >= 9 ? 2 : 1); }
    return tok === pat;
  }
  function vzKernen(src) {
    return src.split(";").map((x) => x.trim()).filter(Boolean).map((x) => {
      const i = x.indexOf("="), hulp = x[0] === "!", la = x.slice(hulp ? 1 : 0, i).trim();
      const alts = x.slice(i + 1).split("|").map((a) => vzNorm(a).split(" ").filter(Boolean)).filter((a) => a.length);
      return { la, alts, hulp, nl: x.slice(i + 1).split("|")[0].replace(/[*~]/g, "").trim() };
    });
  }
  const LT_ITEMS = (I.LEESTEKSTEN || []).flatMap((t) => t.zinnen.map(([la, nl, k], i) => ({ t, i, la, nl, kern: vzKernen(k) })));
  function vzCheck(given, q) {
    const toks = vzNorm(given).split(" ").filter(Boolean);
    const mis = q.kern.filter((k) => !k.alts.some((alt) => alt.every((w) => toks.some((t) => vzPat(t, w)))));
    const n = q.kern.length, model = `Voorbeeldvertaling: ${q.model}`;
    if (toks.length < 2) return { status: "wrong", tag: "vertaling" };
    if (!mis.length) return { status: "correct", note: `Alle ${n} woorden en uitdrukkingen teruggevonden. ${model}` };
    const lijst = mis.map((k) => `${k.la} (${k.nl})`).join(", ");
    if (mis.length === 1 && n >= 5) return { status: "partial", tag: "vertaling", note: `${n - 1} van ${n} teruggevonden. Niet teruggevonden: ${lijst}.` };
    return { status: "wrong", tag: "vertaling", note: `${n - mis.length} van ${n} woorden/uitdrukkingen teruggevonden. Niet (juist) teruggevonden: ${lijst}.` };
  }
  (I.LEESTEKSTEN || []).forEach((T) => {
    const its = LT_ITEMS.filter((x) => x.t === T);
    unit({ id: `vz_${T.id}`, group: "L", noRange: true, label: `${T.titel} (${T.nl}): zin per zin vertalen`, page: `leestekst ${T.titel}`,
      rule: "Vertaal vrij, maar laat geen enkel woord weg: elk Latijns woord of elke uitdrukking moet in je vertaling terug te vinden zijn. Let op de tijd van de werkwoorden (perfectum in een verhaal = OVT: 'ze bouwden'; imperfectum = 'ze wachtten'; praesens = 'ze glijden').",
      items: () => its,
      gen(level, it) {
        const hulp = level === "easy" ? it.kern.filter((k) => k.hulp).map((k) => `${k.la} = ${k.nl}`) : [];
        return base(this, { mode: "text", long: true, noKeyboard: true, check: "vertaalzin", instruction: `Vertaal deze zin uit <i>${esc(T.titel)}</i> naar het Nederlands <small>(zin ${it.i + 1} van ${T.zinnen.length})</small>`,
          prompt: esc(it.la), promptClass: "latin", hint: hulp.length ? `hulp: ${hulp.join(" · ")}` : "", kern: it.kern, model: it.nl,
          answerShown: `${esc(it.nl)} <small>(voorbeeld; een andere formulering mag)</small>`, tag: "vertaling", key: `tvz${T.id}:${it.i}`, itemLabel: `${T.titel} zin ${it.i + 1}: ${it.la.slice(0, 60)}` });
      },
      byKey(rest) { return its.find((x) => x.i === +rest); } });
    KEY_UNIT[`tvz${T.id}`] = `vz_${T.id}`;
  });

  // ============================================================
  // CAPUT-GROEPEN (leerwerkboek): per caput woordenschat en grammatica
  // De onderdelen hergebruiken de generatoren hierboven, beperkt tot de woorden en de leerstof van dat caput.
  // ============================================================
  const CAP_REGEL_ITEMS = Object.entries(G.REGELS_CAPUT).flatMap(([c, rs]) => rs.map(([id, vraag, antw, ...fout]) => ({ c: +c, id, vraag, antw, fout })));
  unit({
    id: "cregels", group: "X", label: "Regels per caput", page: "samenvatting grammatica",
    rule: "Herhaal de samenvatting van de taalstudie van dit caput (leerkaarten 'Regel').",
    items: (s) => CAP_REGEL_ITEMS.filter((it) => !s || !s._cap || it.c === s._cap), noRange: true,
    gen(level, it) {
      const opts = shuffle([it.antw, ...it.fout.slice(0, level === "easy" ? 2 : 3)]);
      return base(this, { mode: "mc", instruction: it.vraag, prompt: "", options: opts.map((o) => ({ v: o, html: o })), answer: it.antw, answerShown: it.antw, tag: "regels",
        key: `cr:${it.id}`, itemLabel: `regel: ${it.vraag.replace(/<[^>]+>/g, "")}` });
    },
    byKey(rest) { return CAP_REGEL_ITEMS.find((x) => x.id === rest); },
  });

  const capRange = (c, mode) => { const x = CAPS.find((y) => +y.c === c); return !x || mode === "all" ? [MIN, MAX] : mode === "le" ? [MIN, x.v[1]] : x.v; };
  const KENNOG = Object.fromEntries(Object.entries(G.KEN_JE_NOG).map(([c, list]) => [c, WOORDEN.filter((w) => list.includes(head(w.la)))]));
  const T_ONVOLT = ["praes", "imperf", "fut", "imp", "inf"];
  // een caput-onderdeel = generator + eigen woorden/tijden
  function wrap(baseId, id, c, grp, label, extra = {}) {
    const B = UNITS.find((u) => u.id === baseId);
    const { _filter, _rule, _page, ...setx } = extra;
    const sx = (s) => ({ ...(s || {}), bereik: capRange(c, setx._words || "le"), _cap: c, ...setx });
    return unit({ ...B, id, group: grp, label, cap: c, page: _page || B.page, rule: _rule || B.rule, noRange: true,
      items: (s) => B.items(sx(s)).filter((it) => !_filter || _filter(it)),
      gen(level, it, s) { return B.gen.call(this, level, it, sx(s)); } });
  }
  const CAPUT_GROUPS = [];
  [1, 2, 3].forEach((c) => {
    const naam = G.CAPUT_INFO[c].naam, W = `C${c}W`, GR = `C${c}G`;
    CAPUT_GROUPS.push({ id: W, short: `caput ${c} woorden`, titel: `Caput ${c} – ${naam}: woordenschat`, p: "" }, { id: GR, short: `caput ${c} grammatica`, titel: `Caput ${c} – ${naam}: grammatica`, p: "" });
    const kn = new Set(KENNOG[c]);
    wrap("vertalen", `c${c}_vertalen`, c, W, `Woorden van caput ${c}: vertalen`, { _words: "cap" });
    wrap("midden", `c${c}_midden`, c, W, c === 1 ? `Woorden van caput ${c}: middenkolom` : `Woorden van caput ${c}: middenkolom (genitief, stamtijden)`, { _words: "cap" });
    wrap("vertalen", `c${c}_kennog`, c, W, `"Ken je deze woorden nog?" (herhaling bij de teksten)`, { _words: "all", _filter: (w) => kn.has(w) });
    if (c === 1) {
      wrap("verbuiging", "c1_klasse", 1, GR, "Substantieven en adjectieven: klasse en model");
      wrap("nw_bepalen", "c1_nwbep", 1, GR, "Naamwoord(groep)en determineren: naamval, genus, getal");
      wrap("nw_vorm", "c1_nwvorm", 1, GR, "Substantief: gevraagde vorm maken");
      wrap("bn2", "c1_bn2", 1, GR, "Adjectieven 2e klasse (fortis)");
      wrap("functies", "c1_functies", 1, GR, "Naamvallen en functies in de zin");
      wrap("voorzetsels", "c1_voorzetsels", 1, GR, "Voorzetsels met accusatief of ablatief");
      wrap("ww_bepalen", "c1_wwbep", 1, GR, "Onvoltooide tijden: werkwoordsvorm bepalen (tempel)", { _tijden: T_ONVOLT });
      wrap("ww_vorm", "c1_wwvorm", 1, GR, "Onvoltooide tijden: vorm maken", { _tijden: T_ONVOLT });
      wrap("ww_tabel", "c1_wwtabel", 1, GR, "Onvoltooide tijden: tabel vervoegen", { _tijden: G.TIJD });
      wrap("ww_verwar", "c1_wwverwar", 1, GR, "Praesens, imperfectum of futurum?", { _tijden: G.TIJD });
      wrap("ww_vertalen", "c1_wwvert", 1, GR, "Onvoltooide tijden vertalen (OTT, OVT, OTkT)", { _tijden: G.TIJD });
    }
    if (c === 2) {
      const T2 = [...T_ONVOLT, "perf"];
      wrap("ww_vorm", "c2_perfvorm", 2, GR, "Actieve indicatief perfectum: vorm maken (perfectumstam)", { _tijden: ["perf"], _passVolt: false });
      wrap("ww_tabel", "c2_perftabel", 2, GR, "Actieve indicatief perfectum: tabel vervoegen", { _tijden: ["perf"], _passVolt: false });
      wrap("ww_inf", "c2_grondwoord", 2, GR, "Perfectum: grondwoord geven (stamtijden)", { _tijden: ["perf"], _passVolt: false });
      wrap("praes_perf", "c2_praesperf", 2, GR, "Praesens of perfectum?");
      wrap("bord_pp", "c2_bordpp", 2, GR, "Praesens én perfectum: welke vertaling? (bordschema)");
      wrap("stappenplan", "c2_stappenplan", 2, GR, "Stappenplan: werkwoord determineren en vertalen", { _tijden: T2, _passVolt: false });
      wrap("alle_mog", "c2_allemog", 2, GR, "Kleine toets: geef de tijd en vertaal – alle mogelijkheden", { _tijden: T2, _passVolt: false });
      wrap("odd_one", "c2_odd", 2, GR, "Kleine toets: wat past niet in het rijtje, en waarom?", { _tijden: T2, _passVolt: false });
      wrap("tabel_sort", "c2_tabel", 2, GR, "Kleine toets: zet in de juiste tabel", { _tijden: T2, _passVolt: false });
      wrap("det_lemma", "c2_detlemma", 2, GR, "Kleine toets: determineer en geef het grondwoord", { _tijden: T2, _passVolt: false });
      wrap("ww_bepalen", "c2_wwbep", 2, GR, "Werkwoordsvorm bepalen (met perfectum)", { _tijden: T2, _passVolt: false });
      wrap("ww_vertalen", "c2_wwvert", 2, GR, "Perfectum vertalen: OVT of VTT", { _tijden: ["perf"], _passVolt: false });
      wrap("vnw_pers", "c2_vnwpers", 2, GR, "Persoonlijke voornaamwoorden (ego, tū, sē, nōs, vōs)");
      wrap("aanw_bep", "c2_is", 2, GR, "is, ea, id (3de persoon): naamval, genus, getal", { _vnw: ["is"] });
      wrap("vnw_bez", "c2_vnwbez", 2, GR, "Bezittelijke voornaamwoorden bij een substantief");
      wrap("vnw_zin", "c2_vnwzin", 2, GR, "Voornaamwoorden in de zin: reflexief of niet?");
    }
    if (c === 3) {
      const V = G.TIJD_VOLT;
      wrap("ww_vorm", "c3_passperf", 3, GR, "Passieve indicatief perfectum: vorm maken (amātus sum)", { _tijden: ["perf"], _onlyPass: true });
      wrap("ww_vorm", "c3_plqfut", 3, GR, "Plusquamperfectum en futurum exactum: vorm maken", { _tijden: ["plqpf", "futex"] });
      wrap("ww_tabel", "c3_wwtabel", 3, GR, "Voltooide tijden: tabel vervoegen (actief en passief)", { _tijden: V });
      wrap("ww_bepalen", "c3_wwbep", 3, GR, "Werkwoordsvorm bepalen (alle tijden)", { _tijden: [...T_ONVOLT, ...V] });
      wrap("ww_verwar", "c3_wwverwar", 3, GR, "Perfectum, plusquamperfectum of futurum exactum?", { _tijden: V });
      wrap("ww_vertalen", "c3_wwvert", 3, GR, "Voltooide tijden vertalen (VTT, VVT, VTkT, passief)", { _tijden: V });
      wrap("ww_inf", "c3_grondwoord", 3, GR, "Voltooide tijden: grondwoord geven", { _tijden: V });
      wrap("aanw_bep", "c3_aanwbep", 3, GR, "Aanwijzende voornaamwoorden: naamval, genus, getal", { _vnw: ["hic", "iste", "ille", "is", "idem", "ipse"] });
      wrap("aanw_cong", "c3_aanwcong", 3, GR, "Aanwijzend voornaamwoord bij een substantief", { _vnw: ["hic", "iste", "ille", "is", "idem", "ipse"] });
      wrap("aanw_vorm", "c3_aanwvorm", 3, GR, "Aanwijzende voornaamwoorden: tabellen", { _vnw: ["hic", "iste", "ille", "is", "idem", "ipse"] });
    }
    wrap("cregels", `c${c}_regels`, c, GR, `Regels en begrippen van caput ${c}`);
  });

  // ============================================================
  // KAARTEN (studiemodule): eerst de betekenis, pas daarna de middenkolom
  // ============================================================
  const KAART_UNITS = ["t_naam", ...(I.LEESTEKSTEN || []).map((t) => `vz_${t.id}`), "p_tabel", "vertalen", "midden", "regels", ...[1, 2, 3].flatMap((c) => [`c${c}_vertalen`, `c${c}_midden`, `c${c}_kennog`, `c${c}_regels`])];
  const ptab = (head1, rows) => `<table class="ptab"><tr>${head1.map((h) => `<th>${h}</th>`).join("")}</tr>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td class="latin">${esc(c)}</td>` : `<th>${c}</th>`)).join("")}</tr>`).join("")}</table>`;
  const PERS_RIJ = ["1ste p. enk.", "2de p. enk.", "3de p. enk.", "1ste p. mv.", "2de p. mv.", "3de p. mv."];
  const wwModels = () => Object.values(G.MODEL_WW).map((inf) => WOORDEN.find((x) => x.soort === "ww" && head(x.la) === inf)).filter(Boolean);
  const wwOnr = () => Object.keys(G.ONR).map((inf) => WOORDEN.find((x) => x.soort === "ww" && head(x.la) === inf)).filter((x) => x && vs(x));
  function verbTabCards(list, tijden, unitId) {
    const out = [];
    list.forEach((w) => {
      const F = vf(w), inf = head(w.la);
      tijden.forEach((t) => {
        if (!F[`act.${t}.1.enk`]) return;
        const hasP = !!F[`pass.${t}.1.enk`];
        out.push({ key: `tab:${inf}:${t}`, unit: unitId, soort: "Tabel", ask: `Vervoeg: indicatief ${G.TIJD_NAAM[t]}${hasP ? " (actief en passief)" : ""}`,
          front: esc(inf) + (w.mid ? `<span class="midcol">${esc(w.mid)}</span>` : ""), frontCls: "latin", info: esc(w.nl),
          back: ptab(hasP ? ["", "actief", "passief"] : ["", "actief"], PERS_RIJ.map((pr, i) => { const k = `${(i % 3) + 1}.${i < 3 ? "enk" : "mv"}`; return [pr, F[`act.${t}.${k}`][0], ...(hasP ? [F[`pass.${t}.${k}`][0]] : [])]; })),
          page: G.TIJD_NAAM[t], label: `tabel ${inf} ${G.TIJD_NAAM[t]}` });
      });
    });
    return out;
  }
  function nounTabCards(unitId) {
    const out = [];
    MODEL_WOORDEN.forEach((w) => {
      const F = nf(w).forms, m = nf(w).model;
      out.push({ key: `tab:${head(w.la)}`, unit: unitId, soort: "Tabel", ask: "Verbuig dit model (enk. en mv.)",
        front: `${esc(w.la)}<span class="midcol">${esc(w.mid)}</span>`, frontCls: "latin", info: `${G.KLASSE_NAAM[G.modelKlasse(m)]} · ${esc(w.nl)}`,
        back: ptab(["", "enk.", "mv."], G.NV.map((n) => [NVL[n], F[`${n}.enk`][0], F[`${n}.mv`] ? F[`${n}.mv`][0] : "-um / -ium"])), page: "leerstofoverzicht klassen", label: `tabel ${head(w.la)}` });
    });
    MODEL_ADJ.forEach((w) => {
      const A = af(w).forms;
      out.push({ key: `tab:${head(w.la)}`, unit: unitId, soort: "Tabel", ask: "Verbuig dit adjectief (m. – v. – o.)",
        front: esc(w.la), frontCls: "latin", info: esc(w.titel),
        back: ["enk", "mv"].map((g) => ptab([GTL[g], "m.", "v.", "o."], G.NV.map((n) => [NVL[n], ...G.GS.map((x) => A[x][`${n}.${g}`][0])]))).join(""), page: "adjectieven", label: `tabel ${head(w.la)}` });
    });
    return out;
  }
  function vnwTabCards(ids, unitId) {
    return ids.map((id) => ({ key: `tab:${id}`, unit: unitId, soort: "Tabel", ask: "Verbuig dit voornaamwoord (m. – v. – o.)", front: esc(AW[id].titel), frontCls: "latin", info: esc(AW[id].nl),
      back: ["enk", "mv"].map((g) => ptab([GTL[g], "m.", "v.", "o."], G.NV.slice(0, 5).map((n) => [NVL[n], ...G.GS.map((x) => AW[id].t[x][`${n}.${g}`].join("/"))]))).join(""),
      page: "aanwijzende voornaamwoorden", label: `tabel ${id}` }));
  }
  const persCard = (unitId) => ({ key: "tab:ego", unit: unitId, soort: "Tabel", ask: "Geef de persoonlijke voornaamwoorden (nom. – acc. – gen. – dat. – abl.)", front: "ego, tū, sē · nōs, vōs", frontCls: "latin", info: "persoonlijke voornaamwoorden",
    back: ptab(["", "ego", "tū", "(refl.)", "nōs", "vōs"], [["nom.", "ego", "tū", "–", "nōs", "vōs"], ["acc.", "mē", "tē", "sē", "nōs", "vōs"], ["gen.", "meī", "tuī", "suī", "nostrī/nostrum", "vestrī/vestrum"], ["dat.", "mihi", "tibi", "sibi", "nōbīs", "vōbīs"], ["abl.", "mē", "tē", "sē", "nōbīs", "vōbīs"]]),
    page: "persoonlijke voornaamwoorden", label: "tabel persoonlijke vnw" });
  const regelCard = (it, unitId) => ({ key: `${unitId === "regels" ? "regel" : "cr"}:${it.id}`, unit: unitId, soort: "Regel", ask: "Weet je het antwoord?", front: it.vraag, back: it.antw, page: "samenvatting grammatica", label: `regel: ${it.vraag.replace(/<[^>]+>/g, "")}` });
  function grammarCards() {
    return [...REGEL_ITEMS.map((it) => regelCard(it, "regels")), ...nounTabCards("regels"), ...verbTabCards([...wwModels(), ...wwOnr()], G.TIJD, "regels")];
  }
  function capCards(c) {
    const u = `c${c}_regels`, out = CAP_REGEL_ITEMS.filter((it) => it.c === c).map((it) => regelCard(it, u));
    if (c === 1) out.push(...nounTabCards(u), ...verbTabCards([...wwModels(), ...wwOnr().filter((w) => ["esse", "posse"].includes(head(w.la)))], G.TIJD, u));
    if (c === 2) out.push(...verbTabCards([...wwModels(), ...wwOnr().filter((w) => ["esse", "posse", "īre", "ferre"].includes(head(w.la)))], ["perf"], u), persCard(u), ...vnwTabCards(["is"], u));
    if (c === 3) out.push(...verbTabCards(wwModels(), ["plqpf", "futex"], u), ...vnwTabCards(["hic", "iste", "ille", "idem", "ipse"], u));
    return out;
  }
  function kaarten(s) {
    const sel = s && Array.isArray(s.units) ? s.units : KAART_UNITS;
    const out = [], seen = new Set();
    const add = (card) => { if (!seen.has(card.key)) { seen.add(card.key); out.push(card); } };
    const wordCards = (words, uV, uM) => words.forEach((w) => {
      const page = `§${w.sec} · nr. ${w.nr}`;
      if (uV) add({ key: `vertalen:${w.nr}`, unit: uV, soort: "Betekenis", ask: "Wat betekent dit woord?",
        front: esc(w.la), frontCls: "latin", back: esc(w.nl), info: (w.mid ? `<span class="latin">${esc(w.mid)}</span> · ` : "") + esc(wordInfo(w)),
        tip: w.afl ? `denk aan: ${esc(w.afl)}` : "", page, label: `${w.nr}. ${w.la} → ${w.nl}` });
      if (uM && w.mid) add({ key: `midden:${w.nr}`, unit: uM, soort: "Middenkolom", ask: "Wat staat er in de middenkolom?",
        front: esc(w.la), frontCls: "latin", back: esc(w.mid), backCls: "latin", info: esc(w.nl), page, label: `${w.nr}. ${w.la} – ${w.mid}`, na: `vertalen:${w.nr}` });
    });
    const words = s ? inRange(s) : WOORDEN;
    wordCards(words, sel.includes("vertalen") && "vertalen", sel.includes("midden") && "midden");
    [1, 2, 3].forEach((c) => {
      const cw = WOORDEN.filter((w) => capOf(w) === c && (!s || s.welke !== "vet" || w.vet) && soortOk(s, w));
      wordCards(cw, sel.includes(`c${c}_vertalen`) && `c${c}_vertalen`, sel.includes(`c${c}_midden`) && `c${c}_midden`);
      if (sel.includes(`c${c}_kennog`)) wordCards(KENNOG[c].filter((w) => soortOk(s, w)), `c${c}_kennog`, null);
      if (sel.includes(`c${c}_regels`)) capCards(c).forEach(add);
    });
    if (sel.includes("regels")) grammarCards().forEach(add);
    if (sel.includes("p_tabel")) ovCards().forEach(add);
    if (sel.includes("t_naam")) ttCards().forEach(add);
    LT_ITEMS.forEach((it) => { if (sel.includes(`vz_${it.t.id}`)) add({ key: `tvz${it.t.id}:${it.i}`, unit: `vz_${it.t.id}`, soort: "Vertaling", ask: "Vertaal deze zin", front: esc(it.la), frontCls: "latin", back: esc(it.nl), page: `leestekst ${it.t.titel}`, label: `${it.t.titel} zin ${it.i + 1}` }); });
    return out;
  }

  // ============================================================
  // Aansluiting op de gedeelde app
  // ============================================================
  Vakken.register({
    id: "latijn-2", vak: I.vak, icon: I.icon, theme: I.theme, titel: I.titel, klas: I.klas, bron: I.bron,
    groups: [
      ...CAPUT_GROUPS,
      { id: "L", short: "leesteksten vertalen", titel: "📜 Leesteksten vertalen – zin per zin (Iphigenia · het houten paard)", p: "" },
      { id: "T", short: "leerstofoverzicht 1e trimester", titel: "📋 Leerstofoverzicht 1e trimester – lege tabellen invullen, weetjes en leesteksten", p: "" },
      { id: "P", short: "voornaamwoorden (overzicht)", titel: "🎯 Persoonlijk en bezittelijk voornaamwoord – overzicht (perfect kennen, invuloefeningen)", p: "" },
      { id: "W", short: "woordenreeks", titel: "🔢 Woordenreeks volgens nummer (alle capita) – bereik: zie 'Welke woorden?'", p: "", closed: true },
      { id: "N", short: "naamwoorden", titel: "Alle capita – substantieven en adjectieven (klassen)", p: "", closed: true },
      { id: "V", short: "werkwoorden", titel: "Alle capita – werkwoorden (alle tijden)", p: "", closed: true },
      { id: "G", short: "woordvorming", titel: "Alle capita – woordvorming en woordenlijst", p: "", closed: true },
      { id: "R", short: "regels", titel: "Alle capita – regels en begrippen", p: "", closed: true },
    ],
    units: UNITS.filter((u) => u.group !== "X").map((u) => ({ id: u.id, group: u.group, label: u.label, page: u.page, defaultOn: /^C\d/.test(u.group) })),
    quick: [
      { label: "Alles", select: () => true },
      ...[1, 2, 3].map((c) => ({ label: `📘 Caput ${c}`, select: (u) => u.group === `C${c}W` || u.group === `C${c}G` })),
      { label: "📜 Leesteksten vertalen (zin per zin)", select: (u) => u.group === "L" },
      { label: "📋 Leerstofoverzicht 1e trimester (alles)", select: (u) => u.group === "T" || u.id === "p_tabblanco" },
      { label: "📋 Lege tabellen invullen", select: (u) => ["t_naam", "t_aanw", "t_ww", "t_woord", "p_tabblanco"].includes(u.id) },
      { label: "🎯 Voornaamwoorden: overzicht (perfect)", select: (u) => u.group === "P" },
      { label: "📖 Woordenschat caput 1-3", select: (u) => /^C\dW$/.test(u.group) },
      { label: "🧩 Grammatica caput 1-3", select: (u) => /^C\dG$/.test(u.group) },
      { label: "🔢 Woordenreeks: vertalen", select: (u) => u.id === "vertalen" },
      { label: "🔢 Woordenreeks: vertalen + middenkolom", select: (u) => u.id === "vertalen" || u.id === "midden" },
      { label: "🔢 Woordenreeks: alle woordvragen", select: (u) => u.group === "W" },
      { label: "🧩 Substantieven + adjectieven", select: (u) => u.group === "N" },
      { label: "⚙️ Werkwoorden", select: (u) => u.group === "V" },
      { label: "📝 Kleine toets caput 2 (zoals in de klas)", select: (u) => ["c2_allemog", "c2_odd", "c2_tabel", "c2_detlemma", "c2_praesperf", "c2_bordpp"].includes(u.id) },
      { label: "🏟️ Caput 8: 3e klasse + futurum", select: (u) => ["verbuiging", "nw_vorm", "nw_tabel", "nw_bepalen", "congruentie", "ww_bepalen", "ww_vorm", "ww_splitsen", "ww_verwar", "ww_vertalen", "ww_inf", "regels"].includes(u.id) },
    ],
    settings: [
      { key: "bereik", type: "range", label: "Welke woorden? <span class=\"muted\">(nummers uit de woordenlijst · voor 'Alle capita'; de caput-onderdelen nemen zelf de woorden van hun caput)</span>", min: MIN, max: MAX, default: [MIN, MAX],
        presets: [{ label: "Alles", v: [MIN, MAX] }, ...CAPS.map((x) => ({ label: `${x.c} ${x.naam}`, v: x.v }))],
        hint: "Geldt voor alle vragen over woorden (ook grammatica). Een paragraaf kiezen? Typ de nummers (bv. 344 tot 358 = §3.3). De kaders 'woordvorming: achtervoegsels' hebben geen nummers en komen altijd aan bod als je ze aanvinkt." },
      { key: "welke", type: "radio", label: "Welke woorden in dat bereik?", default: "alle",
        options: [{ v: "alle", label: "Alle woorden" }, { v: "vet", label: "Enkel vetgedrukte <small>(750 meest frequente)</small>" }] },
      { key: "woordsoorten", type: "checks", label: "Welke woordsoorten?", default: ["nw", "bn", "ww", "rest"],
        options: [{ v: "nw", label: "substantieven" }, { v: "bn", label: "adjectieven" }, { v: "ww", label: "werkwoorden" }, { v: "rest", label: "andere <small>(bijwoorden, voegwoorden …)</small>" }],
        hint: "Geldt voor de woordenschat én de grammatica. Bv. enkel 'werkwoorden' aanvinken = geen substantieven of adjectieven." },
      { key: "nwKlassen", type: "checks", label: "Substantieven en adjectieven: welke klassen?", default: ["1", "2", "3"],
        options: [{ v: "1", label: "1e klasse <small>(avus, rosa, dōnum, bonus)</small>" }, { v: "2", label: "2e klasse <small>(dux, māter, corpus, fortis …)</small>" }, { v: "3", label: "3e klasse <small>(fructus, rēs)</small>" }] },
      { key: "wwTijden", type: "checks", label: "Werkwoorden: welke tijden?", default: [...G.TIJD_ALLE, "imp", "inf"],
        options: [{ v: "praes", label: "praesens" }, { v: "imperf", label: "imperfectum" }, { v: "fut", label: "futurum simplex" }, { v: "perf", label: "perfectum" }, { v: "plqpf", label: "plusquam&shy;perfectum" }, { v: "futex", label: "futurum exactum" }, { v: "imp", label: "imperatief" }, { v: "inf", label: "infinitief" }],
        hint: "Bij de caput-onderdelen komen enkel de tijden van dat caput die je hier aanvinkt." },
      { key: "midWW", type: "checks", label: "Middenkolom werkwoorden: wat vragen?", default: ["perf", "sup"],
        options: [{ v: "perf", label: "perfectum <small>(perfectumstam: amāvī, monuī)</small>" }, { v: "sup", label: "supinum <small>(participiumstam: amātum, monitum)</small>" }],
        hint: "Geldt voor 'middenkolom' en 'vorm herkennen'. Vink er één uit om de stammen apart te leren." },
    ],
    describe: (s) => { const K = klassenOf(s), T = userTijden(s), S = s.woordsoorten;
      return `woorden ${s.bereik[0]}–${s.bereik[1]}${s.welke === "vet" ? " (enkel vetgedrukt)" : ""} (${inRange(s).length})` +
        (Array.isArray(S) && S.length < 4 ? ` · ${S.length ? S.map((x) => ({ nw: "substantieven", bn: "adjectieven", ww: "werkwoorden", rest: "andere" })[x]).join(", ") : "geen woordsoort!"}` : "") +
        (K && K.length < 3 ? ` · ${K.length ? K.map((k) => k + "e").join(", ") + " klasse" : "geen klasse"}` : "") +
        (T && T.length < 8 ? ` · ${T.length ? T.map((t) => G.TIJD_NAAM[t] || { imp: "imperatief", inf: "infinitief" }[t]).join(", ") : "geen tijd!"}` : "") +
        (Array.isArray(s.midWW) && s.midWW.length < 2 ? ` · middenkolom ww: ${s.midWW.length ? { perf: "enkel perfectum", sup: "enkel supinum" }[s.midWW[0]] : "niet"}` : ""); },
    levels: {
      easy: { title: "🙂 Makkelijk", desc: "alles meerkeuze" },
      normal: { title: "💪 Normaal", desc: "meerkeuze + typen; lengtetekens (ā, ē…) hoeven niet" },
      hard: { title: "🔥 Moeilijk", desc: "alles zelf typen; geslacht moet erbij (lengtetekens hoeven niet)" },
    },
    allInfo: "<b>Eindtoets-modus:</b> elk woord uit het gekozen bereik komt per aangevinkt onderdeel precies één keer aan bod.",
    keyboard: ["ā", "ē", "ī", "ō", "ū", "~", ",", "-"], keyboardLabel: "Lengtetekens invoegen:",
    statusText: { spelling: "Bijna: één letter fout.", partial: "Bijna!" },
    tags: TAGS,
    makeQuiz, countAll, check, conclusions, regen, fromKey,
    kaarten, kaartUnits: KAART_UNITS,
    // slechtst gekende woorden: betekenis, middenkolom en 'vorm herkennen' tellen voor hetzelfde woord
    woord(key) { const m = /^(vertalen|midden|herkennen):(\d+)$/.exec(key); if (!m) return null; const w = WOORDEN.find((x) => x.nr === +m[2]); return w ? { id: String(w.nr), label: `${w.nr}. ${w.la}${w.mid ? (/^\(/.test(w.mid) ? " " + w.mid : " (" + w.mid + ")") : ""} – ${w.nl}` } : null; },
    woordKeys: (id) => [`vertalen:${id}`],
    _UNITS: UNITS, _norm: norm, // voor tests
  });
})();
