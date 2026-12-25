// Purr-maculture v6.2.0-c2a-spring-mvp - Garden Plot & Plant Simulation (ZERO DOM calls)
// Includes US-3.1 Year 2+ gating on applySpotAction(); zero em/en dashes
(function () {
  "use strict";

  let ctx = null;

  function togglePlot(plotId) {
    const next = (ctx.getExpandedPlotId() === plotId) ? null : plotId;
    ctx.setExpandedPlotId(next);
    ctx.triggerHaptic(10);
    ctx.renderAll();
    if (!next) return;
    if (!ctx.isPlantingIntroSeen()) {
      // BUG-12 + US-1.9 Part 2: show first_bed once, chaining planting_first_visit cleanly on close
      if (ctx.getFlag("seen_overview_first_bed", "0") !== "1" && ctx.openOverviewModal) {
        ctx.openOverviewModal("first_bed", true, false);
      } else if (ctx.startSpotlightTour) {
        ctx.startSpotlightTour("planting_first_visit", false);
      } else {
        ctx.setFlag("spotlight_seen_planting_first_visit", "1");
        ctx.setFlag("guide_seen_plot_detail", "1");
        ctx.setFlag("seen_unlock_planting_guilds", "1");
        ctx.saveDb();
      }
    } else if (ctx.maybeOpenFirstHarvestOverview && (!ctx.isSpotlightActive || !ctx.isSpotlightActive())) {
      ctx.maybeOpenFirstHarvestOverview();
    }
  }

  function soilTestPlot(plotId) {
    const plot = ctx.qOne("SELECT * FROM plots WHERE plot_id = ?", [plotId]);
    if (!plot || plot.tested_today === 1) return false;
    if (!ctx.spendStamina(1, "soil", false, "Soil Test")) return false;
    let earnedPt = null;
    ctx.withTx(() => {
      ctx.execSql("UPDATE plots SET tested_today = 1 WHERE plot_id = ?", [plotId]);
      earnedPt = ctx.awardXp("soil_test", "SKILL_TAPROOT_SPADE");
      const nT = ctx.getStoplightTier("n", plot.n).label;
      const wT = ctx.getStoplightTier("water", plot.water).label;
      const cT = ctx.getStoplightTier("clay", plot.clay).label;
      ctx.addLog("Soil Test", `Tested ${plot.name}`, `N: ${nT} | Water: ${wT} | Clay: ${cT} | Mulch: ${ctx.roundOne(plot.mulch_depth_inches)} in`);
    });
    ctx.triggerHaptic(16);
    ctx.showToast(`Soil Tested · Water ${ctx.getStoplightTier("water", plot.water).label} · Clay ${ctx.getStoplightTier("clay", plot.clay).label}`);
    ctx.renderAll();
    ctx.saveDb();
    if (earnedPt) ctx.maybeOpenUnlockModal("skill_points");
    return true;
  }

  function applyPlotAction(plotId, kind) {
    const plot = ctx.qOne("SELECT * FROM plots WHERE plot_id = ?", [plotId]);
    if (!plot) return false;
    const slots = ctx.qAll("SELECT * FROM plot_plants WHERE plot_id = ? AND crop_id NOT IN ('CROP_EMPTY','CROP_WEEDY')", [plotId]);
    const avgStage = slots.length ? ctx.clamp(Math.round(slots.reduce((s, r) => s + (r.growth_stage || 0), 0) / slots.length), 0, 5) : 0;
    let earnedPt = null;

    if (kind === "water") {
      const baseWaterCost = ctx.getWateringBaseCost ? ctx.getWateringBaseCost() : 3;
      if (!ctx.spendStamina(baseWaterCost, "heavy", false, "Watering Bed")) return false;
      const mult = ctx.PLANT_PACK.stageActionMultipliers.water[avgStage];
      ctx.withTx(() => {
        ctx.execSql("UPDATE plots SET water = MIN(100, ROUND(water + ?)) WHERE plot_id = ?", [mult.water, plotId]);
        ctx.execSql("UPDATE plot_plants SET watered_today = 1 WHERE plot_id = ? AND crop_id NOT IN ('CROP_EMPTY','CROP_WEEDY')", [plotId]);
        ctx.execSql("UPDATE plot_plants SET yield_bonus = MIN(2, yield_bonus + 1) WHERE plot_id = ? AND growth_stage = 4", [plotId]);
        earnedPt = ctx.awardXp("water", "SKILL_MULCH_RETENTION");
      });
      ctx.showToast("Watered bed! Soil moisture boosted.");
    } else if (kind === "mulch") {
      if (ctx.getItemQty("ITEM_LEAVES") < 1) { ctx.showToast("Need 1 Dry Leaves. Tip: Chop & Drop gives free mulch!", "warn"); return false; }
      if (plot.mulch_depth_inches >= 4) { ctx.showToast("Bed already at 4 in mulch.", "warn"); return false; }
      if (!ctx.spendStamina(2, "heavy", false, "Mulching Bed")) return false;
      ctx.withTx(() => {
        ctx.addItemQty("ITEM_LEAVES", -1);
        ctx.execSql("UPDATE plots SET mulch_depth_inches = MIN(4, mulch_depth_inches + 1), organic_matter = MIN(100, ROUND(organic_matter + 3)), season_mulch_events = season_mulch_events + 1 WHERE plot_id = ?", [plotId]);
        ctx.execSql("UPDATE plot_plants SET is_mulched = 1 WHERE plot_id = ?", [plotId]);
        earnedPt = ctx.awardXp("mulch", "SKILL_MULCH_RETENTION");
        ctx.addLog("Mulch", `Mulched ${plot.name}`, "+1 in Dry Leaves. Slows overnight water evaporation.");
      });
      ctx.showToast("+1 in Leaf Mulch · Holds moisture longer");
    } else if (kind === "compost") {
      if (ctx.getItemQty("ITEM_COMPOST") < 1) { ctx.showToast("Need 1 Rich Compost.", "warn"); return false; }
      if (!ctx.spendStamina(2, "soil", false, "Adding Compost")) return false;
      const m = ctx.PLANT_PACK.stageActionMultipliers.compost[avgStage];
      ctx.withTx(() => {
        ctx.addItemQty("ITEM_COMPOST", -1);
        ctx.execSql("UPDATE plots SET n = MIN(100, ROUND(n + ?)), p = MIN(100, ROUND(p + ?)), k = MIN(100, ROUND(k + ?)), clay = MAX(clay_floor, ROUND(clay + ?)), organic_matter = MIN(100, ROUND(organic_matter + ?)) WHERE plot_id = ?",
          [m.n, m.p, m.k, m.clay, m.om, plotId]);
        earnedPt = ctx.awardXp("amend", "SKILL_TAPROOT_SPADE");
      });
      ctx.showToast("+Compost · Fed soil N-P-K & organic matter");
    } else if (kind === "biochar") {
      if (ctx.getItemQty("ITEM_BIOCHAR") < 1) { ctx.showToast("Need 1 Charged Biochar.", "warn"); return false; }
      if (!ctx.spendStamina(2, "soil", false, "Adding Biochar")) return false;
      const m = ctx.PLANT_PACK.stageActionMultipliers.biochar[avgStage];
      ctx.withTx(() => {
        ctx.addItemQty("ITEM_BIOCHAR", -1);
        ctx.execSql("UPDATE plots SET n = MIN(100, ROUND(n + ?)), p = MIN(100, ROUND(p + ?)), k = MIN(100, ROUND(k + ?)), clay = MAX(clay_floor, ROUND(clay + ?)), organic_matter = MIN(100, ROUND(organic_matter + ?)), has_biochar = 1, season_biochar_events = season_biochar_events + 1 WHERE plot_id = ?",
          [m.n, m.p, m.k, m.clay, m.om, plotId]);
        earnedPt = ctx.awardXp("amend", "SKILL_MULCH_RETENTION");
      });
      ctx.showToast("+Biochar · Clay airflow & water retention improved");
    } else if (kind === "wood_ash") {
      if (ctx.getItemQty("ITEM_WOOD_ASH") < 1) { ctx.showToast("Need 1 Clean Wood Ash.", "warn"); return false; }
      if (!ctx.spendStamina(1, "soil", false, "Adding Wood Ash")) return false;
      const m = ctx.PLANT_PACK.stageActionMultipliers.wood_ash[avgStage];
      ctx.withTx(() => {
        ctx.addItemQty("ITEM_WOOD_ASH", -1);
        ctx.execSql("UPDATE plots SET p = MIN(100, ROUND(p + ?)), k = MIN(100, ROUND(k + ?)), clay = MAX(clay_floor, ROUND(clay + ?)) WHERE plot_id = ?",
          [m.p, m.k, m.clay, plotId]);
        earnedPt = ctx.awardXp("amend", "SKILL_TAPROOT_SPADE");
      });
      ctx.showToast("+Wood Ash · Boosted Potassium (K) & clay crumbs");
    } else {
      return false;
    }
    ctx.triggerHaptic(14);
    ctx.renderAll();
    ctx.saveDb();
    if (earnedPt) ctx.maybeOpenUnlockModal("skill_points");
    return true;
  }

  // US-3.1: Per-plant care controls are strictly deferred until Year 2+
  function applySpotAction(slotId, kind) {
    if (ctx.getIntFlag("year", 1) < 2) {
      ctx.showToast("Per-plant care unlocks in Year 2.", "warn");
      return false;
    }
    const slot = ctx.qOne("SELECT * FROM plot_plants WHERE slot_id = ?", [slotId]);
    if (!slot || slot.crop_id === "CROP_EMPTY") return false;
    if (kind === "spot_water") {
      if (!ctx.spendStamina(1, "heavy", false, "Spot Watering")) return false;
      ctx.withTx(() => {
        ctx.execSql("UPDATE plot_plants SET spot_water_mod = MIN(30, spot_water_mod + 16), watered_today = 1, yield_bonus = CASE WHEN growth_stage = 4 THEN MIN(2, yield_bonus + 1) ELSE yield_bonus END WHERE slot_id = ?", [slotId]);
        ctx.execSql("UPDATE plots SET water = MIN(100, ROUND(water + 3)) WHERE plot_id = ?", [slot.plot_id]);
        ctx.awardXp("water", "SKILL_MULCH_RETENTION");
      });
      ctx.showToast("Spot Watered (+root moisture)");
    } else if (kind === "side_dress") {
      if (ctx.getItemQty("ITEM_COMPOST") < 1) { ctx.showToast("Need 1 Rich Compost.", "warn"); return false; }
      if (!ctx.spendStamina(1, "soil", false, "Side-Dressing Compost")) return false;
      ctx.withTx(() => {
        ctx.addItemQty("ITEM_COMPOST", -1);
        ctx.execSql("UPDATE plot_plants SET spot_n_mod = MIN(30, spot_n_mod + 12), spot_p_mod = MIN(30, spot_p_mod + 8), spot_k_mod = MIN(30, spot_k_mod + 8), spot_clay_mod = MAX(-15, spot_clay_mod - 3) WHERE slot_id = ?", [slotId]);
        ctx.execSql("UPDATE plots SET n = MIN(100, ROUND(n + 3)), organic_matter = MIN(100, ROUND(organic_matter + 2)) WHERE plot_id = ?", [slot.plot_id]);
        ctx.awardXp("amend", "SKILL_TAPROOT_SPADE");
      });
      ctx.showToast("Side-Dressed Compost");
    } else if (kind === "root_biochar") {
      if (ctx.getItemQty("ITEM_BIOCHAR") < 1) { ctx.showToast("Need 1 Charged Biochar.", "warn"); return false; }
      if (!ctx.spendStamina(1, "soil", false, "Root-Zone Biochar")) return false;
      ctx.withTx(() => {
        ctx.addItemQty("ITEM_BIOCHAR", -1);
        ctx.execSql("UPDATE plot_plants SET spot_n_mod = MIN(30, spot_n_mod + 6), spot_clay_mod = MAX(-20, spot_clay_mod - 6) WHERE slot_id = ?", [slotId]);
        ctx.execSql("UPDATE plots SET has_biochar = 1, season_biochar_events = season_biochar_events + 1 WHERE plot_id = ?", [slot.plot_id]);
        ctx.awardXp("amend", "SKILL_MULCH_RETENTION");
      });
      ctx.showToast("Root-Zone Biochar added (better clay retention)");
    } else {
      return false;
    }
    ctx.triggerHaptic(14);
    ctx.renderAll();
    ctx.saveDb();
    ctx.openPlantDetailModal(slotId);
    return true;
  }

  function resolveWeedSort(slotId, action) {
    const slot = ctx.qOne("SELECT * FROM plot_plants WHERE slot_id = ?", [slotId]);
    if (!slot || !slot.remnant_id) return false;
    const rem = ctx.SPRING.weedRemnantCatalog[slot.remnant_id];
    if (!rem) return false;
    if (!ctx.spendStamina(1, "scout", false, "Weed & Sort")) return false;

    let earnedPt = null;
    ctx.withTx(() => {
      if (action === "SAVE_ITEM") {
        ctx.addItemQty(rem.saveItemId, rem.saveQty || 2);
        if (rem.crop_id) {
          ctx.execSql("INSERT OR IGNORE INTO discovered_plants (crop_id, unlocked_day, source) VALUES (?, ?, 'WEED_SORT')",
            [rem.crop_id, ctx.getIntFlag("total_day", 1)]);
        }
        ctx.showToast(`Saved +${rem.saveQty || 2} ${rem.name}`);
      } else if (action === "SEND_COMPOST") {
        if (!rem.compostSafe) {
          ctx.setFlag("compost_has_invasive", "1");
          ctx.addItemQty("ITEM_COMPOST_GREENS", 1);
          ctx.showToast(`Tossed ${rem.name} into Compost Greens.`);
          ctx.addLog("Compost", `Added ${rem.name} to Greens`, "Tossed leftover weeds into the compost greens bucket.");
        } else {
          ctx.addItemQty("ITEM_COMPOST_GREENS", 2);
          ctx.showToast("+2 Fresh Compost Greens");
        }
      } else if (action === "CHOP_DROP") {
        const b = rem.chopBoost;
        const tapBonus = ctx.hasActiveSkill("SKILL_TAPROOT_SPADE") ? -1 : 0;
        ctx.execSql(`
          UPDATE plots SET
            n = MIN(100, ROUND(n + ?)), p = MIN(100, ROUND(p + ?)), k = MIN(100, ROUND(k + ?)),
            clay = MAX(clay_floor, ROUND(clay + ?)), organic_matter = MIN(100, ROUND(organic_matter + ?)),
            mulch_depth_inches = ROUND(MAX(0, MIN(4, mulch_depth_inches + ?)), 1),
            season_mulch_events = season_mulch_events + ?, season_taproot_events = season_taproot_events + ?
          WHERE plot_id = ?
        `, [b.n, b.p, b.k, b.clay + tapBonus, b.om, b.mulch, b.mulch > 0 ? 1 : 0, b.taprootEvent || 0, slot.plot_id]);
        if (b.mulch > 0) {
          ctx.execSql("UPDATE plot_plants SET is_mulched = 1 WHERE plot_id = ?", [slot.plot_id]);
        }
        ctx.setFlag("total_chop_drops", ctx.getIntFlag("total_chop_drops", 0) + 1);
        ctx.showToast(`Chop & Drop: Free mulch (+${b.mulch} in) & fed bed`);
      } else if (action === "PULL_DISCARD") {
        ctx.showToast(rem.kind === "INVASIVE_WEED" ? `Removed ${rem.name} cleanly` : `Cleared ${rem.name}`);
      }
      ctx.execSql("UPDATE plot_plants SET crop_id = 'CROP_EMPTY', remnant_id = '', days_grown = 0, growth_stage = 0 WHERE slot_id = ?", [slotId]);
      // US-3.22: Bed clearing drops bonus Dry Leaves to keep mulch/compost/swap loops fed
      ctx.addItemQty("ITEM_LEAVES", 1);
      // US-3.24: When the last overwintered remnant on Beds 2-5 is cleared, schedule next-day planting (2-day Sort & Soil Prep loop)
      const plotRow = ctx.qOne("SELECT * FROM plots WHERE plot_id = ?", [slot.plot_id]);
      const remLeft = ctx.qOne("SELECT COUNT(*) AS c FROM plot_plants WHERE plot_id = ? AND remnant_id != ''", [slot.plot_id]).c;
      if (plotRow && !plotRow.is_cold_frame && remLeft === 0) {
        const nextReady = ctx.getIntFlag("total_day", 1) + 1;
        ctx.execSql("UPDATE plots SET prep_ready_day = ? WHERE plot_id = ?", [nextReady, slot.plot_id]);
        ctx.addLog("Soil Prep", `${plotRow.name} Sorted!`, "Overwintered plants cleared (+1 Dry Leaves each). Prep soil today and plant tomorrow!");
      }
      earnedPt = ctx.awardXp("weed_sort", "SKILL_TAPROOT_SPADE");
    });

    ctx.triggerHaptic(14);
    ctx.closeModal();
    ctx.renderAll();
    ctx.saveDb();
    if (earnedPt) ctx.maybeOpenUnlockModal("skill_points");
    return true;
  }

  function plantSeedInSlot(slotId, cropId) {
    // BUG-12: Require first-bed-open planting walkthrough to be seen before any seed plants
    if (ctx.isPlantingIntroSeen && !ctx.isPlantingIntroSeen()) {
      if (ctx.startSpotlightTour) ctx.startSpotlightTour("planting_first_visit", false);
      ctx.showToast("Check the Primary & Companion spot guide first!", "warn");
      return false;
    }
    const slot = ctx.qOne("SELECT * FROM plot_plants WHERE slot_id = ?", [slotId]);
    const c = ctx.H.getPlantById(cropId);
    if (!slot || !c || !c.seed_item_id) return false;
    const plot = ctx.qOne("SELECT * FROM plots WHERE plot_id = ?", [slot.plot_id]);
    if (ctx.isBedPrepBlocked && ctx.isBedPrepBlocked(plot)) {
      ctx.showToast(`${plot.name} is resting after Soil Prep. Plant tomorrow!`, "warn");
      return false;
    }
    if (ctx.getItemQty(c.seed_item_id) < 1) { ctx.showToast(`No ${c.label} seeds left.`, "warn"); return false; }
    if (!ctx.spendStamina(2, "scout", false, `Planting ${c.label}`)) return false;

    const rot = ctx.H.evaluateRotation(c, slot.last_plant_family || plot.last_plant_family);
    const totalDay = ctx.getIntFlag("total_day", 1);
    const crowded = (slot.slot_type === "COMPANION" && c.slot_type === "PRIMARY");
    let earnedPt = null;

    ctx.withTx(() => {
      ctx.addItemQty(c.seed_item_id, -1);
      ctx.execSql(`
        UPDATE plot_plants SET
          crop_id = ?, remnant_id = '', is_volunteer = 0, planted_day = ?, days_grown = 0, growth_stage = 0,
          watered_today = 0, yield_bonus = 0, health_pct = 100, shock_days = 0, last_harvest_day = -1,
          harvests_this_cycle = 0, harvest_cooldown_left = 0, is_vernalized = 0, is_dormant = 0,
          spot_n_mod = 0, spot_p_mod = 0, spot_k_mod = 0, spot_water_mod = 0, spot_clay_mod = 0,
          is_mulched = CASE WHEN (SELECT mulch_depth_inches FROM plots WHERE plot_id = ?) >= 1 THEN 1 ELSE 0 END
        WHERE slot_id = ?
      `, [cropId, totalDay, slot.plot_id, slotId]);
      if (rot.nDelta !== 0) {
        ctx.execSql("UPDATE plots SET n = MAX(0, MIN(100, ROUND(n + ?))) WHERE plot_id = ?", [rot.nDelta, slot.plot_id]);
      }
      ctx.bumpDailyStat("planted", 1);
      earnedPt = ctx.awardXp("plant", "SKILL_ROOT_HANDLING");
      if (rot.status === "BONUS") {
        const pt2 = ctx.awardXp("rotation_bonus", "SKILL_YARD_PATTERNS");
        if (pt2) earnedPt = pt2;
      }
      ctx.addLog("Plant", `Planted ${c.label}`, `${plot.name}. ${crowded ? "Companion spot crowded." : rot.note}`);
    });

    ctx.triggerHaptic(16);
    ctx.closeModal();
    ctx.showToast(crowded ? `Planted ${c.label} (Bed crowded!)` : `Planted ${c.label}${rot.status === "BONUS" ? " (Good Rotation!)" : ""}`, crowded ? "warn" : "ok");
    ctx.renderAll();
    ctx.saveDb();
    if (earnedPt) ctx.maybeOpenUnlockModal("skill_points");
    else if (plot && plot.is_cold_frame && ctx.maybeOpenOverview) ctx.maybeOpenOverview("cold_frame_dora");
    return true;
  }

  function harvestSlot(slotId) {
    const slot = ctx.qOne("SELECT * FROM plot_plants WHERE slot_id = ?", [slotId]);
    if (!slot) return false;
    const plant = ctx.H.getPlantById(slot.crop_id);
    const plot = ctx.qOne("SELECT * FROM plots WHERE plot_id = ?", [slot.plot_id]);
    if (!plant || !plot) return false;

    const allSlots = ctx.qAll("SELECT * FROM plot_plants WHERE plot_id = ?", [plot.plot_id]);
    const livingIds = allSlots
      .filter((r) => r.crop_id !== "CROP_EMPTY" && r.crop_id !== "CROP_WEEDY" && !ctx.H.isSlotExhausted(ctx.H.getPlantById(r.crop_id), r))
      .map((r) => r.crop_id);
    const guild = ctx.H.evaluatePlotGuild(livingIds);
    const effSoil = ctx.getEffectiveSpotSoil(plot, slot);
    const crowdPenalty = ctx.isPlotCrowded(allSlots) ? -1 : 0;

    const res = ctx.H.resolveHarvest(plant, slot, effSoil, guild.yieldBonus + crowdPenalty);
    if (!res.ok) { ctx.showToast(res.preview.reason, "warn"); return false; }
    if (!ctx.spendStamina(1, "scout", false, `Harvesting ${plant.label}`)) return false;

    let earnedPt = null;
    ctx.withTx(() => {
      for (const it of res.items) ctx.addItemQty(it.item_id, it.qty);
      ctx.setFlag("total_harvests", ctx.getIntFlag("total_harvests", 0) + 1);
      ctx.bumpDailyStat("harvested", 1);
      if (res.clearsSlot) {
        ctx.execSql("UPDATE plot_plants SET crop_id = 'CROP_EMPTY', days_grown = 0, growth_stage = 0, yield_bonus = 0, harvests_this_cycle = 0, harvest_cooldown_left = 0, last_plant_family = ? WHERE slot_id = ?",
          [plant.family, slotId]);
        ctx.execSql("UPDATE plots SET last_plant_family = ? WHERE plot_id = ?", [plant.family, plot.plot_id]);
      } else {
        ctx.execSql("UPDATE plot_plants SET last_harvest_day = ?, harvests_this_cycle = ?, harvest_cooldown_left = ?, yield_bonus = 0 WHERE slot_id = ?",
          [ctx.getIntFlag("total_day", 1), res.nextHarvestsCount, res.cooldownDays, slotId]);
      }
      earnedPt = ctx.awardXp("harvest", "SKILL_ROOT_HANDLING");
      if (guild.synergies.length > 0) {
        const pt2 = ctx.awardXp("guild_harvest", "SKILL_YARD_PATTERNS");
        if (pt2) earnedPt = pt2;
      }
      const itemSummary = res.items.map((x) => `+${x.qty} ${x.item_id.replace("ITEM_", "").replace(/_/g, " ")}`).join(", ");
      ctx.addLog("Harvest", `${plant.label} (${res.grade})`, `${itemSummary}. ${res.exhausted ? "Cycle complete. Chop & Drop to feed soil!" : `Regrows in ${res.cooldownDays}d.`}`);
      ctx.showToast(`Harvested ${plant.label}: ${itemSummary}`);
    });

    ctx.triggerHaptic([14, 24, 18]);
    ctx.renderAll();
    ctx.saveDb();
    if (earnedPt) ctx.maybeOpenUnlockModal("skill_points");
    else ctx.maybeOpenUnlockModal("harvest_chop_drop");
    return true;
  }

  function chopDropSlot(slotId) {
    const slot = ctx.qOne("SELECT * FROM plot_plants WHERE slot_id = ?", [slotId]);
    if (!slot || slot.crop_id === "CROP_EMPTY") return false;
    const plant = ctx.H.getPlantById(slot.crop_id);
    if (!ctx.spendStamina(1, "heavy", false, "Chop & Drop")) return false;

    const stage = ctx.clamp(slot.growth_stage || 0, 0, 5);
    const m = ctx.PLANT_PACK.stageActionMultipliers.chop_drop[stage];
    const isTaproot = plant && plant.tags && plant.tags.includes("taproot");
    const isFixer = plant && plant.tags && plant.tags.includes("n_fixer");
    const tapSkillBonus = (isTaproot && ctx.hasActiveSkill("SKILL_TAPROOT_SPADE")) ? -2 : 0;
    let earnedPt = null;

    ctx.withTx(() => {
      ctx.execSql(`
        UPDATE plots SET
          n = MIN(100, ROUND(n + ?)), p = MIN(100, ROUND(p + ?)), k = MIN(100, ROUND(k + ?)),
          clay = MAX(clay_floor, ROUND(clay + ?)), organic_matter = MIN(100, ROUND(organic_matter + ?)),
          mulch_depth_inches = ROUND(MAX(0, MIN(4, mulch_depth_inches + ?)), 1), last_plant_family = ?,
          season_mulch_events = season_mulch_events + 1, season_taproot_events = season_taproot_events + ?
        WHERE plot_id = ?
      `, [m.n + (isFixer ? 8 : 0), m.p, m.k, m.clay - (isTaproot ? 3 : 0) + tapSkillBonus, m.om, m.mulch, plant ? plant.family : "None", isTaproot ? 1 : 0, slot.plot_id]);
      if (m.mulch > 0) {
        ctx.execSql("UPDATE plot_plants SET is_mulched = 1 WHERE plot_id = ?", [slot.plot_id]);
      }
      ctx.execSql("UPDATE plot_plants SET crop_id = 'CROP_EMPTY', remnant_id = '', days_grown = 0, growth_stage = 0, yield_bonus = 0, harvests_this_cycle = 0, harvest_cooldown_left = 0, spot_n_mod = 0, spot_p_mod = 0, spot_k_mod = 0, spot_water_mod = 0, spot_clay_mod = 0, last_plant_family = ? WHERE slot_id = ?",
        [plant ? plant.family : "None", slotId]);
      ctx.setFlag("total_chop_drops", ctx.getIntFlag("total_chop_drops", 0) + 1);
      earnedPt = ctx.awardXp("chop_drop", "SKILL_TAPROOT_SPADE");
      ctx.addLog("Chop & Drop", `Cut ${plant ? plant.label : "Plant"}`, `Left roots in soil to loosen clay and added +${m.mulch} in free green mulch.`);
    });
    ctx.triggerHaptic(14);
    ctx.showToast(`Chop & Drop: Free mulch (+${m.mulch} in) & fed soil`);
    ctx.renderAll();
    ctx.saveDb();
    if (earnedPt) ctx.maybeOpenUnlockModal("skill_points");
    return true;
  }

  function ripOutSlot(slotId) {
    const slot = ctx.qOne("SELECT * FROM plot_plants WHERE slot_id = ?", [slotId]);
    if (!slot || slot.crop_id === "CROP_EMPTY") return false;
    const plant = ctx.H.getPlantById(slot.crop_id);
    if (!ctx.spendStamina(1, "heavy", false, "Rip Out Roots")) return false;

    ctx.withTx(() => {
      ctx.execSql(`
        UPDATE plots SET clay = MIN(100, ROUND(clay + 2)), organic_matter = MAX(0, ROUND(organic_matter - 2)),
          last_plant_family = ?, season_compaction_events = season_compaction_events + 1
        WHERE plot_id = ?
      `, [plant ? plant.family : "None", slot.plot_id]);
      ctx.execSql("UPDATE plot_plants SET crop_id = 'CROP_EMPTY', remnant_id = '', days_grown = 0, growth_stage = 0, yield_bonus = 0, harvests_this_cycle = 0, harvest_cooldown_left = 0, spot_n_mod = 0, spot_p_mod = 0, spot_k_mod = 0, spot_water_mod = 0, spot_clay_mod = 0, last_plant_family = ? WHERE slot_id = ?",
        [plant ? plant.family : "None", slotId]);
      ctx.addItemQty("ITEM_COMPOST_GREENS", 1);
      ctx.addLog("Rip Out", `Pulled ${plant ? plant.label : "Plant"}`, "Ripping out roots disturbed soil and compacted clay slightly (+1 Compost Greens). Chop & Drop feeds beds better!");
    });
    ctx.triggerHaptic(14);
    ctx.showToast("Ripped out roots (+1 Greens). Soil disturbed slightly.", "warn");
    ctx.renderAll();
    ctx.saveDb();
    return true;
  }

  // Guardrail 3: Consumes 1 ITEM_WINDOW_PANE and sets BOTH is_cold_frame = 1 AND protects_frost = 1
  function upgradeBedColdFrame(plotId) {
    if (ctx.getItemQty("ITEM_WINDOW_PANE") < 1) {
      ctx.showToast("Need a Salvaged Window Pane in Stash.", "warn");
      return false;
    }
    const plot = ctx.qOne("SELECT * FROM plots WHERE plot_id = ?", [plotId]);
    if (!plot || plot.is_cold_frame === 1 || plot.bed_number === 1) {
      ctx.showToast("That bed is already a Cold Frame.", "warn");
      return false;
    }
    const baseName = String(plot.name || `Bed ${plot.bed_number}`).replace(/\s*\(Cold Frame\)$/i, "");
    const nextName = `${baseName} (Cold Frame)`;
    ctx.withTx(() => {
      ctx.addItemQty("ITEM_WINDOW_PANE", -1);
      ctx.execSql(
        "UPDATE plots SET is_cold_frame = 1, protects_frost = 1, name = ? WHERE plot_id = ?",
        [nextName, plotId]
      );
      ctx.awardXp("story_gate", "SKILL_MULCH_RETENTION");
      ctx.addLog("Cold Frame", `Upgraded ${nextName}`, "Salvaged Window Pane installed. Frost Watch protection and early warm planting windows are active!");
    });
    ctx.triggerHaptic([14, 24, 18]);
    ctx.closeModal();
    ctx.showToast(`${nextName} upgraded! Frost protection active.`);
    ctx.renderAll();
    ctx.saveDb();
    return true;
  }

  window.PURR_SIM_GARDEN = {
    init(c) { ctx = c; },
    togglePlot,
    soilTestPlot,
    applyPlotAction,
    applySpotAction,
    resolveWeedSort,
    plantSeedInSlot,
    harvestSlot,
    chopDropSlot,
    ripOutSlot,
    upgradeBedColdFrame
  };
})();
