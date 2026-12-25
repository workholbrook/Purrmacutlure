// Purr-maculture v6.2.0-c2b-spring-mvp - Shared Config, Helpers, Single esc() & Lookup Tables
// Zero em dashes, zero en dashes, zero DOM mutations, TD-04 single-quote safe esc()
(function () {
  "use strict";

  const APP_VERSION = "6.2.0-c2b-spring-mvp";
  const APP_VERSION_SHORT = "6.2C2B";
  const SCHEMA_VERSION = "6.2c2a";
  const REGION_ID = "midwest-6a";
  const GLOBAL_MIN_CLAY_PCT = 15;
  const DAILY_FORAGE_CAP = 5;
  const MAX_CAT_STAMINA_CAP = 16;
  const STORAGE_KEY = "purrmaculture_save_v6";
  const STORAGE_REV_KEY = STORAGE_KEY + "_rev";
  const THEME_STORAGE_KEY = "purrmaculture_theme_mode";
  const THEME_MODES = [
    { id: "system", label: "System", icon: "system", hint: "Follow device" },
    { id: "light", label: "Light", icon: "sun", hint: "Warm paper" },
    { id: "dark", label: "Dark", icon: "moon", hint: "Cozy night" }
  ];
  const IDB_NAME = "PurrmacultureDB";
  const IDB_STORE = "saves";
  const IDB_TIMEOUT_MS = 200;

  // Configurable External & Playtest Flags (US-4.22, US-10.2, US-11.2, US-11.5)
  const ENABLE_PLAYTEST_MODAL = true;
  const PLAYTEST_EMAIL = "work.holbrook@gmail.com";
  const PLAYTEST_NOTEBOOK_URL = "https://notebook.google.com/notebook/a3837665-a995-40c8-99c1-faf7d1e937c2";
  const ROADMAP_WEBSITE_URL = "";
  const ENABLE_EXTERNAL_TIP_JAR = false;

  const SEASON_ORDER = ["Spring", "Summer", "Autumn", "Winter"];
  const SEASON_RANK = { Spring: 1, Summer: 2, Autumn: 3, Winter: 4 };
  const SEASON_ABBR = { Spring: "SPR", Summer: "SUM", Autumn: "AUT", Winter: "WIN" };

  // US-3.22: Flexible Fence Swap trade options (Dry Leaves default, alternates when leaves run low)
  const FENCE_SWAP_OPTIONS = [
    { id: "leaves", label: "2 Dry Leaves", qty: 2, itemIds: ["ITEM_LEAVES"] },
    { id: "herbs", label: "2 Wild Herbs", qty: 2, itemIds: ["ITEM_PLANTAIN", "ITEM_DANDELION", "ITEM_YARROW", "ITEM_CHICKWEED"] },
    { id: "greens", label: "2 Greens/Harvest", qty: 2, itemIds: ["ITEM_CLOVER", "ITEM_COMPOST_GREENS", "ITEM_KALE", "ITEM_DAIKON", "ITEM_TOMATO"] },
    { id: "ash", label: "1 Wood Ash", qty: 1, itemIds: ["ITEM_WOOD_ASH"] }
  ];

  const DOMAIN_PREFERRED_CAT = {
    plan: "CAT_HOPE",
    scout: "CAT_DORA",
    heavy: "CAT_TREEGLE",
    soil: "CAT_DOC"
  };

  // US-4.40: Declarative debuff remedy metadata (shared by dock, Stash, Crew & hints)
  const DEBUFF_REMEDIES = {
    tummy: {
      id: "tummy",
      name: "Upset Tummy",
      chipLabel: "Tummy",
      herbId: "ITEM_PLANTAIN",
      teaId: "ITEM_PLANTAIN_TEA",
      craftKind: "plantain",
      brewLabel: "Plantain Tea -> Cures Dora's Tummy",
      useLabel: "Plantain Tea -> Cures Dora's Tummy (+2⚡)",
      shortHint: "Brew & use Plantain Tea in Stash to cure (+2⚡).",
      hint: "Dora has an Upset Tummy (+1⚡ per action). Brew Plantain Tea (-1 Plantain) and use it in Stash to cure her (+2⚡)!"
    },
    giggles: {
      id: "giggles",
      name: "Catmint Giggles",
      chipLabel: "Giggles",
      herbId: "ITEM_YARROW",
      teaId: "ITEM_YARROW_TEA",
      craftKind: "yarrow",
      brewLabel: "Yarrow Tea -> Clears Catmint Giggles",
      useLabel: "Yarrow Tea -> Clears Catmint Giggles (+2⚡)",
      shortHint: "Brew & sip Yarrow Tea in Stash to clear (+2⚡).",
      hint: "Catmint Giggles may distract this cat (-1⚡). Brew Yarrow Tea (-1 Yarrow) and sip it in Stash to clear it (+2⚡)!"
    }
  };

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const roundInt = (v) => Math.round(Number(v) || 0);
  const roundOne = (v) => Math.round((Number(v) || 0) * 10) / 10;

  // TD-04: Single shared HTML escaping helper (escapes &, <, >, ", and ')
  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getPlantPack(regionId = REGION_ID) {
    if (typeof window !== "undefined" && window.PURR_PLANT_REGIONS && window.PURR_PLANT_REGIONS[regionId]) {
      return window.PURR_PLANT_REGIONS[regionId];
    }
    return (typeof window !== "undefined" && window.PURR_PLANT_DATA) ? window.PURR_PLANT_DATA : null;
  }

  function ensurePackHelpers(pack) {
    const H = pack && pack.helpers ? pack.helpers : null;
    if (!H) return null;
    if (typeof H.isSlotExhausted !== "function") {
      H.isSlotExhausted = (plant, slot) => !!(
        plant && slot && plant.slot_type !== "SYSTEM" &&
        (Number(slot.harvests_this_cycle) || 0) >= (plant.max_harvests_per_cycle || 1)
      );
    }
    if (typeof H.getHarvestLabels !== "function") {
      H.getHarvestLabels = () => ({ primaryVerb: "Eat", seedVerb: "Seeds", actionLabel: "Harvest" });
    }
    return H;
  }

  function getSpringData() {
    return (typeof window !== "undefined" && window.PURR_SPRING_DATA) ? window.PURR_SPRING_DATA : null;
  }

  function getStoryExpansion() {
    return (typeof window !== "undefined" && window.PURR_SPRING_STORY_EXPANSION) ? window.PURR_SPRING_STORY_EXPANSION : null;
  }

  function getStoplightTier(metric, val) {
    const v = Number(val) || 0;
    if (metric === "water") {
      if (v >= 45 && v <= 82) return { label: "Good", cls: "good" };
      if ((v >= 28 && v < 45) || v > 82) return { label: "Okay", cls: "okay" };
      return { label: "Bad", cls: "bad" };
    }
    if (metric === "clay") {
      if (v <= 28) return { label: "Good", cls: "good" };
      if (v <= 45) return { label: "Okay", cls: "okay" };
      return { label: "Bad", cls: "bad" };
    }
    if (metric === "om") {
      if (v >= 45) return { label: "Good", cls: "good" };
      if (v >= 25) return { label: "Okay", cls: "okay" };
      return { label: "Bad", cls: "bad" };
    }
    if (v >= 50) return { label: "Good", cls: "good" };
    if (v >= 30) return { label: "Okay", cls: "okay" };
    return { label: "Bad", cls: "bad" };
  }

  function formatItemName(itemId) {
    return String(itemId || "").replace(/^ITEM_/, "").replace(/_/g, " ")
      .toLowerCase().replace(/\b\w/g, (ch) => ch.toUpperCase());
  }

  function getRemedyById(id) {
    return DEBUFF_REMEDIES[id] || null;
  }

  window.PURR_CONFIG = {
    APP_VERSION,
    APP_VERSION_SHORT,
    SCHEMA_VERSION,
    REGION_ID,
    GLOBAL_MIN_CLAY_PCT,
    DAILY_FORAGE_CAP,
    MAX_CAT_STAMINA_CAP,
    STORAGE_KEY,
    STORAGE_REV_KEY,
    THEME_STORAGE_KEY,
    THEME_MODES,
    IDB_NAME,
    IDB_STORE,
    IDB_TIMEOUT_MS,
    ENABLE_PLAYTEST_MODAL,
    PLAYTEST_EMAIL,
    PLAYTEST_NOTEBOOK_URL,
    ROADMAP_WEBSITE_URL,
    ENABLE_EXTERNAL_TIP_JAR,
    SEASON_ORDER,
    SEASON_RANK,
    SEASON_ABBR,
    FENCE_SWAP_OPTIONS,
    DOMAIN_PREFERRED_CAT,
    DEBUFF_REMEDIES,
    clamp,
    roundInt,
    roundOne,
    esc,
    getPlantPack,
    ensurePackHelpers,
    getSpringData,
    getStoryExpansion,
    getStoplightTier,
    formatItemName,
    getRemedyById
  };
})();
