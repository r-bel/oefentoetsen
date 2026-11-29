// ============================================================
// VAK-MODULE – Wiskunde 2de middelbaar, module 3: Hoeken, evenwijdigen en een snijlijn
// Figuren (twee snijdende rechten, twee evenwijdigen met een snijlijn) worden hier getekend.
// Nummering van de hoeken in elk snijpunt: 1 = boven-rechts, 2 = boven-links, 3 = onder-links,
// 4 = onder-rechts (tegenwijzerzin), "boven" = aan de kant van het opwaartse been van de snijlijn.
// ============================================================
(function () {
  "use strict";
  const I = Vakken.inhoud("wiskunde-2-m03");
  const { GROUPS, WAAR, EIGEN, TAGS } = I;
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const typed = (level, p = 0.6) => (level === "easy" ? false : level === "hard" || Vakken.vast ? true : Math.random() < p);

  // ---------- graden en minuten (in minuten rekenen) ----------
  const D = (min) => { const neg = min < 0; min = Math.abs(min); const d = Math.floor(min / 60), m = min % 60; return (neg ? "−" : "") + d + "°" + (m ? (m < 10 ? "0" : "") + m + "′" : ""); };
  function parseAngle(s) {
    const t = String(s ?? "").replace(/[−–]/g, "-").replace(/’|`/g, "'").replace(/\s+/g, " ").trim();
    let m = /^(-?\d+)\s*(?:°|graden)\s*(\d{1,2})\s*['′]?$/.exec(t) || /^(-?\d+) (\d{1,2})\s*['′]?$/.exec(t);
    if (m) return +m[2] < 60 ? +m[1] * 60 + (+m[1] < 0 ? -1 : 1) * +m[2] : null;
    m = /^(-?\d+(?:[.,]\d+)?)\s*(?:°|graden)?$/.exec(t);
    if (m) return Math.round(parseFloat(m[1].replace(",", ".")) * 60);
    return null;
  }
  const angleChk = (target, tag, extra = []) => (g) => {
    const x = parseAngle(g);
    if (x === null) return { status: "wrong", tag: "fout", note: "Schrijf bv. 46 of 46°30′." };
    if (x === target) return { status: "correct" };
    for (const [v, t, note] of extra) if (x === v) return { status: "wrong", tag: t, note };
    return { status: "wrong", tag };
  };
  const numOpts = (right, wrongs, level) => shuffle([right, ...shuffle([...new Set(wrongs)].filter((w) => w !== right && w > 0)).slice(0, level === "easy" ? 2 : 3)]).map((v) => ({ v: String(v), html: D(v) }));

  // ---------- figuren ----------
  const R = (x) => +x.toFixed(1);
  const rad = (d) => (d * Math.PI) / 180;
  const pt = (P, deg, r) => [R(P[0] + r * Math.cos(rad(deg))), R(P[1] - r * Math.sin(rad(deg)))];
  const lbl = (P, deg, r, txt, cls = "") => { const [x, y] = pt(P, deg, r); return `<text x="${x}" y="${y + 4}" text-anchor="middle" font-size="${cls ? 11.5 : 12.5}" font-weight="700" fill="${cls ? "#d97706" : "#6366f1"}">${txt}</text>`; };
  const quadDir = (th, q) => [th / 2, (th + 180) / 2, 180 + th / 2, (180 + th + 360) / 2][q - 1];
  const size = (th, q) => (q % 2 ? th : 180 - th);
  // labels: { 1: "1", 2: "65°" … } per punt
  function puntLabels(P, th, labels, naam) {
    return [1, 2, 3, 4].map((q) => (labels[q] ? lbl(P, quadDir(th, q), String(labels[q]).length > 2 ? 34 : 17, labels[q], String(labels[q]).includes("°") || /α/.test(labels[q]) ? "v" : "") : "")).join("") +
      `<circle cx="${P[0]}" cy="${P[1]}" r="2.6" fill="currentColor"/>` + (naam ? lbl(P, quadDir(th, 4), labels[4] && String(labels[4]).length > 2 ? 56 : 38, naam).replace("#6366f1", "currentColor") : "");
  }
  function snijdendSvg(th, labels, naam = "M") {
    const M = [180, 100], L = 150;
    const [a1, a2] = [pt(M, 0, L), pt(M, 180, L)], [s1, s2] = [pt(M, th, 95), pt(M, th + 180, 95)];
    return `<svg viewBox="0 0 360 200" width="360" role="img" aria-label="twee snijdende rechten" style="max-width:100%"><g stroke="currentColor" stroke-width="2"><line x1="${a1[0]}" y1="${a1[1]}" x2="${a2[0]}" y2="${a2[1]}"/><line x1="${s1[0]}" y1="${s1[1]}" x2="${s2[0]}" y2="${s2[1]}"/></g>${puntLabels(M, th, labels, naam)}</svg>`;
  }
  function stralenSvg(a, b, labels) { // drie stralen uit één punt: 0°, a, a+b
    const O = [100, 170];
    const ray = (d) => { const [x, y] = pt(O, d, 150); return `<line x1="${O[0]}" y1="${O[1]}" x2="${x}" y2="${y}"/>`; };
    return `<svg viewBox="0 0 320 190" width="320" role="img" aria-label="aanliggende hoeken" style="max-width:100%"><g stroke="currentColor" stroke-width="2">${ray(0)}${ray(a)}${ray(a + b)}</g>${lbl(O, a / 2, 30, labels[0])}${lbl(O, a + b / 2, 30, labels[1])}<circle cx="${O[0]}" cy="${O[1]}" r="2.6" fill="currentColor"/>${lbl(O, -40, 16, "O").replace("#6366f1", "currentColor")}</svg>`;
  }
  // twee (bijna) evenwijdige rechten a (boven) en b (onder) met snijlijn s; th = hoek tussen rechte en opwaarts been van s
  function evenwijdigSvg(th, labA, labB, opts = {}) {
    const ya = 62, yb = 172, A = [190 + (th > 90 ? -30 : 30), ya];
    const B = [R(A[0] - ((yb - ya) * Math.cos(rad(th))) / Math.sin(rad(th))), yb];
    const tiltB = opts.tilt || 0; // niet-evenwijdig: b iets gekanteld
    const lineA = `<line x1="15" y1="${ya}" x2="345" y2="${ya}"/>`;
    const bl = pt(B, 180 + tiltB, 175), br = pt(B, tiltB, 175);
    const lineB = `<line x1="${bl[0]}" y1="${bl[1]}" x2="${br[0]}" y2="${br[1]}"/>`;
    const s1 = pt(A, th, 45), s2 = pt(B, th + 180, 45);
    const tag = (P, t) => `<text x="${P[0]}" y="${P[1]}" font-size="13" font-style="italic" fill="currentColor">${t}</text>`;
    return `<svg viewBox="0 0 360 225" width="360" role="img" aria-label="twee rechten en een snijlijn" style="max-width:100%"><g stroke="currentColor" stroke-width="2">${lineA}${lineB}<line x1="${s1[0]}" y1="${s1[1]}" x2="${s2[0]}" y2="${s2[1]}"/></g>` +
      tag([330, ya - 7], "a") + tag([br[0] - 15 > 330 ? 330 : br[0] - 15, br[1] - 7], "b") + tag([s1[0] + 6, s1[1] + 4], "s") +
      puntLabels(A, th, labA, "A") + puntLabels(B, th + tiltB * 0, labB, "B") + (opts.noot ? `<text x="180" y="218" text-anchor="middle" font-size="11" fill="currentColor" opacity=".7">${opts.noot}</text>` : "") + `</svg>`;
  }
  // ligging: q → [boven?, rechts?]
  const pos = (q) => [q === 1 || q === 2, q === 1 || q === 4];
  function relatie(i, j) { // Âi (op a, boven) en B̂j (op b, onder)
    const [ua, ra] = pos(i), [ub, rb] = pos(j);
    if (ua === ub && ra === rb) return "overeenkomstige hoeken";
    const binA = !ua, binB = ub;
    if (binA && binB) return ra !== rb ? "verwisselende binnenhoeken" : "binnenhoeken aan dezelfde kant van de snijlijn";
    if (!binA && !binB) return ra !== rb ? "verwisselende buitenhoeken" : "buitenhoeken aan dezelfde kant van de snijlijn";
    return null;
  }
  const NAMEN = ["overeenkomstige hoeken", "verwisselende binnenhoeken", "binnenhoeken aan dezelfde kant van de snijlijn", "verwisselende buitenhoeken", "buitenhoeken aan dezelfde kant van de snijlijn", "overstaande hoeken", "nevenhoeken"];
  const gelijk = (n) => /overeenkomstig|verwisselende|overstaande/.test(n);
  const hat = (P, i) => `${P}̂<sub>${i}</sub>`;

  // ============================================================
  const UNITS = [];
  const unit = (u) => { Object.assign(u, I.UNITS[u.id]); UNITS.push(u); return u; };
  const base = (u, o) => Object.assign({ unit: u.id, unitLabel: u.label, group: u.group, page: u.page, rule: u.rule }, o);
  const angQ = (q, target, level, wrongs, tag, extra) => {
    if (!typed(level, 0.6)) return Object.assign(q, { mode: "mc", options: numOpts(target, wrongs, level), answer: String(target), answerShown: q.answerShown || D(target) });
    return Object.assign(q, { mode: "text", short: true, noKeyboard: true, helpers: ["°", "′"], unitSuffix: "", right: D(target), answerShown: q.answerShown || D(target), chk: angleChk(target, tag, extra) });
  };

  // ---------- A ----------
  unit({
    id: "a_bereken", cases: 4, caseNames: ["complement", "supplement", "met minuten", "complement van het supplement (of omgekeerd)"],
    gen(level, c = rnd(0, 3)) {
      let a, t, vraag, wr, extra;
      if (c === 0) { a = rnd(5, 85) * 60; t = 5400 - a; vraag = `het complement van een hoek van ${D(a)}`; wr = [10800 - a, a, 5400 + a]; extra = [[10800 - a, "compl_suppl", "Dat is het supplement (180°). Het complement is 90° − α."]]; }
      else if (c === 1) { a = rnd(5, 175) * 60; t = 10800 - a; vraag = `het supplement van een hoek van ${D(a)}`; wr = [5400 - a, a, 10800 + a]; extra = [[5400 - a, "compl_suppl", "Dat is het complement (90°). Het supplement is 180° − α."]]; }
      else if (c === 2) { const sup = Math.random() < 0.5; a = rnd(10, sup ? 170 : 80) * 60 + pick([15, 20, 30, 45, 50]); t = (sup ? 10800 : 5400) - a; vraag = `het ${sup ? "supplement" : "complement"} van een hoek van ${D(a)}`; wr = [t + 40, t - 40, t + 100, (sup ? 5400 : 10800) - a]; extra = [[t + 40, "minuten", "Let op: 1° = 60′, niet 100′."]]; }
      else { const cs = Math.random() < 0.5; if (cs) { a = rnd(95, 175) * 60; t = 5400 - (10800 - a); vraag = `het complement van het supplement van ${D(a)}`; } else { a = rnd(5, 85) * 60; t = 10800 - (5400 - a); vraag = `het supplement van het complement van ${D(a)}`; } wr = [a, 10800 - a, Math.abs(5400 - a), t + 5400]; }
      const q = base(this, { instruction: `Hoe groot is ${vraag}?`, prompt: "", tag: "compl_suppl", itemLabel: vraag });
      return angQ(q, t, level, wr.filter((w) => w > 0), c === 2 ? "minuten" : "compl_suppl", extra);
    },
  });
  unit({
    id: "a_benoem", cases: 3, caseNames: ["complementair", "supplementair", "geen van beide"],
    gen(level, c = rnd(0, 2)) {
      const s = [90, 180, pick([100, 120, 150, 80, 170, 190])][c], a = rnd(5, s - 5), b = s - a;
      const ans = ["complementair", "supplementair", "geen van beide"][c];
      return base(this, { mode: "mc", instruction: "Vul aan met complementair of supplementair.", prompt: `α = ${a}° en β = ${b}°: α en β zijn …`, options: ["complementair", "supplementair", "geen van beide"].map((o) => ({ v: o, html: o })), answer: ans, answerShown: `${ans} (samen ${s}°)`, tag: "compl_suppl" });
    },
  });
  const VRAAG = [
    () => { const k = pick([2, 3, 4, 5, 8, 9, 11]), x = 180 / (k + 1); if (!Number.isInteger(x) || x >= 90) return null; return { t: `Het supplement van een hoek is ${k} keer zo groot als de hoek zelf. Bereken het complement van die hoek.`, a: (90 - x) * 60, uitleg: `x + ${k}x = 180° → x = ${x}° → complement = ${90 - x}°` }; },
    () => { const k = pick([2, 3, 4, 5, 9]), x = 90 / (k + 1); if (!Number.isInteger(x)) return null; return { t: `Het complement van een hoek is ${k} keer zo groot als de hoek zelf. Bereken het supplement van die hoek.`, a: (180 - x) * 60, uitleg: `x + ${k}x = 90° → x = ${x}° → supplement = ${180 - x}°` }; },
    () => { const k = pick([2, 3, 4, 5, 7]), x = (90 * k - 180) / (k - 1); if (!Number.isInteger(x) || x <= 0 || x >= 90) return null; return { t: `Het supplement van een hoek is ${k} keer zo groot als het complement van die hoek. Bereken die hoek.`, a: x * 60, uitleg: `180° − x = ${k}·(90° − x) → x = ${x}°` }; },
    () => { const d = pick([20, 30, 40, 50]), x = (180 - d) / 2; return { t: `Twee nevenhoeken verschillen ${d}°. Hoe groot is de kleinste?`, a: x * 60, uitleg: `x + (x + ${d}°) = 180° → x = ${x}°` }; },
  ];
  unit({
    id: "a_vraag", cases: VRAAG.length, caseNames: ["supplement = k·hoek", "complement = k·hoek", "supplement = k·complement", "nevenhoeken met verschil"],
    gen(level, c = rnd(0, VRAAG.length - 1)) {
      let v; for (let t = 0; t < 50 && !v; t++) v = VRAAG[c]();
      const q = base(this, { instruction: esc(v.t), prompt: "", answerShown: `${D(v.a)} <small>(${v.uitleg})</small>`, tag: "vergelijking" });
      return angQ(q, v.a, level, [v.a + 600, v.a - 600, 10800 - v.a, 5400 - v.a].filter((w) => w > 0), "vergelijking");
    },
  });
  unit({
    id: "a_waar", cases: WAAR.length,
    gen(level, c = rnd(0, WAAR.length - 1)) {
      const [z, w] = WAAR[c];
      return base(this, { mode: "mc", instruction: "Waar of niet waar?", prompt: esc(z), options: [{ v: "waar", html: "waar" }, { v: "niet waar", html: "niet waar" }], answer: w ? "waar" : "niet waar", answerShown: w ? "waar" : "niet waar", tag: "compl_suppl", itemLabel: z });
    },
  });

  // ---------- B ----------
  const BNAMEN = ["overstaande hoeken", "nevenhoeken", "aanliggende hoeken (geen nevenhoeken)", "geen van deze"];
  unit({
    id: "b_naam", cases: 3, caseNames: ["overstaande hoeken", "nevenhoeken", "aanliggende hoeken"],
    gen(level, c = rnd(0, 2)) {
      let svg, ans, pair;
      if (c < 2) {
        const th = rnd(40, 140), i = rnd(1, 4), j = c === 0 ? ((i + 1) % 4) + 1 : (i % 4) + 1;
        svg = snijdendSvg(th, { 1: "1", 2: "2", 3: "3", 4: "4" }); ans = BNAMEN[c]; pair = `${hat("M", Math.min(i, j))} en ${hat("M", Math.max(i, j))}`;
      } else { const a = rnd(35, 70), b = rnd(30, 65); svg = stralenSvg(a, b, ["1", "2"]); ans = BNAMEN[2]; pair = `${hat("O", 1)} en ${hat("O", 2)}`; }
      return base(this, { mode: "mc", instruction: `Hoe noem je ${pair}?`, prompt: "", svg: `<div class="clockwrap">${svg}</div>`, options: BNAMEN.slice(0, 3).map((o) => ({ v: o, html: o })), answer: ans, answerShown: ans, tag: "namen" });
    },
  });
  unit({
    id: "b_bereken", cases: 3, caseNames: ["andere hoek bij twee snijdende rechten", "overstaande hoeken met α", "nevenhoeken met α"],
    gen(level, c = rnd(0, 2)) {
      if (c === 0) {
        const th = rnd(35, 145), i = rnd(1, 4); let j; do { j = rnd(1, 4); } while (j === i);
        const v = size(th, i), t = size(th, j);
        const q = base(this, { instruction: `Bereken ${hat("M", j)}.`, prompt: "", svg: `<div class="clockwrap">${snijdendSvg(th, { [i]: `${v}°`, [j]: j + "?" })}</div>`, answerShown: `${t}° (${t === v ? "overstaande hoeken zijn even groot" : "nevenhoeken zijn samen 180°"})`, tag: "namen" });
        return angQ(q, t * 60, level, [(180 - t) * 60, (90 - t > 0 ? 90 - t : t + 10) * 60, v * 60], "namen");
      }
      if (c === 1) { const k = rnd(2, 6) * 5, v = rnd(30, 80); const th = v; const q = base(this, { instruction: "Bepaal α (de twee hoeken zijn overstaande hoeken).", prompt: "", svg: `<div class="clockwrap">${snijdendSvg(th, { 1: `α − ${k}°`, 3: `${v - k}°` })}</div>`, answerShown: `α = ${v}° (α − ${k}° = ${v - k}°)`, tag: "namen" }); return angQ(q, v * 60, level, [(v - 2 * k) * 60, (180 - v) * 60, (v + 2 * k) * 60], "namen"); }
      const k = pick([10, 15, 20, 25]), v = rnd(40, 120), th = 180 - v; // nevenhoeken: (α + k) + v = 180
      const al = 180 - v - k;
      const q = base(this, { instruction: "Bepaal α (de twee hoeken zijn nevenhoeken).", prompt: "", svg: `<div class="clockwrap">${snijdendSvg(th, { 1: `α + ${k}°`, 2: `${v}°` })}</div>`, answerShown: `α = ${al}° (α + ${k}° + ${v}° = 180°)`, tag: "namen" });
      return angQ(q, al * 60, level, [(al + 2 * k) * 60, (v - k) * 60, (180 - v) * 60], "namen");
    },
  });

  // ---------- C ----------
  function paar(type) { // zoek i, j met de gevraagde relatie
    for (let t = 0; t < 200; t++) { const i = rnd(1, 4), j = rnd(1, 4); if (relatie(i, j) === type) return [i, j]; }
    return [1, 1];
  }
  unit({
    id: "c_naam", cases: 7, caseNames: NAMEN,
    gen(level, c = rnd(0, 6)) {
      const th = pick([rnd(45, 75), rnd(105, 135)]), type = NAMEN[c];
      let labA = { 1: "1", 2: "2", 3: "3", 4: "4" }, labB = { 1: "1", 2: "2", 3: "3", 4: "4" }, pairTxt;
      if (c < 5) { const [i, j] = paar(type); pairTxt = `${hat("A", i)} en ${hat("B", j)}`; }
      else { const P = pick(["A", "B"]), i = rnd(1, 4), j = c === 5 ? ((i + 1) % 4) + 1 : (i % 4) + 1; pairTxt = `${hat(P, Math.min(i, j))} en ${hat(P, Math.max(i, j))}`; }
      const opts = c < 5 ? NAMEN.slice(0, 5) : NAMEN.slice(5).concat(NAMEN.slice(0, 2));
      return base(this, { mode: "mc", instruction: `Hoe noem je ${pairTxt}?`, prompt: "", svg: `<div class="clockwrap">${evenwijdigSvg(th, labA, labB)}</div>`,
        options: shuffle([type, ...shuffle(opts.filter((o) => o !== type)).slice(0, level === "easy" ? 2 : opts.length)]).map((o) => ({ v: o, html: o })), answer: type, answerShown: type, tag: "namen" });
    },
  });
  unit({
    id: "c_bereken", cases: 4, caseNames: ["overeenkomstige hoek", "verwisselende hoek", "aan dezelfde kant (supplementair)", "willekeurige hoek in de figuur"],
    gen(level, c = rnd(0, 3)) {
      const th = pick([rnd(40, 80), rnd(100, 140)]);
      const type = [NAMEN[0], pick([NAMEN[1], NAMEN[3]]), pick([NAMEN[2], NAMEN[4]]), null][c];
      let i, j;
      if (type) [i, j] = paar(type); else { i = rnd(1, 4); j = rnd(1, 4); }
      const v = size(th, i), t = size(th, j);
      const rel = relatie(i, j) || (t === v ? "even groot via een overstaande hoek" : "supplementair via een nevenhoek");
      const q = base(this, { instruction: `Gegeven: <i>a</i> // <i>b</i>. Bepaal ${hat("B", j)}.`, prompt: "", svg: `<div class="clockwrap">${evenwijdigSvg(th, { [i]: `${v}°` }, { [j]: "?" })}</div>`,
        answerShown: `${hat("B", j)} = ${t}° <small>(${rel}${gelijk(rel) ? ": even groot" : rel.includes("kant") ? ": supplementair" : ""})</small>`, tag: "gelijk_suppl" });
      return angQ(q, t * 60, level, [(180 - t) * 60, v === t ? (90 - t > 0 ? (90 - t) * 60 : (t - 90) * 60) : v * 60, (t + 10) * 60], "gelijk_suppl", [[(180 - t) * 60, "gelijk_suppl", "Even groot en supplementair verwisseld."]]);
    },
  });
  unit({
    id: "c_evenwijdig", cases: 3, caseNames: ["overeenkomstige hoeken", "binnenhoeken aan dezelfde kant", "verwisselende binnenhoeken"],
    gen(level, c = rnd(0, 2)) {
      const type = [NAMEN[0], NAMEN[2], NAMEN[1]][c], [i, j] = paar(type), th = rnd(50, 130);
      const ja = Math.random() < 0.5, v = size(th, i);
      let w = size(th, j); if (!ja) w = w + pick([-6, -4, 4, 6, 10]);
      const ans = ja ? "ja" : "nee";
      return base(this, { mode: "mc", instruction: "Zijn de rechten <i>a</i> en <i>b</i> evenwijdig? <small>(de figuur is niet op schaal)</small>", prompt: "", svg: `<div class="clockwrap">${evenwijdigSvg(th, { [i]: `${v}°` }, { [j]: `${w}°` }, { tilt: ja ? 0 : 3 })}</div>`,
        options: [{ v: "ja", html: "ja, ze zijn evenwijdig" }, { v: "nee", html: "nee, ze zijn niet evenwijdig" }], answer: ans,
        answerShown: `${ans}: ${hat("A", i)} en ${hat("B", j)} zijn ${type}; ${gelijk(type) ? `die moeten even groot zijn (${v}° ${v === w ? "=" : "≠"} ${w}°)` : `die moeten samen 180° zijn (${v}° + ${w}° = ${v + w}°)`}`, tag: "gelijk_suppl" });
    },
  });
  const EIG_OPTS = ["even groot", "supplementair", "complementair", "evenwijdig", "loodrecht", "180°", "90°", "360°"];
  unit({
    id: "c_eigenschap", cases: EIGEN.length,
    gen(level, c = rnd(0, EIGEN.length - 1)) {
      const [z, a] = EIGEN[c];
      const pool = a === "180°" ? ["90°", "360°", "270°"] : a === "evenwijdig" ? ["loodrecht", "even groot", "supplementair"] : EIG_OPTS.filter((o) => o !== a && !/°|evenwijdig|loodrecht/.test(o));
      return base(this, { mode: "mc", instruction: "Vul aan.", prompt: esc(z), options: shuffle([a, ...shuffle(pool).slice(0, level === "easy" ? 1 : 2)]).map((o) => ({ v: o, html: o })), answer: a, answerShown: a, tag: "gelijk_suppl", itemLabel: z });
    },
  });

  // ---------- D ----------
  unit({
    id: "d_derde", cases: 3, caseNames: ["twee hoeken gegeven", "gelijkbenige driehoek (tophoek)", "rechthoekige driehoek"],
    gen(level, c = rnd(0, 2)) {
      let txt, t, wr;
      if (c === 0) { const a = rnd(20, 110), b = rnd(15, 160 - a); t = 180 - a - b; txt = `In driehoek ABC is Â = ${a}° en B̂ = ${b}°. Bereken Ĉ.`; wr = [360 - a - b, 90 - (a + b) % 90, Math.abs(a - b)]; }
      else if (c === 1) { const top = 2 * rnd(10, 70) + pick([0, 0]); t = (180 - top) / 2; txt = `Driehoek ABC is gelijkbenig met |AB| = |AC| en tophoek Â = ${top}°. Bereken B̂.`; wr = [180 - top, top, 90 - top / 2 + 10]; }
      else { const a = rnd(15, 75); t = 90 - a; txt = `Driehoek ABC is rechthoekig in C en Â = ${a}°. Bereken B̂.`; wr = [180 - a, 180 - 90 - a + 10, a]; }
      return angQ(base(this, { instruction: txt, prompt: "", tag: "driehoek" }), t * 60, level, wr.filter((w) => w > 0 && w !== t).map((w) => w * 60), "driehoek");
    },
  });
  const ALG = [
    () => { const [p, q] = shuffle([2, 3, 4, 5, 6, 7]).slice(0, 2), s = 1 + p + q; if (180 % s) return null; const a = 180 / s; return { t: `De hoeken van een driehoek zijn α, ${p}α en ${q}α. Bereken α.`, a, u: `α + ${p}α + ${q}α = ${s}α = 180° → α = ${a}°` }; },
    () => { const k = pick([10, 20, 30]); for (let a = 40; a <= 120; a += 2) { const r = a - k + a / 2 + a; if (r === 180) return { t: `De hoeken van een driehoek zijn α, α − ${k}° en ½α. Bereken α.`, a, u: `α + (α − ${k}°) + ½α = 180° → 2,5α = ${180 + k}° → α = ${a}°` }; } return null; },
    () => { const d = pick([10, 20, 30]); const b = (180 - d) / 4; if (!Number.isInteger(b)) return null; return { t: `In driehoek ABC is Â = 2·B̂ en Ĉ = B̂ + ${d}°. Bereken B̂.`, a: b, u: `2B̂ + B̂ + (B̂ + ${d}°) = 180° → 4B̂ = ${180 - d}° → B̂ = ${b}°` }; },
    () => { const k = pick([2, 3, 4, 5, 8, 9]); const x = 90 / (k + 1); if (!Number.isInteger(x)) return null; return { t: `Een ladder staat tegen een muur (de muur staat loodrecht op de grond). De ladder maakt met de grond een hoek die ${k} keer zo groot is als de hoek met de muur. Welke hoek maakt de ladder met de muur?`, a: x, u: `x + ${k}x = 90° → x = ${x}°` }; },
  ];
  unit({
    id: "d_alg", cases: ALG.length, caseNames: ["α, pα, qα", "α, α − k, ½α", "Â = 2B̂, Ĉ = B̂ + k", "ladder tegen een muur"],
    gen(level, c = rnd(0, ALG.length - 1)) {
      let v; for (let t = 0; t < 80 && !v; t++) v = ALG[c]();
      const q = base(this, { instruction: esc(v.t), prompt: "", answerShown: `${v.a}° <small>(${v.u})</small>`, tag: "driehoek" });
      return angQ(q, v.a * 60, level, [v.a * 2 * 60, (v.a + 10) * 60, (180 - v.a) * 60, Math.round(v.a / 2) * 60], "driehoek");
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
    if (q.mode === "mc") r = given === q.answer ? { status: "correct" } : { status: "wrong", tag: q.tag || "fout" };
    else r = q.chk(given, level) || { status: "wrong" };
    if (r.points === undefined) r.points = r.status === "correct" ? 1 : 0;
    if (r.status !== "correct" && !r.tag) r.tag = q.tag || "fout";
    return r;
  }
  function conclusions(results) {
    const byG = {}, tags = {};
    results.forEach((r) => { const g = (byG[r.q.group] = byG[r.q.group] || { ok: 0, n: 0 }); g.n++; g.ok += r.points; if (r.status !== "correct" && r.tag && TAGS[r.tag] && r.tag !== "fout") tags[r.tag] = (tags[r.tag] || 0) + 1; });
    const out = [];
    GROUPS.forEach((gr) => { const s = byG[gr.id]; if (!s) return; const p = Math.round((s.ok / s.n) * 100), type = p >= 85 ? "good" : p >= 60 ? "ok" : "bad"; out.push({ type, text: `<b>${gr.titel}</b>: ${s.ok}/${s.n} (${p}%) — ${type === "good" ? "goed gekend" : type === "ok" ? "nog even herhalen" : "herhaal de theorie"} <small>p.${gr.p}</small>` }); });
    Object.entries(tags).sort((a, b) => b[1] - a[1]).forEach(([t, n]) => { const g = TAGS[t]; out.push({ type: n >= 2 ? "bad" : "ok", text: `<b>${g.title}</b> (${n}×): ${g.advice}${g.page ? ` <small>p.${g.page}</small>` : ""}` }); });
    if (results.length && results.every((r) => r.status === "correct")) out.unshift({ type: "good", text: "Foutloos! 🎉" });
    return out;
  }
  const KAART_UNITS = ["c_eigenschap"];
  function kaarten(s) {
    const sel = s && Array.isArray(s.units) ? s.units : KAART_UNITS;
    if (!sel.includes("c_eigenschap")) return [];
    return EIGEN.map(([z, a], c) => ({ key: `c_eigenschap:${c}`, unit: "c_eigenschap", soort: "Eigenschap", ask: "Vul aan", front: esc(z), back: esc(a), page: "4-11", label: `${z} ${a}` }));
  }
  Vakken.registerModule("wiskunde-2", "m03", {
    id: "wiskunde-2-m03", vak: I.vak, icon: I.icon, theme: I.theme, titel: I.titel, klas: I.klas, bron: I.bron,
    groups: GROUPS.map((g) => ({ id: g.id, short: g.short, titel: g.titel, p: g.p })),
    units: UNITS.map((u) => ({ id: u.id, group: u.group, label: u.label, page: u.page })),
    quick: [], settings: [],
    levels: I.levels, allInfo: I.allInfo, tags: TAGS,
    makeQuiz, countAll, check, conclusions, regen, fromKey,
    kaarten, kaartUnits: KAART_UNITS,
    _UNITS: UNITS, _relatie: relatie, _parseAngle: parseAngle,
  });
})();
