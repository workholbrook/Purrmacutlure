// Purr-maculture v6.2.0-c2a-spring-mvp - Stash, Decision Gates, Daily Rhythm & Telemetry (ZERO DOM calls)
// Zero em dashes, zero en dashes, zero inline onclicks
(function () {
  "use strict";

  let ctx = null;

  function craftTea(kind) {
    const isYarrow = kind === "yarrow";
    const herbId = isYarrow ? "ITEM_YARROW" : "ITEM_PLANTAIN";
    const outId = isYarrow ? "ITEM_YARROW_TEA" : "ITEM_PLANTAIN_TEA";
    const name = isYarrow ? "Yarrow Calm Tea" : "Plantain Tummy Tea";
    if (ctx.getItemQty(herbId) < 1) { ctx.showToast(`Need 1 ${isYarrow ? "Yarrow" : "Plantain"}.`, "warn"); return false; }
    if (!ctx.spendStamina(1, "soil", false, `Brewing ${name}`)) return false;
    ctx.withTx(() => {
      ctx.addItemQty(herbId, -1);
      ctx.addItemQty(outId, 1);
      ctx.awardXp("tea_brew", "SKILL_TAPROOT_SPADE");
    });
    ctx.triggerHaptic(14);
    ctx.showToast(`Brewed +1 ${name}`);
    ctx.renderAll();
    ctx.saveDb();
    return true;
  }

  function useStashItem(itemId) {
    if (ctx.getItemQty(itemId) < 1) return false;
    const cat = ctx.getActiveCat();
    if (!cat) return false;
    if (itemId === "ITEM_WINDOW_PANE") {
      if (ctx.openColdFrameUpgradeModal) ctx.openColdFrameUpgradeModal();
      return true;
    }
    if (itemId === "ITEM_RASPBERRY_START") {
      return ctx.plantBerryStart ? ctx.plantBerryStart() : false;
    }
    if (itemId === "ITEM_YARROW_TEA") {
      ctx.withTx(() => {
        ctx.addItemQty(itemId, -1);
        ctx.execSql("UPDATE cats SET debuff = '', debuff_turns = 0, stamina = MIN(max_stamina, stamina + 2) WHERE cat_id = ?", [cat.cat_id]);
      });
      ctx.showToast(`${cat.name} cleared giggles (+2⚡)`);
    } else if (itemId === "ITEM_PLANTAIN_TEA") {
      ctx.withTx(() => {
        ctx.addItemQty(itemId, -1);
        ctx.setFlag("DORA_TUMMY_UPSET", "0");
        ctx.execSql("UPDATE cats SET stamina = MIN(max_stamina, stamina + 2) WHERE cat_id = ?", [cat.cat_id]);
      });
      ctx.showToast("Cured Dora's tummy (+2⚡)");
    } else {
      const it = ctx.qOne("SELECT * FROM inventory WHERE item_id = ?", [itemId]);
      const tags = it ? JSON.parse(it.tags_json || "{}") : {};
      if (!tags.catSnack) return false;
      const gain = tags.snackStamina || 2;
      ctx.withTx(() => {
        ctx.addItemQty(itemId, -1);
        ctx.execSql("UPDATE cats SET stamina = MIN(max_stamina, stamina + ?) WHERE cat_id = ?", [gain, cat.cat_id]);
      });
      ctx.showToast(`${cat.name} +${gain}⚡ (${it.name})`);
    }
    ctx.triggerHaptic(14);
    ctx.renderAll();
    ctx.saveDb();
    return true;
  }

  function eatDryKibble() {
    const cap = ctx.getIntFlag("kibble_cap", 0);
    const used = ctx.getIntFlag("kibble_used", 0);
    if (cap <= 0) { ctx.showToast("Dry Kibble unlocks on Day 5.", "warn"); return false; }
    if (used >= cap) { ctx.showToast("No Kibble left today. Serve Wet Food to rest.", "warn"); return false; }
    const cats = ctx.qAll("SELECT * FROM cats WHERE unlocked = 1");
    ctx.withTx(() => {
      ctx.setFlag("kibble_used", used + 1);
      for (const c of cats) {
        ctx.execSql("UPDATE cats SET stamina = MIN(max_stamina, stamina + 4) WHERE cat_id = ?", [c.cat_id]);
      }
    });
    ctx.triggerHaptic(16);
    ctx.showToast(`Dry Kibble! Crew +4⚡ (${used + 1}/${cap})`);
    ctx.renderAll();
    ctx.saveDb();
    return true;
  }

  function findNextDecisionGate() {
    const day = ctx.getIntFlag("day", 1);
    if (ctx.getFlag("season", "Spring") !== "Spring") return null;
    const pendingId = ctx.getFlag("pending_gate_id", "");
    if (pendingId && ctx.SPRING.decisionGates[pendingId]) return ctx.SPRING.decisionGates[pendingId];
    return Object.values(ctx.SPRING.decisionGates).find((g) => {
      if (g.day > day || ctx.getFlag("GATE_DONE_" + g.gate_id, "0") === "1") return false;
      if (g.req_cat_id) {
        const c = ctx.qOne("SELECT unlocked FROM cats WHERE cat_id = ?", [g.req_cat_id]);
        if (!c || c.unlocked !== 1) return false;
      }
      if (g.req_plot_id) {
        const p = ctx.qOne("SELECT unlocked FROM plots WHERE plot_id = ?", [g.req_plot_id]);
        if (!p || p.unlocked !== 1) return false;
      }
      return true;
    }) || null;
  }

  function checkAndOpenDecisionGate() {
    const target = findNextDecisionGate();
    if (!target) return false;
    ctx.setFlag("pending_gate_id", target.gate_id);
    const cat = ctx.SPRING.cats.find((c) => c.cat_id === target.speaker_cat_id) || ctx.SPRING.cats[0];
    const esc = ctx.esc;
    const choiceBtns = target.choices.map((ch) => `
      <button class="decision-choice-btn" data-action="resolve-decision" data-gate-id="${esc(target.gate_id)}" data-choice-id="${esc(ch.choice_id)}">
        <span class="decision-choice-title">${esc(ch.label)}</span>
        <span class="decision-choice-sub">${esc(ch.sublabel)}</span>
      </button>
    `).join("");

    ctx.openModal(target.title, `
      <div style="display:flex; align-items:center; gap:9px; margin-bottom:8px;">
        <span class="sprite-box lg">${ctx.getSpriteSvg(cat.sprite_key)}</span>
        <span class="badge amber">${esc(target.badge)}</span>
      </div>
      <p style="font-size:13.5px; margin:0 0 11px;">${esc(target.prompt)}</p>
      <div style="display:flex; flex-direction:column; gap:8px;">${choiceBtns}</div>
      <div style="margin-top:10px; text-align:right;">
        <button class="act-btn secondary compact" data-action="close-modal">Decide Later</button>
      </div>
    `);
    return true;
  }

  function resolveDecisionChoice(gateId, choiceId) {
    const gate = ctx.SPRING.decisionGates[gateId];
    const ch = gate ? gate.choices.find((x) => x.choice_id === choiceId) : null;
    if (!gate || !ch) return false;

    if (ch.item_costs) {
      for (const [id, need] of Object.entries(ch.item_costs)) {
        if (ctx.getItemQty(id) < need) {
          ctx.showToast(`Need ${need} ${id.replace("ITEM_", "").replace(/_/g, " ")}.`, "warn");
          return false;
        }
      }
    }

    const deltas = [];
    ctx.withTx(() => {
      for (const [id, need] of Object.entries(ch.item_costs || {})) {
        ctx.addItemQty(id, -need);
        deltas.push({ text: `-${need} ${id.replace("ITEM_", "").replace(/_/g, " ")}`, tone: "amber" });
      }
      for (const [id, qty] of Object.entries(ch.give_items || {})) {
        ctx.addItemQty(id, qty);
        deltas.push({ text: `+${qty} ${id.replace("ITEM_", "").replace(/_/g, " ")}`, tone: "green" });
      }
      if (ch.set_flag) {
        ctx.setFlag(ch.set_flag, "1");
        if (ch.set_flag === "DORA_TUMMY_UPSET") deltas.push({ text: "Tummy Upset (+1⚡)", tone: "red" });
      }
      if (ch.bonus_kibble) {
        ctx.setFlag("kibble_cap", ctx.getIntFlag("kibble_cap", 2) + ch.bonus_kibble);
        deltas.push({ text: `+${ch.bonus_kibble} Kibble`, tone: "green" });
      }
      if (ch.stamina_delta && ch.cat_id) {
        ctx.execSql("UPDATE cats SET stamina = MAX(0, MIN(max_stamina, stamina + ?)) WHERE cat_id = ?", [ch.stamina_delta, ch.cat_id]);
        deltas.push({ text: `${ch.stamina_delta > 0 ? "+" : ""}${ch.stamina_delta}⚡`, tone: ch.stamina_delta > 0 ? "green" : "neutral" });
      }
      const targetPlots = ch.target_plot
        ? ctx.qAll("SELECT plot_id FROM plots WHERE plot_id = ?", [ch.target_plot])
        : ctx.qAll("SELECT plot_id FROM plots WHERE unlocked = 1");
      for (const tp of targetPlots) {
        if (ch.plot_water_delta) ctx.execSql("UPDATE plots SET water = MAX(0, MIN(100, ROUND(water + ?))) WHERE plot_id = ?", [ch.plot_water_delta, tp.plot_id]);
        if (ch.plot_n_delta) ctx.execSql("UPDATE plots SET n = MAX(0, MIN(100, ROUND(n + ?))) WHERE plot_id = ?", [ch.plot_n_delta, tp.plot_id]);
        if (ch.plot_p_delta) ctx.execSql("UPDATE plots SET p = MAX(0, MIN(100, ROUND(p + ?))) WHERE plot_id = ?", [ch.plot_p_delta, tp.plot_id]);
        if (ch.plot_k_delta) ctx.execSql("UPDATE plots SET k = MAX(0, MIN(100, ROUND(k + ?))) WHERE plot_id = ?", [ch.plot_k_delta, tp.plot_id]);
        if (ch.plot_clay_delta) ctx.execSql("UPDATE plots SET clay = MAX(clay_floor, MIN(100, ROUND(clay + ?))) WHERE plot_id = ?", [ch.plot_clay_delta, tp.plot_id]);
        if (ch.plot_mulch_delta) ctx.execSql("UPDATE plots SET mulch_depth_inches = MIN(4, mulch_depth_inches + ?), season_mulch_events = season_mulch_events + 1 WHERE plot_id = ?", [ch.plot_mulch_delta, tp.plot_id]);
        if (ch.plot_compaction_event) ctx.execSql("UPDATE plots SET season_compaction_events = season_compaction_events + 1 WHERE plot_id = ?", [tp.plot_id]);
      }
      if (ch.plot_water_delta) deltas.push({ text: "Water Boost", tone: "blue" });
      if (ch.plot_clay_delta) deltas.push({ text: ch.plot_clay_delta < 0 ? "Loosened Clay" : "Packed Clay", tone: ch.plot_clay_delta < 0 ? "green" : "red" });
      if (ch.plot_mulch_delta) deltas.push({ text: `+${ch.plot_mulch_delta} in Mulch`, tone: "green" });
      if (ch.plot_n_delta) deltas.push({ text: "Fed Soil", tone: "green" });

      ctx.setFlag("GATE_DONE_" + gateId, "1");
      ctx.setFlag("pending_gate_id", "");
      ctx.awardXp("story_gate", "SKILL_YARD_PATTERNS");
      deltas.push({ text: "+8 XP · Systems", tone: "blue" });
      ctx.addLog("Decision", gate.title, ch.outcome);
    });

    ctx.triggerHaptic(16);
    ctx.renderAll();
    ctx.saveDb();
    ctx.openDecisionResultModal(gate, ch, deltas);
    return true;
  }

  function computeNextCalendar() {
    const curDay = ctx.getIntFlag("day", 1);
    const curSeason = ctx.getFlag("season", "Spring");
    const curYear = ctx.getIntFlag("year", 1);
    const curTotalDay = ctx.getIntFlag("total_day", 1);
    let nextDay = curDay + 1;
    let nextSeason = curSeason;
    let nextYear = curYear;
    let seasonChanged = false;
    if (nextDay > 14) {
      nextDay = 1;
      seasonChanged = true;
      const idx = (ctx.SEASON_ORDER.indexOf(curSeason) + 1) % 4;
      nextSeason = ctx.SEASON_ORDER[idx];
      if (idx === 0) nextYear += 1;
    }
    return { curDay, curSeason, curYear, curTotalDay, nextDay, nextSeason, nextYear, seasonChanged };
  }

  function requestServeWetFood() {
    ctx.triggerHaptic(14);
    const bioStage = ctx.getIntFlag("biochar_stage", 0);
    if (bioStage === 1 || bioStage === 2) {
      ctx.openModal("Biochar Coals Still Glowing!", `
        <p style="font-size:13px; margin-top:0;">Your Fire Pit batch is mid-burn (Step ${bioStage}/3). Sleeping now lets the coals go cold without Biochar.</p>
        <div class="btn-row">
          <button class="act-btn primary" data-action="close-modal">Stay Awake</button>
          <button class="act-btn warn" data-action="open-night-sleep">Sleep Anyway</button>
        </div>
      `);
      return;
    }
    openNightSleepStep();
  }

  function openNightSleepStep() {
    const cal = computeNextCalendar();
    const highlights = [];
    const pairs = [
      ["planted", (v) => `Planted ${v}`],
      ["harvested", (v) => `Harvested ${v}`],
      ["compost", () => "Compost Curing"],
      ["biochar", () => "Biochar Made"],
      ["discovered", (v) => `Found ${v} Species`],
      ["xp", (v) => `+${v} XP`]
    ];
    for (const [k, fmt] of pairs) {
      const val = ctx.getIntFlag("today_" + k, 0);
      if (val) highlights.push(fmt(val));
    }
    ctx.openSleepModal(Object.assign(cal, { highlights }));
  }

  function collectMorningGardenAlerts() {
    const alerts = [];
    if (ctx.getFlag("compost_ready", "0") === "1") {
      alerts.push("Cedar Compost Bin is ready! Tap Gather Compost in the Yard.");
    }
    for (const p of ctx.qAll("SELECT * FROM plots WHERE unlocked = 1 ORDER BY unlock_day ASC")) {
      const slots = ctx.qAll("SELECT * FROM plot_plants WHERE plot_id = ?", [p.plot_id]);
      let readyCount = 0, spentCount = 0, weedCount = 0, flowerWater = 0;
      for (const s of slots) {
        if (s.remnant_id) { weedCount++; continue; }
        if (s.crop_id === "CROP_EMPTY") continue;
        const c = ctx.H.getPlantById(s.crop_id);
        if (!c) continue;
        if (ctx.H.isSlotExhausted(c, s)) { spentCount++; continue; }
        if (ctx.H.getHarvestPreview(c, s, ctx.getEffectiveSpotSoil(p, s)).canHarvest) readyCount++;
        if (s.growth_stage === 4) flowerWater++;
      }
      if (readyCount) alerts.push(`${p.name}: ${readyCount} crop(s) ready to harvest!`);
      if (spentCount) alerts.push(`${p.name}: ${spentCount} spent plant(s) ready for Chop & Drop.`);
      if (weedCount) alerts.push(`${p.name}: ${weedCount} leftover plant(s) to Weed & Sort.`);
      if (flowerWater) alerts.push(`${p.name}: Water flowering crop for bonus yield.`);
      if (ctx.isPlotCrowded(slots)) alerts.push(`${p.name}: Companion spot is crowded by a main crop.`);
    }
    return alerts.slice(0, 5);
  }

  function tickPlotsOvernight(weatherKey, hasMulchSkill) {
    for (const p of ctx.qAll("SELECT * FROM plots WHERE unlocked = 1")) {
      const allSlots = ctx.qAll("SELECT * FROM plot_plants WHERE plot_id = ?", [p.plot_id]);
      const activeSlots = allSlots.filter((s) => s.crop_id !== "CROP_EMPTY" && s.crop_id !== "CROP_WEEDY");
      const livingSlots = activeSlots.filter((s) => !ctx.H.isSlotExhausted(ctx.H.getPlantById(s.crop_id), s));
      const guild = ctx.H.evaluatePlotGuild(livingSlots.map((s) => s.crop_id));
      const crowded = ctx.isPlotCrowded(allSlots);

      let evap = ctx.H.calcOvernightWaterEvap(p.mulch_depth_inches, weatherKey);
      if (p.has_biochar) evap = Math.max(2, Math.round(evap * 0.78));
      if (hasMulchSkill && (p.mulch_depth_inches || 0) >= 1) evap = Math.max(2, Math.round(evap * 0.90));
      evap = Math.max(2, Math.round(evap * (1 + (guild.waterEvapMod || 0))));

      const rawGuildN = guild.nBonus || 0;
      let nDelta = rawGuildN > 0 ? (p.n >= 75 ? 0 : p.n >= 65 ? rawGuildN * 0.4 : rawGuildN) : rawGuildN;
      let pDelta = 0, kDelta = 0, waterDelta = -evap;

      for (const s of activeSlots) {
        const crop = ctx.H.getPlantById(s.crop_id);
        if (!crop) continue;
        const eff = ctx.getEffectiveSpotSoil(p, s);
        if (ctx.H.isSlotExhausted(crop, s)) {
          waterDelta += Math.max(-1, ctx.roundOne(crop.daily_water * 0.08));
          ctx.execSql("UPDATE plot_plants SET watered_today = 0 WHERE slot_id = ?", [s.slot_id]);
          continue;
        }
        nDelta += crop.daily_n > 0 ? ((p.n >= 75) ? 0 : (p.n >= 65) ? ctx.roundOne(crop.daily_n * 0.4) : crop.daily_n) : crop.daily_n;
        pDelta += crop.daily_p;
        kDelta += crop.daily_k;
        waterDelta += crop.daily_water * 0.30;

        let step = 1.0 + (guild.growthMod || 0) - (crowded ? 0.15 : 0);
        if (eff.water < crop.need_water - 15) step *= 0.65;
        if (eff.clay > crop.max_clay + 10) step *= 0.8;
        if (s.shock_days > 0) step *= 0.5;
        if (weatherKey === "FROST_RISK" && !p.protects_frost && !crop.frost_hardy) step *= 0.4;
        const nextDays = ctx.roundOne((Number(s.days_grown) || 0) + ctx.clamp(step, 0.25, 1.4));
        const nextShock = Math.max(0, (s.shock_days || 0) - 1);
        const nextCd = Math.max(0, (s.harvest_cooldown_left || 0) - 1);
        let nextHealth = Number(s.health_pct) || 100;
        if (guild.healthDelta < 0) nextHealth = ctx.clamp(nextHealth + guild.healthDelta, 40, 100);
        else if (nextShock === 0 && eff.water >= 30 && nextHealth < 100) nextHealth = Math.min(100, nextHealth + 8);
        const nextStage = ctx.H.computeGrowthStage(crop, nextDays, { isVernalized: !!s.is_vernalized, establishedYears: s.established_years || 0 });
        const diff = (v) => Math.abs(v) < 0.5 ? 0 : ctx.roundOne(v * 0.85);
        ctx.execSql(`
          UPDATE plot_plants SET days_grown = ?, growth_stage = ?, watered_today = 0, shock_days = ?,
            harvest_cooldown_left = ?, health_pct = ?, spot_n_mod = ?, spot_p_mod = ?, spot_k_mod = ?,
            spot_water_mod = ?, spot_clay_mod = ? WHERE slot_id = ?
        `, [nextDays, nextStage, nextShock, nextCd, nextHealth, diff(s.spot_n_mod || 0), diff(s.spot_p_mod || 0),
          diff(s.spot_k_mod || 0), diff(s.spot_water_mod || 0), diff(s.spot_clay_mod || 0), s.slot_id]);
      }

      ctx.execSql("UPDATE plots SET n = ?, p = ?, k = ?, water = ?, clay = ?, tested_today = 0 WHERE plot_id = ?", [
        ctx.clamp(ctx.roundInt(p.n + nDelta), 0, 100), ctx.clamp(ctx.roundInt(p.p + pDelta), 0, 100),
        ctx.clamp(ctx.roundInt(p.k + kDelta), 0, 100), ctx.clamp(ctx.roundInt(p.water + waterDelta), 0, 100),
        ctx.clamp(ctx.roundInt(p.clay), ctx.roundInt(p.clay_floor), 100), p.plot_id
      ]);
    }
  }

  function confirmAdvanceToMorning() {
    const cal = computeNextCalendar();
    const weatherKey = ctx.getFlag("weather_key", "MILD_SUN");
    const recapNotes = [];
    const hasMulchSkill = ctx.hasActiveSkill("SKILL_MULCH_RETENTION");
    const resetFlags = [
      "biochar_stage", "biochar_stage_actions", "biochar_done_today", "feeder_checked_today",
      "neighbor_swap_done_today", "daily_forage_scouts", "daily_discovery_rolls", "kibble_used",
      "today_planted", "today_harvested", "today_compost", "today_biochar", "today_discovered", "today_xp"
    ];

    ctx.withTx(() => {
      if (ctx.getFlag("compost_curing", "0") === "1") {
        ctx.setFlag("compost_curing", "0");
        ctx.setFlag("compost_ready", "1");
        recapNotes.push("Cedar Compost finished curing overnight! Tap Gather Compost in the Yard.");
      }
      for (const k of resetFlags) ctx.setFlag(k, "0");

      let nextKibbleCap = 2;
      if (cal.nextYear === 1 && cal.nextSeason === "Spring" && cal.nextDay < 5) nextKibbleCap = 0;
      else if (cal.nextSeason === "Spring" && cal.nextDay === 13) nextKibbleCap = 1;
      ctx.setFlag("kibble_cap", nextKibbleCap);
      if (cal.nextYear === 1 && cal.nextSeason === "Spring" && cal.nextDay === 5) recapNotes.push("Dry Kibble bowls are now open (+4 energy per cat, 2/2)!");
      if (cal.nextYear === 1 && cal.nextSeason === "Spring" && cal.nextDay === 6) recapNotes.push("Frost Watch cleared! Warm veggies are in their Ideal Window outdoors.");

      ctx.execSql("UPDATE cats SET stamina = max_stamina, debuff_turns = MAX(0, debuff_turns - 1)");
      ctx.execSql("UPDATE cats SET debuff = '' WHERE debuff_turns = 0");
      tickPlotsOvernight(weatherKey, hasMulchSkill);

      if (cal.nextSeason === "Spring" && cal.nextYear === 1) {
        for (const np of ctx.qAll("SELECT plot_id, name FROM plots WHERE unlocked = 0 AND unlock_day <= ? AND plot_id != 'PLOT_COLD_FRAME'", [cal.nextDay])) {
          ctx.execSql("UPDATE plots SET unlocked = 1 WHERE plot_id = ?", [np.plot_id]);
          recapNotes.push(`Unlocked ${np.name}! Sort its leftover plants.`);
          ctx.addLog("Plot", `Unlocked ${np.name}`, "Sort its overwintered plants and run Doc's Paw Soil Test.");
        }
      }
      if (ctx.tickBerryPatchOvernight) {
        const bpNote = ctx.tickBerryPatchOvernight(cal.nextSeason, cal.nextYear);
        if (bpNote) recapNotes.push(bpNote);
      }
      if (cal.seasonChanged) {
        for (const p of ctx.qAll("SELECT * FROM plots")) {
          const newFloor = ctx.H.recalculateBedClayFloor(p.clay_floor, {
            mulchEvents: p.season_mulch_events, taprootEvents: p.season_taproot_events,
            biocharEvents: p.season_biochar_events, compactionEvents: p.season_compaction_events
          });
          const decayedMulch = Math.max(0, ctx.roundOne((p.mulch_depth_inches || 0) - 0.5));
          ctx.execSql("UPDATE plots SET clay_floor = ?, clay = MAX(?, clay), mulch_depth_inches = ?, season_mulch_events = 0, season_taproot_events = 0, season_biochar_events = 0, season_compaction_events = 0 WHERE plot_id = ?",
            [newFloor, newFloor, decayedMulch, p.plot_id]);
        }
        recapNotes.push(`Entered ${cal.nextSeason} (Year ${cal.nextYear})! Bed clay floors updated.`);
        if (ctx.ENABLE_PLAYTEST_MODAL && cal.curSeason === "Spring" && cal.curYear === 1 && ctx.getFlag("day14_playtest_modal_seen", "0") !== "1") {
          ctx.setFlag("playtest_modal_pending", "1");
        }
      }

      ctx.setFlag("day", cal.nextDay);
      ctx.setFlag("season", cal.nextSeason);
      ctx.setFlag("year", cal.nextYear);
      ctx.setFlag("total_day", cal.curTotalDay + 1);
      ctx.setFlag("weather_headline", "Check East Porch Feeder");
      ctx.syncReadySkillStates();
      ctx.setExpandedPlotId(null);
      ctx.setActiveTab("yard");
      ctx.setActiveCatId("CAT_HOPE");
    });

    const beat = (cal.nextSeason === "Spring" && ctx.SPRING.dayBeats[cal.nextDay]) || {
      title: `${cal.nextSeason} Day ${cal.nextDay}`, tip: "Check the Bird Feeder and tend your garden beds."
    };
    ctx.addLog("Morning", beat.title, beat.tip);
    ctx.triggerHaptic(14);
    ctx.applyWeatherAtmosphere();
    ctx.renderAll();
    ctx.saveDb();
    ctx.openMorningBriefingModal(recapNotes);
  }

  function finishMorningModal() {
    ctx.closeModal();
    if (ctx.ENABLE_PLAYTEST_MODAL && ctx.getFlag("playtest_modal_pending", "0") === "1") {
      ctx.setFlag("playtest_modal_pending", "0");
      ctx.setFlag("day14_playtest_modal_seen", "1");
      ctx.saveDb();
      ctx.openDay14PlaytestModal();
      return;
    }
    if (ctx.handleMorningStoryTick && ctx.handleMorningStoryTick()) return;
    const openedGate = checkAndOpenDecisionGate();
    if (!openedGate && ctx.getFlag("season", "Spring") === "Spring" && ctx.getIntFlag("year", 1) === 1 && ctx.getIntFlag("day", 1) === 5) {
      ctx.maybeOpenUnlockModal("dry_kibble");
    }
  }

  function buildPlaytestTelemetry() {
    const flags = {};
    for (const r of ctx.qAll("SELECT flag_key, flag_val FROM story_flags")) flags[r.flag_key] = r.flag_val;
    return {
      app_version: ctx.APP_VERSION, schema_version: ctx.SCHEMA_VERSION, region_id: ctx.REGION_ID,
      storage_mode: ctx.getStorageMode(), exported_at: new Date().toISOString(), flags,
      discovered_count: ctx.qOne("SELECT COUNT(*) AS c FROM discovered_plants").c,
      skill_buckets: ctx.qAll("SELECT * FROM skill_buckets"), skills: ctx.qAll("SELECT * FROM crew_skills"),
      cats: ctx.qAll("SELECT cat_id, name, stamina, max_stamina, unlocked, debuff, debuff_turns FROM cats"),
      plots: ctx.qAll("SELECT * FROM plots"), plot_plants: ctx.qAll("SELECT * FROM plot_plants")
    };
  }

  window.PURR_SIM_RHYTHM = {
    init(c) { ctx = c; },
    craftTea, useStashItem, eatDryKibble, checkAndOpenDecisionGate, resolveDecisionChoice,
    computeNextCalendar, requestServeWetFood, openNightSleepStep, collectMorningGardenAlerts,
    confirmAdvanceToMorning, finishMorningModal, buildPlaytestTelemetry
  };
})();
