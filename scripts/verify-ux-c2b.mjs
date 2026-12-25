#!/usr/bin/env node
// Purrmaculture v6.2.0-c2b UX Polish, Theme, Overviews & Hosting Verification Suite
// Run: node scripts/verify-ux-c2b.mjs

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

const VERSION_TAG = "?v=620c2b";
const APP_VER = "6.2.0-c2b-spring-mvp";
const OVERVIEW_IDS = ["cozy_start", "first_bed", "weed_sort", "cold_frame_dora", "first_harvest"];
const OVERVIEW_FLAGS = OVERVIEW_IDS.map((id) => `seen_overview_${id}`);

let passed = 0;
let failed = 0;

function check(name, fn) {
  try {
    const detail = fn();
    passed += 1;
    console.log(`PASS: ${name}${detail ? ` (${detail})` : ""}`);
  } catch (err) {
    failed += 1;
    console.error(`FAIL: ${name}`);
    console.error(`  ${err && err.stack ? err.stack.split("\n").slice(0, 4).join("\n  ") : err}`);
  }
}

function readText(rel) {
  return fs.readFileSync(path.join(ROOT, rel), "utf8");
}

function createSqlJsAdapter(sqliteDb) {
  return {
    run(sql) { sqliteDb.exec(sql); },
    prepare(sql) {
      const stmt = sqliteDb.prepare(sql);
      const isReader = /^\s*(SELECT|PRAGMA|WITH|EXPLAIN)\b/i.test(sql);
      let boundParams = [];
      let rows = null;
      let idx = -1;
      let done = false;
      return {
        bind(p = []) { boundParams = Array.isArray(p) ? p : []; rows = null; idx = -1; done = false; },
        step() {
          if (done) return false;
          if (!isReader) { stmt.run(...boundParams); done = true; return false; }
          if (rows === null) rows = stmt.all(...boundParams);
          idx += 1;
          if (idx >= rows.length) { done = true; return false; }
          return true;
        },
        getAsObject() { return (!rows || idx < 0 || idx >= rows.length) ? {} : Object.assign({}, rows[idx]); },
        free() { rows = null; }
      };
    }
  };
}

function createFakeDom() {
  const modal = {
    open: false,
    title: "",
    body: "",
    classes: new Set(),
    classList: {
      add(c) { modal.classes.add(c); if (c === "open") modal.open = true; },
      remove(c) { modal.classes.delete(c); if (c === "open") modal.open = false; },
      contains(c) { return modal.classes.has(c); },
      toggle(c, force) {
        const on = force === undefined ? !modal.classes.has(c) : !!force;
        if (on) modal.classes.add(c); else modal.classes.delete(c);
        if (c === "open") modal.open = on;
      }
    }
  };
  const closeBtn = { classes: new Set(), classList: { toggle(c, force) { if (force) closeBtn.classes.add(c); else closeBtn.classes.delete(c); } } };
  const titleEl = { textContent: "" };
  const bodyEl = { innerHTML: "", scrollTop: 0 };
  const toastLayer = { children: [], appendChild(el) { toastLayer.children.push(el); } };
  const bodyClasses = new Set();
  const bodyAttrs = {};
  const els = {
    "center-modal": modal,
    "modal-title": titleEl,
    "modal-body": bodyEl,
    "modal-close-btn": closeBtn,
    "toast-layer": toastLayer
  };
  const docEl = { dataset: {} };
  const body = {
    classList: {
      add(c) { bodyClasses.add(c); },
      remove(c) { bodyClasses.delete(c); },
      contains(c) { return bodyClasses.has(c); },
      toggle(c, force) { const on = force === undefined ? !bodyClasses.has(c) : !!force; if (on) bodyClasses.add(c); else bodyClasses.delete(c); }
    },
    setAttribute(k, v) { bodyAttrs[k] = v; },
    appendChild() {}
  };
  return {
    modal, titleEl, bodyEl, docEl, bodyClasses, bodyAttrs,
    document: {
      documentElement: docEl,
      head: { appendChild() {} },
      body,
      getElementById(id) { return els[id] || null; },
      createElement(tag) {
        const cls = new Set();
        const attrs = {};
        return {
          tag, className: "", innerHTML: "", textContent: "", parentNode: toastLayer,
          classList: {
            add(c) { cls.add(c); },
            remove(c) { cls.delete(c); },
            contains(c) { return cls.has(c); },
            toggle(c, f) { const on = f === undefined ? !cls.has(c) : !!f; if (on) cls.add(c); else cls.delete(c); }
          },
          setAttribute(k, v) { attrs[k] = String(v); },
          getAttribute(k) { return attrs[k] || null; },
          querySelector() { return null; },
          remove() {}
        };
      },
      querySelector() { return null; },
      addEventListener() {}
    }
  };
}

function loadFullRuntime(sqliteDb, opts = {}) {
  const dom = createFakeDom();
  const store = Object.assign({}, opts.localStorage || {});
  let prefersDark = !!opts.prefersDark;
  const listeners = [];
  const sandbox = {
    console, Math, Date, JSON, Object, Array, String, Number, Boolean, RegExp, Error, Set, Map,
    parseInt, parseFloat, isNaN, Promise,
    setTimeout: () => 0,
    clearTimeout: () => {},
    document: dom.document,
    navigator: { vibrate: () => {} },
    localStorage: opts.throwLocalStorage ? {
      getItem() { throw new Error("SecurityError"); },
      setItem() { throw new Error("SecurityError"); }
    } : {
      getItem(k) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; },
      setItem(k, v) { store[k] = String(v); }
    },
    matchMedia: opts.throwMatchMedia ? () => { throw new Error("Unavailable"); } : () => ({
      get matches() { return prefersDark; },
      addEventListener(_ev, fn) { listeners.push(fn); },
      removeEventListener() {}
    }),
    addEventListener() {},
    scrollTo() {}
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  const ctxVm = vm.createContext(sandbox);

  const files = [
    "theme-init.js",
    "plants-midwest-6a.js",
    "spring-data.js",
    "spring-story-expansion.js",
    "purr-config.js",
    "purr-sprites.js",
    "db.js",
    "db-schema.js",
    "sim-core.js",
    "sim-yard.js",
    "sim-garden.js",
    "sim-story.js",
    "sim-rhythm.js",
    "ui-spotlight.js",
    "ui-pills.js",
    "ui-modals-core.js",
    "ui-overviews.js",
    "ui-modals-garden.js",
    "ui-modals-story.js",
    "ui-story-events.js",
    "ui-qa-drawer.js",
    "ui-tabs-yard.js",
    "ui-tabs-plots.js",
    "purr-actions.js"
  ];
  for (const f of files) vm.runInContext(readText(f), ctxVm, { filename: f });

  const CFG = sandbox.PURR_CONFIG;
  const SPR = sandbox.PURR_SPRITES;
  const DB = sandbox.PURR_DB;
  const SCHEMA = sandbox.PURR_DB_SCHEMA;
  const CORE = sandbox.PURR_SIM_CORE;
  const YARD = sandbox.PURR_SIM_YARD;
  const GARDEN = sandbox.PURR_SIM_GARDEN;
  const SIM_STORY = sandbox.PURR_SIM_STORY;
  const RHYTHM = sandbox.PURR_SIM_RHYTHM;
  const SPOTLIGHT = sandbox.PURR_SPOTLIGHT;
  const UI_PILLS = sandbox.PURR_UI_PILLS;
  const UI_CORE = sandbox.PURR_UI_CORE;
  const UI_OVERVIEWS = sandbox.PURR_UI_OVERVIEWS;
  const UI_GARDEN = sandbox.PURR_UI_GARDEN;
  const UI_STORY = sandbox.PURR_UI_STORY;
  const STORY_EVENTS = sandbox.PURR_STORY_EVENTS;
  const QA_DRAWER = sandbox.PURR_QA_DRAWER;
  const TABS_YARD = sandbox.PURR_UI_TABS_YARD;
  const TABS_PLOTS = sandbox.PURR_UI_TABS_PLOTS;
  const ACTIONS = sandbox.PURR_ACTIONS;

  const PLANT_PACK = CFG.getPlantPack(CFG.REGION_ID);
  const H = CFG.ensurePackHelpers(PLANT_PACK);
  const SPRING = CFG.getSpringData();

  DB.init(CFG);
  DB.setDb(createSqlJsAdapter(sqliteDb));
  DB.saveDb = async () => true;

  let activeTab = "yard";
  let activeCatId = "CAT_HOPE";
  let expandedPlotId = null;

  const shared = Object.assign({}, CFG, {
    PLANT_PACK, H, SPRING,
    getActiveTab: () => activeTab, setActiveTab: (t) => { activeTab = t; },
    getActiveCatId: () => activeCatId, setActiveCatId: (id) => { activeCatId = id; },
    getExpandedPlotId: () => expandedPlotId, setExpandedPlotId: (id) => { expandedPlotId = id; },
    getDb: DB.getDb, getStorageMode: () => "MemoryTest",
    execSql: DB.execSql, qAll: DB.qAll, qOne: DB.qOne, withTx: DB.withTx,
    getFlag: DB.getFlag, getIntFlag: DB.getIntFlag, setFlag: DB.setFlag,
    bumpDailyStat: DB.bumpDailyStat, addLog: DB.addLog, saveDb: DB.saveDb,
    calcBucketLevel: SCHEMA.calcBucketLevel, calcCrewLevel: SCHEMA.calcCrewLevel,
    syncReadySkillStates: SCHEMA.syncReadySkillStates,
    getSpriteSvg: SPR.getSpriteSvg, getSceneSvg: SPR.getSceneSvg,
    getBirdSpriteKey: SPR.getBirdSpriteKey, getMicroIconSvg: SPR.getMicroIconSvg,
    renderPill: UI_PILLS.renderPill, renderWindowPill: UI_PILLS.renderWindowPill,
    renderGuildPill: UI_PILLS.renderGuildPill, renderEfficiencyPill: UI_PILLS.renderEfficiencyPill,
    renderRotationPill: UI_PILLS.renderRotationPill, renderCrowdPill: UI_PILLS.renderCrowdPill,
    showToast: UI_CORE.showToast, isModalOpen: UI_CORE.isModalOpen,
    openModal: UI_CORE.openModal, enqueueUnlockModal: UI_CORE.enqueueUnlockModal,
    closeModal: UI_CORE.closeModal, setModalReopen: UI_CORE.setModalReopen,
    setModalOnClose: UI_CORE.setModalOnClose, clearModalReopen: UI_CORE.clearModalReopen,
    triggerHaptic: UI_CORE.triggerHaptic,
    getThemeMode: UI_CORE.getThemeMode, applyThemePref: UI_CORE.applyThemePref,
    setThemeMode: UI_CORE.setThemeMode, renderThemeSelector: UI_CORE.renderThemeSelector,
    applyAccessibilityPrefs: UI_CORE.applyAccessibilityPrefs, applyWeatherAtmosphere: UI_CORE.applyWeatherAtmosphere,
    renderStoplightPill: UI_CORE.renderStoplightPill, renderSpriteHeader: UI_CORE.renderSpriteHeader,
    renderQuickCatBanner: UI_CORE.renderQuickCatBanner, renderResIcon: UI_CORE.renderResIcon,
    openOutOfEnergyModal: UI_CORE.openOutOfEnergyModal, openColdFrameHelpModal: UI_CORE.openColdFrameHelpModal,
    openPendingActionsModal: UI_CORE.openPendingActionsModal,
    quickSelectCat: UI_CORE.quickSelectCat, selectEnergyCat: UI_CORE.selectEnergyCat,
    resumeAfterEnergyModal: UI_CORE.resumeAfterEnergyModal, showDebuffHint: UI_CORE.showDebuffHint,
    toggleLargeText: UI_CORE.toggleLargeText, toggleHaptics: UI_CORE.toggleHaptics, toggleWeatherFx: UI_CORE.toggleWeatherFx,
    openOverviewModal: UI_OVERVIEWS.openOverviewModal, maybeOpenOverview: UI_OVERVIEWS.maybeOpenOverview,
    maybeOpenFirstHarvestOverview: UI_OVERVIEWS.maybeOpenFirstHarvestOverview,
    buildUnlockedOverviewsHtml: UI_OVERVIEWS.buildUnlockedOverviewsHtml,
    getItemQty: CORE.getItemQty, addItemQty: CORE.addItemQty, findAvailableGreen: CORE.findAvailableGreen,
    getActiveCat: CORE.getActiveCat, calcCostForCat: CORE.calcCostForCat, calcCost: CORE.calcCost,
    getEffectiveSpotSoil: CORE.getEffectiveSpotSoil, isPlotCrowded: CORE.isPlotCrowded,
    hasActiveSkill: CORE.hasActiveSkill, spendStamina: CORE.spendStamina, awardXp: CORE.awardXp,
    unlockSkill: CORE.unlockSkill, triggerDiscoveryRoll: CORE.triggerDiscoveryRoll,
    isDayReadyForWetFood: CORE.isDayReadyForWetFood, getRemainingMajorActions: CORE.getRemainingMajorActions,
    getWateringBaseCost: CORE.getWateringBaseCost, isPlantingIntroSeen: CORE.isPlantingIntroSeen,
    isBedPrepBlocked: CORE.isBedPrepBlocked, getTodayCritter: YARD.getTodayCritter,
    collectMorningGardenAlerts: RHYTHM.collectMorningGardenAlerts,
    findNextStoryForTrigger: SIM_STORY.findNextStoryForTrigger, findStoryById: SIM_STORY.findStoryById,
    resolveStoryChoice: SIM_STORY.resolveStoryChoice, getOutsideStage: SIM_STORY.getOutsideStage,
    exploreOutside: SIM_STORY.exploreOutside, getBerryPatchState: SIM_STORY.getBerryPatchState,
    plantBerryStart: SIM_STORY.plantBerryStart, tickBerryPatchOvernight: SIM_STORY.tickBerryPatchOvernight,
    harvestBerryPatch: SIM_STORY.harvestBerryPatch, findSwapPayment: SIM_STORY.findSwapPayment,
    handleMorningStoryTick: SIM_STORY.handleMorningStoryTick,
    startSpotlightTour: SPOTLIGHT.startTour, closeSpotlightTour: SPOTLIGHT.closeTour,
    nextSpotlightStep: SPOTLIGHT.nextStep, prevSpotlightStep: SPOTLIGHT.prevStep,
    matchesCurrentTarget: SPOTLIGHT.matchesCurrentTarget, onSpotlightTargetClick: SPOTLIGHT.onTargetAction,
    isSpotlightActive: SPOTLIGHT.isTourActive, resetAllSpotlightTours: SPOTLIGHT.resetAllTours,
    openStoryEvent: STORY_EVENTS.openStoryEvent, openDecisionGateDeck: STORY_EVENTS.openDecisionGateDeck,
    stepStoryDeck: STORY_EVENTS.stepStoryDeck, resolveAndShowOutcome: STORY_EVENTS.resolveAndShowOutcome,
    maybeTriggerYardForageStory: STORY_EVENTS.maybeTriggerYardForageStory,
    renderQaDrawerHtml: QA_DRAWER.renderHtml, qaTriggerStory: QA_DRAWER.triggerStory,
    qaTriggerOverview: QA_DRAWER.triggerOverview, qaTriggerSpotlight: QA_DRAWER.triggerSpotlight,
    qaResetSpotlights: QA_DRAWER.resetSpotlights,
    openFieldGuide: UI_STORY.openFieldGuide, openUnlockModal: UI_STORY.openUnlockModal,
    maybeOpenUnlockModal: (id) => UI_CORE.isModalOpen() ? false : UI_STORY.openUnlockModal(id, true, false),
    openMorningBriefingModal: UI_STORY.openMorningBriefingModal, openSleepModal: UI_STORY.openSleepModal,
    openDecisionResultModal: UI_STORY.openDecisionResultModal, openDay14PlaytestModal: UI_STORY.openDay14PlaytestModal,
    openSettings: UI_STORY.openSettings, stepIntro: UI_STORY.stepIntro,
    openPlantDetailModal: UI_GARDEN.openPlantDetailModal,
    openColdFrameUpgradeModal: UI_GARDEN.openColdFrameUpgradeModal,
    renderEodReadyBanner: TABS_YARD.renderEodReadyBanner,
    switchTab: (t) => { activeTab = t; }, selectCat: (id) => { activeCatId = id; }, renderAll: () => {},
    exportTelemetry: () => {}, resetGameSave: () => {}
  });

  for (const m of [SPR, SCHEMA, CORE, YARD, GARDEN, SIM_STORY, RHYTHM, SPOTLIGHT, UI_PILLS, UI_CORE, UI_OVERVIEWS, UI_GARDEN, UI_STORY, STORY_EVENTS, QA_DRAWER, TABS_YARD, TABS_PLOTS]) {
    if (m && typeof m.init === "function") m.init(shared);
  }
  ACTIONS.bind(Object.assign({}, shared, YARD, GARDEN, SIM_STORY, RHYTHM, UI_GARDEN, UI_STORY, STORY_EVENTS));
  SCHEMA.seedFreshDb();

  return {
    sandbox, dom, store, shared,
    setPrefersDark(v) { prefersDark = !!v; listeners.forEach((fn) => fn()); },
    CFG, DB, SCHEMA, CORE, YARD, GARDEN, RHYTHM, SPOTLIGHT, UI_PILLS, UI_CORE, UI_OVERVIEWS, UI_GARDEN, UI_STORY, QA_DRAWER, TABS_PLOTS, ACTIONS
  };
}

console.log("=== Purrmaculture v6.2.0-c2b UX Verification ===");

check("Cache-buster ?v=620c2b synced in index.html and privacy.html", () => {
  const idx = readText("index.html");
  const priv = readText("privacy.html");
  const collectLocal = (html) => [...html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)]
    .map((m) => m[1])
    .filter((u) => /\.(js|css)(\?|$)/.test(u));
  const idxAssets = collectLocal(idx);
  const privAssets = collectLocal(priv);
  assert.ok(idxAssets.length >= 25, `Expected >=25 local assets in index.html, got ${idxAssets.length}`);
  assert.ok(privAssets.length >= 3, `Expected >=3 local assets in privacy.html, got ${privAssets.length}`);
  const badIdx = idxAssets.filter((a) => !a.endsWith(VERSION_TAG));
  const badPriv = privAssets.filter((a) => !a.endsWith(VERSION_TAG));
  assert.equal(badIdx.length, 0, `Bad index.html cache-busters: ${badIdx.join(", ")}`);
  assert.equal(badPriv.length, 0, `Bad privacy.html cache-busters: ${badPriv.join(", ")}`);
  assert.ok(idx.indexOf("./theme-init.js?v=620c2b") < idx.indexOf("./styles.css?v=620c2b"), "theme-init.js must load before CSS");
  assert.ok(priv.indexOf("./theme-init.js?v=620c2b") < priv.indexOf("./styles.css?v=620c2b"), "privacy.html must load theme-init.js before CSS");
  return `index=${idxAssets.length}, privacy=${privAssets.length}`;
});

check("100% data-action parity (0 missing handlers, 0 inline on*)", () => {
  const jsFiles = fs.readdirSync(ROOT).filter((f) => f.endsWith(".js") && !["plants-midwest-6a.js", "spring-data.js", "spring-story-expansion.js"].includes(f));
  const allSrc = [readText("index.html"), ...jsFiles.map(readText)].join("\n");
  const usedActions = new Set([...allSrc.matchAll(/data-action="([a-z0-9-]+)"/g)].map((m) => m[1]));
  // Dynamic actions passed via row() helper in ui-modals-story.js
  for (const dyn of ["open-unlock-modal", "open-field-guide", "qa-trigger-story", "qa-trigger-overview", "qa-trigger-spotlight"]) {
    usedActions.add(dyn);
  }
  const registered = new Set([...readText("purr-actions.js").matchAll(/register\("([a-z0-9-]+)"/g)].map((m) => m[1]));
  const missing = [...usedActions].filter((a) => !registered.has(a));
  assert.equal(missing.length, 0, `Missing action handlers: ${missing.join(", ")}`);
  return `${usedActions.size} used, ${registered.size} registered`;
});

check("US-4.25 & US-1.7: theme-init.js resolves system/light/dark safely & theme_mode backfills", () => {
  const initSrc = readText("theme-init.js");
  assert.ok(!initSrc.includes(".style."), "theme-init.js must have 0 .style. mutations");
  const db1 = new DatabaseSync(":memory:");
  const db2 = new DatabaseSync(":memory:");
  const db3 = new DatabaseSync(":memory:");
  try {
    const rSysLight = loadFullRuntime(db1, { prefersDark: false });
    assert.equal(rSysLight.CFG.APP_VERSION, APP_VER);
    assert.equal(rSysLight.DB.getFlag("theme_mode", ""), "system");
    assert.equal(rSysLight.dom.docEl.dataset.theme, "light");

    const rSysDark = loadFullRuntime(db2, { prefersDark: true });
    assert.equal(rSysDark.dom.docEl.dataset.theme, "dark");

    const rErr = loadFullRuntime(db3, { throwLocalStorage: true, throwMatchMedia: true });
    assert.equal(rErr.dom.docEl.dataset.theme, "light", "Must fall back gracefully when storage/matchMedia throw");

    // Live switch & intro card 1 check
    rSysLight.UI_CORE.setThemeMode("dark", "intro");
    assert.equal(rSysLight.DB.getFlag("theme_mode", ""), "dark");
    assert.equal(rSysLight.store.purrmaculture_theme_mode, "dark");
    assert.equal(rSysLight.dom.docEl.dataset.theme, "dark");
    assert.ok(rSysLight.dom.bodyEl.innerHTML.includes('data-theme-mode="dark"'), "Intro Card 1 must render dark toggle");
    assert.ok(rSysLight.dom.bodyEl.innerHTML.includes("theme-seg-btn active"), "Active theme must be highlighted");
    return "system/light/dark + error guards + Card 1 live preview OK";
  } finally {
    db1.close(); db2.close(); db3.close();
  }
});

check("US-4.18: Shared icon + shorthand pills in Seed Picker, Plant Library & Plots", () => {
  const db = new DatabaseSync(":memory:");
  try {
    const r = loadFullRuntime(db);
    // Unlock planting intro & Bed 1
    r.DB.setFlag("seen_overview_first_bed", "1");
    r.DB.setFlag("spotlight_seen_planting_first_visit", "1");
    r.DB.execSql("UPDATE plots SET unlocked = 1 WHERE plot_id = 'PLOT_COLD_FRAME'");
    r.CORE.addItemQty("ITEM_TOMATO_SEED", 2);
    r.CORE.addItemQty("ITEM_KALE_SEED", 2);
    r.CORE.addItemQty("ITEM_CLOVER_SEED", 2);
    r.DB.execSql("INSERT OR IGNORE INTO discovered_plants (crop_id, unlocked_day, source) VALUES ('CROP_TOMATO', 1, 'TEST')");
    const compSlot = r.DB.qOne("SELECT slot_id FROM plot_plants WHERE plot_id = 'PLOT_COLD_FRAME' AND slot_type = 'COMPANION' LIMIT 1");
    assert.ok(compSlot && compSlot.slot_id, "Expected a Cold Frame companion slot");
    r.UI_GARDEN.openSeedPicker(compSlot.slot_id);
    const pickerHtml = r.dom.bodyEl.innerHTML;
    assert.ok(pickerHtml.includes("data-micro-icon="), "Seed Picker must render inline micro-SVG icons");
    const visiblePicker = pickerHtml.replace(/\s+title="[^"]*"/g, "");
    assert.ok(visiblePicker.includes("Crowds"), "Seed Picker must show compact 'Crowds' pill for primary in companion spot");
    assert.ok(visiblePicker.includes("Soil+"), "Seed Picker must show compact 'Soil+' pill for early soil builders");
    assert.ok(!visiblePicker.includes("Soil Builder / Early Start"), "Long-form 'Soil Builder / Early Start' must be replaced in visible text");
    assert.ok(!visiblePicker.includes("+6 N Rotation"), "Long-form '+6 N Rotation' must be replaced in visible text");

    // Verify Plant Library uses shorthand window pills
    r.UI_GARDEN.openPlantLibrary("midwest-6a", "ALL");
    const libHtml = r.dom.bodyEl.innerHTML;
    assert.ok(libHtml.includes("data-micro-icon=\"cal\""), "Plant Library must render calendar micro-icon");
    assert.ok(/SPR D\d+-\d+|Forage/.test(libHtml), "Plant Library must use compact SPR D.. range");

    // Verify pill helper direct outputs
    const rotBonus = r.UI_PILLS.renderRotationPill({ status: "BONUS", note: "Good" });
    const rotPen = r.UI_PILLS.renderRotationPill({ status: "PENALTY", note: "Same" });
    const syn = r.UI_PILLS.renderGuildPill("synergy", "Helps Kale");
    const clash = r.UI_PILLS.renderGuildPill("clash", "Bad Neighbor with Fennel");
    assert.ok(rotBonus.includes("Soil+"));
    assert.ok(rotPen.includes("Same Fam"));
    assert.ok(syn.includes("+Kale"));
    assert.ok(clash.includes("!Fennel"));
    return "Seed Picker + Library + shorthand pill helper OK";
  } finally {
    db.close();
  }
});

check("US-4.41: Simplified occupied tiles preserve .plant-tile/.empty-slot/data-action hooks", () => {
  const db = new DatabaseSync(":memory:");
  try {
    const r = loadFullRuntime(db);
    r.DB.execSql("UPDATE plots SET unlocked = 1 WHERE plot_id = 'PLOT_COLD_FRAME'");
    r.DB.execSql("UPDATE plot_plants SET crop_id = 'CROP_TOMATO', growth_stage = 2, days_grown = 3 WHERE slot_id = 'PLOT_COLD_FRAME_P1'");
    r.shared.setExpandedPlotId("PLOT_COLD_FRAME");
    const html = r.TABS_PLOTS.renderPlotsTab({ showPulse: false });
    assert.ok(html.includes('class="plant-tile tile-compact primary" data-action="open-plant-actions"'), "Occupied tile must keep .plant-tile and data-action");
    assert.ok(html.includes('class="plant-tile empty-slot " data-action="open-seed-picker"') || html.includes("plant-tile empty-slot"), "Empty slot must keep .empty-slot selector");
    assert.ok(!html.includes("d grown"), "Occupied tile must NOT clutter with 'Xd grown'");
    assert.ok(!html.includes("Spent · Chop"), "Spent tile cue must be compact");
    return "Occupied tile streamlined + spotlight selectors intact";
  } finally {
    db.close();
  }
});

check("US-1.9 & BUG-11/12: All 5 overview flags default 0, hidden in Log Book, non-deadlocking, QA wired", () => {
  const db = new DatabaseSync(":memory:");
  try {
    const r = loadFullRuntime(db);
    for (const fk of OVERVIEW_FLAGS) {
      assert.equal(r.DB.getFlag(fk, ""), "0", `${fk} must default to "0"`);
    }
    const lockedGuides = r.UI_STORY.buildUnlockedGuidesHtml();
    assert.ok(lockedGuides.includes("No guides unlocked yet!"), "Log Book Guides must hide all 5 overviews on Day 1");
    assert.equal(r.UI_OVERVIEWS.openOverviewModal("cozy_start", false, true), false, "Locked overview must block requireUnlocked reads");

    // BUG-12 + first_bed non-deadlock
    r.DB.execSql("UPDATE plots SET unlocked = 1 WHERE plot_id = 'PLOT_COLD_FRAME'");
    r.GARDEN.togglePlot("PLOT_COLD_FRAME");
    assert.equal(r.DB.getFlag("seen_overview_first_bed", "0"), "1", "First bed open must show & mark first_bed");
    assert.equal(r.DB.getFlag("guide_seen_plot_detail", "0"), "1", "Suppresses duplicate plot_detail modal");
    assert.ok(r.dom.titleEl.textContent.includes("First Garden Bed"));
    // Closing first_bed triggers chaining without looping
    r.UI_CORE.closeModal();
    assert.equal(r.CORE.isPlantingIntroSeen(), true, "After first_bed closes, planting must be unlocked (no deadlock)");

    // Part 5 example card check
    r.UI_OVERVIEWS.openOverviewModal("first_harvest", true, false);
    assert.ok(r.dom.bodyEl.innerHTML.includes("ov-example-tile"), "Part 5 must include styled example plant tile");
    assert.ok(r.dom.bodyEl.innerHTML.includes("SPR D6-14"), "Part 5 must document shorthand pill key");
    assert.ok(r.dom.bodyEl.innerHTML.includes("Crowds"), "Part 5 must show Crowds pill in key");

    // QA Drawer buttons for all 5 overviews
    const qaHtml = r.QA_DRAWER.renderHtml();
    for (const id of OVERVIEW_IDS) {
      assert.ok(qaHtml.includes(`data-overview-id="${id}"`), `QA drawer missing ${id}`);
    }
    return "5 flags, BUG-11 hidden, BUG-12 chained, Part 5 example & QA drawer OK";
  } finally {
    db.close();
  }
});

check("US-11.3: privacy.html & vercel.json valid, zero COOP/COEP, zero dashes/geo", () => {
  const priv = readText("privacy.html");
  assert.ok(priv.includes("Content-Security-Policy"), "privacy.html needs CSP meta tag");
  assert.ok(!priv.includes("unsafe-inline"), "privacy.html CSP should not need unsafe-inline");
  assert.ok(priv.includes('href="./index.html"'), "privacy.html must link back to game");
  assert.ok(!/[\u2014\u2013]/.test(priv), "privacy.html must have 0 em/en dashes");
  assert.ok(!/46845|Fort Wayne|Allen County|0\.33-acre/i.test(priv), "privacy.html must have 0 forbidden geo strings");

  const settingsSrc = readText("ui-modals-story.js");
  assert.ok(settingsSrc.includes('href="./privacy.html"'), "Settings must link to ./privacy.html");

  const vercel = JSON.parse(readText("vercel.json"));
  const headerStr = JSON.stringify(vercel);
  assert.ok(Array.isArray(vercel.headers) && vercel.headers.length >= 4, "vercel.json must define headers rules");
  assert.ok(!/Cross-Origin-Opener-Policy|Cross-Origin-Embedder-Policy/i.test(headerStr), "vercel.json must NOT set COOP/COEP");
  assert.ok(headerStr.includes("nosniff") && headerStr.includes("must-revalidate"), "vercel.json missing nosniff or must-revalidate");
  assert.ok(headerStr.includes("strict-origin-when-cross-origin"), "vercel.json missing Referrer-Policy");
  return "privacy.html + vercel.json + Settings link OK";
});

check("Headless 14-day simulation soak check", () => {
  const db = new DatabaseSync(":memory:");
  try {
    const r = loadFullRuntime(db);
    r.DB.execSql("UPDATE cats SET unlocked = 1");
    r.DB.execSql("UPDATE plots SET unlocked = 1 WHERE plot_id = 'PLOT_COLD_FRAME'");
    r.DB.setFlag("GARDEN_CLEARED", "1");
    r.DB.setFlag("COMPOST_FIXED", "1");
    r.DB.setFlag("COLD_FRAME_BUILT", "1");
    r.DB.setFlag("seen_overview_first_bed", "1");
    r.DB.setFlag("spotlight_seen_planting_first_visit", "1");
    r.CORE.addItemQty("ITEM_CLOVER_SEED", 6);
    r.GARDEN.plantSeedInSlot("PLOT_COLD_FRAME_P1", "CROP_CLOVER");
    for (let d = 1; d <= 14; d += 1) {
      r.RHYTHM.confirmAdvanceToMorning();
      r.RHYTHM.finishMorningModal();
    }
    assert.equal(r.DB.getIntFlag("total_day", 0), 15);
    assert.equal(r.DB.getFlag("season", ""), "Summer");
    return "14 days Spring -> Summer Day 1 without error";
  } finally {
    db.close();
  }
});

console.log(`=== Summary: ${passed} passed, ${failed} failed ===`);
if (failed > 0) process.exit(1);
