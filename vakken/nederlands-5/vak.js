// ============================================================
// VAK – Nederlands 5de leerjaar: persoonsvorm, onderwerp, werkwoorden, tijd, persoon, zinsbouw, signaalwoorden
// Zinnen worden samengesteld uit bouwstenen (inhoud.js): elk zinsdeel kent zijn rol (O, PV, WW, BEP, REST),
// zodat de verbetering altijd klopt. Aanduiden = woorden aantikken (multi).
// ============================================================
(function () {
  "use strict";
  const I = Vakken.inhoud("nederlands-5");
  const { GROUPS, PERSONEN, SUBJ, V, MODAAL, BEP, TEKSTEN, ZINNEN, VERVOLG, VERWIJS, VERWIJS_INVUL, BEGRIPPEN, TAGS, WS, WS_NAAM, VERKLEIN, MEERVOUD, GENUS, SAMEN, AFLEID, TEGEN, SYNO, BN, VERWIJS_TEKST } = I;
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const typed = (level, p = 0.6) => (level === "easy" ? false : level === "hard" || Vakken.vast ? true : Math.random() < p);
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const norm = (s) => String(s ?? "").toLowerCase().replace(/[.!?,…]/g, "").replace(/\s+/g, " ").trim();

  // ---------- werkwoordsvormen ----------
  // p: 0-5 (ik, jij, hij, wij, jullie, zij); inv: onderwerp staat na de persoonsvorm
  function vorm(v, p, tense, subj, inv) {
    if (tense === "vt") return p < 3 ? v.ve : v.vm;
    if (p === 0) return v.ik;
    if (p === 1) return inv && (subj === "jij" || subj === "je") ? v.ik : v.t2;
    if (p === 2) return v.t3 || v.t2;
    return v.m;
  }
  const HOOFD = Object.keys(V).filter((k) => !["hebben", "zijn", "gaan"].includes(k) && !V[k].nat);
  const MET_VD = (p) => Object.keys(V).filter((k) => V[k].vd && (!V[k].nat || p === 2 || p === 5));
  const SIMPEL = (p) => Object.keys(V).filter((k) => !V[k].nat || p === 2 || p === 5);

  // ---------- een zin samenstellen ----------
  // o: { level, tense, p, kind: simple|modal|perfect, inv: none|bep|vraag, bepMid }
  function zin(o = {}) {
    const level = o.level || "normal";
    const tense = o.tense || pick(["tt", "vt"]);
    const p = o.p ?? rnd(0, 5);
    const kind = o.kind || (level === "easy" ? "simple" : pick(["simple", "simple", "modal", "perfect"]));
    const inv = o.inv || (level === "easy" ? "none" : pick(level === "hard" ? ["none", "bep", "bep", "vraag"] : ["none", "none", "bep"]));
    const sinv = inv !== "none";
    let pvV, pvKey, main, mainKey, ww = null;
    const kies = (lst) => { const nat = lst.filter((k) => V[k].nat); return nat.length && Math.random() < 0.3 ? pick(nat) : pick(lst.filter((k) => !V[k].nat)); };
    if (kind === "simple") { pvKey = mainKey = o.verb || kies(SIMPEL(p)); pvV = main = V[pvKey]; }
    else if (kind === "modal") { pvKey = pick(Object.keys(MODAAL)); pvV = MODAAL[pvKey]; mainKey = pick(HOOFD.filter((k) => k !== pvKey)); main = V[mainKey]; ww = mainKey; }
    else { pvKey = "hebben"; pvV = V.hebben; mainKey = kies(MET_VD(p)); main = V[mainKey]; ww = main.vd; }
    const subj = main.nat ? pick(p === 2 ? main.s2 : main.s5) : pick(SUBJ[p]);
    const pv = vorm(pvV, p, tense, subj, sinv);
    const rest = pick(main.c);
    const parts = [];
    const bep = pick(BEP[tense]);
    const P = (t, r) => ({ t, r });
    if (inv === "bep") parts.push(P(bep, "BEP"), P(pv, "PV"), P(subj, "O"));
    else if (inv === "vraag") parts.push(P(pv, "PV"), P(subj, "O"));
    else { parts.push(P(subj, "O"), P(pv, "PV")); if (o.bepMid || (level === "hard" && Math.random() < 0.35)) parts.push(P(bep.toLowerCase(), "BEP")); }
    parts.push(P(rest, "REST"));
    if (ww) parts.push(P(ww, "WW"));
    const end = inv === "vraag" ? "?" : ".";
    const tokens = [];
    parts.forEach((pt, i) => pt.t.split(" ").forEach((w) => tokens.push({ w, r: pt.r })));
    tokens[0].w = cap(tokens[0].w);
    const text = tokens.map((t) => t.w).join(" ") + end;
    return { parts, tokens, text, end, p, tense, kind, inv, subj, pv, pvKey, pvV, mainKey, main, ww, rest, bep, sinv };
  }
  const zinHtml = (z, mark) => z.tokens.map((t, i) => (mark && mark(t, i) ? `<u><b>${esc(t.w)}</b></u>` : esc(t.w))).join(" ") + z.end;

  // ---------- vragen ----------
  const UNITS = [];
  const unit = (u) => { Object.assign(u, I.UNITS[u.id]); UNITS.push(u); return u; };
  const base = (u, o) => Object.assign({ unit: u.id, unitLabel: u.label, group: u.group, page: "", rule: u.rule }, o);
  const multiWords = (q, z, goed, label) => Object.assign(q, { mode: "multi", prompt: "", multiLabel: label, opts: z.tokens.map((t, i) => ({ v: String(i), html: esc(t.w) + (i === z.tokens.length - 1 ? z.end : "") })), answerSet: goed.map(String) });
  const setEq = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
  const OPTS3 = ["simple", "modal", "perfect"];

  unit({
    id: "pv_aanduiden", cases: 4, caseNames: ["gewone zin", "zin met twee werkwoorden", "woord vooraan (inversie)", "vraagzin"],
    gen(level, c = rnd(0, 3)) {
      const z = zin({ level, kind: c === 1 ? pick(["modal", "perfect"]) : "simple", inv: c === 2 ? "bep" : c === 3 ? "vraag" : "none" });
      const goed = z.tokens.map((t, i) => (t.r === "PV" ? i : -1)).filter((i) => i >= 0);
      const q = base(this, { instruction: "Tik de <b>persoonsvorm</b> aan.", tag: "pv", answerShown: zinHtml(z, (t) => t.r === "PV") + ` <small>(${z.tense === "tt" ? "verander de tijd: " + esc(z.pv) + " → " + esc(vorm(z.pvV, z.p, "vt", z.subj, z.sinv)) : "verander de tijd: " + esc(z.pv) + " → " + esc(vorm(z.pvV, z.p, "tt", z.subj, z.sinv))})</small>` });
      return multiWords(q, z, goed, "tik het juiste woord aan");
    },
  });
  unit({
    id: "ow_aanduiden", cases: 4, caseNames: ["onderwerp vooraan", "onderwerp na de persoonsvorm", "onderwerp van meer woorden", "vraagzin"],
    gen(level, c = rnd(0, 3)) {
      const p = c === 2 ? pick([2, 5]) : rnd(0, 5);
      let z; for (let t = 0; t < 30; t++) { z = zin({ level, p, inv: c === 1 ? "bep" : c === 3 ? "vraag" : "none" }); if (c !== 2 || z.subj.includes(" ")) break; }
      const goed = z.tokens.map((t, i) => (t.r === "O" ? i : -1)).filter((i) => i >= 0);
      const q = base(this, { instruction: "Tik het <b>onderwerp</b> aan (alle woorden ervan).", tag: "onderwerp", answerShown: zinHtml(z, (t) => t.r === "O") + ` <small>(wie/wat ${esc(z.pv)}? → ${esc(z.subj)})</small>` });
      return multiWords(q, z, goed, "tik alle woorden van het onderwerp aan");
    },
  });
  unit({
    id: "pv_ow", cases: 3, caseNames: ["gewone zin", "inversie", "met twee werkwoorden"],
    gen(level, c = rnd(0, 2)) {
      const z = zin({ level, inv: c === 1 ? "bep" : "none", kind: c === 2 ? pick(["modal", "perfect"]) : "simple" });
      const others = z.parts.filter((x) => !["O", "PV"].includes(x.r)).map((x) => x.t.split(" ").slice(-1)[0]);
      const ok = `${z.subj} · ${z.pv}`;
      const wr = [`${z.pv} · ${z.subj}`, z.ww ? `${z.subj} · ${z.ww}` : `${z.subj} · ${others[0]}`, z.inv === "bep" ? `${z.bep.toLowerCase()} · ${z.pv}` : `${z.rest} · ${z.pv}`];
      const opts = [...new Set([ok, ...wr])].slice(0, level === "easy" ? 3 : 4).map((v) => { const [a, b] = v.split(" · "); return { v, html: `onderwerp: <b>${esc(a)}</b> · persoonsvorm: <b>${esc(b)}</b>` }; });
      return base(this, { mode: "mc", instruction: "Wat is het onderwerp en wat is de persoonsvorm?", prompt: esc(z.text), options: shuffle(opts), answer: ok,
        answerShown: `onderwerp: <b>${esc(z.subj)}</b> · persoonsvorm: <b>${esc(z.pv)}</b>`, tag: "pv" });
    },
  });
  unit({
    id: "ww_aanduiden", cases: 4, caseNames: ["hulpwerkwoord + werkwoord", "heeft/hebben + voltooid deelwoord", "één werkwoord", "met een woord vooraan"],
    gen(level, c = rnd(0, 3)) {
      const z = zin({ level, kind: c === 0 ? "modal" : c === 1 ? "perfect" : c === 2 ? "simple" : pick(["modal", "perfect"]), inv: c === 3 ? "bep" : level === "hard" ? pick(["none", "vraag"]) : "none" });
      const goed = z.tokens.map((t, i) => (t.r === "PV" || t.r === "WW" ? i : -1)).filter((i) => i >= 0);
      const q = base(this, { instruction: "Tik <b>alle werkwoorden</b> aan.", tag: "werkwoorden", answerShown: zinHtml(z, (t) => t.r === "PV" || t.r === "WW") + (z.ww ? ` <small>(persoonsvorm: ${esc(z.pv)} · ander werkwoord: ${esc(z.ww)})</small>` : " <small>(maar één werkwoord: de persoonsvorm)</small>") });
      return multiWords(q, z, goed, "tik alle werkwoorden aan");
    },
  });
  // tijd veranderen
  function foutVormen(z, doelT) {
    const v = z.pvV, stam = v.ik, out = new Set();
    if (doelT === "vt") { out.add(stam + "de"); out.add(stam + "te"); out.add(z.p < 3 ? v.vm : v.ve); if (z.pvV.vd) out.add(z.pvV.vd); out.add(stam + (z.p < 3 ? "den" : "de")); }
    else { [v.ik, v.t2, v.t3 || v.t2, v.m].forEach((x) => out.add(x)); out.add(stam + "d"); out.add(v.ik + "t"); }
    return [...out];
  }
  unit({
    id: "tijd_omzetten", cases: 4, caseNames: ["tegenwoordige → verleden tijd", "verleden → tegenwoordige tijd", "met een hulpwerkwoord", "onregelmatig werkwoord"],
    gen(level, c = rnd(0, 3)) {
      let z;
      const ONR = ["kijken", "lopen", "zwemmen", "eten", "lezen", "schrijven", "drinken", "zingen", "vinden", "hebben", "zijn", "gaan", "komen", "staan"];
      for (let t = 0; t < 60; t++) {
        z = zin({ level, tense: c === 1 ? "vt" : c === 0 ? "tt" : pick(["tt", "vt"]), kind: c === 2 ? "modal" : "simple", inv: level === "easy" ? "none" : pick(["none", "bep"]) });
        if (c !== 3 || ONR.includes(z.pvKey)) break;
      }
      const doelT = z.tense === "tt" ? "vt" : "tt";
      const doel = vorm(z.pvV, z.p, doelT, z.subj, z.sinv);
      const wat = doelT === "vt" ? "verleden tijd" : "tegenwoordige tijd";
      const q = base(this, { instruction: `Zet de persoonsvorm in de <b>${wat}</b>. Schrijf enkel de persoonsvorm.`, prompt: zinHtml(z, (t) => t.r === "PV"), tag: "tijd",
        answerShown: `<b>${esc(doel)}</b> <small>(${esc(z.pv)} → ${esc(doel)})</small>` });
      const fouten = foutVormen(z, doelT).filter((x) => x !== doel && x !== z.pv);
      if (!typed(level, 0.6)) return Object.assign(q, { mode: "mc", options: shuffle([doel, ...shuffle(fouten).slice(0, level === "easy" ? 2 : 3)]).map((x) => ({ v: x, html: esc(x) })), answer: doel });
      return Object.assign(q, { mode: "text", short: true, right: doel,
        chk: (g) => { const a = norm(g); if (a === doel) return { status: "correct" }; if (a === z.pv) return { status: "wrong", tag: "tijd", note: "Dat is nog dezelfde tijd." };
          if (fouten.includes(a)) return { status: "wrong", tag: a.replace(/n$/, "") === doel.replace(/n$/, "") ? "tijd" : "spelling", note: a.replace(/n$/, "") === doel.replace(/n$/, "") ? "Let op enkelvoud of meervoud." : "" };
          return { status: "wrong", tag: "spelling" }; } });
    },
  });
  unit({
    id: "tijd_herkennen", cases: 2, caseNames: ["tegenwoordige tijd", "verleden tijd"],
    gen(level, c = rnd(0, 1)) {
      const z = zin({ level, tense: c === 0 ? "tt" : "vt", inv: "none" });
      const ans = c === 0 ? "tegenwoordige tijd" : "verleden tijd";
      return base(this, { mode: "mc", instruction: "In welke tijd staat de persoonsvorm?", prompt: zinHtml(z, (t) => t.r === "PV"), options: [{ v: "tegenwoordige tijd", html: "tegenwoordige tijd (nu)" }, { v: "verleden tijd", html: "verleden tijd (vroeger)" }], answer: ans, answerShown: ans, tag: "tijd" });
    },
  });

  // ---------- persoon ----------
  unit({
    id: "persoon_bepalen", cases: 7, caseNames: [...PERSONEN, "enkel de persoon (1e, 2e of 3e)"],
    gen(level, c = rnd(0, 6)) {
      if (c === 6) {
        const p = rnd(0, 5), z = zin({ level, p, kind: "simple" }), ans = ["1e persoon", "2e persoon", "3e persoon"][p % 3];
        return base(this, { mode: "mc", instruction: "Welke persoon wordt gebruikt in de zin? Kijk naar het <b>onderwerp</b>.", prompt: zinHtml(z, (t) => t.r === "O"), options: ["1e persoon", "2e persoon", "3e persoon"].map((x) => ({ v: x, html: x })), answer: ans, answerShown: `${ans} <small>(${esc(z.subj)})</small>`, tag: "persoon" });
      }
      const z = zin({ level, p: c, kind: level === "easy" ? "simple" : undefined });
      const opts = level === "easy" ? shuffle([PERSONEN[c], ...shuffle(PERSONEN.filter((x) => x !== PERSONEN[c])).slice(0, 3)]) : PERSONEN;
      return base(this, { mode: "mc", instruction: "In welke persoon staat het <b>onderwerp</b>?", prompt: zinHtml(z, (t) => t.r === "O"), options: opts.map((x) => ({ v: x, html: x })), answer: PERSONEN[c], answerShown: `${PERSONEN[c]} <small>(${esc(z.subj)})</small>`, tag: "persoon" });
    },
  });
  const PRON = { ik: [0], jij: [1], je: [1], u: [1], hij: [2], zij: [2, 5], ze: [2, 5], het: [2], men: [2], wij: [3], we: [3], jullie: [4] };
  unit({
    id: "persoon_geven", cases: 6, caseNames: PERSONEN,
    gen(level, c = rnd(0, 5)) {
      const z = zin({ level, p: c, inv: "none", kind: level === "hard" ? undefined : "simple" });
      const toon = z.tokens.filter((t) => t.r !== "O").map((t) => t.w.toLowerCase()).join(" ");
      const voorbeeld = { 0: "ik", 1: "jij, je of u", 2: "hij, zij, het (of bv. de juf)", 3: "wij of we", 4: "jullie", 5: "zij, ze (of bv. de kinderen)" }[c];
      const q = base(this, { instruction: `Vul een onderwerp in de <b>${PERSONEN[c]}</b> in.`, prompt: `… ${esc(toon)}${z.end}`, tag: "persoon", answerShown: esc(voorbeeld) });
      if (!typed(level, 0.5)) {
        const pool = ["ik", "jij", "hij", "wij", "jullie", "de kinderen"], right = pool[c];
        return Object.assign(q, { mode: "mc", options: shuffle([right, ...shuffle(pool.filter((x) => x !== right)).slice(0, 3)]).map((x) => ({ v: x, html: esc(x) })), answer: right });
      }
      return Object.assign(q, { mode: "text", short: true, right: SUBJ[c][0],
        chk: (g) => { const a = norm(g); if (!a) return { status: "wrong", tag: "persoon" }; const pr = PRON[a];
          if (pr) return pr.includes(c) ? { status: "correct" } : { status: "wrong", tag: "persoon", note: `‘${a}’ is ${pr.map((i) => PERSONEN[i]).join(" of ")}.` };
          if (c === 2 || c === 5) return { status: "correct", note: c === 2 ? "Controleer: één persoon of ding." : "Controleer: meer dan één." };
          return { status: "wrong", tag: "persoon", note: `In de ${PERSONEN[c]} gebruik je een voornaamwoord: ${voorbeeld}.` }; } });
    },
  });

  // ---------- zinnen vormen ----------
  function perms(a) { if (a.length <= 1) return [a]; const out = []; a.forEach((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).forEach((r) => out.push([x, ...r]))); return out; }
  unit({
    id: "zin_vormen", cases: 4, caseNames: ["drie of vier zinsdelen", "met een tijdsbepaling", "met twee werkwoorden", "onderwerp niet vooraan"],
    gen(level, c = rnd(0, 3)) {
      let z; do { z = zin({ level, inv: "none", kind: c === 2 ? pick(["modal", "perfect"]) : c === 3 ? pick(["simple", "modal", "perfect"]) : "simple", bepMid: c === 1 || c === 3 || (c === 2 && level === "hard") }); } while (z.subj === "jij" || z.subj === "je");
      const parts = z.parts.map((p) => ({ ...p, t: p.r === "O" && p.t === "ik" ? "ik" : p.t.toLowerCase() }));
      const ok = perms(parts).filter((pp) => pp[1].r === "PV" && (c === 3 ? pp[2].r === "O" : pp[0].r === "O" || pp[2].r === "O") && (!z.ww || pp[pp.length - 1].r === "WW")).map((pp) => pp.map((x) => x.t).join(" "));
      const canon = c === 3 ? ok.find((x) => x.startsWith(z.bep.toLowerCase())) || ok[0] : parts.map((x) => x.t).join(" ");
      return base(this, { mode: "order", instruction: c === 3 ? "Vorm een juiste zin met deze zinsdelen, maar zet het <b>onderwerp niet vooraan</b>." : "Vorm een juiste zin met deze zinsdelen. <small>(Het zinsdeel vooraan krijgt in je schrift een hoofdletter.)</small>", prompt: "",
        chunks: shuffle(parts.map((x) => x.t)), accepted: ok, right: canon, orderPh: "… tik de zinsdelen in de juiste volgorde …", tag: "zinsbouw",
        answerShown: `${esc(cap(canon))}${z.end}${ok.length > 1 ? ` <small>(ook goed: ${ok.filter((x) => x !== canon).slice(0, 2).map((x) => esc(cap(x)) + z.end).join(" · ")})</small>` : ""}`,
        chk: (g) => (ok.includes(norm(g)) || ok.includes(String(g).trim()) ? { status: "correct" } : { status: "wrong", tag: "zinsbouw", note: c === 3 ? "Begin met een ander zinsdeel; dan komt de persoonsvorm en meteen daarna het onderwerp." : "Zet de persoonsvorm op de 2de plaats en het onderwerp ervoor of net erachter." }) });
    },
  });

  // ---------- signaalwoorden ----------
  unit({
    id: "signaal_tekst", cases: TEKSTEN.length, caseNames: TEKSTEN.map((t) => t.titel),
    gen(level, c = rnd(0, TEKSTEN.length - 1)) {
      const T = TEKSTEN[c];
      const opts = [...new Set([...T.a.map((x) => x[0]), ...T.x.slice(0, level === "easy" ? 0 : 2)])];
      const prompt = `<b>${esc(T.titel)}</b><br>` + esc(T.t).replace(/\{(\d)\}/g, (m, i) => `<b class="acc">(${+i + 1})</b>`);
      return base(this, { mode: "pick", instruction: "Zet de signaalwoorden op de juiste plaats.", prompt, itemLabel: `Signaalwoorden: ${T.titel}`,
        picks: T.a.map((_, i) => ({ label: `(${i + 1})`, opts: shuffle(opts).map((o) => ({ v: o, html: esc(o) })) })), right: T.a.map((x) => x[0]), tag: "signaal",
        answerShown: T.a.map((x, i) => `(${i + 1}) ${esc(x[0])}${x.length > 1 ? ` <small>(ook: ${x.slice(1).map(esc).join(", ")})</small>` : ""}`).join(" · "),
        chk: (g) => { const bad = T.a.map((x, i) => (x.includes(g[i]) ? null : i + 1)).filter(Boolean); return !bad.length ? { status: "correct" } : { status: "wrong", tag: "signaal", note: `Fout bij ${bad.map((b) => `(${b})`).join(", ")}.` }; } });
    },
  });
  unit({
    id: "signaal_zin", cases: ZINNEN.length,
    gen(level, c = rnd(0, ZINNEN.length - 1)) {
      const Z = ZINNEN[c];
      return base(this, { mode: "mc", instruction: "Welk signaalwoord past op de open plaats?", prompt: esc(Z.z).replace("___", "<b>___</b>"), options: shuffle(Z.o).map((o) => ({ v: o, html: esc(o) })), answer: Z.a[0], acc: Z.a,
        answerShown: `${esc(Z.a[0])} <small>(${esc(Z.x)})</small>`, tag: "signaal", itemLabel: Z.z });
    },
  });

  // ---------- getal, stam, werkwoordsvorm ----------
  unit({
    id: "pv_getal", cases: 4, caseNames: ["persoonsvorm enkelvoud", "persoonsvorm meervoud", "onderwerp enkelvoud", "onderwerp meervoud"],
    gen(level, c = rnd(0, 3)) {
      const z = zin({ level, p: c % 2 === 0 ? rnd(0, 2) : rnd(3, 5) });
      const ans = c % 2 === 0 ? "enkelvoud" : "meervoud", ow = c >= 2;
      return base(this, { mode: "mc", instruction: `Staat ${ow ? "het <b>onderwerp</b>" : "de <b>persoonsvorm</b>"} in het enkelvoud of het meervoud?`, prompt: zinHtml(z, (t) => t.r === (ow ? "O" : "PV")), options: [{ v: "enkelvoud", html: "enkelvoud" }, { v: "meervoud", html: "meervoud" }], answer: ans,
        answerShown: `${ans} <small>(onderwerp: ${esc(z.subj)})</small>`, tag: "getal" });
    },
  });
  unit({
    id: "stam_inf", cases: 2, caseNames: ["regelmatig werkwoord", "onregelmatig werkwoord"],
    gen(level, c = rnd(0, 1)) {
      const ONR = ["kijken", "lopen", "zwemmen", "eten", "lezen", "schrijven", "drinken", "zingen", "vinden", "hebben", "gaan", "komen", "staan", "vallen", "brengen"];
      let z; for (let t = 0; t < 80; t++) { z = zin({ level, kind: "simple", inv: level === "easy" ? "none" : pick(["none", "bep"]) }); if (z.pvKey !== "zijn" && (c === 1) === ONR.includes(z.pvKey)) break; }
      const inf = z.pvKey, stam = z.pvV.ik;
      return base(this, { mode: "fields", instruction: "Schrijf de <b>infinitief</b> en de <b>stam</b> van de persoonsvorm.", prompt: zinHtml(z, (t) => t.r === "PV"),
        fields: [{ label: "infinitief", short: true }, { label: "stam", short: true }], right: [inf, stam], tag: "stam", answerShown: `infinitief: <b>${esc(inf)}</b> · stam: <b>${esc(stam)}</b> <small>(ik ${esc(stam)})</small>`,
        chk: (g) => { const a = norm(g[0]), b = norm(g[1]); if (a === inf && b === stam) return { status: "correct" }; return { status: "wrong", tag: "stam", note: a === stam && b === inf ? "Omgewisseld: infinitief = het hele werkwoord, stam = de ik-vorm." : a !== inf ? "De infinitief is het hele werkwoord (bv. lopen)." : "De stam is de ik-vorm (ik …)." }; } });
    },
  });
  const PLAIN_P = ["1e persoon enkelvoud (ik)", "2e persoon enkelvoud (jij)", "3e persoon enkelvoud (hij)", "1e persoon meervoud (wij)", "2e persoon meervoud (jullie)", "3e persoon meervoud (zij)"];
  unit({
    id: "ww_vorm", cases: 5, caseNames: ["tegenwoordige tijd", "verleden tijd", "in een zin", "tweede werkwoord achteraan (infinitief)", "tweede werkwoord achteraan (voltooid deelwoord)"],
    gen(level, c = rnd(0, 4)) {
      if (c >= 3) {
        const z = zin({ level, kind: c === 3 ? "modal" : "perfect", inv: "none" });
        const toon = z.tokens.map((t) => (t.r === "WW" ? `<b>___</b> <small>(${esc(z.mainKey)})</small>` : esc(t.w))).join(" ") + z.end;
        const fout = [...new Set([z.main.ik, z.main.t2, z.main.ve, z.main.vm, z.mainKey, z.main.vd].filter(Boolean))].filter((x) => x !== z.ww);
        const q = base(this, { instruction: "Schrijf het tweede werkwoord achteraan in de juiste vorm.", prompt: toon, tag: "werkwoorden",
          answerShown: `<b>${esc(z.ww)}</b> <small>(${c === 3 ? "na een hulpwerkwoord zoals kunnen, moeten, willen: de infinitief" : "na hebben of zijn: het voltooid deelwoord"})</small>` });
        if (!typed(level, 0.6)) return Object.assign(q, { mode: "mc", options: shuffle([z.ww, ...shuffle(fout).slice(0, level === "easy" ? 2 : 3)]).map((x) => ({ v: x, html: esc(x) })), answer: z.ww });
        return Object.assign(q, { mode: "text", short: true, right: z.ww, chk: (g) => (norm(g) === z.ww ? { status: "correct" } : { status: "wrong", tag: "werkwoorden" }) });
      }
      if (c === 2) {
        const tense = pick(["tt", "vt"]), z = zin({ level, tense, kind: "simple", inv: "bep" });
        const toon = z.tokens.map((t) => (t.r === "PV" ? `<b>___</b> <small>(${esc(z.pvKey)})</small>` : esc(t.w))).join(" ") + z.end;
        const fout = [...new Set([z.pvV.ik, z.pvV.t2, z.pvV.m, z.pvV.ve, z.pvV.vm, z.pvKey])].filter((x) => x !== z.pv);
        const q = base(this, { instruction: "Schrijf het werkwoord in de juiste vorm. Let op de tijd (kijk naar het eerste woord) en op het onderwerp.", prompt: toon, tag: "tijd", answerShown: `<b>${esc(z.pv)}</b>` });
        if (!typed(level, 0.6)) return Object.assign(q, { mode: "mc", options: shuffle([z.pv, ...shuffle(fout).slice(0, level === "easy" ? 2 : 3)]).map((x) => ({ v: x, html: esc(x) })), answer: z.pv });
        return Object.assign(q, { mode: "text", short: true, right: z.pv, chk: (g) => (norm(g) === z.pv ? { status: "correct" } : { status: "wrong", tag: fout.includes(norm(g)) ? "tijd" : "spelling" }) });
      }
      const tense = c === 0 ? "tt" : "vt", p = rnd(0, 5);
      const keys = Object.keys(V).filter((k) => !V[k].nat || true);
      const k = pick(keys), v = V[k], doel = vorm(v, p, tense, SUBJ[p][0], false);
      const fout = [...new Set([v.ik, v.t2, v.t3 || v.t2, v.m, v.ve, v.vm, v.ik + "de", v.ik + "te", v.ik + "d"])].filter((x) => x !== doel);
      const q = base(this, { instruction: `Schrijf de juiste werkwoordsvorm.`, prompt: `<b>${esc(k)}</b> · ${PLAIN_P[p]} · <b>${tense === "tt" ? "tegenwoordige tijd" : "verleden tijd"}</b>`, tag: "tijd",
        answerShown: `<b>${esc(doel)}</b> <small>(${esc(["ik", "jij", "hij", "wij", "jullie", "zij"][p])} ${esc(doel)})</small>` });
      if (!typed(level, 0.6)) return Object.assign(q, { mode: "mc", options: shuffle([doel, ...shuffle(fout).slice(0, level === "easy" ? 2 : 3)]).map((x) => ({ v: x, html: esc(x) })), answer: doel });
      return Object.assign(q, { mode: "text", short: true, right: doel, chk: (g) => { const a = norm(g).replace(/^(ik|jij|je|hij|zij|ze|wij|we|jullie)\s+/, ""); return a === doel ? { status: "correct" } : { status: "wrong", tag: fout.includes(a) ? "tijd" : "spelling" }; } });
    },
  });

  // ---------- signaalwoorden: vervolg ----------
  unit({
    id: "signaal_vervolg", cases: VERVOLG.length,
    gen(level, c = rnd(0, VERVOLG.length - 1)) {
      const X = VERVOLG[c];
      return base(this, { mode: "mc", instruction: "Maak een goede zin. Kies het vervolg dat past bij het signaalwoord.", prompt: `${esc(X.b)} …`, options: shuffle([X.a, ...X.f.slice(0, level === "easy" ? 1 : 2)]).map((o) => ({ v: o, html: esc(o) })), answer: X.a,
        answerShown: `${esc(X.b)} <b>${esc(X.a)}</b>`, tag: "signaal", itemLabel: X.b });
    },
  });
  // ---------- verwijswoorden ----------
  unit({
    id: "verwijs_naar", cases: VERWIJS.length,
    gen(level, c = rnd(0, VERWIJS.length - 1)) {
      const X = VERWIJS[c], w = X.t.match(/\[(.+?)\]/)[1];
      return base(this, { mode: "mc", instruction: `Naar wie of wat verwijst <b>${esc(w)}</b>?`, prompt: esc(X.t).replace(/\[(.+?)\]/, '<b class="acc">$1</b>'), options: shuffle([X.a, ...X.f.slice(0, level === "easy" ? 1 : 2)]).map((o) => ({ v: o, html: esc(o) })), answer: X.a,
        answerShown: `${esc(w)} → <b>${esc(X.a)}</b>`, tag: "verwijs", itemLabel: X.t.replace(/[\[\]]/g, "") });
    },
  });
  unit({
    id: "verwijs_invullen", cases: VERWIJS_INVUL.length,
    gen(level, c = rnd(0, VERWIJS_INVUL.length - 1)) {
      const X = VERWIJS_INVUL[c];
      return base(this, { mode: "mc", instruction: "Vul het juiste verwijswoord in.", prompt: esc(X.t).replace("___", "<b>___</b>"), options: shuffle(X.o.slice(0, level === "easy" ? 3 : 4).includes(X.a) ? X.o.slice(0, level === "easy" ? 3 : 4) : X.o).map((o) => ({ v: o, html: esc(o) })), answer: X.a,
        answerShown: `<b>${esc(X.a)}</b>: ${esc(X.t.replace("___", X.a))}`, tag: "verwijs", itemLabel: X.t });
    },
  });

  // ============================================================
  // WOORDSOORTEN, WOORDVORMING, WOORDBETEKENIS (toetswijzer)
  // ============================================================
  function wsTokens(t) {
    return t.split(" ").map((w) => { const m = /^\{(\w):([^}]+)\}(.*)$/.exec(w); return m ? { w: m[2] + m[3], k: m[1] } : { w, k: null }; });
  }
  const WS_K = ["z", "w", "s", "v"];
  const WS_PL = { z: "zelfstandige naamwoorden", w: "werkwoorden", s: "signaalwoorden", v: "verwijswoorden" };
  unit({
    id: "ws_aanduiden", cases: 4, caseNames: ["zelfstandige naamwoorden", "werkwoorden", "signaalwoorden", "verwijswoorden"],
    gen(level, c = rnd(0, 3)) {
      const k = WS_K[c], t = pick(WS.filter((x) => x.includes("{" + k + ":"))), toks = wsTokens(t);
      const goed = toks.map((x, i) => (x.k === k ? String(i) : null)).filter((x) => x !== null);
      return base(this, { mode: "multi", instruction: `Tik alle <b>${WS_PL[k]}</b> aan.`, prompt: "", multiLabel: `tik alle ${WS_PL[k]} aan`,
        opts: toks.map((x, i) => ({ v: String(i), html: esc(x.w) })), answerSet: goed, tag: "woordsoort", itemLabel: `${WS_NAAM[k]}: ${t.replace(/\{\w:([^}]+)\}/g, "$1")}`,
        answerShown: toks.map((x) => (x.k === k ? `<u><b>${esc(x.w)}</b></u>` : esc(x.w))).join(" ") });
    },
  });
  unit({
    id: "ws_benoem", cases: 4, caseNames: ["zelfstandig naamwoord", "werkwoord", "signaalwoord", "verwijswoord"],
    gen(level, c = rnd(0, 3)) {
      const k = WS_K[c], t = pick(WS.filter((x) => x.includes("{" + k + ":"))), toks = wsTokens(t);
      const idx = pick(toks.map((x, i) => (x.k === k ? i : -1)).filter((i) => i >= 0));
      const ans = WS_NAAM[k];
      return base(this, { mode: "mc", instruction: "Welke woordsoort is het aangeduide woord?", prompt: toks.map((x, i) => (i === idx ? `<u><b>${esc(x.w)}</b></u>` : esc(x.w))).join(" "),
        options: WS_K.map((x) => ({ v: WS_NAAM[x], html: WS_NAAM[x] })), answer: ans, answerShown: `${esc(toks[idx].w.replace(/[.,]$/, ""))} = ${ans}`, tag: "woordsoort" });
    },
  });
  // enkelvoud ↔ meervoud (hele zin)
  const GETAL_MAP = { ik: "wij", wij: "ik", we: "ik", jij: "jullie", je: "jullie", jullie: "jij", hij: "zij",
    "de juf": "de juffen", "mijn broer": "mijn broers", oma: "de oma's", "de hond": "de honden", "het meisje": "de meisjes", "onze buurman": "onze buren", "de bakker": "de bakkers", "mijn zus": "mijn zussen", "de meester": "de meesters",
    "de kinderen": "het kind", "de leerlingen": "de leerling", "de vogels": "de vogel", "onze buren": "onze buurman", "de voetballers": "de voetballer", "mijn vriendinnen": "mijn vriendin" };
  function getalWissel(z) {
    const subj2 = GETAL_MAP[z.subj], p2 = z.p < 3 ? z.p + 3 : z.p - 3;
    const pv2 = vorm(z.pvV, p2, z.tense, subj2, z.sinv);
    const parts = z.parts.map((x) => (x.r === "O" ? { ...x, t: subj2 } : x.r === "PV" ? { ...x, t: pv2 } : x));
    const words = parts.flatMap((x) => x.t.split(" "));
    words[0] = cap(words[0]);
    return { text: words.join(" ") + z.end, subj2, pv2, parts };
  }
  unit({
    id: "zin_getal", cases: 2, caseNames: ["enkelvoud → meervoud", "meervoud → enkelvoud"],
    gen(level, c = rnd(0, 1)) {
      let z; for (let t = 0; t < 200; t++) { z = zin({ level, p: c === 0 ? pick([0, 1, 2, 2]) : pick([3, 4, 5, 5]), inv: level === "easy" ? "none" : pick(["none", "none", "bep"]) }); if (GETAL_MAP[z.subj] && !z.main.nat && z.subj !== "u") break; }
      const w = getalWissel(z), right = w.text;
      const onlyO = (() => { const ws = z.parts.flatMap((x) => (x.r === "O" ? w.subj2 : x.t).split(" ")); ws[0] = cap(ws[0]); return ws.join(" ") + z.end; })();
      const onlyPV = (() => { const ws = z.parts.flatMap((x) => (x.r === "PV" ? w.pv2 : x.t).split(" ")); ws[0] = cap(ws[0]); return ws.join(" ") + z.end; })();
      const q = base(this, { instruction: `Zet de zin in het <b>${c === 0 ? "meervoud" : "enkelvoud"}</b>. Verander het onderwerp en de persoonsvorm.`, prompt: esc(z.text), answerShown: esc(right), tag: "getal" });
      if (!typed(level, 0.5)) return Object.assign(q, { mode: "mc", options: shuffle([...new Set([right, onlyO, onlyPV])]).map((x) => ({ v: x, html: esc(x) })), answer: right });
      return Object.assign(q, { mode: "text", right, chk: (g) => { const a = norm(g); if (a === norm(right)) return { status: "correct" }; if (a === norm(onlyO)) return { status: "wrong", tag: "getal", note: "Pas ook de persoonsvorm aan." }; if (a === norm(onlyPV)) return { status: "wrong", tag: "getal", note: "Zet ook het onderwerp in het " + (c === 0 ? "meervoud." : "enkelvoud.") }; return { status: "wrong", tag: "getal" }; } });
    },
  });
  const UITG = ["je", "tje", "etje", "pje"];
  unit({
    id: "verklein", cases: 8, caseNames: ["+je (indelen)", "+tje (indelen)", "+etje (indelen)", "+pje (indelen)", "+je (schrijven)", "+tje (schrijven)", "+etje (schrijven)", "+pje (schrijven)"],
    gen(level, c = rnd(0, 7)) {
      const [w, d, u] = pick(VERKLEIN.filter((x) => x[2] === UITG[c % 4]));
      if (c < 4) return base(this, { mode: "mc", instruction: "Bij welke categorie hoort het verkleinwoord?", prompt: `<b>${esc(w)}</b> → ${esc(d)}`, options: UITG.map((x) => ({ v: x, html: "+" + x })), answer: u, answerShown: `+${u} (${esc(d)})`, tag: "woordvorming", itemLabel: `${w} → ${d}` });
      const stam = w.replace(/^(.*?)$/, "$1");
      const fout = [...new Set([stam + "je", stam + "tje", stam + "etje", stam + "pje", stam + stam.slice(-1) + "etje"])].filter((x) => x !== d);
      const q = base(this, { instruction: "Schrijf het verkleinwoord.", prompt: `${esc(w)} → het …`, answerShown: `${esc(d)} <small>(+${u})</small>`, tag: "woordvorming", itemLabel: `${w} → ${d}` });
      if (!typed(level, 0.6)) return Object.assign(q, { mode: "mc", options: shuffle([d, ...shuffle(fout).slice(0, level === "easy" ? 2 : 3)]).map((x) => ({ v: x, html: esc(x) })), answer: d });
      return Object.assign(q, { mode: "text", short: true, right: d, chk: (g) => { const a = norm(g).replace(/^het /, ""); return a === d ? { status: "correct" } : { status: "wrong", tag: "woordvorming", note: fout.includes(a) ? `Het is +${u}.` : "" }; } });
    },
  });
  unit({
    id: "meervoud_zn", cases: MEERVOUD.length,
    gen(level, c = rnd(0, MEERVOUD.length - 1)) {
      const [ev, mv] = MEERVOUD[c], w = ev.replace(/^(de|het) /, "");
      const fout = [...new Set([w + "en", w + "s", w + "'s", w + w.slice(-1) + "en", w + "ten", w.replace(/(.)\1?$/, "$1") + "en"])].filter((x) => !mv.includes(x) && x !== w);
      const q = base(this, { instruction: "Schrijf het meervoud. <small>(Twijfel je? Kijk in het woordenboek.)</small>", prompt: `${esc(ev)} → de …`, answerShown: `de ${esc(mv.join(" / "))}`, tag: "woordvorming", itemLabel: `${ev} → ${mv[0]}` });
      if (!typed(level, 0.6)) return Object.assign(q, { mode: "mc", options: shuffle([mv[0], ...shuffle(fout).slice(0, level === "easy" ? 2 : 3)]).map((x) => ({ v: x, html: esc(x) })), answer: mv[0], acc: mv });
      return Object.assign(q, { mode: "text", short: true, right: mv[0], chk: (g) => { const a = norm(g).replace(/^de /, "").replace(/’/g, "'"); return mv.includes(a) ? { status: "correct" } : { status: "wrong", tag: "woordvorming" }; } });
    },
  });
  const GEN_K = ["m.", "v.", "o."];
  unit({
    id: "genus", cases: 6, caseNames: ["mannelijk", "vrouwelijk", "onzijdig", "mannelijk", "vrouwelijk", "onzijdig"],
    gen(level, c = rnd(0, 5)) {
      const g = GEN_K[c % 3], [w] = pick(GENUS.filter((x) => x[1] === g));
      const naam = { "m.": "mannelijk (m.)", "v.": "vrouwelijk (v.)", "o.": "onzijdig (o.)" };
      return base(this, { mode: "mc", instruction: "Welk genus heeft dit zelfstandig naamwoord? <small>(Zoek op in het woordenboek.)</small>", prompt: `<b>${esc(w)}</b>`, options: GEN_K.map((x) => ({ v: x, html: naam[x] })), answer: g,
        answerShown: `${naam[g]}${g === "o." ? " – het " + esc(w) : " – de " + esc(w)}`, tag: "genus", itemLabel: `${w} (${g})` });
    },
  });
  unit({
    id: "samenstelling", cases: SAMEN.length,
    gen(level, c = rnd(0, SAMEN.length - 1)) {
      const [a, b, r, f] = SAMEN[c];
      const q = base(this, { instruction: "Vorm een samenstelling. <small>(Let op: soms komt er een s of en tussen.)</small>", prompt: `${esc(a)} + ${esc(b)} = …`, answerShown: `<b>${esc(r)}</b>`, tag: "woordvorming", itemLabel: `${a} + ${b} = ${r}` });
      if (!typed(level, 0.6)) return Object.assign(q, { mode: "mc", options: shuffle([r, ...f]).map((x) => ({ v: x, html: esc(x) })), answer: r });
      return Object.assign(q, { mode: "text", short: true, right: r, chk: (g) => (norm(g).replace(/^(de|het|een) /, "") === r ? { status: "correct" } : { status: "wrong", tag: "woordvorming" }) });
    },
  });
  unit({
    id: "afleiding", cases: AFLEID.length,
    gen(level, c = rnd(0, AFLEID.length - 1)) {
      const [a, b, r, f] = AFLEID[c];
      const q = base(this, { instruction: "Vorm een afleiding: plak het voorvoegsel of achtervoegsel aan het grondwoord. Let op de spelling!", prompt: `${esc(a)} + ${esc(b)} = …`, answerShown: `<b>${esc(r)}</b>`, tag: "woordvorming", itemLabel: `${a} + ${b} = ${r}` });
      if (!typed(level, 0.6)) return Object.assign(q, { mode: "mc", options: shuffle([r, ...f]).map((x) => ({ v: x, html: esc(x) })), answer: r });
      return Object.assign(q, { mode: "text", short: true, right: r, chk: (g) => (norm(g) === r ? { status: "correct" } : { status: "wrong", tag: "woordvorming" }) });
    },
  });
  function verbindUnit(id, LIST, wat) {
    unit({
      id, cases: 4, caseNames: ["reeks 1", "reeks 2", "reeks 3", "reeks 4"],
      gen(level, c) {
        const n = level === "easy" ? 3 : 4, rows = shuffle(LIST).slice(0, n), extra = shuffle(LIST.filter((x) => !rows.includes(x))).slice(0, level === "hard" ? 2 : 1);
        const flip = Math.random() < 0.3 && !Vakken.vast;
        const L = rows.map((x) => (flip ? [x[1], x[0]] : x)), opts = shuffle([...L.map((x) => x[1]), ...extra.map((x) => (flip ? x[0] : x[1]))]);
        return base(this, { mode: "pick", instruction: `Verbind elk woord met het juiste <b>${wat}</b>.`, prompt: "", picks: L.map((x) => ({ label: esc(x[0]), opts: opts.map((o) => ({ v: o, html: esc(o) })) })), right: L.map((x) => x[1]), tag: "betekenis",
          answerShown: L.map((x) => `${esc(x[0])} – <b>${esc(x[1])}</b>`).join(" · "), itemLabel: `${wat}: ${L.map((x) => x[0]).join(", ")}`,
          chk: (g) => { const bad = L.filter((x, i) => g[i] !== x[1]).map((x) => x[0]); return !bad.length ? { status: "correct" } : { status: "wrong", tag: "betekenis", note: `Fout bij: ${bad.join(", ")}.` }; } });
      },
    });
  }
  verbindUnit("tegengesteld", TEGEN, "tegengestelde");
  verbindUnit("synoniem", SYNO, "synoniem");
  unit({
    id: "bn_aanvullen", cases: BN.length,
    gen(level, c = rnd(0, BN.length - 1)) {
      const X = BN[c];
      const q = base(this, { instruction: X.vorm ? "Vul het bijvoeglijk naamwoord in de juiste vorm in." : "Vul een passend bijvoeglijk naamwoord aan.", prompt: esc(X.z).replace("___", "<b>___</b>"), answerShown: esc(X.a.join(" / ")), tag: "betekenis", itemLabel: X.z });
      if (X.vorm && typed(level, 0.5)) return Object.assign(q, { mode: "text", short: true, right: X.a[0], chk: (g) => (X.a.includes(norm(g)) ? { status: "correct" } : { status: "wrong", tag: "betekenis", note: "Let op de e: een groot huis – het grote huis." }) });
      const ok = pick(X.a);
      return Object.assign(q, { mode: "mc", options: shuffle([ok, ...X.f.slice(0, level === "easy" ? 2 : 3)]).map((x) => ({ v: x, html: esc(x) })), answer: ok, acc: X.a });
    },
  });
  unit({
    id: "verwijs_tekst", cases: VERWIJS_TEKST.length, caseNames: VERWIJS_TEKST.map((t) => t.titel),
    gen(level, c = rnd(0, VERWIJS_TEKST.length - 1)) {
      const T = VERWIJS_TEKST[c];
      const prompt = `<b>${esc(T.titel)}</b><br>` + esc(T.t).replace(/\{(\d)\}/g, (m, i) => `<b class="acc">(${+i + 1})</b>`);
      return base(this, { mode: "pick", instruction: "Zet de verwijswoorden op de juiste plaats.", prompt, itemLabel: `Verwijswoorden: ${T.titel}`,
        picks: T.a.map((_, i) => ({ label: `(${i + 1})`, opts: shuffle(T.o).map((o) => ({ v: o, html: esc(o) })) })), right: T.a.map((x) => x[0]), tag: "verwijs",
        answerShown: T.a.map((x, i) => `(${i + 1}) ${esc(x[0])}${x.length > 1 ? ` <small>(ook: ${x.slice(1).map(esc).join(", ")})</small>` : ""}`).join(" · "),
        chk: (g) => { const bad = T.a.map((x, i) => (x.includes(g[i]) ? null : i + 1)).filter(Boolean); return !bad.length ? { status: "correct" } : { status: "wrong", tag: "verwijs", note: `Fout bij ${bad.map((b) => `(${b})`).join(", ")}.` }; } });
    },
  });
  // ============================================================
  // THEMA 'DE KRACHT VAN DE AARDE' (thema.js) + de twee delen van een zin
  // ============================================================
  const { KR_BEGRIP, KR_WOORDEN, KR_VRAGEN, KR_TIJDLIJN, KR_LEZEN } = I;
  const mcOpts = (right, pool, level) => shuffle([right, ...shuffle([...new Set(pool.filter((x) => x !== right))]).slice(0, level === "easy" ? 2 : 3)]).map((o) => ({ v: o, html: esc(o) }));
  unit({
    id: "gezegde", cases: 3, caseNames: ["onderwerp vooraan", "woord vooraan (onderwerp na de persoonsvorm)", "met twee werkwoorden"],
    gen(level, c = rnd(0, 2)) {
      const z = zin({ level, inv: c === 1 ? "bep" : "none", kind: c === 2 ? pick(["modal", "perfect"]) : "simple" });
      const goed = z.tokens.map((t, i) => (t.r !== "O" ? i : -1)).filter((i) => i >= 0);
      const q = base(this, { instruction: "Wat wordt er over het onderwerp gezegd? Tik <b>alle woorden behalve het onderwerp</b> aan.", tag: "onderwerp",
        answerShown: zinHtml(z, (t) => t.r !== "O") + ` <small>(onderwerp: ${esc(z.subj)} – de rest is wat erover gezegd wordt)</small>` });
      return multiWords(q, z, goed, "tik alles aan wat over het onderwerp gezegd wordt");
    },
  });
  unit({
    id: "kr_begrip", cases: KR_BEGRIP.length * 2,
    gen(level, c = rnd(0, KR_BEGRIP.length * 2 - 1)) {
      const [w, b] = KR_BEGRIP[c >> 1];
      if (c % 2 === 0) return base(this, { mode: "mc", instruction: "Wat betekent dit begrip?", prompt: esc(w), options: mcOpts(b, KR_BEGRIP.map((x) => x[1]), level), answer: b, answerShown: esc(b), tag: "betekenis", itemLabel: `${w} = ${b}` });
      return base(this, { mode: "mc", instruction: "Welk begrip past bij deze uitleg?", prompt: esc(b), options: mcOpts(w, KR_BEGRIP.map((x) => x[0]), level), answer: w, answerShown: esc(w), tag: "betekenis", itemLabel: `${b} = ${w}` });
    },
  });
  unit({
    id: "kr_woord", cases: KR_WOORDEN.length,
    gen(level, c = rnd(0, KR_WOORDEN.length - 1)) {
      const [w, b] = KR_WOORDEN[c];
      if (Math.random() < 0.6) return base(this, { mode: "mc", instruction: "Wat betekent dit woord?", prompt: esc(w), options: mcOpts(b, KR_WOORDEN.map((x) => x[1]), level), answer: b, answerShown: esc(b), tag: "betekenis", itemLabel: `${w} = ${b}` });
      return base(this, { mode: "mc", instruction: "Welk woord uit de woordenlijst past bij deze betekenis?", prompt: esc(b), options: mcOpts(w, KR_WOORDEN.map((x) => x[0]), level), answer: w, answerShown: esc(w), tag: "betekenis", itemLabel: `${b} = ${w}` });
    },
  });
  unit({
    id: "kr_inhoud", cases: KR_VRAGEN.length,
    gen(level, c = rnd(0, KR_VRAGEN.length - 1)) {
      const [t, v, a, ...f] = KR_VRAGEN[c];
      return base(this, { mode: "mc", instruction: `<small>${esc(t)}</small><br>${esc(v)}`, prompt: "", options: shuffle([a, ...f.slice(0, level === "easy" ? 2 : 3)]).map((o) => ({ v: o, html: esc(o) })), answer: a, answerShown: esc(a), tag: "inhoud", itemLabel: `${v} → ${a}` });
    },
  });
  unit({
    id: "kr_tijdlijn", cases: KR_TIJDLIJN.length + 1,
    gen(level, c = rnd(0, KR_TIJDLIJN.length)) {
      if (c === KR_TIJDLIJN.length) {
        const ev = KR_TIJDLIJN.map((x) => x[1]);
        return base(this, { mode: "order", instruction: "Zet deze aardbevingen in de juiste volgorde op de tijdlijn (van vroeger naar nu).", prompt: "", chunks: shuffle(ev), accepted: [ev.join(" ")], orderPh: "… tik de gebeurtenissen van oud naar nieuw …",
          answerShown: KR_TIJDLIJN.map((x) => `${x[0]}: ${esc(x[1])}`).join("<br>"), tag: "inhoud", itemLabel: "tijdlijn aardbevingen", chk: (g) => (g === ev.join(" ") ? { status: "correct" } : { status: "wrong", tag: "inhoud" }) });
      }
      const [j, e] = KR_TIJDLIJN[c];
      return base(this, { mode: "mc", instruction: `Wat gebeurde er in <b>${j}</b>?`, prompt: "", options: shuffle(KR_TIJDLIJN.map((x) => x[1])).slice(0, 4).map((o) => ({ v: o, html: esc(o) })), answer: e, answerShown: esc(e), tag: "inhoud", itemLabel: `${j}: ${e}` });
    },
  });
  unit({
    id: "kr_lezen", cases: KR_LEZEN.length,
    gen(level, c = rnd(0, KR_LEZEN.length - 1)) {
      const [st, ok, uit] = KR_LEZEN[c];
      return base(this, { mode: "mc", instruction: "Juist of fout?", prompt: esc(st), options: [{ v: "j", html: "✔ juist" }, { v: "f", html: "✘ fout" }], answer: ok ? "j" : "f", answerShown: `${ok ? "juist" : "fout"} <small>(${esc(uit)})</small>`, tag: "lezen", itemLabel: st });
    },
  });

  unit({
    id: "begrippen", cases: BEGRIPPEN.length,
    gen(level, c = rnd(0, BEGRIPPEN.length - 1)) {
      const b = BEGRIPPEN[c];
      return base(this, { mode: "mc", instruction: "Begrippen en trucjes", prompt: esc(b.q), options: shuffle([b.a, ...b.f.slice(0, level === "easy" ? 2 : 3)]).map((o) => ({ v: o, html: esc(o) })), answer: b.a, answerShown: esc(b.a), tag: "fout", itemLabel: `${b.q} → ${b.a}` });
    },
  });

  // ============================================================
  function finalize(u, q, c) { if (!q) return q; const nm = u.caseNames && u.caseNames[c]; return Object.assign(q, { caseIdx: c, key: `${u.id}:${c}`, itemLabel: q.itemLabel || `${u.label}${nm ? ": " + nm : ""}` }); }
  function makeQuiz(s) {
    const units = UNITS.filter((u) => s.units.includes(u.id));
    if (!units.length) return [];
    const out = [];
    if (s.count === "all") { units.forEach((u) => { for (let c = 0; c < u.cases; c++) out.push(finalize(u, u.gen(s.level, c), c)); }); return s.ordered ? out : shuffle(out); }
    const decks = {}, draw = (u) => { if (!decks[u.id] || !decks[u.id].length) decks[u.id] = shuffle([...Array(u.cases).keys()]); return decks[u.id].pop(); };
    let order = shuffle(units);
    for (let i = 0; out.length < s.count && i < s.count * 3; i++) { if (i % order.length === 0 && i) order = shuffle(units); const u = order[i % order.length], c = draw(u); out.push(finalize(u, u.gen(s.level, c), c)); }
    return shuffle(out);
  }
  const countAll = (s) => UNITS.filter((u) => s.units.includes(u.id)).reduce((a, u) => a + u.cases, 0);
  function regen(q, level) { const u = UNITS.find((x) => x.id === q.unit); return finalize(u, u.gen(level, q.caseIdx), q.caseIdx); }
  function fromKey(key, level) { const [id, c] = key.split(":"), u = UNITS.find((x) => x.id === id), ci = +c; if (!u || isNaN(ci) || ci >= u.cases) return null; return finalize(u, u.gen(level, ci), ci); }
  function check(given, q, level) {
    let r;
    if (q.mode === "mc") r = (q.acc ? q.acc.includes(given) : given === q.answer) ? { status: "correct" } : { status: "wrong", tag: q.tag || "fout" };
    else if (q.mode === "multi") { const sel = (given && given.sel) || []; r = setEq(sel, q.answerSet) ? { status: "correct" } : { status: "wrong", tag: q.tag, note: q.tag === "onderwerp" && sel.length && sel.every((x) => q.answerSet.includes(x)) ? "Neem alle woorden van het onderwerp." : "" }; }
    else r = q.chk(given, level) || { status: "wrong" };
    if (r.points === undefined) r.points = r.status === "correct" ? 1 : 0;
    if (r.status !== "correct" && !r.tag) r.tag = q.tag || "fout";
    return r;
  }
  function conclusions(results) {
    const byG = {}, tags = {};
    results.forEach((r) => { const g = (byG[r.q.group] = byG[r.q.group] || { ok: 0, n: 0 }); g.n++; g.ok += r.points; if (r.status !== "correct" && r.tag && TAGS[r.tag] && r.tag !== "fout") tags[r.tag] = (tags[r.tag] || 0) + 1; });
    const out = [];
    GROUPS.forEach((gr) => { const s = byG[gr.id]; if (!s) return; const p = Math.round((s.ok / s.n) * 100), type = p >= 85 ? "good" : p >= 60 ? "ok" : "bad"; out.push({ type, text: `<b>${gr.titel}</b>: ${s.ok}/${s.n} (${p}%) — ${type === "good" ? "goed gekend" : type === "ok" ? "nog even oefenen" : "herhaal de trucjes"}` }); });
    Object.entries(tags).sort((a, b) => b[1] - a[1]).forEach(([t, n]) => { const g = TAGS[t]; out.push({ type: n >= 2 ? "bad" : "ok", text: `<b>${g.title}</b> (${n}×): ${g.advice}` }); });
    if (results.length && results.every((r) => r.status === "correct")) out.unshift({ type: "good", text: "Foutloos! 🎉" });
    return out;
  }
  const KAART_UNITS = ["begrippen"];
  function kaarten(s) {
    const sel = s && Array.isArray(s.units) ? s.units : KAART_UNITS;
    if (!sel.includes("begrippen")) return [];
    return BEGRIPPEN.map((b, c) => ({ key: `begrippen:${c}`, unit: "begrippen", soort: "Begrip", ask: "Weet je het?", front: esc(b.q), back: esc(b.a), page: "", label: `${b.q} → ${b.a}` }));
  }
  Vakken.register({
    id: "nederlands-5", vak: I.vak, icon: I.icon, theme: I.theme, titel: I.titel, klas: I.klas, bron: I.bron,
    groups: GROUPS.map((g) => ({ id: g.id, short: g.short, titel: g.titel, p: g.p })),
    units: UNITS.map((u) => ({ id: u.id, group: u.group, label: u.label, page: "" })),
    quick: [
      { label: "Alles", select: () => true },
      { label: "🎯 Persoonsvorm en onderwerp", select: (u) => u.group === "P" },
      { label: "⏱️ Werkwoorden en tijd", select: (u) => u.group === "W" },
      { label: "👤 Persoon", select: (u) => u.group === "R" },
      { label: "🧩 Zinnen vormen", select: (u) => u.group === "Z" },
      { label: "🔗 Signaalwoorden", select: (u) => u.group === "S" },
      { label: "👉 Verwijswoorden", select: (u) => u.group === "V" },
      { label: "🔤 Woordsoorten", select: (u) => u.group === "K" },
      { label: "🧱 Woordvorming", select: (u) => u.group === "N" },
      { label: "↔️ Woordbetekenis", select: (u) => u.group === "T" },
      { label: "🌋 Thema: lezen en informatie verwerken", select: (u) => u.group === "L" },
      { label: "📋 Toetswijzer examen", select: (u) => ["ow_aanduiden", "pv_aanduiden", "ws_aanduiden", "ws_benoem", "pv_getal", "persoon_bepalen", "stam_inf", "zin_getal", "bn_aanvullen", "verklein", "meervoud_zn", "genus", "samenstelling", "afleiding", "tegengesteld", "synoniem", "signaal_tekst", "verwijs_tekst"].includes(u.id) },
    ],
    settings: [],
    levels: I.levels, allInfo: I.allInfo, tags: TAGS,
    makeQuiz, countAll, check, conclusions, regen, fromKey,
    kaarten, kaartUnits: KAART_UNITS,
    _UNITS: UNITS, _zin: zin, _vorm: vorm,
  });
})();
