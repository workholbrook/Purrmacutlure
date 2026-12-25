// Purr-maculture v6.2.0-c2b-spring-mvp - Settings QA Story, Overview & Spotlight Test Drawer
// Keeps ui-modals-story.js comfortably below the 500L CI cap. Zero inline handlers, zero style property mutations, zero em/en dashes.
(function () {
  "use strict";

  let ctx = null;

  function renderHtml() {
    const stories = [
      ["SB_01", "SB-01 Crabapple"],
      ["SB_02", "SB-02 Tall Oak"],
      ["SB_03", "SB-03 Felix"],
      ["SB_03B", "SB-03b Fallback"],
      ["SB_04", "SB-04 Window"],
      ["SB_04B", "SB-04b Kale"],
      ["SB_04C", "SB-04c Prop Stick"],
      ["SB_05", "SB-05 Rocky"]
    ];
    const chippy = [
      ["MS_01_TREEGLE", "Chippy: Treegle"],
      ["MS_01_DORA", "Chippy: Dora"],
      ["MS_01_HOPE", "Chippy: Hope"],
      ["MS_01_DOC", "Chippy: Doc"]
    ];
    const overviews = [
      ["cozy_start", "1. Cozy Start"],
      ["first_bed", "2. First Bed"],
      ["weed_sort", "3. Weed & Sort"],
      ["cold_frame_dora", "4. Cold Frame"],
      ["first_harvest", "5. First Harvest"]
    ];
    const tours = [
      ["yard_day1_guide", "Yard Day 1"],
      ["plots_first_visit", "Plots Soil Test"],
      ["planting_first_visit", "Planting Guide"],
      ["stash_window_upgrade", "Stash Window"]
    ];

    const btn = (act, attr, id, label) =>
      `<button class="act-btn secondary compact" data-action="${act}" ${attr}="${ctx.esc(id)}">${ctx.esc(label)}</button>`;

    return `
      <details class="qa-drawer u-mt-10">
        <summary class="qa-drawer-summary">Story &amp; Spotlight Test Drawer (QA)</summary>
        <div class="qa-drawer-body">
          <div class="card-sub u-note-bold u-mb-4">Story Beats (Batch 1)</div>
          <div class="qa-btn-grid u-mb-8">
            ${stories.map(([id, lbl]) => btn("qa-trigger-story", "data-story-id", id, lbl)).join("")}
          </div>
          <div class="card-sub u-note-bold u-mb-4">MS-01 Chippy (4-Cat Pool)</div>
          <div class="qa-btn-grid u-mb-8">
            ${chippy.map(([id, lbl]) => btn("qa-trigger-story", "data-story-id", id, lbl)).join("")}
          </div>
          <div class="card-sub u-note-bold u-mb-4">US-1.9 Overview Modals</div>
          <div class="qa-btn-grid u-mb-8">
            ${overviews.map(([id, lbl]) => btn("qa-trigger-overview", "data-overview-id", id, lbl)).join("")}
          </div>
          <div class="card-sub u-note-bold u-mb-4">US-1.6 Spotlight Tours</div>
          <div class="qa-btn-grid u-mb-8">
            ${tours.map(([id, lbl]) => btn("qa-trigger-spotlight", "data-tour-id", id, lbl)).join("")}
          </div>
          <button class="act-btn warn compact u-full" data-action="qa-reset-spotlights">Reset Spotlight Tours</button>
        </div>
      </details>
    `;
  }

  function triggerStory(storyId) {
    ctx.closeModal();
    if (ctx.openStoryEvent) ctx.openStoryEvent(storyId);
  }

  function triggerOverview(overviewId) {
    ctx.closeModal();
    if (ctx.openOverviewModal) ctx.openOverviewModal(overviewId, false, false);
  }

  function triggerSpotlight(tourId) {
    ctx.closeModal();
    if (tourId === "yard_day1_guide") {
      ctx.switchTab("yard");
    } else if (tourId === "plots_first_visit") {
      ctx.switchTab("plots");
    } else if (tourId === "planting_first_visit") {
      const p = ctx.qOne("SELECT plot_id FROM plots WHERE unlocked = 1 ORDER BY bed_number ASC, unlock_day ASC LIMIT 1");
      if (p) ctx.setExpandedPlotId(p.plot_id);
      ctx.switchTab("plots");
    } else if (tourId === "stash_window_upgrade") {
      if (ctx.getItemQty("ITEM_WINDOW_PANE") < 1) {
        ctx.addItemQty("ITEM_WINDOW_PANE", 1);
        ctx.saveDb();
      }
      ctx.switchTab("stash");
    }
    ctx.renderAll();
    if (ctx.startSpotlightTour) {
      setTimeout(() => ctx.startSpotlightTour(tourId, true), 60);
    }
  }

  function resetSpotlights() {
    if (ctx.resetAllSpotlightTours) ctx.resetAllSpotlightTours();
  }

  window.PURR_QA_DRAWER = {
    init(c) { ctx = c; },
    renderHtml,
    triggerStory,
    triggerOverview,
    triggerSpotlight,
    resetSpotlights
  };
})();
