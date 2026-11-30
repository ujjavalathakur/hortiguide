/* HortiGuide dose library.
   Every figure belongs to an imaginary package called Orchard Card 7.
   Nothing here is a university or government recommendation. */

(function (root) {
  const POP = "Imaginary Orchard Card 7, written for this demo.";

  const SOURCES = {
    pome: POP + " Apple and pear, standard spacing: 10 kg FYM, 100 g N, 50 g P₂O₅ and 100 g K₂O per year of age, capped at year 10. A 5-year tree is 50 kg FYM and 500 : 250 : 500 g. An off year uses 70% of the nutrient dose.",
    hdp: POP + " High-density apple: 4 kg FYM, 40 g N, 20 g P₂O₅ and 40 g K₂O per year of age, capped at year 6, plus 50 g of lime per year of age when urea is used.",
    stone: POP + " Peach, plum, apricot and cherry: 8 kg FYM, 80 g N, 40 g P₂O₅ and 90 g K₂O per year of age, capped at year 8.",
    almond: POP + " Almond: 8 kg FYM, 90 g N, 55 g P₂O₅ and 110 g K₂O per year of age, capped at year 8.",
    kiwi: POP + " Kiwifruit: 8 kg FYM, 100 g N, 70 g P₂O₅ and 150 g K₂O per year of age, capped at year 8.",
    walnut: POP + " Walnut: 8 kg FYM and 80 g each of N, P₂O₅ and K₂O per year of age, capped at year 12.",
    mango: POP + " Mango: 7 kg FYM, 60 g N, 30 g P₂O₅ and 45 g K₂O per year of age, capped at year 12.",
    citrus: POP + " Citrus: 5 kg FYM, 75 g N, 25 g P₂O₅ and 35 g K₂O per year of age, capped at year 10.",
    litchi: POP + " Litchi: 6 kg FYM, 55 g N, 30 g P₂O₅ and 40 g K₂O per year of age, capped at year 10.",
    guava: POP + " Guava: 5 kg FYM, 50 g N, 20 g P₂O₅ and 25 g K₂O per year of age, capped at year 8.",
    soil: POP + " Invented optimum window: N 220–480 kg/ha, P 14–28 kg/ha, K 140–260 kg/ha. Low adds 25%, very low adds 50%. High subtracts 25%, very high subtracts 50%. Sandy soil adds 10% to nitrogen."
  };

  function byAge(age, cap, fym, n, p, k) {
    const a = Math.min(Math.max(age, 1), cap);
    return { fym: fym * a, n: n * a, p: p * a, k: k * a };
  }

  function pomeDose(age, offYear) {
    const dose = byAge(age, 10, 10, 100, 50, 100);
    if (!offYear) return dose;
    return { fym: dose.fym, n: dose.n * 0.7, p: dose.p * 0.7, k: dose.k * 0.7 };
  }

  function hdpDose(age) {
    const dose = byAge(age, 6, 4, 40, 20, 40);
    dose.lime = 50 * Math.min(Math.max(age, 1), 6);
    return dose;
  }

  const CROPS = [
    {
      id: "apple",
      group: "pome",
      systems: ["standard", "hdp"],
      defaultSystem: "standard",
      varieties: ["royalDelicious", "redDelicious", "goldenDelicious", "redChief", "superChief", "galeGala", "grannySmith", "oregonSpur", "scarletSpur"],
      spacing: { standard: [6, 6], hdp: [3, 1] },
      zones: ["high", "mid"],
      offYear: true,
      schedule: { standard: "pome", hdp: "hdp" },
      source: { standard: "pome", hdp: "hdp" }
    },
    {
      id: "pear",
      group: "pome",
      systems: ["standard"],
      defaultSystem: "standard",
      varieties: ["bartlett", "flemishBeauty", "maxRedBartlett", "punjabBeauty"],
      spacing: { standard: [6, 6] },
      zones: ["high", "mid"],
      offYear: true,
      schedule: { standard: "pome" },
      source: { standard: "pome" }
    },
    {
      id: "peach",
      group: "stone",
      systems: ["standard"],
      defaultSystem: "standard",
      varieties: ["julyElberta", "redhaven", "shanePunjab", "glohaven"],
      spacing: { standard: [6, 6] },
      zones: ["mid", "low"],
      schedule: { standard: "stone" },
      source: { standard: "stone" }
    },
    {
      id: "plum",
      group: "stone",
      systems: ["standard"],
      defaultSystem: "standard",
      varieties: ["santaRosa", "mariposa", "frontier"],
      spacing: { standard: [6, 6] },
      zones: ["mid", "high"],
      schedule: { standard: "stone" },
      source: { standard: "stone" }
    },
    {
      id: "apricot",
      group: "stone",
      systems: ["standard"],
      defaultSystem: "standard",
      varieties: ["newCastle", "charmagz", "kaisha"],
      spacing: { standard: [6, 6] },
      zones: ["mid", "high"],
      schedule: { standard: "stone" },
      source: { standard: "stone" }
    },
    {
      id: "cherry",
      group: "stone",
      systems: ["standard"],
      defaultSystem: "standard",
      varieties: ["stella", "van", "blackHeart"],
      spacing: { standard: [6, 6] },
      zones: ["high"],
      schedule: { standard: "stone" },
      source: { standard: "stone" }
    },
    {
      id: "almond",
      group: "nut",
      systems: ["standard"],
      defaultSystem: "standard",
      varieties: ["nonpareil", "merced", "drake"],
      spacing: { standard: [5, 5] },
      zones: ["mid", "high"],
      schedule: { standard: "stone" },
      source: { standard: "almond" }
    },
    {
      id: "kiwi",
      group: "vine",
      systems: ["standard"],
      defaultSystem: "standard",
      varieties: ["allison", "abbott", "hayward", "monty"],
      spacing: { standard: [6, 4] },
      zones: ["mid"],
      schedule: { standard: "kiwi" },
      source: { standard: "kiwi" }
    },
    {
      id: "walnut",
      group: "nut",
      systems: ["standard"],
      defaultSystem: "standard",
      varieties: ["suleiman", "govind", "kagzi"],
      spacing: { standard: [10, 10] },
      zones: ["high", "mid"],
      schedule: { standard: "walnut" },
      source: { standard: "walnut" }
    },
    {
      id: "mango",
      group: "subtropical",
      systems: ["standard"],
      defaultSystem: "standard",
      varieties: ["dashehari", "langra", "chausa", "mallika", "amrapali"],
      spacing: { standard: [10, 10] },
      zones: ["low"],
      schedule: { standard: "mango" },
      source: { standard: "mango" }
    },
    {
      id: "citrus",
      group: "subtropical",
      systems: ["standard"],
      defaultSystem: "standard",
      varieties: ["kinnow", "malta", "kagziLime", "eurekaLemon"],
      spacing: { standard: [6, 6] },
      zones: ["low", "mid"],
      schedule: { standard: "citrus" },
      source: { standard: "citrus" }
    },
    {
      id: "litchi",
      group: "subtropical",
      systems: ["standard"],
      defaultSystem: "standard",
      varieties: ["dehradun", "roseScented", "calcuttia"],
      spacing: { standard: [10, 10] },
      zones: ["low"],
      schedule: { standard: "litchi" },
      source: { standard: "litchi" }
    },
    {
      id: "guava",
      group: "subtropical",
      systems: ["standard"],
      defaultSystem: "standard",
      varieties: ["allahabadSafeda", "l49", "shweta"],
      spacing: { standard: [6, 6] },
      zones: ["low"],
      schedule: { standard: "guava" },
      source: { standard: "guava" }
    }
  ];

  const DISTRICTS = [
    { id: "shimla", zone: "high", region: "hp" },
    { id: "kullu", zone: "mid", region: "hp" },
    { id: "kinnaur", zone: "high", region: "hp" },
    { id: "mandi", zone: "mid", region: "hp" },
    { id: "solan", zone: "mid", region: "hp" },
    { id: "sirmaur", zone: "mid", region: "hp" },
    { id: "chamba", zone: "high", region: "hp" },
    { id: "kangra", zone: "low", region: "hp" },
    { id: "hamirpur", zone: "low", region: "hp" },
    { id: "una", zone: "low", region: "hp" },
    { id: "bilaspur", zone: "low", region: "hp" },
    { id: "lahaul", zone: "high", region: "hp" },
    { id: "srinagar", zone: "high", region: "jk" },
    { id: "baramulla", zone: "high", region: "jk" },
    { id: "shopian", zone: "high", region: "jk" },
    { id: "anantnag", zone: "high", region: "jk" },
    { id: "jammu", zone: "low", region: "jk" },
    { id: "kathua", zone: "low", region: "jk" },
    { id: "udhampur", zone: "mid", region: "jk" },
    { id: "kishtwar", zone: "high", region: "jk" },
    { id: "almora", zone: "high", region: "uk" },
    { id: "nainital", zone: "mid", region: "uk" },
    { id: "dehradun", zone: "low", region: "uk" },
    { id: "tehri", zone: "high", region: "uk" },
    { id: "pathankot", zone: "low", region: "pb" },
    { id: "hoshiarpur", zone: "low", region: "pb" },
    { id: "other", zone: "mid", region: "other" }
  ];

  function baseDose(cropId, age, system, offYear) {
    const years = Math.max(1, Math.round(Number(age) || 1));
    if (cropId === "apple" && system === "hdp") return hdpDose(years);
    if (cropId === "apple" || cropId === "pear") return pomeDose(years, !!offYear);
    if (cropId === "peach" || cropId === "plum" || cropId === "apricot" || cropId === "cherry") {
      return byAge(years, 8, 8, 80, 40, 90);
    }
    if (cropId === "almond") return byAge(years, 8, 8, 90, 55, 110);
    if (cropId === "kiwi") return byAge(years, 8, 8, 100, 70, 150);
    if (cropId === "walnut") return byAge(years, 12, 8, 80, 80, 80);
    if (cropId === "mango") return byAge(years, 12, 7, 60, 30, 45);
    if (cropId === "citrus") return byAge(years, 10, 5, 75, 25, 35);
    if (cropId === "litchi") return byAge(years, 10, 6, 55, 30, 40);
    if (cropId === "guava") return byAge(years, 8, 5, 50, 20, 25);
    return { fym: 0, n: 0, p: 0, k: 0 };
  }

  function rateN(v) {
    if (v < 120) return "veryLow";
    if (v < 220) return "low";
    if (v <= 480) return "medium";
    if (v <= 640) return "high";
    return "veryHigh";
  }
  function rateP(v) {
    if (v < 6) return "veryLow";
    if (v < 14) return "low";
    if (v <= 28) return "medium";
    if (v <= 42) return "high";
    return "veryHigh";
  }
  function rateK(v) {
    if (v < 70) return "veryLow";
    if (v < 140) return "low";
    if (v <= 260) return "medium";
    if (v <= 380) return "high";
    return "veryHigh";
  }
  function rateOC(v) {
    if (v < 0.3) return "veryLow";
    if (v < 0.45) return "low";
    if (v <= 0.85) return "medium";
    if (v <= 1.2) return "high";
    return "veryHigh";
  }
  function ratePh(v) {
    if (v < 5.5) return "acidic";
    if (v <= 6.8) return "suitable";
    if (v <= 7.5) return "alkalineMild";
    return "alkaline";
  }

  const FACTOR = { veryLow: 1.5, low: 1.25, medium: 1, high: 0.75, veryHigh: 0.5 };

  function clampFactor(f) {
    return Math.min(1.5, Math.max(0.5, f));
  }

  function productsFromNutrients(n, p, k) {
    const dap = p / 0.46;
    const nFromDap = dap * 0.18;
    const urea = Math.max(0, (n - nFromDap) / 0.46);
    const mop = k / 0.6;
    const ssp = p / 0.16;
    const can = n / 0.25;
    return {
      dap,
      nFromDap,
      urea,
      mop,
      excessN: Math.max(0, nFromDap - n),
      ssp,
      can,
      mopAlt: mop
    };
  }

  function bags(kg, bagKg) {
    if (kg <= 0) return { exact: 0, full: 0, extra: 0 };
    const exact = kg / bagKg;
    const full = Math.floor(exact + 1e-9);
    const extra = kg - full * bagKg;
    return { exact, full, extra: extra < 0.05 ? 0 : extra };
  }

  function recommend(input) {
    const crop = CROPS.find((c) => c.id === input.cropId);
    const system = crop.systems.indexOf(input.system) >= 0 ? input.system : crop.defaultSystem;
    const age = Math.max(1, Math.round(Number(input.age) || 1));
    const trees = Math.max(0, Math.round(Number(input.trees) || 0));
    const base = baseDose(crop.id, age, system, input.offYear && crop.offYear);
    const ratings = {};
    const factors = { n: 1, p: 1, k: 1, fym: 1 };

    if (input.n !== null && input.n !== undefined && input.n !== "") {
      ratings.n = rateN(Number(input.n));
      factors.n = FACTOR[ratings.n];
    }
    if (input.p !== null && input.p !== undefined && input.p !== "") {
      ratings.p = rateP(Number(input.p));
      factors.p = FACTOR[ratings.p];
    }
    if (input.k !== null && input.k !== undefined && input.k !== "") {
      ratings.k = rateK(Number(input.k));
      factors.k = FACTOR[ratings.k];
    }
    if (input.oc !== null && input.oc !== undefined && input.oc !== "") {
      ratings.oc = rateOC(Number(input.oc));
      factors.fym = FACTOR[ratings.oc];
    }
    if (input.ph !== null && input.ph !== undefined && input.ph !== "") {
      ratings.ph = ratePh(Number(input.ph));
    }
    if (input.soil === "sand" || input.soil === "sandyLoam") {
      factors.n = clampFactor(factors.n * 1.1);
      ratings.sandy = true;
    }

    const adjusted = {
      fym: base.fym * factors.fym,
      n: base.n * factors.n,
      p: base.p * factors.p,
      k: base.k * factors.k
    };
    const perTree = productsFromNutrients(adjusted.n, adjusted.p, adjusted.k);
    const orchard = {
      fym: adjusted.fym * trees,
      n: adjusted.n * trees,
      p: adjusted.p * trees,
      k: adjusted.k * trees,
      urea: perTree.urea * trees,
      dap: perTree.dap * trees,
      mop: perTree.mop * trees,
      can: perTree.can * trees,
      ssp: perTree.ssp * trees
    };

    return {
      crop,
      system,
      age,
      trees,
      base,
      adjusted,
      factors,
      ratings,
      perTree,
      orchard,
      bags: {
        urea: bags(orchard.urea / 1000, 45),
        dap: bags(orchard.dap / 1000, 50),
        mop: bags(orchard.mop / 1000, 50),
        can: bags(orchard.can / 1000, 50),
        ssp: bags(orchard.ssp / 1000, 50)
      },
      lime: base.lime || 0,
      schedule: crop.schedule[system],
      sourceKey: crop.source[system],
      sourceText: SOURCES[crop.source[system]],
      soilSource: SOURCES.soil
    };
  }

  function treesFromArea(hectares, spacing) {
    const ha = Number(hectares);
    if (!ha || ha <= 0) return 0;
    return Math.max(1, Math.round((ha * 10000) / (spacing[0] * spacing[1])));
  }

  root.HortiData = {
    CROPS,
    DISTRICTS,
    SOURCES,
    FACTOR,
    recommend,
    treesFromArea,
    baseDose
  };
})(typeof window !== "undefined" ? window : globalThis);
