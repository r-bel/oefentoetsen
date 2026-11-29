// ============================================================
// VAK-MODULE – Wiskunde 2de middelbaar, module 2: Algebraïsche uitdrukkingen
// Een kleine veeltermrekenaar (exacte breuken) controleert elk antwoord:
//   - waarde gelijk? (zelfde veelterm)  - vorm: herleid, afspraken (coëfficiënt vooraan, alfabetisch …)
// Elk onderdeel = unit({ id, cases, gen(level, c) }); sleutel "id:c".
// ============================================================
(function () {
  "use strict";
  const I = Vakken.inhoud("wiskunde-2-m02");
  const { GROUPS, BEGRIPPEN, WOORDEN, PATRONEN, SITUATIES, FORMULES, GELIJK, TAGS } = I;

  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const uniqBy = (arr, k) => { const s = new Set(); return arr.filter((x) => { const v = k(x); if (s.has(v)) return false; s.add(v); return true; }); };
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const typed = (level, p = 0.6) => (level === "easy" ? false : level === "hard" || Vakken.vast ? true : Math.random() < p);
  const nz = (a, b) => { let x; do { x = rnd(a, b); } while (!x); return x; };

  // ---------- breuken ----------
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const Q = (n, d = 1) => { if (!d) throw new Error("deling door 0"); if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g }; };
  const qAdd = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d), qMul = (a, b) => Q(a.n * b.n, a.d * b.d), qNeg = (a) => Q(-a.n, a.d);
  const qDiv = (a, b) => Q(a.n * b.d, a.d * b.n);
  const qDec = (s) => { const [i, f = ""] = String(s).split("."); return Q(+(i + f), 10 ** f.length); };
  const qIs = (a, n, d = 1) => a.n * d === n * a.d;

  // ---------- veeltermen: Map lettergedeelte → coëfficiënt ----------
  // lettergedeelte als sleutel: "a1b2" (alfabetisch), "" = constante
  const mkey = (vars) => Object.keys(vars).filter((k) => vars[k]).sort().map((k) => k + vars[k]).join("");
  const unkey = (k) => { const v = {}; (k.match(/[a-z]\d+/g) || []).forEach((t) => (v[t[0]] = +t.slice(1))); return v; };
  const P = (terms) => { const m = new Map(); terms.forEach(([c, vars]) => { const k = mkey(vars || {}); m.set(k, qAdd(m.get(k) || Q(0), c)); }); [...m.keys()].forEach((k) => { if (m.get(k).n === 0) m.delete(k); }); return m; };
  const pAdd = (a, b, s = 1) => { const m = new Map(a); b.forEach((c, k) => { const r = qAdd(m.get(k) || Q(0), s > 0 ? c : qNeg(c)); if (r.n) m.set(k, r); else m.delete(k); }); return m; };
  const pMul = (a, b) => { const t = []; a.forEach((ca, ka) => b.forEach((cb, kb) => { const v = unkey(ka); Object.entries(unkey(kb)).forEach(([x, e]) => (v[x] = (v[x] || 0) + e)); t.push([qMul(ca, cb), v]); })); return P(t); };
  const pConst = (q) => P([[q, {}]]);
  const pIsConst = (p) => [...p.keys()].every((k) => k === "");
  const pVal = (p) => p.get("") || Q(0);
  const pEq = (a, b) => a.size === b.size && [...a].every(([k, c]) => b.has(k) && qIs(b.get(k), c.n, c.d));
  const deg = (k) => (k.match(/\d+/g) || []).reduce((s, x) => s + +x, 0);
  const degIn = (p, x) => Math.max(0, ...[...p.keys()].map((k) => unkey(k)[x] || 0));
  const sortKeys = (p) => [...p.keys()].sort((a, b) => deg(b) - deg(a) || (a < b ? -1 : 1));

  // ---------- invoer lezen ----------
  const SUP = { "⁰": "0", "¹": "1", "²": "2", "³": "3", "⁴": "4", "⁵": "5", "⁶": "6", "⁷": "7", "⁸": "8", "⁹": "9" };
  function tokenize(s) {
    s = String(s ?? "").replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => "^" + [...m].map((c) => SUP[c]).join("")).replace(/[−–]/g, "-").replace(/[·×*]/g, "*").replace(/:/g, "/").replace(/\s+/g, "").toLowerCase();
    const T = []; let i = 0;
    while (i < s.length) {
      const ch = s[i];
      const m = /^\d+([.,]\d+)?/.exec(s.slice(i));
      if (m) { T.push({ k: "num", v: m[0].replace(",", ".") }); i += m[0].length; continue; }
      if (/[a-z]/.test(ch)) { T.push({ k: "var", v: ch }); i++; continue; }
      if ("+-*/^()".includes(ch)) { T.push({ k: ch }); i++; continue; }
      throw new Error("teken " + ch);
    }
    return T;
  }
  // geeft { p: veelterm, paren: haakjes gebruikt?, termen: [veelterm per term bovenaan] }
  function parse(s) {
    const T = tokenize(s); let i = 0, paren = false;
    const peek = () => T[i], eat = (k) => { if (!T[i] || T[i].k !== k) throw new Error("verwacht " + k); return T[i++]; };
    function expr(top) {
      const termen = [];
      let p = null;
      let sign = 1;
      if (peek() && (peek().k === "+" || peek().k === "-")) { sign = peek().k === "-" ? -1 : 1; i++; }
      for (;;) {
        let t = term();
        if (sign < 0) t = pMul(t, pConst(Q(-1)));
        termen.push(t);
        p = p ? pAdd(p, t) : t;
        if (peek() && (peek().k === "+" || peek().k === "-")) { sign = peek().k === "-" ? -1 : 1; i++; continue; }
        break;
      }
      return top ? { p, termen } : p;
    }
    function term() {
      let p = unary();
      for (;;) {
        const t = peek();
        if (!t) break;
        if (t.k === "*") { i++; p = pMul(p, unary()); continue; }
        if (t.k === "/") { i++; const d = unary(); if (!pIsConst(d) || pVal(d).n === 0) throw new Error("delen door letter"); p = pMul(p, pConst(qDiv(Q(1), pVal(d)))); continue; }
        if (t.k === "num" || t.k === "var" || t.k === "(") { p = pMul(p, power()); continue; }
        break;
      }
      return p;
    }
    function unary() { if (peek() && peek().k === "-") { i++; return pMul(unary(), pConst(Q(-1))); } if (peek() && peek().k === "+") { i++; return unary(); } return power(); }
    function power() {
      let b = atom();
      if (peek() && peek().k === "^") {
        i++; const e = eat("num"); const n = +e.v;
        if (!Number.isInteger(n) || n > 12) throw new Error("exponent");
        let r = pConst(Q(1)); for (let k = 0; k < n; k++) r = pMul(r, b); b = r;
      }
      return b;
    }
    function atom() {
      const t = peek();
      if (!t) throw new Error("einde");
      if (t.k === "num") { i++; return pConst(qDec(t.v)); }
      if (t.k === "var") { i++; return P([[Q(1), { [t.v]: 1 }]]); }
      if (t.k === "(") { i++; paren = true; const r = expr(false); eat(")"); return r; }
      throw new Error("onverwacht " + t.k);
    }
    const r = expr(true);
    if (i < T.length) throw new Error("rest");
    return { p: r.p, paren, termen: r.termen };
  }
  const tryParse = (s) => { try { return parse(s); } catch (e) { return null; } };
  const isMono = (p) => p.size <= 1;
  // herleid = geen haakjes, elke term één eenterm, geen twee gelijksoortige
  const herleid = (r) => !r.paren && r.termen.every(isMono) && new Set(r.termen.map((t) => [...t.keys()][0] ?? "0")).size === r.termen.length && r.termen.every((t) => t.size === 1 || r.termen.length === 1);

  // ---------- weergave ----------
  const F = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
  const decOK = (q) => [1, 2, 4, 5, 10, 20, 25, 50, 100].includes(q.d);
  function qHtml(q, dec) {
    const neg = q.n < 0, n = Math.abs(q.n);
    let s;
    if (q.d === 1) s = String(n);
    else if (dec && decOK(q)) s = String(+(n / q.d).toFixed(4)).replace(".", ",");
    else s = F(n, q.d);
    return (neg ? "−" : "") + s;
  }
  const lettHtml = (k) => Object.entries(unkey(k)).map(([x, e]) => `<i>${x}</i>${e > 1 ? `<sup>${e}</sup>` : ""}`).join("");
  function monoHtml(c, k, dec) {
    if (!k) return qHtml(c, dec);
    if (qIs(c, 1)) return lettHtml(k);
    if (qIs(c, -1)) return "−" + lettHtml(k);
    return qHtml(c, dec) + lettHtml(k);
  }
  function polyHtml(p, dec, order) {
    const ks = order || sortKeys(p);
    if (!ks.length) return "0";
    return ks.map((k, j) => { const c = p.get(k); const h = monoHtml(c, k, dec); return j === 0 ? h : c.n < 0 ? ` − ${h.slice(1)}` : ` + ${h}`; }).join("");
  }
  // korte notatie (x^2, {2/3}, *) → HTML (voor opgaven)
  function mx(s) {
    s = String(s); let out = "", i = 0;
    while (i < s.length) {
      const ch = s[i];
      if (ch === "{") { let d = 1, j = i + 1; while (j < s.length && d) { if (s[j] === "{") d++; if (s[j] === "}") d--; j++; } const inner = s.slice(i + 1, j - 1), k = inner.lastIndexOf("/"); let num = inner.slice(0, k), neg = false; if (/^-\d+$/.test(num)) { neg = true; num = num.slice(1); } out += (neg ? "−" : "") + F(mx(num), mx(inner.slice(k + 1))); i = j; continue; }
      if (ch === "^") { const m = /^\^(\d+)/.exec(s.slice(i)); out += `<sup>${m ? m[1] : ""}</sup>`; i += m ? m[0].length : 1; continue; }
      if (/[a-z]/.test(ch)) { out += `<i>${ch}</i>`; i++; continue; }
      if (ch === "*") { out += " · "; i++; continue; }
      if (ch === "+" || ch === "=") { out += ` ${ch} `; i++; continue; }
      if (ch === "-") { const prev = s.slice(0, i).trim().slice(-1); out += !prev || "(=*{".includes(prev) ? "−" : " − "; i++; continue; }
      if (ch === ".") { out += ","; i++; continue; }
      out += ch; i++;
    }
    return out;
  }
  // veelterm → invoer-tekst (voor "right")
  function polyTxt(p, dec = true) {
    const ks = sortKeys(p);
    if (!ks.length) return "0";
    return ks.map((k, j) => {
      const c = p.get(k), neg = c.n < 0, a = Math.abs(c.n);
      let cs = c.d === 1 ? String(a) : dec && decOK(c) ? String(+(a / c.d).toFixed(4)).replace(".", ",") : `${a}/${c.d}`;
      const lt = Object.entries(unkey(k)).map(([x, e]) => x + (e > 1 ? "^" + e : "")).join("");
      if (k && cs === "1") cs = "";
      return (j === 0 ? (neg ? "-" : "") : neg ? " - " : " + ") + cs + lt;
    }).join("");
  }
  const HELPERS = ["^", "²", "³", "−", "/", "(", ")"];
  const preview = (g) => { const r = tryParse(g); return r ? `<span class="mth">${polyHtml(r.p, true, r.termen.length && r.termen.every(isMono) && !r.paren ? r.termen.map((t) => [...t.keys()][0] ?? "") : undefined)}</span>` : "…"; };

  // ---------- willekeurige eentermen / veeltermen ----------
  const LET = ["a", "b", "x", "y", "p", "q", "m", "n", "t", "k", "z"];
  const coef = (level, kind) => {
    if (kind === "frac") { const d = pick([2, 3, 4, 5, 6]); let n; do { n = nz(-7, 7); } while (gcd(n, d) !== 1); return Q(n, d); }
    if (kind === "dec") return Q(nz(-35, 35), 10);
    return Q(nz(level === "easy" ? -9 : -15, level === "easy" ? 9 : 15));
  };
  const kindOf = (level, c) => (level === "easy" ? "int" : pick(c ? ["int", "int", "dec", "frac"] : ["int"]));

  // ============================================================
  // VERBETEREN (gedeelde controles)
  // ============================================================
  // antwoord moet gelijk zijn aan "doel"; wil = "herleid" | "any"
  function checkPoly(g, doel, wil, level, extra = {}) {
    const r = tryParse(g);
    if (!r) return { status: "wrong", tag: "fout", note: "Schrijf bv. 3x^2 - 2x + 5 (machten met ^ of ², breuken met /)." };
    if (!pEq(r.p, doel)) {
      for (const [p, tag, note] of extra.fouten || []) if (p && pEq(r.p, p)) return { status: "wrong", tag, note };
      if (extra.expFout && pEq(stripExp(r.p), stripExp(doel)) ) return { status: "wrong", tag: "exponent", note: "Let op de exponenten: bij optellen blijven ze gelijk." };
      return { status: "wrong", tag: extra.tag || "fout" };
    }
    if (wil === "herleid" && !herleid(r)) return { status: "equiv", tag: "niet_herleid", note: "De waarde klopt, maar herleid nog volledig (geen haakjes, gelijksoortige termen samen)." };
    return { status: "correct" };
  }
  const stripExp = (p) => { const m = new Map(); p.forEach((c, k) => { const kk = k.replace(/\d+/g, "1"); m.set(kk, qAdd(m.get(kk) || Q(0), c)); }); return m; };
  const parseQ = (s) => { const r = tryParse(s); return r && pIsConst(r.p) ? pVal(r.p) : null; };
  function numCheck(g, q, tag) { const x = parseQ(g); return x && qIs(x, q.n, q.d) ? { status: "correct" } : { status: "wrong", tag }; }

  // ============================================================
  // ONDERDELEN
  // ============================================================
  const UNITS = [];
  const unit = (u) => { Object.assign(u, I.UNITS[u.id]); UNITS.push(u); return u; };
  const base = (u, o) => Object.assign({ unit: u.id, unitLabel: u.label, group: u.group, page: u.page, rule: u.rule }, o);
  const mcQ = (q, right, wrongs, level) => Object.assign(q, { mode: "mc", options: shuffle(uniqBy([right, ...shuffle(wrongs)], (x) => x.v).filter((x, i, a) => i === 0 || x.v !== right.v).slice(0, level === "easy" ? 3 : 4)), answer: right.v });
  const opt = (v, html) => ({ v, html: html ?? v });
  const exprQ = (q, doel, wil, extra = {}) => Object.assign(q, { mode: "text", noKeyboard: true, helpers: HELPERS, preview, right: polyTxt(doel, extra.dec !== false), chk: (g, lv) => checkPoly(g, doel, wil, lv, extra) });

  // ---------- A. begrippen ----------
  unit({
    id: "a_begrip", cases: BEGRIPPEN.length,
    gen(level, c = rnd(0, BEGRIPPEN.length - 1)) {
      const b = BEGRIPPEN[c];
      return base(this, { mode: "mc", instruction: "Begrippen", prompt: esc(b.q), options: shuffle([b.a, ...b.f.slice(0, level === "easy" ? 2 : 3)]).map((o) => opt(o, esc(o))), answer: b.a, answerShown: esc(b.a), tag: "fout", itemLabel: `${b.q} → ${b.a}` });
    },
  });
  // eenterm maken: coëfficiënt + lettergedeelte
  function eenterm(level, c) {
    const kind = c === 1 ? pick(["dec", "frac"]) : "int";
    const n = level === "easy" ? 1 : rnd(1, 3), letters = shuffle(LET).slice(0, n).sort(), vars = {};
    letters.forEach((x) => (vars[x] = level === "easy" ? 1 : pick([1, 1, 2, 3, 5])));
    const co = c === 2 ? Q(pick([1, -1])) : coef(level, kind);
    return { co, vars, k: mkey(vars), kind };
  }
  unit({
    id: "a_coef", cases: 3, caseNames: ["gehele coëfficiënt", "kommagetal of breuk", "coëfficiënt 1 of −1"],
    gen(level, c = rnd(0, 2)) {
      const e = eenterm(level, c), dec = e.kind === "dec";
      const h = monoHtml(e.co, e.k, dec), lt = lettHtml(e.k);
      const q = base(this, { instruction: "Geef de coëfficiënt en het lettergedeelte van de eenterm.", prompt: `<span class="mth">${h}</span>`, answerShown: `coëfficiënt ${qHtml(e.co, dec)} · lettergedeelte <span class="mth">${lt}</span>`, tag: "afspraken" });
      if (!typed(level, 0.6)) {
        const wr = [Q(-e.co.n, e.co.d), Q(e.co.n + (e.co.n > 0 ? 1 : -1), e.co.d), Q(1), Q(e.co.d, e.co.n === 0 ? 1 : e.co.n)].filter((w) => !qIs(w, e.co.n, e.co.d));
        return mcQ(Object.assign(q, { instruction: "Wat is de coëfficiënt van deze eenterm?", answerShown: qHtml(e.co, dec) }), opt(`${e.co.n}/${e.co.d}`, qHtml(e.co, dec)), wr.map((w) => opt(`${w.n}/${w.d}`, qHtml(w, dec))), level);
      }
      const letTxt = Object.entries(e.vars).map(([x, p]) => x + (p > 1 ? "^" + p : "")).join("");
      return Object.assign(q, { mode: "fields", fields: [{ label: "coëfficiënt", short: true }, { label: "lettergedeelte", short: true }], right: [polyTxt(pConst(e.co)), letTxt],
        chk: (g) => {
          const cq = parseQ(g[0]), lp = tryParse(g[1]);
          const okC = cq && qIs(cq, e.co.n, e.co.d), okL = lp && lp.p.size === 1 && lp.p.has(e.k) && qIs(lp.p.get(e.k), 1);
          return okC && okL ? { status: "correct" } : { status: "wrong", tag: "afspraken", note: okC ? "Het lettergedeelte klopt niet." : okL ? "De coëfficiënt klopt niet (let op het teken; bij −b is ze −1)." : "" };
        } });
    },
  });
  // noteren volgens afspraken
  const AFSPRAAK = [
    () => { const k = nz(2, 9), x = pick(LET); return { opg: `${x}*${k}`, co: Q(k), vars: { [x]: 1 } }; },
    () => { const k = nz(2, 9), [x, y] = shuffle(LET).slice(0, 2); return { opg: `${k}*${x}*${y}`, co: Q(k), vars: { [x]: 1, [y]: 1 } }; },
    () => { const [x, y, z] = shuffle(LET).slice(0, 3); return { opg: `${rnd(2, 9)}${[x, y, z].sort().reverse().join("")}`, co: null, vars: { [x]: 1, [y]: 1, [z]: 1 } }; },
    () => { const x = pick(LET), e = rnd(2, 4), s = pick([1, -1]); return { opg: `${s < 0 ? "-" : ""}1${x}^${e}`, co: Q(s), vars: { [x]: e } }; },
    () => { const [x, y] = shuffle(LET).slice(0, 2), k = nz(2, 7); return { opg: `${y}^2*(-${k})*${x}`, co: Q(-k), vars: { [x]: 1, [y]: 2 } }; },
    () => { const [x, y] = shuffle(LET).slice(0, 2); return { opg: `-1*${x}*${y}`, co: Q(-1), vars: { [x]: 1, [y]: 1 } }; },
  ];
  unit({
    id: "a_afspraak", cases: AFSPRAAK.length, caseNames: ["coëfficiënt vooraan", "maalteken weg", "letters alfabetisch", "coëfficiënt 1 / −1", "alles samen", "−1·…"],
    gen(level, c = rnd(0, AFSPRAAK.length - 1)) {
      const a = AFSPRAAK[c]();
      if (!a.co) a.co = Q(+a.opg.match(/^\d+/)[0]);
      const k = mkey(a.vars), doel = P([[a.co, a.vars]]);
      const canon = polyTxt(doel).replace(/\s/g, "");
      const q = base(this, { instruction: "Noteer de eenterm volgens de afspraken.", prompt: `<span class="mth">${mx(a.opg)}</span>`, answerShown: `<span class="mth">${monoHtml(a.co, k)}</span>`, tag: "afspraken" });
      const norm = (s) => String(s).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (m) => "^" + [...m].map((ch) => SUP[ch]).join("")).replace(/[−–]/g, "-").replace(/\s/g, "").replace(/\^1(?!\d)/g, "").toLowerCase();
      if (!typed(level, 0.6)) {
        const lett = Object.keys(a.vars).sort(), vh = (arr) => arr.map((x) => `<i>${x}</i>${a.vars[x] > 1 ? `<sup>${a.vars[x]}</sup>` : ""}`).join("");
        const ab = Math.abs(a.co.n), sg = a.co.n < 0 ? "−" : "", cs = ab === 1 ? sg : sg + ab;
        const opts = [opt("ok", cs + vh(lett)), opt("rev", cs + vh(lett.slice().reverse()) + (lett.length > 1 ? "" : "·1")), opt("een", sg + "1" + (ab === 1 ? "" : "·" + ab) + vh(lett)), opt("achter", vh(lett) + "·" + (a.co.n < 0 ? `(${sg}${ab})` : ab)), opt("maal", cs + (cs && cs !== "−" ? "·" : "") + lett.map((x) => vh([x])).join("·"))];
        return Object.assign(q, { mode: "mc", options: shuffle([opts[0], ...shuffle(uniqBy(opts.slice(1), (o) => o.html).filter((o) => o.html !== opts[0].html))].slice(0, level === "easy" ? 3 : 4)), answer: "ok" });
      }
      return Object.assign(q, { mode: "text", noKeyboard: true, helpers: HELPERS, preview, short: true, right: canon,
        chk: (g) => { const r = tryParse(g); if (!r || !pEq(r.p, doel)) return { status: "wrong", tag: "afspraken" }; return norm(g) === norm(canon) ? { status: "correct" } : { status: "equiv", tag: "afspraken", note: `Juiste waarde, maar volgens de afspraken schrijf je ${canon}.` }; } });
    },
  });
  unit({
    id: "a_gelijk", cases: 3, caseNames: ["welke is gelijksoortig?", "welke is NIET gelijksoortig?", "met twee letters"],
    gen(level, c = rnd(0, 2)) {
      const [x, y] = shuffle(LET).slice(0, 2);
      const vars = c === 2 ? { [x]: rnd(1, 2), [y]: rnd(1, 3) } : { [x]: rnd(1, 3) };
      const k = mkey(vars);
      const same = () => monoHtml(coef(level, pick(["int", "dec", "frac"])), k, true);
      const other = () => { const v = { ...vars }; const r = rnd(0, 2); if (r === 0) v[x] = (v[x] % 3) + 1; else if (r === 1) v[y] = (v[y] || 0) + 1; else { delete v[x]; v[pick(LET.filter((l) => !(l in vars)))] = vars[x]; } return monoHtml(coef(level, "int"), mkey(v), true); };
      const target = monoHtml(coef(level, "int"), k, true);
      if (c === 1) {
        const opts = [opt("ok", other()), opt("a", same()), opt("b", same()), opt("c", same())];
        return base(this, { mode: "mc", instruction: `Welke eenterm is <b>niet</b> gelijksoortig met <span class="mth">${target}</span>?`, prompt: "", options: shuffle(uniqBy(opts, (o) => o.html)), answer: "ok", answerShown: opts[0].html, tag: "niet_gelijksoortig" });
      }
      const opts = [opt("ok", same()), opt("a", other()), opt("b", other()), opt("c", other())];
      return base(this, { mode: "mc", instruction: `Welke eenterm is gelijksoortig met <span class="mth">${target}</span>?`, prompt: "", options: shuffle(uniqBy(opts, (o) => o.html)), answer: "ok", answerShown: opts[0].html, tag: "niet_gelijksoortig" });
    },
  });
  unit({
    id: "a_graad", cases: 3, caseNames: ["eenterm of veelterm", "herleid eerst (termen vallen weg)", "constante"],
    gen(level, c = rnd(0, 2)) {
      const x = pick(["x", "y", "n", "t"]);
      let txt, g;
      if (c === 0) { const e = rnd(1, 6); txt = pick([`${nz(-9, 9)}${x}^${e}`, `${x}^${e}+${rnd(2, 9)}${x}-1`, `${x}^${rnd(1, e)}-${x}^${e}`]); g = e; if (/x\^1/.test(txt)) txt = txt.replace(/\^1(?!\d)/g, ""); }
      else if (c === 1) { const e = rnd(3, 5), l = rnd(1, e - 1); txt = `${x}^${e}+${rnd(2, 8)}${x}^${l}-${x}^${e}`; g = l; }
      else { txt = pick([`${rnd(2, 9)}`, `${x}^2-${x}^2+${rnd(2, 9)}`]); g = 0; }
      txt = txt.replace(new RegExp(`${x}\\^1(?!\\d)`, "g"), x);
      const doel = parse(txt).p, gg = degIn(doel, x);
      const q = base(this, { instruction: `Bepaal de graad in <i>${x}</i>.`, prompt: `<span class="mth">${mx(txt)}</span>`, answerShown: `graad ${gg}${c === 1 ? ` (herleid: ${polyHtml(doel)})` : ""}`, tag: "graad" });
      void g;
      if (!typed(level, 0.5)) return mcQ(q, opt(String(gg)), [0, 1, 2, 3, 4, 5, 6].filter((v) => v !== gg).map((v) => opt(String(v))), level);
      return Object.assign(q, { mode: "num", short: true, right: String(gg), chk: (s) => (String(s).trim() === String(gg) ? { status: "correct" } : { status: "wrong", tag: "graad", note: c === 1 ? "Herleid eerst: de grootste machten vallen tegen elkaar weg." : "" }) });
    },
  });
  unit({
    id: "a_soort", cases: 2, caseNames: ["zoals gegeven", "na herleiden"],
    gen(level, c = rnd(0, 1)) {
      const x = pick(["x", "a", "k", "n"]);
      let txt;
      if (c === 0) txt = pick([`${nz(2, 9)}${x}`, `${nz(2, 9)}${x}+${rnd(1, 9)}`, `${x}^2-${rnd(2, 6)}${x}+${rnd(1, 9)}`, `-${x}^2`]);
      else txt = pick([`${x}^3+${rnd(2, 8)}${x}-${x}^3`, `${rnd(2, 5)}${x}+${rnd(2, 5)}${x}+1`, `${x}^2+${x}-${x}^2-${x}+${rnd(2, 6)}`, `${x}^2+${rnd(2, 4)}${x}+${x}^2-${x}`]);
      const p = parse(txt).p, n = p.size;
      const nm = n === 1 ? "eenterm" : n === 2 ? "tweeterm" : "drieterm";
      const q = base(this, { mode: "mc", instruction: c === 1 ? "Herleid eerst. Wat is de veelterm dan?" : "Wat is deze veelterm?", prompt: `<span class="mth">${mx(txt)}</span>`, answerShown: `${nm}${c === 1 ? ` (herleid: ${polyHtml(p)})` : ""}`, tag: "fout" });
      return Object.assign(q, { options: ["eenterm", "tweeterm", "drieterm"].map((o) => opt(o)), answer: nm });
    },
  });

  // ---------- V. woorden en patronen ----------
  unit({
    id: "v_woord", cases: WOORDEN.length,
    gen(level, c = rnd(0, WOORDEN.length - 1)) {
      const [t, e] = WOORDEN[c];
      const doel = parse(e.replace(/\{(-?\d+)\/(\d+)\}/g, "($1/$2)")).p;
      const q = base(this, { instruction: "Druk uit met een eenterm of veelterm.", prompt: esc(t), answerShown: `<span class="mth">${polyHtml(doel)}</span>`, tag: "vertalen", itemLabel: `${t} → ${polyTxt(doel)}` });
      if (!typed(level, 0.6)) {
        const alts = uniqBy([e, e.replace("-", "+"), e.replace(/(\d)([a-z])/, "$2^$1"), e.replace(/\^2/, "*2"), e.replace(/^(\d+)([a-z])/, "$2+$1")].map((s) => tryParse(s.replace(/\{(-?\d+)\/(\d+)\}/g, "($1/$2)"))).filter(Boolean).map((r) => r.p), (p) => polyTxt(p));
        const rest = WOORDEN.filter((w) => w[1] !== e).slice(0, 6).map((w) => parse(w[1].replace(/\{(-?\d+)\/(\d+)\}/g, "($1/$2)")).p);
        const opts = [doel, ...alts.slice(1), ...shuffle(rest)].filter((p, i) => i === 0 || !pEq(p, doel));
        return mcQ(q, opt(polyTxt(doel), `<span class="mth">${polyHtml(doel)}</span>`), opts.slice(1).map((p) => opt(polyTxt(p), `<span class="mth">${polyHtml(p)}</span>`)), level);
      }
      return exprQ(q, doel, "any", { tag: "vertalen" });
    },
  });
  unit({
    id: "v_patroon", cases: 3, caseNames: ["tabel aanvullen", "lettervorm", "getalwaarde (figuur n)"],
    gen(level, c = rnd(0, 2)) {
      const it = PATRONEN[rnd(0, PATRONEN.length - 1)], [txt, a, b, wat] = it;
      const v = (n) => a * n + b, doel = P([[Q(a), { n: 1 }], [Q(b), {}]]);
      const tab = `<table class="ptab"><tr><th>figuur</th><td>1</td><td>2</td><td>3</td><td>4</td><td>…</td><td><i>n</i></td></tr><tr><th>${wat}</th><td>${v(1)}</td><td>${v(2)}</td><td>${v(3)}</td><td>${c === 0 ? "?" : v(4)}</td><td>…</td><td>${c === 1 ? "?" : ""}</td></tr></table>`;
      if (c === 0) {
        const n = rnd(5, 9);
        return base(this, { mode: "num", instruction: `Hoeveel ${wat} heeft figuur ${n}?`, prompt: esc(txt) + tab, short: true, right: String(v(n)), answerShown: `${v(n)} (${a}·${n} ${b < 0 ? "−" : "+"} ${Math.abs(b)})`, tag: "vertalen", chk: (s) => numCheck(s, Q(v(n)), "vertalen") });
      }
      if (c === 1) return exprQ(base(this, { instruction: `Druk het aantal ${wat} uit in functie van het nummer <i>n</i> van de figuur.`, prompt: esc(txt) + tab, answerShown: `<span class="mth">${polyHtml(doel)}</span>`, tag: "vertalen" }), doel, "any", { tag: "vertalen", fouten: [[P([[Q(a + b), { n: 1 }]]), "vertalen", "Controleer met figuur 1 én figuur 2."]] });
      const n = pick([12, 13, 16, 20, 25, 50]);
      return base(this, { mode: "num", instruction: `Het aantal ${wat} is ${polyHtml(doel).replace(/<\/?i>/g, "")}. Hoeveel ${wat} heeft figuur ${n}?`, prompt: esc(txt), short: true, right: String(v(n)), answerShown: `${a}·${n} ${b < 0 ? "−" : "+"} ${Math.abs(b)} = ${v(n)}`, tag: "getalwaarde", chk: (s) => numCheck(s, Q(v(n)), "getalwaarde") });
    },
  });

  // ---------- B. herleiden ----------
  function somTermen(level, c) {
    const x = pick(["x", "y", "a", "p", "k", "t"]), y = pick(["b", "q", "m", "z"].filter((l) => l !== x));
    const kind = c === 3 ? pick(["dec", "frac"]) : "int";
    const t = [];
    if (c === 0) { const k = { [x]: pick([1, 1, 2]) }; t.push([coef(level, kind), k], [coef(level, kind), k]); }
    else if (c === 1) { t.push([coef(level, kind), { [x]: 1 }], [coef(level, kind), { [y]: 1 }]); if (Math.random() < 0.5) t[1] = [coef(level, kind), { [x]: 2 }]; }
    else if (c === 2) { [[{ [x]: 1 }], [{ [y]: 1 }], [{ [x]: 1 }], [{ [y]: 1 }], [{}]].slice(0, level === "easy" ? 3 : 5).forEach(([v]) => t.push([coef(level, kind), v])); }
    else { [{ [x]: 2 }, { [x]: 1 }, { [x]: 2 }, { [x]: 1 }, {}].slice(0, level === "easy" ? 3 : 5).forEach((v) => t.push([coef(level, kind), v])); }
    return { t: shuffle(t), dec: kind === "dec" };
  }
  const termsHtml = (t, dec) => t.map(([c, v], j) => { const h = monoHtml(c, mkey(v), dec); return j === 0 ? h : c.n < 0 ? ` − ${h.slice(1)}` : ` + ${h}`; }).join("");
  unit({
    id: "b_herleid", cases: 4, caseNames: ["twee gelijksoortige termen", "niet herleidbaar?", "twee letters", "machten (kommagetallen/breuken)"],
    gen(level, c = rnd(0, 3)) {
      const { t, dec } = somTermen(level, c);
      const doel = P(t);
      const q = base(this, { instruction: c === 1 ? "Herleid indien mogelijk (kan het niet: schrijf de opgave over)." : "Herleid.", prompt: `<span class="mth">${termsHtml(t, dec)}</span>`, answerShown: `<span class="mth">${polyHtml(doel, dec)}</span>`, tag: "niet_herleid" });
      const fout1 = P(t.map(([cc, v]) => [cc, Object.keys(v).length ? { ...v, [Object.keys(v)[0]]: (v[Object.keys(v)[0]] || 0) + 1 } : v]));
      const samen = P([[t.reduce((s, [cc]) => qAdd(s, cc), Q(0)), t.find(([, v]) => Object.keys(v).length)[1]]]);
      if (!typed(level, 0.6)) {
        const wr = [samen, P(t.map(([cc, v], i) => [i ? qNeg(cc) : cc, v])), fout1].filter((p) => !pEq(p, doel));
        return mcQ(q, opt(polyTxt(doel), `<span class="mth">${polyHtml(doel, dec)}</span>`), wr.map((p) => opt(polyTxt(p), `<span class="mth">${polyHtml(p, dec)}</span>`)), level);
      }
      return exprQ(q, doel, "herleid", { dec, expFout: true, fouten: [[samen, "niet_gelijksoortig", "Je telde termen samen die niet gelijksoortig zijn."]] });
    },
  });
  unit({
    id: "b_gelijk", cases: GELIJK.length,
    gen(level, c = rnd(0, GELIJK.length - 1)) {
      const [l, r, ok] = GELIJK[c];
      return base(this, { mode: "mc", instruction: "Vul in met = of ≠.", prompt: `<span class="mth">${mx(l)} … ${mx(r)}</span>`, options: [opt("=", "="), opt("≠", "≠")], answer: ok ? "=" : "≠", answerShown: `${mx(l)} ${ok ? "=" : "≠"} ${mx(r)}`, tag: ok ? "fout" : /\^/.test(r) ? "exponent" : "niet_gelijksoortig", itemLabel: `${l} … ${r}` });
    },
  });

  // ---------- C. getalwaarde ----------
  unit({
    id: "c_getal", cases: 4, caseNames: ["eenterm", "veelterm, negatief getal", "breuk of kommagetal", "twee letters"],
    gen(level, c = rnd(0, 3)) {
      const x = pick(["x", "y", "a", "t"]), y = pick(["b", "q", "z"]);
      let p, val, vals;
      if (c === 0) { p = P([[Q(nz(-6, 6)), { [x]: rnd(1, 3) }]]); val = Q(nz(-5, 5)); vals = { [x]: val }; }
      else if (c === 1) { p = P([[Q(nz(-3, 3)), { [x]: 2 }], [Q(nz(-6, 6)), { [x]: 1 }], [Q(nz(-9, 9)), {}]]); val = Q(-rnd(1, 4)); vals = { [x]: val }; }
      else if (c === 2) { p = P([[Q(nz(-6, 6)), { [x]: pick([1, 2]) }], [Q(nz(-5, 5)), {}]]); val = level === "easy" ? Q(1, 2) : pick([Q(1, 2), Q(-1, 2), Q(1, 3), Q(-2, 3), Q(3, 10), Q(-1, 5)]); vals = { [x]: val }; }
      else { p = P([[Q(nz(-5, 5)), { [x]: 1, [y]: 1 }], [Q(nz(-5, 5)), { [x]: 2 }]]); vals = { [x]: Q(nz(-4, 4)), [y]: Q(nz(-4, 4)) }; }
      // waarde berekenen
      let w = Q(0);
      p.forEach((co, k) => { let t = co; Object.entries(unkey(k)).forEach(([v, e]) => { for (let i = 0; i < e; i++) t = qMul(t, vals[v]); }); w = qAdd(w, t); });
      const dec = c === 2 && [10, 5].includes(val && val.d);
      const vt = Object.entries(vals).map(([v, q]) => `<i>${v}</i> = ${qHtml(q, dec)}`).join(" en ");
      const q = base(this, { instruction: `Bereken de getalwaarde voor ${vt}.`, prompt: `<span class="mth">${polyHtml(p)}</span>`, answerShown: qHtml(w, dec), tag: "getalwaarde" });
      if (!typed(level, 0.6)) {
        const fout = [qNeg(w), qAdd(w, Q(2)), qAdd(w, Q(-2 * (vals[x].n || 1)))].filter((f) => !qIs(f, w.n, w.d));
        return mcQ(q, opt(`${w.n}/${w.d}`, qHtml(w, dec)), fout.map((f) => opt(`${f.n}/${f.d}`, qHtml(f, dec))), level);
      }
      return Object.assign(q, { mode: "text", short: true, noKeyboard: true, helpers: ["−", "/"], right: polyTxt(pConst(w)), chk: (s) => numCheck(s, w, "getalwaarde") });
    },
  });
  unit({
    id: "c_formule", cases: FORMULES.length,
    gen(level, c = rnd(0, FORMULES.length - 1)) {
      const f = FORMULES[c], v = pick(f.v), [n, d] = f.f(v), w = Q(n, d);
      return base(this, { mode: "text", short: true, noKeyboard: true, helpers: ["−", "/"], instruction: `${esc(f.t)} ${esc(f.vraag(v))}?`, prompt: `<span class="mth">${mx(f.fm)}</span>`, unitSuffix: f.e, right: polyTxt(pConst(w)),
        answerShown: `${qHtml(w, true)} ${f.e}`, tag: "getalwaarde", itemLabel: f.t, chk: (s) => numCheck(s, w, "getalwaarde") });
    },
  });

  // ---------- D. som en verschil ----------
  function veelterm(level, x, kind, n = 3) {
    const t = [[coef(level, kind), { [x]: 2 }], [coef(level, kind), { [x]: 1 }], [coef(level, kind), {}]];
    return P(n === 2 ? t.slice(1) : t);
  }
  const par = (p, dec) => `(${polyHtml(p, dec)})`;
  function somVerschil(u, level, c, sign) {
    const x = pick(["x", "y", "a", "z", "t"]), kind = c === 0 ? "int" : c === 1 ? "dec" : "frac", dec = kind === "dec";
    const a = veelterm(level, x, kind, level === "easy" ? 2 : rnd(2, 3)), b = veelterm(level, x, kind, level === "easy" ? 2 : rnd(2, 3));
    const doel = pAdd(a, b, sign);
    const fout = sign < 0 ? pAdd(a, P([...b].map(([k, cc], i) => [i === 0 ? qNeg(cc) : cc, unkey(k)])), -1) : null; // enkel eerste term van teken veranderd
    const foutPlus = sign < 0 ? pAdd(a, b, 1) : null;
    const q = base(u, { instruction: sign > 0 ? "Bereken (werk de haakjes weg en herleid)." : "Bereken. Let op de min vóór de haakjes!", prompt: `<span class="mth">${par(a, dec)} ${sign > 0 ? "+" : "−"} ${par(b, dec)}</span>`, answerShown: `<span class="mth">${polyHtml(doel, dec)}</span>`, tag: sign < 0 ? "haakjes_min" : "niet_herleid" });
    if (!typed(level, 0.65)) {
      const wr = [fout, foutPlus, pAdd(doel, pConst(Q(1))), stripExp(doel)].filter((p) => p && !pEq(p, doel));
      return mcQ(q, opt(polyTxt(doel), `<span class="mth">${polyHtml(doel, dec)}</span>`), wr.map((p) => opt(polyTxt(p) + "·", `<span class="mth">${polyHtml(p, dec)}</span>`)), level);
    }
    return exprQ(q, doel, "herleid", { dec, expFout: true, tag: sign < 0 ? "haakjes_min" : "fout", fouten: [[fout, "haakjes_min", "Bij een min vóór de haakjes verandert het teken van ALLE termen."], [foutPlus, "haakjes_min", "Je telde op in plaats van af te trekken."]] });
  }
  unit({ id: "d_som", cases: 3, caseNames: ["gehele getallen", "kommagetallen", "breuken"], gen(level, c = rnd(0, 2)) { return somVerschil(this, level, c, 1); } });
  unit({ id: "d_verschil", cases: 3, caseNames: ["gehele getallen", "kommagetallen", "breuken"], gen(level, c = rnd(0, 2)) { return somVerschil(this, level, c, -1); } });
  unit({
    id: "d_teken", cases: 2, caseNames: ["+ of −", "twee veeltermen met kwadraten"],
    gen(level, c = rnd(0, 1)) {
      const x = pick(["x", "b", "q", "t"]);
      const a = veelterm(level, x, "int", c === 0 ? 2 : 3), b = veelterm(level, x, "int", c === 0 ? 2 : 3), s = pick([1, -1]);
      const r = pAdd(a, b, s);
      if (pEq(r, pAdd(a, b, -s))) return this.gen(level, c);
      return base(this, { mode: "mc", instruction: "Vul het juiste bewerkingsteken in: + of −.", prompt: `<span class="mth">${par(a)} … ${par(b)} = ${polyHtml(r)}</span>`, options: [opt("+"), opt("−")], answer: s > 0 ? "+" : "−", answerShown: s > 0 ? "+" : "−", tag: "haakjes_min" });
    },
  });

  // ---------- E. distributiviteit ----------
  unit({
    id: "e_eenterm", cases: 3, caseNames: ["getal · eenterm", "letter · eenterm (macht)", "breuk of kommagetal"],
    gen(level, c = rnd(0, 2)) {
      const x = pick(["x", "y", "m", "z", "t", "p"]);
      let a, b;
      if (c === 0) { a = P([[Q(nz(-9, 9)), {}]]); b = P([[Q(nz(-9, 9)), { [x]: rnd(1, 2) }]]); }
      else if (c === 1) { a = P([[Q(pick([1, -1, nz(-5, 5)])), { [x]: 1 }]]); b = P([[Q(nz(-9, 9)), { [x]: rnd(1, 3) }]]); }
      else { a = P([[pick([Q(2, 3), Q(-1, 6), Q(1, 4), Q(-3, 5), Q(1, 2)]), {}]]); const d = [...a.values()][0].d; b = P([[Q(nz(-6, 6) * d), { [x]: rnd(1, 2) }]]); if (Math.random() < 0.5) { a = P([[Q(nz(-9, 9), 10), {}]]); b = P([[Q(nz(-9, 9)), { [x]: 1 }]]); } }
      const dec = [...a.values()][0].d === 10, doel = pMul(a, b);
      const q = base(this, { instruction: "Bereken.", prompt: `<span class="mth">${polyHtml(a, dec)} · (${polyHtml(b, dec)})</span>`, answerShown: `<span class="mth">${polyHtml(doel, dec)}</span>`, tag: "teken" });
      if (!typed(level, 0.6)) {
        const wr = [pMul(pMul(a, b), pConst(Q(-1))), stripExp(doel), pAdd(a, b)].filter((p) => !pEq(p, doel));
        return mcQ(q, opt(polyTxt(doel), `<span class="mth">${polyHtml(doel, dec)}</span>`), wr.map((p) => opt(polyTxt(p) + "·", `<span class="mth">${polyHtml(p, dec)}</span>`)), level);
      }
      return exprQ(q, doel, "herleid", { dec, tag: "teken", fouten: [[pMul(doel, pConst(Q(-1))), "teken", "Let op het teken: min maal min is plus."]] });
    },
  });
  unit({
    id: "e_distri", cases: 4, caseNames: ["getal · tweeterm", "negatief getal · tweeterm", "eenterm met letter · tweeterm", "kommagetal of breuk"],
    gen(level, c = rnd(0, 3)) {
      const x = pick(["x", "a", "p", "k", "y"]);
      let f, v;
      if (c === 0) { f = P([[Q(rnd(2, 9)), {}]]); v = P([[Q(nz(-9, 9)), { [x]: 1 }], [Q(nz(-9, 9)), {}]]); }
      else if (c === 1) { f = P([[Q(-rnd(1, 9)), {}]]); v = P([[Q(nz(-9, 9)), { [x]: 1 }], [Q(nz(-9, 9)), {}]]); }
      else if (c === 2) { f = P([[Q(nz(-6, 6)), { [x]: 1 }]]); v = P([[Q(nz(-9, 9)), { [x]: 1 }], [Q(nz(-9, 9)), {}]]); if (level === "hard") v = pAdd(v, P([[Q(nz(-5, 5)), { [x]: 2 }]])); }
      else { if (Math.random() < 0.5) { f = P([[Q(nz(-9, 9), 10), {}]]); v = P([[Q(nz(-30, 30), 10), { [x]: 1 }], [Q(nz(-9, 9)), {}]]); } else { const fr = pick([Q(2, 3), Q(-3, 4), Q(1, 2), Q(-2, 5)]); f = P([[fr, { [x]: pick([0, 1]) }]]); v = P([[Q(nz(-4, 4) * fr.d), { [x]: 1 }], [Q(nz(-4, 4) * fr.d), {}]]); } }
      const dec = [...f.values()][0].d === 10, doel = pMul(f, v);
      const half = pAdd(pMul(f, P([[...v][0]].map(([k, cc]) => [cc, unkey(k)]))), P([...v].slice(1).map(([k, cc]) => [cc, unkey(k)]))); // enkel eerste term vermenigvuldigd
      const q = base(this, { instruction: "Werk uit (distributiviteit).", prompt: `<span class="mth">${polyHtml(f, dec)} · (${polyHtml(v, dec)})</span>`, answerShown: `<span class="mth">${polyHtml(doel, dec)}</span>`, tag: "distri" });
      if (!typed(level, 0.65)) {
        const wr = [half, pMul(pMul(f, pConst(Q(-1))), v), stripExp(doel)].filter((p) => !pEq(p, doel));
        return mcQ(q, opt(polyTxt(doel), `<span class="mth">${polyHtml(doel, dec)}</span>`), wr.map((p) => opt(polyTxt(p) + "·", `<span class="mth">${polyHtml(p, dec)}</span>`)), level);
      }
      return exprQ(q, doel, "herleid", { dec, tag: "distri", fouten: [[half, "distri", "Vermenigvuldig met ELKE term tussen de haakjes."]] });
    },
  });
  unit({
    id: "e_herleid", cases: 3, caseNames: ["a(..) + b(..)", "a(..) − b(..)", "met haakjes zonder factor"],
    gen(level, c = rnd(0, 2)) {
      const x = pick(["x", "a", "t", "m", "y"]);
      const tw = () => P([[Q(nz(-6, 6)), { [x]: 1 }], [Q(nz(-9, 9)), {}]]);
      const k1 = Q(nz(-6, 6)), k2 = Q(rnd(2, 6)), A = tw(), B = tw();
      let doel, html;
      if (c === 0) { doel = pAdd(pMul(pConst(k1), A), pMul(pConst(k2), B)); html = `${qHtml(k1)} · (${polyHtml(A)}) + ${qHtml(k2)} · (${polyHtml(B)})`; }
      else if (c === 1) { doel = pAdd(pMul(pConst(k1), A), pMul(pConst(k2), B), -1); html = `${qHtml(k1)} · (${polyHtml(A)}) − ${qHtml(k2)} · (${polyHtml(B)})`; }
      else { doel = pAdd(pMul(pConst(k2), A), B, -1); html = `${qHtml(k2)} · (${polyHtml(A)}) − (${polyHtml(B)})`; }
      const fout = c === 0 ? null : pAdd(pMul(pConst(c === 1 ? k1 : k2), A), c === 1 ? pMul(pConst(k2), P([[...B][0]].map(([k, cc]) => [cc, unkey(k)]))) : P([[...B][0]].map(([k, cc]) => [cc, unkey(k)])), -1);
      const q = base(this, { instruction: "Werk uit en herleid.", prompt: `<span class="mth">${html}</span>`, answerShown: `<span class="mth">${polyHtml(doel)}</span>`, tag: c ? "haakjes_min" : "distri" });
      if (!typed(level, 0.7)) {
        const wr = [fout && pAdd(fout, P([...B].slice(1).map(([k, cc]) => [cc, unkey(k)])), -1), pAdd(doel, pConst(Q(nz(-4, 4)))), stripExp(doel), pMul(doel, pConst(Q(-1)))].filter((p) => p && !pEq(p, doel));
        return mcQ(q, opt(polyTxt(doel), `<span class="mth">${polyHtml(doel)}</span>`), wr.map((p) => opt(polyTxt(p) + "·", `<span class="mth">${polyHtml(p)}</span>`)), level);
      }
      return exprQ(q, doel, "herleid", { tag: c ? "haakjes_min" : "distri" });
    },
  });

  // ---------- F. vraagstukken ----------
  unit({
    id: "f_meet", cases: 4, caseNames: ["omtrek rechthoek", "oppervlakte rechthoek", "oppervlakte driehoek", "ontbrekende zijde (omtrek gegeven)"],
    gen(level, c = rnd(0, 3)) {
      const x = pick(["x", "a", "m", "y"]);
      const l = P([[Q(rnd(2, 6)), { [x]: 1 }], [Q(rnd(1, 9)), {}]]), b = pConst(Q(rnd(2, 9)));
      let doel, txt, html;
      if (c === 0) { doel = pMul(pConst(Q(2)), pAdd(l, b)); txt = "Druk de omtrek van de rechthoek uit met een veelterm."; html = `lengte ${polyHtml(l)} · breedte ${polyHtml(b)}`; }
      else if (c === 1) { doel = pMul(l, b); txt = "Druk de oppervlakte van de rechthoek uit met een veelterm."; html = `lengte ${polyHtml(l)} · breedte ${polyHtml(b)}`; }
      else if (c === 2) { const h = pConst(Q(2 * rnd(2, 6))); doel = pMul(pMul(l, h), pConst(Q(1, 2))); txt = "Druk de oppervlakte van de driehoek uit met een veelterm."; html = `basis ${polyHtml(l)} · hoogte ${polyHtml(h)}`; }
      else { const ab = P([[Q(rnd(2, 4)), { [x]: 1 }], [Q(rnd(1, 5)), {}]]), bc = P([[Q(rnd(2, 5)), { [x]: 1 }]]), om = P([[Q(rnd(9, 13)), { [x]: 1 }]]); doel = pAdd(pAdd(om, ab, -1), bc, -1); txt = "De omtrek van driehoek ABC is gegeven. Bepaal |AC|."; html = `omtrek ${polyHtml(om)} · |AB| = ${polyHtml(ab)} · |BC| = ${polyHtml(bc)}`; }
      return exprQ(base(this, { instruction: txt, prompt: `<span class="mth">${html}</span>`, answerShown: `<span class="mth">${polyHtml(doel)}</span>`, tag: c === 3 ? "haakjes_min" : "distri" }), doel, "herleid", { tag: c === 3 ? "haakjes_min" : "distri" });
    },
  });
  unit({
    id: "f_situatie", cases: SITUATIES.length,
    gen(level, c = rnd(0, SITUATIES.length - 1)) {
      const [t, e, uitleg] = SITUATIES[c], doel = parse(e).p;
      const q = base(this, { instruction: "Geef een algebraïsche uitdrukking (herleid).", prompt: esc(t), answerShown: `<span class="mth">${mx(uitleg)}</span>`, tag: "vertalen", itemLabel: t.slice(0, 80) });
      if (!typed(level, 0.6)) {
        const lets = [...new Set(e.match(/[a-z]/g))], v = lets[0];
        const wr = [parse(e.replace(/-(\d+)$/, "-1")).p, parse(e.replace(/\+(\d+)$/, "+5")).p, P([[Q(rnd(2, 9)), { [v]: 1 }]]), pAdd(doel, pConst(Q(nz(-5, 5))))].filter((p) => !pEq(p, doel));
        return mcQ(q, opt(polyTxt(doel), `<span class="mth">${polyHtml(doel)}</span>`), wr.map((p) => opt(polyTxt(p) + "·", `<span class="mth">${polyHtml(p)}</span>`)), level);
      }
      return exprQ(q, doel, "any", { tag: "vertalen" });
    },
  });

  // ============================================================
  // TOETS SAMENSTELLEN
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
  const KAART_UNITS = ["a_begrip"];
  function kaarten(s) {
    const sel = s && Array.isArray(s.units) ? s.units : KAART_UNITS;
    if (!sel.includes("a_begrip")) return [];
    return BEGRIPPEN.map((b, c) => ({ key: `a_begrip:${c}`, unit: "a_begrip", soort: "Begrip", ask: "Weet je het?", front: esc(b.q), back: esc(b.a), page: "5-12", label: `${b.q} → ${b.a}` }));
  }

  // gedeelde veeltermrekenaar voor de volgende algebra-modules (M06 …)
  window.WiskAlg = { Q, qAdd, qMul, qNeg, qDiv, qIs, gcd, P, pAdd, pMul, pConst, pEq, pIsConst, pVal, sortKeys, mkey, unkey, parse, tryParse, herleid, isMono,
    qHtml, monoHtml, lettHtml, polyHtml, mx, polyTxt, HELPERS, preview, checkPoly, numCheck, parseQ, F };
  Vakken.registerModule("wiskunde-2", "m02", {
    id: "wiskunde-2-m02", vak: I.vak, icon: I.icon, theme: I.theme, titel: I.titel, klas: I.klas, bron: I.bron,
    groups: GROUPS.map((g) => ({ id: g.id, short: g.short, titel: g.titel, p: g.p })),
    units: UNITS.map((u) => ({ id: u.id, group: u.group, label: u.label, page: u.page })),
    quick: [], settings: [],
    levels: I.levels, allInfo: I.allInfo,
    statusText: { equiv: "Bijna!" },
    tags: TAGS,
    makeQuiz, countAll, check, conclusions, regen, fromKey,
    kaarten, kaartUnits: KAART_UNITS,
    _UNITS: UNITS, _parse: parse, _pEq: pEq, _polyTxt: polyTxt, _herleid: herleid,
  });
})();
