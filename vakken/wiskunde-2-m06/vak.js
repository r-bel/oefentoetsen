// ============================================================
// VAK-MODULE – Wiskunde 2de middelbaar, module 6: Veeltermen vermenigvuldigen
// Gebruikt de veeltermrekenaar van module 2 (window.WiskAlg): exacte breuken, controle op
// gelijke waarde én op volledig herleid. Typische fouten (dubbel product vergeten, tekenfout,
// niet elke term vermenigvuldigd …) worden herkend en krijgen een eigen fouttype.
// ============================================================
(function () {
  "use strict";
  const I = Vakken.inhoud("wiskunde-2-m06");
  const { GROUPS, FORMULES, TAGS } = I;
  const A = window.WiskAlg;
  const { Q, qMul, qNeg, qIs, P, pAdd, pMul, pConst, pEq, mkey, polyHtml, monoHtml, polyTxt, HELPERS, preview, checkPoly, sortKeys } = A;

  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const nz = (a, b) => { let x; do { x = rnd(a, b); } while (!x); return x; };
  const sg = () => (Math.random() < 0.5 ? -1 : 1);
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const typed = (level, p = 0.6) => (level === "easy" ? false : level === "hard" || Vakken.vast ? true : Math.random() < p);
  const LET = ["x", "a", "y", "m", "t", "p", "b", "z"];

  // ---------- termen en factoren ----------
  // term = [Q, {letter: exponent}], factor = lijst termen in de getoonde volgorde
  const T = (c, vars = {}) => [typeof c === "number" ? Q(c) : c, vars];
  const neg = (t) => [qNeg(t[0]), t[1]];
  const sqVars = (v) => Object.fromEntries(Object.entries(v).map(([k, e]) => [k, 2 * e]));
  const pf = (f) => P(f);
  const prodAll = (...fs) => fs.reduce((acc, f) => pMul(acc, pf(f)), pConst(Q(1)));
  const showF = (f, dec) => f.map((t, j) => { const h = monoHtml(t[0], mkey(t[1]), dec); return j === 0 ? h : t[0].n < 0 ? ` − ${h.slice(1)}` : ` + ${h}`; }).join("");
  const par = (f, dec) => (f.length > 1 || f[0][0].n < 0 || (f[0][0].d !== 1 && !Object.keys(f[0][1]).length) ? `(${showF(f, dec)})` : showF(f, dec));
  const sq = (f, dec) => `(${showF(f, dec)})<sup>2</sup>`;
  const prodHtml = (fs, dec) => fs.map((f) => par(f, dec)).join(" · ");
  const M = (h) => `<span class="mth">${h}</span>`;
  const plain = (f) => f.map((t, j) => { let s = polyTxt(P([t])).replace(/\^2/g, "²").replace(/\^3/g, "³").replace(/\^(\d)/g, "^$1"); if (j && s[0] === "-") return " − " + s.slice(1); return (j ? " + " : "") + s.replace(/^-/, "−"); }).join("");

  // ---------- vragen ----------
  const UNITS = [];
  const unit = (u) => { Object.assign(u, I.UNITS[u.id]); UNITS.push(u); return u; };
  const base = (u, o) => Object.assign({ unit: u.id, unitLabel: u.label, group: u.group, page: u.page, rule: u.rule }, o);
  const flipKey = (p, which) => { const ks = sortKeys(p), m = new Map(p); const k = which === "last" ? ks[ks.length - 1] : ks[Math.floor(ks.length / 2)]; if (k !== undefined) m.set(k, qNeg(m.get(k))); return m; };
  // vraag "werk uit": getypt (veeltermcontrole) of meerkeuze met de typische fouten als afleiders
  function ask(q, doel, level, fouten, opts = {}) {
    const dec = opts.dec !== false;
    const fs = fouten.filter(([p]) => p && !pEq(p, doel));
    q.answerShown = q.answerShown || M(polyHtml(doel, dec));
    if (typed(level, opts.p ?? 0.6)) return Object.assign(q, { mode: "text", noKeyboard: true, helpers: HELPERS, preview, right: polyTxt(doel, dec), chk: (g, lv) => checkPoly(g, doel, "herleid", lv, { fouten: fs, tag: opts.tag || "fout", dec }) });
    const pool = fs.map(([p]) => p).concat([flipKey(doel, "last"), flipKey(doel, "mid"), pAdd(doel, pConst(Q(nz(-6, 6))))]);
    const seen = [polyTxt(doel)], wr = [];
    for (const p of pool) { const t = polyTxt(p); if (!seen.includes(t)) { seen.push(t); wr.push(p); } }
    const n = level === "easy" ? 2 : 3;
    const options = shuffle([{ v: polyTxt(doel), html: M(polyHtml(doel, dec)) }, ...wr.slice(0, n).map((p) => ({ v: polyTxt(p), html: M(polyHtml(p, dec)) }))]);
    return Object.assign(q, { mode: "mc", options, answer: polyTxt(doel), wrongTags: Object.fromEntries(fs.map(([p, t]) => [polyTxt(p), t])) });
  }

  // ---------- A. eenterm · veelterm ----------
  // foutvarianten: enkel de eerste term vermenigvuldigd, teken niet doorgegeven, exponenten niet opgeteld
  function eentermFouten(k, f) {
    const pk = pf([k]);
    const distri = pAdd(pMul(pk, pf([f[0]])), pf(f.slice(1)));
    const teken = pAdd(pMul(pk, pf([f[0]])), pMul(pMul(pk, pConst(Q(-1))), pf(f.slice(1))));
    const expo = P(f.map((t) => { const v = { ...t[1] }; Object.entries(k[1]).forEach(([x, e]) => (v[x] = Math.max(v[x] || 0, e))); return [qMul(t[0], k[0]), v]; }));
    return [[distri, "distri", "Vermenigvuldig met élke term van de veelterm."], [teken, "teken", "Let op het teken: de eenterm vermenigvuldig je ook met de negatieve termen."], [expo, "exponent", "Bij vermenigvuldigen tel je de exponenten op."]];
  }
  unit({
    id: "a_eenterm", cases: 5, caseNames: ["getal · tweeterm", "eenterm · drieterm", "breuk of decimaal getal", "twee letters", "veelterm · eenterm"],
    gen(level, c = rnd(0, 4)) {
      const x = pick(LET);
      let k, f, dec = true, rev = false;
      if (c === 0 || (c === 2 && level === "easy")) { k = T(rnd(2, 9) * sg()); f = [T(nz(-6, 6), { [x]: 1 }), T(nz(-9, 9))]; }
      else if (c === 1) { k = T(nz(-5, 5), { [x]: rnd(1, 2) }); f = [T(nz(-6, 6), { [x]: 2 }), T(nz(-6, 6), { [x]: 1 }), T(nz(-9, 9))]; }
      else if (c === 2) {
        if (Math.random() < 0.5) { const d = pick([2, 3, 4, 5]); k = T(Q(sg(), d)); f = [T(d * nz(-4, 4), { [x]: 2 }), T(d * nz(-4, 4), { [x]: 1 }), T(nz(-9, 9))]; dec = false; }
        else { k = T(pick([Q(1, 4), Q(1, 2), Q(3, 4), Q(-1, 2), Q(3, 10)]), { [x]: 1 }); f = [T(nz(-9, 9), { [x]: 2 }), T(nz(-9, 9), { [x]: 1 }), T(nz(-9, 9))]; }
      } else if (c === 3) { const [u, v] = shuffle(["x", "y", "a", "b"]).slice(0, 2).sort(); k = T(nz(-4, 4), { [u]: 1, [v]: rnd(0, 1) || 1 }); f = [T(nz(-3, 3), { [u]: 2 }), T(nz(-3, 3), { [v]: 2 })]; }
      else { k = T(nz(-6, 6), { [x]: rnd(1, 2) }); f = [T(nz(-6, 6), { [x]: 2 }), T(nz(-9, 9))]; rev = true; }
      const doel = pMul(pf([k]), pf(f));
      const prompt = M(rev ? `${par(f, dec)} · ${par([k], dec)}` : `${par([k], dec)} · ${par(f, dec)}`);
      const q = base(this, { instruction: "Werk uit en rangschik naar dalende macht.", prompt, tag: "distri" });
      return ask(q, doel, level, eentermFouten(k, f), { dec, tag: "distri" });
    },
  });
  unit({
    id: "a_opp", cases: 5, caseNames: ["rechthoek", "driehoek", "parallellogram", "ruit", "trapezium"],
    gen(level, c = rnd(0, 4)) {
      const x = pick(["x", "a", "y", "z"]), a = rnd(2, 9), b = rnd(1, 9) * (level === "easy" ? 1 : sg()), cc = rnd(2, 6);
      const tw = [T(a, { [x]: 1 }), T(b)];
      let txt, doel, half = false;
      if (c === 0) { txt = `Een rechthoek heeft een lengte van ${plain(tw)} en een breedte van ${cc}${x}.`; doel = pMul(pf(tw), pf([T(cc, { [x]: 1 })])); }
      else if (c === 1) { txt = `Een driehoek heeft een basis van ${plain(tw)} en een hoogte van ${2 * cc}${x}.`; doel = pMul(pf(tw), pf([T(cc, { [x]: 1 })])); half = true; }
      else if (c === 2) { txt = `Een parallellogram heeft een basis van ${cc}${x} en een hoogte van ${plain(tw)}.`; doel = pMul(pf(tw), pf([T(cc, { [x]: 1 })])); }
      else if (c === 3) { txt = `De diagonalen van een ruit zijn ${2 * cc}${x} en ${plain(tw)}.`; doel = pMul(pf(tw), pf([T(cc, { [x]: 1 })])); half = true; }
      else { const k = rnd(1, 5); txt = `Een trapezium heeft als grote basis ${plain(tw)}, als kleine basis ${k}${x} en als hoogte ${2 * cc}.`; doel = pMul(pf([T(a + k, { [x]: 1 }), T(b)]), pConst(Q(cc))); half = true; }
      const fouten = half ? [[pMul(doel, pConst(Q(2))), "fout", "Vergeet niet te delen door 2."]] : [];
      const q = base(this, { instruction: "Druk de oppervlakte uit met een veelterm (herleid).", prompt: esc(txt), tag: "distri", itemLabel: txt });
      return ask(q, doel, level, fouten, { tag: "distri" });
    },
  });

  // ---------- B. veelterm · veelterm ----------
  function prodFouten(f1, f2) {
    const out = [];
    if (f1.length === 2 && f2.length === 2) out.push([pAdd(pf([[qMul(f1[0][0], f2[0][0]), sumV(f1[0][1], f2[0][1])]]), pf([[qMul(f1[1][0], f2[1][0]), sumV(f1[1][1], f2[1][1])]])), "distri", "Elke term met elke term: je krijgt 4 producten, niet 2."]);
    out.push([pAdd(pMul(pf([f1[0]]), pf(f2)), pf(f1.slice(1))), "distri", "Ook de tweede term van de eerste veelterm moet met elke term vermenigvuldigd worden."]);
    out.push([pAdd(pMul(pf([f1[0]]), pf(f2)), pMul(pf(f1.slice(1)), pMul(pf(f2), pConst(Q(-1))))), "teken", "Let op de tekens van de producten."]);
    return out;
  }
  const sumV = (a, b) => { const v = { ...a }; Object.entries(b).forEach(([k, e]) => (v[k] = (v[k] || 0) + e)); return v; };
  unit({
    id: "b_tweeterm", cases: 6, caseNames: ["(x + a)(x + b)", "(ax + b)(cx + d)", "andere volgorde", "met breuken", "met machten", "twee letters"],
    gen(level, c = rnd(0, 5)) {
      const x = pick(LET);
      let f1, f2, dec = true;
      if (c === 0) { f1 = [T(1, { [x]: 1 }), T(nz(-9, 9))]; f2 = [T(1, { [x]: 1 }), T(nz(-9, 9))]; }
      else if (c === 1) { f1 = [T(nz(-5, 5), { [x]: 1 }), T(nz(-9, 9))]; f2 = [T(nz(-5, 5), { [x]: 1 }), T(nz(-9, 9))]; }
      else if (c === 2) { f1 = [T(rnd(2, 9)), T(level === "easy" ? -1 : pick([-1, Q(-1, 2), -3, 2]), { [x]: 1 })]; f2 = [T(nz(-4, 4), { [x]: 1 }), T(nz(-6, 6))]; }
      else if (c === 3) { if (level === "easy") { f1 = [T(2, { [x]: 1 }), T(nz(-5, 5))]; f2 = [T(4, { [x]: 1 }), T(nz(-5, 5))]; } else { const d = pick([2, 3, 4]); f1 = [T(Q(sg(), d), { [x]: 1 }), T(nz(-5, 5))]; f2 = [T(d * nz(1, 3), { [x]: 1 }), T(nz(-6, 6))]; dec = false; } }
      else if (c === 4) { const e = rnd(2, 3); f1 = [T(nz(-3, 3), { [x]: e }), T(nz(-6, 6))]; f2 = [T(1, { [x]: e }), T(nz(-6, 6))]; }
      else { const [u, v] = shuffle(["a", "b", "x", "y"]).slice(0, 2).sort(); f1 = [T(nz(-4, 4), { [u]: 1 }), T(nz(-4, 4), { [v]: 1 })]; f2 = [T(nz(-4, 4), { [u]: 1 }), T(nz(-4, 4), { [v]: 1 })]; }
      const doel = prodAll(f1, f2);
      const q = base(this, { instruction: "Werk uit, herleid en rangschik naar dalende macht.", prompt: M(prodHtml([f1, f2], dec)), tag: "distri" });
      return ask(q, doel, level, prodFouten(f1, f2), { dec, tag: "distri" });
    },
  });
  unit({
    id: "b_drieterm", cases: 4, caseNames: ["(x + a)(drieterm)", "(ax + b)(drieterm)", "drieterm · tweeterm", "met een breuk"],
    gen(level, c = rnd(0, 3)) {
      const x = pick(LET);
      const tri = (a = nz(-4, 4)) => [T(a, { [x]: 2 }), T(nz(-6, 6), { [x]: 1 }), T(nz(-6, 6))];
      let f1, f2, dec = true;
      if (c === 0) { f1 = [T(1, { [x]: 1 }), T(nz(-6, 6))]; f2 = tri(1); }
      else if (c === 1) { f1 = [T(nz(-4, 4), { [x]: 1 }), T(nz(-6, 6))]; f2 = tri(); }
      else if (c === 2) { f1 = tri(1); f2 = [T(rnd(2, 6)), T(-1, { [x]: 1 })]; }
      else { if (level === "easy") { f1 = [T(2, { [x]: 1 }), T(nz(-4, 4))]; f2 = tri(); } else { f1 = [T(Q(1, 2), { [x]: 1 }), T(nz(-4, 4))]; f2 = [T(2 * nz(-3, 3), { [x]: 2 }), T(nz(-4, 4), { [x]: 1 }), T(nz(-5, 5))]; dec = false; } }
      const doel = prodAll(f1, f2);
      const q = base(this, { instruction: "Werk uit, herleid en rangschik naar dalende macht.", prompt: M(prodHtml([f1, f2], dec)), tag: "distri" });
      return ask(q, doel, level, prodFouten(f1, f2), { dec, tag: "distri", p: 0.7 });
    },
  });
  unit({
    id: "b_opp", cases: 3, caseNames: ["rechthoek", "grondvlak van een balk", "volume van een balk"],
    gen(level, c = rnd(0, 2)) {
      const x = pick(["x", "a", "y"]);
      const f1 = [T(rnd(2, 6), { [x]: 1 }), T(rnd(1, 9))], f2 = [T(rnd(2, 6), { [x]: 1 }), T(rnd(1, 9) * (c === 0 ? sg() : 1))], h = rnd(2, 6);
      let txt, doel;
      if (c === 0) { txt = `Een rechthoek heeft een lengte van ${plain(f1)} en een breedte van ${plain(f2)}. Druk de oppervlakte uit met een veelterm.`; doel = prodAll(f1, f2); }
      else if (c === 1) { txt = `Een balk heeft een lengte van ${plain(f1)}, een breedte van ${plain(f2)} en een hoogte van ${h}${x}. Druk de oppervlakte van het grondvlak uit met een veelterm.`; doel = prodAll(f1, f2); }
      else { txt = `Een balk heeft een lengte van ${plain(f1)}, een breedte van ${plain(f2)} en een hoogte van ${h}${x}. Druk het volume uit met een veelterm.`; doel = prodAll(f1, f2, [T(h, { [x]: 1 })]); }
      const q = base(this, { instruction: "Herleid en rangschik naar dalende macht.", prompt: esc(txt), tag: "distri", itemLabel: txt });
      const fs = prodFouten(f1, f2).map(([p, t, n]) => [c === 2 ? pMul(p, pf([T(h, { [x]: 1 })])) : p, t, n]);
      return ask(q, doel, level, fs, { tag: "distri" });
    },
  });

  // ---------- C. kwadraat van een tweeterm ----------
  unit({
    id: "c_formule", cases: FORMULES.length,
    gen(level, c = rnd(0, FORMULES.length - 1)) {
      const [v, a, f] = FORMULES[c];
      return base(this, { mode: "mc", instruction: "Formules en begrippen", prompt: esc(v), options: shuffle([a, ...f.slice(0, level === "easy" ? 2 : 3)]).map((o) => ({ v: o, html: esc(o) })), answer: a, answerShown: esc(a), tag: "theorie", itemLabel: `${v} ${a}` });
    },
  });
  function kwFouten(f) {
    const [a, b] = f.map((t) => pf([t])), a2 = pMul(a, a), b2 = pMul(b, b), ab = pMul(a, b);
    const out = [[pAdd(a2, b2), "dubbel_product", "Het dubbel product 2ab ontbreekt: (a + b)² = a² + 2ab + b²."],
      [pAdd(pAdd(a2, b2), ab), "dubbel_product", "Het dubbel product is 2 · a · b."],
      [pAdd(pAdd(a2, b2), pMul(ab, pConst(Q(-2)))), "teken", "Let op het teken van het dubbel product."]];
    [0, 1].forEach((i) => { const t = f[i]; if (!qIs(t[0], 1) && !qIs(t[0], -1)) { const w = P([[qMul(t[0], Q(t[0].n < 0 ? -1 : 1)), sqVars(t[1])]]); out.push([pAdd(pAdd(i ? a2 : w, i ? w : b2), pMul(ab, pConst(Q(2)))), "kwadraat_coef", "Kwadrateer ook de coëfficiënt: (3x)² = 9x²."]); } });
    return out;
  }
  function kwFactor(level, c) {
    const x = pick(LET);
    if (c === 0) return { f: [T(1, { [x]: 1 }), T(nz(-9, 9))], dec: true };
    if (c === 1) return { f: [T(rnd(2, 6), { [x]: 1 }), T(nz(-9, 9))], dec: true };
    if (c === 2) return { f: [T(-rnd(1, 6), { [x]: 1 }), T(nz(-9, 9))], dec: true };
    if (c === 3) { if (level === "easy") return { f: [T(rnd(2, 4), { [x]: 1 }), T(nz(-5, 5))], dec: true }; return Math.random() < 0.5 ? { f: [T(Q(1, pick([2, 3, 4])), { [x]: 1 }), T(nz(-6, 6))], dec: false } : { f: [T(pick([Q(1, 2), Q(3, 10), Q(-1, 5)]), { [x]: 1 }), T(nz(-5, 5))], dec: true }; }
    if (c === 4) return Math.random() < 0.5 ? { f: [T(nz(-3, 3), { [x]: rnd(2, 3) }), T(nz(-5, 5))], dec: true } : { f: [T(1, { [x]: 2 }), T(nz(-5, 5), { [x]: 1 })], dec: true };
    const [u, v] = shuffle(["a", "b", "x", "y"]).slice(0, 2).sort();
    return Math.random() < 0.5 ? { f: [T(nz(-4, 4), { [u]: 1 }), T(nz(-4, 4), { [v]: 1 })], dec: true } : { f: [T(1, { [u]: 1, [v]: 1 }), T(nz(-5, 5))], dec: true };
  }
  unit({
    id: "c_kwadraat", cases: 6, caseNames: ["(x ± k)²", "(ax ± b)²", "eerste term negatief", "breuk of decimaal getal", "met machten", "twee letters"],
    gen(level, c = rnd(0, 5)) {
      const { f, dec } = kwFactor(level, c), doel = prodAll(f, f);
      const q = base(this, { instruction: "Werk uit met het merkwaardig product (a + b)² = a² + 2ab + b².", prompt: M(sq(f, dec)), tag: "dubbel_product" });
      return ask(q, doel, level, kwFouten(f), { dec, tag: "dubbel_product" });
    },
  });
  // juist of fout: een uitwerking beoordelen
  unit({
    id: "c_fout", cases: 7, caseNames: ["kwadraat – juist", "kwadraat – dubbel product vergeten", "kwadraat – coëfficiënt of teken", "toegevoegd – juist", "toegevoegd – fout", "tweeterm · tweeterm – juist", "tweeterm · tweeterm – fout"],
    gen(level, c = rnd(0, 6)) {
      const x = pick(LET);
      let fs, doel, toon, juist = [0, 3, 5].includes(c), lhs;
      if (c <= 2) {
        const f = c === 2 ? [T(rnd(2, 5), { [x]: 1 }), T(nz(-7, 7))] : [T(1, { [x]: 1 }), T(nz(-9, 9))];
        doel = prodAll(f, f); lhs = sq(f);
        const kf = kwFouten(f);
        toon = juist ? doel : c === 1 ? pick(kf.slice(0, 2))[0] : (kf.find((k) => k[1] === "kwadraat_coef") || kf[2])[0];
      } else if (c <= 4) {
        const g = T(1, { [x]: 1 }), t = T(rnd(1, 9)), f1 = [g, t], f2 = [g, neg(t)];
        doel = prodAll(f1, f2); lhs = prodHtml(shuffle([f1, f2]));
        toon = juist ? doel : pick(tgFouten(g, t))[0];
      } else {
        const f1 = [T(1, { [x]: 1 }), T(nz(-6, 6))], f2 = [T(1, { [x]: 1 }), T(nz(-6, 6))];
        doel = prodAll(f1, f2); lhs = prodHtml([f1, f2]);
        toon = juist ? doel : prodFouten(f1, f2)[0][0];
      }
      if (!juist && pEq(toon, doel)) toon = pAdd(doel, pConst(Q(1)));
      const ans = juist ? "juist" : "fout";
      return base(this, { mode: "mc", instruction: "Is deze uitwerking juist of fout?", prompt: M(`${lhs} = ${polyHtml(toon)}`), options: [{ v: "juist", html: "✔️ juist" }, { v: "fout", html: "✘ fout" }], answer: ans,
        answerShown: `${ans}${juist ? "" : ` — het moet zijn: ${M(`${lhs} = ${polyHtml(doel)}`)}`}`, tag: c <= 2 ? "dubbel_product" : c <= 4 ? "toegevoegd" : "distri" });
    },
  });

  // ---------- D. toegevoegde tweetermen ----------
  function tgFactoren(level, c) {
    const x = pick(LET);
    let G, Tt, dec = true, ord1 = [0, 1], ord2 = [0, 1];
    if (c === 0) { G = T(1, { [x]: 1 }); Tt = T(rnd(1, 9)); }
    else if (c === 1) { G = T(rnd(2, 9), { [x]: 1 }); Tt = level === "easy" ? T(rnd(1, 9)) : pick([T(rnd(1, 9)), T(Q(1, 10)), T(Q(1, 2))]); }
    else if (c === 2) { G = T(-rnd(1, 9)); Tt = T(rnd(2, 8), { [x]: 1 }); ord1 = [1, 0]; ord2 = [1, 0]; }
    else if (c === 3) { if (level === "easy") { G = T(1, { [x]: 1 }); Tt = T(rnd(10, 12)); } else { G = T(-1, { [x]: 2 }); Tt = T(Q(1, pick([2, 3, 4, 5]))); ord1 = ord2 = [1, 0]; dec = false; } }
    else { const e = rnd(2, 4); G = T(1, { [x]: e }); Tt = Math.random() < 0.5 ? T(1) : T(rnd(2, 10), { [x]: 1 }); }
    const f1 = ord1.map((i) => [G, Tt][i]), f2 = ord2.map((i) => [G, neg(Tt)][i]);
    return { G, Tt, fs: Math.random() < 0.5 ? [f1, f2] : [f2, f1], dec };
  }
  function tgFouten(G, Tt) {
    const g2 = pMul(pf([G]), pf([G])), t2 = pMul(pf([Tt]), pf([Tt]));
    return [[pAdd(g2, t2), "toegevoegd", "Het is een verschil van twee kwadraten: a² − b²."], [pAdd(t2, g2, -1), "toegevoegd", "Eerst het kwadraat van de gelijke term, dan min het kwadraat van de tegengestelde term."], [pAdd(pAdd(g2, t2, -1), pMul(pMul(pf([G]), pf([Tt])), pConst(Q(-2)))), "toegevoegd", "Bij toegevoegde tweetermen valt het dubbel product weg."]];
  }
  unit({
    id: "d_toegevoegd", cases: 5, caseNames: ["(x + k)(x − k)", "(ax + b)(ax − b)", "gelijke term is negatief", "met een breuk", "met machten"],
    gen(level, c = rnd(0, 4)) {
      const { G, Tt, fs, dec } = tgFactoren(level, c), doel = prodAll(...fs);
      const q = base(this, { instruction: "Werk uit met het merkwaardig product (a + b)(a − b) = a² − b².", prompt: M(prodHtml(fs, dec)), tag: "toegevoegd",
        answerShown: M(`${par([G], dec)}<sup>2</sup> − ${par([Tt], dec)}<sup>2</sup> = ${polyHtml(doel, dec)}`) });
      return ask(q, doel, level, tgFouten(G, Tt), { dec, tag: "toegevoegd" });
    },
  });
  const SOORT = ["kwadraat van een tweeterm", "product van toegevoegde tweetermen", "geen merkwaardig product"];
  unit({
    id: "d_herken", cases: 7, caseNames: ["(a + b)²", "(a + b)(b + a)", "(a + b)(a − b)", "andere volgorde", "gelijke term negatief", "geen", "geen (lijkt erop)"],
    gen(level, c = rnd(0, 6)) {
      const x = pick(LET), a = T(rnd(1, 7), { [x]: 1 }), b = T(nz(-9, 9));
      let fs, s, html;
      if (c === 0) { fs = [[a, b], [a, b]]; s = 0; html = sq([a, b]); }
      else if (c === 1) { fs = [[a, b], [b, a]]; s = 0; }
      else if (c === 2) { fs = [[a, b], [a, neg(b)]]; s = 1; }
      else if (c === 3) { fs = [[b, neg(a)], [a, b]]; s = 1; }
      else if (c === 4) { fs = [[a, b], [neg(a), b]]; s = 1; }
      else if (c === 5) { let d; do { d = nz(-9, 9); } while (Math.abs(d) === Math.abs(b[0].n)); fs = [[a, b], [a, T(d)]]; s = 2; }
      else { const a2 = T(a[0].n + rnd(1, 3), { [x]: 1 }); fs = [[a, b], [a2, sg() < 0 ? neg(b) : b]]; s = 2; }
      html = html || prodHtml(fs);
      const doel = prodAll(...fs);
      return base(this, { mode: "mc", instruction: "Welk merkwaardig product herken je?", prompt: M(html), options: SOORT.map((o) => ({ v: o, html: o })), answer: SOORT[s],
        answerShown: `${SOORT[s]}: ${M(`${html} = ${polyHtml(doel)}`)}`, tag: "herkennen" });
    },
  });

  // ---------- E. gemengd ----------
  // delen: { s: ±1, f: [factoren] | sq, html }
  function som(parts, dec) {
    let doel = pConst(Q(0)), html = "";
    parts.forEach((pt, i) => { doel = pAdd(doel, pt.p, pt.s); html += (i === 0 ? (pt.s < 0 ? "−" : "") : pt.s < 0 ? " − " : " + ") + pt.html; });
    return { doel, html };
  }
  const deelSq = (f, s = 1, dec) => ({ s, p: prodAll(f, f), html: sq(f, dec), alt: (() => { const [a, b] = f.map((t) => pf([t])); return pAdd(pMul(a, a), pMul(b, b)); })() });
  const deelProd = (fs, s = 1, dec) => ({ s, p: prodAll(...fs), html: prodHtml(fs, dec) });
  function minFout(parts) { // minteken enkel op de eerste term van het product
    let w = pConst(Q(0));
    parts.forEach((pt) => { if (pt.s > 0) { w = pAdd(w, pt.p); return; } const ks = sortKeys(pt.p); ks.forEach((k, j) => { const t = P([[pt.p.get(k), A.unkey(k)]]); w = pAdd(w, t, j === 0 ? -1 : 1); }); });
    return w;
  }
  unit({
    id: "e_herleid", cases: 5, caseNames: ["(at + b)² − ct(t + d)", "(x + a)(x − a) − (x − b)²", "(kx²)³ + (x³ + 1)(1 − x³)", "(x + a)² + (x − a)²", "(ax − 1)(ax + 1) − k(x − 1)²"],
    gen(level, c = rnd(0, 4)) {
      const x = pick(LET);
      let parts;
      if (c === 0) parts = [deelSq([T(rnd(2, 4), { [x]: 1 }), T(rnd(1, 6))]), deelProd([[T(rnd(2, 5), { [x]: 1 })], [T(1, { [x]: 1 }), T(nz(-6, 6))]], -1)];
      else if (c === 1) { const a = rnd(2, 9); parts = [deelProd([[T(1, { [x]: 1 }), T(a)], [T(1, { [x]: 1 }), T(-a)]]), deelSq([T(1, { [x]: 1 }), T(-rnd(1, 6))], -1)]; }
      else if (c === 2) { const k = rnd(1, 3); parts = [{ s: 1, p: P([[Q(k ** 3), { [x]: 6 }]]), html: `(${k === 1 ? "" : k}<i>${x}</i><sup>2</sup>)<sup>3</sup>` }, deelProd([[T(1, { [x]: 3 }), T(1)], [T(1), T(-1, { [x]: 3 })]])]; }
      else if (c === 3) { const a = rnd(1, 7); parts = [deelSq([T(1, { [x]: 1 }), T(a)]), deelSq([T(1, { [x]: 1 }), T(-a)])]; }
      else { const a = rnd(2, 5), k = rnd(2, 4); parts = [deelProd([[T(a, { [x]: 1 }), T(-1)], [T(a, { [x]: 1 }), T(1)]]), { ...deelSq([T(1, { [x]: 1 }), T(-1)]), s: -1, p: pMul(prodAll([T(1, { [x]: 1 }), T(-1)], [T(1, { [x]: 1 }), T(-1)]), pConst(Q(k))), html: `${k}(<i>${x}</i> − 1)<sup>2</sup>`, alt: null }]; }
      const { doel, html } = som(parts);
      const fouten = [];
      if (parts.some((p) => p.s < 0)) fouten.push([minFout(parts), "haakjes_min", "Het minteken vóór het product verandert het teken van élke term."]);
      parts.forEach((pt, i) => { if (pt.alt) fouten.push([som(parts.map((q, j) => (j === i ? { ...q, p: q.alt } : q))).doel, "dubbel_product", "Vergeet het dubbel product niet."]); });
      const q = base(this, { instruction: "Werk uit en herleid.", prompt: M(html), tag: "haakjes_min" });
      return ask(q, doel, level, fouten, { tag: "fout", p: 0.7 });
    },
  });
  unit({
    id: "e_vulaan", cases: 5, caseNames: ["(x + k)²", "(ax + b)²", "(ax − b)²", "twee letters", "met een breuk"],
    gen(level, c = rnd(0, 4)) {
      const x = pick(LET);
      let f, dec = true;
      if (c === 0) f = [T(1, { [x]: 1 }), T(rnd(1, 9))];
      else if (c === 1) f = [T(rnd(2, 7), { [x]: 1 }), T(rnd(1, 9))];
      else if (c === 2) f = [T(rnd(2, 7), { [x]: 1 }), T(-rnd(1, 9))];
      else { if (c === 3) { const [u, v] = shuffle(["a", "b", "x", "y"]).slice(0, 2).sort(); f = [T(rnd(1, 5), { [u]: 1 }), T(rnd(1, 5) * sg(), { [v]: 1 })]; } else { f = [T(Q(rnd(1, 5) * 2 + 1, 2), { [x]: 1 }), T(1)]; dec = false; } }
      const doel = prodAll(f, f), tw = pf(f);
      const q = base(this, { instruction: "Vul aan: van welke tweeterm is dit het kwadraat? Typ enkel de tweeterm.", prompt: M(`( … )<sup>2</sup> = ${polyHtml(doel, dec)}`), tag: "dubbel_product",
        answerShown: M(`(${showF(f, dec)})<sup>2</sup>`) + (c === 3 || f[1][0].n < 0 ? "" : ` <small>(of (${showF(f.map(neg), dec)})<sup>2</sup>)</small>`) });
      if (!typed(level, 0.6)) {
        const [a, b] = f, wr = [[a, neg(b)], [[qMul(a[0], a[0]), a[1]], b], [a, [qMul(b[0], Q(2)), b[1]]], [[qMul(a[0], Q(2)), a[1]], b]];
        const opts = [f, ...wr].map((g) => ({ v: polyTxt(pf(g)), html: M(`(${showF(g, dec)})`) })).filter((o, i, arr) => arr.findIndex((z) => z.v === o.v) === i);
        return Object.assign(q, { mode: "mc", options: shuffle([opts[0], ...shuffle(opts.slice(1)).slice(0, level === "easy" ? 2 : 3)]), answer: opts[0].v });
      }
      return Object.assign(q, { mode: "text", noKeyboard: true, helpers: HELPERS, preview, short: true, right: polyTxt(tw, dec),
        chk: (g) => { const r = A.tryParse(g); if (!r) return { status: "wrong", tag: "fout", note: "Typ een tweeterm, bv. 3x + 1." }; if (pEq(pMul(r.p, r.p), doel)) return r.p.size === 2 ? { status: "correct" } : { status: "wrong", tag: "fout" }; return { status: "wrong", tag: "dubbel_product", note: "Controleer met het dubbel product: 2 · eerste term · tweede term." }; } });
    },
  });
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  unit({
    id: "e_hoofd", cases: 6, caseNames: ["(100 + k)²", "(100 − k)²", "(1000 ± 1)²", "(50 ± k)²", "(50 + k)(50 − k)", "(100 + k)(100 − k)"],
    gen(level, c = rnd(0, 5)) {
      const k = rnd(1, c === 2 ? 1 : 5), s = c === 1 ? -1 : c === 2 || c === 3 ? sg() : 1;
      const B = [100, 100, 1000, 50, 50, 100][c];
      let txt, r, uit, wr;
      if (c <= 3) { const n = B + s * k; r = n * n; txt = `${n}²`; uit = `(${B} ${s < 0 ? "−" : "+"} ${k})² = ${fmt(B * B)} ${s < 0 ? "−" : "+"} ${fmt(2 * B * k)} + ${k * k} = ${fmt(r)}`; wr = [B * B + k * k, B * B + s * B * k + k * k, r + 2 * s * k * k]; }
      else { r = B * B - k * k; txt = `${B + k} · ${B - k}`; uit = `(${B} + ${k})(${B} − ${k}) = ${fmt(B * B)} − ${k * k} = ${fmt(r)}`; wr = [B * B + k * k, B * B - k, B * B - 2 * k]; }
      const q = base(this, { instruction: "Reken uit met een merkwaardig product (uit het hoofd).", prompt: `<span class="mth">${txt}</span>`, answerShown: uit, tag: "hoofdrekenen" });
      if (!typed(level, 0.6)) return Object.assign(q, { mode: "mc", options: shuffle([r, ...shuffle([...new Set(wr)].filter((w) => w !== r)).slice(0, level === "easy" ? 2 : 3)]).map((v) => ({ v: String(v), html: fmt(v) })), answer: String(r) });
      return Object.assign(q, { mode: "num", right: String(r), chk: (g) => { const n = +String(g ?? "").replace(/[\s.]/g, ""); return n === r ? { status: "correct" } : { status: "wrong", tag: wr.includes(n) ? "dubbel_product" : "hoofdrekenen" }; } });
    },
  });
  function tuinSvg(buiten, binnen) {
    const [W, H] = buiten.vierkant ? [200, 200] : [240, 170], [w, h] = [binnen.w, binnen.h];
    const x0 = 40, y0 = 30, bx = x0 + (W - w) / 2, by = y0 + (H - h) / 2 - 10;
    return `<svg viewBox="0 0 ${W + 90} ${H + 60}" width="${W + 90}" role="img" aria-label="figuur" style="max-width:100%"><rect x="${x0}" y="${y0}" width="${W}" height="${H}" fill="#bbf7d0" stroke="currentColor" stroke-width="2"/><rect x="${bx}" y="${by}" width="${w}" height="${h}" fill="${binnen.kleur}" stroke="currentColor" stroke-width="1.5"/>` +
      `<text x="${x0 + W / 2}" y="${y0 - 8}" text-anchor="middle" font-size="13" fill="#0284c7" font-weight="700">${buiten.l1}</text>` + (buiten.l2 ? `<text x="${x0 + W + 6}" y="${y0 + H / 2}" font-size="13" fill="#0284c7" font-weight="700">${buiten.l2}</text>` : "") +
      `<text x="${bx + w / 2}" y="${by - 5}" text-anchor="middle" font-size="12" fill="#1e3a8a" font-weight="700">${binnen.l1}</text><text x="${bx - 5}" y="${by + h / 2 + 4}" text-anchor="end" font-size="12" fill="#1e3a8a" font-weight="700">${binnen.l2}</text></svg>`;
  }
  unit({
    id: "e_opp", cases: 3, caseNames: ["vierkante tuin met zwembad (toegevoegd)", "vierkante tuin met rechthoekig zwembad", "rechthoek met vierkant gat"],
    gen(level, c = rnd(0, 2)) {
      const x = "x", a = rnd(4, 7), b = rnd(1, 5), cc = rnd(2, a - 1), d = rnd(1, 4);
      let parts, svg, txt;
      if (c === 0) { const g = [T(a, { x: 1 }), T(b)], p1 = [T(cc, { x: 1 }), T(d)], p2 = [T(cc, { x: 1 }), T(-d)]; parts = [deelSq(g), deelProd([p1, p2], -1)]; txt = "Je ziet het bovenaanzicht van een vierkante tuin met een rechthoekig zwembad. Druk de oppervlakte van het grasgedeelte uit met een veelterm."; svg = tuinSvg({ vierkant: true, l1: plain(g) }, { w: 100, h: 50, kleur: "#38bdf8", l1: plain(p1), l2: plain(p2) }); }
      else if (c === 1) { const g = [T(a, { x: 1 }), T(b)], p1 = [T(cc, { x: 1 }), T(d)], p2 = [T(rnd(1, cc), { x: 1 }), T(rnd(1, 3))]; parts = [deelSq(g), deelProd([p1, p2], -1)]; txt = "Je ziet het bovenaanzicht van een vierkante tuin met een rechthoekig zwembad. Druk de oppervlakte van het grasgedeelte uit met een veelterm."; svg = tuinSvg({ vierkant: true, l1: plain(g) }, { w: 100, h: 60, kleur: "#38bdf8", l1: plain(p1), l2: plain(p2) }); }
      else { const l = [T(a, { x: 1 }), T(b)], br = [T(cc, { x: 1 }), T(d)], z = T(rnd(1, cc - 1 || 1), { x: 1 }); parts = [deelProd([l, br]), { s: -1, p: prodAll([z], [z]), html: `(${showF([z])})<sup>2</sup>` }]; txt = "Uit een rechthoekige plaat wordt een vierkant stuk weggesneden. Druk de oppervlakte van de overgebleven plaat uit met een veelterm."; svg = tuinSvg({ l1: plain(l), l2: plain(br) }, { w: 60, h: 60, kleur: "#fff", l1: plain([z]), l2: plain([z]) }); }
      const { doel, html } = som(parts);
      const fouten = [[minFout(parts), "haakjes_min", "Zet het product tussen haakjes: het minteken geldt voor élke term."]];
      parts.forEach((pt, i) => { if (pt.alt) fouten.push([som(parts.map((q, j) => (j === i ? { ...q, p: q.alt } : q))).doel, "dubbel_product", "Vergeet het dubbel product niet."]); });
      const q = base(this, { instruction: esc(txt), prompt: "", svg: `<div class="clockwrap">${svg}</div>`, answerShown: M(`${html} = ${polyHtml(doel)}`), tag: "haakjes_min", itemLabel: txt.slice(0, 60) });
      return ask(q, doel, level, fouten, { tag: "fout", p: 0.7 });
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
    if (q.mode === "mc") r = given === q.answer ? { status: "correct" } : { status: "wrong", tag: (q.wrongTags && q.wrongTags[given]) || q.tag || "fout" };
    else r = q.chk(given, level) || { status: "wrong" };
    if (r.points === undefined) r.points = r.status === "correct" ? 1 : r.status === "equiv" ? (level === "hard" || r.tag === "niet_herleid" ? 0 : 1) : 0;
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
  const KAART_UNITS = ["c_formule"];
  function kaarten(s) {
    const sel = s && Array.isArray(s.units) ? s.units : KAART_UNITS;
    if (!sel.includes("c_formule")) return [];
    return FORMULES.map(([v, a], c) => ({ key: `c_formule:${c}`, unit: "c_formule", soort: "Formule", ask: "Weet je het?", front: esc(v), back: esc(a), page: "8, 10", label: `${v} ${a}` }));
  }
  Vakken.registerModule("wiskunde-2", "m06", {
    id: "wiskunde-2-m06", vak: I.vak, icon: I.icon, theme: I.theme, titel: I.titel, klas: I.klas, bron: I.bron,
    groups: GROUPS.map((g) => ({ id: g.id, short: g.short, titel: g.titel, p: g.p })),
    units: UNITS.map((u) => ({ id: u.id, group: u.group, label: u.label, page: u.page })),
    quick: [], settings: [],
    levels: I.levels, allInfo: I.allInfo,
    statusText: { equiv: "Bijna!" },
    tags: TAGS,
    makeQuiz, countAll, check, conclusions, regen, fromKey,
    kaarten, kaartUnits: KAART_UNITS,
    _UNITS: UNITS,
  });
})();
