// ============================================================
// VAK – Wiskunde 2de middelbaar: één vak, samengesteld uit modules
//   vakken/wiskunde-2-mXX/ = één module (eigen inhoud.js + vak.js), geregistreerd met
//   Vakken.registerModule("wiskunde-2", "mXX", {...}) – zelfde vorm als een gewoon vak.
// Dit bestand bundelt ze: onderdelen, groepen en fouttypes krijgen "mXX_" als voorvoegsel,
// sleutels "mXX/" (de oude voortgang wordt in store.js mee omgezet).
// Consolidatiemodules (M05, M08, M13, M17) zijn snelknoppen: een gemengde toets over de voorgaande modules.
// Een nieuwe module: map toevoegen, scripts in index.html vóór dit bestand, code in ORDE.
// ============================================================
(function () {
  "use strict";
  const ORDE = ["m01", "m02", "m03", "m04", "m05", "m06", "m07", "m08", "m09", "m10", "m11", "m12", "m13", "m14", "m15", "m16", "m17"];
  const NAAM = { m01: "Transformaties en symmetrie", m02: "Algebraïsche uitdrukkingen", m03: "Hoeken, evenwijdigen en een snijlijn", m04: "Machten", m05: "Consolidatie M01–M04",
    m06: "Veeltermen vermenigvuldigen", m07: "Vraagstukken oplossen (1)", m08: "Consolidatie M06–M07", m09: "Verbanden tussen twee grootheden", m10: "Congruentie en symmetrie",
    m11: "Data interpreteren", m12: "Constructies verklaren", m13: "Consolidatie M09–M12", m14: "Eigenschappen van driehoeken en vierhoeken", m15: "Vraagstukken oplossen (2)",
    m16: "Volume van 3D-objecten", m17: "Consolidatie M14–M16" };
  const ICON = { m01: "🦋", m02: "🔤", m03: "📐", m04: "🔢", m05: "🧩", m06: "✖️", m07: "🧠", m08: "🧩", m09: "📈", m10: "🪞", m11: "📊", m12: "📏", m13: "🧩", m14: "🔺", m15: "🧠", m16: "🧊", m17: "🧩" };
  const MODS = (Vakken.modules["wiskunde-2"] || []).slice().sort((a, b) => ORDE.indexOf(a.code) - ORDE.indexOf(b.code));
  const M = Object.fromEntries(MODS.map((x) => [x.code, x.mod]));
  const CODES = MODS.map((x) => x.code);
  const LAATSTE = CODES[CODES.length - 1];
  const big = (c) => c.toUpperCase();
  const CONSOL = { m05: ["m01", "m02", "m03", "m04"], m08: ["m06", "m07"], m13: ["m09", "m10", "m11", "m12"], m17: ["m14", "m15", "m16"] };

  const pu = (c, id) => `${c}_${id}`;
  const splitId = (id) => { const m = /^(m\d\d)_(.*)$/.exec(String(id || "")); return m ? [m[1], m[2]] : [null, id]; };
  const splitKey = (k) => { const m = /^(m\d\d)\/(.*)$/.exec(String(k || "")); return m ? [m[1], m[2]] : [null, k]; };
  const unitsOf = (s, c) => (s && Array.isArray(s.units) ? s.units.map(splitId).filter(([x]) => x === c).map(([, id]) => id) : null);
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // vraag van een module ↔ vraag van het samengestelde vak
  function wrap(c, q) {
    if (!q) return q;
    if (q._mod) return q;
    Object.assign(q, { _mod: c, _u: q.unit, _k: q.key, _g: q.group, unit: pu(c, q.unit), group: pu(c, q.group), key: q.key ? `${c}/${q.key}` : q.key,
      unitLabel: `${big(c)} · ${q.unitLabel || ""}` });
    return q;
  }
  const unwrap = (q) => (q && q._mod ? { ...q, unit: q._u, key: q._k, group: q._g } : q);
  const tagIn = (c, t) => (t ? `${c}_${t}` : t);
  const tagOut = (t) => splitId(t)[1];

  // ---------- samenstellen ----------
  const groups = [], units = [], tags = {}, kaartUnits = [], statusText = {};
  MODS.forEach(({ code: c, mod }) => {
    mod.groups.forEach((g) => groups.push({ ...g, id: pu(c, g.id), short: `${big(c)} ${g.short || ""}`.trim(), titel: `${ICON[c] || "📘"} ${big(c)} ${NAAM[c] || mod.titel} – ${g.titel}`, closed: c !== LAATSTE }));
    mod.units.forEach((u) => units.push({ ...u, id: pu(c, u.id), group: pu(c, u.group), module: c, defaultOn: c === LAATSTE && u.defaultOn !== false }));
    Object.entries(mod.tags || {}).forEach(([t, v]) => (tags[tagIn(c, t)] = { ...v, title: `${v.title}${CODES.length > 1 ? ` (${big(c)})` : ""}` }));
    (mod.kaartUnits || []).forEach((u) => kaartUnits.push(pu(c, u)));
    Object.assign(statusText, mod.statusText || {});
  });

  function makeQuiz(s) {
    const per = CODES.map((c) => ({ c, u: unitsOf(s, c) })).filter((x) => x.u && x.u.length);
    if (!per.length) return [];
    let counts;
    if (s.count === "all") counts = per.map(() => "all");
    else { // aantal verdelen volgens het aantal gekozen onderdelen per module
      const tot = per.reduce((a, x) => a + x.u.length, 0), n = +s.count;
      counts = per.map((x) => Math.floor((n * x.u.length) / tot));
      let rest = n - counts.reduce((a, b) => a + b, 0);
      for (let i = 0; rest > 0; i = (i + 1) % per.length, rest--) counts[i]++;
    }
    const out = [];
    per.forEach((x, i) => { if (counts[i] === 0) return; M[x.c].makeQuiz({ ...s, units: x.u, count: counts[i] }).forEach((q) => out.push(wrap(x.c, q))); });
    return s.ordered ? out : shuffle(out);
  }
  const countAll = (s) => CODES.reduce((a, c) => { const u = unitsOf(s, c); return a + (u && u.length ? M[c].countAll({ ...s, units: u }) : 0); }, 0);
  function fromKey(key, level, s = {}, unitHint) {
    const [c, k] = splitKey(key);
    if (!c || !M[c] || !M[c].fromKey) return null;
    const u = unitsOf(s, c), hint = unitHint ? splitId(unitHint)[1] : undefined;
    return wrap(c, M[c].fromKey(k, level, { ...s, units: u && u.length ? u : undefined }, hint));
  }
  function regen(q, level) {
    const c = q._mod; if (!c) return { ...q };
    const r = M[c].regen ? M[c].regen(unwrap(q), level) : null;
    return r ? wrap(c, r) : fromKey(q.key, level) || { ...q };
  }
  function check(given, q, level) {
    const c = q._mod || splitKey(q.key)[0];
    const r = M[c].check(given, unwrap(q), level);
    if (r.tag) r.tag = tagIn(c, r.tag);
    return r;
  }
  function conclusions(results) {
    const per = CODES.map((c) => ({ c, rs: results.filter((r) => r.q._mod === c) })).filter((x) => x.rs.length);
    const out = [];
    per.forEach(({ c, rs }) => {
      const conc = M[c].conclusions(rs.map((r) => ({ ...r, tag: tagOut(r.tag), q: unwrap(r.q) })));
      conc.forEach((x) => out.push(per.length > 1 ? { ...x, text: `<b>${big(c)}</b> · ${x.text}` } : x));
    });
    return out;
  }
  function kaarten(s) {
    const out = [];
    CODES.forEach((c) => {
      const m = M[c]; if (!m.kaarten) return;
      const u = unitsOf(s, c);
      if (u && !u.length) return;
      m.kaarten(u ? { ...s, units: u } : s).forEach((k) => out.push({ ...k, key: `${c}/${k.key}`, unit: pu(c, k.unit), na: k.na ? `${c}/${k.na}` : k.na, page: k.page ? `${big(c)} p.${String(k.page).replace(/^p\.?\s*/, "")}` : big(c) }));
    });
    return out;
  }

  const eerste = M[CODES[0]] || {};
  Vakken.register({
    id: "wiskunde-2", vak: "Wiskunde", icon: "📐", theme: eerste.theme || "blue",
    titel: "Alle modules", klas: "2de middelbaar",
    bron: `leerwerkboek wiskunde 2de middelbaar – modules ${CODES.map((c) => +c.slice(1)).join(", ")}`,
    groups, units,
    quick: [
      { label: "Alles", select: () => true },
      ...CODES.map((c) => ({ label: `${ICON[c] || "📘"} ${big(c)} ${NAAM[c] || M[c].titel}`, select: (u) => u.module === c })),
      // consolidatie = gemengde toets over de voorgaande modules (zodra minstens één ervan bestaat)
      ...Object.entries(CONSOL).filter(([, ms]) => ms.some((c) => M[c])).map(([k, ms]) => ({ label: `🧩 ${big(k)} Consolidatie (${ms.filter((c) => M[c]).map(big).join(", ")})`, select: (u) => ms.includes(u.module) })),
    ],
    settings: [],
    levels: eerste.levels, allInfo: eerste.allInfo,
    statusText, tags,
    makeQuiz, countAll, check, conclusions, regen, fromKey,
    kaarten, kaartUnits,
    _MODS: M, _wrap: wrap,
  });
})();
