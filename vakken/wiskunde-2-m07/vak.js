// ============================================================
// VAK-MODULE – Wiskunde 2de middelbaar, module 7: Methodes om vraagstukken op te lossen (deel 1)
// Vergelijkingen worden gemaakt vanuit een gekozen oplossing (exacte breuken via window.WiskAlg),
// vraagstukken via sjablonen met nieuwe getallen. Typische fouten krijgen een eigen fouttype.
// ============================================================
(function () {
  "use strict";
  const I = Vakken.inhoud("wiskunde-2-m07");
  const { GROUPS, EIGEN, TAGS } = I;
  const A = window.WiskAlg;
  const { Q, qAdd, qMul, qNeg, qIs, qHtml, monoHtml, mkey, parseQ, polyTxt, pConst, checkPoly, mx, HELPERS, preview } = A;

  const qDiv = (a, b) => (b && b.n ? A.qDiv(a, b) : null);
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const nz = (a, b) => { let x; do { x = rnd(a, b); } while (!x); return x; };
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const typed = (level, p = 0.6) => (level === "easy" ? false : level === "hard" || Vakken.vast ? true : Math.random() < p);
  const M = (h) => `<span class="mth">${h}</span>`;
  const qv = (q) => q.n / q.d;
  const LET = ["x", "y", "a", "m", "t", "p", "b", "z"];
  const num = (x) => (typeof x === "number" ? Q(Math.round(x * 1000), 1000) : x);
  const dec = (x) => String(+x.toFixed(4)).replace(".", ",").replace("-", "−");
  const fmt = (n) => (Number.isInteger(n) ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ") : dec(n)).replace("-", "−");

  // willekeurige oplossing
  function rq(level, opts = {}) {
    if (level === "easy" || opts.int) return Q(nz(-12, 12));
    const r = Math.random();
    if (r < 0.5) return Q(nz(-15, 15));
    if (r < 0.8 || opts.noDec) { const d = pick([2, 3, 4, 5, 6, 7]); let n; do { n = nz(-20, 20); } while (A.gcd(n, d) !== 1); return Q(n, d); }
    return Q(nz(-40, 40), pick([4, 10]));
  }
  const decOK = (q) => [1, 2, 4, 5, 10, 20, 25, 50, 100].includes(q.d);
  // term [Q, letter|null] → HTML; zijde = lijst termen
  const tH = (c, v, d) => monoHtml(c, v ? mkey({ [v]: 1 }) : "", d);
  const side = (lst, d) => lst.map(([c, v], j) => { const h = tH(c, v, d); return j === 0 ? h : c.n < 0 ? ` − ${h.slice(1)}` : ` + ${h}`; }).join("");
  const kPar = (k, lst, d) => `${qIs(k, 1) ? "" : qIs(k, -1) ? "−" : qHtml(k, d) + " · "}(${side(lst, d)})`;

  // ---------- antwoord: getal ----------
  function parseNum(g) {
    let s = String(g ?? "").trim().replace(/^[a-z]\s*=\s*/i, "").replace(/\s*(euro|€|km|cm²|cm³|cm|ml|liter|l|gram|g|jaar|keer|stuks?|spelletjes?|leerlingen|jongeren|%)\s*$/i, "").trim();
    if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
    return parseQ(s);
  }
  function numAns(q, target, level, wrongs = [], opts = {}) {
    target = num(target);
    const showQ = (x) => (opts.decimal || decOK(x) ? fmt(qv(x)) : qHtml(x));
    const ws = wrongs.map(([w, tag]) => [num(w), tag]).filter(([w]) => w && Number.isFinite(qv(w)) && !qIs(w, target.n, target.d));
    q.answerShown = q.answerShown || `${M(showQ(target))}${opts.unit ? " " + opts.unit : ""}`;
    if (!typed(level, opts.p ?? 0.6)) {
      const pool = ws.map(([w]) => w).concat([qAdd(target, Q(1)), qNeg(target), qAdd(target, Q(-2)), qMul(target, Q(2))]);
      const seen = [showQ(target)], wr = [];
      for (const w of pool) { const s = showQ(w); if (!seen.includes(s) && !(opts.positive && w.n <= 0)) { seen.push(s); wr.push(w); } }
      const options = shuffle([target, ...wr.slice(0, level === "easy" ? 2 : 3)]).map((w) => ({ v: polyTxt(pConst(w)), html: M(showQ(w)) + (opts.unit ? " " + opts.unit : "") }));
      return Object.assign(q, { mode: "mc", options, answer: polyTxt(pConst(target)), wrongTags: Object.fromEntries(ws.map(([w, t]) => [polyTxt(pConst(w)), t])) });
    }
    return Object.assign(q, {
      mode: "text", short: true, noKeyboard: true, helpers: opts.frac === false ? ["−", ","] : ["−", "/"], unitSuffix: opts.unit || "",
      right: decOK(target) ? dec(qv(target)).replace("−", "-") : polyTxt(pConst(target)),
      chk: (g) => {
        const x = parseNum(g);
        if (!x) return { status: "wrong", tag: "fout", note: "Typ een getal of een breuk, bv. -5/6 of 2,5." };
        if (qIs(x, target.n, target.d) || Math.abs(qv(x) - qv(target)) < 0.005 * Math.max(1, Math.abs(qv(target)) / 100)) return { status: "correct" };
        for (const [w, t] of ws) if (qIs(x, w.n, w.d)) return { status: "wrong", tag: t };
        return { status: "wrong", tag: opts.tag || "fout" };
      },
    });
  }

  const UNITS = [];
  const unit = (u) => { Object.assign(u, I.UNITS[u.id]); UNITS.push(u); return u; };
  const base = (u, o) => Object.assign({ unit: u.id, unitLabel: u.label, group: u.group, page: u.page, rule: u.rule }, o);

  // ---------- A ----------
  unit({
    id: "a_eigenschap", cases: 4, caseNames: ["optellen", "aftrekken", "vermenigvuldigen", "delen"],
    gen(level, c = rnd(0, 3)) {
      const v = pick(LET);
      let e1, e2, uit;
      if (c === 0) { const a = rnd(2, 9), b = nz(-9, 15); e1 = `${side([[Q(1), v], [Q(-a)]])} = ${b}`.replace("-", "−"); e2 = `<i>${v}</i> = ${b + a}`; uit = `in beide leden ${a} optellen`; }
      else if (c === 1) { const a = rnd(2, 9), b = rnd(2, 9), x = nz(-5, 8); e1 = `${side([[Q(a), v], [Q(b)]])} = ${a * x + b}`; e2 = `${tH(Q(a), v)} = ${a * x}`; uit = `in beide leden ${b} aftrekken`; }
      else if (c === 2) { const k = rnd(2, 9), b = nz(-6, 9); e1 = `${tH(Q(1, k), v)} = ${b}`; e2 = `<i>${v}</i> = ${k * b}`; uit = `beide leden vermenigvuldigen met ${k}`; }
      else { const a = nz(-9, 9) * (Math.random() < 0.5 ? 1 : 1), x = nz(-8, 8); const aa = Math.abs(a) === 1 ? a * 7 : a; e1 = `${tH(Q(aa), v)} = ${aa * x}`; e2 = `<i>${v}</i> = ${x}`; uit = `beide leden delen door ${aa}`; }
      const fixM = (s) => s.replace(/(^|[ =(])-(\d)/g, "$1−$2");
      return base(this, { mode: "mc", instruction: "Welke eigenschap van gelijkheden werd toegepast?", prompt: M(fixM(`${e1} &nbsp;⇒&nbsp; ${e2}`)), options: EIGEN.map((o) => ({ v: o, html: o })), answer: EIGEN[c], answerShown: `${EIGEN[c]} (${uit})`, tag: "eigenschap" });
    },
  });
  unit({
    id: "a_controle", cases: 4, caseNames: ["ja", "nee", "ja (met haakjes)", "nee (met haakjes)"],
    gen(level, c = rnd(0, 3)) {
      const v = pick(LET), s = nz(-8, 8), ja = c % 2 === 0, t = ja ? s : pick([-s, s + 1, s - 2].filter((z) => z !== s));
      let html, L, R;
      if (c < 2) { const a = nz(-6, 6), b = nz(-9, 9), cc = nz(-6, 6), d = a * s + b - cc * s; html = `${side([[Q(a), v], [Q(b)]])} = ${side(d ? [[Q(cc), v], [Q(d)]] : [[Q(cc), v]])}`; L = a * t + b; R = cc * t + d; }
      else { const k = nz(-4, 4), q2 = nz(-6, 6), r = k * (s + q2); html = `${kPar(Q(k), [[Q(1), v], [Q(q2)]])} = ${r}`.replace(/= -/, "= −"); L = k * (t + q2); R = r; }
      const ans = L === R ? "ja" : "nee";
      return base(this, { mode: "mc", instruction: `Is ${t < 0 ? "−" + -t : t} een oplossing van deze vergelijking?`, prompt: M(html), options: [{ v: "ja", html: "ja" }, { v: "nee", html: "nee" }], answer: ans,
        answerShown: `${ans}: linkerlid = ${fmt(L)}, rechterlid = ${fmt(R)}`, tag: "fout" });
    },
  });

  // ---------- B ----------
  const sol = (v, x, d) => M(`<i>${v}</i> = ${qHtml(x, d)}`);
  unit({
    id: "b_xa", cases: 4, caseNames: ["x + a = b", "x − a = b", "met breuken", "a + x = b"],
    gen(level, c = rnd(0, 3)) {
      const v = pick(LET), x = c === 2 ? rq(level === "easy" ? "easy" : "hard", { noDec: true }) : rq(level);
      let a = c === 2 && level !== "easy" ? Q(nz(-9, 9), pick([2, 3, 4, 5, 6])) : Q(rnd(1, 15) * (c === 1 ? -1 : 1));
      if (c === 1 && a.n > 0) a = qNeg(a);
      const b = qAdd(x, a), d = c !== 2;
      const lhs = c === 3 ? [[a], [Q(1), v]] : [[Q(1), v], [a]];
      const q = base(this, { instruction: "Los op in ℚ.", prompt: M(`${side(lhs, d)} = ${qHtml(b, d)}`), tag: "teken", answerShown: `${sol(v, x, d)} <small>(in beide leden ${a.n < 0 ? qHtml(qNeg(a), d) + " optellen" : qHtml(a, d) + " aftrekken"})</small>` });
      return numAns(q, x, level, [[qAdd(b, a), "teken"], [qNeg(x), "teken"]], { tag: "teken" });
    },
  });
  unit({
    id: "b_ax", cases: 4, caseNames: ["geheel getal", "negatieve coëfficiënt", "breuk als coëfficiënt", "decimale coëfficiënt"],
    gen(level, c = rnd(0, 3)) {
      const v = pick(LET), x = rq(level);
      let a;
      if (c === 0 || level === "easy") a = Q(rnd(2, 9) * (c === 1 ? -1 : 1));
      else if (c === 1) a = Q(-rnd(2, 9));
      else if (c === 2) { const d = pick([2, 3, 4, 5]); let n; do { n = nz(-9, 9); } while (A.gcd(n, d) !== 1); a = Q(n, d); }
      else a = Q(pick([-75, -25, 25, 5, 2, -2, 75]), pick([100, 10]));
      const b = qMul(a, x);
      const q = base(this, { instruction: "Los op in ℚ.", prompt: M(`${tH(a, v, c === 3)} = ${qHtml(b, c === 3)}`), tag: "delen", answerShown: `${sol(v, x)} <small>(beide leden delen door ${qHtml(a, c === 3)})</small>` });
      return numAns(q, x, level, [[b.n ? qDiv(a, b) : null, "delen"], [qNeg(x), "teken"], [qMul(a, b), "delen"]], { tag: "delen" });
    },
  });
  unit({
    id: "b_axb", cases: 4, caseNames: ["gehele getallen", "breuken", "decimale getallen", "getal vooraan"],
    gen(level, c = rnd(0, 3)) {
      const v = pick(LET), lv = level === "easy" ? "easy" : level;
      let a, b, x, d = true;
      if (c === 0 || level === "easy") { a = Q(nz(-9, 9) || 2); if (qIs(a, 1)) a = Q(3); x = rq(lv, { int: level !== "hard" }); b = Q(nz(-15, 15)); }
      else if (c === 1) { const den = pick([3, 4, 5, 7]); a = Q(nz(-6, 6), den); b = Q(nz(-9, 9), den); x = rq("hard", { noDec: true }); d = false; }
      else if (c === 2) { a = Q(nz(-9, 9) * 2 || 2, 1); b = Q(nz(-9, 9), 10); x = Q(nz(-30, 30), 10); }
      else { a = Q(nz(-9, 9)); if (qIs(a, 1)) a = Q(-2); b = Q(nz(-15, 15)); x = rq(lv, { int: true }); }
      const cc = qAdd(qMul(a, x), b);
      const lhs = c === 3 ? [[b], [a, v]] : [[a, v], [b]];
      const q = base(this, { instruction: "Los op in ℚ.", prompt: M(`${side(lhs, d)} = ${qHtml(cc, d)}`), tag: "teken",
        answerShown: `${sol(v, x, d)} <small>(${tH(a, v, d)} = ${qHtml(qAdd(cc, qNeg(b)), d)} → ${M(`<i>${v}</i> = ${qHtml(x, d)}`)})</small>` });
      return numAns(q, x, level, [[qDiv(qAdd(cc, b), a), "teken"], [qDiv(a, qAdd(cc, qNeg(b))), "delen"], [qMul(qAdd(cc, qNeg(b)), a), "delen"]], { tag: "teken" });
    },
  });
  unit({
    id: "b_beide", cases: 4, caseNames: ["ax + b = cx + d", "met gelijksoortige termen", "onbekende rechts groter", "met breuken"],
    gen(level, c = rnd(0, 3)) {
      const v = pick(LET), x = c === 3 && level !== "easy" ? rq("hard", { noDec: true }) : Q(nz(-9, 9));
      let a, cc; do { a = nz(-9, 9); cc = nz(-9, 9); } while (a === cc);
      const b = Q(nz(-15, 15)), dd = qAdd(qAdd(qMul(Q(a), x), b), qNeg(qMul(Q(cc), x)));
      let html;
      if (c === 1) { const a1 = nz(-9, 12), q1 = nz(-15, 15); html = `${side([[Q(a1), v], [Q(q1)], [Q(a - a1), v], [qAdd(b, Q(-q1))]].filter(([z]) => z.n))} = ${side(dd.n ? [[Q(cc), v], [dd]] : [[Q(cc), v]])}`; }
      else if (c === 2) html = `${side([[b], [Q(a), v]])} = ${side(dd.n ? [[dd], [Q(cc), v]] : [[Q(cc), v]])}`;
      else html = `${side([[Q(a), v], [b]])} = ${side(dd.n ? [[Q(cc), v], [dd]] : [[Q(cc), v]])}`;
      const q = base(this, { instruction: "Los op in ℚ.", prompt: M(html), tag: "teken",
        answerShown: `${sol(v, x)} <small>(${M(`${tH(Q(a - cc), v)} = ${qHtml(qAdd(dd, qNeg(b)))}`)})</small>` });
      return numAns(q, x, level, [[a + cc ? qDiv(qAdd(dd, qNeg(b)), Q(a + cc)) : null, "teken"], [qDiv(qAdd(dd, b), Q(a - cc)), "teken"], [qNeg(x), "teken"]], { tag: "teken" });
    },
  });
  unit({
    id: "b_haakjes", cases: 4, caseNames: ["k(px + q) = r", "k(px + q) + sx = r", "k(px + q) = m(x + n)", "ax + b = k(px + q) + sx"],
    gen(level, c = rnd(0, 3)) {
      const v = pick(LET);
      for (let t = 0; t < 200; t++) {
        const x = Q(nz(-9, 9)), k = nz(-5, 5) || 2, p = nz(-4, 4), q2 = nz(-8, 8), kk = Math.abs(k) === 1 ? 3 * k : k;
        const L0 = qMul(Q(kk), qAdd(qMul(Q(p), x), Q(q2))); // k(px + q) in x
        let html, wrong;
        const kpq = kPar(Q(kk), [[Q(p), v], [Q(q2)]]);
        if (c === 0) { html = `${kpq} = ${qHtml(L0)}`; wrong = qDiv(qAdd(L0, Q(-q2)), Q(kk * p)); }
        else if (c === 1) { const s = nz(-6, 6); if (kk * p + s === 0) continue; const r = qAdd(L0, qMul(Q(s), x)); html = `${kpq} ${s < 0 ? "−" : "+"} ${tH(Q(Math.abs(s)), v)} = ${qHtml(r)}`; wrong = qDiv(qAdd(r, Q(-q2)), Q(kk * p + s)); }
        else if (c === 2) { const m = nz(-5, 5); const n = qAdd(qDiv(L0, Q(m)), qNeg(x)); if (n.d !== 1 || !n.n || kk * p === m) continue; html = `${kpq} = ${kPar(Q(m), [[Q(1), v], [n]])}`; wrong = qDiv(qAdd(qMul(Q(m), n), Q(-q2)), Q(kk * p - m)); }
        else { const s = nz(-5, 5), a = nz(-8, 8); if (a === kk * p + s) continue; const b = qAdd(qAdd(L0, qMul(Q(s), x)), qNeg(qMul(Q(a), x))); html = `${side([[Q(a), v], [b]].filter(([z]) => z.n))} = ${kpq} ${s < 0 ? "−" : "+"} ${tH(Q(Math.abs(s)), v)}`; wrong = qDiv(qAdd(Q(q2), qNeg(b)), Q(a - kk * p - s)); }
        const q = base(this, { instruction: "Los op in ℚ.", prompt: M(html), tag: "haakjes", answerShown: `${sol(v, x)} <small>(werk eerst de haakjes weg: ${M(`${qHtml(Q(kk))} · ${tH(Q(p), v)} ${kk * q2 < 0 ? "−" : "+"} ${Math.abs(kk * q2)}`)})</small>` });
        return numAns(q, x, level, [[wrong, "haakjes"], [qNeg(x), "teken"]], { tag: "haakjes" });
      }
    },
  });

  // ---------- C ----------
  const ZIN = [
    (n) => [`Vermeerder a met ${n}.`, `a+${n}`, [`${n}a`, `a-${n}`]],
    () => ["De helft van b.", "{b/2}", ["2b", "b-2"]],
    (n) => [`Het product van −${n} en c.`, `-${n}c`, [`-${n}+c`, `c-${n}`]],
    (n) => [`Verminder d met ${n}.`, `d-${n}`, [`${n}-d`, `-${n}d`]],
    (n, k) => [`Het ${["", "", "dubbel", "drievoud", "viervoud", "vijfvoud"][k]} van e.`, `${k}e`, [`e+${k}`, `e^${k}`]],
    (n) => [`Het quotiënt van f met −${n}.`, `{-f/${n}}`, [`-${n}f`, `f-${n}`]],
    (n) => [`${n} minder dan het dubbel van g.`, `2g-${n}`, [`${n}-2g`, `2*(g-${n})`]],
    (n) => [`Vermeerder ${n} met h.`, `${n}+h`, [`${n}h`, `h-${n}`]],
    (n) => [`${n} meer dan de helft van i.`, `{i/2}+${n}`, [`{(i+${n})/2}`, `2i+${n}`]],
    (n, k) => [`${n} meer dan het product van j en ${k}.`, `${k}j+${n}`, [`${k}*(j+${n})`, `${n}j+${k}`]],
  ];
  const toParse = (s) => s.replace(/\{([^{}]+)\/([^{}]+)\}/g, "($1)/($2)");
  unit({
    id: "c_vertaal", cases: ZIN.length,
    gen(level, c = rnd(0, ZIN.length - 1)) {
      let n = rnd(2, 12), k = rnd(2, 5); if (n === k) n++; const [t, r, w0] = ZIN[c](n, k), w = [...new Set(w0)].filter((o) => o !== r);
      const doel = A.parse(toParse(r)).p;
      const q = base(this, { instruction: "Vertaal in symbolen.", prompt: esc(t), answerShown: M(mx(r)), tag: "vertalen", itemLabel: t });
      if (!typed(level, 0.5)) return Object.assign(q, { mode: "mc", options: shuffle([r, ...w]).map((o) => ({ v: o, html: M(mx(o)) })), answer: r });
      return Object.assign(q, { mode: "text", short: true, noKeyboard: true, helpers: HELPERS, preview, right: polyTxt(doel), chk: (g, lv) => checkPoly(g, doel, "any", lv, { tag: "vertalen" }) });
    },
  });
  const VGL = [
    () => { const k = rnd(2, 5), n = nz(-20, 30); return [`Het ${["", "", "dubbel", "drievoud", "viervoud", "vijfvoud"][k]} van een getal is gelijk aan ${String(n).replace("-", "−")}.`, `${k}x=${n}`, [`x+${k}=${n}`, `{x/${k}}=${n}`, `${k}+x=${n}`]]; },
    () => { const n = rnd(2, 9), m = nz(-12, 12); return [`${n} minder dan de helft van een getal is ${String(m).replace("-", "−")}.`, `{x/2}-${n}=${m}`, [`${n}-{x/2}=${m}`, `{(x-${n})/2}=${m}`, `2x-${n}=${m}`]]; },
    () => { const a = rnd(2, 9), b = -rnd(2, 5), c = nz(-20, 20); return [`Vermenigvuldig de som van ${a} en x met −${-b} en je verkrijgt ${String(c).replace("-", "−")}.`, `${b}*(${a}+x)=${c}`, [`${a}+x*(${b})=${c}`, `${b}*${a}+x=${c}`, `(${a}+${b})*x=${c}`]]; },
    () => { const n = rnd(10, 40), m = rnd(2, 9); return [`${n} bij mijn leeftijd optellen is hetzelfde als ${m} minder dan het dubbel van mijn leeftijd.`, `x+${n}=2x-${m}`, [`x+${n}=${m}-2x`, `x+${n}=2*(x-${m})`, `${n}x=2x-${m}`]]; },
    () => { const n = 5 * rnd(3, 20); return [`Het dubbel van een getal vermeerderd met het drievoud van dat getal is ${n}.`, `2x+3x=${n}`, [`2x*3x=${n}`, `2*(x+3)=${n}`, `2+3x=${n}`]]; },
    () => { const n = rnd(2, 15), s = rnd(20, 80); return [`Een getal is ${n} groter dan een ander getal. Hun som is ${s}.`, `x+(x+${n})=${s}`, [`x+${n}=${s}`, `x+${n}x=${s}`, `x*(x+${n})=${s}`]]; },
  ];
  unit({
    id: "c_vergelijking", cases: VGL.length, caseNames: ["k-voud", "minder dan de helft", "som maal getal", "leeftijd", "dubbel + drievoud", "som van twee getallen"],
    gen(level, c = rnd(0, VGL.length - 1)) {
      const [t, r, w] = VGL[c]();
      const fix = (s) => s.replace(/-(\d)/g, "-$1");
      return base(this, { mode: "mc", instruction: "Welke vergelijking hoort bij de opgave? (x is het onbekende getal)", prompt: esc(t), options: shuffle([r, ...w.slice(0, level === "easy" ? 2 : 3)]).map((o) => ({ v: o, html: M(mx(fix(o))) })), answer: r, answerShown: M(mx(r)), tag: "vergelijking", itemLabel: t });
    },
  });
  const ROL = [["een moeder", "haar dochter"], ["een vader", "zijn zoon"], ["een oma", "haar kleinkind"]];
  const VS = [
    () => { const x = rnd(5, 40), d = rnd(3, 20), S = 2 * (x + d) + x; return { t: `Een getal is ${d} groter dan een ander getal. Wanneer je het dubbel van het grootste getal optelt bij het kleinste, verkrijg je ${S}. Wat is het grootste getal?`, a: x + d, eq: `2*(x+${d})+x=${S}`, u: `x = ${x} (kleinste), grootste = ${x + d}`, wr: [[x, "vergelijking"]] }; },
    () => { const p = rnd(300, 1500) / 100, d = rnd(1, 6), T = +(2 * p + d).toFixed(2); return { t: `Iemand heeft twee abonnementen en betaalt daarvoor samen ${dec(T)} euro per maand. Het ene abonnement is ${d} euro duurder dan het andere. Hoeveel kost het duurste abonnement?`, a: +(p + d).toFixed(2), eq: `x+(x+${d})=${dec(T)}`, u: `x = ${dec(p)} (goedkoopste), duurste = ${dec(p + d)} euro`, unit: "euro", wr: [[p, "vergelijking"], [(T - d) / 2 + 2 * d, "vergelijking"]] }; },
    () => { const V = pick([10, 12.5, 15]), p = pick([1.5, 2, 2.5, 3]), k = rnd(5, 30), B = +(V + p * k).toFixed(2); return { t: `Een taxi rekent een vast bedrag van ${dec(V)} euro, inclusief de eerste 2 kilometer. Voor elke extra kilometer betaal je ${dec(p)} euro. Een rit kost ${dec(B)} euro. Hoeveel kilometer werd er gereden?`, a: k + 2, eq: `${dec(V)}+${dec(p)}*(x-2)=${dec(B)}`, u: `x = ${k + 2} km`, unit: "km", wr: [[k, "vergelijking"], [B / p, "vergelijking"]] }; },
    () => { for (;;) { const a = rnd(1, 12), P = a + rnd(24, 36), k = pick([2, 3]), n = (P - k * a) / (k - 1); if (Number.isInteger(n) && n >= 1 && n <= 40) { const [o, kd] = pick(ROL); return { t: `${o[0].toUpperCase() + o.slice(1)} en ${kd} zijn samen ${P + a} jaar. ${kd[0].toUpperCase() + kd.slice(1)} is nu ${a} jaar. Na hoeveel jaar is ${o} ${k === 2 ? "twee" : "drie"} keer zo oud als ${kd}?`, a: n, eq: `${k}*(${a}+x)=${P}+x`, u: `x = ${n} jaar`, unit: "jaar", wr: [[P - k * a, "vergelijking"]] }; } } },
    () => { const b = rnd(3, 25), d = rnd(2, 12), O = 2 * (2 * b + d); return { t: `Een rechthoek heeft een omtrek van ${O} cm. De lengte is ${d} cm langer dan de breedte. Hoe lang is de rechthoek?`, a: b + d, eq: `2*(x+x+${d})=${O}`, u: `breedte x = ${b} cm, lengte = ${b + d} cm`, unit: "cm", wr: [[b, "vergelijking"], [O / 2 - d, "vergelijking"]] }; },
    () => { const a = rnd(1, 5), b = rnd(2, 6), n = rnd(10, 40), N = a + b * (n - 1); return { t: `In een patroon is het aantal stippen in figuur n gelijk aan ${a} + ${b} · (n − 1). In welke figuur zijn er ${N} stippen?`, a: n, eq: `${a}+${b}*(n-1)=${N}`, u: `n = ${n}`, wr: [[n - 1, "vergelijking"], [(N - a) / b, "vergelijking"]] }; },
    () => { const p = rnd(8, 15), v = rnd(10, 25), n = rnd(20, 60), T = p * n + v; return { t: `Een jeugdbeweging bestelt T-shirts. Eén T-shirt kost ${p} euro en de verzending kost in totaal ${v} euro. Het totale bedrag is ${T} euro. Hoeveel T-shirts werden er besteld?`, a: n, eq: `${p}x+${v}=${T}`, u: `x = ${n}`, wr: [[(T + v) / p, "teken"]] }; },
    () => { const h = rnd(40, 120), d = rnd(5, 60), k = pick([2, 3]), X = k * (h + d); return { t: `Leerling A verdient per week ${d} euro meer dan leerling B. Leerling C verdient ${k === 2 ? "twee" : "drie"} keer zoveel als A. C verdient ${X} euro per week. Hoeveel verdient B per week?`, a: h, eq: `${k}*(x+${d})=${X}`, u: `x = ${h} euro`, unit: "euro", wr: [[h + d, "vergelijking"], [X / k + d, "teken"]] }; },
    () => { for (;;) { const w = rnd(1, 4), d = rnd(1, 3), b = rnd(2, 8), a = (b * (w + d)) / w; if (Number.isInteger(a) && a > b && a <= 20) return { t: `In een pretpark kost een smoothie ${d} euro meer dan een flesje water. ${a} flesjes water kosten evenveel als ${b} smoothies. Hoeveel kost een smoothie?`, a: w + d, eq: `${a}x=${b}*(x+${d})`, u: `water x = ${w} euro, smoothie = ${w + d} euro`, unit: "euro", wr: [[w, "vergelijking"]] }; } },
    () => { const s = pick([2, 2.5, 3]), p = pick([4, 5, 6, 7.5]), n = rnd(2, 6), B = 2 * s + 2 * p * n; return { t: `Twee vriendinnen krijgen samen ${dec(B)} euro om te gaan bowlen. Schoenen huren kost ${dec(s)} euro per persoon en een spelletje kost ${dec(p)} euro per persoon. Hoeveel spelletjes kunnen ze samen spelen?`, a: n, eq: `2*${dec(s)}+2*${dec(p)}*x=${dec(B)}`, u: `x = ${n}`, wr: [[(B - 2 * s) / p, "vergelijking"], [(B - s) / (2 * p), "vergelijking"]] }; },
  ];
  unit({
    id: "c_vraagstuk", cases: VS.length, caseNames: ["twee getallen", "abonnementen", "taxi", "leeftijden", "omtrek rechthoek", "patroon", "bestelling", "weekloon", "prijzen vergelijken", "budget"],
    gen(level, c = rnd(0, VS.length - 1)) {
      const v = VS[c]();
      const q = base(this, { instruction: "Los op met een vergelijking.", prompt: esc(v.t), tag: "vergelijking", itemLabel: v.t.slice(0, 70),
        answerShown: `${M(fmt(v.a))}${v.unit ? " " + v.unit : ""} <small>(vergelijking: ${M(mx(v.eq))} → ${esc(v.u)})</small>` });
      return numAns(q, v.a, level, v.wr || [], { unit: v.unit, tag: "vergelijking", positive: true, decimal: true, frac: false, p: 0.7 });
    },
  });

  // ---------- D ----------
  const PR = [
    () => { const p = pick([4, 5, 8, 10, 12, 15, 20, 25]), x = rnd(10, 200) * 100, y = (p * x) / 100; return { t: `In een regenput zit nog ${fmt(y)} liter water. Dat is ${p} % van de maximale inhoud. Hoeveel liter kan er in de regenput?`, a: x, unit: "liter", u: `${p}/100 · x = ${fmt(y)} → x = ${fmt(x)}`, wr: [[(y * p) / 100, "procent"], [y * (1 + p / 100), "procent"]] }; },
    () => { const x = pick([20, 25, 40, 50, 80, 200, 400]), p = pick([5, 10, 20, 25, 30, 40, 60, 75]), y = (p * x) / 100; if (!Number.isInteger(y)) return null; return { t: `Van de ${x} leerlingen komen er ${y} met de fiets naar school. Hoeveel procent is dat?`, a: p, unit: "%", u: `x/100 · ${x} = ${y} → x = ${p}`, wr: [[x / y, "procent"]] }; },
    () => { const p = pick([10, 20, 25, 30, 50]), o = rnd(2, 9) * 100, N = (o * (100 + p)) / 100; return { t: `Op een verpakking staat ‘${p} % extra’. De verpakking bevat nu ${N} gram. Hoeveel gram bevatte de oude verpakking?`, a: o, unit: "gram", u: `${dec((100 + p) / 100)} · x = ${N} → x = ${o}`, wr: [[(N * (100 - p)) / 100, "procent"], [N - p, "procent"]] }; },
    () => { const p = pick([10, 20, 25, 30, 40, 50]), o = rnd(2, 30) * 10, N = (o * (100 - p)) / 100; return { t: `Na ${p} % korting betaal je ${dec(N)} euro. Wat was de oorspronkelijke prijs?`, a: o, unit: "euro", u: `${dec((100 - p) / 100)} · x = ${dec(N)} → x = ${o}`, wr: [[(N * (100 + p)) / 100, "procent"], [N + p, "procent"]] }; },
    () => { const p = pick([2, 3, 6, 12]), w = rnd(150, 450) * 1000, B = (p * w) / 100; return { t: `Bij de aankoop van een woning betaal je ${p} % registratiebelasting. Dat is ${fmt(B)} euro. Wat is de waarde van de woning?`, a: w, unit: "euro", u: `${p}/100 · x = ${fmt(B)} → x = ${fmt(w)}`, wr: [[(B * p) / 100, "procent"], [B * p, "procent"]] }; },
    () => { const T = rnd(4, 20) * 100, p = pick([10, 20, 25, 40]), q = pick([5, 15, 30, 35, 50].filter((z) => z !== p)), n = (T * p) / 100; return { t: `In een cirkeldiagram over een bevraging zie je dat ${p} % van de jongeren, dat zijn ${n} jongeren, minder dan 10 euro per maand uitgeeft. Hoeveel jongeren zitten in de groep van ${q} %?`, a: (T * q) / 100, u: `${p}/100 · x = ${n} → x = ${T} jongeren in totaal → ${q} % = ${(T * q) / 100}`, wr: [[T, "procent"], [(n * q) / 100, "procent"]] }; },
  ];
  unit({
    id: "d_procent", cases: PR.length, caseNames: ["deel gegeven, geheel gevraagd", "welk percentage", "% extra", "korting", "belasting", "cirkeldiagram"],
    gen(level, c = rnd(0, PR.length - 1)) {
      let v; for (let t = 0; t < 50 && !v; t++) v = PR[c]();
      const q = base(this, { instruction: "Los op met een vergelijking.", prompt: esc(v.t), tag: "procent", itemLabel: v.t.slice(0, 70), answerShown: `${M(fmt(v.a))}${v.unit && v.unit !== "%" ? " " + v.unit : v.unit || ""} <small>(${esc(v.u)})</small>` });
      return numAns(q, v.a, level, v.wr, { unit: v.unit, tag: "procent", positive: true, decimal: true, frac: false, p: 0.7 });
    },
  });
  const FO = [
    () => { const D = rnd(4, 20), d = rnd(4, 30) / 2, Ar = (D * d) / 2; return { t: `Een ruit heeft een oppervlakte van ${dec(Ar)} cm². De grote diagonaal is ${D} cm. Hoe lang is de kleine diagonaal?`, a: d, unit: "cm", u: `${dec(Ar)} = ${D} · d : 2 → d = ${dec(d)}`, wr: [[Ar / D, "formule"], [(Ar * D) / 2, "formule"]] }; },
    () => { const l = rnd(3, 15), b = rnd(2, 10), h = rnd(2, 12), V = l * b * h; return { t: `Het volume van een balk met lengte ${l} cm en breedte ${b} cm bedraagt ${V} cm³. Bepaal de hoogte.`, a: h, unit: "cm", u: `${l} · ${b} · h = ${V} → h = ${h}`, wr: [[V - l - b, "formule"], [V / l, "formule"]] }; },
    () => { const l = rnd(5, 30), b = rnd(2, l - 1), O = 2 * (l + b); return { t: `Een rechthoek heeft een omtrek van ${O} cm en een lengte van ${l} cm. Hoe breed is de rechthoek?`, a: b, unit: "cm", u: `2 · (${l} + b) = ${O} → b = ${b}`, wr: [[O - l, "formule"], [O / 2, "formule"]] }; },
    () => { const bs = rnd(3, 20), h = rnd(2, 15), Ar = (bs * h) / 2; return { t: `Een driehoek heeft een oppervlakte van ${dec(Ar)} cm² en een basis van ${bs} cm. Hoe groot is de hoogte?`, a: h, unit: "cm", u: `${bs} · h : 2 = ${dec(Ar)} → h = ${h}`, wr: [[Ar / bs, "formule"]] }; },
    () => { const B = rnd(6, 20), b = rnd(2, B - 2), h = rnd(2, 12), Ar = ((B + b) * h) / 2; return { t: `Een trapezium heeft een oppervlakte van ${dec(Ar)} cm². De grote basis is ${B} cm, de kleine basis ${b} cm. Bepaal de hoogte.`, a: h, unit: "cm", u: `(${B} + ${b}) · h : 2 = ${dec(Ar)} → h = ${h}`, wr: [[Ar / (B + b), "formule"]] }; },
    () => { const v = pick([40, 50, 60, 80, 90, 120]), t = pick([0.5, 1.5, 2, 2.5, 3, 4]), s = v * t; return { t: `Een auto rijdt gemiddeld ${v} km/h en legt ${dec(s)} km af. Hoeveel uur was hij onderweg? (afstand = snelheid · tijd)`, a: t, unit: "uur", u: `${v} · t = ${dec(s)} → t = ${dec(t)}`, wr: [[v / s, "formule"], [s * v, "formule"]] }; },
  ];
  unit({
    id: "d_formule", cases: FO.length, caseNames: ["ruit", "balk", "omtrek rechthoek", "driehoek", "trapezium", "snelheid"],
    gen(level, c = rnd(0, FO.length - 1)) {
      const v = FO[c]();
      const q = base(this, { instruction: "Vul de formule in en los op.", prompt: esc(v.t), tag: "formule", itemLabel: v.t.slice(0, 70), answerShown: `${M(fmt(v.a))} ${v.unit} <small>(${esc(v.u)})</small>` });
      return numAns(q, v.a, level, v.wr, { unit: v.unit, tag: "formule", positive: true, decimal: true, frac: false, p: 0.7 });
    },
  });
  const BR = [
    () => { for (;;) { const k = pick([3, 4, 5]), p = pick([10, 20, 25, 50]), f = 1 - 1 / k - p / 100; if (f <= 0.1) continue; const x = 100 * k * rnd(1, 4), m = Math.round(x * f); if (Math.abs(x * f - m) > 1e-9 || x > 2000) continue; return { t: `Iemand vertrekt met een volle drinkfles. Eerst drinkt hij ${k === 3 ? "een derde" : k === 4 ? "een vierde" : "een vijfde"} van de fles leeg, daarna nog ${m} ml. Nu is de fles nog voor ${p} % gevuld. Hoeveel ml kan er in de fles?`, a: x, unit: "ml", u: `x − x/${k} − ${m} = ${dec(p / 100)}x → x = ${x}`, wr: [[m * k, "vergelijking"]] }; } },
    () => { const a = rnd(1, 5), b = rnd(1, 5), k = rnd(5, 40), B = (a + b) * k; return { t: `Twee broers verdelen ${B} euro in de verhouding ${a} : ${b}. Hoeveel krijgt de eerste broer?`, a: a * k, unit: "euro", u: `${a}x + ${b}x = ${B} → x = ${k} → ${a} · ${k} = ${a * k}`, wr: [[B / a, "vergelijking"], [b * k, "vergelijking"]] }; },
    () => { for (;;) { const [p, q] = shuffle([2, 3, 4, 5, 6]).slice(0, 2), f = 1 - 1 / p - 1 / q; if (f <= 0) continue; const L = (p * q) / A.gcd(p, q), x = L * rnd(2, 8), n = x * f; if (!Number.isInteger(n) || x > 400) continue; const nm = (z) => ["", "", "de helft", "een derde", "een vierde", "een vijfde", "een zesde"][z]; return { t: `Van alle leerlingen komt ${nm(p)} met de bus en ${nm(q)} met de fiets. De overige ${n} leerlingen komen te voet. Hoeveel leerlingen zijn er?`, a: x, u: `x/${p} + x/${q} + ${n} = x → x = ${x}`, wr: [[n * (p + q), "vergelijking"]] }; } },
  ];
  unit({
    id: "d_breuk", cases: BR.length, caseNames: ["drinkfles", "verhouding", "delen van een groep"],
    gen(level, c = rnd(0, BR.length - 1)) {
      const v = BR[c]();
      const q = base(this, { instruction: "Los op met een vergelijking.", prompt: esc(v.t), tag: "vergelijking", itemLabel: v.t.slice(0, 70), answerShown: `${M(fmt(v.a))}${v.unit ? " " + v.unit : ""} <small>(${esc(v.u)})</small>` });
      return numAns(q, v.a, level, v.wr, { unit: v.unit, tag: "vergelijking", positive: true, decimal: true, frac: false, p: 0.7 });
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
  Vakken.registerModule("wiskunde-2", "m07", {
    id: "wiskunde-2-m07", vak: I.vak, icon: I.icon, theme: I.theme, titel: I.titel, klas: I.klas, bron: I.bron,
    groups: GROUPS.map((g) => ({ id: g.id, short: g.short, titel: g.titel, p: g.p })),
    units: UNITS.map((u) => ({ id: u.id, group: u.group, label: u.label, page: u.page })),
    quick: [], settings: [],
    levels: I.levels, allInfo: I.allInfo, tags: TAGS,
    makeQuiz, countAll, check, conclusions, regen, fromKey,
    _UNITS: UNITS, _parseNum: parseNum,
  });
})();
