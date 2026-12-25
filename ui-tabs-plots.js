// Purr-maculture v6.2.0-c2a-spring-mvp - Plots & Crew Tab Renderers
// Zero em dashes, zero en dashes, zero inline on* attributes, data-action="noop" on .plot-head-actions
(function () {
  "use strict";

  let ctx = null;

  function renderSlotPill(p, s) {
    const esc = ctx.esc;
    if (s.remnant_id) {
      const rem = ctx.SPRING.weedRemnantCatalog[s.remnant_id];
      return `<span class="slot-pill remnant">Sort: ${esc(rem ? rem.name.split(" ")[0] : "Weed")}</span>`;
    }
    const cls = s.slot_type === "PRIMARY" ? "primary" : "companion";
    if (s.crop_id === "CROP_EMPTY") return `<span class="slot-pill empty">+ Empty</span>`;
    const c = ctx.H.getPlantById(s.crop_id);
    const days = ctx.H.formatGrowthDays(c, s.days_grown);
    if (ctx.H.isSlotExhausted(c, s)) return `<span class="slot-pill spent">${esc(c ? c.label : s.crop_id)} · Spent</span>`;
    const prev = ctx.H.getHarvestPreview(c, s, ctx.getEffectiveSpotSoil(p, s));
    const tag = prev.canHarvest ? " ★" : prev.tier === "COOLDOWN" ? ` CD${s.harvest_cooldown_left}d` : ` ${days.grownDays}d`;
    return `<span class="slot-pill ${cls}">${esc(c ? c.label : s.crop_id)}${tag}</span>`;
  }

  function renderSlotTile(p, s, displayIdx, g, prepBlocked = false) {
    const esc = ctx.esc;
    const isTargetSlot = (g.showPulse && g.targetSlotId === s.slot_id);
    if (s.remnant_id) {
      const rem = ctx.SPRING.weedRemnantCatalog[s.remnant_id];
      return `
        <div class="plant-tile remnant ${isTargetSlot ? "pulse-target" : ""}" data-action="open-weed-sort" data-slot-id="${esc(s.slot_id)}">
          <div class="tile-top">
            <span class="sprite-box sm">${ctx.getSpriteSvg("crop_dandelion")}</span>
            <div class="tile-meta">
              <div class="tile-name">${esc(rem ? rem.name : "Leftover")}</div>
              <div class="tile-sub">${esc(rem ? rem.badge : "Sort")}</div>
            </div>
          </div>
          <div class="tile-chips"><span class="badge amber">Tap to Sort</span></div>
        </div>
      `;
    }

    const cls = s.slot_type === "PRIMARY" ? "primary" : "companion";
    if (s.crop_id === "CROP_EMPTY") {
      if (prepBlocked) {
        return `
          <div class="plant-tile prepped-slot" data-action="noop" aria-disabled="true">
            <div class="tile-top">
              <span class="sprite-box sm">${ctx.getSpriteSvg("crop_empty")}</span>
              <div class="tile-meta">
                <div class="tile-name">Garden Prepped</div>
                <div class="tile-sub">Wait until tomorrow</div>
              </div>
            </div>
            <div class="tile-chips"><span class="badge neutral">Resting Soil</span></div>
          </div>
        `;
      }
      return `
        <div class="plant-tile empty-slot ${isTargetSlot ? "pulse-target" : ""}" data-action="open-seed-picker" data-slot-id="${esc(s.slot_id)}">
          <div class="tile-top">
            <span class="sprite-box sm">${ctx.getSpriteSvg("crop_empty")}</span>
            <div class="tile-meta">
              <div class="tile-name">Empty Spot #${displayIdx}</div>
              <div class="tile-sub">Open Soil</div>
            </div>
          </div>
          <div class="tile-chips"><span class="badge empty-cue">+ Plant Seed</span></div>
        </div>
      `;
    }

    const c = ctx.H.getPlantById(s.crop_id);
    const prev = ctx.H.getHarvestPreview(c, s, ctx.getEffectiveSpotSoil(p, s));
    const isSpent = ctx.H.isSlotExhausted(c, s);
    const isCrowdedSlot = (!isSpent && s.slot_type === "COMPANION" && c.slot_type === "PRIMARY");
    // US-4.41: One crisp status cue at a glance; secondary details stay inside Plant Actions modal
    const statusChip = isSpent
      ? `<span class="badge amber">Spent</span>`
      : prev.canHarvest ? `<span class="badge green">Ready</span>`
      : isCrowdedSlot ? (ctx.renderCrowdPill ? ctx.renderCrowdPill() : `<span class="badge red">Crowds</span>`)
      : prev.tier === "COOLDOWN" ? `<span class="badge amber">CD ${s.harvest_cooldown_left}d</span>`
      : `<span class="badge neutral">Stg ${s.growth_stage}/5</span>`;

    return `
      <div class="plant-tile tile-compact ${isSpent ? "spent" : cls}" data-action="open-plant-actions" data-slot-id="${esc(s.slot_id)}">
        <div class="tile-top">
          <span class="sprite-box sm">${ctx.getSpriteSvg(c.sprite_key)}</span>
          <div class="tile-meta">
            <div class="tile-name">${esc(c.label)}</div>
          </div>
        </div>
        <div class="tile-chips">${statusChip}</div>
      </div>
    `;
  }

  function renderPlotsTab(g) {
    const esc = ctx.esc;
    const plots = ctx.qAll("SELECT * FROM plots WHERE unlocked = 1 ORDER BY bed_number ASC, unlock_day ASC");
    const lockedPlots = ctx.qAll("SELECT name, unlock_day FROM plots WHERE unlocked = 0 ORDER BY bed_number ASC, unlock_day ASC");
    const season = ctx.getFlag("season", "Spring");
    const day = ctx.getIntFlag("day", 1);
    const expandedPlotId = ctx.getExpandedPlotId();
    const baseWaterCost = ctx.getWateringBaseCost ? ctx.getWateringBaseCost() : 3;

    let html = ctx.renderEodReadyBanner();
    if (season === "Spring" && day <= 5) {
      // BUG-11: Only show Plots '?' button after the overview guide has been unlocked
      const plotHelp = (plots.length > 0 && ctx.getFlag("guide_seen_plots_overview", "0") === "1")
        ? `<button class="help-btn" data-action="open-field-guide" data-guide-id="plots_overview" aria-label="Plots Guide">?</button>`
        : "";
      html += `
        <div class="tip-banner">
          <span class="u-flex-1"><strong>Early Spring (D1-5):</strong> Sort weeds, test soil with Doc, sow Clover/Daikon/Peas, or use Cold Frame beds.</span>
          ${plotHelp}
        </div>
      `;
    }

    if (!plots.length) {
      html += `<div class="card"><h3 class="card-title">No Plots Open Yet</h3><p class="card-sub">Build Bed 1 (Cold Frame) with Treegle in the Yard tab first.</p></div>`;
    }

    for (const p of plots) {
      const slots = ctx.qAll("SELECT * FROM plot_plants WHERE plot_id = ? ORDER BY slot_index ASC", [p.plot_id]);
      const primarySlots = slots.filter((s) => s.slot_type === "PRIMARY");
      const companionSlots = slots.filter((s) => s.slot_type === "COMPANION");
      const livingIds = slots
        .filter((s) => s.crop_id !== "CROP_EMPTY" && s.crop_id !== "CROP_WEEDY" && !ctx.H.isSlotExhausted(ctx.H.getPlantById(s.crop_id), s))
        .map((s) => s.crop_id);
      const guild = ctx.H.evaluatePlotGuild(livingIds);
      const crowded = ctx.isPlotCrowded(slots);
      const isExpanded = (expandedPlotId === p.plot_id);
      const prepBlocked = ctx.isBedPrepBlocked ? ctx.isBedPrepBlocked(p) : false;

      const bedPulse = (g.showPulse && g.targetPlotId === p.plot_id && g.targetAction !== "soil_test" && !isExpanded) ? "pulse-target" : "";
      const testPulse = (g.showPulse && g.targetAction === "soil_test" && g.targetPlotId === p.plot_id) ? "pulse-target" : "";
      const guildBadges = [
        p.is_cold_frame ? (ctx.renderPill ? ctx.renderPill("cf", "blue", "Cold Frame", "cf") : `<span class="badge blue">Cold Frame</span>`) : "",
        prepBlocked ? `<span class="badge amber">Prepping (Tomorrow)</span>` : "",
        ...guild.synergies.map((gx) => ctx.renderGuildPill ? ctx.renderGuildPill("synergy", gx.label) : `<span class="badge green">+${esc(gx.label)}</span>`),
        ...guild.antagonisms.map((gx) => ctx.renderGuildPill ? ctx.renderGuildPill("clash", gx.label) : `<span class="badge red">!${esc(gx.label)}</span>`),
        crowded ? (ctx.renderCrowdPill ? ctx.renderCrowdPill() : `<span class="badge red">Crowds</span>`) : ""
      ].filter(Boolean).join(" ");

      const collapsedSub = p.tested_today === 1
        ? `Water: ${ctx.getStoplightTier("water", p.water).label} &middot; Clay: ${ctx.getStoplightTier("clay", p.clay).label} &middot; Mulch ${ctx.roundOne(p.mulch_depth_inches)}"`
        : `Untested today &middot; Mulch ${ctx.roundOne(p.mulch_depth_inches)}" &middot; Tap Soil Test`;

      let bodyHtml = "";
      if (isExpanded) {
        const npkHelp = ctx.getFlag("seen_unlock_soil_test_npk", "0") === "1"
          ? `<button class="help-btn" data-action="open-unlock-modal" data-unlock-id="soil_test_npk" aria-label="What is N-P-K?">?</button>`
          : "";
        const soilSection = p.tested_today === 1
          ? `
            <div class="stoplight-grid">
              <div class="stoplight-item"><span>N (Leaves)</span>${ctx.renderStoplightPill(ctx.getStoplightTier("n", p.n))}</div>
              <div class="stoplight-item"><span>P (Roots)</span>${ctx.renderStoplightPill(ctx.getStoplightTier("p", p.p))}</div>
              <div class="stoplight-item"><span>K (Stems)</span>${ctx.renderStoplightPill(ctx.getStoplightTier("k", p.k))}</div>
              <div class="stoplight-item"><span>Water</span>${ctx.renderStoplightPill(ctx.getStoplightTier("water", p.water))}</div>
              <div class="stoplight-item"><span>Clay Soil</span>${ctx.renderStoplightPill(ctx.getStoplightTier("clay", p.clay))}</div>
              <div class="stoplight-item"><span>OM &middot; ${ctx.roundOne(p.mulch_depth_inches)}"</span>${ctx.renderStoplightPill(ctx.getStoplightTier("om", p.organic_matter))}</div>
            </div>
          `
          : `
            <div class="untested-soil-box">
              <span><strong>Soil Hidden:</strong> Tap Soil Test in the top corner to check today's N-P-K, Water, and Clay.</span>
              ${npkHelp}
            </div>
          `;

        const prepNote = prepBlocked
          ? `<div class="warn-banner u-mt-6"><strong>Soil Prep Day:</strong> Overwintered plants are cleared! Water, mulch, or amend today and plant fresh seeds tomorrow.</div>`
          : "";

        const leavesHave = ctx.getItemQty("ITEM_LEAVES");
        const compostHave = ctx.getItemQty("ITEM_COMPOST");
        const biocharHave = ctx.getItemQty("ITEM_BIOCHAR");
        const ashHave = ctx.getItemQty("ITEM_WOOD_ASH");
        const leafIcon = ctx.renderResIcon ? ctx.renderResIcon("item_dry_leaves") : "";
        const mulchHint = leavesHave < 1
          ? `<div class="tip-banner u-block u-mt-6"><strong>Out of Dry Leaves?</strong> Tap a spent crop or cover crop and choose <strong>Chop &amp; Drop</strong> for renewable free mulch!</div>`
          : "";
        const bedActions = `
          <div class="btn-row">
            <button class="act-btn compact" data-action="apply-plot-action" data-plot-id="${esc(p.plot_id)}" data-kind="water">Water (${ctx.calcCost(baseWaterCost, "heavy")}⚡)</button>
            <button class="act-btn compact" data-action="apply-plot-action" data-plot-id="${esc(p.plot_id)}" data-kind="mulch">Mulch (-1 ${leafIcon}, Have: ${leavesHave})</button>
            <button class="act-btn compact" data-action="apply-plot-action" data-plot-id="${esc(p.plot_id)}" data-kind="compost">Compost (Have: ${compostHave})</button>
            <button class="act-btn compact" data-action="apply-plot-action" data-plot-id="${esc(p.plot_id)}" data-kind="biochar">Biochar (Have: ${biocharHave})</button>
            <button class="act-btn compact" data-action="apply-plot-action" data-plot-id="${esc(p.plot_id)}" data-kind="wood_ash">Ash (Have: ${ashHave})</button>
          </div>
          ${mulchHint}
        `;
        const pCount = primarySlots.filter((s) => s.crop_id !== "CROP_EMPTY" && !s.remnant_id).length;
        const cCount = companionSlots.filter((s) => s.crop_id !== "CROP_EMPTY" && !s.remnant_id).length;
        bodyHtml = soilSection + prepNote + bedActions + `
          <div class="slot-group-section primary-section">
            <div class="slot-group-header primary-hdr"><span>Primary Spots (Main Crops)</span><span class="slot-group-count">${pCount}/${primarySlots.length} planted</span></div>
            <div class="plant-grid">${primarySlots.map((s, idx) => renderSlotTile(p, s, idx + 1, g, prepBlocked)).join("")}</div>
          </div>
          <div class="slot-group-section companion-section">
            <div class="slot-group-header companion-hdr"><span>Companion Spots (Helpers)</span><span class="slot-group-count">${cCount}/${companionSlots.length} planted</span></div>
            <div class="plant-grid">${companionSlots.map((s, idx) => renderSlotTile(p, s, idx + 1, g, prepBlocked)).join("")}</div>
          </div>
        `;
      }

      const soilTestControl = p.tested_today === 1
        ? `<span class="badge green">Tested &#x2713;</span>`
        : `<button class="act-btn primary compact ${testPulse}" data-action="soil-test-plot" data-plot-id="${esc(p.plot_id)}">Soil Test (${ctx.calcCost(1, "soil")}⚡)</button>`;

      // data-action="noop" prevents clicks inside .plot-head-actions from bubbling to toggle-plot
      const headerRight = `
        <div class="plot-head-actions" data-action="noop">
          ${soilTestControl}
          ${isExpanded
            ? `<button class="icon-close-btn" data-action="toggle-plot" data-plot-id="${esc(p.plot_id)}" aria-label="Close Bed">&#x2715;</button>`
            : `<button class="act-btn secondary compact ${bedPulse}" data-action="toggle-plot" data-plot-id="${esc(p.plot_id)}">Open</button>`}
        </div>
      `;

      html += `
        <div class="card">
          <div class="card-head plot-head-toggle" data-action="toggle-plot" data-plot-id="${esc(p.plot_id)}">
            <div class="u-min-w0"><h3 class="card-title">${esc(p.name)}</h3><p class="card-sub">${collapsedSub}</p></div>
            ${headerRight}
          </div>
          ${guildBadges ? `<div class="u-chip-row u-mt-6">${guildBadges}</div>` : ""}
          ${!isExpanded ? `
            <div class="slot-summary-group">
              <div class="slot-summary-row"><span class="slot-summary-label">Primary</span><div class="slot-summary">${primarySlots.map((s) => renderSlotPill(p, s)).join("")}</div></div>
              <div class="slot-summary-row"><span class="slot-summary-label">Companion</span><div class="slot-summary">${companionSlots.map((s) => renderSlotPill(p, s)).join("")}</div></div>
            </div>
          ` : ""}
          ${bodyHtml}
        </div>
      `;
    }

    // US-3.23: Dedicated Perennial Berry Patch outside rotating annual beds
    const bp = ctx.getBerryPatchState ? ctx.getBerryPatchState() : null;
    if (bp) {
      const hasStart = ctx.getItemQty("ITEM_RASPBERRY_START") > 0;
      const bpBadge = !bp.crop_id ? "Open" : bp.ready_qty > 0 ? "Ripe!" : bp.stage === "ESTABLISHING" ? "Year 1 Roots" : esc(bp.stage);
      const bpSub = !bp.crop_id
        ? "Permanent perennial strip. Plant a bare raspberry cane start (0 fruit Year 1; summer harvests Year 2+)."
        : bp.ready_qty > 0 ? `${bp.ready_qty} Fresh Raspberries ready to harvest!`
        : bp.stage === "ESTABLISHING" ? `Planted Year ${bp.planted_year}. Establishing deep roots (0 fruit in Year 1; fruits Year 2+ Summer).`
        : "Established perennial cane resting until next Summer.";
      html += `
        <div class="card">
          <div class="card-head">
            <div class="card-title-row">
              <span class="sprite-box">${ctx.getSpriteSvg(bp.ready_qty > 0 ? "item_raspberry" : "item_raspberry_start")}</span>
              <div><h3 class="card-title">Perennial Berry Patch</h3><p class="card-sub">${bpSub}</p></div>
            </div>
            <span class="badge ${bp.ready_qty > 0 ? "green" : "amber"}">${bpBadge}</span>
          </div>
          ${!bp.crop_id && hasStart ? `<div class="btn-row"><button class="act-btn primary compact" data-action="plant-berry-start">Plant Raspberry Cane (${ctx.calcCost(2, "scout")}⚡)</button></div>` : ""}
          ${bp.ready_qty > 0 ? `<div class="btn-row"><button class="act-btn primary compact" data-action="harvest-berry-patch">Harvest Raspberries (+${bp.ready_qty}, ${ctx.calcCost(1, "scout")}⚡)</button></div>` : ""}
        </div>
      `;
    }

    if (lockedPlots.length) {
      html += `
        <div class="card">
          <h3 class="card-title">Upcoming Spring Beds</h3>
          <p class="card-sub">${lockedPlots.map((lp) => `${esc(lp.name)} (Day ${lp.unlock_day})`).join(" &middot; ")}</p>
        </div>
      `;
    }
    return html;
  }

  function renderCrewTab() {
    const esc = ctx.esc;
    const xp = ctx.getIntFlag("crew_xp", 0);
    const lvl = ctx.getIntFlag("crew_xp_level", 1);
    const cats = ctx.qAll("SELECT * FROM cats ORDER BY rowid ASC");
    const skillMap = {};
    for (const r of ctx.qAll("SELECT * FROM crew_skills")) skillMap[r.skill_id] = r;
    const bucketMap = {};
    for (const b of ctx.qAll("SELECT * FROM skill_buckets")) bucketMap[b.bucket_id] = b;
    const skillHelp = ctx.getFlag("seen_unlock_skill_points", "0") === "1"
      ? `<button class="help-btn" data-action="open-unlock-modal" data-unlock-id="skill_points" aria-label="Skill Points Guide">?</button>`
      : "";

    let html = `
      <div class="card">
        <div class="card-head">
          <div><h3 class="card-title">Crew Level ${lvl}</h3><p class="card-sub">XP ${xp} &middot; Spend tree points to unlock +2 Max Energy per skill</p></div>
          ${skillHelp}
        </div>
      </div>
      <div class="card"><h3 class="card-title">Per-Cat Permaculture Skill Trees</h3>
    `;

    const bTh = (ctx.SPRING.xpConfig && ctx.SPRING.xpConfig.bucketLevelThresholds) || [0, 0, 45, 115, 215, 350, 520, 730, 980, 1280, 1650];
    for (const b of ctx.SPRING.skillBuckets) {
      const bState = bucketMap[b.bucket_id] || { xp: 0, level: 1, points_earned: 0, points_spent: 0 };
      const availPts = Math.max(0, (bState.points_earned || 0) - (bState.points_spent || 0));
      const nextLvlXp = bTh[bState.level + 1] || null;
      const skillRows = ctx.SPRING.skillCatalog.filter((s) => s.bucket_id === b.bucket_id).map((sk) => {
        const st = skillMap[sk.skill_id] || { status: "LOCKED", skill_xp: 0 };
        const tone = st.status === "READY_TO_UNLOCK" ? "amber"
          : (st.status === "UNLOCKED" || st.status === "LEARNING") ? "green"
          : st.status === "MASTERED" ? "blue" : "neutral";
        const bonusTxt = st.status === "MASTERED" ? `+${sk.l3_pct}%`
          : st.status === "LEARNING" ? `+${sk.l2_pct}%`
          : st.status === "UNLOCKED" ? `+${sk.l1_pct}%` : sk.gate_text;
        return `
          <div class="crew-skill-row">
            <div>
              <strong>${esc(sk.name)}</strong>
              <span class="badge ${tone}">${esc(st.status === "READY_TO_UNLOCK" ? "Ready!" : st.status)}</span>
              <span class="badge neutral">${esc(bonusTxt)}</span>
              <div class="card-sub">${esc(sk.desc)}</div>
            </div>
            ${st.status === "READY_TO_UNLOCK" ? `<button class="act-btn primary compact pulse-target" data-action="unlock-skill" data-skill-id="${esc(sk.skill_id)}">Unlock</button>` : ""}
          </div>
        `;
      }).join("");

      html += `
        <div class="bucket-card">
          <div class="card-head">
            <div class="u-media-row-tight">
              <span class="sprite-box sm">${ctx.getSpriteSvg(b.icon)}</span>
              <div><strong>${esc(b.name)}</strong><div class="card-sub">${esc(b.cat_name)}'s Tree &middot; Lv ${bState.level} (${bState.xp}${nextLvlXp ? "/" + nextLvlXp : ""} XP)</div></div>
            </div>
            <span class="badge ${availPts > 0 ? "amber" : "neutral"}">${availPts} Pt${availPts === 1 ? "" : "s"}</span>
          </div>
          ${skillRows}
        </div>
      `;
    }
    html += `</div><div class="card"><h3 class="card-title">The Four-Cat Crew</h3>`;

    const remedies = ctx.DEBUFF_REMEDIES;
    for (const c of cats) {
      const def = ctx.SPRING.cats.find((x) => x.cat_id === c.cat_id);
      const tummy = c.cat_id === "CAT_DORA" && ctx.getFlag("DORA_TUMMY_UPSET", "0") === "1";
      const cureHints = [];
      if (tummy) cureHints.push(`<div class="debuff-cure-hint">Upset Tummy cure: ${esc(remedies.tummy.shortHint)}</div>`);
      if (c.debuff) cureHints.push(`<div class="debuff-cure-hint">${esc(c.debuff)} cure: ${esc(remedies.giggles.shortHint)}</div>`);
      html += `
        <div class="crew-cat-row">
          <span class="sprite-box">${ctx.getSpriteSvg(c.sprite_key)}</span>
          <div class="u-flex-1">
            <strong>${esc(c.name)}</strong> (${c.age_years}y)
            <span class="badge ${c.unlocked ? "green" : "neutral"}">${c.unlocked ? `${c.stamina}/${c.max_stamina}⚡` : "Locked"}</span>
            ${c.debuff ? `<span class="badge amber">${esc(c.debuff)} (${c.debuff_turns})</span>` : ""}
            ${tummy ? `<span class="badge red">Tummy (+1⚡)</span>` : ""}
            ${cureHints.join("")}
            <div class="card-sub">${esc(c.role_title)} (-1⚡ ${esc(c.domain)})</div>
            ${def ? `<div class="card-sub">${esc(def.bio)}</div>` : ""}
          </div>
        </div>
      `;
    }
    return html + `</div>`;
  }

  window.PURR_UI_TABS_PLOTS = {
    init(c) { ctx = c; },
    renderPlotsTab,
    renderCrewTab
  };
})();
