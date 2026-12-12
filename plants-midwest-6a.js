/* ============================================================================
 * Purr-maculture Region Pack — plants-midwest-6a.js
 * Region: Heartland Midwest · ZIP 46845 (Fort Wayne, Allen County, IN) · USDA 6a
 * Schema Version: 6.1 | 47 Botanical Species + 2 System Slots (49 Total)
 * Time Scale: 1/10 Real-Time Days | 4 Seasons x 14 Days = 56 Days/Year
 * Features:
 *   - Regional climate/soil metadata (regionMeta) for multi-biome drop-in packs
 *   - Start-small random discovery system (starterLoadout + discoveryConfig)
 *   - Skill-gated transplanting & survival risk (transplantConfig + per-plant)
 *   - Variable yields driven by sun, rain/moisture, nutrients, clay & guilds
 *   - 6-stage lifecycle (0:SEED .. 5:MATURE), Culinary vs. Botanical maturity,
 *     1x/day multi-harvest, planting windows, guild/rotation rules & season transitions
 * ============================================================================ */
(() => {
  const REGION_ID = "midwest-6a";
  const SEASON_OFFSETS = { Spring: 0, Summer: 14, Autumn: 28, Winter: 42 };
  const SEASON_CODES = { Sp: "Spring", Su: "Summer", Au: "Autumn", Wi: "Winter" };
  const LOC_MAP = {
    M: "Main_Bed", E: "Margin_Edge", P: "Porch_Container",
    O: "Orchard_Ring", H: "Dead_Hedge_Margin", L: "Lawn_Edge", I: "Indoor_Server_Tray"
  };
  const SRC_MAP = {
    BF: "BIRD_FEEDER", YF: "YARD_FORAGE", CV: "COMPOST_VOLUNTEER",
    PS: "PORCH_SALVAGE", DH: "DEAD_HEDGE_EDGE", NS: "NEIGHBOR_SWAP"
  };
  const SKILL_MAP = {
    RH: "SKILL_ROOT_HANDLING", HO: "SKILL_HARDENING_OFF",
    CT: "SKILL_COMPOST_TEA_DIP", SC: "SKILL_SAPLING_CARE", TS: "SKILL_TAPROOT_SPADE"
  };

  const w = (season, s, e, note) => ({
    season, season_day_start: s, season_day_end: e,
    year_day_start: SEASON_OFFSETS[season] + s,
    year_day_end: SEASON_OFFSETS[season] + e, note
  });

  const W = {
    NONE: [],
    SP1_7_AU4_11: [w("Spring",1,7,"Dormant bare-root or container planting in cool spring soil."),w("Autumn",4,11,"Ideal fall root establishment before ground freeze.")],
    SP2_10_AU1_6: [w("Spring",2,10,"Set crowns early in spring for first-year runners and fall fruit."),w("Autumn",1,6,"Autumn runners establish before winter mulch.")],
    SP6_14_SU1_4: [w("Spring",6,14,"Plant after average last frost (May 1–10) once soil hits 60°F+."),w("Summer",1,4,"Early summer succession window while heat allows full maturity.")],
    SP8_14_SU1_5: [w("Spring",8,14,"Very tender heat-lover; transplant/sow ~2 weeks post-frost."),w("Summer",1,5,"Early summer planting for peak Midwest warmth.")],
    SP7_13: [w("Spring",7,13,"Long-season warm crop; must start late Spring to mature before Oct frost.")],
    SP8_14_SU1_3: [w("Spring",8,14,"Needs warm post-frost soil and long summer heat."),w("Summer",1,3,"Last chance to ripen before Autumn frost.")],
    SP8_14_SU1_4: [w("Spring",8,14,"Transplant or sow in warm post-frost soil."),w("Summer",1,4,"Early summer heat ripens melons by early Autumn.")],
    SP9_14: [w("Spring",9,14,"Set slips late Spring (May 20–June 10) for 14-day run before frost.")],
    SP6_14_SU1_10: [w("Spring",6,14,"Direct sow after last frost once soil reaches 60°F."),w("Summer",1,10,"Succession sow through mid-Summer for continuous N-fixing harvests.")],
    SP1_6_AU1_7: [w("Spring",1,6,"Cool spring window; fails germination if soil reaches ≥85°F."),w("Autumn",1,7,"Prime cool autumn window after peak August heat passes.")],
    SP3_9_AU1_5: [w("Spring",3,9,"Semi-hardy sowing 2–4 weeks before last frost."),w("Autumn",1,5,"Early autumn sowing before hard freeze.")],
    SP1_7_AU1_8: [w("Spring",1,7,"Early spring clay-drilling cover ahead of summer beds."),w("Autumn",1,8,"Prime autumn sowing—winter-kills naturally in Zone 6a to aerate clay!")],
    SP1_7_AU1_6: [w("Spring",1,7,"Frost-hardy sowing 4–6 weeks before last spring frost."),w("Autumn",1,6,"Crisp autumn sowing; light frost sweetens flavor.")],
    SP1_7: [w("Spring",1,7,"Plant seed potatoes 4–6 weeks before last frost under straw mulch.")],
    SP1_6_AU1_8_WI1_14: [w("Spring",1,6,"Cold-hardy early sowing; bolts rapidly once Summer heat hits."),w("Autumn",1,8,"Overwinters under leaf mulch or cold frame for early Spring greens!"),w("Winter",1,14,"Can grow indoors on Zone 0 VR-Server Microgreen Tray.")],
    SP2_7_AU1_7_WI1_14: [w("Spring",2,7,"Semi-hardy spring sowing; bolts when soil hits ≥85°F."),w("Autumn",1,7,"Sweet autumn leaves in crisp evening temps."),w("Winter",1,14,"Indoor Zone 0 VR-Server Microgreen Tray crop.")],
    SP1_14_SU8_14_AU1_8: [w("Spring",1,14,"Sow all Spring as living mulch or clay-edge cover."),w("Summer",8,14,"Late-summer relay sowing beneath mature Tomatoes/Corn."),w("Autumn",1,8,"Autumn cover crop locks Nitrogen over Zone 6a winter.")],
    SP1_10_AU1_8: [w("Spring",1,10,"Establishes rapidly in cool-to-mild spring soil."),w("Autumn",1,8,"Sets deep roots ahead of Zone 6a winter dormancy.")],
    SP6_14_SU1_7: [w("Spring",6,14,"Sow along warm bed borders right after last spring frost."),w("Summer",1,7,"Fast summer companion border planting.")],
    SP1_14: [w("Spring",1,14,"Naturalized weed spreading aggressively in cool damp clay.")],
    SP7_14_SU1_10: [w("Spring",7,14,"Emerges in late Spring as soil warms."),w("Summer",1,10,"Thrives in hot, dry summer sun as a succulent living mulch!")],
    SP1_10_AU1_6: [w("Spring",1,10,"Year-1 deep taproot remediation for severe compacted clay."),w("Autumn",1,6,"Establishes taproot before winter dormancy.")],
    SP3_14_SU1_6: [w("Spring",3,14,"Semi-hardy spring companion sowing alongside food beds."),w("Summer",1,6,"Summer succession for autumn blooms.")]
  };

  const hydrateYield = (arr) => (arr || []).map(([id, qty, sc]) => ({
    item_id: id.startsWith("ITEM_") ? id : "ITEM_" + id,
    qty,
    scalesWithWater: sc !== 0
  }));

  const hydrateNeighbors = (arr) => (arr || []).map(x =>
    /^[A-Z0-9_]+$/.test(x) ? "CROP_" + x : x
  );

  const mkCrop = (r) => {
    const [
      sid, label, name, sci, family, category, role,
      slot_type, slot_affinity, lifecycle_type, perennial, vern, juv,
      [daily_n, daily_p, daily_k, daily_water],
      [need_n, need_p, need_k, max_clay, need_water, sun_min, taproot_decompaction],
      [act_cul, act_bot, game_cul, game_bot, stage_days],
      [harvest_mode, mh, max_h, mh_note],
      [seed_s, cul_y, bot_y],
      [hardiness, heat_bolt, wKey, locStr, winter_behavior, self_seed],
      [pullA, chopA],
      [invasive_status, nematode_status, jug_tol, prod_jug],
      [goodN, badN],
      [unlock_tier, sprite_key, edu_note],
      [dStarter, dRarity, dWeight, dFindAs, dSrcs, dSeasons, dMinYr, dPrereq],
      [tDirect, tTrans, tSens, tBaseSurv, tMinSkill, tShock, tSkills],
      [yMin, yBase, yMax, [sMin, sIdeal, sMax, sShadePen, sScorchPen], [wMin, wIdeal, wRot], yExN, [wtSun, wtWat, wtNut, wtClay]],
      tags
    ] = r;
    const plantId = "CROP_" + sid;
    const culinary_yield = hydrateYield(cul_y);
    const botanical_yield = hydrateYield(bot_y);
    return {
      plantId, crop_id: plantId, label, name, scientific_name: sci,
      family, category, role, slot_type, slot_affinity, lifecycle_type,
      perennial, needs_vernalization: !!vern, juvenile_seasons_to_bear: juv,
      daily_n, daily_p, daily_k, daily_water,
      need_n, need_p, need_k, max_clay, need_water, sun_min, taproot_decompaction,
      actual_culinary_days: act_cul, actual_botanical_days: act_bot,
      game_culinary_day: game_cul, game_botanical_day: game_bot, mature_days: game_cul,
      stage_days, harvest_mode, multi_harvest: !!mh,
      harvest_cooldown_days: mh ? 1 : null, max_harvests_per_cycle: max_h,
      multi_harvest_note: mh_note,
      seed_item_id: seed_s ? "ITEM_" + seed_s : null,
      culinary_yield, botanical_yield,
      yield_item_id: culinary_yield[0] ? culinary_yield[0].item_id : null,
      yield_qty: culinary_yield[0] ? culinary_yield[0].qty : 0,
      hardiness, heat_bolt_risk: !!heat_bolt,
      planting_windows: W[wKey] || [],
      allowed_locations: [...locStr].map(ch => LOC_MAP[ch]),
      winter_behavior, self_seeds_at_botanical: !!self_seed,
      clearing_effects: {
        pull: {
          om: pullA[0], clay: pullA[1], n: pullA[2], p: pullA[3], k: pullA[4], water: pullA[5],
          regrowth_risk: !!pullA[6],
          note: pullA[7] || `Pulling disturbs soil pores (${pullA[0]} OM, +${pullA[1]} Clay).`
        },
        chop_drop: {
          om: chopA[0], clay: chopA[1], n: chopA[2], p: chopA[3], k: chopA[4], water: chopA[5],
          bonus_items: hydrateYield(chopA[6]),
          note: chopA[7] || `Chop & Drop returns mulch & keeps root channels (+${chopA[0]} OM, ${chopA[1]} Clay).`
        }
      },
      invasive_status, nematode_status, juglone_tolerant: !!jug_tol, produces_juglone: !!prod_jug,
      good_neighbors: hydrateNeighbors(goodN), bad_neighbors: hydrateNeighbors(badN),
      unlock_tier, sprite_key, edu_note,
      discovery: {
        starter: !!dStarter,
        rarity: dRarity,
        weight: dWeight,
        findable_as: dFindAs,
        sources: (dSrcs || []).map(c => SRC_MAP[c] || c),
        seasons: (dSeasons || []).map(c => SEASON_CODES[c] || c),
        min_year: dMinYr,
        prereq_tag: dPrereq
      },
      transplant: {
        can_direct_sow: !!tDirect,
        can_transplant: !!tTrans,
        root_sensitivity: tSens,
        base_survival_pct: tBaseSurv,
        min_skill_level: tMinSkill,
        shock_days: tShock,
        helpful_skills: (tSkills || []).map(c => SKILL_MAP[c] || c)
      },
      yield_profile: {
        min_qty: yMin,
        base_qty: yBase,
        max_qty: yMax,
        sun: { min_hours: sMin, ideal_hours: sIdeal, max_hours: sMax, shade_penalty: sShadePen, scorch_penalty: sScorchPen },
        water: { min: wMin, ideal: wIdeal, max_before_rot: wRot },
        excess_n_penalty: !!yExN,
        weights: { sun: wtSun, water: wtWat, nutrients: wtNut, soil_clay: wtClay }
      },
      tags: tags || []
    };
  };

  const RAW_CROPS = [
    ["EMPTY","Empty","Cleared Soil Bed","N/A","None","Open","Ready for planting","SYSTEM","SYSTEM","SYSTEM",0,0,0,[0,0,0,0],[0,0,0,100,0,"Any",0],[0,0,0,0,[0,0,0,0,0,0]],["NONE",0,null,"Empty living soil slot."],[null,[],[]],["NONE",0,"NONE","MEPOHI","NONE",0],[[0,0,0,0,0,0,0,"Already clear."],[0,0,0,0,0,0,[],"Nothing to chop."]],["None","NA",1,0],[[],[]],[0,"crop_empty","Open living soil. Rotate plant families to prevent pest buildup and balance N-P-K."],[1,"COMMON",0,[],[],[],1,null],[0,0,"NONE",100,0,0,[]],[0,0,0,[0,0,24,0,0],[0,0,100],0,[0.25,0.25,0.25,0.25]],["system"]],
    ["WEEDY","Weeds","Overgrown Legacy Weeds","Mixed ruderals","Mixed","Wild Cover","Wild Pioneer Cover","SYSTEM","SYSTEM","SYSTEM",0,0,0,[0,0,0,0],[0,0,0,100,0,"Any",0],[0,0,0,0,[0,0,0,0,0,0]],["NONE",0,null,"Clear via Chop & Drop to protect clay structure."],[null,[["CLOVER",1,0]],[["CLOVER",1,0]]],["PERENNIAL_6A",0,"NONE","MEL","DORMANT_PERENNIAL",1],[[-8,8,-2,0,0,-4,1,"Ripping exposes bare clay and leaves root fragments behind."],[8,-5,4,2,2,4,[["CLOVER",1,0]],"Chop & Drop cuts weeds at the crown so roots rot into humus."]],["Mixed volunteer cover","HOST_WEED",1,0],[[],[]],[0,"crop_weedy","Chop & Drop cuts weeds at the crown so roots rot into humus; Rip Out disturbs clay structure."],[1,"COMMON",0,[],[],[],1,null],[0,0,"NONE",100,0,0,[]],[0,0,0,[0,0,24,0,0],[0,0,100],0,[0.25,0.25,0.25,0.25]],["system"]],
    ["PAWPAW","Pawpaw","Pawpaw","Asimina triloba","Annonaceae","Fruit_Tree","Native Understory Fruit Tree","ORCHARD","ORCHARD","WOODY_PERENNIAL",1,0,5,[-1.5,-0.5,-1.5,-7],[35,30,40,60,45,"Dappled Shade",1],[140,140,14,14,[0,2,4,7,10,14]],["SYNCED",1,4,"Mature orchard tree allows 1×/day fruit gathering (up to 4 harvests/season) before autumn drop."],["PAWPAW_SEED",[["PAWPAW",3]],[["PAWPAW",3],["PAWPAW_SEED",2,0]]],["PERENNIAL_6A",0,"SP1_7_AU4_11","OH","DORMANT_PERENNIAL",0],[[-10,12,0,0,0,-5,0],[6,-2,0,0,2,0,[["HARDWOOD_TWIGS",2,0]],"Dormant pruning drops hardwood twigs for Dead Hedge & Biochar."]],["Native non-invasive multi-stem thicket","NA",1,0],[["CLOVER","YARROW","COMFREY","WILD_STRAWBERRY"],["Turfgrass"]],[3,"crop_pawpaw","Indiana native custard fruit thriving in dappled shade; pollinated by beetles & flies near the Dead Hedge."],[0,"RARE",10,["SEED","START"],["BF","DH","NS"],["Sp","Au"],2,"ORCHARD_OPEN"],[1,1,"WOODY_SAPLING",48,3,3,["SC","TS","CT"]],[2,3,6,[3,5.5,8.5,0.2,0.3],[30,57,92],0,[0.35,0.25,0.2,0.2]],["native","perennial","woody","multi_harvest"]],
    ["HAZELNUT","Hazelnut","American Hazelnut","Corylus americana","Betulaceae","Nut_Tree","Native Windbreak Nut Shrub","ORCHARD","ORCHARD","WOODY_PERENNIAL",1,0,3,[-1.0,-0.5,-1.0,-6],[30,25,35,65,40,"Full Sun",1],[150,150,15,15,[0,2,4,8,11,15]],["SYNCED",1,4,"Mature thicket allows 1×/day nut gathering (up to 4 harvests/season) during autumn drop."],["HAZELNUT_SEED",[["HAZELNUT",3]],[["HAZELNUT",3],["HAZELNUT_SEED",2,0]]],["PERENNIAL_6A",0,"SP1_7_AU4_11","OH","DORMANT_PERENNIAL",0],[[-10,10,0,0,0,-4,0],[6,-2,0,0,2,0,[["HARDWOOD_TWIGS",2,0]],"Coppiced canes supply Dead Hedge & Biochar stock."]],["Native thicket; needs 2nd Hazelnut for cross-pollination","NA",1,0],[["HAZELNUT","CLOVER","YARROW","DANDELION","WILD_STRAWBERRY"],["Turfgrass"]],[3,"crop_hazelnut","Hardy Midwest nut shrub forming windbreaks along Zone 5; cross-pollinates for protein-rich nuts."],[0,"RARE",12,["SEED","START"],["BF","DH","NS"],["Sp","Au"],2,"ORCHARD_OPEN"],[1,1,"WOODY_SAPLING",72,2,2,["SC","RH","CT"]],[2,3,6,[6,8.5,14.0,0.45,0.08],[25,52,85],0,[0.35,0.25,0.2,0.2]],["native","perennial","woody","multi_harvest"]],
    ["BLACK_WALNUT","Walnut","Black Walnut","Juglans nigra","Juglandaceae","Nut_Tree","Allelopathic Native Nut Tree","ORCHARD","ORCHARD","WOODY_PERENNIAL",1,0,8,[-1.0,-0.5,-1.0,-4],[25,25,30,75,30,"Full Sun",2],[150,150,15,15,[0,2,5,8,11,15]],["SYNCED",1,4,"Autumn nut drop allows 1×/day gathering (up to 4 harvests/season); keep husks off veggie beds."],["BLACK_WALNUT",[["BLACK_WALNUT",3],["WALNUT_HULL",2,0]],[["BLACK_WALNUT",3],["WALNUT_HULL",2,0]]],["PERENNIAL_6A",0,"SP1_7_AU4_11","OH","DORMANT_PERENNIAL",1],[[-12,12,0,0,0,0,1,"Deep native taproot; juglone persists in root zone even after cutting."],[4,0,0,0,0,0,[["HARDWOOD_TWIGS",2,0]],"Keep walnut husks & leaves off sensitive beds due to juglone."]],["Hard to remove volunteer; persistent juglone zone","NA",1,1],[["CLOVER","YARROW","PAWPAW"],["APPLE","TOMATO","PEPPER","POTATO"]],[3,"crop_black_walnut","Allelopathic native nut tree: roots & hulls emit juglone that kills Apples, Tomatoes, and Peppers in its drip line."],[0,"RARE",8,["SEED","START"],["BF","DH"],["Au","Sp"],2,"ORCHARD_OPEN"],[1,1,"WOODY_SAPLING",45,3,3,["SC","TS","CT"]],[2,3,6,[6,8.5,14.0,0.45,0.08],[15,42,85],0,[0.35,0.25,0.2,0.2]],["native","perennial","woody","taproot","multi_harvest","allelopathic","persistent_or_hard_to_remove"]],
    ["WILD_STRAWBERRY","Strawberry","Wild Strawberry","Fragaria virginiana","Rosaceae","Fruit_Ground","Living Groundcover Fruit","COMPANION","COMPANION","PERENNIAL_HERB",1,0,1,[-2.5,-1.5,-2.5,-9],[40,45,45,55,50,"Part–Full Sun",0],[60,60,6,6,[0,1,2,3,4,6]],["SYNCED",1,null,"Everbearing berries allow 1×/day harvesting once mature; runners form living mulch."],["STRAWBERRY_RUNNER",[["STRAWBERRY",3]],[["STRAWBERRY",3],["STRAWBERRY_RUNNER",1,0]]],["PERENNIAL_6A",0,"SP2_10_AU1_6","OEP","HARDY_MULCH",0],[[-8,8,-2,0,0,-6,0],[8,-4,2,2,2,6]],["Spreading runners (manageable groundcover)","NA",1,0],[["APPLE","PEAR","PAWPAW","HAZELNUT","CLOVER"],["Turfgrass"]],[2,"crop_wild_strawberry","Orchard Layer 5 groundcover: living strawberry carpet shades clay and produces sweet berries daily."],[0,"UNCOMMON",26,["RUNNER","START"],["BF","YF","DH"],["Sp","Su","Au"],1,null],[1,1,"HARDY",88,0,1,["RH","CT"]],[1,3,5,[3,6.0,9.5,0.15,0.2],[35,62,85],0,[0.3,0.3,0.25,0.15]],["native","perennial","multi_harvest"]],
    ["GRAPE","Grape","Concord / Labrusca Grape","Vitis labrusca","Vitaceae","Fruit_Vine","Perennial Trellis Fruit Vine","ORCHARD","ORCHARD","WOODY_PERENNIAL",1,0,3,[-2.0,-1.0,-3.5,-8],[35,40,60,55,45,"Full Sun ≥6h",1],[130,130,13,13,[0,2,4,7,10,13]],["SYNCED",1,4,"Mature trellis allows 1×/day cluster harvest (up to 4 harvests/season) in late Summer–Autumn."],["GRAPE_CUTTING",[["GRAPE",3]],[["GRAPE",3],["GRAPE_CUTTING",1,0]]],["PERENNIAL_6A",0,"SP1_7_AU4_11","OHE","DORMANT_PERENNIAL",0],[[-8,8,0,0,0,-4,0],[6,-2,0,0,2,0,[["HARDWOOD_TWIGS",2,0]],"Dormant cane pruning renews fruiting wood and supplies Biochar twigs."]],["Non-invasive trained woody vine","NA",1,0],[["CLOVER","YARROW"],["Deep Shade"]],[3,"crop_grape","High-potassium perennial trellis vine; dormant pruning yields biochar twigs and stronger next-year clusters."],[0,"RARE",10,["CUTTING","START"],["BF","DH","NS"],["Sp","Au"],2,"ORCHARD_OPEN"],[0,1,"WOODY_SAPLING",74,2,2,["SC","RH","CT"]],[2,3,6,[6,8.5,14.0,0.45,0.08],[30,57,85],0,[0.35,0.25,0.2,0.2]],["native","perennial","woody","multi_harvest"]],
    ["APPLE","Apple","Semi-Dwarf Apple","Malus domestica","Rosaceae","Fruit_Tree","Orchard Anchor Fruit Tree","ORCHARD","ORCHARD","WOODY_PERENNIAL",1,0,4,[-2.0,-1.0,-2.0,-8],[45,40,45,50,50,"Full Sun ≥6h",1],[150,150,15,15,[0,2,5,8,11,15]],["SYNCED",1,5,"Mature orchard tree allows 1×/day apple picking (up to 5 harvests/season) in Autumn."],["APPLE_SEED",[["APPLE",4]],[["APPLE",4],["APPLE_SEED",1,0]]],["PERENNIAL_6A",0,"SP1_7_AU4_11","O","DORMANT_PERENNIAL",0],[[-12,12,0,0,0,-6,0],[6,-2,0,0,2,0,[["HARDWOOD_TWIGS",3,0]],"Dormant winter pruning prevents fire blight & yields Biochar twigs."]],["Non-invasive; needs bees + cross-pollination partner or graft","NA",0,0],[["GREEN_ONION","CLOVER","YARROW","COMFREY","MARIGOLD","CALENDULA","WILD_STRAWBERRY"],["BLACK_WALNUT","Turfgrass"]],[2,"crop_apple","Needs a 5-layer orchard guild and cross-pollination; strictly keep out of Black Walnut juglone drip lines."],[0,"HEIRLOOM",6,["START","SEED"],["NS"],["Sp","Au"],2,"ORCHARD_OPEN"],[0,1,"WOODY_SAPLING",70,2,2,["SC","RH","CT"]],[2,4,7,[6,8.5,14.0,0.45,0.08],[35,62,85],0,[0.35,0.25,0.2,0.2]],["perennial","woody","pollinator","multi_harvest","juglone_sensitive"]],
    ["PEAR","Pear","Bartlett Pear","Pyrus communis","Rosaceae","Fruit_Tree","Clay-Tolerant Orchard Fruit Tree","ORCHARD","ORCHARD","WOODY_PERENNIAL",1,0,4,[-2.0,-1.0,-2.0,-7],[40,35,45,60,48,"Full Sun ≥6h",1],[130,130,13,13,[0,2,4,7,10,13]],["SYNCED",1,5,"Mature pear tree allows 1×/day picking (up to 5 harvests/season) in late Summer–Autumn."],["PEAR_SEED",[["PEAR",4]],[["PEAR",4],["PEAR_SEED",1,0]]],["PERENNIAL_6A",0,"SP1_7_AU4_11","O","DORMANT_PERENNIAL",0],[[-12,12,0,0,0,-6,0],[6,-2,0,0,2,0,[["HARDWOOD_TWIGS",3,0]],"Dormant pruning lowers fire blight risk and fuels Biochar."]],["Non-invasive; watch for fire blight ooze","NA",1,0],[["GREEN_ONION","CLOVER","YARROW","COMFREY","WILD_STRAWBERRY"],["Turfgrass"]],[2,"crop_pear","Tolerates heavier Fort Wayne clay than apples once pruned for airflow and ringed with Comfrey & Clover."],[0,"HEIRLOOM",6,["START","SEED"],["NS"],["Sp","Au"],2,"ORCHARD_OPEN"],[0,1,"WOODY_SAPLING",72,2,2,["SC","RH","CT"]],[2,4,7,[6,8.5,14.0,0.45,0.08],[33,60,85],0,[0.35,0.25,0.2,0.2]],["perennial","woody","pollinator","multi_harvest"]],
    ["TOMATO","Tomato","Cherry / Heirloom Tomato","Solanum lycopersicum","Solanaceae","Fruiting","Heavy Feeder (Side-Dress N 3×)","PRIMARY","PRIMARY","ANNUAL",0,0,0,[-5.0,-3.0,-5.5,-11],[55,50,55,38,55,"Full Sun ≥6h",0],[70,75,7,8,[0,1,2,4,6,8]],["UPGRADE",1,null,"Indeterminate vines produce daily: harvest ripe tomatoes 1×/day from Day 7 (Day 8+ adds heirloom seeds)."],["TOMATO_SEED",[["TOMATO",3]],[["TOMATO",3],["TOMATO_SEED",2,0]]],["TENDER",0,"SP6_14_SU1_4","MP","FROST_KILL",1],[[-15,10,-6,-4,-4,-4,0],[10,-5,4,2,4,4]],["Non-invasive annual; self-seeds hardy Volunteers if left to botanical maturity","HIGH_RKN",0,0],[["MARIGOLD","NASTURTIUM","CLOVER"],["BLACK_WALNUT","KALE","BROCCOLI","CABBAGE","FENNEL"]],[0,"crop_tomato","Heavy nightshade feeder sensitive to compacted clay & RKN; plant with Marigolds and side-dress N after fruit set."],[1,"COMMON",45,["SEED","START"],["CV","PS"],["Sp","Su"],1,null],[1,1,"MODERATE",82,1,1,["RH","HO","CT"]],[1,3,5,[6,8.5,14.0,0.45,0.08],[40,67,85],0,[0.35,0.3,0.25,0.1]],["starter","heavy_feeder","pollinator","warm_season","multi_harvest","rkn_prone","juglone_sensitive"]],
    ["PEPPER","Pepper","Sweet Bell Pepper","Capsicum annuum","Solanaceae","Fruiting","Warm Fruiting Crop","PRIMARY","PRIMARY","ANNUAL",0,0,0,[-4.0,-2.5,-4.5,-10],[50,55,50,38,50,"Full Sun ≥6h",0],[70,90,7,9,[0,1,3,5,7,9]],["UPGRADE",1,null,"Continuous fruiting: pick crisp Green Peppers 1×/day at Day 7–8, or wait for Red Peppers + Seeds at Day 9+."],["PEPPER_SEED",[["PEPPER_GREEN",2]],[["PEPPER_RED",3],["PEPPER_SEED",2,0]]],["VERY_TENDER",0,"SP8_14_SU1_5","MP","FROST_KILL",0],[[-12,8,-4,-3,-3,-4,0],[10,-5,3,2,3,4]],["Non-invasive very tender annual","HIGH_RKN",0,0],[["MARIGOLD","NASTURTIUM","CLOVER"],["BLACK_WALNUT","FENNEL","TOMATO"]],[0,"crop_pepper","Frequent picking boosts pod set; waiting to botanical maturity turns green pods sweet red with viable seeds."],[0,"COMMON",38,["SEED","START"],["CV","NS"],["Sp","Su"],1,null],[1,1,"MODERATE",74,1,1,["RH","HO","CT"]],[1,2,4,[6,8.5,14.0,0.45,0.08],[35,62,78],0,[0.35,0.3,0.25,0.1]],["warm_season","multi_harvest","rkn_prone","juglone_sensitive"]],
    ["LUFFA","Luffa","Climbing Luffa","Luffa aegyptiaca","Cucurbitaceae","Climbing","Climbing Gourd & Sponge Vine","PRIMARY","PRIMARY","ANNUAL",0,0,0,[-3.5,-3.5,-4.0,-12],[50,55,55,40,60,"Full Sun ≥6h",0],[60,130,6,13,[0,1,3,5,6,13]],["TRADE_OFF",1,null,"Multi-harvest vine: pick tender young edible Luffa 1×/day (Days 6–12) OR let gourds cure on vine until Day 13 for Sponges + Seeds!"],["LUFFA_SEED",[["LUFFA_YOUNG",2]],[["LUFFA_SPONGE",2],["LUFFA_SEED",2,0]]],["VERY_TENDER",0,"SP7_13","MEH","FROST_KILL",0],[[-12,8,-4,-4,-4,-4,0],[12,-6,4,3,5,4]],["Non-invasive long-season climbing annual","HIGH_RKN",1,0],[["NASTURTIUM","CLOVER","CATNIP"],["CUCUMBER","SUMMER_SQUASH","WINTER_SQUASH"]],[0,"crop_luffa","Start late Spring for a full 13-day season: early harvests feed cats/humans; botanical maturity cures fibrous household scrubbers."],[1,"UNCOMMON",22,["SEED","START"],["PS","NS"],["Sp"],1,null],[1,1,"FRAGILE",52,2,2,["RH","HO","CT"]],[1,2,4,[6,8.5,14.0,0.45,0.08],[45,72,85],0,[0.35,0.3,0.25,0.1]],["starter","pollinator","warm_season","multi_harvest","rkn_prone"]],
    ["SUMMER_SQUASH","Zucchini","Summer Squash","Cucurbita pepo","Cucurbitaceae","Fruiting","Fast Summer Fruiting Crop","PRIMARY","PRIMARY","ANNUAL",0,0,0,[-4.5,-3.0,-4.5,-12],[52,48,52,45,58,"Full Sun ≥6h",0],[55,90,6,9,[0,1,2,4,5,9]],["TRADE_OFF",1,null,"Prolific daily bearer: pick tender squash 1×/day at Days 6–8; letting fruit harden to Day 9 yields mature seed."],["SQUASH_SEED",[["SUMMER_SQUASH",2]],[["SQUASH_SEED",3,0],["COMPOST_GREENS",2,0]]],["VERY_TENDER",0,"SP8_14_SU1_5","M","FROST_KILL",0],[[-12,8,-5,-3,-4,-4,0],[12,-5,4,3,5,4]],["Non-invasive very tender annual","HIGH_RKN",1,0],[["NASTURTIUM","CATNIP","SWEET_CORN","BUSH_BEAN"],["TOMATO"]],[1,"crop_summer_squash","Broad canopy shades weeds; pair with Catnip to repel squash bugs and avoid double-cropping directly after RKN-prone Tomatoes."],[0,"COMMON",40,["SEED","START"],["CV","PS"],["Sp","Su"],1,null],[1,1,"FRAGILE",48,2,2,["RH","HO","CT"]],[1,2,4,[6,8.5,14.0,0.45,0.08],[43,70,85],0,[0.35,0.3,0.25,0.1]],["pollinator","edible_flower","three_sisters","warm_season","multi_harvest","rkn_prone"]],
    ["WINTER_SQUASH","Squash","Winter Squash & Pumpkin","Cucurbita moschata","Cucurbitaceae","Fruiting","Three Sisters Groundcover Vine","PRIMARY","PRIMARY","ANNUAL",0,0,0,[-2.5,-2.0,-3.0,-11],[45,45,50,45,55,"Full Sun ≥6h",0],[95,100,10,10,[0,1,2,5,7,10]],["SYNCED",0,1,"Single cured-rind harvest at Day 10 yields storable winter squash and viable seeds together."],["WINTER_SQUASH_SEED",[["WINTER_SQUASH",4],["WINTER_SQUASH_SEED",2,0]],[["WINTER_SQUASH",4],["WINTER_SQUASH_SEED",2,0]]],["VERY_TENDER",0,"SP7_13","M","FROST_KILL",0],[[-12,8,-4,-3,-4,-4,0],[14,-6,5,3,6,5]],["Non-invasive wide-sprawling annual","HIGH_RKN",1,0],[["SWEET_CORN","BUSH_BEAN","NASTURTIUM","CATNIP","CLOVER"],["TOMATO"]],[1,"crop_winter_squash","Three Sisters living-mulch sister: prickly vines smother weeds and store calorie-dense pantry food all winter."],[0,"UNCOMMON",25,["SEED","START"],["CV","PS"],["Sp"],1,null],[1,1,"FRAGILE",50,2,2,["RH","HO","CT"]],[2,4,8,[6,8.5,14.0,0.45,0.08],[40,67,85],0,[0.35,0.3,0.25,0.1]],["pollinator","three_sisters","warm_season","rkn_prone"]],
    ["CUCUMBER","Cucumber","Cucumber","Cucumis sativus","Cucurbitaceae","Fruiting","Trellis Fruiting Vine","PRIMARY","PRIMARY","ANNUAL",0,0,0,[-3.0,-2.5,-3.5,-12],[45,45,48,42,60,"Full Sun ≥6h",0],[55,85,6,9,[0,1,2,4,5,9]],["TRADE_OFF",1,null,"Pick crisp cucumbers 1×/day from Day 6–8 to keep vines blooming; yellowing fruit at Day 9 yields saved seed."],["CUCUMBER_SEED",[["CUCUMBER",2]],[["CUCUMBER_SEED",3,0],["COMPOST_GREENS",1,0]]],["VERY_TENDER",0,"SP8_14_SU1_5","ME","FROST_KILL",0],[[-10,8,-3,-2,-3,-4,0],[10,-5,3,2,4,4]],["Non-invasive very tender annual","HIGH_RKN",1,0],[["NASTURTIUM","CLOVER","BUSH_BEAN"],["TOMATO"]],[1,"crop_cucumber","Side-dress N after bloom; avoid following Tomatoes directly in RKN-prone soil."],[0,"COMMON",38,["SEED","START"],["CV","PS"],["Sp","Su"],1,null],[1,1,"FRAGILE",45,2,2,["RH","HO","CT"]],[1,2,4,[6,8.5,14.0,0.45,0.08],[45,72,85],0,[0.35,0.3,0.25,0.1]],["pollinator","warm_season","multi_harvest","rkn_prone"]],
    ["WATERMELON","Watermelon","Watermelon","Citrullus lanatus","Cucurbitaceae","Fruiting","Trailing Summer Melon (No Side-Dress N)","PRIMARY","PRIMARY","ANNUAL",0,0,0,[-2.0,-2.0,-3.0,-12],[40,45,52,42,60,"Full Sun ≥6h",0],[85,90,9,9,[0,1,2,5,7,9]],["SYNCED",0,1,"Single ripe-melon harvest at Day 9 yields sweet fruit and mature black seeds together."],["WATERMELON_SEED",[["WATERMELON",3],["WATERMELON_SEED",2,0]],[["WATERMELON",3],["WATERMELON_SEED",2,0]]],["VERY_TENDER",0,"SP8_14_SU1_3","M","FROST_KILL",0],[[-10,8,-3,-2,-3,-4,0],[12,-5,3,2,5,4]],["Non-invasive very tender annual (NO side-dress N)","HIGH_RKN",1,0],[["NASTURTIUM","CLOVER"],["TOMATO"]],[2,"crop_watermelon","Purdue HO-32-W rule: never side-dress Nitrogen on watermelons—excess N lowers fruit sweetness and yield."],[0,"UNCOMMON",18,["SEED","START"],["CV","NS"],["Sp","Su"],1,"LOAM_RESTORED"],[1,1,"FRAGILE",42,2,2,["RH","HO","CT"]],[1,3,6,[6,8.5,14.0,0.45,0.08],[45,72,85],1,[0.35,0.3,0.25,0.1]],["no_sidedress_n","warm_season","rkn_prone"]],
    ["MUSKMELON","Muskmelon","Muskmelon / Cantaloupe","Cucumis melo","Cucurbitaceae","Fruiting","Aromatic Summer Melon","PRIMARY","PRIMARY","ANNUAL",0,0,0,[-2.5,-2.0,-3.0,-11],[42,45,50,42,58,"Full Sun ≥6h",0],[80,85,8,9,[0,1,2,4,6,9]],["UPGRADE",0,1,"Single slip-ripe harvest: Day 8 yields prime eating melon; Day 9 adds fully cured seeds."],["MUSKMELON_SEED",[["MUSKMELON",3]],[["MUSKMELON",2],["MUSKMELON_SEED",2,0]]],["VERY_TENDER",0,"SP8_14_SU1_4","M","FROST_KILL",0],[[-10,8,-3,-2,-3,-4,0],[10,-5,3,2,4,4]],["Non-invasive very tender annual","HIGH_RKN",1,0],[["NASTURTIUM","CLOVER"],["TOMATO"]],[2,"crop_muskmelon","Needs consistent summer moisture and side-dress N after bloom; rotate away from RKN-prone Tomato beds."],[0,"UNCOMMON",20,["SEED","START"],["CV","NS"],["Sp","Su"],1,"LOAM_RESTORED"],[1,1,"FRAGILE",44,2,2,["RH","HO","CT"]],[1,3,6,[6,8.5,14.0,0.45,0.08],[43,70,85],0,[0.35,0.3,0.25,0.1]],["warm_season","rkn_prone"]],
    ["SWEET_CORN","Corn","Sweet Corn","Zea mays","Poaceae","Grain_Veg","Three Sisters Heavy Feeder","PRIMARY","PRIMARY","ANNUAL",0,0,0,[-7.0,-3.0,-5.5,-13],[65,50,55,45,62,"Full Sun ≥6h (North Block)",0],[75,100,8,10,[0,1,2,5,7,10]],["TRADE_OFF",0,1,"Single ear harvest: Day 8 milk-stage yields Sweet Corn; waiting to Day 10 dries kernels into Seed Corn + Brown Stalks."],["CORN_SEED",[["SWEET_CORN",5],["CORN_STALK",2,0]],[["CORN_SEED",3,0],["CORN_STALK",3,0]]],["TENDER",0,"SP6_14_SU1_4","M","FROST_KILL",0],[[-14,10,-6,-4,-5,-4,0],[16,-6,2,3,6,4,[["CORN_STALK",2,0]],"Chop & Drop turns carbon-rich stalks into prime compost Browns!"]],["Non-invasive; plant in blocks at North end of bed","HIGH_RKN",1,0],[["BUSH_BEAN","WINTER_SQUASH","SUMMER_SQUASH","CLOVER"],["TOMATO"]],[1,"crop_sweet_corn","Heaviest Nitrogen feeder in the garden—thrives following Legumes or inside a Three Sisters guild with Beans & Squash."],[0,"COMMON",36,["SEED"],["PS","BF"],["Sp","Su"],1,null],[1,1,"FRAGILE",38,2,2,["RH","HO"]],[2,5,9,[6,8.5,14.0,0.45,0.08],[47,74,85],0,[0.35,0.3,0.25,0.1]],["heavy_feeder","three_sisters","warm_season","rkn_prone"]],
    ["SWEET_POTATO","Yam","Sweet Potato","Ipomoea batatas","Convolvulaceae","Root","Heat-Loving Storage Root (No Side-Dress N)","PRIMARY","PRIMARY","ANNUAL",0,0,0,[-1.5,-1.5,-3.0,-10],[35,40,55,40,50,"Full Sun ≥6h",0],[135,140,14,14,[0,1,3,6,10,14]],["SYNCED",0,1,"Single dig harvest before Autumn frost yields storable roots and next-year planting slips."],["SWEET_POTATO_SLIP",[["SWEET_POTATO",5],["SWEET_POTATO_SLIP",2,0]],[["SWEET_POTATO",5],["SWEET_POTATO_SLIP",2,0]]],["VERY_TENDER",0,"SP9_14","M","FROST_KILL",0],[[-6,8,-2,-2,-4,-4,0],[12,-4,4,2,5,4]],["Non-invasive very tender crop (NO side-dress N)","HIGH_RKN",1,0],[["CLOVER","MARIGOLD"],["TOMATO"]],[2,"crop_sweet_potato","Dense summer vines smother weeds; skip side-dress N so energy packs into sweet storage roots rather than leaves."],[0,"UNCOMMON",20,["SLIP","START"],["NS"],["Sp"],1,"LOAM_RESTORED"],[0,1,"MODERATE",76,1,1,["RH","HO","CT"]],[2,5,9,[5,7.5,12.0,0.35,0.15],[35,62,85],1,[0.25,0.25,0.25,0.25]],["no_sidedress_n","warm_season","rkn_prone"]],
    ["BUSH_BEAN","Bean","Bush / Snap Bean","Phaseolus vulgaris","Fabaceae","Legume","Nitrogen Fixer & Three Sisters Partner","PRIMARY","PRIMARY","ANNUAL",0,0,0,[3.0,-2.0,-2.5,-9],[25,40,42,45,48,"Full Sun ≥6h",0],[55,90,6,9,[0,1,2,4,5,9]],["UPGRADE",1,null,"Pick tender Snap Beans 1×/day at Days 6–8; letting pods dry to Day 9 yields pantry Dry Beans + Seeds."],["BEAN_SEED",[["SNAP_BEAN",3]],[["DRY_BEAN",3],["BEAN_SEED",3,0]]],["TENDER",0,"SP6_14_SU1_10","M","FROST_KILL",0],[[-8,8,-10,-2,-2,-2,0,"Pulling rips Rhizobium N nodules out of the soil (-10 N)!"],[8,-4,12,2,3,3,[],"Chop & Drop locks fixed Nitrogen nodules underground (+12 N) for the next heavy feeder!"]],["Non-invasive N-fixing annual","HIGH_RKN",1,0],[["SWEET_CORN","WINTER_SQUASH","SUMMER_SQUASH","CUCUMBER","MARIGOLD"],["GREEN_ONION","FENNEL"]],[1,"crop_bush_bean","Rhizobium root nodules fix +3 N/day—always Chop & Drop after harvest and keep away from Green Onions/Chives."],[0,"COMMON",45,["SEED"],["PS","BF"],["Sp","Su"],1,null],[1,1,"FRAGILE",40,2,2,["RH","HO"]],[1,3,5,[5,7.5,14.0,0.3,0.1],[33,60,85],0,[0.3,0.3,0.15,0.25]],["n_fixer","three_sisters","warm_season","multi_harvest","rkn_prone"]],
    ["GARDEN_PEA","Pea","Garden Peas","Pisum sativum","Fabaceae","Legume","Cool-Season Nitrogen Fixer","PRIMARY","PRIMARY","ANNUAL",0,0,0,[2.5,-1.5,-2.0,-8],[25,38,38,48,45,"Full Sun ≥6h",0],[60,85,6,9,[0,1,2,4,5,9]],["UPGRADE",1,null,"Pick crisp snap/shelling peas 1×/day at Days 6–8; drying pods at Day 9 yields Dry Peas + Seed."],["PEA_SEED",[["GARDEN_PEA",3]],[["DRY_PEA",2],["PEA_SEED",3,0]]],["HARDY",1,"SP1_6_AU1_7","ME","FROST_KILL",0],[[-8,6,-10,-2,-2,-2,0,"Pulling forfeits the spring Nitrogen bank!"],[8,-4,10,2,2,3,[],"Chop & Drop locks spring N nodules in place ahead of Summer Tomatoes or Corn."]],["Non-invasive hardy cool annual (fails germination ≥85°F soil)","HIGH_RKN",1,0],[["CARROT","DAIKON","SPINACH","LETTUCE"],["GREEN_ONION","FENNEL"]],[1,"crop_garden_pea","Plant in crisp Spring Days 1–6 to fix Nitrogen before summer heavy feeders; fades quickly in summer heat."],[0,"COMMON",45,["SEED"],["PS","BF"],["Sp","Au"],1,null],[1,1,"FRAGILE",45,2,2,["RH","HO"]],[1,3,5,[5,7.5,14.0,0.3,0.1],[30,57,85],0,[0.3,0.3,0.15,0.25]],["n_fixer","cool_season","multi_harvest","rkn_prone"]],
    ["CARROT","Carrot","Carrot","Daucus carota","Apiaceae","Root","Biennial Sweet Root (No Side-Dress N)","PRIMARY","PRIMARY","BIENNIAL",0,1,0,[-4.0,-2.5,-4.5,-9],[45,48,52,35,50,"Full Sun ≥6h",1],[70,120,7,12,[0,1,3,5,9,12]],["TRADE_OFF",0,1,"Single root harvest at Day 7 (Stage 3); overwintering under mulch vernalizes it to bolt for Carrot Seed in Year 2!"],["CARROT_SEED",[["CARROT",5]],[["CARROT_SEED",3,0],["COMPOST_GREENS",1,0]]],["SEMI_HARDY",0,"SP3_9_AU1_5","M","OVERWINTER_VERNALIZE",0],[[-4,6,-2,-2,-3,-2,0],[6,-2,2,1,2,2]],["Non-invasive biennial (NO side-dress N)","HIGH_RKN",1,0],[["GREEN_ONION","GARDEN_PEA","LETTUCE","DAIKON"],["Compacted Clay"]],[1,"crop_carrot","Suffers -60% yield in compacted clay—follow Daikon Radish and pair with Green Onions to mask rust-fly scent."],[0,"COMMON",40,["SEED"],["PS"],["Sp","Au"],1,null],[1,1,"TAPROOT",15,3,2,["TS","RH"]],[2,5,9,[5,7.5,12.0,0.35,0.15],[35,62,78],1,[0.25,0.25,0.25,0.25]],["biennial","no_sidedress_n","cool_season","rkn_prone"]],
    ["DAIKON","Daikon","Daikon / Tillage Radish","Raphanus sativus","Brassicaceae","Cover_Root","Clay Bio-Drilling Taproot","PRIMARY","BOTH","ANNUAL",0,0,0,[-2.0,1.0,2.0,-8],[25,30,30,90,42,"Full Sun ≥6h",4],[55,90,6,9,[0,1,2,4,7,9]],["TRADE_OFF",0,1,"Single root harvest at Day 6 OR leave to Frost-Kill / Chop & Drop in place to bio-drill heavy clay (-18 Clay)!"],["DAIKON_SEED",[["DAIKON",4]],[["DAIKON_SEED",3,0],["COMPOST_GREENS",2,0]]],["HARDY",1,"SP1_7_AU1_8","MEL","FROST_KILL",0],[[-6,8,-2,-2,-4,-2,0,"Pulling destroys the bio-drilled aeration channels!"],[12,-18,4,6,10,6,[],"Chop & Drop or Winter Frost-Kill lets 18-in. roots rot in place (-18 Clay, +10 K)!"]],["Non-invasive; winter-kills reliably in Zone 6a","NO_SUPPRESS",1,0],[["CARROT","TOMATO","BUSH_BEAN"],["KALE","BROCCOLI","CABBAGE","TURNIP"]],[0,"crop_daikon","Drills 12–18 in. through Allen County clay! Note: Nematropica trials show oil radish does NOT suppress RKN—use Marigolds for nematodes."],[1,"COMMON",44,["SEED"],["PS","YF"],["Sp","Au"],1,null],[1,1,"TAPROOT",18,3,2,["TS","RH"]],[2,4,8,[5,7.5,12.0,0.35,0.15],[27,54,85],0,[0.3,0.3,0.25,0.15]],["starter","taproot","dynamic_accumulator","cool_season"]],
    ["BEET","Beet","Beet","Beta vulgaris","Amaranthaceae","Root","Dual-Use Root & Greens (No Side-Dress N)","PRIMARY","PRIMARY","BIENNIAL",0,1,0,[-4.0,-2.5,-4.5,-9],[45,45,50,45,48,"Full Sun ≥6h",0],[60,110,6,11,[0,1,2,4,8,11]],["TRADE_OFF",0,1,"Single root + greens harvest at Day 6 (Stage 3); overwintering under mulch produces Year-2 Beet Seed."],["BEET_SEED",[["BEET",4],["BEET_GREENS",2,0]],[["BEET_SEED",3,0]]],["SEMI_HARDY",0,"SP3_9_AU1_5","M","OVERWINTER_VERNALIZE",0],[[-4,6,-2,-2,-3,-2,0],[6,-2,2,1,3,2]],["Non-invasive cool-season biennial","LOW_RKN",1,0],[["GREEN_ONION","LETTUCE","KALE"],["BUSH_BEAN"]],[1,"crop_beet","Yields both earthy roots and edible tops; skip side-dress Nitrogen so roots stay plump."],[0,"COMMON",38,["SEED"],["PS"],["Sp","Au"],1,null],[1,1,"TAPROOT",55,2,1,["TS","RH","HO"]],[2,4,8,[5,7.5,12.0,0.35,0.15],[33,60,85],1,[0.25,0.25,0.25,0.25]],["biennial","no_sidedress_n","cool_season"]],
    ["TURNIP","Turnip","Turnip","Brassica rapa","Brassicaceae","Root","Fast Fall-Sweetened Root","PRIMARY","PRIMARY","BIENNIAL",0,1,0,[-4.0,-2.5,-4.0,-9],[45,42,48,50,48,"Full Sun ≥6h",1],[50,100,5,10,[0,1,2,4,7,10]],["TRADE_OFF",0,1,"Single fast harvest at Day 5 (root + greens); overwintering under mulch produces Year-2 Turnip Seed."],["TURNIP_SEED",[["TURNIP",4],["TURNIP_GREENS",2,0]],[["TURNIP_SEED",3,0]]],["HARDY",1,"SP1_7_AU1_6","M","OVERWINTER_VERNALIZE",0],[[-4,6,-2,-2,-2,-2,0],[6,-3,3,2,3,2]],["Non-invasive hardy fall brassica","LOW_RKN",1,0],[["NASTURTIUM","GARDEN_PEA"],["TOMATO","POTATO","FENNEL"]],[1,"crop_turnip","Best sown in early Autumn—light freezes sweeten the roots while hardy greens bridge into Winter."],[0,"COMMON",38,["SEED"],["PS"],["Sp","Au"],1,null],[1,1,"TAPROOT",35,3,2,["TS","RH"]],[2,4,8,[5,7.5,12.0,0.35,0.15],[33,60,85],1,[0.25,0.25,0.25,0.25]],["biennial","no_sidedress_n","cool_season"]],
    ["POTATO","Potato","Irish Potato","Solanum tuberosum","Solanaceae","Tuber","Calorie-Dense Straw-Ridge Tuber","PRIMARY","PRIMARY","ANNUAL",0,0,0,[-5.5,-2.5,-6.0,-10],[58,48,60,45,52,"Full Sun ≥6h",0],[90,105,9,11,[0,1,3,5,8,11]],["UPGRADE",0,1,"Single dig harvest: Day 9 yields tender new potatoes; Day 11 cured skins add Seed Potatoes for next year."],["SEED_POTATO",[["POTATO",5]],[["POTATO",4],["SEED_POTATO",2,0]]],["HARDY",0,"SP1_7","M","FROST_KILL",0],[[-6,8,-4,-3,-5,-4,1],[10,-4,3,2,4,3]],["Non-invasive annual (missed tubers resprout)","MODERATE_RKN",0,0],[["BUSH_BEAN","GARDEN_PEA","MARIGOLD","CLOVER"],["KALE","BROCCOLI","CABBAGE","BLACK_WALNUT"]],[1,"crop_potato","Straw-mulch ridges prevent green tubers and build surface OM; avoid planting next to Brassicas."],[0,"COMMON",35,["START","SEED"],["CV","PS"],["Sp"],1,null],[0,1,"HARDY",84,0,1,["RH","CT"]],[2,5,9,[5,7.5,12.0,0.35,0.15],[37,64,78],0,[0.25,0.25,0.25,0.25]],["heavy_feeder","cool_season","juglone_sensitive"]],
    ["KALE","Kale","Frost Kale","Brassica oleracea var. sabellica","Brassicaceae","Greens","Frost-Sweetened Leafy Brassica","PRIMARY","PRIMARY","BIENNIAL",0,1,0,[-6.0,-3.0,-4.5,-10],[55,45,50,42,55,"Full Sun ≥6h",0],[60,110,6,11,[0,1,2,4,8,11]],["TRADE_OFF",1,null,"Cut-and-come-again outer leaves 1×/day from Day 6 (Stage 3); overwintering vernalizes it to bolt for Kale Seed in Year 2!"],["KALE_SEED",[["KALE",3]],[["KALE_SEED",3,0],["COMPOST_GREENS",2,0]]],["HARDY",0,"SP1_7_AU1_6","MEP","OVERWINTER_VERNALIZE",0],[[-15,10,-5,-3,-4,-4,0],[10,-5,4,2,4,3]],["Non-invasive hardy biennial; frost improves flavor","LOW_RKN",1,0],[["NASTURTIUM","BEET","GREEN_ONION"],["TOMATO","POTATO","FENNEL"]],[0,"crop_kale","Frost sweetens Kale leaves; pair with Nasturtium to cut aphid & flea-beetle damage by 50%."],[1,"COMMON",45,["SEED","START"],["PS"],["Sp","Au"],1,null],[1,1,"MODERATE",82,1,1,["RH","HO","CT"]],[1,3,5,[5,7.5,12.0,0.35,0.15],[40,67,85],0,[0.3,0.3,0.25,0.15]],["starter","biennial","heavy_feeder","cool_season","multi_harvest"]],
    ["BROCCOLI","Broccoli","Broccoli","Brassica oleracea var. italica","Brassicaceae","Cole","Cool-Season Cole Crop","PRIMARY","PRIMARY","ANNUAL",0,0,0,[-6.5,-3.0,-5.0,-11],[58,48,52,42,55,"Full Sun ≥6h",0],[70,110,7,11,[0,1,3,5,7,11]],["TRADE_OFF",1,4,"Cut central head at Day 7, then harvest tender side-shoots 1×/day (up to 4 harvests) OR let flower to Day 11 for Seed."],["BROCCOLI_SEED",[["BROCCOLI",3]],[["BROCCOLI_SEED",3,0],["COMPOST_GREENS",2,0]]],["HARDY",1,"SP1_7_AU1_6","M","HARDY_MULCH",0],[[-12,10,-5,-3,-4,-4,0],[12,-5,5,3,5,3]],["Non-invasive hardy cool annual","LOW_RKN",1,0],[["NASTURTIUM","MARIGOLD"],["TOMATO","POTATO","FENNEL"]],[1,"crop_broccoli","Heavy Nitrogen brassica; cool autumn weather makes florets sweeter. Pair with Nasturtium trap borders."],[0,"UNCOMMON",28,["SEED","START"],["NS","PS"],["Sp","Au"],1,null],[1,1,"MODERATE",78,1,1,["RH","HO","CT"]],[1,3,5,[5,7.5,12.0,0.35,0.15],[40,67,85],0,[0.3,0.3,0.25,0.15]],["heavy_feeder","cool_season","multi_harvest"]],
    ["CABBAGE","Cabbage","Cabbage","Brassica oleracea var. capitata","Brassicaceae","Cole","Storage Cole Crop","PRIMARY","PRIMARY","BIENNIAL",0,1,0,[-6.5,-3.0,-5.0,-11],[58,48,52,42,55,"Full Sun ≥6h",0],[80,120,8,12,[0,1,3,6,9,12]],["TRADE_OFF",0,1,"Single firm head harvest at Day 8 (Stage 3); overwintering under mulch vernalizes it for Year-2 Seed."],["CABBAGE_SEED",[["CABBAGE",3]],[["CABBAGE_SEED",3,0],["COMPOST_GREENS",2,0]]],["HARDY",1,"SP1_7_AU1_6","M","OVERWINTER_VERNALIZE",0],[[-12,10,-5,-3,-4,-4,0],[12,-5,5,3,5,3]],["Non-invasive hardy biennial","LOW_RKN",1,0],[["NASTURTIUM","GREEN_ONION"],["TOMATO","POTATO","FENNEL"]],[1,"crop_cabbage","Stores all winter in the human pantry; avoid consecutive Brassicas to keep soil balanced."],[0,"UNCOMMON",28,["SEED","START"],["NS","PS"],["Sp","Au"],1,null],[1,1,"MODERATE",80,1,1,["RH","HO","CT"]],[1,3,6,[5,7.5,12.0,0.35,0.15],[40,67,85],0,[0.3,0.3,0.25,0.15]],["biennial","heavy_feeder","cool_season"]],
    ["SPINACH","Spinach","Spinach","Spinacia oleracea","Amaranthaceae","Greens","Fast Cool-Season Leafy Green","PRIMARY","PRIMARY","ANNUAL",0,0,0,[-6.0,-3.0,-4.5,-10],[52,45,48,45,52,"Part–Full Sun",0],[45,75,5,8,[0,1,2,3,6,8]],["TRADE_OFF",1,null,"Cut-and-come-again leaves 1×/day from Day 5–7; bolting at Day 8 yields Spinach Seed + Compost Greens."],["SPINACH_SEED",[["SPINACH",3]],[["SPINACH_SEED",3,0],["COMPOST_GREENS",1,0]]],["HARDY",1,"SP1_6_AU1_8_WI1_14","MEPI","HARDY_MULCH",0],[[-8,6,-3,-2,-2,-2,0],[8,-3,4,2,3,2]],["Non-invasive cool annual (fails germination ≥85°F soil)","LOW_RKN",1,0],[["GARDEN_PEA","WILD_STRAWBERRY","DAIKON"],["Peak Summer Heat"]],[1,"crop_spinach","Fast cool-season green that thrives in Spring/Autumn beds and Zone 0 winter microgreen trays."],[0,"COMMON",42,["SEED"],["PS"],["Sp","Au","Wi"],1,null],[1,1,"FRAGILE",55,2,1,["RH","HO"]],[1,3,5,[3,5.5,7.5,0.15,0.45],[37,64,85],0,[0.3,0.3,0.25,0.15]],["heavy_feeder","cool_season","multi_harvest","indoor_winter_tray"]],
    ["LETTUCE","Lettuce","Lettuce","Lactuca sativa","Asteraceae","Greens","Cool Salad Green (No Side-Dress N)","PRIMARY","PRIMARY","ANNUAL",0,0,0,[-5.0,-2.5,-4.0,-10],[48,42,45,45,55,"Part–Full Sun",0],[45,80,5,8,[0,1,2,3,6,8]],["TRADE_OFF",1,null,"Harvest outer salad leaves 1×/day from Day 5–7; bolting at Day 8 turns bitter but produces Lettuce Seed."],["LETTUCE_SEED",[["LETTUCE",3]],[["LETTUCE_SEED",3,0],["COMPOST_GREENS",1,0]]],["SEMI_HARDY",1,"SP2_7_AU1_7_WI1_14","MEPI","HARDY_MULCH",0],[[-8,6,-3,-2,-2,-2,0],[8,-3,3,2,3,2]],["Non-invasive cool annual (NO side-dress N; fails ≥85°F)","LOW_RKN",1,0],[["DAIKON","GREEN_ONION","CARROT","GARDEN_PEA"],["Peak Summer Heat"]],[1,"crop_lettuce","Purdue HO-32-W rule: skip side-dress N on lettuce and sow in cool Spring/Autumn or indoor winter trays."],[0,"COMMON",42,["SEED","START"],["PS"],["Sp","Au","Wi"],1,null],[1,1,"MODERATE",76,1,1,["RH","HO","CT"]],[1,3,5,[3,5.5,7.5,0.15,0.45],[40,67,85],1,[0.3,0.3,0.25,0.15]],["heavy_feeder","no_sidedress_n","cool_season","multi_harvest","indoor_winter_tray"]],
    ["GREEN_ONION","Onion","Green Onion & Chives","Allium cepa / A. schoenoprasum","Alliaceae","Allium","Scent-Masking Pest Barrier Companion","COMPANION","BOTH","PERENNIAL_HERB",1,1,0,[-4.5,-2.0,-3.5,-9],[45,40,42,48,48,"Full Sun ≥6h",0],[60,110,6,11,[0,1,2,4,8,11]],["UPGRADE",1,null,"Snip crisp green tops/chives 1×/day from Day 6; overwintered clumps bloom in Year 2 for Onion Seed + pollinator nectar."],["ONION_SEED",[["GREEN_ONION",3]],[["ONION_SEED",3,0],["GREEN_ONION",2]]],["PERENNIAL_6A",0,"SP1_7_AU1_6","MEPO","OVERWINTER_VERNALIZE",0],[[-4,6,-2,-1,-2,-2,0],[6,-2,2,1,2,2]],["Chives form persistent non-invasive clumps","HIGH_RKN",1,0],[["CARROT","APPLE","PEAR","LETTUCE","BEET"],["BUSH_BEAN","GARDEN_PEA","CLOVER"]],[1,"crop_green_onion","Sulfur scent masks Carrots from rust flies (+25% root quality) and rings fruit trunks—but stunts Legumes (-30% yield)!"],[0,"COMMON",40,["SEED","START"],["CV","PS"],["Sp","Au"],1,null],[1,1,"HARDY",88,0,1,["RH","CT"]],[1,3,5,[5,7.5,12.0,0.35,0.15],[33,60,85],0,[0.3,0.3,0.25,0.15]],["perennial","pollinator","edible_flower","multi_harvest","rkn_prone"]],
    ["CLOVER","Clover","Red, White & Crimson Clover","Trifolium pratense / T. repens / T. incarnatum","Fabaceae","Cover","Living Mulch & Nitrogen Fixer","COMPANION","BOTH","PERENNIAL_HERB",1,0,0,[4.0,-0.5,-0.5,-6],[20,30,30,75,40,"Part–Full Sun",1],[45,70,5,7,[0,1,2,3,5,7]],["UPGRADE",1,null,"Harvest fresh clover greens/blossoms 1×/day from Day 5 (Day 7+ adds Clover Seed); feeds Beehive nectar!"],["CLOVER_SEED",[["CLOVER",2]],[["CLOVER",2],["CLOVER_SEED",3,0]]],["PERENNIAL_6A",0,"SP1_14_SU8_14_AU1_8","MELO","DORMANT_PERENNIAL",1],[[-8,6,-12,-2,-2,-4,0,"Pulling rips out Nitrogen nodules (-12 N)!"],[10,-6,16,2,3,4,[],"Chop & Drop pre-seed locks +16 N and leaves roots to aerate clay!"]],["Vigorous living mulch (intentional, manageable)","NA",1,0],[["APPLE","PEAR","PAWPAW","HAZELNUT","TOMATO","SWEET_CORN","WILD_STRAWBERRY"],["GREEN_ONION"]],[0,"crop_clover","Fixes +4 N/day into neighboring root zones, stops Midwest clay from crusting, and fuels the Zone 4 Beehive."],[1,"COMMON",50,["SEED","START"],["YF","BF","PS"],["Sp","Su","Au"],1,null],[1,1,"HARDY",86,0,0,["RH","CT"]],[1,2,4,[4,7.0,14.0,0.2,0.1],[25,52,92],0,[0.3,0.3,0.15,0.25]],["starter","perennial","n_fixer","pollinator","edible_flower","multi_harvest"]],
    ["DANDELION","Dandelion","Dandelion","Taraxacum officinale","Asteraceae","Accumulator","Deep Taproot Mineral Accumulator","COMPANION","BOTH","PERENNIAL_HERB",1,0,0,[-0.5,1.5,3.0,-4],[20,25,25,90,35,"Part–Full Sun",3],[45,70,5,7,[0,1,2,3,5,7]],["TRADE_OFF",1,null,"Pick spring leaves & unopened buds 1×/day at Days 5–6 (Year 2+ buds craft Dandelion Capers!); Day 7 yields Seed + Root."],["DANDELION_SEED",[["DANDELION",2]],[["DANDELION_SEED",3,0],["DANDELION_ROOT",1,0]]],["PERENNIAL_6A",0,"SP1_10_AU1_8","MELO","DORMANT_PERENNIAL",1],[[-6,8,-1,-2,-4,-2,1,"Snapped taproots resprout while pulling disturbs clay!"],[8,-10,2,6,12,3,[],"Chop & Drop leaves the 12–18 in. taproot to crack clay and drop +12 K!"]],["Hard to remove (broken taproot resprouts; windborne seed)","HOST_WEED",1,0],[["APPLE","PEAR","HAZELNUT","CLOVER","YARROW"],["Dense Row Seedlings"]],[0,"crop_dandelion","Orchard Layer 3 mineral miner: fractures hardpan clay, mines subsoil K/P/Ca, and feeds early spring bees."],[1,"COMMON",50,["SEED","START"],["YF","BF"],["Sp","Su","Au"],1,null],[1,1,"TAPROOT",45,2,1,["TS","RH"]],[1,2,4,[4,7.0,14.0,0.2,0.1],[20,47,88],0,[0.3,0.3,0.15,0.25]],["starter","perennial","taproot","dynamic_accumulator","pollinator","edible_flower","apothecary","multi_harvest","persistent_or_hard_to_remove"]],
    ["PLANTAIN","Plantain","Broadleaf & Narrowleaf Plantain","Plantago major / P. lanceolata","Plantaginaceae","Herb","Compacted-Path Apothecary Herb","COMPANION","COMPANION","PERENNIAL_HERB",1,0,0,[-0.5,0.5,1.0,-5],[20,25,25,90,35,"Part–Full Sun",2],[45,70,5,7,[0,1,2,3,5,7]],["UPGRADE",1,null,"Harvest soothing apothecary leaves 1×/day from Day 5 (Day 7+ adds Plantain Seed)."],["PLANTAIN_SEED",[["PLANTAIN",2]],[["PLANTAIN",2],["PLANTAIN_SEED",2,0]]],["PERENNIAL_6A",0,"SP1_10_AU1_8","ELH","DORMANT_PERENNIAL",1],[[-6,8,0,0,-1,-3,0],[6,-4,2,2,3,2]],["Persistent lawn herb (slow-spreading, manageable)","HOST_WEED",1,0],[["YARROW","CLOVER","DANDELION"],[]],[0,"crop_plantain","Thrives in trodden clay margins; brews into soothing poultices and Dora's tummy-calming remedy tea."],[1,"COMMON",48,["SEED","START"],["YF","BF"],["Sp","Su","Au"],1,null],[1,1,"HARDY",90,0,0,["RH"]],[1,2,4,[4,7.0,14.0,0.2,0.1],[20,47,88],0,[0.3,0.3,0.25,0.15]],["starter","perennial","taproot","dynamic_accumulator","apothecary","multi_harvest"]],
    ["YARROW","Yarrow","Wild Yarrow","Achillea millefolium","Asteraceae","Accumulator","Native Taproot Healer & Predator Magnet","COMPANION","COMPANION","PERENNIAL_HERB",1,0,0,[-0.5,1.5,2.5,-5],[20,28,30,90,35,"Full Sun ≥6h",3],[60,90,6,9,[0,1,2,4,6,9]],["UPGRADE",1,null,"Harvest healing flower umbels 1×/day from Day 6 (Day 9+ adds Yarrow Seed); draws predatory wasps & ladybugs."],["YARROW_SEED",[["YARROW",2]],[["YARROW",2],["YARROW_SEED",3,0]]],["PERENNIAL_6A",0,"SP1_10_AU1_8","MEOH","DORMANT_PERENNIAL",1],[[-8,8,-1,-3,-5,-2,0],[10,-8,3,6,12,3,[],"Chop & Drop 2×/season feeds orchard Potassium (+12 K) and opens clay!"]],["Hardy spreading native perennial (manageable)","NA",1,0],[["APPLE","PEAR","PAWPAW","HAZELNUT","BLACK_WALNUT","CLOVER"],[]],[1,"crop_yarrow","1st unlockable apothecary herb! Deep taproots break clay, cure physical debuffs, and attract predatory wasps."],[0,"UNCOMMON",30,["SEED","START"],["YF","BF","DH"],["Sp","Su","Au"],1,null],[1,1,"HARDY",86,0,1,["RH","CT"]],[1,2,4,[5,7.5,14.0,0.3,0.1],[20,47,86],0,[0.3,0.3,0.15,0.25]],["native","perennial","taproot","dynamic_accumulator","pollinator","apothecary","multi_harvest"]],
    ["MARIGOLD","Marigold","French Marigold","Tagetes patula","Asteraceae","Companion","Nematode-Suppressing Pest Shield","COMPANION","COMPANION","ANNUAL",0,0,0,[-1.5,-1.0,-1.5,-7],[30,35,35,55,40,"Full Sun ≥6h",0],[50,75,5,8,[0,1,2,3,5,8]],["UPGRADE",1,null,"Deadhead/pick blooms 1×/day from Day 5 to prolong flowering; Day 8+ yields saved Marigold Seed."],["MARIGOLD_SEED",[["MARIGOLD",2]],[["MARIGOLD_SEED",3,0],["COMPOST_GREENS",1,0]]],["TENDER",0,"SP6_14_SU1_7","MEPO","FROST_KILL",1],[[-6,5,-2,-1,-2,-2,0,"Pulling disrupts the alpha-terthienyl root exudate zone!"],[8,-4,3,2,3,2,[],"Chop & Drop preserves RKN-suppressing roots underground!"]],["Non-invasive warm-season annual","SUPPRESS_RKN",1,0],[["TOMATO","PEPPER","APPLE","PEAR","POTATO","BUSH_BEAN"],[]],[1,"crop_marigold","Roots secrete alpha-terthienyl to actively suppress Root-Knot Nematodes while masking Tomato scent (+20% yield)."],[0,"COMMON",38,["SEED","START"],["BF","PS"],["Sp","Su"],1,null],[1,1,"MODERATE",84,1,1,["RH","HO"]],[1,2,4,[5,7.5,14.0,0.3,0.1],[25,52,85],0,[0.3,0.3,0.25,0.15]],["pollinator","warm_season","multi_harvest","rkn_suppressor"]],
    ["NASTURTIUM","Nasturtium","Nasturtium","Tropaeolum majus","Tropaeolaceae","Companion","Sacrificial Trap Crop & Pollinator Border","COMPANION","COMPANION","ANNUAL",0,0,0,[-1.0,-1.0,-1.0,-7],[30,35,35,55,40,"Full Sun ≥6h",0],[50,75,5,8,[0,1,2,3,5,8]],["UPGRADE",1,null,"Pick peppery edible blossoms & leaves 1×/day from Day 5 (Day 8+ adds Nasturtium Seed)."],["NASTURTIUM_SEED",[["NASTURTIUM",2]],[["NASTURTIUM_SEED",3,0],["NASTURTIUM",1]]],["TENDER",0,"SP6_14_SU1_7","MEPO","FROST_KILL",1],[[-6,5,-2,-1,-2,-2,0],[8,-4,3,2,3,3,[],"Chop & Drop adds mulch (bag off-bed if heavily aphid-coated)."]],["Non-invasive annual trap crop","NA",1,0],[["KALE","BROCCOLI","CABBAGE","SUMMER_SQUASH","WINTER_SQUASH","TOMATO","PEPPER","LUFFA","CUCUMBER"],[]],[0,"crop_nasturtium","Lures aphids and flea beetles away from Brassicas & Squash (-50% pest damage) while shading soil moisture."],[1,"COMMON",44,["SEED","START"],["PS","BF"],["Sp","Su"],1,null],[1,1,"FRAGILE",52,2,2,["RH","HO"]],[1,2,4,[5,7.5,14.0,0.3,0.1],[25,52,85],0,[0.3,0.3,0.25,0.15]],["starter","pollinator","edible_flower","warm_season","multi_harvest"]],
    ["CATMINT","Catmint","Catmint","Nepeta × faassenii","Lamiaceae","Herb","Starter Perennial Pollinator & Feline Herb","COMPANION","COMPANION","PERENNIAL_HERB",1,0,0,[-1.0,-1.0,-1.0,-6],[30,35,40,65,40,"Full Sun ≥6h",0],[55,80,6,8,[0,1,2,4,6,8]],["UPGRADE",1,null,"Continuous blooms allow 1×/day sprig harvests from Day 6; grants Calm Focus (+ occasional Catmint Giggles!)."],["CATMINT_SEED",[["CATMINT",2]],[["CATMINT",2],["CATMINT_SEED",1,0]]],["PERENNIAL_6A",0,"SP1_10_AU1_8","EPO","DORMANT_PERENNIAL",0],[[-6,6,-1,-1,-1,-2,0],[6,-2,2,2,3,2]],["Mint family; sterile hybrid forms steady non-invasive clump","NA",1,0],[["APPLE","PEAR","TOMATO","PEPPER"],[]],[0,"crop_catmint","Starter perennial herb tolerating compacted clay edges; grants Calm Focus with a playful chance of 😹 Catmint Giggles."],[1,"COMMON",42,["START","SEED"],["YF","PS"],["Sp","Su","Au"],1,null],[1,1,"HARDY",90,0,0,["RH","CT"]],[1,2,4,[5,7.5,14.0,0.3,0.1],[25,52,85],0,[0.3,0.3,0.25,0.15]],["starter","perennial","pollinator","apothecary","feline_herb","multi_harvest"]],
    ["CATNIP","Catnip","True Catnip","Nepeta cataria","Lamiaceae","Herb","Pest-Repelling Zoomies Herb","COMPANION","BOTH","PERENNIAL_HERB",1,0,0,[-1.5,-1.5,-1.5,-7],[40,40,42,48,45,"Full Sun ≥6h",0],[60,85,6,9,[0,1,2,4,6,9]],["UPGRADE",1,null,"Harvest fragrant leaves/blooms 1×/day from Day 6 (Day 9+ adds Catnip Seed); triggers Zoomies Overdrive!"],["CATNIP_SEED",[["CATNIP",2]],[["CATNIP",2],["CATNIP_SEED",3,0]]],["PERENNIAL_6A",0,"SP1_10_AU1_8","MEP","DORMANT_PERENNIAL",1],[[-6,6,-2,-2,-2,-2,1],[8,-3,3,2,3,2]],["Mint family: persistent self-seeder if left to botanical maturity","NA",1,0],[["SUMMER_SQUASH","WINTER_SQUASH","TOMATO","LUFFA"],[]],[2,"crop_catnip","Needs restored loam; concentrated nepetalactone oils repel aphids, squash bugs, and mosquitoes."],[0,"UNCOMMON",22,["SEED","START"],["NS","YF"],["Sp","Su","Au"],1,"LOAM_RESTORED"],[1,1,"HARDY",86,0,1,["RH","CT"]],[1,2,4,[5,7.5,14.0,0.3,0.1],[30,57,78],0,[0.3,0.3,0.25,0.15]],["perennial","pollinator","apothecary","feline_herb","multi_harvest","persistent_or_hard_to_remove"]],
    ["CREEPING_CHARLIE","Charlie","Creeping Charlie (Ground Ivy)","Glechoma hederacea","Lamiaceae","Weed","Aggressive Mint-Family Runner Weed","COMPANION","COMPANION","PERENNIAL_HERB",1,0,0,[-1.0,-0.5,-1.0,-5],[15,15,15,95,50,"Shade–Sun",0],[35,55,4,6,[0,1,2,3,4,6]],["TRADE_OFF",1,null,"Forageable 1×/day at Days 4–5; reaching Day 6 botanical maturity spreads runners into an adjacent tile!"],[null,[["CREEPING_CHARLIE",2]],[["CREEPING_CHARLIE",2]]],["PERENNIAL_6A",0,"SP1_14","LE","DORMANT_PERENNIAL",1],[[-8,8,-5,0,0,-4,1,"DO NOT PULL! Roots at every leaf node—ripping snaps nodes into clay (+8 Clay) and MULTIPLIES spread!"],[8,-6,4,2,2,4,[],"Slice flat & sheet-mulch with Dry Leaves + Clover/Nasturtium border (-6 Clay, +8 OM)."]],["VERY HARD TO REMOVE (mint-family rooting nodes)","HOST_WEED",1,0],[[],["Main_Bed Vegetables"]],[0,"crop_creeping_charlie","Treegle's arch-nemesis: pulling snaps viable nodes into clay and spreads it faster—slice flat and smother with mulch!"],[0,"COMMON",35,["START"],["YF"],["Sp","Su"],1,null],[0,1,"HARDY",95,0,0,["RH"]],[1,2,4,[3,6.0,9.5,0.15,0.2],[35,62,92],0,[0.3,0.3,0.25,0.15]],["perennial","multi_harvest","persistent_or_hard_to_remove"]],
    ["CHICKWEED","Chickweed","Chickweed","Stellaria media","Caryophyllaceae","Herb","Cool-Season Living Forage","COMPANION","COMPANION","ANNUAL",0,0,0,[-1.0,-0.5,-1.0,-6],[25,25,25,70,50,"Part–Sun",0],[30,50,3,5,[0,1,2,3,4,5]],["TRADE_OFF",1,null,"Snip tender spring/fall greens 1×/day at Days 3–4; Day 5 sets seed before summer heat dieback."],["CHICKWEED_SEED",[["CHICKWEED",2]],[["CHICKWEED_SEED",2,0],["COMPOST_GREENS",2,0]]],["HARDY",1,"SP1_6_AU1_7","EOL","HARDY_MULCH",1],[[-4,4,-2,0,0,-2,0],[6,-2,6,2,2,2]],["Cool-season spreader; naturally dies back in summer heat","HOST_WEED",1,0],[["APPLE","PEAR","CLOVER"],[]],[0,"crop_chickweed","Early spring & autumn wild green for compost Nitrogen and soothing salves; melts away on its own in summer heat."],[0,"COMMON",42,["SEED","START"],["YF","BF"],["Sp","Au"],1,null],[1,1,"HARDY",80,0,0,["RH"]],[1,2,4,[3,5.5,7.5,0.15,0.45],[35,62,85],0,[0.3,0.3,0.25,0.15]],["apothecary","cool_season","multi_harvest"]],
    ["PURSLANE","Purslane","Purslane","Portulaca oleracea","Portulacaceae","Herb","Heat-Loving Succulent Living Mulch","COMPANION","COMPANION","ANNUAL",0,0,0,[-0.5,-0.5,-0.5,-3],[15,20,20,75,25,"Full Hot Sun",0],[40,60,4,6,[0,1,2,3,5,6]],["UPGRADE",1,null,"Pinch succulent omega-3 tips 1×/day from Day 4 (Day 6+ adds Purslane Seed) while keeping soil shaded!"],["PURSLANE_SEED",[["PURSLANE",2]],[["PURSLANE",2],["PURSLANE_SEED",3,0]]],["VERY_TENDER",0,"SP7_14_SU1_10","MEP","FROST_KILL",1],[[-4,4,-1,0,0,-8,1,"Pulling strips moisture-trapping summer shade (-8 Water)."],[6,-2,2,1,2,8,[],"Chop & Drop acts as a succulent moisture mulch (+8 Water, +6 OM)."]],["Prolific warm-season seeder if unmanaged","HOST_WEED",1,0],[["TOMATO","PEPPER","SWEET_CORN"],[]],[0,"crop_purslane","Dora thinks it's an ornament—Hope shows it's an omega-3 edible succulent that cools sun-baked clay!"],[0,"COMMON",40,["SEED","START"],["YF","CV"],["Sp","Su"],1,null],[1,1,"HARDY",88,0,0,["RH"]],[1,2,4,[6,9.5,14.0,0.45,0.0],[15,37,78],0,[0.3,0.3,0.25,0.15]],["warm_season","multi_harvest"]],
    ["WOOD_SORREL","Sorrel","Yellow Wood Sorrel","Oxalis stricta","Oxalidaceae","Herb","Native Lemony Border Herb","COMPANION","COMPANION","PERENNIAL_HERB",1,0,0,[-0.5,-0.5,-0.5,-5],[20,20,20,75,38,"Part–Sun",0],[40,60,4,6,[0,1,2,3,5,6]],["UPGRADE",1,null,"Pinch tart lemony leaves 1×/day from Day 4 (Day 6+ adds Sorrel Seed)."],["SORREL_SEED",[["WOOD_SORREL",2]],[["WOOD_SORREL",1],["SORREL_SEED",2,0]]],["PERENNIAL_6A",0,"SP1_10_AU1_8","ELO","DORMANT_PERENNIAL",1],[[-4,4,-1,0,0,-2,0],[6,-2,2,1,2,2]],["Gentle native border spreader (manageable)","HOST_WEED",1,0],[["CLOVER","PLANTAIN","WILD_STRAWBERRY"],[]],[0,"crop_wood_sorrel","Native tart groundcover adding anti-monoculture biodiversity along wild lawn edges."],[0,"COMMON",38,["SEED","START"],["YF","DH"],["Sp","Su","Au"],1,null],[1,1,"HARDY",84,0,0,["RH"]],[1,2,4,[3,6.0,9.5,0.15,0.2],[23,50,85],0,[0.3,0.3,0.25,0.15]],["native","perennial","multi_harvest"]],
    ["BURDOCK","Burdock","Burdock","Arctium lappa","Asteraceae","Accumulator","Heavy-Duty Biennial Clay Breaker","PRIMARY","PRIMARY","BIENNIAL",0,1,0,[-1.0,1.5,2.5,-5],[20,25,30,95,35,"Full–Edge Sun",4],[90,140,9,14,[0,2,4,7,11,14]],["TRADE_OFF",0,1,"Harvest 1st-year root at Day 9 (Stage 3) OR Chop & Drop pre-bloom; overwintering produces Year-2 velcro burrs/Seed!"],["BURDOCK_SEED",[["BURDOCK",4]],[["BURDOCK_SEED",3,0]]],["PERENNIAL_6A",0,"SP1_10_AU1_6","ELH","OVERWINTER_VERNALIZE",1],[[-10,12,-2,-3,-4,-4,1,"Pulling rips deep subsoil (+12 Clay) and leaves broken root tips."],[12,-14,3,6,10,4,[],"Chop & Drop pre-bloom prevents velcro burrs while deep roots drill clay (-14 Clay, +10 K)!"]],["Aggressive if allowed to seed (deep taproot + velcro burrs!)","HOST_WEED",1,0],[["YARROW","CLOVER"],["Dense Row Beds"]],[1,"crop_burdock","Massive biennial taproot breaks the toughest Year-1 clay margins—cut before Year-2 velcro burrs snag cat fur!"],[0,"UNCOMMON",26,["SEED","START"],["YF","DH"],["Sp","Au"],1,null],[1,1,"TAPROOT",28,3,2,["TS","RH"]],[2,4,8,[5,7.5,14.0,0.3,0.1],[20,47,88],0,[0.3,0.3,0.15,0.25]],["biennial","taproot","dynamic_accumulator","apothecary","persistent_or_hard_to_remove"]],
    ["CALENDULA","Calendula","Calendula","Calendula officinalis","Asteraceae","Companion","Apothecary Salve & Aphid Trap Flower","COMPANION","COMPANION","ANNUAL",0,0,0,[-1.5,-1.0,-1.5,-7],[30,35,35,55,42,"Full Sun ≥6h",0],[50,75,5,8,[0,1,2,3,5,8]],["UPGRADE",1,null,"Pick resinous orange petals 1×/day from Day 5 for healing salves (Day 8+ adds Calendula Seed)."],["CALENDULA_SEED",[["CALENDULA",2]],[["CALENDULA_SEED",3,0],["CALENDULA",1]]],["SEMI_HARDY",0,"SP3_14_SU1_6","MEPO","FROST_KILL",1],[[-6,4,-2,-1,-2,-2,0],[8,-4,3,2,3,2]],["Non-invasive annual trap crop","NA",1,0],[["APPLE","PEAR","CLOVER","TOMATO","KALE"],[]],[1,"crop_calendula","Tier 1 unlock: draws aphids off food crops, fuels the Beehive, and supplies resinous petals for apothecary salves."],[0,"UNCOMMON",30,["SEED","START"],["BF","PS"],["Sp","Su"],1,null],[1,1,"MODERATE",78,1,1,["RH","HO"]],[1,2,4,[5,7.5,14.0,0.3,0.1],[27,54,85],0,[0.3,0.3,0.25,0.15]],["pollinator","edible_flower","apothecary","cool_season","multi_harvest"]],
    ["COMFREY","Comfrey","Comfrey","Symphytum officinale","Boraginaceae","Accumulator","Orchard Drip-Line Potassium Powerhouse","COMPANION","COMPANION","PERENNIAL_HERB",1,0,0,[-1.0,2.0,4.0,-5],[25,30,35,85,38,"Full Sun–Drip Line",3],[60,90,6,9,[0,1,3,5,7,9]],["UPGRADE",1,null,"Cut lush Potassium-rich leaves 1×/day from Day 6 for orchard mulch/compost activator (Day 9+ adds Root division)."],["COMFREY_ROOT",[["COMFREY",3]],[["COMFREY",3],["COMFREY_ROOT",1,0]]],["PERENNIAL_6A",0,"SP1_10_AU1_8","OHE","DORMANT_PERENNIAL",0],[[-10,8,-2,-4,-8,-2,1,"Hard to eradicate: any broken root piece resprouts—site permanently!"],[12,-6,4,8,16,4,[],"Chop & Drop 2×/season drops concentrated Potassium mulch (+16 K, +12 OM) over tree roots!"]],["Hard to remove once sited (deep persistent roots)","NA",1,0],[["APPLE","PEAR","PAWPAW","HAZELNUT"],["Rotational Annual Beds"]],[2,"crop_comfrey","Orchard Layer 3 superstar: deep taproots mine +4 K/day and drop instant liquid-fertilizer mulch around fruit trees."],[0,"RARE",14,["ROOT","START"],["DH","YF","NS"],["Sp","Au"],1,null],[0,1,"HARDY",92,0,1,["RH","CT"]],[1,3,5,[4,7.0,14.0,0.2,0.1],[23,50,88],0,[0.3,0.3,0.15,0.25]],["perennial","taproot","dynamic_accumulator","pollinator","apothecary","multi_harvest","persistent_or_hard_to_remove"]],
    ["FENNEL","Fennel","Fennel","Foeniculum vulgare","Apiaceae","Herb","Isolated Swallowtail Margin Herb","COMPANION","COMPANION","PERENNIAL_HERB",1,0,0,[-1.5,-1.0,-1.5,-7],[30,35,35,55,42,"Full Sun ≥6h",0],[65,95,7,10,[0,1,3,5,7,10]],["UPGRADE",1,null,"Snip feathery fronds 1×/day from Day 7 (Day 10+ yields aromatic Fennel Seed); draws swallowtail butterflies."],["FENNEL_SEED",[["FENNEL",2]],[["FENNEL_SEED",3,0],["COMPOST_GREENS",1,0]]],["PERENNIAL_6A",0,"SP1_10_AU1_8","HE","DORMANT_PERENNIAL",1],[[-6,6,-2,-1,-2,-2,0],[8,-3,2,2,3,2]],["Manageable perennial clump","NA",1,0],[["Dead_Hedge_Margin"],["TOMATO","PEPPER","BUSH_BEAN","GARDEN_PEA","KALE","BROCCOLI","CABBAGE","TURNIP"]],[2,"crop_fennel","Allelopathic root exudates stunt Tomatoes, Beans, and Brassicas (-35% growth)—isolate along the Zone 5 Dead Hedge!"],[0,"UNCOMMON",20,["SEED","START"],["DH","NS"],["Sp","Au"],1,null],[1,1,"TAPROOT",42,2,2,["TS","RH","HO"]],[1,2,4,[5,7.5,14.0,0.3,0.1],[27,54,85],0,[0.3,0.3,0.25,0.15]],["perennial","pollinator","multi_harvest","allelopathic"]],
    ["SILVERVINE","Silvervine","Silvervine","Actinidia polygama","Actinidiaceae","Vine_Herb","Dora's Tier-3 Porch Trellis Vine","COMPANION","COMPANION","WOODY_PERENNIAL",1,0,3,[-1.5,-1.0,-1.5,-6],[35,35,40,55,42,"Sun–Porch Trellis",0],[120,120,12,12,[0,2,4,7,9,12]],["SYNCED",1,4,"Mature woody trellis allows 1×/day enrichment twig/leaf harvest (up to 4 harvests/season) without nap crash!"],["SILVERVINE_CUTTING",[["SILVERVINE",3]],[["SILVERVINE",3],["SILVERVINE_CUTTING",1,0]]],["PERENNIAL_6A",0,"SP1_7_AU4_11","PHE","DORMANT_PERENNIAL",0],[[-8,8,0,0,0,-4,0],[6,-2,1,1,2,0,[["HARDWOOD_TWIGS",1,0]],"Dormant pruning trains trellis vines and drops twigs."]],["Vigorous woody perennial vine","NA",1,0],[["Porch_Container","Dead_Hedge_Margin"],[]],[3,"crop_silvervine","Tier 3 unlock & Dora's favorite! Porch containers use 20–50% less water and grant a clean stamina surge."],[0,"HEIRLOOM",5,["CUTTING","START"],["NS","DH"],["Sp","Au"],2,"ORCHARD_OPEN"],[0,1,"WOODY_SAPLING",68,2,2,["SC","RH","CT"]],[1,3,5,[4,7.0,14.0,0.2,0.1],[27,54,85],0,[0.3,0.3,0.25,0.15]],["perennial","woody","feline_herb","multi_harvest"]]
  ];

  const HYDRATED_CROPS = RAW_CROPS.map(mkCrop);

  const DATA = {
    schemaVersion: "6.1",
    regionId: REGION_ID,

    regionMeta: {
      region_id: REGION_ID,
      name: "Heartland Midwest (Fort Wayne, IN)",
      zip_reference: "46845",
      usda_zone: "6a",
      min_winter_temp_f: [-10, -5],
      frost_free_days: 165,
      base_soil: {
        series: ["Pewamo", "Blount", "Glynwood"],
        clay_pct_range: [35, 50],
        default_clay: 62,
        default_ph: 6.5,
        ph_range: [6.0, 7.0],
        om_n_mineralization_credit: [3, 6]
      },
      seasonal_baselines: {
        Spring: { avg_sun_hours: 7.0, avg_rain_water: 12, avg_high_f: 64, last_frost_day: 6 },
        Summer: { avg_sun_hours: 9.0, avg_rain_water: 10, avg_high_f: 84, heat_spike_days: [4, 12], heat_spike_f: 90 },
        Autumn: { avg_sun_hours: 6.5, avg_rain_water: 9,  avg_high_f: 62, first_frost_day: 10 },
        Winter: { avg_sun_hours: 4.0, avg_rain_water: 0,  avg_high_f: 33, frozen: true, lake_effect_risk: true }
      },
      regional_hazards: [
        "HEAVY_CLAY_COMPACTION",
        "LAKE_EFFECT_SNOW",
        "SPRING_WATERLOGGING",
        "AUGUST_HEAT_BOLT",
        "JUGLONE_WALNUT_ZONE",
        "ROOT_KNOT_NEMATODES"
      ]
    },

    calendarConfig: {
      zone: "USDA 6a (ZIP 46845 — Fort Wayne, Allen County, IN)",
      days_per_season: 14, days_per_year: 56, time_scale_ratio: 0.1,
      seasons: [
        { id: "Spring", index: 0, year_day_start: 1,  year_day_end: 14, last_frost_season_day: 6,  avg_rain_water_per_day: 12 },
        { id: "Summer", index: 1, year_day_start: 15, year_day_end: 28, heat_spike_days: [4, 12],    avg_rain_water_per_day: 10 },
        { id: "Autumn", index: 2, year_day_start: 29, year_day_end: 42, first_frost_season_day: 10, avg_rain_water_per_day: 9 },
        { id: "Winter", index: 3, year_day_start: 43, year_day_end: 56, frozen: true,                avg_rain_water_per_day: 0 }
      ],
      starter_plot_slots: { primary: 4, companion: 2 }
    },

    starterLoadout: {
      unlocked_plant_ids: HYDRATED_CROPS.filter(c => c.slot_type !== "SYSTEM" && c.discovery.starter).map(c => c.plantId),
      note: "Start small with 9 core backyard species (4 Primary + 5 Companion); the remaining 38 regional plants unlock organically by finding Seeds or Starts."
    },

    discoveryConfig: {
      rarities: { COMMON: 50, UNCOMMON: 25, RARE: 10, HEIRLOOM: 4 },
      undiscoveredWeightMultiplier: 2.5,
      pityGuaranteedNewEvery: 4,
      sources: {
        BIRD_FEEDER:       { label: "Bird Feeder Drops",   startChance: 0.08, desc: "Songbirds drop berry, nut, native flower & volunteer seeds." },
        YARD_FORAGE:       { label: "Yard Edge Foraging",  startChance: 0.25, desc: "Scouting lawn borders uncovers wild herbs, taproots & divisions." },
        COMPOST_VOLUNTEER: { label: "Compost Volunteers",  startChance: 0.45, desc: "Warm compost beds sprout surprise nightshade & cucurbit starts." },
        PORCH_SALVAGE:     { label: "Porch & Shed Finds",  startChance: 0.15, desc: "Forgotten seed packets, pantry tubers & slips tucked near Zone 1." },
        DEAD_HEDGE_EDGE:   { label: "Dead Hedge & Woods",  startChance: 0.35, desc: "Shady Zone 5 margins hide native saplings, vines & accumulators." },
        NEIGHBOR_SWAP:     { label: "Neighbor Fence Swap", startChance: 0.70, desc: "Rare starts, heirloom varieties & grafted orchard saplings." }
      }
    },

    transplantConfig: {
      xp_per_level_bonus_pct: 4,
      below_min_skill_penalty_pct: -12,
      min_survival_pct: 5,
      max_survival_pct: 98,
      clay_over_max_penalty_pct: -15,
      failed_yield: { item_id: "ITEM_COMPOST_GREENS", qty: 1 },
      xp_award: { success: 15, failure: 8 },
      weather_modifiers: {
        CLOUDY_MIST: 10,
        MILD_SUN: 0,
        WINDY_DRY: -10,
        HEATWAVE_85F: -20,
        FROST_RISK: -25
      },
      skills: {
        SKILL_ROOT_HANDLING:   { bonus_pct: 10, shock_days_delta: 0,  note: "Gentle root-ball cradling protects tender feeder hairs." },
        SKILL_HARDENING_OFF:   { bonus_pct: 12, shock_days_delta: -1, note: "Gradual sun & breeze acclimation reduces transplant shock." },
        SKILL_COMPOST_TEA_DIP: { bonus_pct: 10, shock_days_delta: 0,  note: "Microbial root dip buffers Midwest clay shock." },
        SKILL_SAPLING_CARE:    { bonus_pct: 20, shock_days_delta: -1, note: "Proper root-flare & donut-mulch setting for woody saplings." },
        SKILL_TAPROOT_SPADE:   { bonus_pct: 25, shock_days_delta: 0,  note: "Deep soil-plug lift rescues sensitive taproots." }
      }
    },

    growthStages: [
      { stage: 0, code: "SEED",       label: "Seed",       icon: "🌰", desc: "Germinating beneath warm soil. Early Biochar & Compost maximize root establishment." },
      { stage: 1, code: "SEEDLING",   label: "Seedling",   icon: "🌱", desc: "Cotyledons & first true leaves emerging. Needs steady moisture and low compaction." },
      { stage: 2, code: "START",      label: "Start",      icon: "🪴", desc: "Transplant-ready start anchoring vigorous feeder roots into living loam." },
      { stage: 3, code: "VEGETATIVE", label: "Vegetative", icon: "🌿", desc: "Rapid canopy/root expansion. Leafy greens, roots & biennials reach Culinary Maturity here." },
      { stage: 4, code: "FLOWERING",  label: "Flowering",  icon: "🌼", desc: "Blossoms setting pods & fruit. Watering plumps yield (+1); fruiting crops hit Culinary Maturity." },
      { stage: 5, code: "MATURE",     label: "Mature",     icon: "🧺", desc: "Full Botanical Maturity! Viable saved seeds, cured sponges, or ripe orchard harvests." }
    ],

    stageActionMultipliers: {
      water: {
        0: { water: 26, yieldBonus: 0, note: "Gently moistens seedbed for even germination." },
        1: { water: 28, yieldBonus: 0, note: "Hydrates tender seedling root hairs." },
        2: { water: 28, yieldBonus: 0, note: "Buffers start roots ahead of rapid expansion." },
        3: { water: 28, yieldBonus: 0, note: "Fuels steady vegetative transpiration." },
        4: { water: 30, yieldBonus: 1, note: "Flowering hydration surge! Plumps fruit & pods (+1 bonus yield)." },
        5: { water: 20, yieldBonus: 0, note: "Keeps mature crop crisp until harvested or cured." }
      },
      compost: {
        0: { n: 18, p: 14, k: 14, clay: -8, note: "Seedbed Compost (1.5x): Inoculates root zone early." },
        1: { n: 16, p: 12, k: 12, clay: -7, note: "Seedling Top-Dress (1.35x): Feeds active feeder roots." },
        2: { n: 14, p: 11, k: 11, clay: -6, note: "Start Collar Compost (1.15x): Softens surrounding clay." },
        3: { n: 12, p: 10, k: 10, clay: -5, note: "Vegetative Side-Dress (1.0x): Sustains lush canopy." },
        4: { n: 9,  p: 8,  k: 8,  clay: -4, note: "Flowering Mulch (0.75x): Buffers heat & prevents crusting." },
        5: { n: 8,  p: 6,  k: 6,  clay: -4, note: "Preps soil biology for next rotation family." }
      },
      biochar: {
        0: { n: 12, p: 12, k: 16, clay: -12, water: 10, note: "Prime Seedbed Biochar (1.5x): Locks nutrients & water at root zone." },
        1: { n: 10, p: 10, k: 14, clay: -10, water: 8,  note: "Seedling Biochar (1.25x): Permanent microbial housing." },
        2: { n: 9,  p: 9,  k: 13, clay: -9,  water: 7,  note: "Start Biochar (1.1x): Anchors soil structure against rain." },
        3: { n: 8,  p: 8,  k: 12, clay: -8,  water: 6,  note: "Side-Dressed Biochar (1.0x): Curbs nutrient leaching." },
        4: { n: 6,  p: 6,  k: 10, clay: -6,  water: 5,  note: "Surface Biochar Buffer (0.75x): Holds moisture in 85°F+ heat." },
        5: { n: 6,  p: 6,  k: 8,  clay: -6,  water: 4,  note: "Conditions soil carbon ahead of next rotation." }
      },
      wood_ash: {
        0: { n: 0, p: 4, k: 14, clay: -8, phDelta: 0.25, note: "Seedbed Wood Ash: Calcium & potassium flocculate tight clay." },
        1: { n: 0, p: 3, k: 12, clay: -7, phDelta: 0.20, note: "Seedling Ash Dusting: Adds K and deters soft-bodied pests." },
        2: { n: 0, p: 3, k: 12, clay: -6, phDelta: 0.20, note: "Start Mineral Dress: Strengthens stems; watch pH near calcareous till." },
        3: { n: 0, p: 4, k: 14, clay: -6, phDelta: 0.20, note: "Vegetative Ash Boost: Fuels root and blossom reserves." },
        4: { n: 0, p: 4, k: 16, clay: -5, phDelta: 0.15, note: "Flowering Potassium Pulse: Boosts fruiting flavor & blossom set." },
        5: { n: 0, p: 2, k: 10, clay: -4, phDelta: 0.15, note: "Post-season mineral recharge (avoid over-alkalizing pH > 7.2)." }
      },
      chop_drop: {
        0: { n: 4,  p: 2,  k: 3,  clay: -2, note: "Early Seedbed Mulch: Minimal biomass yet." },
        1: { n: 7,  p: 4,  k: 5,  clay: -3, note: "Seedling Chop & Drop: Tender shoots break down rapidly." },
        2: { n: 10, p: 6,  k: 8,  clay: -5, note: "Start Chop & Drop: Young stems & roots open topsoil pores." },
        3: { n: 14, p: 9,  k: 12, clay: -7, note: "Vegetative Chop & Drop: Rich green manure & intact root channels." },
        4: { n: 18, p: 12, k: 16, clay: -9, note: "Peak Biomass Chop & Drop: Max nutrient & clay-aerating pulse pre-seed!" },
        5: { n: 16, p: 10, k: 14, clay: -8, note: "Full-Canopy Chop & Drop: Returns mature plant mass into humus." }
      }
    },

    guildRules: [
      { id: "THREE_SISTERS_FULL",     type: "SYNERGY",    requires: ["CROP_SWEET_CORN", "CROP_BUSH_BEAN"], anyOf: ["CROP_WINTER_SQUASH", "CROP_SUMMER_SQUASH"], yieldBonusPct: 25, nBonus: 4, waterRetentionBonus: 8, note: "Three Sisters Guild! Corn trellises Beans, Beans fix N, Squash shades clay (+25% yield)." },
      { id: "CORN_BEAN_PAIR",         type: "SYNERGY",    requires: ["CROP_SWEET_CORN", "CROP_BUSH_BEAN"], yieldBonusPct: 12, nBonus: 3, note: "Corn & Beans share nitrogen and vertical stalk support (+12% yield)." },
      { id: "NIGHTSHADE_PEST_SHIELD", type: "SYNERGY",    requires: ["CROP_MARIGOLD"], anyOf: ["CROP_TOMATO", "CROP_PEPPER", "CROP_POTATO"], yieldBonusPct: 20, suppressRkn: true, note: "Marigold alpha-terthienyl suppresses Root-Knot Nematodes & shields nightshades (+20% yield)." },
      { id: "BRASSICA_MOTH_SHIELD",   type: "SYNERGY",    requires: ["CROP_NASTURTIUM"], anyOf: ["CROP_KALE", "CROP_BROCCOLI", "CROP_CABBAGE", "CROP_TURNIP"], yieldBonusPct: 15, note: "Nasturtium traps aphids & flea beetles away from Brassicas (-50% pest damage)." },
      { id: "CARROT_ALLIUM_MASK",     type: "SYNERGY",    requires: ["CROP_CARROT", "CROP_GREEN_ONION"], yieldBonusPct: 20, note: "Green Onion sulfur scent masks Carrots from rust flies (+20% root quality)." },
      { id: "NITROGEN_NURSE",         type: "SYNERGY",    requires: ["CROP_CLOVER"], anyOf: ["CROP_TOMATO", "CROP_SWEET_CORN", "CROP_APPLE", "CROP_PEAR", "CROP_PAWPAW"], yieldBonusPct: 15, nBonus: 4, note: "Living Clover fixes +4 N/day and stops clay crusting around heavy feeders." },
      { id: "ALLIUM_LEGUME_CLASH",    type: "ANTAGONISM", requires: ["CROP_GREEN_ONION"], anyOf: ["CROP_BUSH_BEAN", "CROP_GARDEN_PEA", "CROP_CLOVER"], yieldBonusPct: -30, note: "Alliums inhibit legume Rhizobium nodules (-30% yield)." },
      { id: "CORN_TOMATO_CLASH",      type: "ANTAGONISM", requires: ["CROP_SWEET_CORN", "CROP_TOMATO"], yieldBonusPct: -20, note: "Corn & Tomato attract shared earworm/fruitworm pests and compete for N (-20% yield)." },
      { id: "DENSE_NIGHTSHADES",      type: "ANTAGONISM", requires: ["CROP_TOMATO", "CROP_PEPPER"], yieldBonusPct: -15, note: "Crowding Solanaceae multiplies RKN and shared blight pressure (-15% yield)." },
      { id: "FENNEL_ALLELOPATHY",     type: "ANTAGONISM", requires: ["CROP_FENNEL"], anyOf: ["CROP_TOMATO", "CROP_PEPPER", "CROP_BUSH_BEAN", "CROP_GARDEN_PEA", "CROP_KALE", "CROP_BROCCOLI", "CROP_CABBAGE"], yieldBonusPct: -35, note: "Fennel allelopathic root exudates stunt nearby food crops (-35% growth) — isolate at Zone 5!" },
      { id: "JUGLONE_TOXICITY",       type: "ANTAGONISM", requires: ["CROP_BLACK_WALNUT"], anyOf: ["CROP_APPLE", "CROP_TOMATO", "CROP_PEPPER", "CROP_POTATO"], yieldBonusPct: -80, note: "Black Walnut juglone kills Apples & Solanaceae inside its drip line (-80% vigor)!" }
    ],

    rotationRules: {
      same_family_penalty: { rating: "Depleting", nDelta: -8, yieldModifierPct: -25, note: "Consecutive same-family planting depletes targeted minerals and builds RKN/blight." },
      optimal_transitions: [
        { from: "Fabaceae",      to: "Solanaceae",    nDelta: 10, yieldModifierPct: 20, note: "Legume N-nodules fuel heavy-feeding Tomatoes, Peppers & Potatoes!" },
        { from: "Fabaceae",      to: "Poaceae",       nDelta: 12, yieldModifierPct: 25, note: "Classic Midwest legume-to-corn nitrogen credit (+12 N, +25% yield)." },
        { from: "Fabaceae",      to: "Brassicaceae",  nDelta: 10, yieldModifierPct: 20, note: "Fixed nitrogen drives crisp leafy Kale, Broccoli & Cabbage." },
        { from: "Brassicaceae",  to: "Apiaceae",      nDelta: 4,  yieldModifierPct: 15, note: "Deep Daikon/brassica channels open clay for straight Carrots." },
        { from: "Asteraceae",    to: "Solanaceae",    nDelta: 6,  yieldModifierPct: 20, note: "Marigold/accumulator beds suppress RKN & recharge potassium before nightshades." },
        { from: "Solanaceae",    to: "Fabaceae",      nDelta: 6,  yieldModifierPct: 10, note: "Legumes rebuild nitrogen bank depleted by fruiting nightshades." },
        { from: "Cucurbitaceae", to: "Fabaceae",      nDelta: 6,  yieldModifierPct: 10, note: "Breaks cucurbit pest cycles while restoring soil N." }
      ],
      avoid_transitions: [
        { from: "Solanaceae", to: "Cucurbitaceae", nDelta: -4, yieldModifierPct: -20, note: "Double-cropping Cucurbits directly after Tomatoes amplifies Root-Knot Nematodes!" }
      ]
    },

    seasonalTransitionOptions: {
      KEEP_GROWING:             { code: "KEEP_GROWING",             label: "Keep Growing Into Next Season",            icon: "🌱", desc: "Keep plant active across the season boundary (or wake perennials/volunteers on Spring Day 1)." },
      OVERWINTER_MULCH:         { code: "OVERWINTER_MULCH",         label: "Overwinter Under 4-in. Leaf Mulch",        icon: "🍂", requires_item: "ITEM_LEAVES", requires_qty: 2, desc: "Insulates hardy greens, perennials & biennials through Winter. Vernalizes biennials for Year-2 seed and grants +25% Lake-Effect Spring surge!" },
      DORMANT_WINTER:           { code: "DORMANT_WINTER",           label: "Enter Natural Winter Dormancy",            icon: "❄️", desc: "Perennial/woody plant rests for Winter and wakes at Stage 3 on Spring Day 1 (unmulched risks -30% Lake-Effect Frost Heave)." },
      DORMANT_PRUNE:            { code: "DORMANT_PRUNE",            label: "Dormant Prune & Rest for Winter",          icon: "✂️", desc: "Prune woody orchard trees/vines for +2–3 Hardwood Twigs (Biochar/Dead Hedge) and fire-blight protection." },
      FROST_KILL_IN_PLACE:      { code: "FROST_KILL_IN_PLACE",      label: "Leave to Frost-Kill In Place (Bio-Drill)", icon: "🧊", desc: "Winter freeze kills Daikon/annuals naturally so roots rot in place — bio-drilling heavy clay (-18 Clay for Daikon)!" },
      CHOP_AND_DROP_SEASON_END: { code: "CHOP_AND_DROP_SEASON_END", label: "Chop & Drop at Season End",                icon: "🌿", desc: "Cut at soil line to lock N nodules / mineral mulch underground and open slot for next rotation family." },
      PULL_AND_CLEAR:           { code: "PULL_AND_CLEAR",           label: "Pull Out & Clear Slot",                    icon: "🐾", desc: "Uproot completely to clear slot (disturbs clay; avoid on legumes and Creeping Charlie!)." },
      RELAY_UNDERPLANT:         { code: "RELAY_UNDERPLANT",         label: "Relay Underplant (Crimson Clover)",        icon: "🍀", requires_item: "ITEM_CLOVER_SEED", requires_qty: 1, desc: "Rotation Rank III: Undersow Crimson Clover beneath finishing Summer crops heading into Autumn." },
      SELF_SEED_VOLUNTEER:      { code: "SELF_SEED_VOLUNTEER",      label: "Allow Botanical Self-Seeding (Volunteer)", icon: "🌼", desc: "Stage 5 botanical seedheads drop a hardy Volunteer Seedling in this slot next Spring!" }
    },

    crops: HYDRATED_CROPS,

    yardForagePool: [
    {"id":"FORAGE_PLANTAIN","item_id":"ITEM_PLANTAIN","qty":2,"seasons":["Spring","Summer","Autumn"],"min_day":1,"title":"Broadleaf & Narrowleaf Plantain","edu":"Found along compacted yard paths! Brews into soothing poultices and tummy-calming tea."},
    {"id":"FORAGE_DANDELION","item_id":"ITEM_DANDELION","qty":2,"seasons":["Spring","Summer"],"min_day":1,"title":"Wild Dandelion Greens & Taproot","edu":"Early spring pollinator fuel. Save unopened Year-2 buds for future Dandelion Capers!"},
    {"id":"FORAGE_CLOVER","item_id":"ITEM_CLOVER","qty":2,"seasons":["Spring","Summer","Autumn"],"min_day":1,"title":"Red & White Clover Patch","edu":"Nitrogen-rich legume runners weaving through the lawn—great as compost Greens or Beehive forage."},
    {"id":"FORAGE_YARROW","item_id":"ITEM_YARROW","qty":2,"seasons":["Spring","Summer"],"min_day":2,"title":"Feathery Wild Yarrow","edu":"Aromatic prairie native near the sunny edge. Core ingredient in Doc's Calm & Remedy Teas."},
    {"id":"FORAGE_CATMINT","item_id":"ITEM_CATMINT","qty":2,"seasons":["Spring","Summer","Autumn"],"min_day":2,"title":"Porch Border Catmint Sprigs","edu":"Fragrant perennial mint buzzing with native bees—and irresistible for sudden feline sunbeam rolls!"},
    {"id":"FORAGE_CHARLIE","item_id":"ITEM_CREEPING_CHARLIE","qty":2,"seasons":["Spring","Summer"],"min_day":3,"title":"Creeping Charlie Runners","edu":"Mint-family spreader along damp shade edges. Slice flat & sheet-mulch instead of ripping nodes!"},
    {"id":"FORAGE_BURDOCK","item_id":"ITEM_BURDOCK","qty":1,"seasons":["Spring","Summer","Autumn"],"min_day":4,"title":"Young Burdock Leaves & Root","edu":"Massive biennial taproot breaking up hardpan clay—chop before Year-2 velcro burrs form."},
    {"id":"FORAGE_PURSLANE","item_id":"ITEM_PURSLANE","qty":2,"seasons":["Spring","Summer"],"min_day":7,"title":"Warm-Weather Purslane","edu":"Succulent omega-3 'weed' emerging as late-spring soils warm—acts as a living moisture-trapping mulch."},
    {"id":"FORAGE_CHICKWEED","item_id":"ITEM_CHICKWEED","qty":2,"seasons":["Spring","Autumn"],"min_day":1,"title":"Cool-Season Chickweed","edu":"Tender spring & autumn forage that adds fast nitrogen-rich greens to compost before fading in summer heat."},
    {"id":"FORAGE_WOOD_SORREL","item_id":"ITEM_WOOD_SORREL","qty":2,"seasons":["Spring","Summer","Autumn"],"min_day":3,"title":"Native Wood Sorrel","edu":"Tart lemony heart-shaped leaves adding biodiversity along shaded lawn borders."},
    {"id":"FORAGE_LEAVES","item_id":"ITEM_LEAVES","qty":3,"seasons":["Spring","Summer","Autumn","Winter"],"min_day":1,"title":"Dry Oak & Maple Leaf Litter","edu":"High-carbon 'Browns' beneath the backyard trees—vital for compost balance and 4-in. Winter mulch."}
    ],

    /* ========================================================================
     * Stateless Botanical Helpers
     * (Designed to lift cleanly into a shared plant-engine.js once Region 2 ships)
     * ======================================================================== */
    helpers: {
      getPlantById(plantId) {
        return DATA.crops.find(c => c.plantId === plantId || c.crop_id === plantId) || null;
      },

      getPlantsByTag(tag) {
        return DATA.crops.filter(c => Array.isArray(c.tags) && c.tags.includes(tag));
      },

      getYearDay(season, seasonDay) {
        const s = DATA.calendarConfig.seasons.find(x => x.id === season);
        return s ? (s.year_day_start - 1) + Math.min(14, Math.max(1, seasonDay || 1)) : Math.max(1, seasonDay || 1);
      },

      /* --- 1. Random Seed / Start Discovery & Unlocking --- */
      rollDiscovery(ctx = {}, rng = Math.random) {
        const {
          source = "YARD_FORAGE",
          season = "Spring",
          year = 1,
          unlockedPlantIds = [],
          unlockedPrereqTags = [],
          rollsSinceNewUnlock = 0
        } = ctx;

        const cfg = DATA.discoveryConfig;
        const unlockedSet = new Set(unlockedPlantIds || []);
        const prereqSet = new Set(unlockedPrereqTags || []);

        const eligible = DATA.crops.filter(c => {
          if (c.slot_type === "SYSTEM" || !c.discovery || c.discovery.weight <= 0) return false;
          if (!c.discovery.sources.includes(source)) return false;
          if (c.discovery.seasons.length && !c.discovery.seasons.includes(season)) return false;
          if ((c.discovery.min_year || 1) > year) return false;
          if (c.discovery.prereq_tag && !prereqSet.has(c.discovery.prereq_tag)) return false;
          return true;
        });

        if (!eligible.length) {
          return { found: false, reason: "NO_ELIGIBLE_PLANTS", message: `No seasonal finds in ${source} during ${season}.` };
        }

        const undiscovered = eligible.filter(c => !unlockedSet.has(c.plantId));
        const pityTriggered = undiscovered.length > 0 && rollsSinceNewUnlock >= (cfg.pityGuaranteedNewEvery - 1);
        const pool = pityTriggered ? undiscovered : eligible;

        const weighted = pool.map(c => {
          const isNew = !unlockedSet.has(c.plantId);
          const wVal = c.discovery.weight * (isNew ? cfg.undiscoveredWeightMultiplier : 1.0);
          return { crop: c, weight: wVal, isNew };
        });

        const totalW = weighted.reduce((sum, x) => sum + x.weight, 0);
        let roll = rng() * totalW;
        let picked = weighted[weighted.length - 1];
        for (const entry of weighted) {
          roll -= entry.weight;
          if (roll <= 0) { picked = entry; break; }
        }

        const crop = picked.crop;
        const srcMeta = cfg.sources[source] || { startChance: 0.20, label: source };
        const forms = crop.discovery.findable_as || ["SEED"];
        let foundForm = forms[0];
        if (forms.length > 1) {
          const wantsStart = rng() < srcMeta.startChance;
          const startForm = forms.find(f => f !== "SEED");
          const seedForm = forms.find(f => f === "SEED");
          foundForm = wantsStart ? (startForm || forms[0]) : (seedForm || forms[0]);
        }

        return {
          found: true,
          plantId: crop.plantId,
          label: crop.label,
          name: crop.name,
          rarity: crop.discovery.rarity,
          foundAs: foundForm, // "SEED" | "START" | "SLIP" | "RUNNER" | "CUTTING" | "ROOT"
          isNewUnlock: picked.isNew,
          pityTriggered,
          nextRollsSinceNewUnlock: picked.isNew ? 0 : rollsSinceNewUnlock + 1,
          item_id: crop.seed_item_id || crop.yield_item_id,
          startsAtStage: foundForm === "SEED" ? 0 : 2,
          message: picked.isNew
            ? `New species unlocked! Discovered ${crop.name} (${foundForm}) via ${srcMeta.label}.`
            : `Found ${crop.name} (${foundForm}) via ${srcMeta.label}.`
        };
      },

      /* --- 2. Skill-Gated Transplanting & Failure Risk --- */
      calcTransplantSuccess(plant, ctx = {}) {
        if (!plant || !plant.transplant || !plant.transplant.can_transplant) {
          return { allowed: false, survivalPct: 0, shockDays: 0, breakdown: {}, message: "This plant cannot be transplanted." };
        }
        const cfg = DATA.transplantConfig;
        const tp = plant.transplant;
        const expLevel = Math.max(0, ctx.expLevel || 0);
        const unlockedSkills = new Set(ctx.unlockedSkills || []);
        const weatherKey = ctx.weather || "MILD_SUN";
        const plotClay = ctx.plotClay ?? DATA.regionMeta.base_soil.default_clay;

        const expBonus = expLevel * cfg.xp_per_level_bonus_pct;
        const minSkillPenalty = expLevel < tp.min_skill_level ? cfg.below_min_skill_penalty_pct : 0;

        let skillBonus = 0;
        let shockDelta = 0;
        const appliedSkills = [];
        for (const skId of tp.helpful_skills) {
          if (unlockedSkills.has(skId) && cfg.skills[skId]) {
            skillBonus += cfg.skills[skId].bonus_pct;
            shockDelta += cfg.skills[skId].shock_days_delta;
            appliedSkills.push(skId);
          }
        }

        const weatherMod = cfg.weather_modifiers[weatherKey] ?? 0;
        const clayMod = plotClay > plant.max_clay ? cfg.clay_over_max_penalty_pct : 0;

        const rawPct = tp.base_survival_pct + expBonus + minSkillPenalty + skillBonus + weatherMod + clayMod;
        const survivalPct = Math.round(Math.max(cfg.min_survival_pct, Math.min(cfg.max_survival_pct, rawPct)));
        const shockDays = Math.max(0, tp.shock_days + shockDelta);

        return {
          allowed: true,
          survivalPct,
          shockDays,
          rootSensitivity: tp.root_sensitivity,
          recommendedDirectSow: tp.can_direct_sow && survivalPct < 45,
          breakdown: {
            base: tp.base_survival_pct, expBonus, minSkillPenalty,
            skillBonus, appliedSkills, weatherMod, clayMod
          },
          message: `${plant.name} transplant survival: ${survivalPct}% (${tp.root_sensitivity} roots, ${shockDays}d shock).`
        };
      },

      attemptTransplant(plant, ctx = {}, rng = Math.random) {
        const odds = this.calcTransplantSuccess(plant, ctx);
        if (!odds.allowed) return { success: false, ...odds, xpGained: 0, salvageItems: [] };
        const cfg = DATA.transplantConfig;
        const rollPct = rng() * 100;
        const success = rollPct < odds.survivalPct;
        return {
          success,
          survivalPct: odds.survivalPct,
          rollPct: Number(rollPct.toFixed(1)),
          startsAtStage: success ? 2 : null,
          startsAtDay: success ? (plant.stage_days[2] || 2) : 0,
          shockDays: success ? odds.shockDays : 0,
          xpGained: success ? cfg.xp_award.success : cfg.xp_award.failure,
          salvageItems: success ? [] : [cfg.failed_yield],
          breakdown: odds.breakdown,
          message: success
            ? `${plant.name} start took root! Enters Stage 2 (Start)${odds.shockDays > 0 ? ` with ${odds.shockDays}d recovery pause.` : " with zero shock!"}`
            : `${plant.name} wilted from transplant shock (${odds.survivalPct}% odds). Salvaged 1 Compost Greens & gained +${cfg.xp_award.failure} XP.`
        };
      },

      /* --- 3. Variable Yield Calculator (Sun, Rain/Water, Nutrients, Clay, Guilds) --- */
      calcVariableYield(plant, inputs = {}, rng = Math.random) {
        if (!plant || !plant.yield_profile || plant.yield_profile.base_qty === 0) {
          return { qty: 0, qualityTier: "NONE", score: 0, breakdown: {}, summary: "Non-yielding slot." };
        }
        const yp = plant.yield_profile;
        const baseSeason = DATA.regionMeta.seasonal_baselines[inputs.season || "Spring"] || DATA.regionMeta.seasonal_baselines.Spring;

        const avgSun   = inputs.avgSunHours ?? baseSeason.avg_sun_hours;
        const avgWater = inputs.avgWater    ?? plant.need_water;
        const avgN     = inputs.avgN        ?? plant.need_n;
        const avgP     = inputs.avgP        ?? plant.need_p;
        const avgK     = inputs.avgK        ?? plant.need_k;
        const avgClay  = inputs.avgClay     ?? Math.min(plant.max_clay, DATA.regionMeta.base_soil.default_clay);

        // Sun score (handles both too little sun and scorching excess sun on cool/shade crops)
        let sunScore = 1.0;
        if (avgSun < yp.sun.min_hours) {
          const deficit = (yp.sun.min_hours - avgSun) / Math.max(1, yp.sun.min_hours);
          sunScore = Math.max(0.25, 1.0 - deficit * (1.0 + yp.sun.shade_penalty));
        } else if (avgSun > yp.sun.max_hours) {
          const excess = (avgSun - yp.sun.max_hours) / 4.0;
          sunScore = Math.max(0.30, 1.0 - excess * yp.sun.scorch_penalty * 2.0);
        } else {
          const distFromIdeal = Math.abs(avgSun - yp.sun.ideal_hours) / Math.max(1, yp.sun.max_hours - yp.sun.min_hours);
          sunScore = 1.12 - distFromIdeal * 0.22;
        }

        // Water / rain score (drought + clay waterlogging root-rot)
        let waterScore = 1.0;
        let waterlogged = false;
        if (avgWater < yp.water.min) {
          waterScore = Math.max(0.20, avgWater / Math.max(1, yp.water.min));
        } else if (avgWater > yp.water.max_before_rot) {
          waterlogged = true;
          const clayAmp = avgClay > plant.max_clay ? 1.5 : 1.0;
          const over = (avgWater - yp.water.max_before_rot) / 25.0;
          waterScore = Math.max(0.25, 1.0 - over * 0.55 * clayAmp);
        } else {
          const dist = Math.abs(avgWater - yp.water.ideal) / Math.max(1, yp.water.max_before_rot - yp.water.min);
          waterScore = 1.10 - dist * 0.20;
        }

        // Nutrient score (with Purdue HO-32-W excess-N penalty on roots, lettuce, watermelon)
        const nRatio = plant.need_n > 0 ? Math.min(1.15, avgN / plant.need_n) : 1.0;
        const pRatio = plant.need_p > 0 ? Math.min(1.15, avgP / plant.need_p) : 1.0;
        const kRatio = plant.need_k > 0 ? Math.min(1.15, avgK / plant.need_k) : 1.0;
        let nutrientScore = (nRatio + pRatio + kRatio) / 3.0;
        let excessNPenalty = false;
        if (yp.excess_n_penalty && avgN > 80) {
          excessNPenalty = true;
          nutrientScore *= 0.72;
        }

        // Clay compaction score
        let clayScore = 1.0;
        if (avgClay > plant.max_clay) {
          const overClay = (avgClay - plant.max_clay) / 45.0;
          clayScore = Math.max(0.30, 1.0 - overClay * 0.65);
        } else if (avgClay <= plant.max_clay - 15) {
          clayScore = 1.10;
        }

        const wt = yp.weights;
        let composite = (sunScore * wt.sun) + (waterScore * wt.water) + (nutrientScore * wt.nutrients) + (clayScore * wt.soil_clay);

        const guildMod = (inputs.guildModifierPct || 0) / 100;
        const rotMod   = (inputs.rotationModifierPct || 0) / 100;
        composite = Math.max(0.15, composite * (1 + guildMod + rotMod));

        // Optional +/-10% organic harvest variance (pass deterministic:true in tests)
        const variance = inputs.deterministic ? 1.0 : (0.90 + rng() * 0.20);
        const scaled = yp.base_qty * composite * variance + (inputs.waterYieldBonus || 0);
        const qty = Math.max(yp.min_qty, Math.min(yp.max_qty, Math.round(scaled)));

        const score = Math.round(Math.max(0, Math.min(100, composite * 85)));
        const qualityTier = score >= 82 ? "PRIME" : (score >= 52 ? "STANDARD" : "STUNTED");

        const notes = [];
        if (sunScore < 0.75) notes.push(avgSun < yp.sun.min_hours ? "low sun" : "heat/sun scorch");
        if (waterlogged) notes.push("clay waterlogging");
        else if (waterScore < 0.75) notes.push("moisture stress");
        if (excessNPenalty) notes.push("excess Nitrogen (no side-dress!)");
        if (clayScore < 0.75) notes.push("clay compaction");

        return {
          qty,
          qualityTier,
          score,
          breakdown: {
            sunScore: Number(sunScore.toFixed(2)),
            waterScore: Number(waterScore.toFixed(2)),
            nutrientScore: Number(nutrientScore.toFixed(2)),
            clayScore: Number(clayScore.toFixed(2)),
            waterlogged,
            excessNPenalty
          },
          summary: notes.length
            ? `${qualityTier} harvest (${qty}) — limited by ${notes.join(", ")}.`
            : `${qualityTier} harvest (${qty}) — thriving under Midwest Zone 6a inputs!`
        };
      },

      /* --- 4. Lifecycle, Planting Windows, Harvest & Seasonal Transitions --- */
      computeGrowthStage(plant, daysGrown, isVernalized = false, establishedYears = 0) {
        if (!plant || !plant.stage_days || plant.game_botanical_day === 0) return 0;
        if (plant.juvenile_seasons_to_bear > 0 && establishedYears < plant.juvenile_seasons_to_bear) {
          return Math.min(2, Math.floor((establishedYears / plant.juvenile_seasons_to_bear) * 3));
        }
        let stage = 0;
        for (let i = 5; i >= 0; i--) { if (daysGrown >= plant.stage_days[i]) { stage = i; break; } }
        if (plant.needs_vernalization && !isVernalized && stage > 3) stage = 3;
        return stage;
      },

      checkPlantingWindow(plant, season, seasonDay, plotLocation = "Main_Bed") {
        if (!plant || !plant.planting_windows.length) return { status: "IDEAL", growthMultiplier: 1.0, message: "No seasonal restriction." };
        if (plotLocation === "Indoor_Server_Tray" && plant.allowed_locations.includes("Indoor_Server_Tray")) {
          return { status: "IDEAL", growthMultiplier: 1.0, message: "Zone 0 indoor microgreen tray thrives year-round." };
        }
        const yd = this.getYearDay(season, seasonDay);
        for (const win of plant.planting_windows) {
          if (yd >= win.year_day_start && yd <= win.year_day_end) {
            return { status: "IDEAL", growthMultiplier: 1.0, window: win, message: `Ideal (${win.season} D${win.season_day_start}–${win.season_day_end}): ${win.note}` };
          }
        }
        for (const win of plant.planting_windows) {
          if (yd >= win.year_day_start - 2 && yd <= win.year_day_end + 2) {
            return { status: "MARGINAL", growthMultiplier: 0.8, window: win, message: `Window edge (ideal: ${win.season} D${win.season_day_start}–${win.season_day_end}). -20% growth.` };
          }
        }
        const best = plant.planting_windows.map(win => `${win.season} D${win.season_day_start}–${win.season_day_end}`).join(", ");
        const warn = (season === "Summer" && plant.heat_bolt_risk) ? " Soil ≥85°F risks germination failure/bolting!" : (season === "Winter" ? " Outdoor Zone 6a soil is frozen." : "");
        return { status: "OUT_OF_WINDOW", growthMultiplier: season === "Winter" ? 0.0 : 0.5, message: `Outside ideal window (best: ${best}).${warn}` };
      },

      getHarvestPreview(plant, state, currentDay) {
        if (!plant || plant.harvest_mode === "NONE") return { canHarvest: false, reason: "NOT_HARVESTABLE", buttonLabel: "No Harvest", hint: "" };
        const st = state || {};
        const daysGrown = st.daysGrown || 0;
        const estYears = st.establishedYears ?? plant.juvenile_seasons_to_bear;
        if (st.isDormant) return { canHarvest: false, reason: "DORMANT", buttonLabel: "Dormant (Winter)", hint: "Resting until Spring thaw." };
        if (plant.juvenile_seasons_to_bear > 0 && estYears < plant.juvenile_seasons_to_bear) {
          return { canHarvest: false, reason: "JUVENILE", buttonLabel: `Establishing (${plant.juvenile_seasons_to_bear - estYears}y left)`, hint: "Woody perennial building roots & canopy." };
        }
        if (plant.multi_harvest && (st.lastHarvestDay ?? -1) === currentDay) {
          return { canHarvest: false, reason: "ALREADY_HARVESTED_TODAY", buttonLabel: "Harvested Today ✓", hint: "Multi-harvest plant: ready again tomorrow (1×/day)." };
        }
        if (plant.max_harvests_per_cycle && (st.harvestsThisCycle || 0) >= plant.max_harvests_per_cycle) {
          return { canHarvest: false, reason: "CYCLE_EXHAUSTED", buttonLabel: "Season Harvest Complete", hint: "Cycle cap reached. Chop & Drop or prep for next season." };
        }
        const canBot = !plant.needs_vernalization || !!st.isVernalized;
        if (canBot && daysGrown >= plant.game_botanical_day) {
          const pfx = plant.harvest_mode === "SYNCED" ? "🧺 Harvest Ripe & Seeds" : "🌰 Harvest Botanical / Seeds";
          return { canHarvest: true, maturityTier: "BOTANICAL", buttonLabel: plant.multi_harvest ? `${pfx} (1×/day)` : pfx, items: plant.botanical_yield, hint: plant.multi_harvest_note };
        }
        if (daysGrown >= plant.game_culinary_day) {
          const rem = Math.max(1, plant.game_botanical_day - daysGrown);
          const wait = plant.needs_vernalization && !st.isVernalized
            ? "Overwinter under mulch to unlock Year-2 Botanical Seed."
            : `Wait ${rem}d for Botanical Maturity (${plant.harvest_mode === "TRADE_OFF" ? "seeds/cured yield" : "upgraded ripe crop + seeds"}).`;
          return { canHarvest: true, maturityTier: "CULINARY", buttonLabel: plant.multi_harvest ? "🧺 Harvest Produce (1×/day)" : "🧺 Harvest Produce (Culinary)", items: plant.culinary_yield, hint: `${wait} ${plant.multi_harvest ? plant.multi_harvest_note : ""}`.trim() };
        }
        return { canHarvest: false, reason: "GROWING", maturityTier: "IMMATURE", buttonLabel: `Growing (${Math.max(1, plant.game_culinary_day - daysGrown)}d)`, hint: `Culinary: Day ${plant.game_culinary_day} | Botanical: Day ${plant.game_botanical_day}.` };
      },

      resolveHarvest(plant, state, currentDay, yieldBonus = 0, envInputs = null, rng = Math.random) {
        const pv = this.getHarvestPreview(plant, state, currentDay);
        if (!pv.canHarvest) return { success: false, reason: pv.reason, items: [], keepPlantActive: true, message: pv.hint };
        const base = pv.maturityTier === "BOTANICAL" ? plant.botanical_yield : plant.culinary_yield;

        let varResult = null;
        if (envInputs) {
          varResult = this.calcVariableYield(plant, { ...envInputs, waterYieldBonus: yieldBonus }, rng);
        }

        const items = base.map((y, idx) => {
          if (varResult && idx === 0 && y.scalesWithWater) {
            return { item_id: y.item_id, qty: varResult.qty, qualityTier: varResult.qualityTier };
          }
          return { item_id: y.item_id, qty: y.qty + (y.scalesWithWater ? yieldBonus : 0), qualityTier: varResult ? varResult.qualityTier : "STANDARD" };
        });

        const nextCount = ((state && state.harvestsThisCycle) || 0) + 1;
        const hitCap = !!(plant.max_harvests_per_cycle && nextCount >= plant.max_harvests_per_cycle);
        const keepPlantActive = plant.multi_harvest ? (!hitCap || plant.perennial === 1) : (plant.perennial === 1);
        return {
          success: true,
          maturityTier: pv.maturityTier,
          qualityTier: varResult ? varResult.qualityTier : "STANDARD",
          yieldBreakdown: varResult ? varResult.breakdown : null,
          items,
          keepPlantActive,
          nextStatePatch: {
            lastHarvestDay: currentDay,
            harvestsThisCycle: nextCount,
            daysGrown: keepPlantActive ? (state.daysGrown || plant.game_culinary_day) : 0
          },
          message: varResult
            ? `${pv.maturityTier === "BOTANICAL" ? "Botanical" : "Culinary"} — ${varResult.summary}`
            : `${pv.maturityTier === "BOTANICAL" ? "Botanical" : "Culinary"} harvest from ${plant.name}${plant.multi_harvest && keepPlantActive ? " (ready again tomorrow!)" : ""}.`
        };
      },

      getSeasonTransitionOptions(plant, state, fromSeason, toSeason, rotationSkillRank = 0) {
        if (!plant || plant.slot_type === "SYSTEM") return [];
        const st = state || {}, opts = [], O = DATA.seasonalTransitionOptions;
        const atBot = (!plant.needs_vernalization || !!st.isVernalized) && (st.daysGrown || 0) >= plant.game_botanical_day;
        if (toSeason === "Winter") {
          if (plant.lifecycle_type === "WOODY_PERENNIAL") opts.push(O.DORMANT_PRUNE, O.OVERWINTER_MULCH, O.DORMANT_WINTER);
          else if (plant.lifecycle_type === "PERENNIAL_HERB") opts.push(O.OVERWINTER_MULCH, O.DORMANT_WINTER, O.CHOP_AND_DROP_SEASON_END);
          else if (plant.lifecycle_type === "BIENNIAL") opts.push(O.OVERWINTER_MULCH, O.CHOP_AND_DROP_SEASON_END, O.PULL_AND_CLEAR);
          else {
            if (plant.winter_behavior === "HARDY_MULCH") opts.push(O.OVERWINTER_MULCH);
            opts.push(O.FROST_KILL_IN_PLACE, O.CHOP_AND_DROP_SEASON_END, O.PULL_AND_CLEAR);
          }
          if (atBot && plant.self_seeds_at_botanical) opts.push(O.SELF_SEED_VOLUNTEER);
        } else if (fromSeason === "Winter" && toSeason === "Spring") {
          if (plant.perennial === 1 || (plant.lifecycle_type === "BIENNIAL" && st.isMulched) || st.isVolunteerPending) {
            opts.push(O.KEEP_GROWING, O.CHOP_AND_DROP_SEASON_END, O.PULL_AND_CLEAR);
          } else opts.push(O.CHOP_AND_DROP_SEASON_END, O.PULL_AND_CLEAR);
        } else {
          opts.push(O.KEEP_GROWING, O.CHOP_AND_DROP_SEASON_END, O.PULL_AND_CLEAR);
          if (fromSeason === "Summer" && toSeason === "Autumn" && rotationSkillRank >= 3 && plant.slot_type === "PRIMARY") opts.push(O.RELAY_UNDERPLANT);
          if (atBot && plant.self_seeds_at_botanical) opts.push(O.SELF_SEED_VOLUNTEER);
        }
        return opts;
      },

      resolveSeasonTransition(plant, state, toSeason, optionCode, weatherCtx = {}) {
        const st = state || {}, lake = !!weatherCtx.isLakeEffectWinter;
        const cd = plant.clearing_effects.chop_drop, pl = plant.clearing_effects.pull;
        switch (optionCode) {
          case "KEEP_GROWING": {
            const waking = (toSeason === "Spring" && st.isDormant);
            const nextYears = (st.establishedYears || 0) + (waking ? 1 : 0);
            const resumeDay = waking && st.isVolunteerPending ? (plant.stage_days[1] || 1)
              : (waking && plant.perennial === 1 ? (plant.stage_days[3] || 0) : (st.daysGrown || 0));
            return {
              action: optionCode, clearSlot: false, bonusItems: [],
              soilDelta: waking && lake && st.isMulched ? { water: 25, n: 6, p: 6, k: 6, om: 4, clay: -2 } : {},
              nextState: { ...st, isDormant: false, isVolunteerPending: false, daysGrown: resumeDay, harvestsThisCycle: waking ? 0 : (st.harvestsThisCycle || 0), establishedYears: nextYears },
              note: waking ? `${plant.name} wakes for Year ${nextYears + 1}${lake && st.isMulched ? " (+25% Lake-Effect Moisture Surge!)" : "."}` : `${plant.name} continues into ${toSeason}.`
            };
          }
          case "OVERWINTER_MULCH":
            return {
              action: optionCode, clearSlot: false, bonusItems: [],
              soilDelta: { om: 8, clay: -4, water: 10, n: 2, p: 2, k: 2 },
              nextState: { ...st, isDormant: true, isMulched: true, isVernalized: plant.needs_vernalization ? true : !!st.isVernalized },
              note: plant.needs_vernalization ? `${plant.name} mulched & vernalized — ready for Year-2 Botanical Seed next Spring!` : `${plant.name} insulated under 4-in. leaf mulch.`
            };
          case "DORMANT_WINTER":
            return {
              action: optionCode, clearSlot: false, bonusItems: [],
              soilDelta: { clay: lake ? 4 : 0 },
              nextState: { ...st, isDormant: true, isMulched: false, healthPct: Math.max(10, (st.healthPct ?? 100) + (lake ? -30 : 0)) },
              note: lake ? `Unmulched ${plant.name} took -30% Lake-Effect Frost Heave!` : `${plant.name} entered calm winter dormancy.`
            };
          case "DORMANT_PRUNE":
            return {
              action: optionCode, clearSlot: false, bonusItems: cd.bonus_items || [],
              soilDelta: { om: 4, clay: -2, k: 2 },
              nextState: { ...st, isDormant: true, isPruned: true, healthPct: Math.min(100, (st.healthPct ?? 100) + 15) },
              note: `Dormant pruning on ${plant.name} prevented fire blight & yielded Hardwood Twigs!`
            };
          case "FROST_KILL_IN_PLACE":
            return { action: optionCode, clearSlot: true, recordLastFamily: plant.family, soilDelta: { om: cd.om, clay: cd.clay, n: cd.n, p: cd.p, k: cd.k, water: cd.water }, bonusItems: [], nextState: null, note: `${plant.name} frost-killed in place (${cd.clay} Clay, +${cd.om} OM).` };
          case "CHOP_AND_DROP_SEASON_END":
            return { action: optionCode, clearSlot: true, recordLastFamily: plant.family, soilDelta: { om: cd.om, clay: cd.clay, n: cd.n, p: cd.p, k: cd.k, water: cd.water }, bonusItems: cd.bonus_items || [], nextState: null, note: cd.note };
          case "PULL_AND_CLEAR":
            return { action: optionCode, clearSlot: plant.plantId !== "CROP_CREEPING_CHARLIE", recordLastFamily: plant.family, soilDelta: { om: pl.om, clay: pl.clay, n: pl.n, p: pl.p, k: pl.k, water: pl.water }, bonusItems: [], regrowthTriggered: !!pl.regrowth_risk, nextState: plant.plantId === "CROP_CREEPING_CHARLIE" ? { ...st, daysGrown: plant.stage_days[2] || 2 } : null, note: pl.note };
          case "RELAY_UNDERPLANT":
            return { action: optionCode, clearSlot: false, spawnCompanionPlantId: "CROP_CLOVER", soilDelta: { om: 4, clay: -2, n: 4, water: 2 }, bonusItems: [], nextState: { ...st, hasRelayUnderplant: true }, note: `Crimson Clover undersown beneath ${plant.name} heading into ${toSeason}!` };
          case "SELF_SEED_VOLUNTEER":
            return { action: optionCode, clearSlot: false, recordLastFamily: plant.family, soilDelta: { om: 6, clay: -3, n: 2, p: 1, k: 2, water: 2 }, bonusItems: [], nextState: { plantId: plant.plantId, daysGrown: 0, isDormant: true, isVolunteerPending: true, isVernalized: false, harvestsThisCycle: 0 }, note: `Spent seedheads left — a hardy Volunteer ${plant.label} will sprout next Spring!` };
          default:
            return { action: optionCode, clearSlot: false, soilDelta: {}, bonusItems: [], nextState: st, note: "No change." };
        }
      },

      evaluateRotation(prevFamily, nextFamily) {
        if (!prevFamily || prevFamily === "None" || prevFamily === "Mixed" || !nextFamily || nextFamily === "None") {
          return { rating: "Neutral", nDelta: 0, yieldModifierPct: 0, note: "Fresh bed rotation." };
        }
        if (prevFamily === nextFamily) return DATA.rotationRules.same_family_penalty;
        const opt = DATA.rotationRules.optimal_transitions.find(r => r.from === prevFamily && r.to === nextFamily);
        if (opt) return { rating: "Optimal", ...opt };
        const av = DATA.rotationRules.avoid_transitions.find(r => r.from === prevFamily && r.to === nextFamily);
        if (av) return { rating: "Depleting", ...av };
        return { rating: "Neutral", nDelta: 2, yieldModifierPct: 5, note: `Healthy family switch (${prevFamily} → ${nextFamily}).` };
      },

      evaluatePlotGuild(plantIds) {
        const ids = [...new Set((plantIds || []).filter(id => id && id !== "CROP_EMPTY" && id !== "CROP_WEEDY"))];
        const synergies = [], conflicts = [];
        for (const rule of DATA.guildRules) {
          const hasReq = (rule.requires || []).every(id => ids.includes(id));
          const hasAny = !rule.anyOf || rule.anyOf.some(id => ids.includes(id));
          if (hasReq && hasAny) {
            if (rule.type === "SYNERGY") synergies.push(rule);
            else conflicts.push(rule);
          }
        }
        return {
          hasThreeSisters: synergies.some(s => s.id === "THREE_SISTERS_FULL"),
          suppressesRkn: synergies.some(s => s.suppressRkn),
          synergies, conflicts,
          netYieldModifierPct: synergies.reduce((s, r) => s + r.yieldBonusPct, 0) + conflicts.reduce((s, r) => s + r.yieldBonusPct, 0)
        };
      },

      /* --- 5. Multi-Region Schema Validator --- */
      validateRegionPack(pack = DATA) {
        const errors = [];
        if (!pack.schemaVersion) errors.push("Missing schemaVersion");
        if (!pack.regionId || !pack.regionMeta) errors.push("Missing regionId or regionMeta");
        if (!Array.isArray(pack.crops) || pack.crops.length < 3) errors.push("Crops array empty or too small");
        const seen = new Set();
        for (const c of (pack.crops || [])) {
          if (seen.has(c.plantId)) errors.push(`Duplicate plantId: ${c.plantId}`);
          seen.add(c.plantId);
          if (/\s/.test(c.label)) errors.push(`Multi-word label on ${c.plantId}: "${c.label}"`);
          if (c.game_culinary_day > c.game_botanical_day) errors.push(`culinary > botanical on ${c.plantId}`);
          if (c.slot_type !== "SYSTEM") {
            if (!c.stage_days || c.stage_days.length !== 6 || c.stage_days[5] !== c.game_botanical_day) {
              errors.push(`Invalid stage_days on ${c.plantId}`);
            }
            if (!c.discovery || !c.transplant || !c.yield_profile) {
              errors.push(`Missing v6.1 blocks on ${c.plantId}`);
            }
            const wtSum = c.yield_profile ? Object.values(c.yield_profile.weights).reduce((a, b) => a + b, 0) : 0;
            if (Math.abs(wtSum - 1.0) > 0.01) errors.push(`Yield weights do not sum to 1.0 on ${c.plantId} (${wtSum})`);
          }
        }
        return { valid: errors.length === 0, regionId: pack.regionId, schemaVersion: pack.schemaVersion, cropCount: (pack.crops || []).length, errors };
      }
    }
  };

  // Register in multi-region registry & set active-region backwards-compatible alias
  window.PURR_PLANT_REGIONS = window.PURR_PLANT_REGIONS || {};
  window.PURR_PLANT_REGIONS[REGION_ID] = DATA;
  window.PURR_PLANT_DATA = DATA;
})();