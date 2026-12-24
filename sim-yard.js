// Purr-maculture v6.2.0-c2a-spring-mvp - Yard & Station Simulation Actions (ZERO DOM calls)
// Zero em dashes, zero en dashes, zero inline onclicks
(function () {
  "use strict";

  let ctx = null;

  function checkBirdFeeder() {
    if (ctx.getFlag("feeder_checked_today", "0") === "1") return false;
    if (!ctx.spendStamina(1, "plan", false, "Checking Bird Feeder")) return false;
    const day = ctx.getIntFlag("day", 1);
    const season = ctx.getFlag("season", "Spring");
    const seasonPool = ctx.SPRING.weatherPool.filter((w) => !w.seasons || w.seasons.includes(season));
    const filtered = seasonPool.filter((w) => (season === "Spring" && day <= 5) ? w.earlySpringPreferred : true);
    const pool = filtered.length ? filtered : (seasonPool.length ? seasonPool : ctx.SPRING.weatherPool);
    const pick = pool[(day + ctx.getIntFlag("total_day", 1)) % pool.length] || pool[0];

    ctx.withTx(() => {
      ctx.setFlag("feeder_checked_today", "1");
      ctx.setFlag("weather_id", pick.id);
      ctx.setFlag("weather_key", pick.weather_key);
      ctx.setFlag("weather_bird", pick.bird_sprite || pick.bird || "");
      ctx.setFlag("weather_headline", pick.headline);
      ctx.setFlag("weather_sun", pick.sun);
      ctx.setFlag("weather_rain", pick.rain);
      if (pick.rain > 0) {
        ctx.execSql("UPDATE plots SET water = MIN(100, ROUND(water + ?)) WHERE unlocked = 1", [pick.rain]);
      }
      ctx.awardXp("feeder", "SKILL_YARD_PATTERNS");
      ctx.addLog("Weather", `${pick.bird}: ${pick.headline}`, pick.detail);
      ctx.triggerDiscoveryRoll("BIRD_FEEDER");
    });
    ctx.triggerHaptic(14);
    ctx.applyWeatherAtmosphere();
    ctx.showToast(`${pick.bird}: ${pick.short_label}`);
    ctx.renderAll();
    ctx.saveDb();
    return true;
  }

  function checkBirdFeederFromMorning() {
    if (checkBirdFeeder()) {
      ctx.openMorningBriefingModal([]);
    }
  }

  function clearGardenFog() {
    if (ctx.getFlag("GARDEN_CLEARED", "0") === "1") return false;
    if (!ctx.spendStamina(2, "plan", false, "Clearing Yard Edge")) return false;
    ctx.withTx(() => {
      ctx.setFlag("GARDEN_CLEARED", "1");
      ctx.execSql("UPDATE cats SET unlocked = 1 WHERE cat_id = 'CAT_DORA'");
      ctx.execSql("UPDATE cats SET debuff = 'Catmint Giggles', debuff_turns = 3 WHERE cat_id = 'CAT_HOPE'");
      ctx.addItemQty("ITEM_COLD_FRAME_PARTS", 1);
      ctx.addItemQty("ITEM_LEAVES", 3);
      ctx.setActiveCatId("CAT_DORA");
      ctx.awardXp("story_gate", "SKILL_YARD_PATTERNS");
      ctx.addLog("Story", ctx.SPRING.catmintBreezeEvent.title, ctx.SPRING.catmintBreezeEvent.body);
    });
    ctx.triggerHaptic(18);
    ctx.showToast("Dora joined! +Cold Frame parts, +3 Leaves.");
    ctx.renderAll();
    ctx.saveDb();
    return true;
  }

  function scoutForTreegle() {
    const tr = ctx.qOne("SELECT unlocked FROM cats WHERE cat_id = 'CAT_TREEGLE'");
    if (tr && tr.unlocked === 1) return false;
    if (!ctx.spendStamina(2, "scout", false, "Calling Treegle")) return false;
    ctx.withTx(() => {
      ctx.execSql("UPDATE cats SET unlocked = 1 WHERE cat_id = 'CAT_TREEGLE'");
      ctx.addItemQty("ITEM_LEAVES", 3);
      ctx.addItemQty("ITEM_COMPOST_GREENS", 2);
      ctx.setActiveCatId("CAT_TREEGLE");
      ctx.awardXp("story_gate", "SKILL_ROOT_HANDLING");
      ctx.addLog("Crew", "Treegle Joined!", "Dora called Treegle outside to rebuild the Compost Bin and Cold Frame.");
    });
    ctx.triggerHaptic(18);
    ctx.showToast("Treegle joined! +3 Leaves, +2 Greens.");
    ctx.renderAll();
    ctx.saveDb();
    return true;
  }

  function rebuildCompostBin() {
    if (ctx.getFlag("COMPOST_FIXED", "0") === "1") return false;
    if (!ctx.spendStamina(2, "heavy", false, "Rebuilding Compost Bin")) return false;
    ctx.withTx(() => {
      ctx.setFlag("COMPOST_FIXED", "1");
      ctx.awardXp("compost_set", "SKILL_TAPROOT_SPADE");
      ctx.addLog("Compost", "Rebuilt Cedar Compost Bin", "Layer 1 Dry Leaves + 1 Fresh Greens, sleep overnight, then tap Gather Compost.");
    });
    ctx.triggerHaptic(16);
    ctx.showToast("Compost Bin rebuilt!");
    ctx.renderAll();
    ctx.saveDb();
    ctx.openFieldGuide("compost", true, false);
    return true;
  }

  function rebuildColdFrame() {
    if (ctx.getFlag("COLD_FRAME_BUILT", "0") === "1") return false;
    const tr = ctx.qOne("SELECT unlocked FROM cats WHERE cat_id = 'CAT_TREEGLE'");
    const active = ctx.getActiveCat();
    if (!tr || tr.unlocked !== 1) {
      if (ctx.openColdFrameHelpModal) ctx.openColdFrameHelpModal(false);
      else ctx.showToast("Dora says: I should ask Treegle for help building the Cold Frame!", "warn", 4500);
      return false;
    }
    if (active && active.cat_id === "CAT_DORA") {
      if (ctx.openColdFrameHelpModal) ctx.openColdFrameHelpModal(true);
      else ctx.showToast("Dora says: I should ask Treegle for help! Switch to Treegle to build it.", "warn", 4500);
      return false;
    }
    if (ctx.getItemQty("ITEM_COLD_FRAME_PARTS") < 1) {
      ctx.showToast("Clear the yard edge first for Cold Frame parts.", "warn");
      return false;
    }
    if (!ctx.spendStamina(2, "heavy", false, "Building Cold Frame")) return false;
    ctx.withTx(() => {
      ctx.addItemQty("ITEM_COLD_FRAME_PARTS", -1);
      ctx.setFlag("COLD_FRAME_BUILT", "1");
      ctx.execSql("UPDATE plots SET unlocked = 1 WHERE plot_id = 'PLOT_COLD_FRAME'");
      ctx.awardXp("story_gate", "SKILL_MULCH_RETENTION");
      ctx.addLog("Cold Frame", "Mini Sun-Box Built!", "Your Day 1 Cold Frame protects early crops from frost.");
    });
    ctx.triggerHaptic(18);
    ctx.showToast("Cold Frame built! Open Plots to plant.");
    ctx.renderAll();
    ctx.saveDb();
    ctx.openFieldGuide("cold_frame", true, false);
    return true;
  }

  function layerCompost() {
    if (ctx.getFlag("compost_ready", "0") === "1") {
      ctx.showToast("Gather your cured Compost first!", "warn");
      return false;
    }
    if (ctx.getFlag("compost_curing", "0") === "1") {
      ctx.showToast("Compost already curing overnight.", "warn");
      return false;
    }
    const greenId = ctx.findAvailableGreen();
    if (ctx.getItemQty("ITEM_LEAVES") < 1 || !greenId) {
      ctx.showToast("Need 1 Dry Leaves + 1 Fresh Greens.", "warn");
      return false;
    }
    if (!ctx.spendStamina(2, "heavy", false, "Layering Compost")) return false;
    let docJustJoined = false;
    ctx.withTx(() => {
      ctx.addItemQty("ITEM_LEAVES", -1);
      ctx.addItemQty(greenId, -1);
      ctx.setFlag("compost_curing", "1");
      ctx.bumpDailyStat("compost", 1);
      const doc = ctx.qOne("SELECT unlocked FROM cats WHERE cat_id = 'CAT_DOC'");
      if (doc && doc.unlocked === 0) {
        ctx.execSql("UPDATE cats SET unlocked = 1 WHERE cat_id = 'CAT_DOC'");
        ctx.setActiveCatId("CAT_DOC");
        docJustJoined = true;
        ctx.addLog("Crew", "Doc Joined!", "Warm compost scent draws Doc outside for Paw Soil Tests and herbal teas.");
        ctx.showToast("Compost curing! Doc joined for Soil Tests.");
      } else {
        ctx.showToast("Compost layered! Gather it tomorrow morning.");
      }
      ctx.awardXp("compost_set", "SKILL_TAPROOT_SPADE");
    });
    ctx.triggerHaptic(16);
    ctx.renderAll();
    ctx.saveDb();
    if (docJustJoined) ctx.maybeOpenUnlockModal("soil_test_npk");
    return true;
  }

  function gatherCompost() {
    if (ctx.getFlag("compost_ready", "0") !== "1") return false;
    if (!ctx.spendStamina(1, "heavy", false, "Gathering Compost")) return false;
    const hadInvasive = ctx.getFlag("compost_has_invasive", "0") === "1";

    ctx.withTx(() => {
      ctx.setFlag("compost_ready", "0");
      ctx.setFlag("compost_has_invasive", "0");
      if (hadInvasive) {
        ctx.addItemQty("ITEM_COMPOST", 1);
        ctx.addLog("Compost Lesson", "Invasive Runners Sprouted!", "Live invasive weeds survived the cool cedar compost pile, cutting this batch to +1 Compost. Pull and discard invasives next time!");
      } else {
        ctx.addItemQty("ITEM_COMPOST", 2);
        ctx.addLog("Compost", "Gathered Rich Compost", "Collected +2 Rich Compost from the cedar bin.");
      }
      ctx.awardXp("compost_gather", "SKILL_TAPROOT_SPADE");
    });

    ctx.triggerHaptic(16);
    ctx.renderAll();
    ctx.saveDb();
    if (hadInvasive) {
      ctx.openModal("Watch Out: Invasive Runners Sprouted!", `
        <div class="warn-banner">
          <strong>Cool Compost Lesson:</strong> Live invasive roots or runners tossed into the cedar bin survived overnight and sprouted tangles!
        </div>
        <p class="u-note">
          You salvaged <strong>+1 Rich Compost</strong> instead of +2. In the real world, backyard compost bins rarely get hot enough to kill creeping weeds like Creeping Charlie or Thistle. Always <strong>Pull &amp; Discard</strong> live invasives instead!
        </p>
        <button class="act-btn primary u-full" data-action="close-modal">Good Catch</button>
      `);
    } else {
      ctx.showToast("Gathered +2 Rich Compost!");
    }
    return true;
  }

  function clearFirePit() {
    if (ctx.getIntFlag("total_day", 1) < 3) {
      ctx.showToast("Fire Pit opens on Day 3.", "warn");
      return false;
    }
    if (!ctx.spendStamina(2, "heavy", false, "Clearing Fire Pit")) return false;
    ctx.withTx(() => {
      ctx.setFlag("FIRE_PIT_CLEARED", "1");
      ctx.addItemQty("ITEM_HARDWOOD_TWIGS", 2);
      ctx.awardXp("biochar_step", "SKILL_MULCH_RETENTION");
      ctx.addLog("Fire Pit", "Fire Pit Cleared", "Ready for 3-step Biochar burns. Wait 1 action between steps; coals burn out at action 5.");
    });
    ctx.triggerHaptic(16);
    ctx.showToast("Fire Pit cleared (+2 Twigs)!");
    ctx.renderAll();
    ctx.saveDb();
    ctx.openFieldGuide("biochar", true, false);
    return true;
  }

  function stepBiochar() {
    if (ctx.getFlag("biochar_done_today", "0") === "1") {
      ctx.showToast("Biochar done for today.", "warn");
      return false;
    }
    const stage = ctx.getIntFlag("biochar_stage", 0);
    const acts = ctx.getIntFlag("biochar_stage_actions", 0);

    if (stage === 0) {
      if (ctx.getItemQty("ITEM_LEAVES") < 2) { ctx.showToast("Need 2 Dry Leaves to light Fire Pit.", "warn"); return false; }
      if (!ctx.spendStamina(2, "heavy", true, "Lighting Biochar")) return false;
      ctx.withTx(() => {
        ctx.addItemQty("ITEM_LEAVES", -2);
        ctx.setFlag("biochar_stage", "1");
        ctx.setFlag("biochar_stage_actions", "0");
        ctx.awardXp("biochar_step", "SKILL_MULCH_RETENTION");
        ctx.addLog("Fire Pit", "Biochar Lit (1/3)", "Do 1 to 4 actions, then Tend Airflow.");
      });
      ctx.triggerHaptic(16);
      ctx.showToast("Biochar Lit (1/3). Do 1-4 actions, then Tend.");
    } else if (stage === 1) {
      if (acts < 1) { ctx.showToast("Do 1 other action before Tending.", "warn"); return false; }
      if (!ctx.spendStamina(1, "heavy", true, "Tending Biochar")) return false;
      ctx.withTx(() => {
        ctx.setFlag("biochar_stage", "2");
        ctx.setFlag("biochar_stage_actions", "0");
        ctx.awardXp("biochar_step", "SKILL_MULCH_RETENTION");
      });
      ctx.triggerHaptic(14);
      ctx.showToast("Tended (2/3). Do 1-4 actions, then Quench.");
    } else if (stage === 2) {
      if (acts < 1) { ctx.showToast("Do 1 other action before Quenching.", "warn"); return false; }
      if (!ctx.spendStamina(2, "soil", true, "Quenching Biochar")) return false;
      ctx.withTx(() => {
        ctx.setFlag("biochar_stage", "0");
        ctx.setFlag("biochar_stage_actions", "0");
        ctx.setFlag("biochar_done_today", "1");
        ctx.addItemQty("ITEM_BIOCHAR", 2);
        ctx.addItemQty("ITEM_WOOD_ASH", 1);
        ctx.bumpDailyStat("biochar", 1);
        ctx.awardXp("biochar_quench", "SKILL_MULCH_RETENTION");
        ctx.addLog("Fire Pit", "Biochar Collected", "+2 Charged Biochar and +1 Clean Wood Ash.");
      });
      ctx.triggerHaptic([14, 24, 18]);
      ctx.showToast("Quenched! +2 Biochar, +1 Wood Ash.");
    }
    ctx.renderAll();
    ctx.saveDb();
    return true;
  }

  function exploreYard() {
    const used = ctx.getIntFlag("daily_forage_scouts", 0);
    if (used >= ctx.DAILY_FORAGE_CAP) {
      ctx.showToast(`Yard fully scouted today (${ctx.DAILY_FORAGE_CAP}/${ctx.DAILY_FORAGE_CAP}). Check back tomorrow!`, "warn");
      return false;
    }
    if (!ctx.spendStamina(2, "scout", false, "Foraging Yard")) return false;
    const season = ctx.getFlag("season", "Spring");
    const totalDay = ctx.getIntFlag("total_day", 1);
    const pool = ctx.PLANT_PACK.yardForagePool.filter((f) => f.seasons.includes(season) && totalDay >= f.min_total_day);
    // US-3.22: Reliable Dry Leaves balance so mulching, composting, and swaps do not starve each other
    const lowLeaves = ctx.getItemQty("ITEM_LEAVES") < 4;
    let pick = null;
    if (Math.random() < (lowLeaves ? 0.55 : 0.30)) {
      pick = pool.find((f) => f.item_id === "ITEM_LEAVES") || null;
    }
    if (!pick) pick = pool[Math.floor(Math.random() * pool.length)] || ctx.PLANT_PACK.yardForagePool[0];
    const bonusLeaves = pick.item_id === "ITEM_LEAVES" ? 1 : (Math.random() < 0.5 ? 1 : 0);
    let earnedPt = null;
    ctx.withTx(() => {
      ctx.setFlag("daily_forage_scouts", used + 1);
      ctx.addItemQty(pick.item_id, pick.qty);
      if (bonusLeaves > 0) ctx.addItemQty("ITEM_LEAVES", bonusLeaves);
      if (pick.crop_id) {
        ctx.execSql("INSERT OR IGNORE INTO discovered_plants (crop_id, unlocked_day, source) VALUES (?, ?, 'YARD_FORAGE')",
          [pick.crop_id, totalDay]);
      }
      earnedPt = ctx.awardXp("forage", "SKILL_ROOT_HANDLING");
      ctx.addLog("Forage", `Found ${pick.title} (+${pick.qty})`, pick.edu);
      ctx.triggerDiscoveryRoll("YARD_FORAGE");
    });
    ctx.triggerHaptic(14);
    const bNote = (bonusLeaves > 0 && pick.item_id !== "ITEM_LEAVES") ? ` +${bonusLeaves} Leaves` : "";
    ctx.showToast(`Foraged +${pick.qty + (pick.item_id === "ITEM_LEAVES" ? bonusLeaves : 0)} ${pick.title}${bNote} (${used + 1}/${ctx.DAILY_FORAGE_CAP})`);
    ctx.renderAll();
    ctx.saveDb();
    if (ctx.maybeTriggerYardForageStory && ctx.maybeTriggerYardForageStory()) return true;
    if (earnedPt) ctx.maybeOpenUnlockModal("skill_points");
    else ctx.maybeOpenUnlockModal("fence_swap");
    return true;
  }

  function getTodayCritter() {
    const list = ctx.SPRING.critterVisitors;
    return list[(ctx.getIntFlag("total_day", 1) - 1) % list.length] || list[0];
  }

  function neighborSwap(preferredMode = "auto") {
    if (ctx.getFlag("neighbor_swap_done_today", "0") === "1") { ctx.showToast("Already swapped today.", "warn"); return false; }
    const pay = ctx.findSwapPayment ? ctx.findSwapPayment(preferredMode) : null;
    if (!pay) {
      ctx.showToast("Need 2 Dry Leaves, 2 Wild Herbs, 2 Greens, or 1 Wood Ash to swap.", "warn");
      return false;
    }
    if (!ctx.spendStamina(2, "scout", false, "Fence Swap")) return false;
    const critter = getTodayCritter();
    let earnedPt = null;
    ctx.withTx(() => {
      ctx.addItemQty(pay.itemId, -pay.qty);
      ctx.setFlag("neighbor_swap_done_today", "1");
      const disc = ctx.triggerDiscoveryRoll("NEIGHBOR_SWAP");
      if (!disc.foundNew) {
        ctx.addItemQty("ITEM_CLOVER_SEED", 1);
        ctx.addItemQty("ITEM_COMPOST", 1);
        ctx.showToast(`${critter.name} traded ${pay.qty} ${ctx.formatItemName(pay.itemId)} for +1 Compost & +1 Clover!`);
      }
      earnedPt = ctx.awardXp("neighbor_swap", "SKILL_ROOT_HANDLING");
    });
    ctx.triggerHaptic(14);
    ctx.renderAll();
    ctx.saveDb();
    if (earnedPt) ctx.maybeOpenUnlockModal("skill_points");
    return true;
  }

  window.PURR_SIM_YARD = {
    init(c) { ctx = c; },
    checkBirdFeeder,
    checkBirdFeederFromMorning,
    clearGardenFog,
    scoutForTreegle,
    rebuildCompostBin,
    rebuildColdFrame,
    layerCompost,
    gatherCompost,
    clearFirePit,
    stepBiochar,
    exploreYard,
    getTodayCritter,
    neighborSwap
  };
})();
