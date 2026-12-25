// Purr-maculture v6.2.0-c2b-spring-mvp - US-1.9 5-Part Just-in-Time Overview Modals
// BUG-11 compliant (hidden in Log Book until unlocked), zero inline styles/handlers, zero em/en dashes
(function () {
  "use strict";

  let ctx = null;

  const OVERVIEW_ORDER = ["cozy_start", "first_bed", "weed_sort", "cold_frame_dora", "first_harvest"];

  function getOverviews() {
    return (ctx && ctx.SPRING && ctx.SPRING.overviewModals) || {};
  }

  function renderAnnotatedExampleCard() {
    const esc = ctx.esc;
    const sprite = ctx.getSpriteSvg ? ctx.getSpriteSvg("crop_tomato") : "";
    const winPill = ctx.renderWindowPill
      ? ctx.renderWindowPill({ state: "IDEAL", rangeText: "SPR D6-14", label: "Ideal Spring Day 6 to 14" })
      : `<span class="badge green">SPR D6-14</span>`;
    const synPill = ctx.renderGuildPill
      ? ctx.renderGuildPill("synergy", "Helps Kale")
      : `<span class="badge green">+Kale</span>`;
    const soilPill = ctx.renderPill
      ? ctx.renderPill("soil", "green", "Soil+", "soil")
      : `<span class="badge green">Soil+</span>`;
    const crowdPill = ctx.renderCrowdPill
      ? ctx.renderCrowdPill()
      : `<span class="badge red">Crowds</span>`;

    return `
      <div class="ov-example-wrap">
        <div class="card-sub u-note-bold u-mb-4">Example Simplified Plant Tile</div>
        <div class="plant-tile primary ov-example-tile" aria-label="Example Tomato tile">
          <div class="tile-top">
            <span class="sprite-box sm">${sprite}</span>
            <div class="tile-meta">
              <div class="tile-name">Tomato</div>
            </div>
          </div>
          <div class="tile-chips">
            <span class="badge green">Ready</span>
          </div>
        </div>
        <div class="ov-callouts">
          <div class="ov-callout"><strong>1. Sprite + Name:</strong> Quick spot scan across the bed.</div>
          <div class="ov-callout"><strong>2. Single Status:</strong> Ready, Spent, Crowds, CD, or Stage.</div>
          <div class="ov-callout"><strong>3. Tap Tile:</strong> Opens days grown, guild pairs, and Chop &amp; Drop.</div>
        </div>
        <div class="card-sub u-note-bold u-mt-8 u-mb-4">Shorthand Pill Key</div>
        <div class="u-chip-row">${winPill}${synPill}${soilPill}${crowdPill}</div>
        <div class="ov-callouts u-mt-4">
          <div class="ov-callout"><strong>${esc("SPR D6-14")}:</strong> Ideal planting window (calendar icon).</div>
          <div class="ov-callout"><strong>${esc("+Kale / !Fennel")}:</strong> Helpful pair or clash.</div>
          <div class="ov-callout"><strong>${esc("Soil+ / Same Fam / Crowds")}:</strong> Rotation boost, repeat family, or crowded helper spot.</div>
        </div>
      </div>
    `;
  }

  function openOverviewModal(overviewId, markFirstTime = true, requireUnlocked = false) {
    const map = getOverviews();
    const ov = map[overviewId];
    if (!ov || !ctx) return false;
    const seen = ctx.getFlag(ov.flagKey, "0") === "1";
    if (requireUnlocked && !seen) return false;
    if (markFirstTime && seen) return false;

    if (!seen) {
      ctx.setFlag(ov.flagKey, "1");
      if (overviewId === "first_bed") {
        // Suppress duplicate plot_detail / BUG-12 modal spam on the same first bed tap
        ctx.setFlag("guide_seen_plot_detail", "1");
        ctx.setFlag("seen_unlock_planting_guilds", "1");
      }
      ctx.saveDb();
    }

    ctx.setModalReopen(() => openOverviewModal(overviewId, false, false));

    let onCloseChain = null;
    if (markFirstTime && overviewId === "cozy_start" && ctx.startSpotlightTour && ctx.getFlag("spotlight_seen_yard_day1_guide", "0") !== "1") {
      onCloseChain = () => {
        if (!ctx.isModalOpen()) ctx.startSpotlightTour("yard_day1_guide", false);
      };
    } else if (markFirstTime && overviewId === "first_bed" && ctx.startSpotlightTour && ctx.getFlag("spotlight_seen_planting_first_visit", "0") !== "1") {
      onCloseChain = () => {
        if (!ctx.isModalOpen()) ctx.startSpotlightTour("planting_first_visit", false);
      };
    }

    const listHtml = (ov.items || []).map((it) => `
      <div class="ov-item">
        <strong>${ctx.esc(it.label)}:</strong> ${ctx.esc(it.text)}
      </div>
    `).join("");

    const exampleHtml = ov.showExampleCard ? renderAnnotatedExampleCard() : "";

    ctx.openModal(ov.title, `
      ${ctx.renderSpriteHeader(ov.icon, "amber", ov.badge, ov.summary, "u-mb-8")}
      <div class="ov-list">${listHtml}</div>
      ${exampleHtml}
      <button class="act-btn primary u-full u-mt-8" data-action="close-modal">${ctx.esc(ov.cta || "Got It")}</button>
    `, true);

    if (onCloseChain && ctx.setModalOnClose) {
      ctx.setModalOnClose(onCloseChain);
    }
    return true;
  }

  function maybeOpenOverview(overviewId) {
    if (!ctx || (ctx.isModalOpen && ctx.isModalOpen())) return false;
    const ov = getOverviews()[overviewId];
    if (!ov || ctx.getFlag(ov.flagKey, "0") === "1") return false;
    return openOverviewModal(overviewId, true, false);
  }

  function hasReadyHarvestCrop() {
    if (!ctx || !ctx.qAll || !ctx.H) return false;
    const plots = ctx.qAll("SELECT * FROM plots WHERE unlocked = 1");
    for (const p of plots) {
      const slots = ctx.qAll("SELECT * FROM plot_plants WHERE plot_id = ? AND crop_id NOT IN ('CROP_EMPTY','CROP_WEEDY')", [p.plot_id]);
      for (const s of slots) {
        const plant = ctx.H.getPlantById(s.crop_id);
        if (!plant || ctx.H.isSlotExhausted(plant, s)) continue;
        const prev = ctx.H.getHarvestPreview(plant, s, ctx.getEffectiveSpotSoil(p, s));
        if (prev && prev.canHarvest) return true;
      }
    }
    return false;
  }

  function maybeOpenFirstHarvestOverview() {
    if (!ctx || (ctx.isModalOpen && ctx.isModalOpen())) return false;
    if (ctx.getFlag("seen_overview_first_harvest", "0") === "1") return false;
    if (!hasReadyHarvestCrop()) return false;
    return openOverviewModal("first_harvest", true, false);
  }

  function buildUnlockedOverviewsHtml() {
    const map = getOverviews();
    const unlocked = OVERVIEW_ORDER.map((id) => map[id]).filter((ov) => ov && ctx.getFlag(ov.flagKey, "0") === "1");
    if (!unlocked.length) return "";
    const esc = ctx.esc;
    return `<div class="card-sub u-section-hdr">Getting Started Overviews</div>` + unlocked.map((ov) => `
      <div class="seed-option ideal">
        <div class="card-head">
          <div class="u-media-row-tight">
            <span class="sprite-box">${ctx.getSpriteSvg(ov.icon)}</span>
            <div><strong>${esc(ov.title)}</strong><div class="card-sub">${esc(ov.badge)}</div></div>
          </div>
          <button class="act-btn secondary compact" data-action="open-overview-modal" data-overview-id="${esc(ov.id)}" data-require-unlocked="1">Read</button>
        </div>
      </div>
    `).join("");
  }

  window.PURR_UI_OVERVIEWS = {
    init(c) { ctx = c; },
    OVERVIEW_ORDER,
    openOverviewModal,
    maybeOpenOverview,
    hasReadyHarvestCrop,
    maybeOpenFirstHarvestOverview,
    buildUnlockedOverviewsHtml,
    renderAnnotatedExampleCard
  };
})();
