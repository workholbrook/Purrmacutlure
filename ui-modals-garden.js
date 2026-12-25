// Purr-maculture v6.2.0-c2a-spring-mvp - Garden Modals: Library, Plant Actions, Detail, Weed Sort & Seed Picker
// Zero em dashes, zero en dashes, zero inline on* attributes, US-3.1 Year 2+ gated, BUG-11 '?' gated
(function () {
  "use strict";

  let ctx = null;
  let libRegionId = "midwest-6a";
  let libFilter = "ALL";

  function openPlantLibrary(regionId = libRegionId, filter = libFilter) {
    ctx.setModalReopen(null);
    libRegionId = regionId || "midwest-6a";
    libFilter = filter || "ALL";
    const regions = window.PURR_PLANT_REGIONS || { "midwest-6a": ctx.PLANT_PACK };
    const pack = regions[libRegionId] || ctx.PLANT_PACK;
    const foundMap = {};
    for (const r of ctx.qAll("SELECT crop_id, unlocked_day, source FROM discovered_plants")) foundMap[r.crop_id] = r;

    const allSpecies = pack.crops.filter((c) => c.slot_type !== "SYSTEM");
    const classify = (c) => (c.item_tags && c.item_tags.forageOnly) ? "YARD_HERB" : c.slot_type;
    const counts = { ALL: 0, PRIMARY: 0, COMPANION: 0, YARD_HERB: 0 };
    const foundCounts = { ALL: 0, PRIMARY: 0, COMPANION: 0, YARD_HERB: 0 };
    for (const c of allSpecies) {
      const t = classify(c);
      counts.ALL++; counts[t] = (counts[t] || 0) + 1;
      if (foundMap[c.crop_id]) { foundCounts.ALL++; foundCounts[t] = (foundCounts[t] || 0) + 1; }
    }

    const esc = ctx.esc;
    const regionTabs = Object.keys(regions).map((rid) =>
      `<button class="filter-pill ${rid === libRegionId ? "active" : ""}" data-action="open-plant-library" data-region="${esc(rid)}" data-filter="${esc(libFilter)}">${esc(regions[rid].regionName || rid)}</button>`
    ).join("");

    const filterBtns = [
      ["ALL", `All (${foundCounts.ALL}/${counts.ALL})`],
      ["PRIMARY", `Primary (${foundCounts.PRIMARY}/${counts.PRIMARY})`],
      ["COMPANION", `Companion (${foundCounts.COMPANION}/${counts.COMPANION})`],
      ["YARD_HERB", `Yard Herb (${foundCounts.YARD_HERB}/${counts.YARD_HERB})`]
    ].map(([fk, label]) =>
      `<button class="filter-pill ${libFilter === fk ? "active" : ""}" data-action="open-plant-library" data-region="${esc(libRegionId)}" data-filter="${fk}">${esc(label)}</button>`
    ).join("");

    const filtered = allSpecies
      .filter((c) => libFilter === "ALL" || classify(c) === libFilter)
      .sort((a, b) => Number(!!foundMap[b.crop_id]) - Number(!!foundMap[a.crop_id]));

    const cardsHtml = filtered.map((c) => {
      const catType = classify(c);
      const typeLabel = catType === "YARD_HERB" ? "Yard Herb" : catType === "PRIMARY" ? "Primary" : "Companion";
      const typeTone = catType === "PRIMARY" ? "green" : catType === "COMPANION" ? "amber" : "neutral";
      if (!foundMap[c.crop_id]) {
        const srcs = (c.discovery && c.discovery.sources || ["YARD_FORAGE"]).map((s) => s.replace(/_/g, " ").toLowerCase()).join(", ");
        const seasons = (c.discovery && c.discovery.seasons || ["Spring"]).join(", ");
        return `
          <div class="seed-option low-eff u-dim">
            <div class="card-head">
              <div><strong>??? (Undiscovered)</strong> <span class="badge ${typeTone}">${typeLabel}</span></div>
              <span class="badge neutral">${esc(seasons)}</span>
            </div>
            <div class="card-sub">Hint: Found via ${esc(srcs)}</div>
          </div>
        `;
      }
      const winRange = (c.planting_windows || []).map((w) => `${w.season} D${w.startDay}-${w.endDay}`).join(", ");
      const winPill = ctx.renderWindowPill ? ctx.renderWindowPill(null, winRange) : `<span class="badge neutral">${esc(winRange || "Forage")}</span>`;
      const verbs = ctx.H.getHarvestLabels(c);
      return `
        <div class="seed-option ideal">
          <div class="card-head">
            <div class="u-media-row-tight">
              <span class="sprite-box">${ctx.getSpriteSvg(c.sprite_key)}</span>
              <div>
                <strong>${esc(c.name)}</strong> <span class="badge ${typeTone}">${typeLabel}</span>
                <div class="u-chip-row u-mt-2">${winPill}<span class="badge neutral">${esc(verbs.primaryVerb)} ${c.game_culinary_day}d</span><span class="badge neutral">${esc(verbs.seedVerb)} ${c.game_botanical_day}d</span></div>
              </div>
            </div>
          </div>
          <div class="card-sub u-edu-note">${esc(c.edu_note)}</div>
        </div>
      `;
    }).join("");

    ctx.openModal(`Plant Library (${foundCounts.ALL}/${counts.ALL})`,
      `<div class="filter-row">${regionTabs}</div><div class="filter-row">${filterBtns}</div><div>${cardsHtml}</div>`
    );
  }

  function openPlantActionsModal(slotId, confirmMode = "") {
    const slot = ctx.qOne("SELECT * FROM plot_plants WHERE slot_id = ?", [slotId]);
    if (!slot || slot.crop_id === "CROP_EMPTY" || slot.crop_id === "CROP_WEEDY") return;
    const plot = ctx.qOne("SELECT * FROM plots WHERE plot_id = ?", [slot.plot_id]);
    const c = ctx.H.getPlantById(slot.crop_id);
    if (!plot || !c) return;

    ctx.setModalReopen(() => openPlantActionsModal(slotId, confirmMode));
    const esc = ctx.esc;
    const eff = ctx.getEffectiveSpotSoil(plot, slot);
    const stageObj = ctx.PLANT_PACK.growthStages[ctx.clamp(slot.growth_stage, 0, 5)];
    const days = ctx.H.formatGrowthDays(c, slot.days_grown);
    const prev = ctx.H.getHarvestPreview(c, slot, eff);
    const verbs = ctx.H.getHarvestLabels(c);
    const isSpent = ctx.H.isSlotExhausted(c, slot);
    const year = ctx.getIntFlag("year", 1);

    const activeBedIds = ctx.qAll("SELECT crop_id, harvests_this_cycle FROM plot_plants WHERE plot_id = ? AND crop_id NOT IN ('CROP_EMPTY','CROP_WEEDY')", [plot.plot_id])
      .filter((r) => !ctx.H.isSlotExhausted(ctx.H.getPlantById(r.crop_id), r)).map((r) => r.crop_id);
    const guild = ctx.H.evaluatePlotGuild(activeBedIds);
    const crowded = (slot.slot_type === "COMPANION" && c.slot_type === "PRIMARY");

    const guildHtml = [
      isSpent ? `<span class="badge neutral">Spent</span>` : "",
      ...guild.synergies.map((g) => ctx.renderGuildPill ? ctx.renderGuildPill("synergy", g.label) : `<span class="badge green">+${esc(g.label)}</span>`),
      ...guild.antagonisms.map((g) => ctx.renderGuildPill ? ctx.renderGuildPill("clash", g.label) : `<span class="badge red">!${esc(g.label)}</span>`),
      crowded ? (ctx.renderCrowdPill ? ctx.renderCrowdPill() : `<span class="badge red">Crowds</span>`) : ""
    ].filter(Boolean).join(" ");

    const quickCatHtml = prev.canHarvest
      ? ctx.renderQuickCatBanner("CAT_DORA", "Dora saves energy harvesting!")
      : ctx.renderQuickCatBanner("CAT_TREEGLE", "Treegle saves energy on Chop & Drop!");

    const needsEarlyChopConfirm = !isSpent && !(c.item_tags && c.item_tags.coverCrop) && (slot.harvests_this_cycle || 0) === 0;
    const harvCost = ctx.calcCost(1, "scout");
    const cutCost = ctx.calcCost(1, "heavy");

    let confirmBanner = "";
    if (confirmMode === "chop") {
      confirmBanner = `
        <div class="warn-banner">
          <strong>Cut Early?</strong> ${esc(c.label)} has not been harvested yet. Chop &amp; Drop still turns its stems into leaf mulch and feeds the soil.
          <div class="btn-row">
            <button class="act-btn warn compact" data-action="chop-drop-close" data-slot-id="${esc(slotId)}">Yes, Chop &amp; Drop (${cutCost}⚡)</button>
            <button class="act-btn secondary compact" data-action="open-plant-actions" data-slot-id="${esc(slotId)}">Cancel</button>
          </div>
        </div>
      `;
    } else if (confirmMode === "rip") {
      confirmBanner = `
        <div class="danger-banner">
          <strong>Rip Out Roots?</strong> Pulling roots disturbs living soil, packs clay slightly tighter, and skips free root mulch. Chop &amp; Drop is healthier for the bed!
          <div class="btn-row">
            <button class="act-btn danger compact" data-action="rip-out-close" data-slot-id="${esc(slotId)}">Rip Out Anyway (${cutCost}⚡)</button>
            <button class="act-btn secondary compact" data-action="open-plant-actions" data-slot-id="${esc(slotId)}">Cancel</button>
          </div>
        </div>
      `;
    }

    const chopAttrs = needsEarlyChopConfirm
      ? `data-action="open-plant-actions" data-slot-id="${esc(slotId)}" data-confirm="chop"`
      : `data-action="chop-drop-close" data-slot-id="${esc(slotId)}"`;
    const helpBtn = ctx.getFlag("guide_seen_plot_detail", "0") === "1"
      ? `<button class="help-btn" data-action="open-field-guide" data-guide-id="plot_detail" aria-label="Plant Guide">?</button>`
      : "";

    ctx.openModal(c.name, `
      <div class="card-head u-mb-8">
        <div class="u-media-row-tight">
          <span class="sprite-box lg">${ctx.getSpriteSvg(c.sprite_key)}</span>
          <div>
            <strong>${esc(stageObj.label)} (Stage ${slot.growth_stage}/5)</strong>
            <div class="card-sub">Grown ${days.grownDays}d &middot; ${esc(verbs.primaryVerb)} ${c.game_culinary_day}d &middot; ${esc(verbs.seedVerb)} ${c.game_botanical_day}d</div>
          </div>
        </div>
        ${helpBtn}
      </div>
      ${quickCatHtml}
      ${guildHtml ? `<div class="u-chip-row u-mb-8">${guildHtml}</div>` : ""}
      <div class="${isSpent ? "warn-banner" : "tip-banner"} u-block u-mb-8">
        <strong>Status:</strong> ${esc(prev.reason)}
        ${c.multi_harvest && !isSpent ? ` &middot; Harvests ${slot.harvests_this_cycle}/${c.max_harvests_per_cycle}` : ""}
      </div>
      ${confirmBanner}
      <div class="u-stack-sm">
        ${prev.canHarvest ? `<button class="act-btn primary" data-action="harvest-close" data-slot-id="${esc(slotId)}">${esc(prev.label)} (${harvCost}⚡)</button>` : ""}
        <button class="act-btn ${isSpent ? "primary" : "warn"}" ${chopAttrs}>Chop &amp; Drop (${cutCost}⚡) - Free Mulch &amp; Soil</button>
        <button class="act-btn secondary" data-action="open-plant-actions" data-slot-id="${esc(slotId)}" data-confirm="rip">Rip Out Roots (${cutCost}⚡)</button>
        ${year >= 2 ? `<button class="act-btn secondary" data-action="open-plant-detail" data-slot-id="${esc(slotId)}">Care &amp; Soil (Year 2+)</button>` : ""}
      </div>
      <p class="card-sub u-mt-6"><strong>Tip:</strong> Chop &amp; Drop makes renewable free mulch right on the bed (0 Dry Leaves needed).</p>
    `);
  }

  // US-3.1: Per-plant care modal strictly gated to Year 2+
  function openPlantDetailModal(slotId) {
    if (ctx.getIntFlag("year", 1) < 2) return false;
    const slot = ctx.qOne("SELECT * FROM plot_plants WHERE slot_id = ?", [slotId]);
    if (!slot || slot.crop_id === "CROP_EMPTY" || slot.crop_id === "CROP_WEEDY") return false;
    const plot = ctx.qOne("SELECT * FROM plots WHERE plot_id = ?", [slot.plot_id]);
    const c = ctx.H.getPlantById(slot.crop_id);
    if (!plot || !c) return false;

    ctx.setModalReopen(() => openPlantDetailModal(slotId));
    const esc = ctx.esc;
    const eff = ctx.getEffectiveSpotSoil(plot, slot);
    const stageObj = ctx.PLANT_PACK.growthStages[ctx.clamp(slot.growth_stage, 0, 5)];
    const days = ctx.H.formatGrowthDays(c, slot.days_grown);
    const prev = ctx.H.getHarvestPreview(c, slot, eff);
    const verbs = ctx.H.getHarvestLabels(c);
    const fmtDelta = (v) => v > 0 ? ` (+${v})` : v < 0 ? ` (${v})` : "";

    const bar = (lbl, val, mod, toneCls, suffix = "") => `
      <div class="soil-metric">
        <div class="soil-label"><span>${lbl}</span><span>${val}${suffix}${fmtDelta(mod)}</span></div>
        <progress class="soil-progress ${toneCls}" value="${ctx.clamp(val, 0, 100)}" max="100" aria-label="${esc(lbl)}"></progress>
      </div>
    `;

    ctx.openModal(`${c.name} Root Care`, `
      <div class="card-head u-mb-8">
        <div class="u-media-row-tight">
          <span class="sprite-box lg">${ctx.getSpriteSvg(c.sprite_key)}</span>
          <div>
            <strong>${esc(stageObj.label)} (Stage ${slot.growth_stage}/5)</strong>
            <div class="card-sub">Grown ${days.grownDays}d &middot; ${esc(verbs.primaryVerb)}: ${c.game_culinary_day}d &middot; ${esc(verbs.seedVerb)}: ${c.game_botanical_day}d</div>
          </div>
        </div>
      </div>
      ${ctx.renderQuickCatBanner("CAT_DOC", "Doc saves energy on soil & root care!")}
      <div class="soil-grid">
        ${bar("N (Leaves)", eff.n, ctx.roundInt(slot.spot_n_mod || 0), "tone-n")}
        ${bar("P (Roots)", eff.p, ctx.roundInt(slot.spot_p_mod || 0), "tone-p")}
        ${bar("K (Strength)", eff.k, ctx.roundInt(slot.spot_k_mod || 0), "tone-k")}
        ${bar("Water", eff.water, ctx.roundInt(slot.spot_water_mod || 0), "tone-water", "%")}
        ${bar("Clay", eff.clay, ctx.roundInt(slot.spot_clay_mod || 0), "tone-clay", "%")}
      </div>
      <div class="btn-row u-mt-10">
        <button class="act-btn" data-action="apply-spot-action" data-slot-id="${esc(slotId)}" data-kind="spot_water">Spot Water (${ctx.calcCost(1, "heavy")}⚡)</button>
        <button class="act-btn" data-action="apply-spot-action" data-slot-id="${esc(slotId)}" data-kind="side_dress">Side-Dress Compost (${ctx.getItemQty("ITEM_COMPOST")})</button>
        <button class="act-btn" data-action="apply-spot-action" data-slot-id="${esc(slotId)}" data-kind="root_biochar">Root Biochar (${ctx.getItemQty("ITEM_BIOCHAR")})</button>
        ${prev.canHarvest ? `<button class="act-btn primary" data-action="harvest-close" data-slot-id="${esc(slotId)}">${esc(prev.label)} (${ctx.calcCost(1, "scout")}⚡)</button>` : ""}
        <button class="act-btn warn" data-action="chop-drop-close" data-slot-id="${esc(slotId)}">Chop &amp; Drop (${ctx.calcCost(1, "heavy")}⚡)</button>
      </div>
    `);
    return true;
  }

  function openWeedSortModal(slotId) {
    const slot = ctx.qOne("SELECT * FROM plot_plants WHERE slot_id = ?", [slotId]);
    if (!slot || !slot.remnant_id) return;
    const rem = ctx.SPRING.weedRemnantCatalog[slot.remnant_id];
    if (!rem) return;

    ctx.setModalReopen(() => openWeedSortModal(slotId));
    const esc = ctx.esc;
    const cost = ctx.calcCost(1, "scout");
    const firstGuideNote = ctx.getFlag("guide_seen_weed_sort", "0") === "0"
      ? `<div class="tip-banner u-block"><strong>Tip:</strong> Save beneficial herbs, Chop &amp; Drop cover crops, and Pull &amp; Discard invasive spreaders.</div>`
      : "";
    if (ctx.getFlag("guide_seen_weed_sort", "0") === "0") {
      ctx.setFlag("guide_seen_weed_sort", "1");
      ctx.saveDb();
    }

    const remPlant = rem.crop_id ? ctx.H.getPlantById(rem.crop_id) : null;
    const remSprite = remPlant ? remPlant.sprite_key : "crop_creeping_charlie";
    const tone = rem.kind === "INVASIVE_WEED" ? "red" : rem.kind === "COVER_CROP" ? "green" : "amber";

    ctx.openModal("Weed & Sort", `
      ${firstGuideNote}
      ${ctx.renderQuickCatBanner("CAT_DORA", "Dora saves energy sorting weeds & herbs!")}
      ${ctx.renderSpriteHeader(remSprite, tone, rem.badge, rem.name, "u-mb-8")}
      <p class="u-note"><strong>${esc(rem.speaker)}:</strong> ${esc(rem.desc)}</p>
      <div class="u-stack-sm">
        <button class="act-btn ${rem.bestAction === "SAVE_ITEM" ? "primary" : ""}" data-action="resolve-weed-sort" data-slot-id="${esc(slotId)}" data-sort="SAVE_ITEM">Save to Stash (${cost}⚡)</button>
        <button class="act-btn" data-action="resolve-weed-sort" data-slot-id="${esc(slotId)}" data-sort="SEND_COMPOST">Send to Compost (${cost}⚡)</button>
        <button class="act-btn ${rem.bestAction === "CHOP_DROP" ? "primary" : ""}" data-action="resolve-weed-sort" data-slot-id="${esc(slotId)}" data-sort="CHOP_DROP">Chop &amp; Drop (${cost}⚡) - Free Mulch</button>
        <button class="act-btn ${rem.bestAction === "PULL_DISCARD" ? "warn" : ""}" data-action="resolve-weed-sort" data-slot-id="${esc(slotId)}" data-sort="PULL_DISCARD">Pull &amp; Discard (${cost}⚡)</button>
      </div>
      <p class="card-sub u-mt-6"><strong>Tip:</strong> Chop &amp; Drop makes renewable free mulch right on the bed (costs 0 Dry Leaves).</p>
    `);
  }

  function openSeedPicker(slotId) {
    // BUG-12 + US-1.9: Show Part 2 first_bed (or planting_first_visit) BEFORE opening Seed Picker
    if (ctx.isPlantingIntroSeen && !ctx.isPlantingIntroSeen()) {
      if (ctx.getFlag("seen_overview_first_bed", "0") !== "1" && ctx.openOverviewModal) {
        ctx.openOverviewModal("first_bed", true, false);
        return;
      }
      if (ctx.startSpotlightTour) ctx.startSpotlightTour("planting_first_visit", false);
      ctx.showToast("Check the Primary & Companion spot guide first!", "warn");
      return;
    }
    const slot = ctx.qOne("SELECT * FROM plot_plants WHERE slot_id = ?", [slotId]);
    if (!slot) return;
    const plot = ctx.qOne("SELECT * FROM plots WHERE plot_id = ?", [slot.plot_id]);
    if (ctx.isBedPrepBlocked && ctx.isBedPrepBlocked(plot)) {
      ctx.showToast(`${plot.name} is resting after Soil Prep. Plant tomorrow!`, "warn");
      return;
    }
    const cat = ctx.getActiveCat();
    const plantCost = ctx.calcCost(2, "scout");
    const season = ctx.getFlag("season", "Spring");
    const day = ctx.getIntFlag("day", 1);
    const esc = ctx.esc;

    ctx.setModalReopen(() => openSeedPicker(slotId));

    const existingCropIds = ctx.qAll(
      "SELECT crop_id, harvests_this_cycle FROM plot_plants WHERE plot_id = ? AND crop_id NOT IN ('CROP_EMPTY','CROP_WEEDY')",
      [slot.plot_id]
    ).filter((r) => !ctx.H.isSlotExhausted(ctx.H.getPlantById(r.crop_id), r)).map((r) => r.crop_id);
    const unlockedIds = new Set(ctx.qAll("SELECT crop_id FROM discovered_plants").map((r) => r.crop_id));

    // Guardrail 3: Upgraded Beds 2-5 with is_cold_frame = 1 immediately get Cold Frame planting windows
    const windowPlotId = (plot && plot.is_cold_frame) ? "PLOT_COLD_FRAME" : slot.plot_id;
    const candidates = ctx.PLANT_PACK.crops
      .filter((c) => c.slot_type !== "SYSTEM" && !ctx.H.isForageOnlyHerb(c) && unlockedIds.has(c.crop_id) && c.seed_item_id && ctx.getItemQty(c.seed_item_id) > 0)
      .map((c) => ctx.H.evaluatePlantingCandidate(c, {
        slotType: slot.slot_type, season, day, plotId: windowPlotId,
        existingCropIds, lastPlantFamily: slot.last_plant_family || plot.last_plant_family
      }))
      .sort((a, b) => b.score - a.score);

    const staminaOk = cat && cat.stamina >= plantCost;
    const switchBtnHtml = !staminaOk
      ? `<div class="u-mt-6"><button class="act-btn primary compact" data-action="open-ooe-planting">Switch to a Ready Cat</button></div>`
      : "";

    const staminaBanner = `
      <div class="${staminaOk ? "tip-banner" : "warn-banner"} u-block">
        <strong>Active: ${esc(cat ? cat.name : "Cat")}</strong> (${cat ? cat.stamina : 0}/${cat ? cat.max_stamina : 0}⚡) &middot; Plant Cost ${plantCost}⚡
        ${staminaOk ? "" : "<br>Not enough energy with this cat."}
        ${switchBtnHtml}
      </div>
    `;

    const slotHint = slot.slot_type === "COMPANION"
      ? `<div class="warn-banner"><strong>Companion Spot:</strong> Best for flowers, herbs, or clover. Main veggies here crowd the bed and reduce yield across all plants here.</div>`
      : (season === "Spring" && day <= 5)
      ? `<div class="tip-banner u-block"><strong>Early Spring (D1-5):</strong> ${(plot && plot.is_cold_frame) ? "Cold Frame protects warm crops early!" : "Plant Clover, Daikon, Peas, or Kale now before Day 6 warm veggies."}</div>`
      : "";

    let listHtml = "";
    if (!candidates.length) {
      listHtml = `<p class="card-sub">No plantable seeds in Stash. Check the Bird Feeder or explore the yard.</p>`;
    } else {
      for (const item of candidates) {
        const c = item.plant;
        const qty = ctx.getItemQty(c.seed_item_id);
        const verbs = ctx.H.getHarvestLabels(c);
        const cardCls = item.overcrowding ? "crowded" : (item.window.state === "IDEAL" && item.score >= 100) ? "ideal" : item.score < 60 ? "low-eff" : "";
        const winHtml = ctx.renderWindowPill ? ctx.renderWindowPill(item.window) : `<span class="badge green">${esc(item.window.label)}</span>`;
        const effHtml = ctx.renderEfficiencyPill ? ctx.renderEfficiencyPill(item.efficiencyBadge) : "";
        const rotHtml = ctx.renderRotationPill ? ctx.renderRotationPill(item.rotation) : "";
        const synHtml = item.synergies.map((s) => ctx.renderGuildPill ? ctx.renderGuildPill("synergy", s) : `<span class="badge green">+${esc(s)}</span>`).join(" ");
        const clashHtml = item.clashes.map((s) => ctx.renderGuildPill ? ctx.renderGuildPill("clash", s) : `<span class="badge red">!${esc(s)}</span>`).join(" ");

        listHtml += `
          <div class="seed-option ${cardCls}">
            <div class="card-head">
              <div class="u-media-row-tight u-min-w0">
                <span class="sprite-box">${ctx.getSpriteSvg(c.sprite_key)}</span>
                <div class="u-min-w0">
                  <strong>${esc(c.label)}</strong> <span class="badge neutral">x${qty}</span>
                  <div class="card-sub">${esc(verbs.primaryVerb)} ${c.game_culinary_day}d &middot; ${esc(verbs.seedVerb)} ${c.game_botanical_day}d</div>
                </div>
              </div>
              <button class="act-btn ${item.overcrowding ? "warn" : "primary"} compact" data-action="plant-seed" data-slot-id="${esc(slotId)}" data-crop-id="${esc(c.crop_id)}">Plant (${plantCost}⚡)</button>
            </div>
            <div class="u-chip-row u-mt-6">${winHtml} ${effHtml} ${synHtml} ${clashHtml} ${rotHtml}</div>
            ${item.notes.length ? `<div class="card-sub u-mt-4 ${item.overcrowding ? "u-danger-text" : ""}">${esc(item.notes[0])}</div>` : ""}
          </div>
        `;
      }
    }

    ctx.openModal(`Plant ${slot.slot_type === "PRIMARY" ? "Primary" : "Companion"}`,
      ctx.renderQuickCatBanner("CAT_DORA", "Dora saves energy when planting!") + staminaBanner + slotHint + listHtml
    );
  }

  function openColdFrameUpgradeModal() {
    if (ctx.getItemQty("ITEM_WINDOW_PANE") < 1) {
      ctx.showToast("Need a Salvaged Window Pane in Stash.", "warn");
      return false;
    }
    ctx.setModalReopen(null);
    const esc = ctx.esc;
    const candidates = ctx.qAll("SELECT * FROM plots WHERE is_cold_frame = 0 AND bed_number > 1 ORDER BY bed_number ASC");
    if (!candidates.length) {
      ctx.openModal("Cold Frame Upgrade", `<p class="u-note">All beds are already upgraded to Cold Frames!</p><button class="act-btn primary u-full" data-action="close-modal">Done</button>`);
      return true;
    }
    const rows = candidates.map((p) => `
      <button class="decision-choice-btn" data-action="upgrade-bed-cold-frame" data-plot-id="${esc(p.plot_id)}">
        <span class="decision-choice-title">${esc(p.name)}</span>
        <span class="decision-choice-sub">${p.unlocked ? "Open now" : `Unlocks Day ${p.unlock_day}`} &middot; Adds Frost Protection &amp; early warm planting window</span>
      </button>
    `).join("");
    ctx.openModal("Upgrade Bed to Cold Frame", `
      ${ctx.renderSpriteHeader("item_window_pane", "blue", "Window Pane Upgrade", "Pick a bed (Beds 2 to 5)", "u-mb-8")}
      <p class="u-note">Consumes <strong>1 Salvaged Window Pane</strong> and enables Frost Watch protection immediately.</p>
      <div class="u-stack">${rows}</div>
    `);
    return true;
  }

  window.PURR_UI_GARDEN = {
    init(c) { ctx = c; },
    openPlantLibrary,
    openPlantActionsModal,
    openPlantDetailModal,
    openWeedSortModal,
    openSeedPicker,
    openColdFrameUpgradeModal
  };
})();
