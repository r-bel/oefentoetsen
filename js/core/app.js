// ============================================================
// Gedeelde interface voor alle vakken:
// hoofdmenu (vakken) → instellingen → toets → resultaat, en "Mijn voortgang".
// Bevat geen vak-specifieke kennis: alles komt uit de vakmodules.
// ============================================================
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const cfg = window.APP_CONFIG || {};
  const LEVEL_NAME = { easy: "makkelijk", normal: "normaal", hard: "moeilijk" };
  const fmtDate = (iso) => { const d = new Date(iso); return d.toLocaleDateString("nl-BE", { day: "numeric", month: "short" }) + " " + d.toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit" }); };
  const toast = (msg) => { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 3200); };
  // paginaverwijzing: "p.12" bij een getal, anders de tekst zelf (bv. "§3.4 · nr. 370")
  const pg = (x) => (x === undefined || x === null || x === "" ? "" : /^\d/.test(String(x)) ? "p." + esc(x) : esc(x));
  const groupOf = (vak, id) => vak.groups.find((g) => g.id === id) || { id, short: id, titel: id };

  let vak = null;     // actief vak
  let state = null;   // lopende toets
  window.__oefState = () => state; // voor automatische tests

  // ============================================================
  // SCHERMEN & ROUTER (#/ = menu, #v/<id> = vak, #voortgang[/<id>])
  // ============================================================
  function show(id) {
    $$(".screen").forEach((s) => s.classList.toggle("active", s.id === id));
    $("#stopBtn").classList.toggle("hidden", id !== "screen-quiz");
    $("#homeLink").classList.toggle("hidden", id === "screen-home");
    window.scrollTo(0, 0);
  }
  function setTheme(theme) { document.body.dataset.theme = theme || "indigo"; }
  function route() {
    const h = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
    const parts = h.split("/");
    if (parts[0] === "v" && Vakken.get(parts[1])) {
      const v = Vakken.get(parts[1]);
      // #v/<id>/plan[/<toetsId>]: instellingen met het planformulier open
      if (parts[2] === "plan") { const t = parts[3] && Store.toets(parts[3]); openSetup(v, t ? t.sel : null); return window.StudieUI && StudieUI.openPlanForm(v, t); }
      return openSetup(v);
    }
    if (parts[0] === "doorloop" && Vakken.get(parts[1])) return openDlReport(Vakken.get(parts[1]));
    if (window.StudieUI && StudieUI.route(h)) return;
    if (h.startsWith("voortgang")) return openProgress(h.split("/")[1]);
    openHome();
  }
  window.addEventListener("hashchange", route);

  // ============================================================
  // PROFIEL (leerling) – lokaal, geen login
  // ============================================================
  function renderProfile() {
    const sel = $("#profileSel");
    sel.innerHTML = Store.profiles().map((p) => `<option value="${p.id}" ${p.id === Store.activeId() ? "selected" : ""}>${esc(p.name)}</option>`).join("") +
      `<option value="__new">+ Nieuwe leerling…</option><option value="__rename">✎ Naam wijzigen…</option>`;
  }
  $("#profileSel").addEventListener("change", (e) => {
    const v = e.target.value;
    if (v === "__new" || v === "__rename") {
      $("#profileForm").classList.remove("hidden");
      $("#profileForm").dataset.mode = v;
      $("#profileName").value = v === "__rename" ? Store.activeName() : "";
      $("#profileName").placeholder = v === "__new" ? "Naam van de leerling" : "Nieuwe naam";
      $("#profileName").focus();
      renderProfile();
      return;
    }
    Store.setActive(v); renderProfile(); route();
  });
  $("#profileForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#profileName").value.trim();
    if (name) {
      if ($("#profileForm").dataset.mode === "__rename") Store.renameProfile(Store.activeId(), name);
      else Store.addProfile(name);
    }
    $("#profileForm").classList.add("hidden");
    renderProfile(); route();
  });
  $("#profileCancel").addEventListener("click", () => $("#profileForm").classList.add("hidden"));

  // ============================================================
  // HOOFDMENU: vakken
  // ============================================================
  function openHome() {
    vak = null; setTheme("indigo");
    document.title = cfg.titel || "Oefentoetsen";
    const byVak = {};
    Vakken.list.forEach((v) => (byVak[v.vak] = byVak[v.vak] || []).push(v));
    $("#vakList").innerHTML = Object.entries(byVak).map(([naam, mods]) => `
      <div class="vakgroup"><h2>${esc(naam)}</h2><div class="vakcards">` + mods.map((m) => {
        const ss = Store.sessions(m.id);
        const last = ss[ss.length - 1];
        return `<a class="vakcard theme-${m.theme}" href="#v/${m.id}">
          <span class="vakicon">${m.icon}</span>
          <span class="vakbody"><b>${esc(m.titel)}</b><small>${esc(m.klas)} · ${esc(m.bron)}</small>
          <span class="vakstat">${ss.length ? `${ss.length} ${ss.length === 1 ? "toets" : "toetsen"} · laatste ${last.pct}%` : "nog niet geoefend"}</span></span>
          <span class="vakgo">›</span></a>`;
      }).join("") + `</div></div>`).join("");
    $("#homeProgressBtn").classList.toggle("hidden", !Store.sessions().length);
    if (window.StudieUI) StudieUI.renderToday();
    show("screen-home");
    Analytics.page("/", "Menu");
  }

  // ============================================================
  // INSTELLINGEN per vak (opgebouwd uit de vakmodule)
  // ============================================================
  function openSetup(v, preset) {
    vak = v; setTheme(v.theme);
    document.title = `${v.vak} – ${v.titel}`;
    $("#setupIcon").textContent = v.icon;
    $("#setupVak").textContent = `${v.vak} · ${v.klas}`;
    $("#setupTitle").textContent = v.titel;
    $("#setupBron").textContent = v.bron;
    let n = 1;
    const sec = (label, inner, extra = "") => `<div class="section-label">${n++}. ${label}</div>${inner}${extra}`;
    // 1. onderdelen
    const quick = `<div class="quick">${(v.quick || []).map((q, i) => `<button type="button" class="chipbtn" data-quick="${i}">${q.label}</button>`).join("")}<button type="button" class="chipbtn" data-quick="none">Niets</button></div>`;
    const tree = `<div id="unitTree" class="tree">` + v.groups.map((g) => {
      const items = v.units.filter((u) => u.group === g.id);
      if (!items.length) return "";
      const kinds = v.kinds ? Object.keys(v.kinds) : [null];
      const block = (list, title) => !list.length ? "" : `<div class="kindgroup">${title ? `<div class="kindtitle">${esc(title)}</div>` : ""}` + list.map((u) =>
        `<label class="unit"><input type="checkbox" class="unit-cb" data-group="${g.id}" value="${u.id}" ${u.defaultOn !== false ? "checked" : ""}> ${esc(u.label)} <small>${pg(u.page)}</small></label>`).join("") + `</div>`;
      const body = kinds.map((k) => block(items.filter((u) => !k || u.kind === k), k && v.kinds[k])).join("");
      return `<details class="mission" ${g.closed ? "" : "open"}><summary><label><input type="checkbox" class="mission-cb" data-group="${g.id}"> ${esc(g.titel)} ${g.p ? `<small class="muted">${pg(g.p)}</small>` : ""}</label></summary><div class="kinds ${kinds.length > 1 ? "" : "single"}">${body}</div></details>`;
    }).join("") + `</div>`;
    let html = sec("Wat wil je oefenen?", quick + tree);
    // extra instellingen van het vak (bv. richting bij talen)
    (v.settings || []).forEach((s) => {
      if (s.type === "radio") html += sec(s.label, `<div class="seg seg${s.options.length}">${s.options.map((o) => `<label><input type="radio" name="x-${s.key}" value="${o.v}" ${o.v === s.default ? "checked" : ""}><span>${o.label}</span></label>`).join("")}</div>`);
      // meerkeuze-vinkjes (bv. welke tijden): waarde = lijst van aangevinkte opties
      if (s.type === "checks") html += sec(s.label, `<div class="seg ${s.options.length <= 5 ? "seg" + s.options.length : "seg3"} checks">${s.options.map((o) => `<label><input type="checkbox" name="x-${s.key}" value="${o.v}" ${(s.default || []).includes(o.v) ? "checked" : ""}><span>${o.label}</span></label>`).join("")}</div>` + (s.hint ? `<div class="muted small">${s.hint}</div>` : ""));
      // bereik: "van nr. … tot nr. …" met snelkeuzes (bv. per paragraaf)
      if (s.type === "range") html += sec(s.label, `<div class="rangebox"><label>van ${s.word || "nr."} <input type="number" id="x-${s.key}-from" class="answer rangeinp" min="${s.min}" max="${s.max}" value="${s.default[0]}" inputmode="numeric"></label>
        <label>tot ${s.word || "nr."} <input type="number" id="x-${s.key}-to" class="answer rangeinp" min="${s.min}" max="${s.max}" value="${s.default[1]}" inputmode="numeric"></label></div>` +
        (s.presets ? `<div class="quick rangepresets">${s.presets.map((p, i) => `<button type="button" class="chipbtn" data-range="${s.key}" data-i="${i}">${p.label} <small>${p.v[0]}–${p.v[1]}</small></button>`).join("")}</div>` : "") +
        (s.hint ? `<div class="muted small">${s.hint}</div>` : ""));
    });
    html += sec("Moeilijkheid", `<div class="seg seg3 tall">${["easy", "normal", "hard"].map((l) => `<label><input type="radio" name="level" value="${l}" ${l === "normal" ? "checked" : ""}><span><b>${v.levels[l].title}</b><small>${v.levels[l].desc}</small></span></label>`).join("")}</div>`);
    html += sec("Aantal vragen", `<div class="seg seg5">${["10", "20", "30", "50"].map((c) => `<label><input type="radio" name="count" value="${c}" ${c === "20" ? "checked" : ""}><span>${c}</span></label>`).join("")}<label><input type="radio" name="count" value="all"><span>Alle 🎯</span></label></div>`,
      `<div id="allInfo" class="allinfo hidden"><div>${v.allInfo || "<b>Eindtoets-modus:</b> alle leerstof van de gekozen onderdelen komt aan bod."}</div>` +
      (v.settings || []).filter((s) => s.type === "checkbox").map((s) => `<label class="check" data-cb="${s.key}"><input type="checkbox" id="x-${s.key}" ${s.default ? "checked" : ""}> ${s.label}</label>`).join("") + `</div>`);
    $("#setupBody").innerHTML = html;

    $$(".mission-cb").forEach((cb) => cb.addEventListener("change", () => { $$(`.unit-cb[data-group="${cb.dataset.group}"]`).forEach((u) => (u.checked = cb.checked)); sync(); }));
    $$(".rangeinp").forEach((el) => el.addEventListener("input", sync));
    $$("[data-range]").forEach((b) => b.addEventListener("click", () => {
      const st = v.settings.find((x) => x.key === b.dataset.range), p = st.presets[+b.dataset.i];
      $(`#x-${st.key}-from`).value = p.v[0]; $(`#x-${st.key}-to`).value = p.v[1]; sync();
    }));
    $$(".unit-cb, #setupBody input[type=radio], #setupBody input[type=checkbox]").forEach((el) => el.addEventListener("change", sync));
    $$("[data-quick]").forEach((b) => b.addEventListener("click", () => {
      const q = b.dataset.quick === "none" ? null : v.quick[+b.dataset.quick];
      $$(".unit-cb").forEach((cb) => (cb.checked = q ? !!q.select(v.units.find((u) => u.id === cb.value)) : false));
      openChecked(!!q);
      sync();
    }));
    $("#planForm").classList.add("hidden");
    applySettings(preset || Store.getPrefs(v.id));
    openChecked();
    renderDlBox(v);
    sync();
    show("screen-setup");
    Analytics.page("/v/" + v.id, v.vak + " – " + v.titel);
  }
  function readSettings() {
    const s = {
      units: $$(".unit-cb:checked").map((c) => c.value),
      level: $('input[name="level"]:checked').value,
      count: ((x) => (x === "all" ? "all" : +x))($('input[name="count"]:checked').value),
    };
    (vak.settings || []).forEach((x) => {
      if (x.type === "radio") s[x.key] = $(`input[name="x-${x.key}"]:checked`).value;
      else if (x.type === "checks") s[x.key] = $$(`input[name="x-${x.key}"]:checked`).map((c) => c.value);
      else if (x.type === "range") {
        let a = parseInt($(`#x-${x.key}-from`).value, 10), b = parseInt($(`#x-${x.key}-to`).value, 10);
        if (isNaN(a)) a = x.min; if (isNaN(b)) b = x.max;
        if (a > b) [a, b] = [b, a];
        s[x.key] = [Math.max(x.min, a), Math.min(x.max, b)];
      } else s[x.key] = $(`#x-${x.key}`).checked;
    });
    return s;
  }
  function applySettings(s) {
    if (!s) return;
    if (Array.isArray(s.units)) $$(".unit-cb").forEach((c) => (c.checked = s.units.includes(c.value)));
    const set = (n, val) => { const el = $(`input[name="${n}"][value="${val}"]`); if (el) el.checked = true; };
    set("level", s.level); set("count", s.count);
    (vak.settings || []).forEach((x) => {
      if (s[x.key] === undefined) return;
      if (x.type === "radio") set("x-" + x.key, s[x.key]);
      else if (x.type === "checks") { if (Array.isArray(s[x.key])) $$(`input[name="x-${x.key}"]`).forEach((c) => (c.checked = s[x.key].includes(c.value))); }
      else if (x.type === "range") { if (Array.isArray(s[x.key])) { $(`#x-${x.key}-from`).value = s[x.key][0]; $(`#x-${x.key}-to`).value = s[x.key][1]; } }
      else $(`#x-${x.key}`).checked = !!s[x.key];
    });
  }
  // een dichtgeklapte groep met aangevinkte onderdelen gaat open (anders zie je niet wat er gekozen is)
  // na een snelknop (close): groepen zonder keuze klappen dicht, zodat de gekozen onderdelen meteen in beeld staan
  function openChecked(close) { $$("#unitTree details.mission").forEach((d) => { const on = !!d.querySelector(".unit-cb:checked"); if (on) d.open = true; else if (close) d.open = false; }); }
  function sync() {
    $$(".mission-cb").forEach((cb) => {
      const units = $$(`.unit-cb[data-group="${cb.dataset.group}"]`);
      const k = units.filter((u) => u.checked).length;
      cb.checked = k === units.length; cb.indeterminate = k > 0 && k < units.length;
    });
    const s = readSettings(), k = s.units.length;
    $("#allInfo").classList.toggle("hidden", s.count !== "all");
    (vak.settings || []).filter((x) => x.type === "checkbox" && x.showIf).forEach((x) => $(`[data-cb="${x.key}"]`).classList.toggle("hidden", !x.showIf(s)));
    (vak.settings || []).filter((x) => x.type === "range").forEach((x) => $$(`[data-range="${x.key}"]`).forEach((b) => { const p = x.presets[+b.dataset.i].v; b.classList.toggle("on", p[0] === s[x.key][0] && p[1] === s[x.key][1]); }));
    const n = s.count === "all" ? vak.countAll(s) : s.count;
    const plan = errorPlan(vak);
    $("#errorQuizBtn").classList.toggle("hidden", !plan.items.length && !plan.units.length);
    $("#errorQuizInfo").textContent = plan.items.length || plan.units.length ? `${plan.items.length} ${plan.items.length === 1 ? "vraag" : "vragen"} die eerder fout gingen` + (plan.units.length ? ` · ${plan.units.length} zwakke ${plan.units.length === 1 ? "onderdeel" : "onderdelen"}` : "") + (plan.recurring.length ? ` · terugkerend: ${plan.recurring.map((t) => vak.tags[t].short || vak.tags[t].title).join(", ")}` : "") : "";
    if (window.StudieUI) StudieUI.syncSetup(vak, s);
    syncWoordBox(vak);
    $("#setupMsg").textContent = !k ? "Kies minstens één onderdeel"
      : `${k} ${k === 1 ? "onderdeel" : "onderdelen"} gekozen · ${n} vragen` + (vak.describe ? " · " + vak.describe(s) : "");
  }

  // ============================================================
  // INSTELLINGEN ALS LEESBARE TEKST (voor de geschiedenis)
  // ============================================================
  const plain = (h) => String(h ?? "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  function describeSettings(v, s, extra = {}) {
    const parts = [];
    const ids = s.units || [];
    const labels = v.units.filter((u) => ids.includes(u.id)).map((u) => u.label);
    if (extra.mode === "fouten") parts.push("Op basis van je fouten" + (extra.nItems ? ` (${extra.nItems} vragen die eerder fout gingen` + (extra.nUnits ? `, aangevuld uit ${extra.nUnits} zwakke onderdelen)` : ")") : ""));
    else if (extra.retry) parts.push("Herhaling van fouten");
    else if (ids.length >= v.units.length) parts.push("alle onderdelen");
    else {
      // hele groepen (missie/doel) samenvatten
      const full = v.groups.filter((g) => { const us = v.units.filter((u) => u.group === g.id); return us.length && us.every((u) => ids.includes(u.id)); });
      const rest = labels.filter((l) => !full.some((g) => v.units.some((u) => u.group === g.id && u.label === l)));
      const txt = [...full.map((g) => g.titel), ...rest];
      parts.push(txt.length <= 3 ? txt.join(", ") : `${txt.slice(0, 3).join(", ")} … (+${txt.length - 3})`);
    }
    (v.settings || []).forEach((x) => {
      const val = s[x.key];
      if (val === undefined) return;
      if (x.type === "radio") { const o = x.options.find((o) => o.v === val); if (o) parts.push(plain(x.label).replace(/\s*\(.*\)$/, "") + ": " + plain(o.label)); }
      else if (x.type === "checks" && Array.isArray(val) && val.length < x.options.length) parts.push(plain(x.label).replace(/\s*\(.*\)$/, "").replace(/\?$/, "") + ": " + (val.length ? x.options.filter((o) => val.includes(o.v)).map((o) => plain(o.label)).join(", ") : "geen"));
      else if (x.type === "range" && Array.isArray(val)) parts.push(`${x.word || "nr."} ${val[0]}–${val[1]}`);
      else if (x.type === "checkbox" && val && (!x.showIf || x.showIf(s)) && s.count === "all") parts.push(plain(x.label));
    });
    parts.push(s.count === "all" ? "eindtoets (alles)" : `${s.count} vragen`);
    return parts.join(" · ");
  }

  // ============================================================
  // FOUTGERICHTE TOETS: stelt een toets samen uit wat eerder fout ging
  //   1. vragen/woorden die fout gingen (vooral recent en herhaaldelijk)
  //   2. aangevuld met onderdelen met een lage score of terugkerende fouttypes
  // ============================================================
  // only = optioneel: enkel deze onderdelen (bv. de leerstof van een geplande toets)
  function errorPlan(v, only) {
    const items = Store.items(v.id).filter((i) => i.n > i.ok && (i.ok / i.n < 0.8 || i.lastOk === false) && (!only || only.includes(i.unit)));
    items.forEach((i) => { const age = (Date.now() - new Date(i.last).getTime()) / 864e5; i.score = (i.n - i.ok) * 2 + (i.lastOk === false ? 3 : 0) - Math.min(age, 30) / 10; });
    items.sort((a, b) => b.score - a.score);
    const S = Store.summary(v.id, "all");
    const weakUnits = Object.entries(S.units).filter(([, u]) => u.n >= 3 && u.pct < 75).map(([id]) => id);
    const recurring = Object.entries(S.tags).filter(([t, x]) => t !== "fout" && x.sessions >= 2 && v.tags && v.tags[t]).map(([t]) => t);
    const tagUnits = Object.keys(Store.unitsForTags(v.id, recurring));
    const units = [...new Set([...weakUnits, ...tagUnits])].filter((id) => v.units.some((u) => u.id === id) && (!only || only.includes(id)));
    return { items, units, recurring };
  }
  function buildErrorQuiz(v, s) {
    const N = s.count === "all" ? 30 : s.count;
    const plan = errorPlan(v, s.plan ? s.units : null), out = [], keys = new Set();
    if (v.fromKey) for (const it of plan.items) {
      if (out.length >= N) break;
      let q = null; try { q = v.fromKey(it.key, s.level, s); } catch (e) { q = null; }
      if (q && !keys.has(q.key || it.key)) { keys.add(q.key || it.key); out.push(q); }
    }
    const nItems = out.length;
    for (let t = 0; t < 4 && out.length < N && plan.units.length; t++) {
      const extra = v.makeQuiz({ ...s, units: plan.units, count: N - out.length });
      extra.forEach((q) => { if (out.length < N && !(q.key && keys.has(q.key))) { if (q.key) keys.add(q.key); out.push(q); } });
    }
    return { questions: out.sort(() => Math.random() - 0.5), nItems, nUnits: plan.units.length, plan };
  }
  function startErrorQuiz(v, s) {
    vak = v; setTheme(v.theme);
    const r = buildErrorQuiz(v, s);
    if (!r.questions.length) { toast("Nog geen fouten om te herhalen. Maak eerst een paar gewone toetsen."); return; }
    const settings = { ...s, mode: "fouten", units: [...new Set(r.questions.map((q) => q.unit))], count: r.questions.length };
    settings.desc = (s.descPrefix || "") + describeSettings(v, settings, { mode: "fouten", nItems: r.nItems, nUnits: r.nItems < r.questions.length ? r.nUnits : 0 });
    start(settings, r.questions, false, true);
  }


  // ============================================================
  // SLECHTST GEKENDE WOORDEN (taalvakken): foutendensiteit per woord
  //   vak.woord(key) → { id, label } | null   (welke vraag/kaart hoort bij welk woord)
  //   vak.woordKeys(id) → [sleutels]           (standaardvraag als er geen foute vraag gekend is)
  //   densiteit = gewogen aandeel fouten in de laatste pogingen (recentste telt het zwaarst, ×0,75 per oudere poging),
  //   met een kleine voorkennis zodat één enkele poging niet alles bepaalt.
  // ============================================================
  const WD_DECAY = 0.75, WD_DREMPEL = 0.3;
  function woordDens(h) { let num = 0, den = 0, w = 1; for (let i = h.length - 1; i >= 0; i--) { if (h[i] === "0") num += w; den += w; w *= WD_DECAY; } return (num + 0.15) / (den + 1); }
  function woordStats(v) {
    if (!v.woord) return null;
    const W = Store.woorden(v.id), out = {};
    Object.entries(W).forEach(([id, e]) => (out[id] = { id, label: e.label || id, h: e.h || "", n: e.n || 0, f: e.f || 0, last: e.last || "", keys: {} }));
    // vragen per woord (ook van vóór deze functie bestond: zo is de lijst meteen bruikbaar)
    Store.items(v.id).forEach((it) => {
      let w = null; try { w = v.woord(it.key); } catch (e) { w = null; }
      if (!w) return;
      const o = (out[w.id] = out[w.id] || { id: w.id, label: w.label || it.label, h: "", n: 0, f: 0, last: "", keys: {}, oud: true });
      o.keys[it.key] = it.n - it.ok + (it.lastOk === false ? 2 : 0);
      if (o.oud) { o.n += it.n; o.f += it.n - it.ok; if ((it.last || "") > o.last) { o.last = it.last; o.lastOk = it.lastOk; } }
      if (!o.label) o.label = w.label;
    });
    return Object.values(out).map((o) => {
      if (o.oud) { const f = Math.min(o.f, 8), ok = Math.min(o.n - o.f, 8); o.h = "0".repeat(f) + "1".repeat(ok); if (o.lastOk === false && f) o.h = "0".repeat(f - 1) + "1".repeat(ok) + "0"; }
      o.d = woordDens(o.h);
      return o;
    }).filter((o) => o.h.length);
  }
  // de woorden binnen de keuze bovenaan (onderdelen, bereik, woordsoorten, richting …): per woord de sleutels "onderdeel¦sleutel"
  const wsCache = { unit: {}, sel: {} };
  function woordSelectie(v, s) {
    const ck = v.id + "|" + JSON.stringify(s);
    if (wsCache.sel[ck]) return wsCache.sel[ck];
    const units = (s.units || []).filter((id) => {
      const ok = wsCache.unit[v.id + "|" + id];
      if (ok !== undefined) return ok;
      let q = null; try { q = v.makeQuiz({ ...s, units: [id], count: 1 })[0]; } catch (e) { q = null; }
      let w = null; try { w = q && q.key && v.woord(q.key); } catch (e) { w = null; }
      if (q) wsCache.unit[v.id + "|" + id] = !!w; // geen vraag (bv. leeg bereik): niet onthouden
      return !!w;
    });
    const per = {};
    if (units.length) doorloopKeys(v, { ...s, units, bothDirs: s.dir === "both" ? true : s.bothDirs }).forEach((e) => {
      const [, key] = dlSplit(e); let w = null; try { w = v.woord(key); } catch (er) { w = null; }
      if (w) (per[w.id] = per[w.id] || []).push(e);
    });
    const r = { per, n: Object.keys(per).length };
    wsCache.sel = { [ck]: r };
    return r;
  }
  // sel = woordSelectie(…) → enkel woorden binnen de keuze; zonder sel: alle woorden van het vak
  function zwakkeWoorden(v, sel) {
    const st = woordStats(v);
    if (!st) return null;
    return st.filter((o) => o.d >= WD_DREMPEL && o.h.includes("0") && (!sel || sel.per[o.id])).sort((a, b) => b.d - a.d || b.f - a.f || (a.last < b.last ? 1 : -1));
  }
  function startWoordToets(v, s, N, metKeuze = true) {
    const sel = metKeuze ? woordSelectie(v, s) : null;
    const zw = zwakkeWoorden(v, sel) || [];
    const out = [], seen = new Set();
    for (const o of zw) {
      if (out.length >= N) break;
      const fout = (e) => o.keys[dlSplit(e)[1]] || 0;
      const kand = sel ? sel.per[o.id].slice().sort((a, b) => fout(b) - fout(a)).map(dlSplit)
        : [...Object.entries(o.keys).sort((a, b) => b[1] - a[1]).map(([k]) => ["", k]), ...((v.woordKeys && v.woordKeys(o.id)) || []).map((k) => ["", k])];
      for (const [u, k] of kand) {
        if (seen.has(k)) continue;
        let q = null; try { q = sel ? v.fromKey(k, s.level, { ...s }, u) : v.fromKey(k, s.level, { ...s, bereik: undefined }); } catch (e) { q = null; }
        if (q) { seen.add(k); out.push(q); break; }
      }
    }
    if (!out.length) { toast(sel ? "Geen woorden met veel fouten binnen je keuze. Kies meer onderdelen of een groter bereik." : "Nog geen woorden met fouten. Maak eerst een paar toetsen of oefen met de kaarten."); return; }
    vak = v; setTheme(v.theme);
    const settings = { ...s, mode: "woorden", woordKeuze: !!sel, units: [...new Set(out.map((q) => q.unit))], count: out.length };
    settings.desc = `🧠 De ${out.length} slechtst gekende woorden${sel ? " (binnen de keuze)" : ""} · niveau ${LEVEL_NAME[s.level] || s.level}`;
    start(settings, out.sort(() => Math.random() - 0.5), false, true);
  }
  const densBar = (d) => `<span class="densbar"><i style="width:${Math.round(d * 100)}%"></i></span>`;
  function woordTabel(zw, max) {
    return `<table class="woordtab"><thead><tr><th>Woord</th><th>fout</th><th>laatste keren</th><th>densiteit</th></tr></thead><tbody>` +
      zw.slice(0, max).map((o) => `<tr><td>${esc(o.label)}</td><td class="nowrap">${o.f}/${o.n}</td><td class="hist">${o.h.slice(-8).split("").map((c) => (c === "1" ? "<b class='hok'>✓</b>" : "<b class='hko'>✗</b>")).join("")}</td><td class="nowrap">${densBar(o.d)} ${Math.round(o.d * 100)}%</td></tr>`).join("") + `</tbody></table>`;
  }
  let wbTimer = null;
  function syncWoordBox(v) {
    const box = $("#wordBox"); if (!box) return;
    box.classList.toggle("hidden", !v.woord);
    if (!v.woord) return;
    clearTimeout(wbTimer);
    wbTimer = setTimeout(() => {
      if (vak !== v) return;
      const s = readSettings(), sel = s.units.length ? woordSelectie(v, s) : { per: {}, n: 0 };
      const st = woordStats(v).filter((o) => sel.per[o.id]), zw = zwakkeWoorden(v, sel);
      $("#wordInfo").innerHTML = !sel.n ? "Er zitten geen woorden in je keuze hierboven: vink onderdelen met woordenschat aan."
        : zw.length ? `Binnen je keuze hierboven (${sel.n} woorden): <b>${zw.length}</b> ${zw.length === 1 ? "woord" : "woorden"} met veel fouten (${st.length} al gevraagd). De toets neemt de woorden met de hoogste foutendensiteit (recente fouten tellen het zwaarst) en vraagt ze zoals je keuze het aangeeft (onderdeel, richting …).`
        : st.length ? `Binnen je keuze hierboven (${sel.n} woorden): geen woorden met veel fouten (${st.length} al gevraagd). Goed bezig!` : `Binnen je keuze hierboven (${sel.n} woorden) werd nog niets gevraagd. Na elke toets en kaartenreeks houdt de app per woord bij hoe vaak het fout ging.`;
      $("#wordStart").disabled = !zw.length;
      const nT = s.count === "all" ? zw.length : Math.min(+s.count, zw.length);
      $("#wordN").innerHTML = zw.length ? `Aantal volgens 'Aantal vragen' hierboven: <b>${nT}</b> ${nT === 1 ? "woord" : "woorden"}${s.count === "all" ? " (alle slecht gekende woorden)" : zw.length > nT ? ` (de ${nT} slechtste van ${zw.length})` : ""}.` : "";
      $("#wordStart").textContent = zw.length ? `🧠 Start de woordentoets (${nT})` : "🧠 Start de woordentoets";
      $("#wordTable").innerHTML = zw.length ? woordTabel(zw, 60) : "";
    }, 200);
  }

  // ============================================================
  // DOORLOOP: alle vragen van de keuze één per één, in de volgorde van de leerstof,
  // met een vaste vraagvorm, in blokken (hervatten), met een rapport per item.
  //  - volgorde: makeQuiz({ count: "all", ordered: true }) → de vakken schudden dan niet (of vak.doorloopKeys)
  //  - vaste vorm: elke vraag wordt gemaakt met fromKey onder een vaste seed per sleutel
  //    en Vakken.vast = true (normaal/moeilijk: typen waar het kan)
  // ============================================================
  function withRandom(fn, body) { const r = Math.random; Math.random = fn; try { return body(); } finally { Math.random = r; } }
  function seeded(str) { let h = 1779033703 ^ str.length; for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } let a = h >>> 0;
    return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // een item van de doorloop = "onderdeel¦sleutel" (zelfde sleutel kan in twee onderdelen voorkomen)
  const SEP = "¦", dlSplit = (e) => { const i = e.indexOf(SEP); return i < 0 ? ["", e] : [e.slice(0, i), e.slice(i + 1)]; };
  function doorloopKeys(v, s) {
    if (v.doorloopKeys) return v.doorloopKeys(s).map(([u, k]) => u + SEP + k);
    const qs = withRandom(seeded("volgorde"), () => v.makeQuiz({ ...s, count: "all", ordered: true }));
    return [...new Set(qs.filter((q) => q.key).map((q) => (q.unit || "") + SEP + q.key))];
  }
  function dlQuestion(v, entry, level, s) {
    const [unit, key] = dlSplit(entry);
    Vakken.vast = true;
    try { return withRandom(seeded(key + "|" + level), () => v.fromKey(key, level, { ...s }, unit)); } catch (e) { return null; } finally { Vakken.vast = false; }
  }
  const dlStats = (dl) => { const r = dl.keys.map((k) => (dl.res || {})[k]).filter(Boolean); return { done: r.length, ok: r.filter((x) => x[0] > 0).length, ko: r.filter((x) => !(x[0] > 0)).length, n: dl.keys.length }; };
  const dlBlocks = (dl) => ({ nr: Math.floor(dl.pos / dl.blok) + 1, of: Math.max(1, Math.ceil(dl.keys.length / dl.blok)) });
  function renderDlBox(v) {
    const dl = Store.doorloop(v.id), box = $("#dlCur");
    $("#dlMsg").textContent = "";
    if (!dl) { box.innerHTML = ""; $("#dlStart").textContent = "📋 Start een doorloop met deze keuze"; return; }
    const st = dlStats(dl), b = dlBlocks(dl), p = Math.round((st.done / st.n) * 100), klaar = dl.pos >= dl.keys.length;
    box.innerHTML = `<div class="dlcur"><div><b>Lopende doorloop</b> <small class="muted">sinds ${fmtDate(dl.created)} · niveau ${LEVEL_NAME[dl.level]}</small></div>
      <div class="small">${esc(dl.desc)}</div>
      <div class="bar"><div class="ok" style="width:${p}%"></div></div>
      <div class="small">${st.done} van ${st.n} gedaan · ✓ ${st.ok} · ✗ ${st.ko}${klaar ? " · <b>alles doorlopen 🎉</b>" : ` · volgend: blok ${b.nr} van ${b.of}`}</div>
      <div class="actions left">${klaar ? "" : `<button type="button" id="dlNext" class="primary">▶ Ga verder: blok ${b.nr} van ${b.of}</button>`}<button type="button" id="dlRep">📊 Rapport</button><button type="button" id="dlStop" class="ghost small">Stoppen</button></div></div>`;
    $("#dlStart").textContent = "📋 Nieuwe doorloop met deze keuze (vervangt de lopende)";
    if ($("#dlNext")) $("#dlNext").addEventListener("click", () => dlNextBlock(v));
    $("#dlRep").addEventListener("click", () => { location.hash = "#doorloop/" + v.id; });
    $("#dlStop").addEventListener("click", (e) => { const bt = e.currentTarget; if (!bt.dataset.armed) { bt.dataset.armed = "1"; bt.textContent = "Zeker? Klik nogmaals om te stoppen"; return; } Store.setDoorloop(v.id, null); renderDlBox(v); });
  }
  function dlStartNew(v) {
    const s = readSettings(), cur = Store.doorloop(v.id), bt = $("#dlStart");
    if (!s.units.length) { $("#dlMsg").textContent = "Kies minstens één onderdeel."; return; }
    if (cur && !bt.dataset.armed) { bt.dataset.armed = "1"; bt.textContent = "Zeker? De lopende doorloop wordt vervangen – klik nogmaals"; setTimeout(() => { delete bt.dataset.armed; renderDlBox(v); }, 5000); return; }
    delete bt.dataset.armed;
    const keys = doorloopKeys(v, s);
    if (!keys.length) { $("#dlMsg").textContent = "Er zijn geen vragen voor deze keuze."; return; }
    const sel = { ...s, count: "all" };
    Store.setPrefs(v.id, s);
    Store.setDoorloop(v.id, { id: Math.random().toString(36).slice(2, 9), created: new Date().toISOString(), sel, level: s.level, blok: +$("#dlBlok").value || 20,
      desc: describeSettings(v, sel).replace(/ · eindtoets \(alles\)$/, ""), keys, pos: 0, res: {}, skip: [] });
    dlNextBlock(v);
  }
  function dlNextBlock(v) {
    vak = v; setTheme(v.theme);
    const dl = Store.doorloop(v.id);
    if (!dl) return;
    const qs = [], skip = [];
    let pos = dl.pos;
    while (qs.length < dl.blok && pos < dl.keys.length) {
      const k = dl.keys[pos++], q = dlQuestion(v, k, dl.level, dl.sel);
      if (q) { q.key = q.key || dlSplit(k)[1]; q._dlKey = k; qs.push(q); } else skip.push(k);
    }
    if (skip.length) Store.setDoorloop(v.id, { ...dl, skip: [...new Set([...(dl.skip || []), ...skip])] });
    if (!qs.length) { Store.setDoorloop(v.id, { ...Store.doorloop(v.id), pos }); toast("Deze doorloop is helemaal klaar."); location.hash = "#doorloop/" + v.id; return; }
    const b = dlBlocks(dl);
    start({ ...dl.sel, count: qs.length, mode: "doorloop", desc: `Doorloop blok ${b.nr} van ${b.of} · ${dl.desc}` }, qs, false, true);
  }
  // na een blok (of een herhaling): resultaten in de doorloop zetten
  function dlRecord(v, results, herh) {
    const dl = Store.doorloop(v.id);
    if (!dl) return;
    const res = { ...dl.res };
    let last = -1;
    results.forEach((r) => {
      const k = r.q._dlKey || (r.q.unit || "") + SEP + r.q.key, prev = res[k], i = dl.keys.indexOf(k);
      if (i < 0) return;
      if (i > last) last = i;
      res[k] = [r.points > 0 ? 1 : 0, Store.strip(r.q.itemLabel || r.q.prompt || k).slice(0, 90), (prev ? prev[2] : 0) + 1, Store.strip(r.q.unitLabel || "")];
    });
    Store.setDoorloop(v.id, { ...dl, res, pos: herh ? dl.pos : Math.max(dl.pos, last + 1) });
  }
  function renderDlCard(v) {
    const card = $("#dlCard"), mode = state.settings.mode;
    card.classList.toggle("hidden", mode !== "doorloop" && mode !== "doorloop-herh");
    if (card.classList.contains("hidden")) return;
    const dl = Store.doorloop(v.id);
    if (!dl) { card.classList.add("hidden"); return; }
    const st = dlStats(dl), b = dlBlocks(dl), klaar = dl.pos >= dl.keys.length;
    card.innerHTML = `<h2>📋 Doorloop: ${st.done} van ${st.n} gedaan</h2><div class="bar"><div class="ok" style="width:${Math.round((st.done / st.n) * 100)}%"></div></div>
      <p class="small">✓ ${st.ok} gekend · ✗ ${st.ko} niet gekend${klaar ? " · <b>alles doorlopen 🎉</b>" : ` · nog ${dl.keys.length - dl.pos} vragen (${b.of - b.nr + 1} blokken)`}</p>
      <div class="actions left">${klaar ? "" : `<button type="button" id="dlNext2" class="primary">▶ Volgend blok (${b.nr} van ${b.of})</button>`}<button type="button" id="dlRep2">📊 Rapport</button></div>`;
    if ($("#dlNext2")) $("#dlNext2").addEventListener("click", () => dlNextBlock(v));
    $("#dlRep2").addEventListener("click", () => { location.hash = "#doorloop/" + v.id; });
  }
  function openDlReport(v) {
    vak = v; setTheme(v.theme);
    const dl = Store.doorloop(v.id);
    if (!dl) { openSetup(v); return; }
    document.title = "Rapport doorloop";
    const st = dlStats(dl), skip = new Set(dl.skip || []);
    const unitOf = (k) => { const r = dl.res[k]; if (r && r[3]) return r[3]; const u = v.units.find((x) => x.id === dlSplit(k)[0]); return u ? u.label : "andere"; };
    const groups = {};
    dl.keys.forEach((k) => { if (skip.has(k)) return; const u = unitOf(k); (groups[u] = groups[u] || []).push(k); });
    $("#dlHead").innerHTML = `${esc(v.vak)} – ${esc(v.titel)} · ${esc(Store.activeName())}<br><small>${esc(dl.desc)} · niveau ${LEVEL_NAME[dl.level]} · gestart ${fmtDate(dl.created)}</small>`;
    $("#dlKpis").innerHTML = `<div><b>${st.done}/${dl.keys.length - skip.size}</b><small>gedaan</small></div><div><b>${st.ok}</b><small>✓ gekend</small></div><div><b>${st.ko}</b><small>✗ niet gekend</small></div><div><b>${st.done ? Math.round((st.ok / st.done) * 100) : 0}%</b><small>score</small></div>`;
    const fout = dl.keys.filter((k) => dl.res[k] && !(dl.res[k][0] > 0));
    $("#dlActions").innerHTML = (dl.pos < dl.keys.length ? `<button type="button" id="dlRepNext" class="primary">▶ Ga verder (blok ${dlBlocks(dl).nr} van ${dlBlocks(dl).of})</button>` : "") +
      (fout.length ? `<button type="button" id="dlRepFout">🔁 Herhaal enkel de niet-gekende (${fout.length})</button>` : "") +
      `<button type="button" id="dlPrint">🖨️ Afdrukken</button><a class="btnlink" href="#v/${v.id}">Terug</a>`;
    $("#dlUnits").innerHTML = `<table><thead><tr><th>Onderdeel</th><th>Gekend</th><th>Gedaan</th><th></th></tr></thead><tbody>` + Object.entries(groups).map(([u, ks]) => {
      const done = ks.filter((k) => dl.res[k]), ok = done.filter((k) => dl.res[k][0] > 0).length, p = done.length ? Math.round((ok / done.length) * 100) : 0;
      return `<tr><td>${esc(u)}</td><td>${ok}/${done.length}</td><td>${done.length}/${ks.length}</td><td>${done.length ? `<div class="bar"><div class="${p >= 80 ? "ok" : p >= 60 ? "warn" : "bad"}" style="width:${p}%"></div></div>` : ""}</td></tr>`;
    }).join("") + `</tbody></table>`;
    $("#dlItems").innerHTML = Object.entries(groups).map(([u, ks]) => `<details class="dlgroup" ${ks.some((k) => dl.res[k] && !(dl.res[k][0] > 0)) ? "open" : ""}><summary><b>${esc(u)}</b> <small class="muted">${ks.filter((k) => dl.res[k] && dl.res[k][0] > 0).length} ✓ · ${ks.filter((k) => dl.res[k] && !(dl.res[k][0] > 0)).length} ✗ · ${ks.filter((k) => !dl.res[k]).length} nog niet</small></summary><ul class="dlitems">` +
      ks.filter((k) => dl.res[k]).map((k) => { const r = dl.res[k]; const ic = r[0] > 0 ? (r[2] > 1 ? "✓²" : "✓") : "✗"; return `<li class="${r[0] > 0 ? "ok" : "bad"}"><span class="ic">${ic}</span>${esc(r[1])}</li>`; }).join("") +
      ((n) => (n ? `<li class="todo"><span class="ic">·</span>nog ${n} ${n === 1 ? "vraag" : "vragen"} niet gevraagd</li>` : ""))(ks.filter((k) => !dl.res[k]).length) + `</ul></details>`).join("");
    if ($("#dlRepNext")) $("#dlRepNext").addEventListener("click", () => dlNextBlock(v));
    if ($("#dlRepFout")) $("#dlRepFout").addEventListener("click", () => {
      const qs = fout.map((k) => { const q = dlQuestion(v, k, dl.level, dl.sel); if (q) q._dlKey = k; return q; }).filter(Boolean);
      start({ ...dl.sel, count: qs.length, mode: "doorloop-herh", desc: `Doorloop: herhaling van ${qs.length} niet-gekende · ${dl.desc}` }, qs, false, true);
    });
    $("#dlPrint").addEventListener("click", () => { $$(".dlgroup").forEach((d) => (d.open = true)); window.print(); });
    show("screen-dl");
  }

  // ============================================================
  // TOETS
  // ============================================================
  function start(settings, questions, isRetry, keepPrefs) {
    questions = questions || vak.makeQuiz(settings);
    if (!questions.length) { $("#setupMsg").textContent = "Kies minstens één onderdeel"; return; }
    if (!isRetry && !keepPrefs) Store.setPrefs(vak.id, settings);
    if (!settings.desc || isRetry) settings = { ...settings, desc: describeSettings(vak, settings, { retry: isRetry, mode: settings.mode }) };
    state = { settings: { ...settings, isRetry: !!isRetry }, questions, i: 0, results: [], answered: false, choice: null, clicks: [], isRetry: !!isRetry };
    show("screen-quiz");
    renderQuestion();
    Analytics.event(`start/${vak.id}/${settings.level}`);
  }
  function insertAt(inp, txt) {
    const s = inp.selectionStart ?? inp.value.length;
    inp.value = inp.value.slice(0, s) + txt + inp.value.slice(inp.selectionEnd ?? s);
    inp.focus(); inp.setSelectionRange(s + txt.length, s + txt.length);
  }

  function renderQuestion() {
    const q = state.questions[state.i];
    Object.assign(state, { answered: false, choice: null, clicks: [], lastInput: null, mapSel: null });
    $("#progressBar").style.width = (state.i / state.questions.length) * 100 + "%";
    $("#qCounter").textContent = `Vraag ${state.i + 1} van ${state.questions.length}`;
    $("#qTopic").textContent = q.unitLabel;
    $("#qInstruction").innerHTML = q.instruction;
    $("#qPrompt").innerHTML = q.prompt || "";
    $("#qPrompt").className = "prompt " + (q.promptClass || "");
    $("#qHint").textContent = q.hint || "";
    $("#qFigure").innerHTML = q.svg || "";
    $("#qFigure").classList.remove("zoom"); $("#qFigure").onclick = null;
    $("#qFeedback").innerHTML = ""; $("#qFeedback").className = "feedback";
    $("#nextBtn").textContent = "Controleer ✓";
    const area = $("#qAnswerArea");

    if (q.mode === "mc") {
      area.innerHTML = `<div class="options">${q.options.map((o, k) => `<button class="option ${o.cls || ""}" data-k="${k}"><span class="key">${k + 1}</span><span>${o.html}</span></button>`).join("")}</div>`;
      $$(".option").forEach((b) => b.addEventListener("click", () => {
        if (state.answered) return;
        $$(".option").forEach((x) => x.classList.remove("selected"));
        b.classList.add("selected"); state.choice = q.options[+b.dataset.k].v;
        submit();
      }));
    } else if (q.mode === "text" || q.mode === "num") {
      const helpers = q.mode === "num" ? ["−"] : q.helpers || [];
      const keyboard = q.mode === "text" && vak.keyboard && !q.noKeyboard ? `<div class="acc-label">${esc(vak.keyboardLabel || "")}</div><div class="accents">${vak.keyboard.map((a) => `<button type="button" class="acc">${a}</button>`).join("")}</div>` : "";
      area.innerHTML = q.long ? `<div class="row-input"><textarea id="answer" class="answer longans" rows="3" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(q.ph || "Typ je vertaling…")}"></textarea></div>` + keyboard : `<div class="row-input"><input id="answer" class="answer ${q.short || q.mode === "num" ? "shortans" : ""}" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="${q.mode === "num" ? "decimal" : "text"}" placeholder="${q.mode === "num" ? "getal" : "Typ je antwoord…"}">${q.unitSuffix ? `<span class="suffix">${esc(q.unitSuffix)}</span>` : ""}</div>` +
        (helpers.length ? `<div class="helpers">${helpers.map((h) => `<button type="button" class="hlp acc">${h}</button>`).join("")}</div>` : "") + keyboard;
      const inp = $("#answer");
      // optioneel: het vak toont wat je typt als wiskunde (bv. 2^-3 → 2⁻³)
      if (q.preview) { area.insertAdjacentHTML("beforeend", `<div id="ansPreview" class="anspreview"></div>`); const upd = () => { const el = $("#ansPreview"); if (!el || !inp.isConnected) return; let h = ""; try { h = inp.value.trim() ? q.preview(inp.value) : ""; } catch (e) { h = ""; } el.innerHTML = h ? `jij schrijft: ${h}` : ""; }; inp.addEventListener("input", upd); area.onclick = () => setTimeout(upd, 0); }
      else area.onclick = null;
      $$("#qAnswerArea .acc").forEach((b) => b.addEventListener("click", () => insertAt(inp, b.textContent === "−" ? "-" : b.textContent)));
      setTimeout(() => inp.isConnected && inp.focus(), 30);
    } else if (q.mode === "coord") {
      area.innerHTML = `<div class="coordwrap">${q.coordLabel || "co(A′)"} = (<input id="cx" class="answer" type="text" inputmode="numeric" autocomplete="off" placeholder="x">,<input id="cy" class="answer" type="text" inputmode="numeric" autocomplete="off" placeholder="y">)</div>
        <div class="helpers"><button type="button" class="hlp">−</button><small class="muted" style="align-self:center">minteken in het actieve vakje</small></div>`;
      ["#cx", "#cy"].forEach((id) => $(id).addEventListener("focus", () => (state.lastInput = $(id))));
      $(".hlp").addEventListener("click", () => insertAt(state.lastInput || $("#cx"), "-"));
      $("#cx").addEventListener("keydown", (e) => { if (e.key === "Enter" && !$("#cy").value) { e.preventDefault(); e.stopPropagation(); $("#cy").focus(); } });
      setTimeout(() => $("#cx") && $("#cx").focus(), 30);
    } else if (q.mode === "order") {
      // zinsbouw: tik de stukken in de juiste volgorde
      area.innerHTML = `<div class="orderline" id="orderLine"></div><div class="orderpool" id="orderPool"></div>
        <div class="clickinfo"><span class="muted small">Tik de stukken in de juiste volgorde. Tik opnieuw om terug te zetten.</span><button type="button" id="clearOrder" class="small">Wis</button></div>`;
      state.order = [];
      const draw = () => {
        const ch = (c) => (q.chunkHtml ? q.chunkHtml(c) : esc(c));
        $("#orderLine").innerHTML = state.order.length ? state.order.map((k, i) => `<button type="button" class="chunk on" data-pos="${i}">${ch(q.chunks[k])}</button>`).join("") : `<span class="muted small">${esc(q.orderPh || "… jouw zin …")}</span>`;
        $("#orderPool").innerHTML = q.chunks.map((c, k) => state.order.includes(k) ? "" : `<button type="button" class="chunk" data-k="${k}">${ch(c)}</button>`).join("");
        $$("#orderPool .chunk").forEach((b) => b.addEventListener("click", () => { if (state.answered) return; state.order.push(+b.dataset.k); draw(); }));
        $$("#orderLine .chunk").forEach((b) => b.addEventListener("click", () => { if (state.answered) return; state.order.splice(+b.dataset.pos, 1); draw(); }));
      };
      $("#clearOrder").addEventListener("click", () => { if (!state.answered) { state.order = []; draw(); } });
      draw();
    } else if (q.mode === "fields") {
      // meerdere invulvakjes (bv. quotiënt en rest, VM en NM, uur-min-s)
      area.innerHTML = `<div class="fields">${q.fields.map((f, i) => `<label class="fld">${f.label ? `<span class="fldlbl">${f.label}</span>` : ""}<input id="fld${i}" class="answer ${f.short ? "shortans" : ""}" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="${f.num ? "decimal" : "text"}" placeholder="${esc(f.ph || "")}">${f.suffix ? `<span class="suffix">${esc(f.suffix)}</span>` : ""}</label>`).join("")}</div>`;
      q.fields.forEach((f, i) => $(`#fld${i}`).addEventListener("keydown", (e) => {
        const nxt = $(`#fld${i + 1}`);
        if (e.key === "Enter" && nxt && !nxt.value) { e.preventDefault(); e.stopPropagation(); nxt.focus(); }
      }));
      setTimeout(() => $("#fld0") && $("#fld0").focus(), 30);
    } else if (q.mode === "tabel") {
      // tabel met lege vakjes (bv. voornaamwoorden): q.tabel = { head: [[{h, span}]], rows: [{ th, cells: [[{t, cls} | {blank: k, ph}]] }] }
      const T = q.tabel, part = (x) => (x.blank !== undefined ? `<input id="fld${x.blank}" class="answer tcell ${x.cls || ""}" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(x.ph || "")}">` : `<span class="tfix ${x.cls || ""}">${x.t === "" ? "&nbsp;" : esc(x.t)}</span>`);
      area.innerHTML = `<div class="vtabwrap"><table class="vtab">${(T.head || []).map((r) => `<tr>${r.map((c) => `<th${c.span ? ` colspan="${c.span}"` : ""}>${c.h}</th>`).join("")}</tr>`).join("")}` +
        T.rows.map((r) => `<tr><th>${r.th}</th>${r.cells.map((c) => `<td${c.span ? ` colspan="${c.span}"` : ""}>${(c.parts || c).map(part).join("")}</td>`).join("")}</tr>`).join("") + `</table></div>`;
      const ins = $$("#qAnswerArea input.tcell");
      ins.forEach((inp, i) => inp.addEventListener("keydown", (e) => { if (e.key === "Enter" && !inp.value) return; if (e.key === "Enter") { const nx = $(`#fld${+inp.id.slice(3) + 1}`); if (nx) { e.preventDefault(); e.stopPropagation(); nx.focus(); } } }));
      setTimeout(() => $("#fld0") && $("#fld0").focus(), 30);
    } else if (q.mode === "pick") {
      // bepalen: per rij één keuze (bv. naamval · genus · getal, of vorm · tijd · persoon · getal)
      state.picks = q.picks.map(() => null);
      area.innerHTML = `<div class="picks">${q.picks.map((r, i) => `<div class="pickrow"><span class="picklbl">${esc(r.label)}</span><div class="pickopts">${r.opts.map((o) => `<button type="button" class="pick" data-r="${i}" data-v="${esc(o.v)}">${o.html || esc(o.v)}</button>`).join("")}</div></div>`).join("")}</div>`;
      $$("#qAnswerArea .pick").forEach((b) => b.addEventListener("click", () => {
        if (state.answered) return;
        const r = +b.dataset.r;
        state.picks[r] = b.dataset.v;
        $$(`#qAnswerArea .pick[data-r="${r}"]`).forEach((x) => x.classList.toggle("on", x === b));
      }));
    } else if (q.mode === "multi") {
      // meerdere keuzes aanvinken (bv. alle mogelijke tijden), eventueel met een tekstvak (bv. alle vertalingen)
      state.multi = new Set();
      area.innerHTML = `<div class="picks"><div class="pickrow"><span class="picklbl">${esc(q.multiLabel || "kies alles wat kan")}</span><div class="pickopts">${q.opts.map((o) => `<button type="button" class="pick" data-v="${esc(o.v)}">${o.html || esc(o.v)}</button>`).join("")}</div></div></div>` +
        (q.textLabel ? `<label class="fld wide"><span class="fldlbl">${esc(q.textLabel)}</span><input id="answer" class="answer" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(q.textPh || "")}"></label>` : "");
      $$("#qAnswerArea .pick").forEach((b) => b.addEventListener("click", () => {
        if (state.answered) return;
        const v = b.dataset.v;
        if (state.multi.has(v)) state.multi.delete(v); else state.multi.add(v);
        b.classList.toggle("on", state.multi.has(v));
      }));
    } else if (q.mode === "grid") {
      // tabel: per rij (bv. een vorm) één of meer kolommen aanduiden (bv. praesens én perfectum)
      state.grid = q.rows.map(() => new Set());
      area.innerHTML = `<div class="gridq"><div class="muted small">${esc(q.gridHint || "Tik per vorm de juiste kolom(men) aan. Meer dan één kan!")}</div>` + q.rows.map((r, i) => `<div class="pickrow"><span class="picklbl gridlbl ${q.rowClass || ""}">${r.html}</span><div class="pickopts">${q.cols.map((c) => `<button type="button" class="pick" data-r="${i}" data-v="${esc(c.v)}">${c.html}</button>`).join("")}</div></div>`).join("") + `</div>`;
      $$("#qAnswerArea .pick").forEach((b) => b.addEventListener("click", () => {
        if (state.answered) return;
        const st = state.grid[+b.dataset.r], v = b.dataset.v;
        if (st.has(v)) st.delete(v); else st.add(v);
        b.classList.toggle("on", st.has(v));
      }));
    } else if (q.mode === "map") {
      // kaartvraag: tik op een land, stad, gebergte of rivier (elementen met data-hit)
      area.innerHTML = `<div class="clickinfo"><span id="mapStatus" class="muted small">${esc(q.mapHint || "Tik op de kaart en klik dan op Controleer.")}</span><button type="button" id="mapZoom" class="small">${state.mapZoom ? "🔍 Kleiner" : "🔍 Vergroot"}</button></div>`;
      const fig = $("#qFigure");
      fig.classList.toggle("zoom", !!state.mapZoom);
      const center = () => { if (!state.mapZoom) return; const t = fig.querySelector(".hl") || fig.querySelector(".sel"); const svg = fig.querySelector("svg"); if (!svg) return;
        if (t && t.getBBox) { const b = t.getBBox(), vb = svg.viewBox.baseVal, k = svg.clientWidth / vb.width; fig.scrollLeft = (b.x + b.width / 2) * k - fig.clientWidth / 2; fig.scrollTop = 0; } else fig.scrollLeft = (svg.clientWidth - fig.clientWidth) / 2; };
      $("#mapZoom").addEventListener("click", () => { state.mapZoom = !state.mapZoom; fig.classList.toggle("zoom", state.mapZoom); $("#mapZoom").textContent = state.mapZoom ? "🔍 Kleiner" : "🔍 Vergroot"; center(); });
      setTimeout(center, 30);
      fig.onclick = (e) => {
        const el = e.target.closest("[data-hit]");
        if (!el || state.answered || q.mode !== "map") return;
        state.mapSel = el.dataset.hit;
        fig.querySelectorAll("[data-hit]").forEach((x) => x.classList.toggle("sel", x.dataset.hit === state.mapSel));
        $("#mapStatus").textContent = "Gekozen ✓ – klik op Controleer (of tik iets anders aan).";
      };
    } else if (q.mode === "click") {
      area.innerHTML = `<div class="clickinfo"><span id="clickStatus"></span><button type="button" id="clearClicks" class="small">Wis</button></div>`;
      $("#clearClicks").addEventListener("click", () => { if (!state.answered) { state.clicks = []; drawClicks(); } });
      const svg = $("#qFigure svg");
      svg.addEventListener("click", (e) => onGridClick(e, svg, q));
      drawClicks();
    }
  }

  // klikvragen: klik → dichtstbijzijnd roosterpunt
  function svgPoint(e, svg) {
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    const d = svg.dataset, u = +d.unit, pad = +d.pad;
    return [Math.round((p.x - pad) / u + +d.xmin), Math.round(+d.ymax - (p.y - pad) / u)];
  }
  function onGridClick(e, svg, q) {
    if (state.answered) return;
    const p = svgPoint(e, svg), d = svg.dataset;
    if (p[0] < +d.xmin || p[0] > +d.xmax || p[1] < +d.ymin || p[1] > +d.ymax) return;
    if (q.snapY) p[1] = 0; // getallenas: enkel de x telt
    const k = state.clicks.findIndex((c) => c[0] === p[0] && c[1] === p[1]);
    if (k >= 0) state.clicks.splice(k, 1);
    else { state.clicks.push(p); if (state.clicks.length > q.nPts) state.clicks.shift(); }
    drawClicks();
  }
  const svgXY = (svg) => { const d = svg.dataset, u = +d.unit, pad = +d.pad; return [(x) => pad + (x - +d.xmin) * u, (y) => pad + (+d.ymax - y) * u]; };
  const fmtN = (n) => (n < 0 ? "−" + -n : n);
  function drawClicks() {
    const q = state.questions[state.i], svg = $("#qFigure svg");
    if (!svg) return;
    const [X, Y] = svgXY(svg);
    svg.querySelector(".g-marks").innerHTML = state.clicks.map((p, i) => `<circle class="g-mark" cx="${X(p[0])}" cy="${Y(p[1])}" r="6"/><text class="g-marklbl" x="${X(p[0]) + 8}" y="${Y(p[1]) - 8}">${q.names[i]}</text>`).join("");
    $("#clickStatus").innerHTML = state.clicks.length
      ? state.clicks.map((p, i) => `<b>${q.pointLabel ? q.pointLabel(p) : `${q.names[i]}(${fmtN(p[0])}, ${fmtN(p[1])})`}</b>`).join(" · ") + (state.clicks.length < q.nPts ? ` — nog ${q.nPts - state.clicks.length} punt(en)` : "")
      : q.clickInfo || `Tik op een roosterpunt om ${q.nPts === 1 ? "het beeldpunt" : "de " + q.nPts + " beeldpunten"} aan te duiden.`;
  }
  function drawGiven(svg, pts) {
    const [X, Y] = svgXY(svg);
    svg.querySelector(".g-marks").innerHTML = (pts || []).map((p) => `<circle class="g-mark" cx="${X(p[0])}" cy="${Y(p[1])}" r="6"/><text class="g-marklbl" x="${X(p[0]) + 8}" y="${Y(p[1]) + 16}">jij</text>`).join("");
  }

  const STATUS_TEXT = { correct: "Juist!", equiv: "Bijna!", wrong: "Fout." };
  function readGiven(q) {
    if (q.mode === "mc") return state.choice;
    if (q.mode === "coord") { const x = $("#cx").value.trim(), y = $("#cy").value.trim(); return x && y ? `${x};${y}` : ""; }
    if (q.mode === "click") return state.clicks.length === q.nPts ? state.clicks.map((p) => [...p]) : null;
    if (q.mode === "map") return state.mapSel;
    if (q.mode === "multi") { const t = q.textLabel ? $("#answer").value.trim() : ""; return state.multi.size && (!q.textLabel || t) ? { sel: [...state.multi], text: t } : null; }
    if (q.mode === "grid") return state.grid.every((x) => x.size) ? state.grid.map((x) => [...x]) : null;
    if (q.mode === "fields") { const v = q.fields.map((f, i) => $(`#fld${i}`).value.trim()); return v.every((x, i) => x || q.fields[i].optional) ? v : null; }
    if (q.mode === "tabel") { const v = Array.from({ length: q.nBlank }, (_, i) => $(`#fld${i}`).value.trim()); return v.every((x) => x) ? v : null; }
    if (q.mode === "pick") return state.picks.every((x) => x != null) ? state.picks.slice() : null;
    if (q.mode === "order") return state.order.length === q.chunks.length ? state.order.map((k) => q.chunks[k]).join(" ") : null;
    return $("#answer").value;
  }
  function givenText(q, g) {
    if (q.mode === "mc") { const o = q.options.find((x) => x.v === g); return o ? o.html : "—"; }
    if (q.givenFmt) return q.givenFmt(g);
    if (q.mode === "tabel") return (g || []).map(esc).join(" · ");
    if (q.mode === "fields") return (g || []).map((x, i) => `${q.fields[i].label || ""} ${esc(x)}${q.fields[i].suffix ? " " + esc(q.fields[i].suffix) : ""}`.trim()).join(" · ");
    if (q.mode === "pick") return (g || []).map((v, i) => { const o = q.picks[i].opts.find((x) => x.v === v); return o ? o.html || esc(o.v) : "—"; }).join(" · ");
    if (q.mode === "map") return esc((q.hitNames && q.hitNames[g]) || g || "—");
    if (q.mode === "multi") { const lab = (v) => { const o = q.opts.find((x) => x.v === v); return o ? o.html : esc(v); }; return g ? g.sel.map(lab).join(" + ") + (g.text ? ` · ${esc(g.text)}` : "") : "—"; }
    if (q.mode === "grid") return (g || []).map((cs, i) => `${q.rows[i].html}: ${cs.map((c) => (q.cols.find((x) => x.v === c) || { html: c }).html).join(" + ")}`).join(" · ");
    if (q.mode === "click") return (g || []).map((p, i) => `${q.names[i]}(${fmtN(p[0])}, ${fmtN(p[1])})`).join(" ");
    if (q.mode === "coord") return g ? `(${esc(g.replace(";", ", "))})` : "—";
    return esc(g || "—");
  }

  function submit() {
    if (state.answered) return next();
    const q = state.questions[state.i];
    const given = readGiven(q);
    if (given == null || given === "" || (typeof given === "string" && !given.trim())) {
      $("#qFeedback").className = "feedback warn";
      $("#qFeedback").textContent = q.mode === "fields" ? "Vul alle vakjes in." : q.mode === "tabel" ? "Vul alle lege vakjes in." : q.mode === "pick" ? "Maak in elke rij een keuze." : q.mode === "order" ? "Gebruik alle stukken om de zin te maken." : q.mode === "click" ? `Duid eerst ${q.nPts} punt(en) aan.` : q.mode === "map" ? "Tik eerst iets aan op de kaart." : q.mode === "multi" ? (q.textLabel ? "Duid minstens één keuze aan én vul het tekstvak in." : "Duid minstens één keuze aan.") : q.mode === "grid" ? "Duid bij elke vorm minstens één kolom aan." : q.mode === "coord" ? "Vul beide coördinaten in." : "Geef eerst een antwoord.";
      return;
    }
    const r = vak.check(given, q, state.settings.level);
    if (r.status !== "correct" && !r.tag) r.tag = r.status === "wrong" ? "fout" : r.status;
    state.results.push({ q, given, ...r });
    state.answered = true;
    const ok = r.points > 0;
    const fb = $("#qFeedback");
    const stText = { ...STATUS_TEXT, ...(vak.statusText || {}) };
    fb.className = "feedback " + (r.status === "correct" ? "ok" : ok ? "warn" : "bad");
    fb.innerHTML = `<b>${stText[r.status] || stText.wrong}</b>` + (r.note ? ` ${esc(r.note)}` : "") +
      (r.strictNote && !ok ? ` ${esc(r.strictNote)}` : "") +
      (r.status !== "correct" ? ` Juist antwoord: <b>${q.answerShown}</b>` : "") +
      (!ok && q.rule ? `<div class="rule">📘 ${pg(q.page)}: ${q.rule}</div>` : "");
    if (q.mode === "mc") $$(".option").forEach((b) => {
      const o = q.options[+b.dataset.k];
      if (o.v === q.answer) b.classList.add("right");
      else if (b.classList.contains("selected")) b.classList.add("wrongopt");
      b.disabled = true;
    });
    else { $$("#qAnswerArea input, #qAnswerArea textarea").forEach((i) => (i.readOnly = true)); $$("#qAnswerArea .chunk, #qAnswerArea .pick").forEach((b) => (b.disabled = true)); }
    if (q.mode === "multi" && q.answerSet) $$("#qAnswerArea .pick").forEach((b) => { const ok = q.answerSet.includes(b.dataset.v); if (ok) b.classList.add("right"); else if (b.classList.contains("on")) b.classList.add("wrongopt"); });
    if (q.mode === "grid" && q.answerGrid) $$("#qAnswerArea .pick").forEach((b) => { const ok = q.answerGrid[+b.dataset.r].includes(b.dataset.v); if (ok) b.classList.add("right"); else if (b.classList.contains("on")) b.classList.add("wrongopt"); });
    if (q.mode === "tabel" && r.cellOk) r.cellOk.forEach((c, i) => { const inp = $(`#fld${i}`); if (!inp) return; inp.classList.add(c ? "tok" : "tbad"); if (!c && q.blankAns) inp.insertAdjacentHTML("afterend", `<span class="tsol">${esc(q.blankAns[i])}</span>`); });
    if (q.mode === "map") $$("#qFigure [data-hit]").forEach((x) => { if ((q.goodHits || [q.answer]).includes(x.dataset.hit)) x.classList.add("good"); else if (x.dataset.hit === given) x.classList.add("bad"); });
    if (q.solutionSvg && r.status !== "correct") {
      $("#qFigure").innerHTML = q.solutionSvg;
      if (q.mode === "click") drawGiven($("#qFigure svg"), given);
    }
    $("#nextBtn").textContent = state.i + 1 < state.questions.length ? "Volgende ➔" : "Bekijk resultaat 🏁";
    $("#nextBtn").focus();
  }
  function next() { state.i++; if (state.i < state.questions.length) renderQuestion(); else finish(); }

  // ============================================================
  // RESULTAAT
  // ============================================================
  function analyse(results) {
    const byUnit = {};
    let points = 0;
    results.forEach((r) => {
      const u = (byUnit[r.q.unit] = byUnit[r.q.unit] || { id: r.q.unit, label: r.q.unitLabel, group: r.q.group, page: (vak.units.find((x) => x.id === r.q.unit) || {}).page || r.q.page, ok: 0, n: 0 });
      u.n++; u.ok += r.points; points += r.points;
    });
    const total = results.length;
    return { byUnit, points, total, pct: total ? Math.round((points / total) * 100) : 0, mistakes: results.filter((r) => r.status !== "correct") };
  }
  function finish() {
    const a = analyse(state.results);
    state.analysis = a;
    Store.record(vak.id, state.settings, state.results);
    if (vak.woord) Store.recordWoorden(vak.id, state.results.map((r) => { let w = null; try { w = r.q.key && vak.woord(r.q.key); } catch (e) { w = null; } return w ? { id: w.id, label: w.label, ok: r.points > 0 } : null; }).filter(Boolean));
    if (state.settings.mode === "doorloop" || state.settings.mode === "doorloop-herh") dlRecord(vak, state.results, state.settings.mode === "doorloop-herh");
    renderDlCard(vak);
    if (window.StudieUI) StudieUI.afterQuiz(vak, state.settings, state.results);
    $("#todayBtn").classList.toggle("hidden", !state.settings.plan);
    Analytics.event(`klaar/${vak.id}/${state.settings.level}`);
    $("#progressBar").style.width = "100%";
    $("#scoreBadge").textContent = a.pct >= 90 ? "🏆 Super gedaan!" : a.pct >= 70 ? "👍 Goed bezig" : a.pct >= 50 ? "💪 Nog even oefenen" : "📖 Herhalen maar!";
    $("#scoreBox").innerHTML = `<div class="big">${a.points} / ${a.total}</div><div class="sub">${a.pct}% juist · niveau ${LEVEL_NAME[state.settings.level]} · ${esc(Store.activeName())}</div><div class="sub small">${esc(state.settings.desc || "")}</div>`;
    const conc = vak.conclusions(state.results);
    $("#conclusions").innerHTML = conc.map((c) => `<li class="${c.type}">${c.text}</li>`).join("");
    $("#topicTable").innerHTML = `<table><thead><tr><th>Onderdeel</th><th>Score</th><th></th></tr></thead><tbody>` +
      Object.values(a.byUnit).sort((x, y) => x.ok / x.n - y.ok / y.n).map((u) => {
        const p = Math.round((u.ok / u.n) * 100);
        return `<tr><td>${esc(u.label)} <small>${esc(groupOf(vak, u.group).short)} · ${pg(u.page)}</small></td><td>${u.ok}/${u.n}</td><td><div class="bar"><div class="${p >= 80 ? "ok" : p >= 60 ? "warn" : "bad"}" style="width:${p}%"></div></div></td></tr>`;
      }).join("") + `</tbody></table>`;
    renderFinal(a);
    $("#mistakeList").innerHTML = a.mistakes.length ? a.mistakes.map((r) => {
      const tag = vak.tags && vak.tags[r.tag];
      const fig = r.q.solutionSvg || r.q.svg;
      return `<div class="mistake ${r.points ? "warn" : "bad"}">
        <div class="mq"><small>${esc(r.q.unitLabel)} · ${pg(r.q.page)}</small><br>${r.q.instruction}${r.q.prompt ? `: <b class="${r.q.promptClass || ""}">${r.q.prompt}</b>` : ""}</div>
        ${fig ? `<div class="thumb">${fig}</div>` : ""}
        <div>Jouw antwoord: <span class="given">${givenText(r.q, r.given)}</span> · Juist: <b>${r.q.answerShown}</b>${tag ? ` <span class="tag">${esc(tag.short || tag.title)}</span>` : ""}</div>
      </div>`;
    }).join("") : "<p>Geen fouten!</p>";
    $("#retryMistakesBtn").style.display = a.mistakes.length ? "" : "none";
    $("#retryMistakesBtn").textContent = vak.regen ? "🔁 Oefen dit soort vragen opnieuw" : "🔁 Oefen enkel je fouten opnieuw";
    show("screen-result");
  }
  function renderFinal(a) {
    const full = state.settings.count === "all" && !state.isRetry && state.results.length === state.questions.length;
    $("#finalCard").classList.toggle("hidden", !full);
    if (!full) return;
    const units = Object.values(a.byUnit).sort((x, y) => (x.group + x.label).localeCompare(y.group + y.label));
    const verdict = (u) => { const p = u.ok / u.n; return p === 1 ? ["✅", "Volledig gekend", "ok"] : p >= 0.8 ? ["🟡", "Bijna gekend", "warn"] : ["❌", "Nog niet gekend", "bad"]; };
    const nFull = units.filter((u) => u.ok === u.n).length;
    $("#finalIntro").innerHTML = `Alle leerstof van de ${units.length} gekozen onderdelen werd bevraagd (${a.total} vragen, niveau ${LEVEL_NAME[state.settings.level]}). <b>${nFull} van de ${units.length}</b> onderdelen zijn volledig gekend.` +
      (state.settings.level !== "hard" ? " Tip: een eindtoets op niveau <i>moeilijk</i> geeft de strengste controle." : "");
    $("#finalTable").innerHTML = `<table><thead><tr><th>Onderdeel</th><th>Score</th><th>Oordeel</th></tr></thead><tbody>` +
      units.map((u) => { const [ic, txt, cls] = verdict(u); return `<tr><td>${esc(u.label)} <small>${esc(groupOf(vak, u.group).short)} · ${pg(u.page)}</small></td><td>${Math.round(u.ok)}/${u.n}</td><td class="verdict ${cls}">${ic} ${txt}</td></tr>`; }).join("") +
      `</tbody></table>`;
  }

  // ============================================================
  // MIJN VOORTGANG
  // ============================================================
  let progLevel = "all";
  function openProgress(vakId) {
    const withData = Vakken.list.filter((v) => Store.sessions(v.id).length);
    const v = Vakken.get(vakId) || withData[0] || Vakken.list[0];
    vak = v; setTheme(v.theme);
    document.title = "Mijn voortgang";
    $("#progName").textContent = Store.activeName();
    $("#progTabs").innerHTML = Vakken.list.map((x) => `<a class="chipbtn ${x.id === v.id ? "on" : ""}" href="#voortgang/${x.id}">${x.icon} ${esc(x.vak)} <small>${esc(x.klas)}</small></a>`).join("");
    $("#progLevels").innerHTML = [["all", "Alle niveaus"], ["easy", "🙂 makkelijk"], ["normal", "💪 normaal"], ["hard", "🔥 moeilijk"]]
      .map(([l, t]) => `<button type="button" class="chipbtn ${l === progLevel ? "on" : ""}" data-lvl="${l}">${t}</button>`).join("");
    $$("[data-lvl]").forEach((b) => b.addEventListener("click", () => { progLevel = b.dataset.lvl; openProgress(v.id); }));
    $("#backupInfo").innerHTML = "";
    renderProgressBody(v);
    show("screen-progress");
    Analytics.page("/voortgang", "Voortgang");
  }
  // beschrijving voor oudere toetsen (van voor deze versie): afleiden uit de geoefende onderdelen
  function histDesc(v, s) {
    if (s.desc) return s.desc;
    const ids = s.sel && s.sel.length ? s.sel : Object.keys(s.units || {});
    return describeSettings(v, { units: ids, count: s.count }, { retry: s.isRetry }).replace(/ · (\d+) vragen$/, s.count === "all" ? "" : " · $1 vragen");
  }
  function renderProgressBody(v) {
    const S = Store.summary(v.id, progLevel);
    const box = $("#progBody");
    if (!S.tests) {
      box.innerHTML = `<div class="card center"><p>Nog geen toetsen ${progLevel === "all" ? "" : "op niveau <b>" + LEVEL_NAME[progLevel] + "</b> "}voor <b>${esc(v.vak)} – ${esc(v.titel)}</b>.</p><a class="btnlink primary" href="#v/${v.id}">Start een oefentoets</a></div>`;
      return;
    }
    const unitInfo = (id) => v.units.find((u) => u.id === id) || { label: id, page: "?" };
    const units = Object.entries(S.units).map(([id, u]) => ({ id, ...u, ...unitInfo(id), label: unitInfo(id).label }));
    const weak = units.filter((u) => u.n >= 3 && u.pct < 75).sort((a, b) => a.pct - b.pct);
    const strong = units.filter((u) => u.n >= 3 && u.pct >= 90).sort((a, b) => b.pct - a.pct);
    const recurring = Object.entries(S.tags).filter(([t, x]) => x.sessions >= 2 && v.tags && v.tags[t]).sort((a, b) => b[1].count - a[1].count);
    const bar = (p) => `<div class="bar"><div class="${p >= 80 ? "ok" : p >= 60 ? "warn" : "bad"}" style="width:${p}%"></div></div>`;
    const trend = S.trend.map((t) => `<div class="tbar" title="${fmtDate(t.date)} · ${LEVEL_NAME[t.level]}"><div class="${t.pct >= 80 ? "ok" : t.pct >= 60 ? "warn" : "bad"}" style="height:${Math.max(4, t.pct)}%"></div><small>${t.pct}</small></div>`).join("");
    const trendDir = S.trend.length >= 4 ? (() => { const h = Math.floor(S.trend.length / 2), a = S.trend.slice(0, h), b = S.trend.slice(h); const m = (x) => x.reduce((s, t) => s + t.pct, 0) / x.length; const d = m(b) - m(a); return d >= 8 ? "📈 stijgend" : d <= -8 ? "📉 dalend" : "➡️ stabiel"; })() : "";

    box.innerHTML = `
      <div class="card">
        <div class="kpis">
          <div><b>${S.tests}</b><small>toetsen</small></div>
          <div><b>${S.avgPct}%</b><small>gemiddeld</small></div>
          <div><b>${S.trend[S.trend.length - 1].pct}%</b><small>laatste</small></div>
          <div><b>${trendDir || "–"}</b><small>trend</small></div>
        </div>
        <div class="trend">${trend}</div>
        <p class="muted small">Laatste toets: ${fmtDate(S.lastDate)}</p>
      </div>
      <div class="card">
        <h2>🎯 Werkpunten</h2>
        ${weak.length ? `<table><tbody>${weak.map((u) => `<tr><td>${esc(u.label)} <small>${pg(u.page)} · ${u.n} vragen${u.recentPct !== u.pct ? ` · laatste keren ${u.recentPct}%` : ""}</small></td><td>${u.pct}%</td><td>${bar(u.pct)}</td></tr>`).join("")}</tbody></table>
          <button id="practiceWeak" class="primary big">Oefen mijn werkpunten (${weak.length} onderdelen)</button>`
          : `<p class="muted">Geen onderdelen onder 75% (met minstens 3 vragen). ${strong.length ? "Goed bezig!" : "Maak nog wat toetsen voor een duidelijker beeld."}</p>`}
      </div>
      ${recurring.length ? `<div class="card"><h2>🔁 Fouten die blijven terugkomen</h2><ul class="conclusions">${recurring.map(([t, x]) => { const g = v.tags[t]; return `<li class="${x.sessions >= 3 ? "bad" : "ok"}"><b>${esc(g.title)}</b> — ${x.count}× in ${x.sessions} toetsen. ${g.advice}${g.page ? ` <small>${pg(g.page)}</small>` : ""}</li>`; }).join("")}</ul></div>` : ""}
      ${S.hardItems.length ? `<div class="card"><h2>🧩 Blijft moeilijk</h2><p class="muted small">Vragen of woorden die meer dan eens fout gingen (alle niveaus samen).</p><ul class="itemlist">${S.hardItems.map((i) => `<li><span>${esc(i.label)}</span><small>${i.ok}/${i.n} juist${i.lastOk ? " · laatste keer wel juist ✓" : ""}</small></li>`).join("")}</ul></div>` : ""}
      ${strong.length ? `<div class="card"><h2>✅ Goed gekend</h2><p>${strong.map((u) => `${esc(u.label)} <small class="muted">(${u.pct}%)</small>`).join(" · ")}</p></div>` : ""}
      <div class="card"><h2>📋 Geschiedenis</h2><table class="history"><thead><tr><th>Datum</th><th>Toets</th><th>Niveau</th><th>Score</th></tr></thead><tbody>${Store.sessions(v.id, progLevel).slice(-20).reverse().map((s) => `<tr><td class="nowrap">${fmtDate(s.date)}</td><td class="desc">${esc(histDesc(v, s))}</td><td>${LEVEL_NAME[s.level]}</td><td class="nowrap">${s.points}/${s.total} <small>(${s.pct}%)</small></td></tr>`).join("")}</tbody></table></div>`;
    const le = Store.lastExport(), nTests = Store.sessions().length;
    const days = le ? Math.floor((Date.now() - new Date(le).getTime()) / 864e5) : null;
    $("#backupInfo").innerHTML = `Laatste reservekopie: <b>${le ? fmtDate(le) : "nog nooit"}</b>.` + ((days === null && nTests >= 3) || days > 30 ? ` <span class="warnline">Maak af en toe een reservekopie: op iPhone/iPad wist Safari de gegevens als de site 7 dagen niet gebruikt wordt, en bij het wissen van browsergegevens zijn ze ook weg.</span>` : "");
    const zwp = zwakkeWoorden(v);
    if (zwp && zwp.length) {
      box.insertAdjacentHTML("afterbegin", `<div class="card"><h2>🧠 Slechtst gekende woorden</h2><p class="muted small">Alle woorden van dit vak. Foutendensiteit per woord: recente fouten tellen het zwaarst (alle soorten vragen en de kaarten samen). Een toets binnen een bepaalde keuze (onderdelen, bereik, richting) start je op het startscherm van het vak.</p>${woordTabel(zwp, 30)}<button id="wordQuizProg" class="primary big">Toets met de ${(() => { const c = (Store.getPrefs(v.id) || {}).count; return c === "all" || !c ? zwp.length : Math.min(+c, zwp.length); })()} slechtst gekende woorden</button></div>`);
      $("#wordQuizProg").addEventListener("click", () => {
        const base = Store.getPrefs(v.id) || {};
        const s = { ...base, level: progLevel === "all" ? base.level || "normal" : progLevel };
        (v.settings || []).forEach((x) => { if (s[x.key] === undefined) s[x.key] = x.default; });
        history.replaceState(null, "", "#v/" + v.id);
        startWoordToets(v, s, s.count === "all" || !s.count ? Infinity : +s.count, false);
      });
    }
    const plan = errorPlan(v);
    if (plan.items.length || plan.units.length) box.insertAdjacentHTML("afterbegin", `<div class="card errorcard"><h2>🎯 Toets op basis van je fouten</h2><p class="muted">${plan.items.length} vragen/woorden die eerder fout gingen${plan.units.length ? `, ${plan.units.length} zwakke onderdelen` : ""}${plan.recurring.length ? `. Terugkerend: ${plan.recurring.map((t) => esc(v.tags[t].title)).join(", ")}` : ""}.</p><button id="errorQuizProg" class="primary big">Start een foutgerichte toets (20 vragen)</button></div>`);
    const eq = $("#errorQuizProg");
    if (eq) eq.addEventListener("click", () => {
      const base = Store.getPrefs(v.id) || {};
      const s = { ...base, level: progLevel === "all" ? base.level || "normal" : progLevel, count: 20 };
      (v.settings || []).forEach((x) => { if (s[x.key] === undefined) s[x.key] = x.default; });
      history.replaceState(null, "", "#v/" + v.id);
      startErrorQuiz(v, s);
    });
    const pw = $("#practiceWeak");
    if (pw) pw.addEventListener("click", () => {
      const lvl = progLevel === "all" ? (Store.getPrefs(v.id) || {}).level || "normal" : progLevel;
      const base = Store.getPrefs(v.id) || {};
      const s = { ...base, units: weak.map((u) => u.id), level: lvl, count: 20 };
      (v.settings || []).forEach((x) => { if (s[x.key] === undefined) s[x.key] = x.default; });
      vak = v; setTheme(v.theme);
      history.replaceState(null, "", "#v/" + v.id);
      start(s, null, false, true);
    });
  }
  // export / import / wissen
  $("#exportBtn").addEventListener("click", () => {
    // volledige reservekopie: alle leerlingen op dit toestel
    const data = JSON.stringify(Store.exportAll(), null, 1);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([data], { type: "application/json" }));
    a.download = `oefentoetsen-reservekopie-${new Date().toISOString().slice(0, 10)}.json`;
    setTimeout(() => route(), 300);
    document.body.appendChild(a); a.click(); a.remove();
  });
  $("#importBtn").addEventListener("click", () => $("#importFile").click());
  $("#importFile").addEventListener("change", async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try { Store.importProfile(JSON.parse(await f.text())); renderProfile(); toast("Reservekopie ingelezen (toegevoegd naast de bestaande leerlingen)."); route(); }
    catch (err) { toast("Dit bestand kon niet ingelezen worden."); }
    e.target.value = "";
  });
  $("#clearBtn").addEventListener("click", (e) => {
    const b = e.currentTarget;
    if (!b.dataset.armed) { b.dataset.armed = "1"; b.textContent = "Zeker? Klik nogmaals om alles van " + Store.activeName() + " te wissen"; setTimeout(() => { delete b.dataset.armed; b.textContent = "Wis voortgang"; }, 4000); return; }
    Store.clearProgress(); delete b.dataset.armed; b.textContent = "Wis voortgang"; toast("Voortgang gewist."); route();
  });

  // ============================================================
  // KNOPPEN
  // ============================================================
  $("#startBtn").addEventListener("click", () => start(readSettings()));
  $("#dlStart").addEventListener("click", () => dlStartNew(vak));
  $("#nextBtn").addEventListener("click", submit);
  $("#stopBtn").addEventListener("click", () => { if (state.results.length) finish(); else openSetup(vak); });
  $("#againBtn").addEventListener("click", () => {
    if (/^doorloop/.test(state.settings.mode)) return start({ ...state.settings, mode: "", desc: "", count: 20, isRetry: false });
    if (state.settings.mode === "woorden") { const pr = { ...(Store.getPrefs(vak.id) || {}), level: state.settings.level }; return startWoordToets(vak, pr, pr.count === "all" ? Infinity : +pr.count || 20, state.settings.woordKeuze); }
    if (state.settings.mode === "fouten") return startErrorQuiz(vak, { ...state.settings, mode: "", desc: "", count: (Store.getPrefs(vak.id) || {}).count || 20 });
    start({ ...state.settings, isRetry: false, desc: "" });
  });
  $("#errorQuizBtn").addEventListener("click", () => startErrorQuiz(vak, { ...readSettings() }));
  $("#wordStart").addEventListener("click", () => { const s = readSettings(); startWoordToets(vak, s, s.count === "all" ? Infinity : +s.count); });
  $("#wordList").addEventListener("click", () => { const t = $("#wordTable"); t.classList.toggle("hidden"); $("#wordList").textContent = t.classList.contains("hidden") ? "📋 Bekijk de lijst" : "Verberg de lijst"; });
  $("#homeBtn").addEventListener("click", () => openSetup(vak));
  $("#resultProgressBtn").addEventListener("click", () => { location.hash = "#voortgang/" + vak.id; });
  $("#retryMistakesBtn").addEventListener("click", () => {
    if (/^doorloop/.test(state.settings.mode)) { // doorloop: dezelfde vragen (vaste vorm), resultaat telt mee in het rapport
      const dl = Store.doorloop(vak.id);
      const qs = state.analysis.mistakes.map((r) => { const k = r.q._dlKey, q = k && dl ? dlQuestion(vak, k, dl.level, dl.sel) : null; if (q) q._dlKey = k; return q; }).filter(Boolean);
      if (qs.length) return start({ ...state.settings, mode: "doorloop-herh", desc: `Doorloop: herhaling van ${qs.length} fouten` }, qs, false, true);
    }
    const qs = state.analysis.mistakes.map((r) => (vak.regen ? vak.regen(r.q, state.settings.level) : { ...r.q }));
    start({ ...state.settings, desc: "" }, qs.sort(() => Math.random() - 0.5), true);
  });
  document.addEventListener("keydown", (e) => {
    if (!$("#screen-quiz").classList.contains("active")) return;
    const q = state && state.questions[state.i];
    if (e.key === "Enter") { e.preventDefault(); submit(); }
    else if (q && q.mode === "mc" && !state.answered && /^[1-9]$/.test(e.key)) { const b = $$(".option")[+e.key - 1]; if (b) b.click(); }
  });

  // koffie / feedback
  const links = [];
  if (cfg.showCoffee) links.push(cfg.buyMeACoffeeUrl
    ? `<a class="coffee" href="${esc(cfg.buyMeACoffeeUrl)}" target="_blank" rel="noopener">☕ Buy me a coffee</a>`
    : `<button type="button" class="coffee" id="coffeeBtn">☕ Buy me a coffee</button>`);
  if (cfg.feedbackEmail) links.push(`<a class="mail" href="mailto:${esc(cfg.feedbackEmail)}?subject=${encodeURIComponent("Suggestie oefentoetsen")}">✉️ Suggestie?</a>`);
  $("#extraLinks").innerHTML = links.join("");
  const cb = $("#coffeeBtn");
  if (cb) cb.addEventListener("click", () => toast("Bedankt! ☕ De koffiepagina komt binnenkort online."));

  // studiemodule aansluiten (core/studie-ui.js)
  if (window.StudieUI) StudieUI.init({
    show, setTheme, start, startErrorQuiz, errorPlan, zwakkeWoorden, startWoordToets, describeSettings, readSettings, toast, esc, pg, route, renderProfile,
    setVak: (v) => { vak = v; }, getVak: () => vak,
  });
  // synchronisatie: gegevens van een ander toestel zijn binnengekomen → scherm bijwerken (niet midden in een toets)
  window.addEventListener("oefentoetsen-sync", () => {
    renderProfile();
    const cur = ($(".screen.active") || {}).id;
    if (["screen-home", "screen-plan", "screen-progress"].includes(cur)) route();
  });
  if (window.Sync) Sync.init();
  renderProfile();
  route();
})();
