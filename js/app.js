(function () {
  const data = window.HortiData;
  const i18n = window.HortiI18n;
  const SCHEDULE_COUNTS = { pome: 4, hdp: 4, stone: 3, kiwi: 3, walnut: 2, mango: 3, citrus: 3, litchi: 3, guava: 2 };

  const state = {
    lang: "en",
    last: null,
    treesTouched: false
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function t(key, vars) {
    const pack = i18n.packs[state.lang] || i18n.packs.en;
    const raw = pack[key] || i18n.packs.en[key] || key;
    return vars ? i18n.fill(raw, vars) : raw;
  }

  function applyI18n() {
    document.documentElement.lang = state.lang === "pa" ? "pa" : state.lang === "hi" ? "hi" : "en";
    document.title = t("meta.title");
    $$("[data-i18n]").forEach((el) => {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    $$("[data-i18n-placeholder]").forEach((el) => {
      el.placeholder = t(el.getAttribute("data-i18n-placeholder"));
    });
    $$(".lang button").forEach((btn) => {
      btn.setAttribute("aria-pressed", btn.dataset.lang === state.lang ? "true" : "false");
    });
    fillDistricts();
    fillCrops();
    fillVarieties();
    syncSystem();
    syncLoad();
    renderLibrary();
    if (state.last) renderReport(state.last);
  }

  function option(value, label, selected) {
    const el = document.createElement("option");
    el.value = value;
    el.textContent = label;
    if (selected) el.selected = true;
    return el;
  }

  function fillDistricts() {
    const sel = $("#district");
    const current = sel.value || "shimla";
    sel.innerHTML = "";
    let last = "";
    data.DISTRICTS.forEach((d) => {
      if (d.region !== last) {
        const og = document.createElement("optgroup");
        og.label = t("reg." + d.region);
        sel.appendChild(og);
        last = d.region;
      }
      sel.lastElementChild.appendChild(option(d.id, t("dist." + d.id), d.id === current));
    });
    if (!sel.value) sel.value = "shimla";
  }

  function fillCrops() {
    const sel = $("#crop");
    const current = sel.value || "apple";
    sel.innerHTML = "";
    data.CROPS.forEach((c) => sel.appendChild(option(c.id, t("crop." + c.id), c.id === current)));
  }

  function currentCrop() {
    return data.CROPS.find((c) => c.id === $("#crop").value) || data.CROPS[0];
  }

  function fillVarieties() {
    const crop = currentCrop();
    const sel = $("#variety");
    const current = sel.value;
    sel.innerHTML = "";
    crop.varieties.forEach((id, i) => {
      sel.appendChild(option(id, t("var." + id), id === current || (!current && i === 0)));
    });
  }

  function syncSystem() {
    const crop = currentCrop();
    const wrap = $("#systemWrap");
    const sel = $("#system");
    if (crop.systems.length < 2) {
      wrap.hidden = true;
      sel.value = crop.defaultSystem;
      return;
    }
    wrap.hidden = false;
    const current = sel.value;
    sel.innerHTML = "";
    crop.systems.forEach((id) => sel.appendChild(option(id, t("system." + id), id === current)));
    if (!sel.value) sel.value = crop.defaultSystem;
  }

  function syncLoad() {
    const crop = currentCrop();
    $("#loadWrap").hidden = !crop.offYear;
  }

  function spacingNow() {
    const crop = currentCrop();
    const system = $("#system").value || crop.defaultSystem;
    return crop.spacing[system] || crop.spacing[crop.defaultSystem];
  }

  function refreshTrees() {
    if (state.treesTouched) return;
    const area = Number($("#area").value);
    $("#trees").value = area > 0 ? data.treesFromArea(area, spacingNow()) : "";
  }

  function zoneNote() {
    const district = data.DISTRICTS.find((d) => d.id === $("#district").value);
    const crop = currentCrop();
    const notes = [];
    if (district && district.id === "kullu") notes.push(t("zoneNote.kullu"));
    if (district && district.region === "jk" && district.zone === "high") notes.push(t("zoneNote.kashmir"));
    const zone = $("#zone").value;
    if (crop.zones.indexOf(zone) === -1) {
      notes.push(t("zoneNote.crop", { zones: crop.zones.map((z) => t("zone." + z)).join(", ") }));
    }
    const el = $("#zoneNote");
    el.innerHTML = notes.map((n) => "<p>" + escapeHtml(n) + "</p>").join("");
    el.hidden = notes.length === 0;
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function numOrBlank(id) {
    const raw = $("#" + id).value.trim();
    if (raw === "") return "";
    const n = Number(raw);
    return Number.isFinite(n) ? n : "";
  }

  function qty(grams) {
    const g = Number(grams) || 0;
    const abs = Math.abs(g);
    if (abs >= 1000) {
      const kg = g / 1000;
      return (Math.round(kg * 100) / 100).toFixed(2) + " kg";
    }
    return Math.round(g).toString() + " g";
  }

  function fixed(n, d) {
    return (Math.round(Number(n) * Math.pow(10, d)) / Math.pow(10, d)).toFixed(d);
  }

  function bagText(bag, size) {
    if (!bag || bag.exact <= 0) return t("bag.none");
    if (bag.full === 0) return t("bag.only", { exact: fixed(bag.exact, 2), size: size });
    const extra = bag.extra > 0.05 ? t("bag.extra", { kg: fixed(bag.extra, 1) }) : "";
    return t("bag.line", { full: bag.full, size: size, extra: extra });
  }

  function factorLine(nutrientKey, rating, factor) {
    const nutrient = t(nutrientKey);
    if (!rating) return t("factor.none", { nutrient: nutrient });
    if (Math.abs(factor - 1) < 0.001) return t("factor.same", { nutrient: nutrient });
    return t("factor.note", { nutrient: nutrient, rating: t("rating." + rating), factor: fixed(factor, 2) });
  }

  function collect() {
    const useSoil = $("#useSoil").checked;
    return {
      farmer: $("#farmer").value.trim(),
      village: $("#village").value.trim(),
      district: $("#district").value,
      zone: $("#zone").value,
      cropId: $("#crop").value,
      variety: $("#variety").value,
      system: $("#system").value || "standard",
      age: Number($("#age").value),
      offYear: $("#loadWrap").hidden ? false : $("#load").value === "off",
      area: Number($("#area").value),
      trees: Number($("#trees").value),
      soil: $("#soil").value,
      n: useSoil ? numOrBlank("n") : "",
      p: useSoil ? numOrBlank("p") : "",
      k: useSoil ? numOrBlank("k") : "",
      ph: useSoil ? numOrBlank("ph") : "",
      oc: useSoil ? numOrBlank("oc") : ""
    };
  }

  function validate(input) {
    const errors = [];
    if (!input.age || input.age < 1) errors.push(t("err.age"));
    if (!input.trees || input.trees < 1) errors.push(t("err.trees"));
    if (input.n !== "" && input.n > 0 && input.n < 20) errors.push(t("err.nRange"));
    return errors;
  }

  function onSubmit(ev) {
    ev.preventDefault();
    const input = collect();
    const errors = validate(input);
    const box = $("#formError");
    if (errors.length) {
      box.hidden = false;
      box.innerHTML = errors.map((e) => "<p>" + escapeHtml(e) + "</p>").join("");
      box.focus();
      return;
    }
    box.hidden = true;
    const result = data.recommend(input);
    result.input = input;
    state.last = result;
    renderReport(result);
    $("#report").hidden = false;
    $("#report").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function chip(label, rating) {
    const cls = rating ? "chip chip-" + rating : "chip";
    return '<span class="' + cls + '">' + escapeHtml(label) + "</span>";
  }

  function renderReport(result) {
    const input = result.input;
    const farmer = input.farmer || t("report.unnamed");
    const cropName = t("crop." + result.crop.id);
    const variety = t("var." + input.variety);
    const district = t("dist." + input.district);
    const zone = t("zone." + input.zone);
    const soil = t("soil." + input.soil);
    const system = result.crop.systems.length > 1 ? " · " + t("system." + result.system) : "";
    const load = result.crop.offYear ? " · " + t(input.offYear ? "form.offYear" : "form.onYear") : "";

    const soilBits = [];
    if (input.n !== "") soilBits.push(chip("N " + input.n + " · " + t("rating." + result.ratings.n), result.ratings.n));
    if (input.p !== "") soilBits.push(chip("P " + input.p + " · " + t("rating." + result.ratings.p), result.ratings.p));
    if (input.k !== "") soilBits.push(chip("K " + input.k + " · " + t("rating." + result.ratings.k), result.ratings.k));
    if (input.oc !== "") soilBits.push(chip("OC " + input.oc + "% · " + t("rating." + result.ratings.oc), result.ratings.oc));
    if (input.ph !== "") soilBits.push(chip("pH " + input.ph + " · " + t("rating." + result.ratings.ph), result.ratings.ph));
    const soilHtml = soilBits.length ? soilBits.join(" ") : "<p class='quiet'>" + escapeHtml(t("report.notTested")) + "</p>";

    const rows = [
      ["report.fym", result.base.fym * 1000, result.adjusted.fym * 1000, result.orchard.fym * 1000],
      ["report.n", result.base.n, result.adjusted.n, result.orchard.n],
      ["report.p", result.base.p, result.adjusted.p, result.orchard.p],
      ["report.k", result.base.k, result.adjusted.k, result.orchard.k]
    ];
    const nutrientTable =
      "<table><thead><tr><th>" + escapeHtml(t("report.nutrients")) + "</th><th>" +
      escapeHtml(t("report.pop")) + "</th><th>" + escapeHtml(t("report.adjusted")) +
      "</th><th>" + escapeHtml(t("report.orchard")) + "</th></tr></thead><tbody>" +
      rows.map((r) => "<tr><th>" + escapeHtml(t(r[0])) + "</th><td>" + qty(r[1]) + "</td><td>" + qty(r[2]) + "</td><td>" + qty(r[3]) + "</td></tr>").join("") +
      "</tbody></table>";

    const steps =
      "<ol class='steps'>" +
      "<li><span>" + escapeHtml(t("report.step1")) + "</span><strong>" + qty(result.perTree.dap) + "</strong></li>" +
      "<li><span>" + escapeHtml(t("report.step2")) + "</span><strong>" + qty(result.perTree.nFromDap) + "</strong></li>" +
      "<li><span>" + escapeHtml(t("report.step3")) + "</span><strong>" + qty(result.perTree.urea) + "</strong></li>" +
      "<li><span>" + escapeHtml(t("report.step4")) + "</span><strong>" + qty(result.perTree.mop) + "</strong></li>" +
      "</ol>";

    const marketRows = [
      ["report.urea", result.perTree.urea, result.orchard.urea, result.bags.urea, 45],
      ["report.dap", result.perTree.dap, result.orchard.dap, result.bags.dap, 50],
      ["report.mop", result.perTree.mop, result.orchard.mop, result.bags.mop, 50]
    ];
    const uniRows = [
      ["report.can", result.perTree.can, result.orchard.can, result.bags.can, 50],
      ["report.ssp", result.perTree.ssp, result.orchard.ssp, result.bags.ssp, 50],
      ["report.mop", result.perTree.mop, result.orchard.mop, result.bags.mop, 50]
    ];

    function fertTable(list) {
      return "<table><thead><tr><th></th><th>" + escapeHtml(t("report.perTree")) + "</th><th>" +
        escapeHtml(t("report.perOrchard")) + "</th><th>" + escapeHtml(t("report.bags")) +
        "</th></tr></thead><tbody>" +
        list.map((r) => "<tr><th>" + escapeHtml(t(r[0])) + "</th><td>" + qty(r[1]) + "</td><td>" + qty(r[2]) + "</td><td>" + escapeHtml(bagText(r[3], r[4])) + "</td></tr>").join("") +
        "</tbody></table>";
    }

    const count = SCHEDULE_COUNTS[result.schedule] || 0;
    const schedule = [];
    for (let i = 1; i <= count; i += 1) {
      if (!(result.schedule === "pome" && i === 4 && !input.offYear)) {
        schedule.push("<li>" + escapeHtml(t("sch." + result.schedule + "." + i)) + "</li>");
      }
    }

    const adjust = [
      factorLine("report.n", result.ratings.n, result.factors.n),
      factorLine("report.p", result.ratings.p, result.factors.p),
      factorLine("report.k", result.ratings.k, result.factors.k),
      factorLine("report.fym", result.ratings.oc, result.factors.fym)
    ];

    const extras = [];
    if (result.ratings.sandy) extras.push("<p>" + escapeHtml(t("report.sandy")) + "</p>");
    if (result.ratings.ph) extras.push("<p><strong>" + escapeHtml(t("report.ph")) + ".</strong> " + escapeHtml(t("ph." + result.ratings.ph)) + "</p>");
    if (result.lime && result.system === "hdp") {
      extras.push("<p>" + escapeHtml(t("report.lime", { g: qty(result.lime) })) + "</p>");
    }
    if (result.perTree.excessN > 1) {
      extras.push("<p>" + escapeHtml(t("report.excess", { n: qty(result.perTree.excessN) })) + "</p>");
    }

    const foliar = result.crop.group === "pome" || result.crop.group === "stone"
      ? "<h3>" + escapeHtml(t("report.foliar")) + "</h3><ul>" +
        [1, 2, 3, 4].map((i) => "<li>" + escapeHtml(t("foliar." + i)) + "</li>").join("") + "</ul>"
      : "";

    const place = [input.village, district, zone].filter(Boolean).join(" · ");

    $("#reportSheet").innerHTML =
      "<header class='sheet-head'>" +
      "<p class='kicker'>" + escapeHtml(t("report.kicker")) + "</p>" +
      "<h2>" + escapeHtml(t("report.for")) + " " + escapeHtml(farmer) + "</h2>" +
      "<p class='sheet-sub'>" + escapeHtml(cropName) + " · " + escapeHtml(variety) + system + load + "</p>" +
      "<p class='meta-line'>" + escapeHtml(place) + " · " + escapeHtml(String(result.age)) + " " + escapeHtml(t("form.ageUnit")) +
      " · " + escapeHtml(String(result.trees)) + " " + escapeHtml(t("wa.trees")) +
      (input.area ? " · " + escapeHtml(String(input.area)) + " ha" : "") +
      " · " + escapeHtml(soil) + "</p></header>" +
      "<section><h3>" + escapeHtml(t("report.soil")) + "</h3>" + soilHtml + "</section>" +
      "<section><h3>" + escapeHtml(t("report.nutrients")) + "</h3>" + nutrientTable + "</section>" +
      "<section><h3>" + escapeHtml(t("report.market")) + "</h3><p>" + escapeHtml(t("report.marketLead")) + "</p>" +
      fertTable(marketRows) + "<h4>" + escapeHtml(t("report.steps")) + "</h4>" + steps + "</section>" +
      "<section><h3>" + escapeHtml(t("report.uni")) + "</h3><p>" + escapeHtml(t("report.uniLead")) + "</p>" + fertTable(uniRows) + "</section>" +
      "<section><h3>" + escapeHtml(t("report.adjust")) + "</h3><ul>" + adjust.map((a) => "<li>" + escapeHtml(a) + "</li>").join("") + "</ul>" + extras.join("") + "</section>" +
      "<section><h3>" + escapeHtml(t("report.schedule")) + "</h3><ol>" + schedule.join("") + "</ol>" +
      "<h3>" + escapeHtml(t("report.method")) + "</h3><p>" + escapeHtml(t("report.methodBody")) + "</p>" + foliar + "</section>" +
      "<section><h3>" + escapeHtml(t("report.source")) + "</h3><p>" + escapeHtml(t("source." + result.sourceKey)) + "</p><p>" + escapeHtml(t("source.soil")) + "</p></section>" +
      "<p class='disclaimer'>" + escapeHtml(t("report.disclaimer")) + "</p>";
  }

  function whatsAppText(result) {
    const input = result.input;
    const lines = [
      t("wa.intro"),
      (input.farmer || t("report.unnamed")) + (input.village ? ", " + input.village : "") + " · " + t("dist." + input.district),
      t("wa.crop") + ": " + t("crop." + result.crop.id) + " (" + t("var." + input.variety) + ")",
      t("wa.age") + ": " + result.age + " " + t("form.ageUnit"),
      t("wa.trees") + ": " + result.trees + (input.area ? " · " + t("wa.area") + " " + input.area + " ha" : ""),
      t("wa.fym") + ": " + qty(result.adjusted.fym * 1000),
      t("wa.market") + ": " + qty(result.perTree.urea) + " / " + qty(result.perTree.dap) + " / " + qty(result.perTree.mop),
      t("wa.uni") + ": " + qty(result.perTree.can) + " / " + qty(result.perTree.ssp) + " / " + qty(result.perTree.mop),
      t("wa.orchard") + ": " + qty(result.orchard.urea) + " / " + qty(result.orchard.dap) + " / " + qty(result.orchard.mop),
      t("wa.tail")
    ];
    return lines.join("\n");
  }

  function renderLibrary() {
    const q = ($("#libSearch").value || "").trim().toLowerCase();
    const host = $("#libraryList");
    host.innerHTML = "";
    data.CROPS.forEach((crop) => {
      const name = t("crop." + crop.id);
      const enName = i18n.packs.en["crop." + crop.id];
      const hiName = i18n.packs.hi["crop." + crop.id];
      const paName = i18n.packs.pa["crop." + crop.id];
      const hay = (name + " " + enName + " " + hiName + " " + paName).toLowerCase();
      if (q && hay.indexOf(q) === -1) return;
      const systems = crop.systems;
      const blocks = systems.map((system) => {
        const ages = crop.id === "apple" && system === "hdp" ? [1, 3, 6] :
          crop.id === "walnut" || crop.id === "mango" ? [1, 6, 12] :
          crop.id === "citrus" || crop.id === "litchi" ? [1, 5, 10] :
          crop.group === "pome" ? [1, 5, 10] :
          [1, 4, 8];
        const rows = ages.map((age) => {
          const dose = data.baseDose(crop.id, age, system, false);
          return "<tr><th>" + age + "</th><td>" + qty(dose.fym * 1000) + "</td><td>" +
            Math.round(dose.n) + " g</td><td>" + Math.round(dose.p) + " g</td><td>" + Math.round(dose.k) + " g</td></tr>";
        }).join("");
        const label = systems.length > 1 ? "<h4>" + escapeHtml(t("system." + system)) + "</h4>" : "";
        return label + "<table><thead><tr><th>" + escapeHtml(t("lib.age")) + "</th><th>" +
          escapeHtml(t("report.fym")) + "</th><th>N</th><th>P₂O₅</th><th>K₂O</th></tr></thead><tbody>" +
          rows + "</tbody></table>";
      }).join("");
      const sourceKey = crop.source[crop.defaultSystem];
      const card = document.createElement("article");
      card.className = "lib-card";
      card.innerHTML = "<h3>" + escapeHtml(name) + "</h3>" + blocks +
        "<p class='source-snip'>" + escapeHtml(t("source." + sourceKey)) + "</p>";
      host.appendChild(card);
    });
  }

  function fillSample() {
    $("#farmer").value = state.lang === "hi" ? "राम सिंह" : state.lang === "pa" ? "ਰਾਮ ਸਿੰਘ" : "Ram Singh";
    $("#village").value = state.lang === "hi" ? "ठियोग" : state.lang === "pa" ? "ਠਿਯੋਗ" : "Theog";
    $("#district").value = "shimla";
    $("#zone").value = "high";
    $("#crop").value = "apple";
    fillVarieties();
    syncSystem();
    syncLoad();
    $("#variety").value = "royalDelicious";
    $("#system").value = "standard";
    $("#age").value = "5";
    $("#load").value = "on";
    $("#area").value = "1";
    state.treesTouched = false;
    refreshTrees();
    $("#soil").value = "loam";
    $("#useSoil").checked = true;
    $("#soilFields").hidden = false;
    $("#n").value = "250";
    $("#p").value = "8";
    $("#k").value = "150";
    $("#ph").value = "6.2";
    $("#oc").value = "0.6";
    zoneNote();
    $("#orchardForm").requestSubmit();
  }

  function resetForm() {
    $("#orchardForm").reset();
    state.treesTouched = false;
    state.last = null;
    $("#report").hidden = true;
    $("#formError").hidden = true;
    $("#soilFields").hidden = !$("#useSoil").checked;
    fillVarieties();
    syncSystem();
    syncLoad();
    refreshTrees();
    $("#zone").value = "high";
    zoneNote();
  }

  function bind() {
    $$(".lang button").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.lang = btn.dataset.lang;
        try { localStorage.setItem("hortiguide-lang", state.lang); } catch (e) { /* ignore */ }
        applyI18n();
      });
    });
    $("#crop").addEventListener("change", () => {
      fillVarieties();
      syncSystem();
      syncLoad();
      state.treesTouched = false;
      refreshTrees();
      zoneNote();
    });
    $("#system").addEventListener("change", () => {
      state.treesTouched = false;
      refreshTrees();
    });
    $("#area").addEventListener("input", refreshTrees);
    $("#trees").addEventListener("input", () => { state.treesTouched = true; });
    $("#district").addEventListener("change", () => {
      const d = data.DISTRICTS.find((x) => x.id === $("#district").value);
      if (d) $("#zone").value = d.zone;
      zoneNote();
    });
    $("#zone").addEventListener("change", zoneNote);
    $("#useSoil").addEventListener("change", () => {
      $("#soilFields").hidden = !$("#useSoil").checked;
    });
    $("#orchardForm").addEventListener("submit", onSubmit);
    $("#sampleBtn").addEventListener("click", fillSample);
    $("#heroSample").addEventListener("click", () => {
      document.getElementById("recommend").scrollIntoView({ behavior: "smooth" });
      fillSample();
    });
    $("#resetBtn").addEventListener("click", resetForm);
    $("#printBtn").addEventListener("click", () => window.print());
    $("#waBtn").addEventListener("click", () => {
      if (!state.last) return;
      const text = whatsAppText(state.last);
      window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank", "noopener");
    });
    $("#copyBtn").addEventListener("click", async () => {
      if (!state.last) return;
      const text = whatsAppText(state.last);
      try {
        await navigator.clipboard.writeText(text);
        $("#copyBtn").textContent = t("report.copied");
        setTimeout(() => { $("#copyBtn").textContent = t("report.copy"); }, 1600);
      } catch (e) {
        window.prompt("Copy", text);
      }
    });
    $("#libSearch").addEventListener("input", renderLibrary);
  }

  function init() {
    let stored = "";
    try { stored = localStorage.getItem("hortiguide-lang") || ""; } catch (e) { stored = ""; }
    const browser = (navigator.language || "en").slice(0, 2);
    state.lang = stored || (browser === "hi" || browser === "pa" ? browser : "en");
    bind();
    applyI18n();
    refreshTrees();
    zoneNote();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
