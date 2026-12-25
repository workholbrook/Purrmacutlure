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
  const SIM_STORY = window.PURR_SIM_STORY;
  const RHYTHM = window.PURR_SIM_RHYTHM;
  const SPOTLIGHT = window.PURR_SPOTLIGHT;
  const UI_PILLS = window.PURR_UI_PILLS;
  const UI_CORE = window.PURR_UI_CORE;
  const UI_OVERVIEWS = window.PURR_UI_OVERVIEWS;
  const UI_GARDEN = window.PURR_UI_GARDEN;
  const UI_STORY = window.PURR_UI_STORY;
  const STORY_EVENTS = window.PURR_STORY_EVENTS;
  const QA_DRAWER = window.PURR_QA_DRAWER;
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

  function scrollToTop() {
    if (typeof window !== "undefined" && typeof window.scrollTo === "function") {
      try { window.scrollTo({ top: 0, behavior: "instant" }); } catch (_) {}
    }
    const main = typeof document !== "undefined" ? document.getElementById("app-main") : null;
    if (main) main.scrollTop = 0;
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
    if (SPOTLIGHT && SPOTLIGHT.scheduleRetrack) SPOTLIGHT.scheduleRetrack();
  }

  function switchTab(tab) {
    activeTab = tab || "yard";
    UI_CORE.triggerHaptic(10);
    if (typeof window !== "undefined" && typeof window.scrollTo === "function") {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    renderAll();
    if (activeTab === "plots") {
      const hasPlots = !!DB.qOne("SELECT plot_id FROM plots WHERE unlocked = 1 LIMIT 1");
      if (hasPlots && SPOTLIGHT && DB.getFlag("spotlight_seen_plots_first_visit", "0") !== "1") {
        SPOTLIGHT.startTour("plots_first_visit", false);
        DB.setFlag("guide_seen_plots_overview", "1");
        DB.saveDb();
      } else if (hasPlots && UI_OVERVIEWS && (!SPOTLIGHT || !SPOTLIGHT.isTourActive()) && !UI_CORE.isModalOpen()) {
        UI_OVERVIEWS.maybeOpenFirstHarvestOverview();
      }
    }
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

  function syncThemeStorage(mode) {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(CFG.THEME_STORAGE_KEY || "purrmaculture_theme_mode", mode);
      }
    } catch (_) {}
  }

  async function resetGameSave() {
    if (typeof confirm === "function" && !confirm("Reset save and start a fresh Day 1 Spring playthrough?")) return;
    const savedTheme = UI_CORE.getThemeMode ? UI_CORE.getThemeMode() : "system";
    await DB.clearSavedStores();
    const SQL = DB.getSql();
    DB.setDb(new SQL.Database());
    SCHEMA.seedFreshDb();
    DB.setFlag("theme_mode", savedTheme);
    syncThemeStorage(savedTheme);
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
      getBirdSpriteKey: SPR.getBirdSpriteKey,
      getMicroIconSvg: SPR.getMicroIconSvg,
      renderPill: UI_PILLS.renderPill,
      renderWindowPill: UI_PILLS.renderWindowPill,
      renderGuildPill: UI_PILLS.renderGuildPill,
      renderEfficiencyPill: UI_PILLS.renderEfficiencyPill,
      renderRotationPill: UI_PILLS.renderRotationPill,
      renderCrowdPill: UI_PILLS.renderCrowdPill,
      showToast: UI_CORE.showToast,
      isModalOpen: UI_CORE.isModalOpen,
      openModal: UI_CORE.openModal,
      enqueueUnlockModal: UI_CORE.enqueueUnlockModal,
      closeModal: UI_CORE.closeModal,
      setModalReopen: UI_CORE.setModalReopen,
      setModalOnClose: UI_CORE.setModalOnClose,
      clearModalReopen: UI_CORE.clearModalReopen,
      triggerHaptic: UI_CORE.triggerHaptic,
      getThemeMode: UI_CORE.getThemeMode,
      applyThemePref: UI_CORE.applyThemePref,
      setThemeMode: UI_CORE.setThemeMode,
      renderThemeSelector: UI_CORE.renderThemeSelector,
      applyAccessibilityPrefs: UI_CORE.applyAccessibilityPrefs,
      applyWeatherAtmosphere: UI_CORE.applyWeatherAtmosphere,
      renderStoplightPill: UI_CORE.renderStoplightPill,
      renderSpriteHeader: UI_CORE.renderSpriteHeader,
      renderQuickCatBanner: UI_CORE.renderQuickCatBanner,
      renderResIcon: UI_CORE.renderResIcon,
      openOutOfEnergyModal: UI_CORE.openOutOfEnergyModal,
      openColdFrameHelpModal: UI_CORE.openColdFrameHelpModal,
      openPendingActionsModal: UI_CORE.openPendingActionsModal,
      quickSelectCat: UI_CORE.quickSelectCat,
      selectEnergyCat: UI_CORE.selectEnergyCat,
      resumeAfterEnergyModal: UI_CORE.resumeAfterEnergyModal,
      showDebuffHint: UI_CORE.showDebuffHint,
      toggleLargeText: UI_CORE.toggleLargeText,
      toggleHaptics: UI_CORE.toggleHaptics,
      toggleWeatherFx: UI_CORE.toggleWeatherFx,
      openOverviewModal: UI_OVERVIEWS.openOverviewModal,
      maybeOpenOverview: UI_OVERVIEWS.maybeOpenOverview,
      maybeOpenFirstHarvestOverview: UI_OVERVIEWS.maybeOpenFirstHarvestOverview,
      buildUnlockedOverviewsHtml: UI_OVERVIEWS.buildUnlockedOverviewsHtml,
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
      getRemainingMajorActions: CORE.getRemainingMajorActions,
      getWateringBaseCost: CORE.getWateringBaseCost,
      isPlantingIntroSeen: CORE.isPlantingIntroSeen,
      isBedPrepBlocked: CORE.isBedPrepBlocked,
      getTodayCritter: YARD.getTodayCritter,
      collectMorningGardenAlerts: RHYTHM.collectMorningGardenAlerts,
      findNextStoryForTrigger: SIM_STORY.findNextStoryForTrigger,
      findStoryById: SIM_STORY.findStoryById,
      resolveStoryChoice: SIM_STORY.resolveStoryChoice,
      getOutsideStage: SIM_STORY.getOutsideStage,
      exploreOutside: SIM_STORY.exploreOutside,
      getBerryPatchState: SIM_STORY.getBerryPatchState,
      plantBerryStart: SIM_STORY.plantBerryStart,
      tickBerryPatchOvernight: SIM_STORY.tickBerryPatchOvernight,
      harvestBerryPatch: SIM_STORY.harvestBerryPatch,
      findSwapPayment: SIM_STORY.findSwapPayment,
      handleMorningStoryTick: SIM_STORY.handleMorningStoryTick,
      startSpotlightTour: SPOTLIGHT.startTour,
      closeSpotlightTour: SPOTLIGHT.closeTour,
      nextSpotlightStep: SPOTLIGHT.nextStep,
      prevSpotlightStep: SPOTLIGHT.prevStep,
      matchesCurrentTarget: SPOTLIGHT.matchesCurrentTarget,
      onSpotlightTargetClick: SPOTLIGHT.onTargetAction,
      isSpotlightActive: SPOTLIGHT.isTourActive,
      resetAllSpotlightTours: SPOTLIGHT.resetAllTours,
      openStoryEvent: STORY_EVENTS.openStoryEvent,
      openDecisionGateDeck: STORY_EVENTS.openDecisionGateDeck,
      stepStoryDeck: STORY_EVENTS.stepStoryDeck,
      resolveAndShowOutcome: STORY_EVENTS.resolveAndShowOutcome,
      maybeTriggerYardForageStory: STORY_EVENTS.maybeTriggerYardForageStory,
      renderQaDrawerHtml: QA_DRAWER.renderHtml,
      qaTriggerStory: QA_DRAWER.triggerStory,
      qaTriggerOverview: QA_DRAWER.triggerOverview,
      qaTriggerSpotlight: QA_DRAWER.triggerSpotlight,
      qaResetSpotlights: QA_DRAWER.resetSpotlights,
      openFieldGuide: UI_STORY.openFieldGuide,
      openUnlockModal: UI_STORY.openUnlockModal,
      maybeOpenUnlockModal,
      openMorningBriefingModal: UI_STORY.openMorningBriefingModal,
      openSleepModal: UI_STORY.openSleepModal,
      openDecisionResultModal: UI_STORY.openDecisionResultModal,
      openDay14PlaytestModal: UI_STORY.openDay14PlaytestModal,
      openSettings: UI_STORY.openSettings,
      stepIntro: UI_STORY.stepIntro,
      openPlantDetailModal: UI_GARDEN.openPlantDetailModal,
      openColdFrameUpgradeModal: UI_GARDEN.openColdFrameUpgradeModal,
      renderEodReadyBanner: TABS_YARD.renderEodReadyBanner,
      switchTab,
      selectCat,
      renderAll,
      exportTelemetry,
      resetGameSave
    });
  }

  function wireModules(ctx) {
    for (const mod of [SPR, DB, SCHEMA, CORE, YARD, GARDEN, SIM_STORY, RHYTHM, SPOTLIGHT, UI_PILLS, UI_CORE, UI_OVERVIEWS, UI_GARDEN, UI_STORY, STORY_EVENTS, QA_DRAWER, TABS_YARD, TABS_PLOTS]) {
      if (mod && typeof mod.init === "function") mod.init(ctx);
    }
    if (RHYTHM && RHYTHM.setHooks) RHYTHM.setHooks({ scrollToTop });
    window.PURR_UI = Object.assign({}, SPR, UI_PILLS, UI_CORE, UI_OVERVIEWS, UI_GARDEN, UI_STORY, STORY_EVENTS, SPOTLIGHT, QA_DRAWER);
    ACTIONS.bind(Object.assign({}, ctx, YARD, GARDEN, SIM_STORY, RHYTHM, UI_GARDEN, UI_STORY, STORY_EVENTS));
  }

  function bindSystemThemeListener() {
    try {
      if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      const onChange = () => {
        if (UI_CORE.getThemeMode() === "system") UI_CORE.applyThemePref("system");
      };
      if (typeof mq.addEventListener === "function") mq.addEventListener("change", onChange);
      else if (typeof mq.addListener === "function") mq.addListener(onChange);
    } catch (_) {}
  }

  async function boot() {
    try {
      const ctx = buildSharedContext();
      wireModules(ctx);
      bindSystemThemeListener();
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
      syncThemeStorage(UI_CORE.getThemeMode());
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
