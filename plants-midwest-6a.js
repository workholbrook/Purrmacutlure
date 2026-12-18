// Purr-maculture v6.2.0-c-spring-mvp - Midwest Regional Botanical & Agronomy Data Pack
// Schema Version: 6.2c (Zero em dashes, plain-language friendly, tag-based flora classification)
(function () {
  "use strict";

  const REGION_ID = "midwest-6a";
  const SCHEMA_VERSION = "6.2c";

  const W = {
    EARLY_SP_AU: [
      { season: "Spring", startDay: 1, endDay: 7 },
      { season: "Autumn", startDay: 1, endDay: 7 }
    ],
    EARLY_SP_ONLY: [
      { season: "Spring", startDay: 1, endDay: 8 }
    ],
    WARM_SP_SU: [
      { season: "Spring", startDay: 6, endDay: 14 },
      { season: "Summer", startDay: 1, endDay: 5 }
    ],
    WARM_SP_ONLY: [
      { season: "Spring", startDay: 6, endDay: 14 }
    ],
    LATE_SP_SU: [
      { season: "Spring", startDay: 8, endDay: 14 },
      { season: "Summer", startDay: 1, endDay: 8 }
    ],
    COOL_ALL: [
      { season: "Spring", startDay: 1, endDay: 10 },
      { season: "Autumn", startDay: 1, endDay: 10 }
    ],
    SU_ONLY: [
      { season: "Summer", startDay: 1, endDay: 10 }
    ],
    SU_AU: [
      { season: "Summer", startDay: 5, endDay: 14 },
      { season: "Autumn", startDay: 1, endDay: 8 }
    ],
    SP1_7_AU4_11: [
      { season: "Spring", startDay: 1, endDay: 7 },
      { season: "Autumn", startDay: 4, endDay: 11 }
    ],
    ANY_GROWING: [
      { season: "Spring", startDay: 1, endDay: 14 },
      { season: "Summer", startDay: 1, endDay: 14 },
      { season: "Autumn", startDay: 1, endDay: 10 }
    ],
    INDOOR_WI: [
      { season: "Winter", startDay: 1, endDay: 14 },
      { season: "Spring", startDay: 1, endDay: 6 }
    ]
  };

  const SRC_MAP = {
    BF: "BIRD_FEEDER",
    YF: "YARD_FORAGE",
    CV: "COMPOST_VOLUNTEER",
    PS: "PORCH_SALVAGE",
    DH: "DEAD_HEDGE_EDGE",
    NS: "NEIGHBOR_SWAP"
  };

  const SEASON_CODES = {
    Sp: "Spring",
    Su: "Summer",
    Au: "Autumn",
    Wi: "Winter"
  };

  const SKILL_MAP = {
    RH: "SKILL_ROOT_HANDLING",
    HO: "SKILL_HARDENING_OFF",
    CT: "SKILL_COMPOST_TEA_DIP",
    SC: "SKILL_SAPLING_CARE",
    TS: "SKILL_TAPROOT_SPADE"
  };

  const SEASON_ORDER = ["Spring", "Summer", "Autumn", "Winter"];

  const hydrateYield = (arr) => (arr || []).map((entry) => ({
    item_id: entry[0].startsWith("ITEM_") ? entry[0] : "ITEM_" + entry[0],
    qty: entry[1] || 1,
    scalesWithWater: entry[2] !== 0
  }));

  const hydrateNeighbors = (arr) => (arr || []).map((id) =>
    id.startsWith("CROP_") ? id : "CROP_" + id
  );

  // Compact row format for all 47 Midwest species + 2 system states (EMPTY, WEEDY)
  // Fields:
  // [0] sid, [1] label, [2] name, [3] family, [4] category, [5] role,
  // [6] slot_type ('PRIMARY'|'COMPANION'|'YARD_HERB'|'ORCHARD'|'SYSTEM'),
  // [7] perennial (0|1), [8] vernalization (0|1), [9] juv_seasons (0..5),
  // [10] [daily_n, daily_p, daily_k, daily_water],
  // [11] [need_n, need_p, need_k, max_clay, need_water],
  // [12] [cul_day, bot_day, stage_days[6]],
  // [13] [harvest_mode, multi_harvest(0|1), max_harvests_per_cycle],
  // [14] [seed_sid, cul_yield, bot_yield],
  // [15] [wKey, frost_hardy(0|1), heat_bolt(0|1), winter_behavior],
  // [16] [goodN, badN],
  // [17] [sprite_key, edu_note],
  // [18] [starter(0|1), rarity, weight, findAs[], srcs[], seasons[], minYr],
  // [19] [canDirect, canTrans, sens, baseSurv, minSkill, shockDays, skills[]],
  // [20] [yMin, yBase, yMax, maxBeforeRot, excessNPenalty(0|1)],
  // [21] { cultivated, wild, forageOnly, soilBuilder, coverCrop, tags[] }
  const RAW_SPECIES = [
    // --- SYSTEM PLACEHOLDERS ---
    ["EMPTY", "Empty", "Cleared Soil Spot", "None", "Open", "Ready for planting", "SYSTEM",
      0, 0, 0, [0,0,0,0], [0,0,0,100,0], [0,0,[0,0,0,0,0,0]], ["NONE",0,0], [null,[],[]],
      ["ANY_GROWING",1,0,"NONE"], [[],[]], ["crop_empty", "Open living soil. Rotate plant families to keep soil balanced."],
      [1,"COMMON",0,[],[],[],1], [0,0,"NONE",100,0,0,[]], [0,0,0,100,0],
      { cultivated:false, wild:false, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["system"] }],
    ["WEEDY", "Weeds", "Overwintered Remnants", "Mixed", "Wild Cover", "Leftover Growth", "SYSTEM",
      0, 0, 0, [0,0,0,0], [0,0,0,100,0], [0,0,[0,0,0,0,0,0]], ["NONE",0,0], [null,[["CLOVER",1,0]],[["CLOVER",1,0]]],
      ["ANY_GROWING",1,0,"DORMANT"], [[],[]], ["crop_weedy", "Inspect and sort leftover plants to save herbs, feed soil, or clear invasives."],
      [1,"COMMON",0,[],[],[],1], [0,0,"NONE",100,0,0,[]], [0,0,0,100,0],
      { cultivated:false, wild:true, forageOnly:true, soilBuilder:false, coverCrop:false, tags:["system","weed_remnant"] }],

    // --- 9 DAY-1 STARTERS (4 Primary + 3 Cultivated/Dual Companion + 2 Forage-Only Yard Herbs) ---
    ["TOMATO", "Tomato", "Cherry Tomato", "Solanaceae", "Fruiting", "Warm Heavy Feeder", "PRIMARY",
      0, 0, 0, [-3.0,-2.0,-2.5,-7], [52,48,50,42,50], [6,8,[0,1,2,4,5,8]], ["UPGRADE",1,5],
      ["TOMATO_SEED", [["TOMATO",2]], [["TOMATO",3],["TOMATO_SEED",2,0]]],
      ["WARM_SP_SU",0,0,"FROST_KILL"], [["MARIGOLD","NASTURTIUM","CLOVER","CARROT","GREEN_ONION"],["KALE","SWEET_CORN","FENNEL","POTATO"]],
      ["crop_tomato", "Warm-season fruiting crop. Plant outdoors after Spring Day 6, or start early inside the Cold Frame."],
      [1,"COMMON",20,["SEED","START"],["PS","CV"],["Sp"],1], [1,1,"MODERATE",82,0,1,["RH","HO","CT"]], [1,2,4,85,0],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["starter","warm_season","heavy_feeder","fruiting"] }],

    ["KALE", "Kale", "Frost Kale", "Brassicaceae", "Greens", "Cool-Season Leafy Green", "PRIMARY",
      0, 1, 0, [-2.5,-1.0,-1.5,-5], [45,35,40,50,45], [5,9,[0,1,2,3,5,9]], ["TRADE_OFF",1,4],
      ["KALE_SEED", [["KALE",2]], [["KALE",2],["KALE_SEED",2,0]]],
      ["EARLY_SP_AU",1,1,"OVERWINTER_MULCH"], [["NASTURTIUM","CLOVER","MARIGOLD","GREEN_ONION"],["TOMATO","FENNEL","BUSH_BEAN"]],
      ["crop_kale", "Hardy cool-weather brassica that handles chilly early spring nights and sweetens after light frost."],
      [1,"COMMON",20,["SEED","START"],["PS","BF"],["Sp","Au"],1], [1,1,"HARDY",84,0,1,["RH","HO"]], [1,2,4,85,0],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:true, coverCrop:false, tags:["starter","cool_season","frost_hardy","leafy"] }],

    ["DAIKON", "Daikon", "Tillage Daikon Radish", "Brassicaceae", "Root", "Deep Clay-Breaking Taproot", "PRIMARY",
      0, 1, 0, [-1.0,-1.0,1.5,-4], [25,30,30,85,35], [4,7,[0,1,2,3,4,7]], ["TRADE_OFF",0,1],
      ["DAIKON_SEED", [["DAIKON",2]], [["DAIKON",2],["DAIKON_SEED",2,0]]],
      ["EARLY_SP_AU",1,1,"FROST_BIO_DRILL"], [["CLOVER","GARDEN_PEA","NASTURTIUM"],["FENNEL","TOMATO"]],
      ["crop_daikon", "Fast deep root that drills holes through packed Midwest clay. Chop and Drop before Day 6 to soften soil."],
      [1,"COMMON",22,["SEED"],["PS","NS"],["Sp","Au"],1], [1,0,"TAPROOT",25,2,2,["TS"]], [2,3,6,85,1],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:true, coverCrop:true, tags:["starter","cool_season","frost_hardy","taproot","cover_crop","soil_builder"] }],

    ["LUFFA", "Luffa", "Climbing Luffa Gourd", "Cucurbitaceae", "Climbing", "Warm Climbing Vine", "PRIMARY",
      0, 0, 0, [-2.5,-2.0,-2.5,-7], [48,50,50,45,55], [6,11,[0,1,3,5,7,11]], ["TRADE_OFF",1,4],
      ["LUFFA_SEED", [["LUFFA_YOUNG",2]], [["LUFFA_SPONGE",2],["LUFFA_SEED",2,0]]],
      ["WARM_SP_SU",0,0,"FROST_KILL"], [["NASTURTIUM","MARIGOLD","BUSH_BEAN","CLOVER"],["POTATO","FENNEL"]],
      ["crop_luffa", "Warm climbing gourd. Harvest young for crisp food, or wait for full maturity to cure natural sponges and seeds."],
      [1,"COMMON",16,["SEED","START"],["PS","NS"],["Sp","Su"],1], [1,1,"FRAGILE",52,1,2,["RH","CT"]], [1,2,4,85,0],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["starter","warm_season","climbing","heavy_feeder"] }],

    ["CLOVER", "Clover", "Red & White Clover", "Fabaceae", "Cover", "Nitrogen-Fixing Soil Builder", "COMPANION",
      1, 0, 0, [3.0,-0.5,-0.5,-3], [15,25,25,80,35], [3,5,[0,1,2,3,4,5]], ["TRADE_OFF",1,4],
      ["CLOVER_SEED", [["CLOVER",2]], [["CLOVER",2],["CLOVER_SEED",2,0]]],
      ["EARLY_SP_AU",1,0,"OVERWINTER_COVER"], [["TOMATO","KALE","SWEET_CORN","DAIKON","LUFFA","PEPPER"],["GREEN_ONION"]],
      ["crop_clover", "Pulls natural leaf-food (Nitrogen) from the air into soil. Top choice in Early Spring; deprioritized once warm fruiting veggies take center stage."],
      [1,"COMMON",24,["SEED"],["YF","BF"],["Sp","Au"],1], [1,1,"HARDY",88,0,1,["RH"]], [1,2,4,88,0],
      { cultivated:true, wild:true, forageOnly:false, soilBuilder:true, coverCrop:true, tags:["starter","cool_season","frost_hardy","n_fixer","cover_crop","soil_builder","dual_origin"] }],

    ["NASTURTIUM", "Nasturtium", "Trailing Nasturtium", "Tropaeolaceae", "Companion", "Decoy Flower & Living Mulch", "COMPANION",
      0, 0, 0, [-0.5,-0.5,-0.5,-3], [20,25,25,65,35], [4,6,[0,1,2,3,4,6]], ["TRADE_OFF",1,4],
      ["NASTURTIUM_SEED", [["NASTURTIUM",2]], [["NASTURTIUM",2],["NASTURTIUM_SEED",2,0]]],
      ["WARM_SP_SU",0,0,"FROST_KILL"], [["TOMATO","KALE","CUCUMBER","SUMMER_SQUASH","LUFFA","PEPPER"],[]],
      ["crop_nasturtium", "Bright edible flower that lures pests away from veggies and shades bare soil."],
      [1,"COMMON",20,["SEED","START"],["PS","BF"],["Sp","Su"],1], [1,1,"MODERATE",70,0,1,["RH"]], [1,2,4,85,0],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["starter","companion","trap_crop","pollinator"] }],

    ["CATMINT", "Catmint", "Garden Catmint", "Lamiaceae", "Herb", "Perennial Bee & Cat Favorite", "COMPANION",
      1, 0, 0, [-0.5,-0.5,-0.5,-3], [25,25,30,68,35], [4,6,[0,1,2,3,4,6]], ["TRADE_OFF",1,5],
      ["CATMINT_SEED", [["CATMINT",2]], [["CATMINT",2],["CATMINT_SEED",2,0]]],
      ["COOL_ALL",1,0,"DORMANT_PERENNIAL"], [["TOMATO","KALE","SUMMER_SQUASH","PEPPER"],[]],
      ["crop_catmint", "Tough perennial mint that attracts bumblebees and deters garden pests. Watch out for cat giggle flops."],
      [1,"COMMON",18,["SEED","START"],["YF","NS"],["Sp","Au"],1], [1,1,"HARDY",90,0,1,["RH"]], [1,2,4,86,0],
      { cultivated:true, wild:true, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["starter","perennial","companion","feline_herb","pollinator","dual_origin"] }],

    ["DANDELION", "Dandelion", "Wild Dandelion", "Asteraceae", "Yard Herb", "Deep-Root Wild Herb", "YARD_HERB",
      1, 0, 0, [-0.5,1.0,2.0,-2], [15,20,20,90,30], [3,5,[0,1,2,3,4,5]], ["TRADE_OFF",1,4],
      ["DANDELION_SEED", [["DANDELION",2]], [["DANDELION",2],["DANDELION_ROOT",1,0]]],
      ["EARLY_SP_AU",1,0,"DORMANT_PERENNIAL"], [["CLOVER","APPLE","PAWPAW"],[]],
      ["crop_dandelion", "Foraged yard herb with deep taproots that pull buried minerals upward and feed early spring bees."],
      [1,"COMMON",24,["HERB"],["YF","BF"],["Sp","Su"],1], [1,1,"TAPROOT",65,0,1,["TS"]], [1,2,4,88,0],
      { cultivated:false, wild:true, forageOnly:true, soilBuilder:false, coverCrop:false, tags:["starter","native_friendly","wild_forage","apothecary","taproot"] }],

    ["PLANTAIN", "Plantain", "Broadleaf Plantain", "Plantaginaceae", "Yard Herb", "Soothing Path-Edge Herb", "YARD_HERB",
      1, 0, 0, [-0.5,0.5,0.5,-2], [15,20,20,92,30], [3,5,[0,1,2,3,4,5]], ["TRADE_OFF",1,4],
      ["PLANTAIN_SEED", [["PLANTAIN",2]], [["PLANTAIN",2]]],
      ["ANY_GROWING",1,0,"DORMANT_PERENNIAL"], [["CLOVER","YARROW"],[]],
      ["crop_plantain", "Wild yard herb growing along packed paths. Brews into tummy-calming tea for upset cats."],
      [1,"COMMON",24,["HERB"],["YF"],["Sp","Su","Au"],1], [1,1,"HARDY",85,0,1,["RH"]], [1,2,4,88,0],
      { cultivated:false, wild:true, forageOnly:true, soilBuilder:false, coverCrop:false, tags:["starter","wild_forage","apothecary"] }],

    // --- SPRING-DISCOVERABLE SPECIES (Tight Spring Pool: ~10 discoverable in Spring -> 19 total max in Spring!) ---
    ["GARDEN_PEA", "Peas", "Sugar Snap Pea", "Fabaceae", "Legume", "Cool Nitrogen-Fixing Climber", "PRIMARY",
      0, 0, 0, [2.5,-1.0,-1.0,-4], [25,40,35,55,45], [5,7,[0,1,2,3,4,7]], ["UPGRADE",1,4],
      ["PEA_SEED", [["GARDEN_PEA",2]], [["GARDEN_PEA",2],["PEA_SEED",2,0]]],
      ["EARLY_SP_AU",1,1,"FROST_KILL"], [["CARROT","DAIKON","KALE","SPINACH","LETTUCE"],["GREEN_ONION"]],
      ["crop_pea", "Frost-hardy early spring legume that fixes nitrogen while producing sweet crisp pods."],
      [0,"COMMON",24,["SEED"],["PS","BF","NS"],["Sp"],1], [1,1,"FRAGILE",50,1,2,["RH"]], [1,2,4,85,0],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:true, coverCrop:true, tags:["cool_season","frost_hardy","n_fixer","soil_builder","spring_pool"] }],

    ["SPINACH", "Spinach", "Bloomsdale Spinach", "Amaranthaceae", "Greens", "Fast Cool-Spring Leafy Green", "PRIMARY",
      0, 0, 0, [-2.0,-1.0,-1.0,-4], [42,35,35,50,45], [4,7,[0,1,2,3,5,7]], ["TRADE_OFF",1,3],
      ["SPINACH_SEED", [["SPINACH",2]], [["SPINACH",1],["SPINACH_SEED",2,0]]],
      ["EARLY_SP_AU",1,1,"OVERWINTER_MULCH"], [["GARDEN_PEA","WILD_STRAWBERRY","CLOVER","DAIKON"],["FENNEL"]],
      ["crop_spinach", "Fast cool-season green built for Cold Frames and early spring beds. Bolts quickly in summer heat."],
      [0,"COMMON",22,["SEED"],["PS","BF"],["Sp"],1], [1,1,"MODERATE",70,0,1,["RH"]], [1,2,4,85,0],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["cool_season","frost_hardy","leafy","spring_pool"] }],

    ["LETTUCE", "Lettuce", "Buttercrunch Lettuce", "Asteraceae", "Greens", "Quick Spring Salad Green", "PRIMARY",
      0, 0, 0, [-1.5,-1.0,-1.0,-4], [38,32,32,50,48], [4,7,[0,1,2,3,5,7]], ["TRADE_OFF",1,3],
      ["LETTUCE_SEED", [["LETTUCE",2]], [["LETTUCE",1],["LETTUCE_SEED",2,0]]],
      ["EARLY_SP_AU",1,1,"FROST_KILL"], [["CARROT","DAIKON","GARDEN_PEA","GREEN_ONION","MARIGOLD"],["FENNEL"]],
      ["crop_lettuce", "Tender salad green ideal for Early Spring and Cold Frame starts before hot weather arrives."],
      [0,"COMMON",22,["SEED","START"],["PS","NS"],["Sp"],1], [1,1,"MODERATE",76,0,1,["RH","HO"]], [1,2,4,85,1],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["cool_season","frost_hardy","leafy","spring_pool"] }],

    ["CARROT", "Carrot", "Danvers Carrot", "Apiaceae", "Root", "Sweet Clay-Tolerant Root", "PRIMARY",
      0, 1, 0, [-1.0,-1.5,-2.0,-4], [30,45,45,38,45], [6,10,[0,1,2,4,6,10]], ["TRADE_OFF",0,1],
      ["CARROT_SEED", [["CARROT",3]], [["CARROT",2],["CARROT_SEED",2,0]]],
      ["EARLY_SP_AU",1,0,"OVERWINTER_MULCH"], [["TOMATO","GREEN_ONION","LETTUCE","GARDEN_PEA"],["FENNEL"]],
      ["crop_carrot", "Direct-sow root crop that thrives after Daikon loosens tight clay. Avoid heavy fresh nitrogen."],
      [0,"COMMON",20,["SEED"],["PS","NS"],["Sp"],1], [1,0,"TAPROOT",18,2,2,["TS"]], [2,4,7,82,1],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["cool_season","root","taproot","spring_pool"] }],

    ["MARIGOLD", "Marigold", "French Marigold", "Asteraceae", "Companion", "Root-Protecting Companion Flower", "COMPANION",
      0, 0, 0, [-0.5,-0.5,-0.5,-3], [22,28,28,62,35], [4,6,[0,1,2,3,4,6]], ["TRADE_OFF",1,4],
      ["MARIGOLD_SEED", [["MARIGOLD",2]], [["MARIGOLD",2],["MARIGOLD_SEED",2,0]]],
      ["WARM_SP_SU",0,0,"FROST_KILL"], [["TOMATO","PEPPER","SUMMER_SQUASH","LUFFA","CUCUMBER","KALE"],[]],
      ["crop_marigold", "Roots release natural compounds that suppress root-knot nematodes and shield nearby tomatoes and peppers."],
      [0,"COMMON",22,["SEED","START"],["BF","PS","NS"],["Sp"],1], [1,1,"HARDY",86,0,1,["RH"]], [1,2,4,85,0],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["companion","pollinator","rkn_suppressor","spring_pool"] }],

    ["GREEN_ONION", "Onion", "Bunching Green Onion", "Amaryllidaceae", "Companion", "Pest-Repelling Allium", "COMPANION",
      1, 0, 0, [-1.0,-1.0,-1.0,-3], [32,35,35,55,40], [4,7,[0,1,2,3,5,7]], ["TRADE_OFF",1,4],
      ["ONION_SEED", [["GREEN_ONION",2]], [["GREEN_ONION",2],["ONION_SEED",2,0]]],
      ["EARLY_SP_AU",1,0,"DORMANT_PERENNIAL"], [["CARROT","TOMATO","KALE","LETTUCE"],["BUSH_BEAN","GARDEN_PEA","CLOVER"]],
      ["crop_onion", "Confuses carrot flies and aphids, but slows down beans, peas, and clover in the same bed. Keep away from cat snacks."],
      [0,"COMMON",18,["SEED","START"],["PS","CV"],["Sp"],1], [1,1,"HARDY",88,0,1,["RH"]], [1,2,4,84,0],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["companion","perennial","allium","spring_pool"] }],

    ["BUSH_BEAN", "Beans", "Provider Bush Bean", "Fabaceae", "Legume", "Warm Nitrogen-Fixing Bean", "PRIMARY",
      0, 0, 0, [2.5,-1.5,-1.5,-5], [25,45,45,52,45], [5,8,[0,1,2,3,5,8]], ["UPGRADE",1,4],
      ["BEAN_SEED", [["SNAP_BEAN",2]], [["DRY_BEAN",2],["BEAN_SEED",2,0]]],
      ["WARM_SP_SU",0,0,"FROST_KILL"], [["SWEET_CORN","SUMMER_SQUASH","CUCUMBER","CARROT","LUFFA"],["GREEN_ONION","FENNEL","KALE"]],
      ["crop_beans", "Warm-season legume that adds nitrogen to soil. Pairs with Corn and Squash in a Three Sisters team."],
      [0,"COMMON",22,["SEED"],["PS","NS","BF"],["Sp"],1], [1,0,"FRAGILE",42,1,2,["RH"]], [1,3,5,84,0],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:true, coverCrop:false, tags:["warm_season","n_fixer","three_sisters","spring_pool"] }],

    ["SUMMER_SQUASH", "Squash", "Zucchini Summer Squash", "Cucurbitaceae", "Fruiting", "Shading Living-Mulch Vine", "PRIMARY",
      0, 0, 0, [-2.5,-2.0,-2.0,-6], [48,48,48,48,52], [5,8,[0,1,2,3,5,8]], ["TRADE_OFF",1,4],
      ["SQUASH_SEED", [["SUMMER_SQUASH",2]], [["SUMMER_SQUASH",2],["SQUASH_SEED",2,0]]],
      ["WARM_SP_SU",0,0,"FROST_KILL"], [["SWEET_CORN","BUSH_BEAN","NASTURTIUM","MARIGOLD"],["POTATO","FENNEL"]],
      ["crop_squash", "Broad prickly leaves shade the bed like living mulch, cutting water evaporation while setting steady fruit."],
      [0,"COMMON",20,["SEED","START"],["CV","PS","NS"],["Sp"],1], [1,1,"FRAGILE",48,1,2,["RH","CT"]], [1,2,4,85,0],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["warm_season","three_sisters","living_mulch","spring_pool"] }],

    ["YARROW", "Yarrow", "Wild White Yarrow", "Asteraceae", "Yard Herb", "Prairie Apothecary & Accumulator", "YARD_HERB",
      1, 0, 0, [-0.5,1.0,1.5,-2], [15,20,20,88,28], [4,6,[0,1,2,3,4,6]], ["TRADE_OFF",1,4],
      ["YARROW_SEED", [["YARROW",2]], [["YARROW",2]]],
      ["EARLY_SP_AU",1,0,"DORMANT_PERENNIAL"], [["CLOVER","PLANTAIN","APPLE"],[]],
      ["crop_yarrow", "Native prairie yard herb foraged for calming teas and dynamic mineral compost greens."],
      [0,"COMMON",20,["HERB"],["YF","DH"],["Sp"],1], [1,1,"HARDY",88,0,1,["RH"]], [1,2,4,86,0],
      { cultivated:false, wild:true, forageOnly:true, soilBuilder:false, coverCrop:false, tags:["native","wild_forage","apothecary","pollinator","spring_pool"] }],

    ["CHICKWEED", "Chickweed", "Common Chickweed", "Caryophyllaceae", "Yard Herb", "Cool-Spring Wild Salad Herb", "YARD_HERB",
      0, 0, 0, [-0.5,-0.5,-0.5,-2], [15,15,15,85,35], [3,5,[0,1,2,3,4,5]], ["TRADE_OFF",1,3],
      [null, [["CHICKWEED",2]], [["CHICKWEED",2]]],
      ["EARLY_SP_ONLY",1,1,"FROST_KILL"], [[],[]],
      ["crop_chickweed", "Tender cool-spring wild yard herb found near damp edges. Great for compost greens or snacks."],
      [0,"COMMON",18,["HERB"],["YF"],["Sp"],1], [0,0,"HARDY",70,0,1,[]], [1,2,3,88,0],
      { cultivated:false, wild:true, forageOnly:true, soilBuilder:false, coverCrop:false, tags:["cool_season","wild_forage","spring_pool"] }],

    // --- SUMMER / AUTUMN / WINTER / YEAR 2 DISCOVERY POOL (28 additional species -> 47 total!) ---
    ["SWEET_CORN", "Corn", "Sweet Corn", "Poaceae", "Grain", "Tall Three-Sisters Stalk", "PRIMARY",
      0, 0, 0, [-3.5,-2.0,-2.0,-7], [58,48,48,45,55], [7,9,[0,1,3,5,7,9]], ["TRADE_OFF",0,1],
      ["CORN_SEED", [["SWEET_CORN",3],["CORN_STALK",1,0]], [["SWEET_CORN",3],["CORN_STALK",2,0],["CORN_SEED",2,0]]],
      ["WARM_SP_SU",0,0,"FROST_KILL"], [["BUSH_BEAN","SUMMER_SQUASH","WINTER_SQUASH","CLOVER"],["TOMATO","FENNEL"]],
      ["crop_corn", "Tall sun-loving stalk that feeds heavily on nitrogen. Keep away from Tomatoes to avoid shared earworm pests."],
      [0,"UNCOMMON",16,["SEED"],["NS","PS"],["Su"],1], [1,0,"FRAGILE",35,2,2,["RH"]], [2,4,8,85,0],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["warm_season","heavy_feeder","three_sisters"] }],

    ["PEPPER", "Pepper", "Sweet Bell Pepper", "Solanaceae", "Fruiting", "Warm Sun-Loving Pepper", "PRIMARY",
      0, 0, 0, [-2.5,-2.0,-2.0,-6], [48,52,48,42,48], [6,9,[0,1,2,4,6,9]], ["UPGRADE",1,4],
      ["PEPPER_SEED", [["PEPPER_GREEN",2]], [["PEPPER_RED",2],["PEPPER_SEED",2,0]]],
      ["WARM_SP_SU",0,0,"FROST_KILL"], [["MARIGOLD","NASTURTIUM","CLOVER","CARROT"],["FENNEL","KALE"]],
      ["crop_pepper", "Warm fruiting nightshade. Harvest green early, or wait for sweet red peppers and saved seeds."],
      [0,"UNCOMMON",16,["SEED","START"],["PS","NS"],["Su"],1], [1,1,"MODERATE",78,1,2,["RH","HO"]], [1,2,4,84,0],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["warm_season","fruiting","heavy_feeder"] }],

    ["CUCUMBER", "Cucumber", "Pickling Cucumber", "Cucurbitaceae", "Climbing", "Crisp Warm-Season Vine", "PRIMARY",
      0, 0, 0, [-2.0,-2.0,-2.0,-6], [45,45,45,45,55], [5,8,[0,1,2,3,5,8]], ["TRADE_OFF",1,4],
      ["CUCUMBER_SEED", [["CUCUMBER",2]], [["CUCUMBER",2],["CUCUMBER_SEED",2,0]]],
      ["WARM_SP_SU",0,0,"FROST_KILL"], [["BUSH_BEAN","NASTURTIUM","MARIGOLD","SWEET_CORN"],["POTATO","FENNEL"]],
      ["crop_cucumber", "Thirsty warm-season vine that thrives on mulched beds with pollinator flowers nearby."],
      [0,"COMMON",18,["SEED","START"],["PS","NS"],["Su"],1], [1,1,"FRAGILE",45,1,2,["RH","CT"]], [1,2,4,84,0],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["warm_season","climbing","fruiting"] }],

    ["WINTER_SQUASH", "Butternut", "Butternut Winter Squash", "Cucurbitaceae", "Fruiting", "Storage Vine Crop", "PRIMARY",
      0, 0, 0, [-2.5,-2.5,-2.5,-6], [50,52,52,48,50], [9,9,[0,1,3,5,7,9]], ["SYNCED",0,1],
      ["WINTER_SQUASH_SEED", [["WINTER_SQUASH",3]], [["WINTER_SQUASH",3],["WINTER_SQUASH_SEED",2,0]]],
      ["LATE_SP_SU",0,0,"FROST_KILL"], [["SWEET_CORN","BUSH_BEAN","NASTURTIUM","MARIGOLD"],["POTATO","FENNEL"]],
      ["crop_winter_squash", "Long-season storage squash that cures into dense autumn food and viable seeds at the same time."],
      [0,"UNCOMMON",14,["SEED"],["CV","NS"],["Su"],1], [1,1,"FRAGILE",46,1,2,["RH"]], [2,4,7,85,0],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["warm_season","three_sisters","storage"] }],

    ["WATERMELON", "Watermelon", "Sugar Baby Watermelon", "Cucurbitaceae", "Fruiting", "Heat-Loving Melon", "PRIMARY",
      0, 0, 0, [-2.0,-2.5,-2.5,-7], [42,52,52,40,55], [9,9,[0,1,3,5,7,9]], ["SYNCED",0,1],
      ["WATERMELON_SEED", [["WATERMELON",2]], [["WATERMELON",2],["WATERMELON_SEED",2,0]]],
      ["SU_ONLY",0,0,"FROST_KILL"], [["MARIGOLD","NASTURTIUM","CLOVER"],["POTATO","FENNEL"]],
      ["crop_watermelon", "Heat-loving summer melon that needs full sun, loose soil, and steady moisture without excess nitrogen."],
      [0,"RARE",10,["SEED","START"],["NS","CV"],["Su"],1], [1,1,"FRAGILE",40,2,2,["RH","CT"]], [1,3,5,82,1],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["warm_season","fruiting"] }],

    ["MUSKMELON", "Muskmelon", "Midwest Muskmelon", "Cucurbitaceae", "Fruiting", "Fragrant Summer Melon", "PRIMARY",
      0, 0, 0, [-2.0,-2.5,-2.5,-6], [44,50,50,42,52], [8,8,[0,1,3,5,7,8]], ["SYNCED",0,1],
      ["MUSKMELON_SEED", [["MUSKMELON",2]], [["MUSKMELON",2],["MUSKMELON_SEED",2,0]]],
      ["SU_ONLY",0,0,"FROST_KILL"], [["MARIGOLD","NASTURTIUM","SWEET_CORN"],["POTATO","FENNEL"]],
      ["crop_muskmelon", "Sweet netted melon that relies on bees during warm summer mornings."],
      [0,"RARE",10,["SEED","START"],["NS","BF"],["Su"],1], [1,1,"FRAGILE",42,2,2,["RH","CT"]], [1,3,5,82,0],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["warm_season","fruiting"] }],

    ["SWEET_POTATO", "Sweet Potato", "Beauregard Sweet Potato", "Convolvulaceae", "Root", "Heat-Loving Groundcover Tuber", "PRIMARY",
      0, 0, 0, [-1.5,-2.0,-2.5,-5], [35,45,50,45,45], [12,12,[0,2,4,7,10,12]], ["SYNCED",0,1],
      ["SWEET_POTATO_SLIP", [["SWEET_POTATO",4]], [["SWEET_POTATO",4],["SWEET_POTATO_SLIP",2,0]]],
      ["SU_ONLY",0,0,"FROST_KILL"], [["BUSH_BEAN","MARIGOLD","CLOVER"],["FENNEL"]],
      ["crop_sweet_potato", "Grown from rooted slips in hot summer soil. Sprawling vines act as thick living mulch."],
      [0,"RARE",10,["SLIP"],["NS"],["Su"],1], [0,1,"MODERATE",75,2,2,["RH","CT"]], [2,5,8,84,1],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["warm_season","root","living_mulch"] }],

    ["POTATO", "Potato", "Yukon Gold Potato", "Solanaceae", "Root", "Hearty Underground Tuber", "PRIMARY",
      0, 0, 0, [-2.5,-2.0,-2.5,-5], [45,45,52,45,48], [8,10,[0,1,3,5,7,10]], ["SYNCED",0,1],
      ["POTATO_SEED", [["POTATO",4]], [["POTATO",4],["POTATO_SEED",2,0]]],
      ["EARLY_SP_ONLY",1,0,"FROST_KILL"], [["BUSH_BEAN","MARIGOLD","KALE","SWEET_CORN"],["TOMATO","CUCUMBER","SUMMER_SQUASH","LUFFA"]],
      ["crop_potato", "Productive tuber crop. Keep separate from Tomatoes and Squash to prevent shared blights."],
      [0,"UNCOMMON",14,["START"],["PS","CV"],["Su","Au"],1], [1,1,"HARDY",82,1,1,["RH"]], [2,4,8,82,0],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["cool_season","root","storage"] }],

    ["BEET", "Beet", "Detroit Red Beet", "Amaranthaceae", "Root", "Dual-Purpose Root & Greens", "PRIMARY",
      0, 1, 0, [-1.0,-1.5,-2.0,-4], [32,42,45,48,45], [5,9,[0,1,2,3,5,9]], ["TRADE_OFF",0,1],
      ["BEET_SEED", [["BEET",3]], [["BEET",2],["BEET_SEED",2,0]]],
      ["EARLY_SP_AU",1,0,"OVERWINTER_MULCH"], [["GREEN_ONION","LETTUCE","KALE","BUSH_BEAN"],["FENNEL"]],
      ["crop_beet", "Cool-season root crop yielding both sweet roots and tender mineral-rich greens."],
      [0,"COMMON",18,["SEED"],["PS","NS"],["Au"],1], [1,1,"MODERATE",60,1,1,["TS"]], [2,4,7,84,1],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["cool_season","root"] }],

    ["TURNIP", "Turnip", "Purple Top Turnip", "Brassicaceae", "Root", "Fast Autumn Cover & Root", "PRIMARY",
      0, 1, 0, [-1.0,-1.0,-1.5,-4], [28,38,38,55,42], [4,8,[0,1,2,3,4,8]], ["TRADE_OFF",0,1],
      ["TURNIP_SEED", [["TURNIP",3]], [["TURNIP",2],["TURNIP_SEED",2,0]]],
      ["EARLY_SP_AU",1,1,"OVERWINTER_MULCH"], [["GARDEN_PEA","CLOVER","NASTURTIUM"],["TOMATO","FENNEL"]],
      ["crop_turnip", "Rapid cool-weather root that breaks surface crust and sweetens after autumn frost."],
      [0,"COMMON",18,["SEED"],["PS","BF"],["Au"],1], [1,0,"TAPROOT",28,1,2,["TS"]], [2,4,7,85,1],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:true, coverCrop:true, tags:["cool_season","root","frost_hardy"] }],

    ["BROCCOLI", "Broccoli", "Waltham Broccoli", "Brassicaceae", "Brassica", "Cool-Season Head Crop", "PRIMARY",
      0, 0, 0, [-3.0,-1.5,-1.5,-5], [52,42,42,48,48], [6,9,[0,1,2,4,6,9]], ["TRADE_OFF",1,2],
      ["BROCCOLI_SEED", [["BROCCOLI",2]], [["BROCCOLI",1],["BROCCOLI_SEED",2,0]]],
      ["EARLY_SP_AU",1,1,"FROST_KILL"], [["NASTURTIUM","MARIGOLD","CLOVER","GREEN_ONION"],["TOMATO","FENNEL"]],
      ["crop_broccoli", "Nutrient-dense brassica that produces a main crown plus side shoots when grown in cool weather."],
      [0,"UNCOMMON",14,["SEED","START"],["PS","NS"],["Au"],1], [1,1,"HARDY",80,1,1,["RH","HO"]], [1,2,4,84,0],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["cool_season","heavy_feeder"] }],

    ["CABBAGE", "Cabbage", "Late Flat Cabbage", "Brassicaceae", "Brassica", "Dense Storage Head", "PRIMARY",
      0, 1, 0, [-3.0,-1.5,-2.0,-5], [52,42,45,48,48], [7,11,[0,1,3,5,7,11]], ["TRADE_OFF",0,1],
      ["CABBAGE_SEED", [["CABBAGE",2]], [["CABBAGE",2],["CABBAGE_SEED",2,0]]],
      ["EARLY_SP_AU",1,1,"OVERWINTER_MULCH"], [["NASTURTIUM","MARIGOLD","CLOVER","GREEN_ONION"],["TOMATO","FENNEL"]],
      ["crop_cabbage", "Tightly packed cool-season head crop that stores well through autumn and winter."],
      [0,"UNCOMMON",14,["SEED","START"],["PS","NS"],["Au"],1], [1,1,"HARDY",80,1,1,["RH","HO"]], [1,3,5,84,0],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["cool_season","heavy_feeder","storage"] }],

    ["CALENDULA", "Calendula", "Pot Marigold Calendula", "Asteraceae", "Companion", "Healing Pollinator Flower", "COMPANION",
      0, 0, 0, [-0.5,-0.5,-0.5,-3], [22,25,25,62,35], [4,6,[0,1,2,3,4,6]], ["TRADE_OFF",1,4],
      ["CALENDULA_SEED", [["CALENDULA",2]], [["CALENDULA",2],["CALENDULA_SEED",2,0]]],
      ["COOL_ALL",1,0,"SELF_SEED"], [["TOMATO","KALE","CUCUMBER","PEPPER","LETTUCE"],[]],
      ["crop_calendula", "Cool-tolerant golden flower that attracts hoverflies and ladybugs to keep aphids in check."],
      [0,"UNCOMMON",16,["SEED"],["BF","NS"],["Su","Au"],1], [1,1,"HARDY",82,0,1,["RH"]], [1,2,4,85,0],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["companion","pollinator","apothecary"] }],

    ["COMFREY", "Comfrey", "Bocking 14 Comfrey", "Boraginaceae", "Companion", "Deep Mineral Chop-and-Drop Powerhouse", "COMPANION",
      1, 0, 0, [-0.5,1.5,3.0,-3], [20,25,25,85,35], [5,7,[0,1,2,4,5,7]], ["TRADE_OFF",1,5],
      ["COMFREY_ROOT", [["COMFREY",3]], [["COMFREY",3]]],
      ["SP1_7_AU4_11",1,0,"DORMANT_PERENNIAL"], [["APPLE","PEAR","PAWPAW","TOMATO","LUFFA"],[]],
      ["crop_comfrey", "Deep perennial accumulator whose leaves make rocket-fuel compost greens and potassium-rich chop-and-drop mulch."],
      [0,"RARE",12,["ROOT"],["NS","DH"],["Su","Au"],1], [0,1,"HARDY",92,1,1,["RH","TS"]], [1,3,5,88,0],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:true, coverCrop:false, tags:["perennial","companion","accumulator","soil_builder"] }],

    ["FENNEL", "Fennel", "Bronze Fennel", "Apiaceae", "Companion", "Allelopathic Pollinator Herb", "COMPANION",
      1, 0, 0, [-0.5,-0.5,-0.5,-3], [25,25,25,65,35], [5,7,[0,1,2,3,5,7]], ["TRADE_OFF",1,4],
      ["FENNEL_SEED", [["FENNEL",2]], [["FENNEL",2],["FENNEL_SEED",2,0]]],
      ["WARM_SP_SU",0,0,"DORMANT_PERENNIAL"], [[],["TOMATO","KALE","BUSH_BEAN","PEPPER","SUMMER_SQUASH","LUFFA","CUCUMBER","CARROT","LETTUCE","SPINACH","SWEET_CORN"]],
      ["crop_fennel", "Draws beneficial wasps, but acts as a Bad Neighbor in food beds by releasing root juices that slow nearly all veggies."],
      [0,"UNCOMMON",12,["SEED","START"],["BF","NS"],["Su"],1], [1,1,"TAPROOT",45,1,2,["TS"]], [1,2,4,84,0],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["companion","allelopathic","pollinator"] }],

    ["CATNIP", "Catnip", "True Catnip", "Lamiaceae", "Companion", "Potent Feline Mint", "COMPANION",
      1, 0, 0, [-0.5,-0.5,-0.5,-3], [22,25,25,68,35], [4,6,[0,1,2,3,4,6]], ["TRADE_OFF",1,5],
      ["CATNIP_SEED", [["CATNIP",2]], [["CATNIP",2],["CATNIP_SEED",2,0]]],
      ["WARM_SP_SU",1,0,"DORMANT_PERENNIAL"], [["SUMMER_SQUASH","KALE","TOMATO"],[]],
      ["crop_catnip", "Repels squash bugs and flea beetles while driving the feline crew wonderfully goofy."],
      [0,"UNCOMMON",14,["SEED","START"],["NS","DH"],["Su"],1], [1,1,"HARDY",88,0,1,["RH"]], [1,2,4,85,0],
      { cultivated:true, wild:true, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["perennial","companion","feline_herb","dual_origin"] }],

    ["WILD_STRAWBERRY", "Wild Berry", "Woodland Wild Strawberry", "Rosaceae", "Companion", "Native Living-Mulch Berry", "COMPANION",
      1, 0, 1, [-0.5,-1.0,-1.0,-4], [25,35,35,60,42], [5,7,[0,1,2,3,5,7]], ["TRADE_OFF",1,4],
      ["STRAWBERRY_RUNNER", [["WILD_STRAWBERRY",2]], [["WILD_STRAWBERRY",2],["STRAWBERRY_RUNNER",1,0]]],
      ["SP1_7_AU4_11",1,0,"DORMANT_PERENNIAL"], [["SPINACH","BUSH_BEAN","LETTUCE","PAWPAW","APPLE"],["KALE","CABBAGE"]],
      ["crop_wild_strawberry", "Native groundcover spreading by runners. Advances smoothly even in Year 1 while establishing deep roots."],
      [0,"UNCOMMON",14,["RUNNER"],["DH","NS"],["Su","Au"],1], [0,1,"HARDY",85,1,1,["RH","CT"]], [1,3,5,85,0],
      { cultivated:true, wild:true, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["native","perennial","companion","living_mulch","dual_origin"] }],

    ["PURSLANE", "Purslane", "Warm-Weather Purslane", "Portulacaceae", "Yard Herb", "Succulent Living-Mulch Herb", "YARD_HERB",
      0, 0, 0, [-0.5,-0.5,-0.5,-1], [15,15,15,85,20], [3,5,[0,1,2,3,4,5]], ["TRADE_OFF",1,4],
      [null, [["PURSLANE",2]], [["PURSLANE",2]]],
      ["LATE_SP_SU",0,0,"FROST_KILL"], [[],[]],
      ["crop_purslane", "Crisp succulent yard herb emerging in warm soil. Rich in omega-3s and shades hot dirt."],
      [0,"COMMON",18,["HERB"],["YF"],["Su"],1], [0,0,"HARDY",80,0,1,[]], [1,2,4,86,0],
      { cultivated:false, wild:true, forageOnly:true, soilBuilder:false, coverCrop:false, tags:["warm_season","wild_forage"] }],

    ["CREEPING_CHARLIE", "Creeping Charlie", "Creeping Charlie", "Lamiaceae", "Yard Herb", "Aggressive Mint Runner", "YARD_HERB",
      1, 0, 0, [-0.5,-0.5,-0.5,-2], [15,15,15,92,35], [3,5,[0,1,2,3,4,5]], ["TRADE_OFF",1,3],
      [null, [["CREEPING_CHARLIE",2]], [["CREEPING_CHARLIE",2]]],
      ["ANY_GROWING",1,0,"DORMANT_PERENNIAL"], [[],[]],
      ["crop_creeping_charlie", "Aggressive lawn spreader. Pull or smother instead of tossing live runners into cool compost."],
      [0,"COMMON",18,["HERB"],["YF"],["Su","Au"],1], [0,0,"HARDY",90,0,1,[]], [1,2,3,90,0],
      { cultivated:false, wild:true, forageOnly:true, soilBuilder:false, coverCrop:false, tags:["invasive","wild_forage"] }],

    ["BURDOCK", "Burdock", "Wild Burdock", "Asteraceae", "Yard Herb", "Massive Hardpan Taproot", "YARD_HERB",
      0, 1, 0, [-0.5,1.0,1.5,-2], [15,20,20,92,30], [5,8,[0,1,2,4,6,8]], ["TRADE_OFF",0,1],
      [null, [["BURDOCK",2]], [["BURDOCK",2]]],
      ["COOL_ALL",1,0,"DORMANT_PERENNIAL"], [[],[]],
      ["crop_burdock", "Deep biennial yard herb that fractures compacted edge clay and adds mineral greens to compost."],
      [0,"UNCOMMON",14,["HERB"],["YF","DH"],["Su","Au"],1], [0,0,"TAPROOT",30,2,2,["TS"]], [2,3,6,88,0],
      { cultivated:false, wild:true, forageOnly:true, soilBuilder:false, coverCrop:false, tags:["wild_forage","taproot","apothecary"] }],

    ["WOOD_SORREL", "Wood Sorrel", "Yellow Wood Sorrel", "Oxalidaceae", "Yard Herb", "Lemony Clover-Like Native", "YARD_HERB",
      1, 0, 0, [-0.5,-0.5,-0.5,-2], [15,15,15,85,30], [3,5,[0,1,2,3,4,5]], ["TRADE_OFF",1,4],
      [null, [["WOOD_SORREL",2]], [["WOOD_SORREL",2]]],
      ["WARM_SP_SU",1,0,"DORMANT_PERENNIAL"], [[],[]],
      ["crop_wood_sorrel", "Native lemon-tart yard herb tucked along shady edges. Forage-only wild green."],
      [0,"COMMON",16,["HERB"],["YF","DH"],["Su"],1], [0,0,"HARDY",80,0,1,[]], [1,2,4,86,0],
      { cultivated:false, wild:true, forageOnly:true, soilBuilder:false, coverCrop:false, tags:["native","wild_forage"] }],

    // --- ORCHARD / WOODY PERENNIALS & SPECIALTY VINES (Year 2+ / Late-Season Unlocks) ---
    ["PAWPAW", "Pawpaw", "Native Midwest Pawpaw", "Annonaceae", "Fruit_Tree", "Native Understory Fruit Tree", "ORCHARD",
      1, 0, 2, [-1.5,-0.5,-1.5,-5], [35,30,40,60,45], [12,12,[0,2,4,7,10,12]], ["SYNCED",1,4],
      ["PAWPAW_SEED", [["PAWPAW",3]], [["PAWPAW",3],["PAWPAW_SEED",2,0]]],
      ["SP1_7_AU4_11",1,0,"DORMANT_PERENNIAL"], [["CLOVER","YARROW","COMFREY","WILD_STRAWBERRY"],[]],
      ["crop_pawpaw", "Native custard-fruit tree thriving in dappled shade near the dead hedge."],
      [0,"RARE",8,["SEED","START"],["DH","NS"],["Au"],2], [1,1,"WOODY_SAPLING",48,3,3,["SC","TS","CT"]], [2,3,6,90,0],
      { cultivated:true, wild:true, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["native","perennial","woody","orchard"] }],

    ["HAZELNUT", "Hazelnut", "American Hazelnut", "Betulaceae", "Nut_Tree", "Native Windbreak Nut Shrub", "ORCHARD",
      1, 0, 2, [-1.0,-0.5,-1.0,-4], [30,25,35,65,40], [12,12,[0,2,4,7,10,12]], ["SYNCED",1,4],
      ["HAZELNUT_SEED", [["HAZELNUT",3]], [["HAZELNUT",3],["HAZELNUT_SEED",2,0]]],
      ["SP1_7_AU4_11",1,0,"DORMANT_PERENNIAL"], [["CLOVER","YARROW","WILD_STRAWBERRY"],[]],
      ["crop_hazelnut", "Hardy native nut shrub forming a wildlife windbreak along the outer edge."],
      [0,"RARE",10,["SEED","START"],["DH","NS"],["Au"],2], [1,1,"WOODY_SAPLING",72,2,2,["SC","RH","CT"]], [2,3,6,85,0],
      { cultivated:true, wild:true, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["native","perennial","woody","orchard"] }],

    ["APPLE", "Apple", "Honeycrisp Dwarf Apple", "Rosaceae", "Fruit_Tree", "Orchard Anchor Tree", "ORCHARD",
      1, 0, 2, [-2.0,-1.0,-1.5,-5], [40,38,42,55,45], [12,12,[0,2,4,7,10,12]], ["SYNCED",1,4],
      ["APPLE_START", [["APPLE",3]], [["APPLE",4],["HARDWOOD_TWIGS",1,0]]],
      ["SP1_7_AU4_11",1,0,"DORMANT_PERENNIAL"], [["COMFREY","CLOVER","WILD_STRAWBERRY","YARROW"],[]],
      ["crop_apple", "Classic Midwest guild centerpiece supported by comfrey, clover, and spring bees."],
      [0,"RARE",10,["START"],["NS"],["Au"],2], [0,1,"WOODY_SAPLING",70,2,2,["SC","RH","CT"]], [2,4,7,85,0],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["perennial","woody","orchard"] }],

    ["PEAR", "Pear", "Kieffer Pear", "Rosaceae", "Fruit_Tree", "Resilient Clay-Tolerant Pear", "ORCHARD",
      1, 0, 2, [-2.0,-1.0,-1.5,-5], [38,38,40,62,45], [12,12,[0,2,4,7,10,12]], ["SYNCED",1,4],
      ["PEAR_START", [["PEAR",3]], [["PEAR",4],["HARDWOOD_TWIGS",1,0]]],
      ["SP1_7_AU4_11",1,0,"DORMANT_PERENNIAL"], [["COMFREY","CLOVER","YARROW"],[]],
      ["crop_pear", "Tough orchard tree that handles heavier clay better than most fruit trees."],
      [0,"RARE",10,["START"],["NS"],["Au"],2], [0,1,"WOODY_SAPLING",72,2,2,["SC","RH","CT"]], [2,4,7,86,0],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["perennial","woody","orchard"] }],

    ["BLACK_WALNUT", "Walnut", "Eastern Black Walnut", "Juglandaceae", "Nut_Tree", "Allelopathic Native Canopy", "ORCHARD",
      1, 0, 3, [-1.0,-0.5,-1.0,-4], [25,25,30,70,40], [14,14,[0,2,5,8,11,14]], ["SYNCED",1,4],
      ["WALNUT_SEED", [["BLACK_WALNUT",3],["WALNUT_HULL",1,0]], [["BLACK_WALNUT",3],["WALNUT_HULL",2,0]]],
      ["SP1_7_AU4_11",1,0,"DORMANT_PERENNIAL"], [["PAWPAW","CLOVER","COMFREY"],["TOMATO","PEPPER","POTATO","APPLE"]],
      ["crop_black_walnut", "Powerful native nut tree whose roots release juglone, inhibiting nightshades and apples nearby."],
      [0,"RARE",6,["SEED"],["DH"],["Au"],2], [1,0,"WOODY_SAPLING",40,3,3,["SC","TS"]], [2,3,6,88,0],
      { cultivated:false, wild:true, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["native","perennial","woody","orchard","juglone"] }],

    ["GRAPE", "Grape", "Concord Fence Grape", "Vitaceae", "Vine", "Perennial Trellis Vine", "ORCHARD",
      1, 0, 1, [-1.5,-1.5,-2.0,-5], [38,40,45,55,42], [10,10,[0,2,4,6,8,10]], ["SYNCED",1,4],
      ["GRAPE_CUTTING", [["GRAPE",3]], [["GRAPE",3],["GRAPE_CUTTING",1,0]]],
      ["SP1_7_AU4_11",1,0,"DORMANT_PERENNIAL"], [["CLOVER","YARROW"],["KALE","CABBAGE"]],
      ["crop_grape", "Hardy Midwest fence-line grape vine yielding sweet late-summer clusters."],
      [0,"RARE",10,["CUTTING"],["NS","DH"],["Au"],2], [0,1,"WOODY_SAPLING",74,2,2,["SC","RH"]], [2,3,6,84,0],
      { cultivated:true, wild:true, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["native","perennial","woody","orchard"] }],

    ["SILVERVINE", "Silvervine", "Climbing Silvervine", "Actinidiaceae", "Vine", "Rare Feline Euphoria Vine", "ORCHARD",
      1, 0, 1, [-1.0,-1.0,-1.0,-4], [35,35,35,55,45], [10,10,[0,2,4,6,8,10]], ["SYNCED",1,3],
      ["SILVERVINE_CUTTING", [["SILVERVINE",2]], [["SILVERVINE",2]]],
      ["SP1_7_AU4_11",1,0,"DORMANT_PERENNIAL"], [["CLOVER","CATMINT"],[]],
      ["crop_silvervine", "Rare climbing vine prized by cats even more than catnip. Unlocks in later years."],
      [0,"RARE",6,["CUTTING"],["NS"],["Su","Au"],2], [0,1,"WOODY_SAPLING",62,3,2,["SC","CT"]], [1,2,4,85,0],
      { cultivated:true, wild:false, forageOnly:false, soilBuilder:false, coverCrop:false, tags:["perennial","woody","feline_herb","orchard"] }]
  ];

  const mkCrop = (r) => {
    const [
      sid, label, name, family, category, role, slot_type,
      perennial, vern, juv,
      [daily_n, daily_p, daily_k, daily_water],
      [need_n, need_p, need_k, max_clay, need_water],
      [game_cul, game_bot, stage_days],
      [harvest_mode, mh, max_h],
      [seed_s, cul_y, bot_y],
      [wKey, frost_hardy, heat_bolt, winter_behavior],
      [goodN, badN],
      [sprite_key, edu_note],
      [dStarter, dRarity, dWeight, dFindAs, dSrcs, dSeasons, dMinYr],
      [tDirect, tTrans, tSens, tBaseSurv, tMinSkill, tShock, tSkills],
      [yMin, yBase, yMax, wRot, yExN],
      meta
    ] = r;

    const plantId = "CROP_" + sid;
    const culinary_yield = hydrateYield(cul_y);
    const botanical_yield = hydrateYield(bot_y);

    return {
      plantId,
      crop_id: plantId,
      label,
      name,
      family,
      category,
      role,
      slot_type,
      perennial: !!perennial,
      needs_vernalization: !!vern,
      juvenile_seasons_to_bear: juv,
      daily_n, daily_p, daily_k, daily_water,
      need_n, need_p, need_k, max_clay, need_water,
      game_culinary_day: game_cul,
      game_botanical_day: game_bot,
      mature_days: game_cul,
      stage_days,
      harvest_mode,
      multi_harvest: !!mh,
      max_harvests_per_cycle: max_h || (mh ? 4 : 1),
      seed_item_id: seed_s ? "ITEM_" + seed_s : null,
      culinary_yield,
      botanical_yield,
      yield_item_id: culinary_yield[0] ? culinary_yield[0].item_id : null,
      yield_qty: culinary_yield[0] ? culinary_yield[0].qty : 0,
      planting_windows: W[wKey] || [],
      frost_hardy: !!frost_hardy,
      heat_bolt_risk: !!heat_bolt,
      winter_behavior,
      good_neighbors: hydrateNeighbors(goodN),
      bad_neighbors: hydrateNeighbors(badN),
      sprite_key,
      edu_note,
      discovery: {
        starter: !!dStarter,
        rarity: dRarity,
        weight: dWeight,
        findable_as: dFindAs,
        sources: (dSrcs || []).map((c) => SRC_MAP[c] || c),
        seasons: (dSeasons || []).map((c) => SEASON_CODES[c] || c),
        min_year: dMinYr
      },
      transplant: {
        can_direct_sow: !!tDirect,
        can_transplant: !!tTrans,
        root_sensitivity: tSens,
        base_survival_pct: tBaseSurv,
        min_skill_level: tMinSkill,
        shock_days: tShock,
        helpful_skills: (tSkills || []).map((c) => SKILL_MAP[c] || c)
      },
      yield_profile: {
        min_qty: yMin,
        base_qty: yBase,
        max_qty: yMax,
        max_before_rot: wRot,
        excess_n_penalty: !!yExN
      },
      // Structured tag qualities (US-3.5) rather than encoding origin in item names
      item_tags: {
        cultivated: !!meta.cultivated,
        wild: !!meta.wild,
        forageOnly: !!meta.forageOnly,
        soilBuilder: !!meta.soilBuilder,
        coverCrop: !!meta.coverCrop
      },
      tags: (meta.tags || []).slice()
    };
  };

  const crops = RAW_SPECIES.map(mkCrop);
  const cropsById = {};
  for (const c of crops) cropsById[c.crop_id] = c;

  const realSpecies = crops.filter((c) => c.slot_type !== "SYSTEM");
  const starterIds = realSpecies.filter((c) => c.discovery.starter).map((c) => c.crop_id);

  // Guild rules covering synergies AND all major antagonisms (BUG-6)
  const guildRules = [
    {
      id: "THREE_SISTERS_FULL",
      type: "SYNERGY",
      label: "Three Sisters Team",
      desc: "Corn, Beans, and Squash boost nitrogen, shade moisture, and raise yields.",
      growthMod: 0.15, waterEvapMod: -0.15, nBonus: 2, yieldBonus: 1,
      match: (ids) =>
        ids.includes("CROP_SWEET_CORN") &&
        ids.includes("CROP_BUSH_BEAN") &&
        (ids.includes("CROP_SUMMER_SQUASH") || ids.includes("CROP_WINTER_SQUASH"))
    },
    {
      id: "NIGHTSHADE_PEST_SHIELD",
      type: "SYNERGY",
      label: "Marigold / Nasturtium Shield",
      desc: "Helper flowers protect Tomatoes and Peppers from pests and root stress.",
      growthMod: 0.10, waterEvapMod: -0.05, nBonus: 0, yieldBonus: 1,
      match: (ids) =>
        (ids.includes("CROP_TOMATO") || ids.includes("CROP_PEPPER")) &&
        (ids.includes("CROP_MARIGOLD") || ids.includes("CROP_NASTURTIUM"))
    },
    {
      id: "BRASSICA_MOTH_SHIELD",
      type: "SYNERGY",
      label: "Brassica Decoy Shield",
      desc: "Nasturtium or Catmint lures pests away from Kale and Broccoli.",
      growthMod: 0.10, waterEvapMod: 0, nBonus: 0, yieldBonus: 1,
      match: (ids) =>
        (ids.includes("CROP_KALE") || ids.includes("CROP_BROCCOLI") || ids.includes("CROP_CABBAGE")) &&
        (ids.includes("CROP_NASTURTIUM") || ids.includes("CROP_CATMINT"))
    },
    {
      id: "NITROGEN_NURSE",
      type: "SYNERGY",
      label: "Living Nitrogen Nurse",
      desc: "Clover, Peas, or Beans feed nearby heavy crops with fresh nitrogen.",
      growthMod: 0.08, waterEvapMod: -0.08, nBonus: 2, yieldBonus: 0,
      match: (ids) =>
        (ids.includes("CROP_CLOVER") || ids.includes("CROP_GARDEN_PEA") || ids.includes("CROP_BUSH_BEAN")) &&
        ids.some((id) => {
          const c = cropsById[id];
          return c && c.tags.includes("heavy_feeder");
        })
    },
    {
      id: "LIVING_GROUND_MULCH",
      type: "SYNERGY",
      label: "Living Shade Mulch",
      desc: "Spreading vines or berries shade the bed and cut water loss.",
      growthMod: 0.05, waterEvapMod: -0.15, nBonus: 0, yieldBonus: 0,
      match: (ids) =>
        ids.length >= 2 &&
        (ids.includes("CROP_SUMMER_SQUASH") || ids.includes("CROP_WILD_STRAWBERRY") || ids.includes("CROP_NASTURTIUM"))
    },
    {
      id: "FENNEL_ALLELOPATHY",
      type: "ANTAGONISM",
      label: "Bad Neighbor: Fennel",
      desc: "Fennel releases root juices that slow down nearly every vegetable in the same bed.",
      growthMod: -0.35, healthDelta: -4, waterEvapMod: 0, nBonus: 0, yieldBonus: -1,
      match: (ids) => ids.includes("CROP_FENNEL") && ids.length >= 2
    },
    {
      id: "TOMATO_BRASSICA_CLASH",
      type: "ANTAGONISM",
      label: "Bad Neighbor: Tomato + Brassica",
      desc: "Tomatoes and Kale or Cabbage compete hard for nutrients and slow each other down.",
      growthMod: -0.22, healthDelta: -3, waterEvapMod: 0, nBonus: -1, yieldBonus: -1,
      match: (ids) =>
        ids.includes("CROP_TOMATO") &&
        (ids.includes("CROP_KALE") || ids.includes("CROP_BROCCOLI") || ids.includes("CROP_CABBAGE"))
    },
    {
      id: "ALLIUM_LEGUME_CLASH",
      type: "ANTAGONISM",
      label: "Bad Neighbor: Onion + Legumes",
      desc: "Green Onions stunt nitrogen-fixing Beans, Peas, and Clover.",
      growthMod: -0.22, healthDelta: -3, waterEvapMod: 0, nBonus: -2, yieldBonus: -1,
      match: (ids) =>
        (ids.includes("CROP_GREEN_ONION")) &&
        (ids.includes("CROP_BUSH_BEAN") || ids.includes("CROP_GARDEN_PEA") || ids.includes("CROP_CLOVER"))
    },
    {
      id: "CORN_TOMATO_CLASH",
      type: "ANTAGONISM",
      label: "Bad Neighbor: Corn + Tomato",
      desc: "Corn and Tomatoes attract the same earworm caterpillars when crowded together.",
      growthMod: -0.20, healthDelta: -3, waterEvapMod: 0, nBonus: -1, yieldBonus: -1,
      match: (ids) => ids.includes("CROP_SWEET_CORN") && ids.includes("CROP_TOMATO")
    },
    {
      id: "DENSE_NIGHTSHADES",
      type: "ANTAGONISM",
      label: "Crowded Nightshades",
      desc: "Packing Tomatoes, Peppers, and Potatoes together increases blight stress.",
      growthMod: -0.15, healthDelta: -2, waterEvapMod: 0, nBonus: -1, yieldBonus: 0,
      match: (ids) => {
        const count = ids.filter((id) => cropsById[id] && cropsById[id].family === "Solanaceae").length;
        return count >= 3;
      }
    }
  ];

  const growthStages = [
    { stage: 0, code: "SEED", label: "Seed", icon: "seed", desc: "Resting under warm soil. Keep lightly moist while roots wake up." },
    { stage: 1, code: "SEEDLING", label: "Seedling", icon: "seedling", desc: "First leaves peeking up. Gentle water and compost help roots take hold." },
    { stage: 2, code: "START", label: "Young Start", icon: "start", desc: "Sturdy young stems expanding into the shared bed." },
    { stage: 3, code: "VEGETATIVE", label: "Leafy Growth", icon: "leaf", desc: "Building full canopy. Many greens and roots reach harvest readiness here." },
    { stage: 4, code: "FLOWERING", label: "Flowering", icon: "flower", desc: "Blossoms setting fruit. Watering during Flowering adds +1 bonus harvest yield." },
    { stage: 5, code: "MATURE", label: "Mature / Seeds", icon: "basket", desc: "Full maturity reached. Harvest produce plus saved seeds." }
  ];

  const stageActionMultipliers = {
    water: {
      0: { water: 24, yieldBonus: 0, note: "Lightly dampens the seedbed for steady sprouting." },
      1: { water: 26, yieldBonus: 0, note: "Keeps young seedling root hairs hydrated." },
      2: { water: 26, yieldBonus: 0, note: "Supports growing stems across the bed." },
      3: { water: 28, yieldBonus: 0, note: "Fuels leafy growth and steady photosynthesis." },
      4: { water: 30, yieldBonus: 1, note: "Flowering water boost! Plumps blossoms for +1 bonus harvest yield." },
      5: { water: 20, yieldBonus: 0, note: "Keeps mature crops crisp until harvest." }
    },
    compost: {
      0: { n: 12, p: 9, k: 9, clay: -3, om: 4, note: "Seedbed Compost: feeds helpful soil microbes around sprouting roots." },
      1: { n: 11, p: 8, k: 8, clay: -3, om: 4, note: "Seedling Top-Dress: boosts active feeder roots." },
      2: { n: 10, p: 8, k: 8, clay: -2, om: 3, note: "Young Start Compost: strengthens stems and soil life." },
      3: { n: 9, p: 7, k: 7, clay: -2, om: 3, note: "Leafy Side-Dress: sustains dense canopy growth." },
      4: { n: 7, p: 6, k: 6, clay: -2, om: 3, note: "Flowering Top-Dress: buffers soil moisture during fruit set." },
      5: { n: 6, p: 5, k: 5, clay: -2, om: 3, note: "Refreshes soil biology for the next crop." }
    },
    biochar: {
      0: { n: 6, p: 6, k: 9, clay: -4, water: 0, om: 3, note: "Seedbed Biochar: porous charcoal sponge holds water and plant food near new roots." },
      1: { n: 6, p: 6, k: 8, clay: -4, water: 0, om: 3, note: "Seedling Biochar: builds long-term microbe housing and moisture retention." },
      2: { n: 5, p: 5, k: 8, clay: -3, water: 0, om: 3, note: "Start Biochar: improves airflow and slows water loss in heavy clay." },
      3: { n: 5, p: 5, k: 7, clay: -3, water: 0, om: 2, note: "Mid-Cycle Biochar: cuts nutrient washout and holds moisture longer." },
      4: { n: 4, p: 4, k: 6, clay: -2, water: 0, om: 2, note: "Flowering Biochar: helps soil retain water through warm afternoons." },
      5: { n: 4, p: 4, k: 6, clay: -2, water: 0, om: 2, note: "Builds lasting soil carbon and moisture retention for future seasons." }
    },
    chop_drop: {
      0: { n: 3, p: 2, k: 2, clay: -1, om: 2, mulch: 1, note: "Light Cut at the Base: returns a thin protective cover (+1 in mulch)." },
      1: { n: 5, p: 3, k: 4, clay: -2, om: 3, mulch: 1, note: "Seedling Cut at the Base: tender greens break down quickly (+1 in mulch)." },
      2: { n: 8, p: 5, k: 6, clay: -3, om: 4, mulch: 1, note: "Young Cut at the Base: roots rot in place to open clay tunnels (+1 in mulch)." },
      3: { n: 12, p: 7, k: 9, clay: -4, om: 5, mulch: 1, note: "Leafy Cut at the Base: rich green mulch feeds worms and holds moisture (+1 in mulch)." },
      4: { n: 15, p: 9, k: 11, clay: -5, om: 5, mulch: 1, note: "Peak Cut at the Base: maximum living mulch and root aeration (+1 in mulch)." },
      5: { n: 13, p: 8, k: 10, clay: -4, om: 5, mulch: 1, note: "Full Canopy Cut at the Base: returns whole plant to feed the bed (+1 in mulch)." }
    },
    wood_ash: {
      0: { n: 0, p: 3, k: 10, clay: -3, om: 0, note: "Clean Wood Ash: adds Potassium (K) for stem strength and softens sticky clay." },
      1: { n: 0, p: 3, k: 10, clay: -3, om: 0, note: "Clean Wood Ash: mineral boost for young stems." },
      2: { n: 0, p: 3, k: 10, clay: -3, om: 0, note: "Clean Wood Ash: strengthens plant stalks and cell walls." },
      3: { n: 0, p: 3, k: 10, clay: -3, om: 0, note: "Clean Wood Ash: boosts Potassium (K) ahead of flowering." },
      4: { n: 0, p: 4, k: 12, clay: -3, om: 0, note: "Flowering Wood Ash: supports sturdy fruit development." },
      5: { n: 0, p: 3, k: 10, clay: -3, om: 0, note: "Clean Wood Ash: restores minerals after heavy feeding." }
    }
  };

  const yardForagePool = [
    { id: "FORAGE_PLANTAIN", item_id: "ITEM_PLANTAIN", crop_id: "CROP_PLANTAIN", qty: 2, seasons: ["Spring","Summer","Autumn"], min_total_day: 1, title: "Broadleaf Plantain", edu: "Wild herb along packed paths. Brews into soothing tummy tea for upset cats." },
    { id: "FORAGE_DANDELION", item_id: "ITEM_DANDELION", crop_id: "CROP_DANDELION", qty: 2, seasons: ["Spring","Summer"], min_total_day: 1, title: "Wild Dandelion Greens", edu: "Deep-rooted yard herb that feeds early spring bees and compost bins." },
    { id: "FORAGE_CLOVER", item_id: "ITEM_CLOVER", crop_id: "CROP_CLOVER", qty: 2, seasons: ["Spring","Summer","Autumn"], min_total_day: 1, title: "Wild Lawn Clover", edu: "Nitrogen-rich green shoots weaving through the grass. Great compost Greens." },
    { id: "FORAGE_YARROW", item_id: "ITEM_YARROW", crop_id: "CROP_YARROW", qty: 2, seasons: ["Spring","Summer"], min_total_day: 2, title: "Feathery Wild Yarrow", edu: "Prairie native herb along sunny edges. Key ingredient in Doc's Calm Tea." },
    { id: "FORAGE_CHICKWEED", item_id: "ITEM_CHICKWEED", crop_id: "CROP_CHICKWEED", qty: 2, seasons: ["Spring"], min_total_day: 2, title: "Cool-Spring Chickweed", edu: "Tender cool-weather yard green found in damp shade. Great fresh compost Greens." },
    { id: "FORAGE_LEAVES", item_id: "ITEM_LEAVES", crop_id: null, qty: 3, seasons: ["Spring","Summer","Autumn","Winter"], min_total_day: 1, title: "Dry Oak & Maple Leaves", edu: "Carbon-rich Browns for compost layering, bed mulch, and biochar fuel." },
    { id: "FORAGE_CHARLIE", item_id: "ITEM_CREEPING_CHARLIE", crop_id: "CROP_CREEPING_CHARLIE", qty: 2, seasons: ["Spring","Summer","Autumn"], min_total_day: 3, title: "Creeping Charlie Runners", edu: "Aggressive mint-family lawn spreader. Dry out before composting so it will not root." },
    { id: "FORAGE_BURDOCK", item_id: "ITEM_BURDOCK", crop_id: "CROP_BURDOCK", qty: 1, seasons: ["Summer","Autumn"], min_total_day: 15, title: "Wild Burdock Leaves", edu: "Deep taproot edge plant rich in minerals." },
    { id: "FORAGE_PURSLANE", item_id: "ITEM_PURSLANE", crop_id: "CROP_PURSLANE", qty: 2, seasons: ["Summer"], min_total_day: 15, title: "Warm-Weather Purslane", edu: "Succulent summer yard herb that loves warm sun." },
    { id: "FORAGE_WOOD_SORREL", item_id: "ITEM_WOOD_SORREL", crop_id: "CROP_WOOD_SORREL", qty: 2, seasons: ["Summer"], min_total_day: 15, title: "Yellow Wood Sorrel", edu: "Lemony native yard herb tucked near shady tree edges." }
  ];

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const roundClean = (v, digits = 0) => {
    const f = Math.pow(10, digits);
    return Math.round((Number(v) || 0) * f) / f;
  };

  const helpers = {
    getPlantById(id) {
      return cropsById[id] || null;
    },

    getAllSpecies() {
      return realSpecies.slice();
    },

    getPlantsByTag(tag) {
      return realSpecies.filter((c) => c.tags.includes(tag));
    },

    isForageOnlyHerb(plant) {
      return !!(plant && plant.item_tags && plant.item_tags.forageOnly);
    },

    // US-4.16: Accurate short harvest maturity labels (replaces generic Eat when inaccurate)
    getHarvestLabels(plant) {
      if (!plant || plant.slot_type === "SYSTEM") {
        return { primaryVerb: "Harvest", seedVerb: "Seeds", actionLabel: "Harvest" };
      }
      if (plant.crop_id === "CROP_LUFFA") {
        return { primaryVerb: "Pick", seedVerb: "Sponge", actionLabel: "Harvest Luffa" };
      }
      if (plant.tags && (plant.tags.includes("cover_crop") || plant.crop_id === "CROP_COMFREY")) {
        return { primaryVerb: "Cut", seedVerb: "Seeds", actionLabel: "Cut Greens" };
      }
      if (plant.category === "Companion" && (plant.crop_id === "CROP_NASTURTIUM" || plant.crop_id === "CROP_MARIGOLD" || plant.crop_id === "CROP_CALENDULA")) {
        return { primaryVerb: "Bloom", seedVerb: "Seeds", actionLabel: "Pick Blooms" };
      }
      if (plant.category === "Herb" || plant.category === "Yard Herb" || plant.crop_id === "CROP_FENNEL" || plant.crop_id === "CROP_SILVERVINE") {
        return { primaryVerb: "Cut", seedVerb: "Seeds", actionLabel: "Cut Herb" };
      }
      if (plant.category === "Greens") {
        return { primaryVerb: "Pick", seedVerb: "Seeds", actionLabel: "Pick Greens" };
      }
      if (plant.category === "Root") {
        return { primaryVerb: "Harvest", seedVerb: "Seeds", actionLabel: "Harvest Root" };
      }
      return { primaryVerb: "Eat", seedVerb: "Seeds", actionLabel: "Harvest Food" };
    },

    // US-3.20: Shared check for harvest-exhausted (spent) slots
    isSlotExhausted(plant, slot) {
      if (!plant || !slot || plant.slot_type === "SYSTEM") return false;
      const maxH = plant.max_harvests_per_cycle || 1;
      const usedH = Number(slot.harvests_this_cycle) || 0;
      return usedH >= maxH;
    },

    // BUG-2 FIX: Year-1 perennials advance smoothly through growth stages instead of locking at Stage 0.
    // BUG-4 FIX: Returns clean integer stage and whole-number grown/remaining days.
    computeGrowthStage(plant, daysGrown, opts = {}) {
      if (!plant || plant.slot_type === "SYSTEM") return 0;
      const d = Math.max(0, Number(daysGrown) || 0);
      const sd = plant.stage_days || [0, 1, 2, 3, 4, 5];
      let stage = 0;
      for (let i = 0; i < sd.length; i++) {
        if (d >= sd[i]) stage = i;
      }
      // Biennials needing vernalization stay at Stage 3 (Leafy/Culinary) until winter-vernalized
      if (plant.needs_vernalization && !opts.isVernalized && stage > 3) {
        stage = 3;
      }
      return clamp(stage, 0, 5);
    },

    // Whole-number display helper for plant cards (BUG-4)
    formatGrowthDays(plant, daysGrown) {
      const grown = Math.max(0, Math.floor(Number(daysGrown) || 0));
      const cul = plant ? Math.max(1, Math.round(plant.game_culinary_day || 1)) : 1;
      const bot = plant ? Math.max(cul, Math.round(plant.game_botanical_day || cul)) : cul;
      return {
        grownDays: grown,
        culinaryDay: cul,
        botanicalDay: bot,
        daysToCulinary: Math.max(0, cul - grown),
        daysToBotanical: Math.max(0, bot - grown)
      };
    },

    // US-3.4: Exact 3-state planting window status (IDEAL, BEFORE, PAST) with exact Season + Day range
    checkPlantingWindow(plant, season, day, plotId = "") {
      if (!plant || !plant.planting_windows || !plant.planting_windows.length) {
        return { state: "IDEAL", label: "Ideal Window: Any Time", rangeText: "Any Growing Day", isColdFrameBoost: false };
      }
      const curIdx = SEASON_ORDER.indexOf(season);
      const windows = plant.planting_windows;
      const fmtRange = (w) => `${w.season} Days ${w.startDay} to ${w.endDay}`;
      const allRanges = windows.map(fmtRange).join(", ");

      // Cold Frame lets warm-season crops start safely on Spring Days 1 to 5!
      if (plotId === "PLOT_COLD_FRAME" && season === "Spring" && day <= 5 && !plant.frost_hardy) {
        const spWin = windows.find((w) => w.season === "Spring");
        if (spWin) {
          return {
            state: "IDEAL",
            label: `Cold Frame Protected (Outdoors: ${fmtRange(spWin)})`,
            rangeText: fmtRange(spWin),
            isColdFrameBoost: true
          };
        }
      }

      const curSeasonWin = windows.find((w) => w.season === season);
      if (curSeasonWin) {
        if (day >= curSeasonWin.startDay && day <= curSeasonWin.endDay) {
          return {
            state: "IDEAL",
            label: `Ideal Window: ${fmtRange(curSeasonWin)}`,
            rangeText: fmtRange(curSeasonWin),
            isColdFrameBoost: false
          };
        }
        if (day < curSeasonWin.startDay) {
          return {
            state: "BEFORE",
            label: `Before Ideal Window: Opens ${season} Day ${curSeasonWin.startDay} (${fmtRange(curSeasonWin)})`,
            rangeText: fmtRange(curSeasonWin),
            isColdFrameBoost: false
          };
        }
        // Past current season's window: find next upcoming window
        const nextWin = windows.find((w) => SEASON_ORDER.indexOf(w.season) > curIdx) || windows[0];
        return {
          state: "PAST",
          label: `Past Ideal Window: ${fmtRange(curSeasonWin)} (Next: ${fmtRange(nextWin)})`,
          rangeText: fmtRange(curSeasonWin),
          isColdFrameBoost: false
        };
      }

      // Not scheduled in current season: find next upcoming window
      const upcoming = windows.find((w) => SEASON_ORDER.indexOf(w.season) > curIdx) || windows[0];
      return {
        state: "BEFORE",
        label: `Before Ideal Window: Opens ${fmtRange(upcoming)}`,
        rangeText: allRanges,
        isColdFrameBoost: false
      };
    },

    // US-3.2 + US-3.4: Open planting priority & efficiency scorer (any plantable crop in any slot, smartly ranked)
    evaluatePlantingCandidate(plant, ctx) {
      const { slotType, season, day, plotId, existingCropIds = [], lastPlantFamily = "None" } = ctx || {};
      const win = this.checkPlantingWindow(plant, season, day, plotId);
      let score = 0;
      const notes = [];
      let efficiencyBadge = null;

      // 1. Timing weight
      if (win.state === "IDEAL") score += 100;
      else if (win.state === "BEFORE") score += 35;
      else score += 10;

      // 2. Early-Spring Soil Builder boost vs. Late-Spring / Summer Clover deprioritization
      const isEarlySpring = season === "Spring" && day <= 5;
      const isWarmPeriod = (season === "Spring" && day >= 6) || season === "Summer";

      if (isEarlySpring && plant.item_tags.soilBuilder) {
        score += 35;
        efficiencyBadge = { tone: "good", text: "Soil Builder / Early Start" };
        notes.push("Great early-spring helper to loosen clay and add natural plant food before Day 6.");
      } else if (plant.crop_id === "CROP_CLOVER" && isWarmPeriod) {
        if (slotType === "PRIMARY") {
          score -= 55;
          efficiencyBadge = { tone: "warn", text: "Low Yield Use Here" };
          notes.push("Clover still helps soil, but fruiting veggies use Primary space much more productively in late spring and summer.");
        } else {
          score -= 15;
          notes.push("Still works as a helper edge plant, though warm-season flowers like Marigold or Nasturtium actively shield veggies now.");
        }
      }

      // 3. Slot-fit preference (soft ranking, never blocks planting)
      const isNaturalFit =
        (slotType === "PRIMARY" && (plant.slot_type === "PRIMARY" || (isEarlySpring && plant.item_tags.coverCrop))) ||
        (slotType === "COMPANION" && (plant.slot_type === "COMPANION" || plant.item_tags.coverCrop));
      if (isNaturalFit) {
        score += 20;
      } else if (slotType === "PRIMARY" && plant.slot_type === "COMPANION") {
        score -= 20;
        if (!efficiencyBadge) efficiencyBadge = { tone: "info", text: "Companion in Primary Spot" };
        notes.push("Allowed anywhere, though Primary spots usually produce more food with main vegetable crops.");
      } else if (slotType === "COMPANION" && plant.slot_type === "PRIMARY") {
        score -= 45;
        efficiencyBadge = { tone: "red", text: "Crowds Bed" };
        notes.unshift("Crowding Warning: Planting a main crop in a Companion spot crowds the bed and lowers growth and yield for everything else here.");
      }

      // 4. Live Guild Impact Preview against currently planted crops in this bed
      const synergies = [];
      const clashes = [];
      for (const otherId of existingCropIds) {
        const other = cropsById[otherId];
        if (!other || other.slot_type === "SYSTEM") continue;
        if (plant.good_neighbors.includes(otherId) || other.good_neighbors.includes(plant.crop_id)) {
          synergies.push(`Helps ${other.label}`);
        }
        if (plant.bad_neighbors.includes(otherId) || other.bad_neighbors.includes(plant.crop_id)) {
          clashes.push(`Bad Neighbor with ${other.label}`);
        }
      }
      if (synergies.length) score += 12 * Math.min(3, synergies.length);
      if (clashes.length) score -= 30 * Math.min(3, clashes.length);

      // 5. Crop Rotation check
      const rotation = this.evaluateRotation(plant, lastPlantFamily);
      if (rotation.status === "BONUS") score += 8;
      if (rotation.status === "PENALTY") score -= 12;

      const overcrowding = (slotType === "COMPANION" && plant.slot_type === "PRIMARY");
      return {
        plant,
        score,
        window: win,
        efficiencyBadge,
        overcrowding,
        synergies: [...new Set(synergies)],
        clashes: [...new Set(clashes)],
        rotation,
        notes
      };
    },

    evaluateRotation(plant, lastFamily) {
      if (!plant || !lastFamily || lastFamily === "None" || lastFamily === "Mixed") {
        return { status: "NEUTRAL", nDelta: 0, note: "Fresh bed spot ready for a new plant family." };
      }
      if (plant.family === lastFamily) {
        return {
          status: "PENALTY",
          nDelta: -4,
          note: `Same plant family (${plant.family}) as the previous crop here. Rotating families protects soil nutrients.`
        };
      }
      return {
        status: "BONUS",
        nDelta: 6,
        note: `Good rotation! Switching from ${lastFamily} to ${plant.family} refreshes soil balance (+6 N).`
      };
    },

    // BUG-6 FIX: Evaluates both explicit guildRules AND pairwise bad_neighbors/good_neighbors consistently
    evaluatePlotGuild(cropIds) {
      const ids = (cropIds || []).filter((id) => cropsById[id] && cropsById[id].slot_type !== "SYSTEM");
      const activeSynergies = [];
      const activeAntagonisms = [];
      let growthMod = 0;
      let waterEvapMod = 0;
      let nBonus = 0;
      let yieldBonus = 0;
      let healthDelta = 0;

      for (const rule of guildRules) {
        if (rule.match(ids)) {
          if (rule.type === "SYNERGY") {
            activeSynergies.push(rule);
            growthMod += rule.growthMod || 0;
            waterEvapMod += rule.waterEvapMod || 0;
            nBonus += rule.nBonus || 0;
            yieldBonus += rule.yieldBonus || 0;
          } else {
            activeAntagonisms.push(rule);
            growthMod += rule.growthMod || 0;
            healthDelta += rule.healthDelta || -2;
            nBonus += rule.nBonus || 0;
            yieldBonus += rule.yieldBonus || 0;
          }
        }
      }

      return {
        synergies: activeSynergies,
        antagonisms: activeAntagonisms,
        growthMod: clamp(roundClean(growthMod, 2), -0.5, 0.4),
        waterEvapMod: clamp(roundClean(waterEvapMod, 2), -0.35, 0.2),
        nBonus,
        yieldBonus,
        healthDelta
      };
    },

    // US-3.11: Dynamic 1 to 2 day harvest regrowth cooldown based on health, moisture, and N-P-K
    calcHarvestCooldown(soil, plantHealthPct) {
      const healthNorm = clamp((Number(plantHealthPct) || 0) / 100, 0, 1);
      const waterNorm = clamp((Number(soil && soil.water) || 0) / 100, 0, 1);
      const nNorm = clamp((Number(soil && soil.n) || 0) / 100, 0, 1);
      const pNorm = clamp((Number(soil && soil.p) || 0) / 100, 0, 1);
      const kNorm = clamp((Number(soil && soil.k) || 0) / 100, 0, 1);
      const npkNorm = (nNorm + pNorm + kNorm) / 3;
      const conditionScore = (0.40 * healthNorm) + (0.30 * waterNorm) + (0.30 * npkNorm);
      // Well-fed, healthy, hydrated plants bounce back in 1 day; stressed or dry plants need 2 days
      const cooldownDays = conditionScore >= 0.55 ? 1 : 2;
      return {
        cooldownDays,
        conditionScore: roundClean(conditionScore, 2),
        reason: cooldownDays === 1
          ? "Strong soil moisture, plant health, and nutrients support fast 1-day regrowth."
          : "Low moisture, depleted nutrients, or plant stress slowed regrowth to 2 days."
      };
    },

    getHarvestPreview(plant, slot, soil) {
      if (!plant || plant.slot_type === "SYSTEM") return { canHarvest: false, tier: "NONE", reason: "Empty spot." };
      const grown = Math.floor(Number(slot.days_grown) || 0);
      const maxH = plant.max_harvests_per_cycle || 1;
      const usedH = Number(slot.harvests_this_cycle) || 0;
      const cdLeft = Math.max(0, Math.round(Number(slot.harvest_cooldown_left) || 0));
      const verbs = this.getHarvestLabels(plant);

      if (usedH >= maxH) {
        return {
          canHarvest: false,
          tier: "EXHAUSTED",
          reason: `Spent (${usedH}/${maxH} harvests done). Chop & Drop to feed the bed and plant fresh.`
        };
      }
      if (cdLeft > 0) {
        return {
          canHarvest: false,
          tier: "COOLDOWN",
          reason: `Regrowing after harvest (${cdLeft} ${cdLeft === 1 ? "day" : "days"} left).`
        };
      }
      const canBot = !plant.needs_vernalization || !!slot.is_vernalized;
      if (canBot && grown >= plant.game_botanical_day) {
        const botLbl = plant.crop_id === "CROP_LUFFA" ? "Harvest Sponge + Seeds" : `${verbs.actionLabel} + Seeds`;
        return {
          canHarvest: true,
          tier: "BOTANICAL",
          label: botLbl,
          reason: `Full maturity reached (Harvest ${usedH + 1} of ${maxH}).`
        };
      }
      if (grown >= plant.game_culinary_day) {
        const waitDays = Math.max(1, plant.game_botanical_day - grown);
        return {
          canHarvest: true,
          tier: "CULINARY",
          label: verbs.actionLabel,
          reason: canBot
            ? `Ready to ${verbs.primaryVerb.toLowerCase()} now (Harvest ${usedH + 1} of ${maxH}). Wait ${waitDays} more ${waitDays === 1 ? "day" : "days"} for ${verbs.seedVerb.toLowerCase()}.`
            : `Ready to ${verbs.primaryVerb.toLowerCase()} now (Harvest ${usedH + 1} of ${maxH}).`
        };
      }
      const left = Math.max(1, plant.game_culinary_day - grown);
      return {
        canHarvest: false,
        tier: "GROWING",
        reason: `Ready to ${verbs.primaryVerb.toLowerCase()} in ${left} ${left === 1 ? "day" : "days"}.`
      };
    },

    calcVariableYield(plant, soil, slot, guildBonus = 0) {
      const yp = plant.yield_profile || { min_qty: 1, base_qty: 2, max_qty: 4, max_before_rot: 85, excess_n_penalty: false };
      let score = 0;
      const notes = [];

      if (soil.water >= plant.need_water && soil.water <= yp.max_before_rot) score += 1;
      else if (soil.water > yp.max_before_rot && soil.clay >= 35) {
        score -= 1;
        notes.push("Wet clay slowed root oxygen.");
      } else if (soil.water < plant.need_water - 15) {
        score -= 1;
        notes.push("Dry soil trimmed yield.");
      }

      if (soil.n >= plant.need_n && soil.p >= plant.need_p && soil.k >= plant.need_k) score += 1;
      else if (soil.n < plant.need_n - 18) {
        score -= 1;
        notes.push("Low Nitrogen (N) limited leaf growth.");
      }

      if (yp.excess_n_penalty && soil.n >= 82) {
        score -= 1;
        notes.push("Extra Nitrogen pushed tops instead of roots.");
      }

      if (soil.clay > plant.max_clay) {
        score -= 1;
        notes.push("Tight clay restricted root spread.");
      }

      if ((slot.health_pct || 100) < 75) score -= 1;

      const raw = yp.base_qty + score + (slot.yield_bonus || 0) + (guildBonus || 0);
      const qty = clamp(Math.round(raw), yp.min_qty, yp.max_qty);
      const grade = qty >= yp.max_qty ? "PRIME" : qty <= yp.min_qty ? "STUNTED" : "STANDARD";
      return { qty, grade, notes };
    },

    resolveHarvest(plant, slot, soil, guildBonus = 0) {
      const preview = this.getHarvestPreview(plant, slot, soil);
      if (!preview.canHarvest) return { ok: false, preview, items: [] };

      const vy = this.calcVariableYield(plant, soil, slot, guildBonus);
      const baseList = preview.tier === "BOTANICAL" ? plant.botanical_yield : plant.culinary_yield;
      const items = baseList.map((y, idx) => ({
        item_id: y.item_id,
        qty: idx === 0 ? vy.qty : y.qty
      }));

      const nextCount = (Number(slot.harvests_this_cycle) || 0) + 1;
      const maxH = plant.max_harvests_per_cycle || 1;
      const exhausted = nextCount >= maxH || !plant.multi_harvest;
      const cdInfo = (!exhausted && plant.multi_harvest)
        ? this.calcHarvestCooldown(soil, slot.health_pct)
        : { cooldownDays: 0, conditionScore: 1, reason: "Harvest cycle finished." };

      return {
        ok: true,
        tier: preview.tier,
        grade: vy.grade,
        notes: vy.notes,
        items,
        nextHarvestsCount: nextCount,
        maxHarvests: maxH,
        exhausted,
        clearsSlot: !plant.multi_harvest && !plant.perennial,
        cooldownDays: cdInfo.cooldownDays,
        cooldownReason: cdInfo.reason
      };
    },

    // BUG-5 + US-7.2 FIX: Spring-focused discovery pool & clean pity pause when seasonal pool is complete
    rollDiscovery(ctx = {}, rng = Math.random) {
      const {
        source = "BIRD_FEEDER",
        season = "Spring",
        year = 1,
        unlockedPlantIds = [],
        rollsSinceNewUnlock = 0
      } = ctx;

      const unlockedSet = new Set(unlockedPlantIds);

      // Eligible pool for this season & year across ALL sources (to detect seasonal completion)
      const allSeasonEligible = realSpecies.filter((c) =>
        !c.discovery.starter &&
        c.discovery.min_year <= year &&
        c.discovery.seasons.includes(season)
      );
      const allSeasonUnfound = allSeasonEligible.filter((c) => !unlockedSet.has(c.crop_id));

      if (allSeasonUnfound.length === 0) {
        return {
          foundNew: false,
          poolExhausted: true,
          nextRollsSinceNew: 0,
          plant: null,
          findAs: null,
          message: `All ${season} plant discoveries found so far! More species unlock in later seasons.`
        };
      }

      // Source-matched unfound species (fallback to any season-unfound on pity trigger)
      let sourceUnfound = allSeasonUnfound.filter((c) => c.discovery.sources.includes(source));
      const pityTriggered = rollsSinceNewUnlock >= 3; // 4th roll (0, 1, 2, 3 -> triggers guaranteed new)

      if (sourceUnfound.length === 0) {
        if (pityTriggered) {
          sourceUnfound = allSeasonUnfound;
        } else {
          return {
            foundNew: false,
            poolExhausted: false,
            nextRollsSinceNew: rollsSinceNewUnlock + 1,
            plant: null,
            findAs: null,
            message: `No new ${season} finds from this spot right now. Try another yard spot or check back tomorrow.`
          };
        }
      }

      // Weighted draw from unfound pool if pity triggered OR 45% discovery chance
      if (pityTriggered || rng() < 0.45) {
        const totalW = sourceUnfound.reduce((s, c) => s + (c.discovery.weight || 10), 0);
        let roll = rng() * totalW;
        let picked = sourceUnfound[0];
        for (const c of sourceUnfound) {
          roll -= (c.discovery.weight || 10);
          if (roll <= 0) { picked = c; break; }
        }
        const findAs = (picked.discovery.findable_as && picked.discovery.findable_as[0]) || "SEED";
        return {
          foundNew: true,
          poolExhausted: false,
          pityTriggered,
          nextRollsSinceNew: 0,
          plant: picked,
          findAs,
          message: `Discovered ${picked.name}! Added to your Midwest Plant Catalog.`
        };
      }

      return {
        foundNew: false,
        poolExhausted: false,
        pityTriggered: false,
        nextRollsSinceNew: rollsSinceNewUnlock + 1,
        plant: null,
        findAs: null,
        message: "Gathered useful yard supplies (no new plant species this roll)."
      };
    },

    calcTransplantSuccess(plant, ctx = {}) {
      if (!plant || !plant.transplant) return { pct: 50, notes: [] };
      const { expLevel = 1, unlockedSkills = [], weather = "MILD_SUN", plotClay = 35 } = ctx;
      const t = plant.transplant;
      let pct = t.base_survival_pct + (Math.max(0, expLevel - 1) * 4);
      const notes = [];

      if (expLevel < t.min_skill_level) {
        pct -= 12;
        notes.push("Low crew experience for fragile roots (-12%).");
      }
      for (const sk of t.helpful_skills) {
        if (unlockedSkills.includes(sk)) {
          pct += 10;
          notes.push("Crew transplanting skill boosted odds (+10%).");
        }
      }
      if (weather === "CLOUDY_MIST") { pct += 10; notes.push("Cool misty air helps transplants settle (+10%)."); }
      if (weather === "HEATWAVE_85F") { pct -= 15; notes.push("Hot sun stresses fresh transplants (-15%)."); }
      if (weather === "FROST_RISK") { pct -= 22; notes.push("Frost risk threatens tender starts (-22%)."); }
      if (plotClay > plant.max_clay) { pct -= 14; notes.push("Packed clay makes root settling harder (-14%)."); }

      return { pct: clamp(Math.round(pct), 5, 98), shockDays: t.shock_days, notes };
    },

    attemptTransplant(plant, ctx = {}, rng = Math.random) {
      const odds = this.calcTransplantSuccess(plant, ctx);
      const succeeded = (rng() * 100) <= odds.pct;
      return {
        succeeded,
        oddsPct: odds.pct,
        shockDays: succeeded ? odds.shockDays : 0,
        startHealthPct: succeeded ? 90 : 0, // Recovers to 100% overnight once shock clears (BUG-3)
        salvageItemId: succeeded ? null : "ITEM_COMPOST_GREENS",
        xpAward: succeeded ? 10 : 6,
        notes: odds.notes
      };
    },

    // Seasonal clay floor recalculation helper (US-3.12)
    recalculateBedClayFloor(currentFloor, seasonStats = {}) {
      const GLOBAL_MIN_CLAY_PCT = 15;
      const mulchBonus = Math.min(3, Math.floor((seasonStats.mulchEvents || 0) / 2));
      const taprootBonus = Math.min(3, seasonStats.taprootEvents || 0);
      const biocharBonus = (seasonStats.biocharEvents || 0) > 0 ? 1 : 0;
      const compactionPenalty = Math.min(4, (seasonStats.compactionEvents || 0) * 2);
      const nextFloor = (Number(currentFloor) || 24) - mulchBonus - taprootBonus - biocharBonus + compactionPenalty;
      return clamp(Math.round(nextFloor), GLOBAL_MIN_CLAY_PCT, 60);
    },

    // Overnight water evaporation scaled by mulch depth (US-3.12)
    calcOvernightWaterEvap(mulchDepthInches, weatherKey) {
      const depth = clamp(Number(mulchDepthInches) || 0, 0, 4);
      let baseEvap = 10;
      if (weatherKey === "HEATWAVE_85F") baseEvap = 18;
      else if (weatherKey === "WINDY_DRY") baseEvap = 14;
      else if (weatherKey === "CLOUDY_MIST") baseEvap = 6;
      else if (weatherKey === "FROST_RISK") baseEvap = 7;

      const mulchFactor = Math.max(0.35, 1 - (depth * 0.18));
      return Math.round(baseEvap * mulchFactor);
    },

    validateRegionPack(pack = DATA) {
      const errors = [];
      const species = pack.crops.filter((c) => c.slot_type !== "SYSTEM");
      if (species.length !== 47) errors.push(`Expected 47 species, found ${species.length}`);
      for (const c of species) {
        if (c.game_culinary_day > c.game_botanical_day) {
          errors.push(`${c.crop_id}: culinary day > botanical day`);
        }
        if (!c.item_tags || typeof c.item_tags.forageOnly !== "boolean") {
          errors.push(`${c.crop_id}: missing structured item_tags`);
        }
      }
      return { valid: errors.length === 0, speciesCount: species.length, errors };
    }
  };

  const DATA = {
    regionId: REGION_ID,
    regionName: "Midwest Suburban Backyard",
    schemaVersion: SCHEMA_VERSION,
    version: "6.2.0-c-spring-mvp",
    globalMinClayPct: 15,
    regionMeta: {
      climateLabel: "Midwest Four-Season Climate",
      clayBaselineRange: [28, 46],
      springFrostSafeDay: 6,
      hazards: ["HEAVY_CLAY_COMPACTION", "SPRING_FROST_RISK", "SPRING_WATERLOGGING", "SUMMER_HEAT_BOLT"]
    },
    starterLoadout: {
      unlocked_plant_ids: starterIds
    },
    discoveryConfig: {
      pityRollsThreshold: 4,
      dailyRollCap: 3,
      springPoolCount: realSpecies.filter((c) => c.discovery.seasons.includes("Spring") && c.discovery.min_year === 1).length
    },
    growthStages,
    stageActionMultipliers,
    guildRules,
    yardForagePool,
    crops,
    helpers
  };

  window.PURR_PLANT_REGIONS = window.PURR_PLANT_REGIONS || {};
  window.PURR_PLANT_REGIONS[REGION_ID] = DATA;
  window.PURR_PLANT_DATA = DATA;
})();
