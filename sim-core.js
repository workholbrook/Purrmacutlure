// Purr-maculture v6.2.0-c2a-spring-mvp - Core Simulation Helpers (ZERO DOM calls)
// Zero em dashes, zero en dashes, inventory/cat/soil/XP/skill/guidance math
(function () {
  "use strict";

  let ctx = null;

  const COMPOST_GREEN_IDS = [
    "ITEM_COMPOST_GREENS", "ITEM_CLOVER", "ITEM_DANDELION", "ITEM_CHICKWEED",
    "ITEM_PLANTAIN", "ITEM_YARROW", "ITEM_KALE", "ITEM_DAIKON", "ITEM_PURSLANE", "ITEM_BURDOCK"
  ];

  function getItemQty(itemId) {
    const r = ctx.qOne("SELECT qty FROM inventory WHERE item_id = ?", [itemId]);
    return r ? r.qty : 0;
  }

  function addItemQty(itemId, delta) {
    const cur = ctx.qOne("SELECT qty FROM inventory WHERE item_id = ?", [itemId]);
    if (!cur) {
      ctx.execSql(
        "INSERT INTO inventory (item_id, name, category, qty, sprite_key, tags_json, desc_text) VALUES (?, ?, 'Supply', ?, 'item_leaves', '{}', '')",
        [itemId, ctx.formatItemName(itemId), Math.max(0, delta)]
      );
      return;
    }
    ctx.execSql("UPDATE inventory SET qty = MAX(0, qty + ?) WHERE item_id = ?", [delta, itemId]);
  }

  function findAvailableGreen() {
    for (const id of COMPOST_GREEN_IDS) if (getItemQty(id) > 0) return id;
    return null;
  }

  function getActiveCat() {
    let cat = ctx.qOne("SELECT * FROM cats WHERE cat_id = ? AND unlocked = 1", [ctx.getActiveCatId()]);
    if (!cat) {
      cat = ctx.qOne("SELECT * FROM cats WHERE unlocked = 1 ORDER BY rowid ASC LIMIT 1");
      if (cat) ctx.setActiveCatId(cat.cat_id);
    }
    return cat;
  }

  function calcCostForCat(cat, baseCost, domain) {
    if (!cat) return baseCost;
    let cost = baseCost;
    if (domain && cat.domain === domain) cost = Math.max(1, cost - (cat.specialty_discount || 1));
    if (cat.cat_id === "CAT_DORA" && ctx.getFlag("DORA_TUMMY_UPSET", "0") === "1") cost += 1;
    return cost;
  }

  function calcCost(baseCost, domain) {
    return calcCostForCat(getActiveCat(), baseCost, domain);
  }

  function getEffectiveSpotSoil(plot, slot) {
    const floor = Math.max(ctx.GLOBAL_MIN_CLAY_PCT, ctx.roundInt(plot.clay_floor || 22));
    return {
      n: ctx.clamp(ctx.roundInt((plot.n || 0) + (slot.spot_n_mod || 0)), 0, 100),
      p: ctx.clamp(ctx.roundInt((plot.p || 0) + (slot.spot_p_mod || 0)), 0, 100),
      k: ctx.clamp(ctx.roundInt((plot.k || 0) + (slot.spot_k_mod || 0)), 0, 100),
      water: ctx.clamp(ctx.roundInt((plot.water || 0) + (slot.spot_water_mod || 0)), 0, 100),
      clay: ctx.clamp(ctx.roundInt((plot.clay || 0) + (slot.spot_clay_mod || 0)), floor, 100)
    };
  }

  function isPlotCrowded(slots) {
    return slots.some((s) => {
      if (s.slot_type !== "COMPANION" || s.crop_id === "CROP_EMPTY" || s.crop_id === "CROP_WEEDY") return false;
      const c = ctx.H.getPlantById(s.crop_id);
      if (!c || ctx.H.isSlotExhausted(c, s)) return false;
      return c.slot_type === "PRIMARY";
    });
  }

  function hasActiveSkill(skillId) {
    const row = ctx.qOne("SELECT status FROM crew_skills WHERE skill_id = ?", [skillId]);
    return !!(row && (row.status === "UNLOCKED" || row.status === "LEARNING" || row.status === "MASTERED"));
  }

  function bumpActionSeq(isBiocharAction = false) {
    ctx.setFlag("action_seq", ctx.getIntFlag("action_seq", 0) + 1);
    if (isBiocharAction) return;
    const stage = ctx.getIntFlag("biochar_stage", 0);
    if (stage !== 1 && stage !== 2) return;
    const acts = ctx.getIntFlag("biochar_stage_actions", 0) + 1;
    ctx.setFlag("biochar_stage_actions", acts);
    const nextStepLabel = stage === 1 ? "Tend Airflow" : "Quench";
    if (acts === 2) {
      ctx.showToast(`Biochar ready: ${nextStepLabel} at Fire Pit.`, "warn");
    } else if (acts === 4) {
      ctx.showToast(`Urgent: ${nextStepLabel} Biochar next or coals burn out!`, "error");
    } else if (acts >= 5) {
      ctx.setFlag("biochar_stage", "0");
      ctx.setFlag("biochar_stage_actions", "0");
      ctx.addLog("Fire Pit", "Biochar Burned Out", "5 untended actions burned the coals to dust. Fuel lost; retry allowed with spare leaves.");
      ctx.showToast("Biochar burned out (5 actions). Retry with 2 Leaves.", "error");
    }
  }

  function spendStamina(baseCost, domain, isBiocharAction = false, actionLabel = "") {
    const cat = getActiveCat();
    const cost = calcCost(baseCost, domain);
    if (!cat || cat.stamina < cost) {
      const preferredCatId = (ctx.DOMAIN_PREFERRED_CAT && ctx.DOMAIN_PREFERRED_CAT[domain]) || "";
      ctx.triggerHaptic([12, 20, 12]);
      ctx.openOutOfEnergyModal({ actionLabel: actionLabel || "this action", baseCost, domain, preferredCatId });
      return false;
    }

    if (cat.debuff === "Catmint Giggles" && cat.debuff_turns > 0 && Math.random() < 0.25) {
      ctx.execSql("UPDATE cats SET stamina = MAX(0, stamina - 1), debuff_turns = MAX(0, debuff_turns - 1) WHERE cat_id = ?", [cat.cat_id]);
      if (cat.debuff_turns - 1 <= 0) ctx.execSql("UPDATE cats SET debuff = '' WHERE cat_id = ?", [cat.cat_id]);
      ctx.showToast(`${cat.name} had Catmint Giggles (-1⚡). Brew & sip Yarrow Tea in Stash!`, "warn");
      ctx.triggerHaptic([10, 18, 10]);
      bumpActionSeq(isBiocharAction);
      ctx.renderAll();
      ctx.saveDb();
      return false;
    }

    ctx.execSql("UPDATE cats SET stamina = MAX(0, stamina - ?) WHERE cat_id = ?", [cost, cat.cat_id]);
    if (cat.debuff_turns > 0) {
      const nextTurns = Math.max(0, cat.debuff_turns - 1);
      ctx.execSql(
        "UPDATE cats SET debuff_turns = ?, debuff = CASE WHEN ? = 0 THEN '' ELSE debuff END WHERE cat_id = ?",
        [nextTurns, nextTurns, cat.cat_id]
      );
    }
    bumpActionSeq(isBiocharAction);
    return true;
  }

  function awardXp(xpKey, bonusSkillId = null) {
    const amt = (ctx.SPRING.xpConfig.actionXp && ctx.SPRING.xpConfig.actionXp[xpKey]) || 2;
    const season = ctx.getFlag("season", "Spring");
    const year = ctx.getIntFlag("year", 1);
    const curXp = ctx.getIntFlag("crew_xp", 0) + amt;
    ctx.setFlag("crew_xp", curXp);
    ctx.bumpDailyStat("xp", amt);

    let earnedPointTree = null;
    const bucketId = (ctx.SPRING.xpConfig.xpBucketMap && ctx.SPRING.xpConfig.xpBucketMap[xpKey]) || "BUCKET_OBSERVE";
    const bRow = ctx.qOne("SELECT * FROM skill_buckets WHERE bucket_id = ?", [bucketId]);
    if (bRow) {
      const nextBxp = (bRow.xp || 0) + amt;
      const nextBlvl = ctx.calcBucketLevel(nextBxp);
      const oldPts = bRow.points_earned || 0;
      const nextPts = Math.max(oldPts, nextBlvl - 1);
      ctx.execSql("UPDATE skill_buckets SET xp = ?, level = ?, points_earned = ? WHERE bucket_id = ?",
        [nextBxp, nextBlvl, nextPts, bucketId]);
      if (nextPts > oldPts) {
        const bDef = ctx.SPRING.skillBuckets.find((b) => b.bucket_id === bucketId);
        earnedPointTree = bDef ? bDef.name : bucketId;
        ctx.showToast(`+1 ${bDef ? bDef.cat_name : "Crew"} Skill Point! Check Crew tab.`);
      }
    }

    const oldLvl = ctx.getIntFlag("crew_xp_level", 1);
    const nextLvl = ctx.calcCrewLevel(curXp, season, year);
    ctx.setFlag("crew_xp_level", nextLvl);
    if (nextLvl > oldLvl) ctx.showToast(`Crew Level ${nextLvl}!`);

    if (bonusSkillId) {
      const sk = ctx.SPRING.skillCatalog.find((s) => s.skill_id === bonusSkillId);
      const row = ctx.qOne("SELECT * FROM crew_skills WHERE skill_id = ?", [bonusSkillId]);
      if (sk && row && (row.status === "UNLOCKED" || row.status === "LEARNING")) {
        const capXp = (season === "Spring" && year === 1) ? sk.xp_to_learning : sk.xp_to_mastered;
        const nextSx = Math.min(capXp, (row.skill_xp || 0) + amt);
        let nextStatus = row.status;
        if (row.status === "UNLOCKED" && nextSx >= sk.xp_to_learning) nextStatus = "LEARNING";
        else if (row.status === "LEARNING" && nextSx >= sk.xp_to_mastered && !(season === "Spring" && year === 1)) {
          nextStatus = "MASTERED";
        }
        ctx.execSql("UPDATE crew_skills SET skill_xp = ?, status = ? WHERE skill_id = ?", [nextSx, nextStatus, sk.skill_id]);
      }
    }

    ctx.syncReadySkillStates();
    if (ctx.getFlag("seen_unlock_skill_points", "0") !== "1") {
      const hasReady = !!ctx.qOne("SELECT skill_id FROM crew_skills WHERE status = 'READY_TO_UNLOCK' LIMIT 1");
      if (earnedPointTree || hasReady) {
        if (ctx.enqueueUnlockModal) ctx.enqueueUnlockModal("skill_points");
        else if (ctx.maybeOpenUnlockModal) ctx.maybeOpenUnlockModal("skill_points");
      }
    }
    return earnedPointTree;
  }

  function unlockSkill(skillId) {
    const row = ctx.qOne("SELECT * FROM crew_skills WHERE skill_id = ?", [skillId]);
    const def = ctx.SPRING.skillCatalog.find((s) => s.skill_id === skillId);
    if (!row || !def || row.status !== "READY_TO_UNLOCK") return false;
    const bRow = ctx.qOne("SELECT * FROM skill_buckets WHERE bucket_id = ?", [def.bucket_id]);
    const cost = def.point_cost || 1;
    if (!bRow || ((bRow.points_earned || 0) - (bRow.points_spent || 0)) < cost) {
      ctx.showToast("Need a skill point in this tree first.", "warn");
      return false;
    }

    const catRow = ctx.qOne("SELECT * FROM cats WHERE cat_id = ?", [def.cat_id]);
    ctx.withTx(() => {
      ctx.execSql("UPDATE skill_buckets SET points_spent = points_spent + ? WHERE bucket_id = ?", [cost, def.bucket_id]);
      ctx.execSql("UPDATE crew_skills SET status = 'UNLOCKED', unlocked_day = ? WHERE skill_id = ?",
        [ctx.getIntFlag("total_day", 1), skillId]);
      if (catRow) {
        const nextMax = ctx.clamp((catRow.max_stamina || 6) + 2, 6, ctx.MAX_CAT_STAMINA_CAP);
        const nextStam = Math.min(nextMax, (catRow.stamina || 0) + 2);
        ctx.execSql("UPDATE cats SET max_stamina = ?, stamina = ? WHERE cat_id = ?", [nextMax, nextStam, def.cat_id]);
      }
      ctx.syncReadySkillStates();
      ctx.addLog("Skill", `Unlocked: ${def.name}`, `${def.desc}`);
    });
    ctx.triggerHaptic([16, 28, 22]);
    ctx.showToast(`Unlocked ${def.name}! ${catRow ? catRow.name : "Cat"} +2 Max Energy!`);
    ctx.renderAll();
    ctx.saveDb();
    return true;
  }

  function triggerDiscoveryRoll(source) {
    const dailyUsed = ctx.getIntFlag("daily_discovery_rolls", 0);
    const dailyCap = ctx.PLANT_PACK.discoveryConfig.dailyRollCap || 3;
    if (dailyUsed >= dailyCap) return { foundNew: false, cappedToday: true };
    ctx.setFlag("daily_discovery_rolls", dailyUsed + 1);
    const unlockedIds = ctx.qAll("SELECT crop_id FROM discovered_plants").map((r) => r.crop_id);
    const res = ctx.H.rollDiscovery({
      source,
      season: ctx.getFlag("season", "Spring"),
      year: ctx.getIntFlag("year", 1),
      unlockedPlantIds: unlockedIds,
      rollsSinceNewUnlock: ctx.getIntFlag("rolls_since_new_unlock", 0)
    });
    ctx.setFlag("rolls_since_new_unlock", res.nextRollsSinceNew);

    if (res.foundNew && res.plant) {
      ctx.execSql("INSERT OR IGNORE INTO discovered_plants (crop_id, unlocked_day, source) VALUES (?, ?, ?)",
        [res.plant.crop_id, ctx.getIntFlag("total_day", 1), source]);
      if (res.plant.seed_item_id) addItemQty(res.plant.seed_item_id, 2);
      else if (res.plant.yield_item_id) addItemQty(res.plant.yield_item_id, 2);
      ctx.bumpDailyStat("discovered", 1);
      awardXp("discovery");
      ctx.addLog("Discovery", `Found ${res.plant.name}!`, `${res.plant.edu_note} (+2 added to Stash).`);
      ctx.showToast(`Found ${res.plant.label}! (+2 Stash)`);
    } else if (res.poolExhausted) {
      ctx.showToast(`All ${ctx.getFlag("season", "Spring")} plants found!`);
    }
    return res;
  }

  function isDayReadyForWetFood() {
    if (ctx.getFlag("pending_gate_id", "")) return false;
    if (ctx.getFlag("feeder_checked_today", "0") !== "1") return false;
    if (ctx.getFlag("GARDEN_CLEARED", "0") !== "1") return false;
    if (ctx.getFlag("compost_ready", "0") === "1") return false;
    const bioStage = ctx.getIntFlag("biochar_stage", 0);
    if (bioStage === 1 || bioStage === 2) return false;

    const unlockedCats = ctx.qAll("SELECT * FROM cats WHERE unlocked = 1");
    const crewExhausted = unlockedCats.length > 0 && unlockedCats.every((c) => c.stamina <= 1);
    const kRem = Math.max(0, ctx.getIntFlag("kibble_cap", 0) - ctx.getIntFlag("kibble_used", 0));
    if (crewExhausted && kRem === 0) return true;

    const unlockedPlots = ctx.qAll("SELECT * FROM plots WHERE unlocked = 1");
    if (!unlockedPlots.length || !unlockedPlots.every((p) => p.tested_today === 1)) return false;

    const remCount = ctx.qOne("SELECT COUNT(*) AS c FROM plot_plants pp JOIN plots p ON p.plot_id = pp.plot_id WHERE p.unlocked = 1 AND pp.remnant_id != ''").c;
    if (remCount > 0) return false;

    const allPlanted = unlockedPlots.every((p) =>
      ctx.qOne("SELECT COUNT(*) AS c FROM plot_plants WHERE plot_id = ? AND crop_id NOT IN ('CROP_EMPTY','CROP_WEEDY')", [p.plot_id]).c > 0
    );
    if (!allPlanted) return false;

    return ctx.getFlag("compost_curing", "0") === "1"
      || ctx.getFlag("COMPOST_FIXED", "0") !== "1"
      || getItemQty("ITEM_LEAVES") < 1
      || !findAvailableGreen();
  }

  function getGuidanceState() {
    const year = ctx.getIntFlag("year", 1);
    const base = { text: "", targetTab: "", targetAction: "", targetPlotId: "", targetSlotId: "", targetCatId: "", showPulse: year === 1 };

    if (ctx.getFlag("pending_gate_id", "")) return Object.assign(base, { text: "Next: Open your waiting Crew Story Decision.", targetTab: "yard", targetAction: "decision" });
    if (ctx.getFlag("feeder_checked_today", "0") !== "1") return Object.assign(base, { text: "Next: Check the East Porch Bird Feeder with Hope.", targetTab: "yard", targetAction: "feeder", targetCatId: "CAT_HOPE" });
    if (ctx.getFlag("GARDEN_CLEARED", "0") !== "1") return Object.assign(base, { text: "Next: Clear the Overgrown Yard Edge to wake Dora.", targetTab: "yard", targetAction: "clear_fog" });
    const tr = ctx.qOne("SELECT unlocked FROM cats WHERE cat_id = 'CAT_TREEGLE'");
    if (!tr || tr.unlocked !== 1) return Object.assign(base, { text: "Next: Scout with Dora to call Treegle outside.", targetTab: "yard", targetAction: "call_treegle", targetCatId: "CAT_DORA" });
    if (ctx.getFlag("COMPOST_FIXED", "0") !== "1") return Object.assign(base, { text: "Next: Rebuild the Cedar Compost Bin with Treegle.", targetTab: "yard", targetAction: "rebuild_compost", targetCatId: "CAT_TREEGLE" });
    if (ctx.getFlag("COLD_FRAME_BUILT", "0") !== "1") return Object.assign(base, { text: "Next: Build the Cold Frame with Treegle.", targetTab: "yard", targetAction: "build_cold_frame", targetCatId: "CAT_TREEGLE" });
    if (ctx.getFlag("compost_ready", "0") === "1") return Object.assign(base, { text: "Next: Gather cured Rich Compost from the Cedar Bin.", targetTab: "yard", targetAction: "gather_compost", targetCatId: "CAT_TREEGLE" });
    const doc = ctx.qOne("SELECT unlocked FROM cats WHERE cat_id = 'CAT_DOC'");
    if (!doc || doc.unlocked !== 1) return Object.assign(base, { text: "Next: Layer Browns + Greens in Compost to wake Doc.", targetTab: "yard", targetAction: "layer_compost", targetCatId: "CAT_TREEGLE" });

    let hasPrepBlockedEmptyBed = false;
    let hasPlantableEmptyBed = false;
    for (const pl of ctx.qAll("SELECT * FROM plots WHERE unlocked = 1 ORDER BY unlock_day ASC")) {
      const remSlot = ctx.qOne("SELECT slot_id FROM plot_plants WHERE plot_id = ? AND remnant_id != '' ORDER BY slot_index ASC LIMIT 1", [pl.plot_id]);
      if (remSlot) return Object.assign(base, { text: `Next: Weed & Sort leftover plants in ${pl.name}.`, targetTab: "plots", targetAction: "weed_sort", targetPlotId: pl.plot_id, targetSlotId: remSlot.slot_id });
      const plantedCount = ctx.qOne("SELECT COUNT(*) AS c FROM plot_plants WHERE plot_id = ? AND crop_id NOT IN ('CROP_EMPTY','CROP_WEEDY')", [pl.plot_id]).c;
      if (plantedCount === 0) {
        const emptySlot = ctx.qOne("SELECT slot_id FROM plot_plants WHERE plot_id = ? AND crop_id = 'CROP_EMPTY' ORDER BY slot_index ASC LIMIT 1", [pl.plot_id]);
        if (emptySlot) {
          if (isBedPrepBlocked(pl)) {
            hasPrepBlockedEmptyBed = true;
          } else {
            hasPlantableEmptyBed = true;
            return Object.assign(base, { text: `Next: Plant your first seed in ${pl.name}.`, targetTab: "plots", targetAction: "plant_bed", targetPlotId: pl.plot_id, targetSlotId: emptySlot.slot_id, targetCatId: "CAT_DORA" });
          }
        }
      }
    }

    if (hasPrepBlockedEmptyBed && !hasPlantableEmptyBed) {
      const forageLeft = Math.max(0, ctx.DAILY_FORAGE_CAP - ctx.getIntFlag("daily_forage_scouts", 0));
      return Object.assign(base, {
        text: "Soil is prepped! Next, complete yard foraging and other tasks while soil is waiting to be planted tomorrow.",
        targetTab: forageLeft > 0 ? "yard" : "",
        targetAction: forageLeft > 0 ? "explore_yard" : ""
      });
    }

    if (ctx.getIntFlag("total_day", 1) >= 3 && ctx.getFlag("FIRE_PIT_CLEARED", "0") !== "1") {
      return Object.assign(base, { text: "Next: Clear the Backyard Fire Pit with Treegle for Biochar.", targetTab: "yard", targetAction: "clear_fire_pit", targetCatId: "CAT_TREEGLE" });
    }
    const bioStage = ctx.getIntFlag("biochar_stage", 0);
    if ((bioStage === 1 || bioStage === 2) && ctx.getIntFlag("biochar_stage_actions", 0) >= 1) {
      return Object.assign(base, { text: `Next: ${bioStage === 1 ? "Tend Airflow" : "Quench Biochar"} at the Fire Pit.`, targetTab: "yard", targetAction: "step_biochar" });
    }
    if (ctx.qOne("SELECT skill_id FROM crew_skills WHERE status = 'READY_TO_UNLOCK' LIMIT 1")) {
      return Object.assign(base, { text: "Next: Open Crew tab to unlock a ready Skill (+2 Max Energy).", targetTab: "crew", targetAction: "unlock_skill" });
    }
    const untestPlot = ctx.qOne("SELECT plot_id, name FROM plots WHERE unlocked = 1 AND tested_today = 0 ORDER BY unlock_day ASC LIMIT 1");
    if (untestPlot) {
      return Object.assign(base, { text: `Next: Tap Soil Test on ${untestPlot.name} (Doc saves energy).`, targetTab: "plots", targetAction: "soil_test", targetPlotId: untestPlot.plot_id, targetCatId: "CAT_DOC" });
    }
    if (ctx.getFlag("compost_curing", "0") !== "1" && getItemQty("ITEM_LEAVES") >= 1 && findAvailableGreen()) {
      return Object.assign(base, { text: "Next: Layer Browns + Greens in the Compost Bin.", targetTab: "yard", targetAction: "layer_compost" });
    }
    return Object.assign(base, { text: "All set! Tend beds, forage, or serve Wet Food to end the day.", targetTab: "", targetAction: "" });
  }

  // BUG-18: DOM-free major-actions check before sleeping (Wet Food confirmation prompt)
  function getRemainingMajorActions() {
    const items = [];
    if (ctx.getFlag("pending_gate_id", "")) items.push("Open pending Crew Story Decision (Yard)");
    if (ctx.getFlag("feeder_checked_today", "0") !== "1") items.push("Check the East Porch Bird Feeder (Yard)");
    if (ctx.getFlag("compost_ready", "0") === "1") items.push("Gather cured Rich Compost (Yard)");
    const bioStage = ctx.getIntFlag("biochar_stage", 0);
    if (bioStage === 1 || bioStage === 2) items.push(`Finish mid-burn Fire Pit Biochar (Step ${bioStage}/3)`);
    if (ctx.getFlag("GARDEN_CLEARED", "0") !== "1") items.push("Clear the Overgrown Yard Edge (Day 1 setup)");
    const tr = ctx.qOne("SELECT unlocked FROM cats WHERE cat_id = 'CAT_TREEGLE'");
    if (!tr || tr.unlocked !== 1) items.push("Call Treegle Outside (Day 1 setup)");
    if (ctx.getFlag("COMPOST_FIXED", "0") !== "1") items.push("Rebuild the Cedar Compost Bin (Day 1 setup)");
    if (ctx.getFlag("COLD_FRAME_BUILT", "0") !== "1") items.push("Build the Mini Sun-Box Cold Frame (Day 1 setup)");
    const unlockedPlots = ctx.qAll("SELECT * FROM plots WHERE unlocked = 1 ORDER BY bed_number ASC, unlock_day ASC");
    for (const p of unlockedPlots) {
      if (p.tested_today === 0) items.push(`Run Soil Test on ${p.name}`);
      const slots = ctx.qAll("SELECT * FROM plot_plants WHERE plot_id = ?", [p.plot_id]);
      const remCount = slots.filter((s) => !!s.remnant_id).length;
      if (remCount > 0) items.push(`Weed & Sort ${remCount} leftover plant${remCount === 1 ? "" : "s"} in ${p.name}`);
      const readyHarvests = slots.filter((s) => {
        if (s.remnant_id || s.crop_id === "CROP_EMPTY" || s.crop_id === "CROP_WEEDY") return false;
        const c = ctx.H.getPlantById(s.crop_id);
        return c && !ctx.H.isSlotExhausted(c, s) && ctx.H.getHarvestPreview(c, s, getEffectiveSpotSoil(p, s)).canHarvest;
      }).length;
      if (readyHarvests > 0) items.push(`Harvest ${readyHarvests} ready crop${readyHarvests === 1 ? "" : "s"} in ${p.name}`);
      if (!isBedPrepBlocked(p)) {
        const emptyPlantable = slots.filter((s) => !s.remnant_id && s.crop_id === "CROP_EMPTY").length;
        if (emptyPlantable > 0) items.push(`Plant ${emptyPlantable} open spot${emptyPlantable === 1 ? "" : "s"} in ${p.name}`);
      }
    }
    if (ctx.qOne("SELECT skill_id FROM crew_skills WHERE status = 'READY_TO_UNLOCK' LIMIT 1")) {
      items.push("Unlock a ready Cat Skill in Crew tab (+2 Max Energy)");
    }
    return items;
  }

  // US-6.9: Watering Can drops base bed watering energy cost from 3 to 2 (2 to 1 for Treegle)
  function getWateringBaseCost() {
    return getItemQty("ITEM_WATERING_CAN") > 0 ? 2 : 3;
  }

  // BUG-12: Planting unlocks once the first-bed-open Primary/Companion explanation has been seen
  function isPlantingIntroSeen() {
    return ctx.getFlag("spotlight_seen_planting_first_visit", "0") === "1";
  }

  function isBedPrepBlocked(plot) {
    if (!plot || plot.is_cold_frame) return false;
    const readyDay = Number(plot.prep_ready_day) || 0;
    return readyDay > 0 && ctx.getIntFlag("total_day", 1) < readyDay;
  }

  window.PURR_SIM_CORE = {
    init(c) { ctx = c; },
    COMPOST_GREEN_IDS,
    getItemQty,
    addItemQty,
    findAvailableGreen,
    getActiveCat,
    calcCostForCat,
    calcCost,
    getEffectiveSpotSoil,
    isPlotCrowded,
    hasActiveSkill,
    bumpActionSeq,
    spendStamina,
    awardXp,
    unlockSkill,
    triggerDiscoveryRoll,
    isDayReadyForWetFood,
    getGuidanceState,
    getRemainingMajorActions,
    getWateringBaseCost,
    isPlantingIntroSeen,
    isBedPrepBlocked
  };
})();
