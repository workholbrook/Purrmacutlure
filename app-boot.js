// Purr-maculture v6.2.0-c2a-spring-mvp - Application Wiring & Boot Sequence
// Connects config, sprites, SQLite DB, simulation modules, UI modules & delegated event bus
(function () {
  "use strict";

  const CFG = window.PURR_CONFIG;
  const SPR = window.PURR_SPRITES;
  const DB = window.PURR_DB;
  const SCHEMA = window.PURR_DB_SCHEMA;
  const CORE = window.PURR_SIM_CORE;
  const YARD = window.PURR_SIM_YARD;
  const GARDEN = window.PURR_SIM_GARDEN;
  const RHYTHM = window.PURR_SIM_RHYTHM;
  const UI_CORE = window.PURR_UI_CORE;
  const UI_GARDEN = window.PURR_UI_GARDEN;
  const UI_STORY = window.PURR_UI_STORY;
  const TABS_YARD = window.PURR_UI_TABS_YARD;
  const TABS_PLOTS = window.PURR_UI_TABS_PLOTS;
  const ACTIONS = window.PURR_ACTIONS;

  const PLANT_PACK = CFG.getPlantPack(CFG.REGION_ID);
  const H = CFG.ensurePackHelpers(PLANT_PACK);
  const SPRING = CFG.getSpringData();

  let activeTab = "yard";
  let activeCatId = "CAT_HOPE";
  let expandedPlotId = null;

  function maybeOpenUnlockModal(unlockId) {
    if (UI_CORE.isModalOpen()) return false;
    return UI_STORY.openUnlockModal(unlockId, true, false);
  }

  function renderAll() {
    UI_CORE.applyAccessibilityPrefs();
    UI_CORE.applyWeatherAtmosphere();
    const g = CORE.getGuidanceState();
    TABS_YARD.renderTopHud();
    const main = document.getElementById("app-main");
    if (main) {
      if (activeTab === "yard") main.innerHTML = TABS_YARD.renderYardTab(g);
      else if (activeTab === "plots") main.innerHTML = TABS_PLOTS.renderPlotsTab(g);
      else if (activeTab === "stash") main.innerHTML = TABS_YARD.renderStashTab();
      else main.innerHTML = TABS_PLOTS.renderCrewTab();
    }
    TABS_YARD.renderBottomDock(g);
  }

  function switchTab(tab) {
    activeTab = tab || "yard";
    UI_CORE.triggerHaptic(10);
    if (typeof window !== "undefined" && typeof window.scrollTo === "function") {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    renderAll();
    if (activeTab === "plots") UI_STORY.openFieldGuide("plots_overview", true, false);
  }

  function selectCat(catId) {
    const c = DB.qOne("SELECT unlocked FROM cats WHERE cat_id = ?", [catId]);
    if (!c || c.unlocked !== 1) return;
    activeCatId = catId;
    UI_CORE.triggerHaptic(10);
    renderAll();
  }

  function exportTelemetry(isDay14 = false) {
    const data = JSON.stringify(RHYTHM.buildPlaytestTelemetry(), null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = isDay14
      ? `purrmaculture-${CFG.APP_VERSION}-spring-day14-telemetry.json`
      : `purrmaculture-${CFG.APP_VERSION}-telemetry.json`;
    a.click();
    URL.revokeObjectURL(url);
    UI_CORE.showToast("Saved telemetry .json to Downloads!");
  }

  async function resetGameSave() {
    if (typeof confirm === "function" && !confirm("Reset save and start a fresh Day 1 Spring playthrough?")) return;
    await DB.clearSavedStores();
    const SQL = DB.getSql();
    DB.setDb(new SQL.Database());
    SCHEMA.seedFreshDb();
    expandedPlotId = null;
    activeCatId = "CAT_HOPE";
    activeTab = "yard";
    await DB.saveDb();
    UI_CORE.closeModal();
    UI_CORE.applyAccessibilityPrefs();
    UI_CORE.applyWeatherAtmosphere();
    renderAll();
    UI_STORY.showIntroModal(false, 0);
  }

  function buildSharedContext() {
    return Object.assign({}, CFG, {
      PLANT_PACK, H, SPRING,
      getActiveTab: () => activeTab,
      setActiveTab: (t) => { activeTab = t; },
      getActiveCatId: () => activeCatId,
      setActiveCatId: (id) => { activeCatId = id; },
      getExpandedPlotId: () => expandedPlotId,
      setExpandedPlotId: (id) => { expandedPlotId = id; },
      getDb: DB.getDb,
      getStorageMode: DB.getStorageMode,
      execSql: DB.execSql,
      qAll: DB.qAll,
      qOne: DB.qOne,
      withTx: DB.withTx,
      getFlag: DB.getFlag,
      getIntFlag: DB.getIntFlag,
      setFlag: DB.setFlag,
      bumpDailyStat: DB.bumpDailyStat,
      addLog: DB.addLog,
      saveDb: DB.saveDb,
      calcBucketLevel: SCHEMA.calcBucketLevel,
      calcCrewLevel: SCHEMA.calcCrewLevel,
      syncReadySkillStates: SCHEMA.syncReadySkillStates,
      getSpriteSvg: SPR.getSpriteSvg,
      getSceneSvg: SPR.getSceneSvg,
      showToast: UI_CORE.showToast,
      isModalOpen: UI_CORE.isModalOpen,
      openModal: UI_CORE.openModal,
      closeModal: UI_CORE.closeModal,
      setModalReopen: UI_CORE.setModalReopen,
      clearModalReopen: UI_CORE.clearModalReopen,
      triggerHaptic: UI_CORE.triggerHaptic,
      applyAccessibilityPrefs: UI_CORE.applyAccessibilityPrefs,
      applyWeatherAtmosphere: UI_CORE.applyWeatherAtmosphere,
      renderStoplightPill: UI_CORE.renderStoplightPill,
      renderSpriteHeader: UI_CORE.renderSpriteHeader,
      renderQuickCatBanner: UI_CORE.renderQuickCatBanner,
      openOutOfEnergyModal: UI_CORE.openOutOfEnergyModal,
      quickSelectCat: UI_CORE.quickSelectCat,
      selectEnergyCat: UI_CORE.selectEnergyCat,
      resumeAfterEnergyModal: UI_CORE.resumeAfterEnergyModal,
      showDebuffHint: UI_CORE.showDebuffHint,
      toggleLargeText: UI_CORE.toggleLargeText,
      toggleHaptics: UI_CORE.toggleHaptics,
      toggleWeatherFx: UI_CORE.toggleWeatherFx,
      getItemQty: CORE.getItemQty,
      addItemQty: CORE.addItemQty,
      findAvailableGreen: CORE.findAvailableGreen,
      getActiveCat: CORE.getActiveCat,
      calcCostForCat: CORE.calcCostForCat,
      calcCost: CORE.calcCost,
      getEffectiveSpotSoil: CORE.getEffectiveSpotSoil,
      isPlotCrowded: CORE.isPlotCrowded,
      hasActiveSkill: CORE.hasActiveSkill,
      spendStamina: CORE.spendStamina,
      awardXp: CORE.awardXp,
      unlockSkill: CORE.unlockSkill,
      triggerDiscoveryRoll: CORE.triggerDiscoveryRoll,
      isDayReadyForWetFood: CORE.isDayReadyForWetFood,
      getTodayCritter: YARD.getTodayCritter,
      collectMorningGardenAlerts: RHYTHM.collectMorningGardenAlerts,
      openFieldGuide: UI_STORY.openFieldGuide,
      openUnlockModal: UI_STORY.openUnlockModal,
      maybeOpenUnlockModal,
      openMorningBriefingModal: UI_STORY.openMorningBriefingModal,
      openSleepModal: UI_STORY.openSleepModal,
      openDecisionResultModal: UI_STORY.openDecisionResultModal,
      openDay14PlaytestModal: UI_STORY.openDay14PlaytestModal,
      openSettings: UI_STORY.openSettings,
      openPlantDetailModal: UI_GARDEN.openPlantDetailModal,
      renderEodReadyBanner: TABS_YARD.renderEodReadyBanner,
      switchTab,
      selectCat,
      renderAll,
      exportTelemetry,
      resetGameSave
    });
  }

  function wireModules(ctx) {
    for (const mod of [SPR, DB, SCHEMA, CORE, YARD, GARDEN, RHYTHM, UI_CORE, UI_GARDEN, UI_STORY, TABS_YARD, TABS_PLOTS]) {
      if (mod && typeof mod.init === "function") mod.init(ctx);
    }
    window.PURR_UI = Object.assign({}, SPR, UI_CORE, UI_GARDEN, UI_STORY);
    ACTIONS.bind(Object.assign({}, ctx, YARD, GARDEN, RHYTHM, UI_GARDEN, UI_STORY));
  }

  async function boot() {
    try {
      const ctx = buildSharedContext();
      wireModules(ctx);
      window.addEventListener("pagehide", DB.flushDbOnExit);
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") DB.flushDbOnExit();
      });

      const SQL = await initSqlJs({
        locateFile: (file) => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/${file}`
      });
      DB.setSql(SQL);
      const savedBytes = await DB.loadSavedBytes();
      if (savedBytes) {
        DB.setDb(new SQL.Database(savedBytes));
        SCHEMA.migrateDbIfNeeded();
        await DB.saveDb();
      } else {
        DB.setDb(new SQL.Database());
        SCHEMA.seedFreshDb();
        await DB.saveDb();
      }
      const v = H.validateRegionPack(PLANT_PACK);
      if (!v.valid) console.warn("Region pack warnings:", v.errors);
      renderAll();
      UI_STORY.showIntroModal(false, 0);
    } catch (err) {
      const main = document.getElementById("app-main");
      if (main) main.innerHTML = `<div class="card"><h3>Boot Error</h3><p>${CFG.esc(err && err.message ? err.message : err)}</p></div>`;
    }
  }

  if (typeof window !== "undefined") {
    window.addEventListener("DOMContentLoaded", boot);
  }
})();
