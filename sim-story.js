// Purr-maculture v6.2.0-c2a-spring-mvp - DOM-Free Story Expansion, Berry Patch & Swap Simulation
// Zero DOM calls, zero em/en dashes. Safe for headless Node soak tests.
(function () {
  "use strict";

  let ctx = null;

  const CHIPPY_CAT_ORDER = ["CAT_TREEGLE", "CAT_DORA", "CAT_HOPE", "CAT_DOC"];

  function getExpansion() {
    return ctx && ctx.getStoryExpansion ? ctx.getStoryExpansion() : null;
  }

  function isFlagOn(key) {
    return ctx.getFlag(key, "0") === "1";
  }

  function hasRequiredFlags(ev) {
    if (!ev || !ev.reqFlags) return true;
    return ev.reqFlags.every((fk) => isFlagOn(fk));
  }

  function findNextStoryForTrigger(triggerType, opts = {}) {
    const exp = getExpansion();
    if (!exp) return null;
    const day = ctx.getIntFlag("day", 1);
    const totalDay = ctx.getIntFlag("total_day", 1);
    const season = ctx.getFlag("season", "Spring");
    const year = ctx.getIntFlag("year", 1);
    const stage = opts.stage || 1;
    const evs = exp.events || {};

    if (triggerType === "YARD_FORAGE") {
      // Pity checks first so guaranteed beats never slip past window
      if (!isFlagOn("STORY_DONE_SB_01") && day >= 5) return evs.SB_01;
      if (!isFlagOn("STORY_DONE_SB_04") && day >= 3) return evs.SB_04;
      if (!isFlagOn("STORY_DONE_SB_03B") && isFlagOn("FLAG_SB03B_ELIGIBLE") && day >= 6) return evs.SB_03B;
      if (!isFlagOn("STORY_DONE_SB_02") && isFlagOn("FLAG_CRABAPPLE_DISCOVERED") && day >= 8) return evs.SB_02;

      if (season === "Spring" && year === 1) {
        if (!isFlagOn("STORY_DONE_SB_01") && day >= 1 && day <= 5 && Math.random() < 0.45) return evs.SB_01;
        if (!isFlagOn("STORY_DONE_SB_04") && day >= 2 && day <= 3 && Math.random() < 0.55) return evs.SB_04;
        if (!isFlagOn("STORY_DONE_SB_03B") && isFlagOn("FLAG_SB03B_ELIGIBLE") && Math.random() < 0.45) return evs.SB_03B;
        if (!isFlagOn("STORY_DONE_SB_02") && isFlagOn("FLAG_CRABAPPLE_DISCOVERED") && day >= 7 && Math.random() < 0.55) return evs.SB_02;
      }

      // BUG-16: MS-01 Chippy max 1 natural visit per day, strictly matching active exploring cat
      if (year === 1 && (totalDay >= 2 || isFlagOn("STORY_DONE_SB_01"))) {
        const lastChippyDay = ctx.getIntFlag("chippy_last_visit_day", 0);
        if (lastChippyDay < totalDay) {
          const activeCat = ctx.getActiveCat();
          const cid = activeCat ? activeCat.cat_id : "";
          const ch = (cid && CHIPPY_CAT_ORDER.includes(cid) && exp.chippyEncounters) ? exp.chippyEncounters[cid] : null;
          if (ch && !isFlagOn(ch.flagKey)) {
            const catRow = ctx.qOne("SELECT unlocked FROM cats WHERE cat_id = ?", [cid]);
            if (catRow && catRow.unlocked === 1 && Math.random() < 0.30) {
              ctx.setFlag("chippy_last_visit_day", String(totalDay));
              return ch;
            }
          }
        }
      }
      return null;
    }

    if (triggerType === "OUTSIDE_FORAGE") {
      if (stage >= 2 && !isFlagOn("STORY_DONE_SB_05") && isFlagOn("FLAG_STAGE2_OPEN")) return evs.SB_05;
      if (stage >= 1 && !isFlagOn("STORY_DONE_SB_03") && isFlagOn("FLAG_CRABAPPLE_DISCOVERED")) return evs.SB_03;
      return null;
    }

    if (triggerType === "MORNING") {
      if (season !== "Spring" || year !== 1) return null;
      const wx = ctx.getFlag("weather_key", "");
      if (!isFlagOn("STORY_DONE_SB_04B") && day >= 2 && day <= 5 && (wx === "FROST_RISK" || day === 3)) {
        return evs.SB_04B;
      }
      if (!isFlagOn("STORY_DONE_SB_04C") && day >= 5 && day <= 6 && (wx !== "FROST_RISK" || day === 6)) {
        return evs.SB_04C;
      }
      return null;
    }
    return null;
  }

  function findStoryById(storyId) {
    const exp = getExpansion();
    if (!exp) return null;
    if (exp.events && exp.events[storyId]) return exp.events[storyId];
    for (const ch of Object.values(exp.chippyEncounters || {})) {
      if (ch.id === storyId || ch.flagKey === storyId || ch.catId === storyId) return ch;
    }
    return null;
  }

  function resolveStoryChoice(storyId, choiceId) {
    const ev = findStoryById(storyId);
    if (!ev) return { ok: false, reason: "Unknown story event." };
    const ch = (ev.choices || []).find((x) => x.choice_id === choiceId) || (ev.choices && ev.choices[0]);
    if (!ch) return { ok: false, reason: "Unknown story choice." };

    const doneKey = ev.flagDone || ev.flagKey;
    ctx.withTx(() => {
      if (doneKey) ctx.setFlag(doneKey, "1");
      for (const [k, v] of Object.entries(ch.setFlags || {})) {
        ctx.setFlag(k, v);
      }
      for (const [itemId, qty] of Object.entries(ch.giveItems || {})) {
        ctx.addItemQty(itemId, qty);
      }
      if (ch.setFlags && ch.setFlags.FLAG_BERRY_PATCH_OPEN === "1") {
        ensureBerryPatchRow();
      }
      ctx.awardXp(ch.xpKey || "story_gate", "SKILL_YARD_PATTERNS");
      ctx.addLog("Story", ev.title, ch.outcome || "");
    });

    if (ctx.triggerHaptic) ctx.triggerHaptic(16);
    if (ctx.saveDb) ctx.saveDb();
    return { ok: true, event: ev, choice: ch };
  }

  function getOutsideStage() {
    if (isFlagOn("FLAG_STAGE2_OPEN")) return 2;
    if (isFlagOn("FLAG_CRABAPPLE_DISCOVERED") || isFlagOn("FLAG_STAGE1_OPEN")) return 1;
    return 0;
  }

  function exploreOutside(stageReq) {
    const maxStage = getOutsideStage();
    if (maxStage < 1) {
      if (ctx.showToast) ctx.showToast("Discover the Crabapple Lookout first via Yard Forage!", "warn");
      return { ok: false };
    }
    const stage = stageReq ? Math.min(stageReq, maxStage) : maxStage;
    const forced = findNextStoryForTrigger("OUTSIDE_FORAGE", { stage });
    if (forced) {
      if (ctx.openStoryEvent) ctx.openStoryEvent(forced.id);
      return { ok: true, story: forced };
    }
    if (!ctx.spendStamina(2, "scout", false, "Beyond-the-Yard Forage")) return { ok: false };
    const leavesQty = stage >= 2 ? 4 : 3;
    ctx.withTx(() => {
      ctx.addItemQty("ITEM_LEAVES", leavesQty);
      if (stage >= 2) ctx.addItemQty("ITEM_COMPOST_GREENS", 1);
      ctx.awardXp("forage", "SKILL_ROOT_HANDLING");
      ctx.addLog("Outside Forage", stage >= 2 ? "Deeper Neighborhood Walk" : "Front Edge Walk",
        `Gathered +${leavesQty} Dry Leaves along the sidewalk edge.`);
    });
    if (ctx.triggerHaptic) ctx.triggerHaptic(14);
    if (ctx.showToast) ctx.showToast(`Outside Forage: +${leavesQty} Dry Leaves${stage >= 2 ? ", +1 Greens" : ""}`);
    if (ctx.renderAll) ctx.renderAll();
    if (ctx.saveDb) ctx.saveDb();
    return { ok: true, story: null, leaves: leavesQty };
  }

  // US-3.23: Dedicated Perennial Berry Patch (outside rotating annual beds)
  function ensureBerryPatchRow() {
    const row = ctx.qOne("SELECT patch_id FROM berry_patch WHERE patch_id = 'PATCH_MAIN'");
    if (!row) {
      ctx.execSql(
        "INSERT INTO berry_patch (patch_id, crop_id, planted_year, planted_day, stage, ready_qty, last_harvest_year) VALUES ('PATCH_MAIN', '', 0, 0, 'OPEN', 0, 0)"
      );
    }
  }

  function getBerryPatchState() {
    if (!isFlagOn("FLAG_BERRY_PATCH_OPEN") && ctx.getItemQty("ITEM_RASPBERRY_START") < 1) {
      const r = ctx.qOne("SELECT * FROM berry_patch WHERE patch_id = 'PATCH_MAIN'");
      if (!r || !r.crop_id) return null;
    }
    ensureBerryPatchRow();
    return ctx.qOne("SELECT * FROM berry_patch WHERE patch_id = 'PATCH_MAIN'");
  }

  function plantBerryStart() {
    if (ctx.getItemQty("ITEM_RASPBERRY_START") < 1) {
      if (ctx.showToast) ctx.showToast("Need a Bare Raspberry Cane Start first.", "warn");
      return false;
    }
    const cur = getBerryPatchState();
    if (cur && cur.crop_id) {
      if (ctx.showToast) ctx.showToast("Raspberry cane is already planted in the Berry Patch.", "warn");
      return false;
    }
    if (!ctx.spendStamina(2, "scout", false, "Planting Berry Patch")) return false;
    const year = ctx.getIntFlag("year", 1);
    const totalDay = ctx.getIntFlag("total_day", 1);
    ctx.withTx(() => {
      ctx.setFlag("FLAG_BERRY_PATCH_OPEN", "1");
      ensureBerryPatchRow();
      ctx.addItemQty("ITEM_RASPBERRY_START", -1);
      ctx.execSql(
        "UPDATE berry_patch SET crop_id = 'CROP_RASPBERRY', planted_year = ?, planted_day = ?, stage = 'ESTABLISHING', ready_qty = 0, last_harvest_year = 0 WHERE patch_id = 'PATCH_MAIN'",
        [year, totalDay]
      );
      ctx.awardXp("plant", "SKILL_ROOT_HANDLING");
      ctx.addLog("Berry Patch", "Planted Raspberry Cane", "Year 1 builds strong perennial roots (0 fruit). Summer harvests begin in Year 2+!");
    });
    if (ctx.triggerHaptic) ctx.triggerHaptic(16);
    if (ctx.showToast) ctx.showToast("Planted Raspberry Cane! Establishing roots in Year 1 (fruit starts Year 2 Summer).");
    if (ctx.renderAll) ctx.renderAll();
    if (ctx.saveDb) ctx.saveDb();
    return true;
  }

  function tickBerryPatchOvernight(nextSeason, nextYear) {
    const row = ctx.qOne("SELECT * FROM berry_patch WHERE patch_id = 'PATCH_MAIN'");
    if (!row || !row.crop_id) return null;
    if (nextYear <= row.planted_year) {
      // Year 1 strictly root establishment with 0 fruit
      if (row.stage !== "ESTABLISHING" || row.ready_qty !== 0) {
        ctx.execSql("UPDATE berry_patch SET stage = 'ESTABLISHING', ready_qty = 0 WHERE patch_id = 'PATCH_MAIN'");
      }
      return null;
    }
    if (nextSeason === "Summer") {
      if (row.last_harvest_year < nextYear && row.ready_qty === 0) {
        ctx.execSql("UPDATE berry_patch SET stage = 'FRUITING', ready_qty = 3 WHERE patch_id = 'PATCH_MAIN'");
        return "Perennial Berry Patch: Summer raspberries are ripe (+3 to harvest)!";
      }
    } else {
      if (row.stage !== "DORMANT" && row.ready_qty === 0) {
        ctx.execSql("UPDATE berry_patch SET stage = 'DORMANT' WHERE patch_id = 'PATCH_MAIN'");
      }
    }
    return null;
  }

  function harvestBerryPatch() {
    const row = ctx.qOne("SELECT * FROM berry_patch WHERE patch_id = 'PATCH_MAIN'");
    if (!row || !row.crop_id || row.ready_qty <= 0) {
      if (ctx.showToast) ctx.showToast("No ripe berries yet. Year 1 builds roots; summer fruit begins Year 2+.", "warn");
      return false;
    }
    if (!ctx.spendStamina(1, "scout", false, "Harvesting Raspberries")) return false;
    const year = ctx.getIntFlag("year", 1);
    const qty = row.ready_qty;
    ctx.withTx(() => {
      ctx.addItemQty("ITEM_RASPBERRY", qty);
      ctx.execSql("UPDATE berry_patch SET ready_qty = 0, last_harvest_year = ?, stage = 'RESTING' WHERE patch_id = 'PATCH_MAIN'", [year]);
      ctx.awardXp("harvest", "SKILL_ROOT_HANDLING");
      ctx.addLog("Berry Patch", "Harvested Summer Raspberries", `Picked +${qty} Fresh Raspberries from your established perennial canes!`);
    });
    if (ctx.triggerHaptic) ctx.triggerHaptic([14, 24, 18]);
    if (ctx.showToast) ctx.showToast(`Harvested +${qty} Fresh Raspberries!`);
    if (ctx.renderAll) ctx.renderAll();
    if (ctx.saveDb) ctx.saveDb();
    return true;
  }

  // US-3.22: Flexible Fence Swap trade option resolver
  function findSwapPayment(preferredMode = "auto") {
    const opts = ctx.FENCE_SWAP_OPTIONS || [];
    if (preferredMode && preferredMode !== "auto") {
      const exact = opts.find((o) => o.id === preferredMode);
      if (exact) {
        const matchItem = exact.itemIds.find((id) => ctx.getItemQty(id) >= exact.qty);
        if (matchItem) return { option: exact, itemId: matchItem, qty: exact.qty };
      }
      return null;
    }
    for (const opt of opts) {
      const matchItem = opt.itemIds.find((id) => ctx.getItemQty(id) >= opt.qty);
      if (matchItem) return { option: opt, itemId: matchItem, qty: opt.qty };
    }
    return null;
  }

  function handleMorningStoryTick() {
    const ev = findNextStoryForTrigger("MORNING");
    if (ev && ctx.openStoryEvent) {
      ctx.openStoryEvent(ev.id);
      return ev;
    }
    return null;
  }

  window.PURR_SIM_STORY = {
    init(c) { ctx = c; },
    isFlagOn,
    hasRequiredFlags,
    findNextStoryForTrigger,
    findStoryById,
    resolveStoryChoice,
    getOutsideStage,
    exploreOutside,
    ensureBerryPatchRow,
    getBerryPatchState,
    plantBerryStart,
    tickBerryPatchOvernight,
    harvestBerryPatch,
    findSwapPayment,
    handleMorningStoryTick
  };
})();
