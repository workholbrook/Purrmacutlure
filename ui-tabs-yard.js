// Purr-maculture v6.2.0-c2a-spring-mvp - Top HUD, Yard, Stash, EOD Banner & Bottom Dock Tabs
// Zero em dashes, zero en dashes, zero inline on* attributes, US-4.40 remedies & BUG-11 '?' guards
(function () {
  "use strict";

  let ctx = null;

  function renderEodReadyBanner() {
    if (!ctx.isDayReadyForWetFood()) return "";
    return `
      <div class="eod-ready-banner">
        <div>
          <strong>All Main Chores Done for Today!</strong>
          <span>Serve Wet Food to rest the crew and grow your plants overnight.</span>
        </div>
        <button class="act-btn compact" data-action="serve-wet-food">Wet Food</button>
      </div>
    `;
  }

  function renderTopHud() {
    const day = ctx.getIntFlag("day", 1);
    const season = ctx.getFlag("season", "Spring");
    const abbr = ctx.SEASON_ABBR[season] || season.slice(0, 3).toUpperCase();
    const discCount = ctx.qOne("SELECT COUNT(*) AS c FROM discovered_plants").c;
    const totalSpecies = ctx.PLANT_PACK.crops.filter((c) => c.slot_type !== "SYSTEM").length;
    const frostActive = season === "Spring" && day <= 5;
    const verLabel = ctx.APP_VERSION_SHORT || "6.2C2A";

    const el = document.getElementById("top-hud");
    if (!el) return;
    el.innerHTML = `
      <span class="hud-pill">${ctx.esc(abbr)} D${day}</span>
      ${frostActive ? `<button class="hud-pill frost" data-action="open-frost-watch">Frost</button>` : ""}
      <button class="hud-pill btn" data-action="open-plant-library">&#x1F513; ${discCount}/${totalSpecies}</button>
      <span class="hud-spacer"></span>
      <button class="hud-pill btn" data-action="open-log-book" data-tab="log" aria-label="Log Book">&#x1F4D6; Log</button>
      <button class="hud-pill btn" data-action="open-settings">${ctx.esc(verLabel)} &#9881;</button>
    `;
  }

  function renderYardTab(g) {
    const esc = ctx.esc;
    const totalDay = ctx.getIntFlag("total_day", 1);
    const feederDone = ctx.getFlag("feeder_checked_today", "0") === "1";
    const cleared = ctx.getFlag("GARDEN_CLEARED", "0") === "1";
    const tr = ctx.qOne("SELECT unlocked FROM cats WHERE cat_id = 'CAT_TREEGLE'");
    const trUnlocked = tr && tr.unlocked === 1;
    const compostFixed = ctx.getFlag("COMPOST_FIXED", "0") === "1";
    const cfBuilt = ctx.getFlag("COLD_FRAME_BUILT", "0") === "1";
    const fpCleared = ctx.getFlag("FIRE_PIT_CLEARED", "0") === "1";
    const curing = ctx.getFlag("compost_curing", "0") === "1";
    const compostReady = ctx.getFlag("compost_ready", "0") === "1";
    const bioStage = ctx.getIntFlag("biochar_stage", 0);
    const bioActs = ctx.getIntFlag("biochar_stage_actions", 0);
    const bioDone = ctx.getFlag("biochar_done_today", "0") === "1";
    const pulse = (act) => (g.showPulse && g.targetAction === act) ? "pulse-target" : "";

    const leafQty = ctx.getItemQty("ITEM_LEAVES");
    const greenQty = ctx.COMPOST_GREEN_IDS ? ctx.COMPOST_GREEN_IDS.reduce((sum, id) => sum + ctx.getItemQty(id), 0) : ctx.getItemQty("ITEM_COMPOST_GREENS");
    const leafIcon = ctx.renderResIcon ? ctx.renderResIcon("item_dry_leaves") : "";
    const greenIcon = ctx.renderResIcon ? ctx.renderResIcon("item_fresh_greens") : "";
    const birdKey = ctx.getBirdSpriteKey ? ctx.getBirdSpriteKey(ctx.getFlag("weather_bird", "") || ctx.getFlag("weather_key", "")) : "bird_chickadee";
    const resChip = (icon, label) => `<span class="cost-inline">${icon}${label}</span>`;
    const compHelp = compostFixed ? `<button class="help-btn" data-action="open-field-guide" data-guide-id="compost" aria-label="Compost Guide">?</button>` : "";
    const buildCompostCard = () => {
      if (compostFixed && curing && !compostReady) {
        return `<div class="card compost-minimized"><div class="card-head"><div class="card-title-row"><span class="sprite-box sm">${ctx.getSpriteSvg("compost")}</span><div><h3 class="card-title u-title-sm">Cedar Compost Bin</h3><p class="card-sub">Curing overnight &middot; Gather tomorrow morning</p></div></div><div class="u-chip-row-tight"><span class="badge amber">Curing</span>${compHelp}</div></div></div>`;
      }
      const badgeCls = compostFixed ? "green" : "neutral";
      const badgeTxt = !compostFixed ? "Broken" : compostReady ? "Gather!" : "Ready";
      const sub = !compostFixed ? "Rebuild cedar boards first." : compostReady ? "Batch cured overnight! Gather Rich Compost now." : "Balance Browns + Greens to build living soil.";
      const costRow = compostFixed && !compostReady ? `<div class="cost-chip-row">${resChip(leafIcon, `-1 (Have: ${leafQty})`)}${resChip(greenIcon, `-1 (Have: ${greenQty})`)}</div>` : "";
      const btn = !compostFixed
        ? `<button class="act-btn primary ${pulse("rebuild_compost")}" data-action="rebuild-compost">Rebuild (${ctx.calcCost(2, "heavy")}⚡)</button>`
        : compostReady
        ? `<button class="act-btn primary ${pulse("gather_compost")}" data-action="gather-compost">Gather Compost (${ctx.calcCost(1, "heavy")}⚡)</button>`
        : `<button class="act-btn primary ${pulse("layer_compost")}" data-action="layer-compost">Layer Compost (${ctx.calcCost(2, "heavy")}⚡)</button>`;
      return `<div class="card ${(!compostFixed || compostReady) ? "priority-spotlight" : ""}"><div class="card-head"><div class="card-title-row"><span class="sprite-box">${ctx.getSpriteSvg("compost")}</span><div>${compostReady ? `<span class="compost-ready-cue">Compost Ready to Gather!</span>` : ""}<h3 class="card-title">Cedar Compost Bin</h3><p class="card-sub">${esc(sub)}</p></div></div><div class="u-chip-row-tight"><span class="badge ${badgeCls}">${esc(badgeTxt)}</span>${compHelp}</div></div>${costRow}<div class="btn-row">${btn}</div></div>`;
    };

    let html = renderEodReadyBanner();

    if (ctx.getFlag("pending_gate_id", "")) {
      html += `<div class="card priority-spotlight"><div class="card-head"><div><span class="next-step-badge">DECISION</span><h3 class="card-title">Crew Story Fork Ready</h3></div><button class="act-btn warn compact ${pulse("decision")}" data-action="open-decision-gate">Decide</button></div></div>`;
    }

    if (!feederDone) {
      if (totalDay === 1) {
        html += `<div class="card feeder-day1-card priority-spotlight"><div class="card-head"><div class="card-title-row"><span class="sprite-box">${ctx.getSpriteSvg("cat_hope")}</span><div><span class="next-step-badge">START HERE</span><h3 class="card-title">East Porch Bird Feeder</h3><p class="card-sub">Welcome to Spring Day 1! Watch the birds with Hope to read today's weather.</p></div></div></div><div class="feeder-day1-hero"><div class="feeder-bird-strip"><span class="bird-icon-inline">${ctx.getSpriteSvg(birdKey)}</span><span class="bird-icon-inline">${ctx.getSpriteSvg("bird_cardinal")}</span><span class="bird-icon-inline">${ctx.getSpriteSvg("bird_goldfinch")}</span></div><p class="card-sub">Morning songbirds clue you into frost risk, sun, and rain before you dig or sow.</p></div><div class="btn-row"><button class="act-btn primary ${pulse("feeder")}" data-action="check-feeder">Check Feeder (${ctx.calcCost(1, "plan")}⚡)</button></div></div>`;
      } else {
        html += `<div class="card priority-spotlight"><div class="card-head"><div class="card-title-row"><span class="sprite-box">${ctx.getSpriteSvg(birdKey)}</span><div><h3 class="card-title">East Porch Bird Feeder</h3><p class="card-sub">Check morning weather &amp; seeds.</p></div></div><button class="act-btn primary compact ${pulse("feeder")}" data-action="check-feeder">Check (${ctx.calcCost(1, "plan")}⚡)</button></div></div>`;
      }
    } else {
      html += `<div class="tip-banner weather-banner-row"><span class="bird-icon-inline">${ctx.getSpriteSvg(birdKey)}</span><span><strong>Weather:</strong> ${esc(ctx.getFlag("weather_headline", ""))} &middot; Sun ${esc(ctx.getFlag("weather_sun", "7"))}h &middot; Rain +${esc(ctx.getFlag("weather_rain", "0"))}%</span></div>`;
    }

    // BUG-18: Promote cured Cedar Compost Bin right below Decision / Bird Feeder
    const compostPromoted = trUnlocked && compostReady;
    if (compostPromoted) html += buildCompostCard();

    if (!cleared) {
      html += `<div class="card priority-spotlight"><div class="card-head"><div><span class="next-step-badge">DAY 1</span><h3 class="card-title">Overgrown Yard Edge</h3><p class="card-sub">Find Cold Frame parts &amp; wake Dora.</p></div><button class="act-btn primary compact ${pulse("clear_fog")}" data-action="clear-garden-fog">Clear (${ctx.calcCost(2, "plan")}⚡)</button></div></div>`;
    } else if (!trUnlocked) {
      html += `<div class="card priority-spotlight"><div class="card-head"><div class="card-title-row"><span class="sprite-box">${ctx.getSpriteSvg("cat_dora")}</span><div><h3 class="card-title">Call Treegle Outside</h3><p class="card-sub">Scout for leaves &amp; call Treegle to build.</p></div></div><button class="act-btn primary compact ${pulse("call_treegle")}" data-action="scout-treegle">Call (${ctx.calcCost(2, "scout")}⚡)</button></div></div>`;
    }

    // BUG-11: Cold Frame '?' help button only shows once unlocked/seen
    if (cleared && !cfBuilt) {
      const cfHelp = ctx.getFlag("guide_seen_cold_frame", "0") === "1" ? `<button class="help-btn" data-action="open-field-guide" data-guide-id="cold_frame" aria-label="Cold Frame Guide">?</button>` : "";
      html += `<div class="card ${trUnlocked ? "priority-spotlight" : ""}"><div class="card-head"><div class="card-title-row"><span class="sprite-box">${ctx.getSpriteSvg("cold_frame")}</span><div><h3 class="card-title">Mini Sun-Box (Cold Frame)</h3><p class="card-sub">${trUnlocked ? "Treegle can assemble your Day 1 plot." : "Needs Treegle's paws to build."}</p></div></div>${cfHelp}</div><div class="btn-row"><button class="act-btn primary ${pulse("build_cold_frame")}" data-action="rebuild-cold-frame">Build Cold Frame (${ctx.calcCost(2, "heavy")}⚡)</button></div></div>`;
    }

    if (trUnlocked && !compostPromoted) html += buildCompostCard();

    // BUG-11: Fire Pit '?' help button only shows once cleared/unlocked
    if (trUnlocked && totalDay >= 3) {
      const bioChip = bioDone ? "Done" : bioStage === 0 ? "Idle" : bioStage === 1 ? `Lit ${bioActs}/4` : `Tended ${bioActs}/4`;
      const btnLabel = bioStage === 0 ? `1/3 Light (${ctx.calcCost(2, "heavy")}⚡)` : bioStage === 1 ? `2/3 Tend (${ctx.calcCost(1, "heavy")}⚡)` : `3/3 Quench (${ctx.calcCost(2, "soil")}⚡)`;
      const stepLocked = (bioStage === 1 || bioStage === 2) && bioActs < 1;
      const bioHelp = fpCleared ? `<button class="help-btn" data-action="open-field-guide" data-guide-id="biochar" aria-label="Biochar Guide">?</button>` : "";
      const bioCostRow = fpCleared && !bioDone && bioStage === 0 ? `<div class="cost-chip-row">${resChip(leafIcon, `-2 (Have: ${leafQty})`)}</div>` : "";
      html += `<div class="card ${bioStage > 0 && bioActs >= 2 ? "priority-spotlight" : ""}"><div class="card-head"><div class="card-title-row"><span class="sprite-box">${ctx.getSpriteSvg("biochar")}</span><div><h3 class="card-title">Fire Pit (Biochar)</h3><p class="card-sub">${!fpCleared ? "Clear stones to make Biochar." : "Wait 1-4 actions · Burnout at 5."}</p></div></div><div class="u-chip-row-tight"><span class="badge ${bioStage > 0 ? (bioActs >= 4 ? "red" : "amber") : "neutral"}">${esc(bioChip)}</span>${bioHelp}</div></div>${bioCostRow}<div class="btn-row">${!fpCleared ? `<button class="act-btn primary ${pulse("clear_fire_pit")}" data-action="clear-fire-pit">Clear Pit (${ctx.calcCost(2, "heavy")}⚡)</button>` : `<button class="act-btn ${bioStage > 0 && !stepLocked ? "warn" : "primary"} ${pulse("step_biochar")}" data-action="step-biochar" ${bioDone || stepLocked ? "disabled" : ""}>${esc(stepLocked ? "Wait 1 Action" : btnLabel)}</button>`}</div></div>`;
    }

    const forageUsed = ctx.getIntFlag("daily_forage_scouts", 0);
    const forageLeft = Math.max(0, ctx.DAILY_FORAGE_CAP - forageUsed);
    const critter = ctx.getTodayCritter();
    const swapDone = ctx.getFlag("neighbor_swap_done_today", "0") === "1";
    const outsideStage = ctx.getOutsideStage ? ctx.getOutsideStage() : 0;
    const swapPay = ctx.findSwapPayment ? ctx.findSwapPayment("auto") : null;
    const swapLabel = swapDone ? "Swapped" : swapPay ? `Swap (-${swapPay.option.label}, ${ctx.calcCost(2, "scout")}⚡)` : "Swap (Need 2L/Herbs/Ash)";
    const altSwapButtons = !swapDone ? (ctx.FENCE_SWAP_OPTIONS || []).map((opt) => {
      const ok = ctx.findSwapPayment ? !!ctx.findSwapPayment(opt.id) : false;
      if (!ok || (swapPay && swapPay.option.id === opt.id)) return "";
      return `<button class="act-btn secondary compact" data-action="neighbor-swap" data-mode="${esc(opt.id)}">Use ${esc(opt.label)}</button>`;
    }).filter(Boolean).join("") : "";
    const swapCostRow = !swapDone ? `<div class="cost-chip-row">${resChip(leafIcon, `Have: ${leafQty}`)}${resChip(greenIcon, `Have: ${greenQty}`)}</div>` : "";

    html += `<div class="card"><div class="card-head"><div class="card-title-row"><span class="sprite-box">${ctx.getSpriteSvg(critter.sprite_key)}</span><div><h3 class="card-title">Yard Forage &amp; Fence Swap</h3><p class="card-sub"><strong>${esc(critter.name)}:</strong> ${esc(critter.line)}</p></div></div><span class="badge ${forageLeft > 0 ? "green" : "neutral"}">Forage ${forageLeft}/${ctx.DAILY_FORAGE_CAP}</span></div>${swapCostRow}<div class="btn-row"><button class="act-btn primary" data-action="explore-yard" ${forageLeft <= 0 ? "disabled" : ""}>${forageLeft <= 0 ? `Foraged (${ctx.DAILY_FORAGE_CAP}/${ctx.DAILY_FORAGE_CAP})` : `Forage (${ctx.calcCost(2, "scout")}⚡)`}</button><button class="act-btn secondary" data-action="neighbor-swap" data-mode="auto" ${swapDone || !swapPay ? "disabled" : ""}>${esc(swapLabel)}</button></div>${altSwapButtons ? `<div class="u-chip-row u-mt-6">${altSwapButtons}</div>` : ""}</div>`;
    if (outsideStage >= 1) {
      const stageDesc = outsideStage >= 2
        ? "Stage 2: Neighbor's Yard Edge & Deeper Block"
        : "Stage 1: Front Yard Edge & Front Mailboxes";
      html += `
        <div class="card">
          <div class="card-head">
            <div class="card-title-row">
              <span class="sprite-box">${ctx.getSpriteSvg(outsideStage >= 2 ? "critter_rocky" : "critter_felix")}</span>
              <div>
                <h3 class="card-title">Beyond-the-Yard Forage</h3>
                <p class="card-sub">${esc(stageDesc)}</p>
              </div>
            </div>
            <span class="badge blue">Stage ${outsideStage}</span>
          </div>
          <div class="btn-row">
            <button class="act-btn primary compact" data-action="explore-outside" data-stage="1">Stage 1: Mailboxes (${ctx.calcCost(2, "scout")}⚡)</button>
            ${outsideStage >= 2 ? `<button class="act-btn warn compact" data-action="explore-outside" data-stage="2">Stage 2: Neighbor Edge (${ctx.calcCost(2, "scout")}⚡)</button>` : ""}
          </div>
        </div>
      `;
    }
    return html;
  }

  // US-4.40: Explicit remedy labels, cure alert banner & active debuff highlight in Stash
  function renderStashTab() {
    const esc = ctx.esc;
    const rawItems = ctx.qAll("SELECT * FROM inventory WHERE qty > 0 ORDER BY category ASC, name ASC");
    const items = rawItems.slice().sort((a, b) => {
      const rank = (it) => {
        if (it.item_id === "ITEM_YARROW_TEA" || it.item_id === "ITEM_PLANTAIN_TEA") return 0;
        if (it.item_id === "ITEM_WINDOW_PANE" || it.item_id === "ITEM_RASPBERRY_START") return 0;
        const t = JSON.parse(it.tags_json || "{}");
        if (t.catSnack) return 1;
        if (it.category === "Amendment") return 2;
        if (it.category === "Supply") return 3;
        return 4;
      };
      return rank(a) - rank(b) || a.name.localeCompare(b.name);
    });

    const tummyActive = ctx.getFlag("DORA_TUMMY_UPSET", "0") === "1";
    const gigglesCat = ctx.qOne("SELECT name, debuff_turns FROM cats WHERE debuff = 'Catmint Giggles' AND debuff_turns > 0 LIMIT 1");
    const gigglesActive = !!gigglesCat;
    const remedies = ctx.DEBUFF_REMEDIES;
    const brewCost = ctx.calcCost(1, "soil");

    const alertLines = [];
    if (tummyActive) alertLines.push(`<strong>Dora's Upset Tummy (+1⚡ cost):</strong> ${esc(remedies.tummy.shortHint)}`);
    if (gigglesActive) alertLines.push(`<strong>${esc(gigglesCat.name)}'s Catmint Giggles (${gigglesCat.debuff_turns} left):</strong> ${esc(remedies.giggles.shortHint)}`);
    const remedyAlert = alertLines.length
      ? `<div class="remedy-alert-box">${alertLines.join("<br>")}</div>`
      : "";

    let html = `
      <div class="card">
        <div class="card-head">
          <div class="card-title-row">
            <span class="sprite-box">${ctx.getSpriteSvg("item_tea")}</span>
            <div><h3 class="card-title">Doc's Instant Remedies</h3><p class="card-sub">Brew foraged wild herbs into quick teas.</p></div>
          </div>
        </div>
        ${remedyAlert}
        <div class="u-stack-sm">
          <button class="act-btn primary compact ${gigglesActive ? "remedy-needed" : ""}" data-action="craft-tea" data-kind="yarrow">${esc(remedies.giggles.brewLabel)} (-1 Yarrow, ${brewCost}⚡)</button>
          <button class="act-btn primary compact ${tummyActive ? "remedy-needed" : ""}" data-action="craft-tea" data-kind="plantain">${esc(remedies.tummy.brewLabel)} (-1 Plantain, ${brewCost}⚡)</button>
        </div>
      </div>
    `;

    if (!items.length) {
      return html + `<div class="card"><p class="card-sub">Stash empty. Forage in the Yard for leaves and herbs.</p></div>`;
    }

    html += `<div class="card"><h3 class="card-title">Backyard Stash</h3>`;
    for (const it of items) {
      const tags = JSON.parse(it.tags_json || "{}");
      const tagBadges = [];
      if (tags.cultivated) tagBadges.push(`<span class="badge green">Cultivated</span>`);
      if (tags.wild) tagBadges.push(`<span class="badge amber">Wild</span>`);
      if (tags.forageOnly) tagBadges.push(`<span class="badge neutral">Forage</span>`);
      if (tags.mulchSource) tagBadges.push(`<span class="badge blue">Mulch</span>`);
      if (tags.tool) tagBadges.push(`<span class="badge green">Tool</span>`);
      if (tags.upgrade) tagBadges.push(`<span class="badge blue">Upgrade</span>`);

      const isYarrowTea = it.item_id === "ITEM_YARROW_TEA";
      const isPlantainTea = it.item_id === "ITEM_PLANTAIN_TEA";
      const isWindowPane = it.item_id === "ITEM_WINDOW_PANE";
      const isBerryStart = it.item_id === "ITEM_RASPBERRY_START";
      const isRemedyNeeded = (isYarrowTea && gigglesActive) || (isPlantainTea && tummyActive);
      const canUse = isYarrowTea || isPlantainTea || isWindowPane || isBerryStart || tags.catSnack;
      const useLabel = isWindowPane ? "Upgrade Bed"
        : isBerryStart ? "Plant in Berry Patch"
        : isYarrowTea ? remedies.giggles.useLabel
        : isPlantainTea ? remedies.tummy.useLabel
        : `Eat (+${tags.snackStamina || 2}⚡)`;
      const actionAttr = isWindowPane
        ? `data-action="open-window-upgrade" data-spotlight="window-pane-btn"`
        : `data-action="use-stash-item" data-item-id="${esc(it.item_id)}"`;

      html += `
        <div class="stash-row ${isRemedyNeeded ? "remedy-row-active" : ""}">
          <div class="u-media-row-tight u-min-w0">
            <span class="sprite-box sm">${ctx.getSpriteSvg(it.sprite_key)}</span>
            <div class="u-min-w0">
              <strong>${esc(it.name)}</strong> <span class="badge neutral">x${it.qty}</span>
              <div class="u-chip-row u-mt-2">${tagBadges.join("")}</div>
            </div>
          </div>
          ${canUse ? `<button class="act-btn ${isRemedyNeeded || isWindowPane || isBerryStart ? "primary" : "secondary"} compact" ${actionAttr}>${esc(useLabel)}</button>` : ""}
        </div>
      `;
    }
    html += `</div>`;
    return html;
  }

  function renderBottomDock(g) {
    const esc = ctx.esc;
    const activeCatId = ctx.getActiveCatId();
    const activeTab = ctx.getActiveTab();
    const cats = ctx.qAll("SELECT * FROM cats ORDER BY rowid ASC");
    const unlockedCats = cats.filter((c) => c.unlocked === 1);
    const activeCat = ctx.getActiveCat();
    const kCap = ctx.getIntFlag("kibble_cap", 0);
    const kRem = Math.max(0, kCap - ctx.getIntFlag("kibble_used", 0));
    const showTutorial = g.showPulse;

    const allSpentAtLeast4 = unlockedCats.length > 0 && unlockedCats.every((c) => (c.max_stamina - c.stamina) >= 4);
    const activeExhausted = !!(activeCat && activeCat.stamina <= 0);
    const mustSwitchForColdFrame = (g.targetAction === "build_cold_frame" && activeCatId === "CAT_DORA");
    const readyBackupCatIds = new Set(
      activeExhausted ? unlockedCats.filter((c) => c.stamina >= 1 && c.cat_id !== activeCatId).map((c) => c.cat_id) : []
    );
    const optimalKibble = showTutorial && kRem > 0 && allSpentAtLeast4 && readyBackupCatIds.size === 0;
    const readySkill = !!ctx.qOne("SELECT skill_id FROM crew_skills WHERE status = 'READY_TO_UNLOCK' LIMIT 1");
    const eodReady = ctx.isDayReadyForWetFood();

    const catButtons = cats.map((c) => {
      const tummy = c.cat_id === "CAT_DORA" && ctx.getFlag("DORA_TUMMY_UPSET", "0") === "1";
      let debuffChip = "";
      if (tummy) {
        debuffChip = `<span class="cat-debuff-chip" role="button" tabindex="0" data-action="show-debuff-hint" data-cat-id="${esc(c.cat_id)}" data-debuff="tummy" title="Tap for cure hint">Tummy ?</span>`;
      } else if (c.debuff) {
        debuffChip = `<span class="cat-debuff-chip amber" role="button" tabindex="0" data-action="show-debuff-hint" data-cat-id="${esc(c.cat_id)}" data-debuff="giggles" title="Tap for cure hint">Giggles ${c.debuff_turns} ?</span>`;
      }
      const needSwitchPulse = c.unlocked === 1 && c.cat_id !== activeCatId && (
        readyBackupCatIds.has(c.cat_id) || (mustSwitchForColdFrame && c.cat_id === "CAT_TREEGLE")
      );
      return `
        <button class="cat-btn ${c.cat_id === activeCatId ? "active" : ""} ${c.unlocked ? "" : "locked"} ${needSwitchPulse ? "pulse-target" : ""}" data-action="select-cat" data-cat-id="${esc(c.cat_id)}">
          <span class="cat-name">${esc(c.name)}</span>
          <span class="cat-stat">${c.unlocked ? `${c.stamina}/${c.max_stamina}⚡` : "Locked"}</span>
          ${debuffChip}
        </button>
      `;
    }).join("");

    const tabPulse = (tab) => (showTutorial && g.targetTab === tab && activeTab !== tab) ? "pulse-target" : "";
    const dock = document.getElementById("bottom-dock");
    if (!dock) return;
    dock.innerHTML = `
      <div class="dock-inner">
        ${g.text ? `<div class="guided-strip"><span>${esc(g.text)}</span></div>` : ""}
        <div class="cat-bar">${catButtons}</div>
        <div class="nav-action-row">
          <button class="tab-btn ${activeTab === "yard" ? "active" : ""} ${tabPulse("yard")}" data-action="switch-tab" data-tab="yard">Yard</button>
          <button class="tab-btn ${activeTab === "plots" ? "active" : ""} ${tabPulse("plots")}" data-action="switch-tab" data-tab="plots">Plots</button>
          <button class="tab-btn ${activeTab === "stash" ? "active" : ""}" data-action="switch-tab" data-tab="stash">Stash</button>
          <button class="tab-btn ${activeTab === "crew" ? "active" : ""} ${tabPulse("crew")}" data-action="switch-tab" data-tab="crew">Crew${readySkill ? '<span class="tab-dot"></span>' : ""}</button>
        </div>
        <div class="day-controls">
          <button class="kibble-btn ${optimalKibble ? "optimal pulse-target" : ""}" data-action="eat-kibble" ${kRem <= 0 ? "disabled" : ""}>
            ${kCap <= 0 ? "Kibble (Day 5)" : optimalKibble ? `Graze Kibble (${kRem}/${kCap})` : `Kibble (${kRem}/${kCap})`}
          </button>
          <button class="sleep-btn ${eodReady ? "ready-glow" : ""}" data-action="serve-wet-food">Wet Food (End Day)</button>
        </div>
      </div>
    `;
  }

  window.PURR_UI_TABS_YARD = {
    init(c) { ctx = c; },
    renderEodReadyBanner,
    renderTopHud,
    renderYardTab,
    renderStashTab,
    renderBottomDock
  };
})();
