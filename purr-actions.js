// Purr-maculture v6.2.0-c2a-spring-mvp - Delegated CSP Event Bus (window.PURR_ACTIONS)
// Contract: { register, registerChange, bind, get } for Pass 1 and Pass 2 modules
// Guards el.disabled and aria-disabled="true"; dispatches only innermost closest('[data-action]')
(function () {
  "use strict";

  const clickHandlers = Object.create(null);
  const changeHandlers = Object.create(null);
  let isBound = false;

  function register(actionName, fn) {
    if (!actionName || typeof fn !== "function") return;
    clickHandlers[actionName] = fn;
  }

  function registerChange(actionName, fn) {
    if (!actionName || typeof fn !== "function") return;
    changeHandlers[actionName] = fn;
  }

  function get(actionName) {
    return clickHandlers[actionName] || null;
  }

  function isElementDisabled(el) {
    return !!(el && (el.disabled || el.getAttribute("aria-disabled") === "true"));
  }

  let spotlightHooks = null;

  function handleClick(ev) {
    const target = ev.target && typeof ev.target.closest === "function"
      ? ev.target.closest("[data-action]")
      : null;
    if (!target) return;
    const action = target.getAttribute("data-action");
    if (!action) return;
    if (action === "noop") {
      ev.stopPropagation();
      return;
    }
    if (isElementDisabled(target)) {
      ev.stopPropagation();
      return;
    }
    const handler = clickHandlers[action];
    if (!handler) return;
    const matchedSpot = !!(spotlightHooks && spotlightHooks.matchesCurrentTarget && spotlightHooks.matchesCurrentTarget(target));
    ev.stopPropagation();
    handler(target, ev);
    if (matchedSpot && spotlightHooks && spotlightHooks.onSpotlightTargetClick) {
      spotlightHooks.onSpotlightTargetClick(target, true);
    }
  }

  function handleChange(ev) {
    const target = ev.target && typeof ev.target.closest === "function"
      ? ev.target.closest("[data-change-action]")
      : null;
    if (!target || isElementDisabled(target)) return;
    const action = target.getAttribute("data-change-action");
    const handler = action ? changeHandlers[action] : null;
    if (handler) handler(target, ev);
  }

  function handleKeyDown(ev) {
    if (ev.key !== "Enter" && ev.key !== " ") return;
    const target = ev.target && typeof ev.target.closest === "function"
      ? ev.target.closest("[data-action][role='button']")
      : null;
    if (!target || isElementDisabled(target)) return;
    ev.preventDefault();
    ev.stopPropagation();
    const action = target.getAttribute("data-action");
    const handler = action ? clickHandlers[action] : null;
    if (handler) handler(target, ev);
  }

  function registerCoreActions(api) {
    spotlightHooks = {
      matchesCurrentTarget: api.matchesCurrentTarget,
      onSpotlightTargetClick: api.onSpotlightTargetClick
    };
    register("noop", () => {});
    register("close-modal", () => api.closeModal());
    register("open-skills-crew", () => {
      api.closeModal();
      api.switchTab("crew");
    });
    register("dismiss-toast", (el) => {
      const toast = el.closest(".toast-item");
      if (toast) toast.remove();
    });
    register("switch-tab", (el) => api.switchTab(el.dataset.tab || "yard"));
    register("select-cat", (el) => api.selectCat(el.dataset.catId));
    register("quick-select-cat", (el) => api.quickSelectCat(el.dataset.catId));
    register("select-energy-cat", (el) => api.selectEnergyCat(el.dataset.catId));
    register("resume-energy-modal", () => api.resumeAfterEnergyModal());
    register("kibble-and-resume", () => {
      api.eatDryKibble();
      api.resumeAfterEnergyModal();
    });
    register("close-and-tab", (el) => {
      api.closeModal();
      api.switchTab(el.dataset.tab || "yard");
    });
    register("show-debuff-hint", (el) => api.showDebuffHint(el.dataset.catId, el.dataset.debuff));

    register("open-frost-watch", () => api.openFrostWatchModal());
    register("open-plant-library", (el) => api.openPlantLibrary(el.dataset.region, el.dataset.filter));
    register("open-log-book", (el) => api.openLogBook(el.dataset.tab || "log"));
    register("open-settings", () => api.openSettings());
    register("open-planned-releases", () => api.openPlannedReleases());
    register("open-day14-playtest", () => api.openDay14PlaytestModal());
    register("open-field-guide", (el) => api.openFieldGuide(el.dataset.guideId, false, el.dataset.requireUnlocked === "1"));
    register("open-unlock-modal", (el) => api.openUnlockModal(el.dataset.unlockId, false, el.dataset.requireUnlocked === "1"));
    register("open-overview-modal", (el) => api.openOverviewModal(el.dataset.overviewId, false, el.dataset.requireUnlocked === "1"));

    register("step-intro", (el) => api.stepIntro(Number(el.dataset.step) || 0));
    register("finish-intro", () => api.finishIntro());
    register("replay-intro", () => {
      api.closeModal();
      api.showIntroModal(true, 0);
    });

    register("set-theme-mode", (el) => api.setThemeMode(el.dataset.themeMode || "system", el.dataset.themeSource || ""));
    register("toggle-large-text", () => api.toggleLargeText());
    register("toggle-haptics", () => api.toggleHaptics());
    register("toggle-weather-fx", () => api.toggleWeatherFx());
    register("export-telemetry", (el) => api.exportTelemetry(el.dataset.day14 === "1"));
    register("reset-save", () => api.resetGameSave());

    register("open-decision-gate", () => api.checkAndOpenDecisionGate());
    register("resolve-decision", (el) => api.resolveDecisionChoice(el.dataset.gateId, el.dataset.choiceId));
    register("check-feeder", () => api.checkBirdFeeder());
    register("check-feeder-morning", () => api.checkBirdFeederFromMorning());
    register("clear-garden-fog", () => api.clearGardenFog());
    register("scout-treegle", () => api.scoutForTreegle());
    register("rebuild-compost", () => api.rebuildCompostBin());
    register("rebuild-cold-frame", () => api.rebuildColdFrame());
    register("layer-compost", () => api.layerCompost());
    register("gather-compost", () => api.gatherCompost());
    register("clear-fire-pit", () => api.clearFirePit());
    register("step-biochar", () => api.stepBiochar());
    register("explore-yard", () => api.exploreYard());
    register("explore-outside", (el) => api.exploreOutside(Number(el.dataset.stage) || 0));
    register("neighbor-swap", (el) => api.neighborSwap(el.dataset.mode || "auto"));

    register("toggle-plot", (el) => api.togglePlot(el.dataset.plotId));
    register("soil-test-plot", (el) => api.soilTestPlot(el.dataset.plotId));
    register("apply-plot-action", (el) => api.applyPlotAction(el.dataset.plotId, el.dataset.kind));
    register("apply-spot-action", (el) => api.applySpotAction(el.dataset.slotId, el.dataset.kind));
    register("open-weed-sort", (el) => api.openWeedSortModal(el.dataset.slotId));
    register("resolve-weed-sort", (el) => api.resolveWeedSort(el.dataset.slotId, el.dataset.sort));
    register("open-seed-picker", (el) => api.openSeedPicker(el.dataset.slotId));
    register("plant-seed", (el) => api.plantSeedInSlot(el.dataset.slotId, el.dataset.cropId));
    register("open-plant-actions", (el) => api.openPlantActionsModal(el.dataset.slotId, el.dataset.confirm || ""));
    register("open-plant-detail", (el) => api.openPlantDetailModal(el.dataset.slotId));
    register("open-window-upgrade", () => api.openColdFrameUpgradeModal());
    register("upgrade-bed-cold-frame", (el) => api.upgradeBedColdFrame(el.dataset.plotId));
    register("plant-berry-start", () => api.plantBerryStart());
    register("harvest-berry-patch", () => api.harvestBerryPatch());
    register("open-ooe-planting", () => api.openOutOfEnergyModal({
      actionLabel: "Planting", baseCost: 2, domain: "scout", preferredCatId: "CAT_DORA"
    }));
    register("harvest-close", (el) => { if (api.harvestSlot(el.dataset.slotId)) api.closeModal(); });
    register("chop-drop-close", (el) => { if (api.chopDropSlot(el.dataset.slotId)) api.closeModal(); });
    register("rip-out-close", (el) => { if (api.ripOutSlot(el.dataset.slotId)) api.closeModal(); });

    register("resolve-story-choice", (el) => api.resolveAndShowOutcome(el.dataset.storyId, el.dataset.choiceId));
    register("story-deck-step", (el) => api.stepStoryDeck(Number(el.dataset.step) || 0));
    register("select-treegle-cold-frame", () => {
      api.closeModal();
      api.selectCat("CAT_TREEGLE");
      api.rebuildColdFrame();
    });
    register("spotlight-next", () => api.nextSpotlightStep());
    register("spotlight-back", () => api.prevSpotlightStep());
    register("spotlight-skip", () => api.closeSpotlightTour(true));
    register("qa-trigger-story", (el) => api.qaTriggerStory(el.dataset.storyId));
    register("qa-trigger-overview", (el) => api.qaTriggerOverview(el.dataset.overviewId));
    register("qa-trigger-spotlight", (el) => api.qaTriggerSpotlight(el.dataset.tourId));
    register("qa-reset-spotlights", () => api.qaResetSpotlights());

    register("craft-tea", (el) => api.craftTea(el.dataset.kind));
    register("use-stash-item", (el) => api.useStashItem(el.dataset.itemId));
    register("unlock-skill", (el) => api.unlockSkill(el.dataset.skillId));
    register("eat-kibble", () => api.eatDryKibble());
    register("serve-wet-food", () => api.requestServeWetFood());
    register("open-night-sleep", () => api.openNightSleepStep());
    register("confirm-morning", () => api.confirmAdvanceToMorning());
    register("finish-morning", () => api.finishMorningModal());
  }

  function bind(api) {
    if (api) registerCoreActions(api);
    if (isBound || typeof document === "undefined") return;
    document.addEventListener("click", handleClick);
    document.addEventListener("change", handleChange);
    document.addEventListener("keydown", handleKeyDown);
    isBound = true;
  }

  window.PURR_ACTIONS = {
    register,
    registerChange,
    bind,
    get
  };
})();
