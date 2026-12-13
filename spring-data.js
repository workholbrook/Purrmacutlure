// Purr-maculture v6.2.0-a-spring-mvp - Spring Season Story, Crew, Weather, Remnants & Items
// Zero em dashes, plain-language friendly, generalized Midwest suburban backyard setting
(function () {
  "use strict";

  window.PURR_SPRING_DATA = {
    version: "6.2.0-a-spring-mvp",
    schemaVersion: "6.2a",

    welcomeSplash: {
      badge: "Act I: Spring Wake-Up",
      title: "Purr-maculture: The Backyard Crew",
      subtitle: "A Midwest suburban yard, four clever cats, and living soil waiting to wake up.",
      premise: "The humans used to tend this backyard garden every spring, until glowing screens and AI gadgets took over their attention. Now it is up to Hope, Dora, Treegle, and Doc to rebuild the yard, feed the soil, and get the garden thriving again.",
      pacing_note: "Day 1 Goal: Check the East Porch Bird Feeder, rebuild the Cedar Compost Bin, and assemble the salvaged Cold Frame for early spring starts. Dry Kibble unlocks on Day 2, so finish Day 1 by serving Wet Food.",
      cta: "Start Hope's Day 1 Watch"
    },

    catmintBreezeEvent: {
      title: "Catmint Breeze on the Porch!",
      body: "As Hope clears the tall grass around the sunny yard edge, a sweet wave of backyard Catmint drifts past her whiskers. Hope gets Catmint Giggles (3 turns), and 1-year-old Dora bounds outside with tail up, ready to scout for salvaged Cold Frame parts and Compost slats!"
    },

    cats: [
      {
        cat_id: "CAT_HOPE",
        name: "Hope",
        age_years: 11,
        birthday_season: "Spring",
        role_title: "Porch Observer & Planner",
        domain: "plan",
        specialty_discount: 1,
        max_stamina: 12,
        unlocked_default: 1,
        sprite_key: "cat_hope",
        bio: "Calico matriarch who watches sun, rain, and birds from the porch before anyone digs."
      },
      {
        cat_id: "CAT_DORA",
        name: "Dora",
        age_years: 1,
        birthday_season: "Summer",
        role_title: "Nimble Scout & Planter",
        domain: "scout",
        specialty_discount: 1,
        max_stamina: 15,
        unlocked_default: 0,
        sprite_key: "cat_dora",
        bio: "Quick tuxedo explorer who squeezes under deck gaps to find seeds, herbs, and salvaged wood."
      },
      {
        cat_id: "CAT_TREEGLE",
        name: "Treegle",
        age_years: 2,
        birthday_season: "Autumn",
        role_title: "Builder, Mulch & Fire Pit",
        domain: "heavy",
        specialty_discount: 1,
        max_stamina: 16,
        unlocked_default: 0,
        sprite_key: "cat_treegle",
        bio: "White-booted ginger builder who hauls leaf mulch, fixes garden frames, and tends the Fire Pit."
      },
      {
        cat_id: "CAT_DOC",
        name: "Doc",
        age_years: 7,
        birthday_season: "Winter",
        role_title: "Soil Tester & Apothecary",
        domain: "soil",
        specialty_discount: 1,
        max_stamina: 15,
        unlocked_default: 0,
        sprite_key: "cat_doc",
        bio: "Wise brown tabby who reads soil health with his paws and brews soothing herbal teas."
      }
    ],

    // Progressive unlock cadence locked to Spring growth windows (US-3.7)
    // Plus semi-random per-bed clay floor ranges >= 15% global floor (US-3.12)
    plotDefinitions: [
      {
        plot_id: "PLOT_COLD_FRAME",
        name: "Day 1 Mini Sun-Box (Cold Frame)",
        location: "Cold_Frame",
        unlock_day: 1,
        primary_slots: 2,
        companion_slots: 2,
        initial_n: 44, initial_p: 42, initial_k: 42,
        initial_clay: 22, clay_floor_range: [15, 17],
        initial_water: 58, initial_om: 38,
        protects_frost: true,
        remnants: []
      },
      {
        plot_id: "PLOT_1",
        name: "Garden Bed 1: Sunny Legacy Bed",
        location: "Main_Bed",
        unlock_day: 2,
        primary_slots: 4,
        companion_slots: 2,
        initial_n: 36, initial_p: 38, initial_k: 36,
        initial_clay: 42, clay_floor_range: [22, 27],
        initial_water: 54, initial_om: 28,
        protects_frost: false,
        remnants: [
          { slot_index: 1, remnant_id: "REMNANT_CLOVER" },
          { slot_index: 2, remnant_id: "REMNANT_DANDELION" },
          { slot_index: 3, remnant_id: "REMNANT_CHARLIE" }
        ]
      },
      {
        plot_id: "PLOT_2",
        name: "Garden Bed 2: Heavy Clay Border",
        location: "Main_Bed",
        unlock_day: 7,
        primary_slots: 4,
        companion_slots: 2,
        initial_n: 30, initial_p: 34, initial_k: 34,
        initial_clay: 54, clay_floor_range: [30, 36],
        initial_water: 50, initial_om: 22,
        protects_frost: false,
        remnants: [
          { slot_index: 1, remnant_id: "REMNANT_DAIKON" },
          { slot_index: 2, remnant_id: "REMNANT_PLANTAIN" },
          { slot_index: 3, remnant_id: "REMNANT_CHARLIE" }
        ]
      },
      {
        plot_id: "PLOT_3",
        name: "Garden Bed 3: South Guild Bed",
        location: "Main_Bed",
        unlock_day: 9,
        primary_slots: 4,
        companion_slots: 2,
        initial_n: 32, initial_p: 36, initial_k: 32,
        initial_clay: 48, clay_floor_range: [26, 32],
        initial_water: 52, initial_om: 25,
        protects_frost: false,
        remnants: [
          { slot_index: 1, remnant_id: "REMNANT_CLOVER" },
          { slot_index: 2, remnant_id: "REMNANT_YARROW" },
          { slot_index: 3, remnant_id: "REMNANT_THISTLE" }
        ]
      }
    ],

    // US-3.10: Overwintered cover crops, beneficial herbs, and invasive weeds for Weed & Sort modal
    weedRemnantCatalog: {
      REMNANT_CLOVER: {
        id: "REMNANT_CLOVER",
        name: "Overwintered Red & White Clover",
        kind: "COVER_CROP",
        crop_id: "CROP_CLOVER",
        badge: "Helpful Cover Crop",
        speaker: "Doc",
        desc: "A surviving mat of last year's clover with tiny white nitrogen beads on its roots. Cutting it at the base (Chop & Drop) feeds leaf-food directly into the bed.",
        bestAction: "CHOP_DROP",
        saveItemId: "ITEM_CLOVER",
        saveQty: 2,
        compostSafe: true,
        chopBoost: { n: 12, p: 4, k: 4, clay: -3, om: 4, mulch: 1, taprootEvent: 0 }
      },
      REMNANT_DAIKON: {
        id: "REMNANT_DAIKON",
        name: "Frost-Softened Tillage Daikon",
        kind: "COVER_CROP",
        crop_id: "CROP_DAIKON",
        badge: "Clay-Breaking Cover Crop",
        speaker: "Doc",
        desc: "A thick white radish root that froze over winter and turned spongy inside the clay. Leaving the root in place (Chop & Drop) opens deep air tunnels for spring veggies.",
        bestAction: "CHOP_DROP",
        saveItemId: "ITEM_COMPOST_GREENS",
        saveQty: 2,
        compostSafe: true,
        chopBoost: { n: 8, p: 6, k: 8, clay: -5, om: 5, mulch: 1, taprootEvent: 1 }
      },
      REMNANT_DANDELION: {
        id: "REMNANT_DANDELION",
        name: "Wild Dandelion Rosette",
        kind: "BENEFICIAL_HERB",
        crop_id: "CROP_DANDELION",
        badge: "Beneficial Yard Herb",
        speaker: "Hope",
        desc: "Early spring dandelion leaves with a deep mineral-mining root. Save the leaves to your Stash for snacks and teas, or send them to the Compost Bin.",
        bestAction: "SAVE_ITEM",
        saveItemId: "ITEM_DANDELION",
        saveQty: 2,
        compostSafe: true,
        chopBoost: { n: 5, p: 4, k: 6, clay: -3, om: 3, mulch: 1, taprootEvent: 1 }
      },
      REMNANT_PLANTAIN: {
        id: "REMNANT_PLANTAIN",
        name: "Broadleaf Plantain Clump",
        kind: "BENEFICIAL_HERB",
        crop_id: "CROP_PLANTAIN",
        badge: "Beneficial Yard Herb",
        speaker: "Doc",
        desc: "Ribbed oval leaves growing right along the packed bed edge. Saving Plantain to Stash gives Doc key herbs for soothing tummy tea.",
        bestAction: "SAVE_ITEM",
        saveItemId: "ITEM_PLANTAIN",
        saveQty: 2,
        compostSafe: true,
        chopBoost: { n: 4, p: 3, k: 4, clay: -2, om: 3, mulch: 1, taprootEvent: 0 }
      },
      REMNANT_YARROW: {
        id: "REMNANT_YARROW",
        name: "Wild Yarrow Shoots",
        kind: "BENEFICIAL_HERB",
        crop_id: "CROP_YARROW",
        badge: "Native Beneficial Herb",
        speaker: "Doc",
        desc: "Soft feathery prairie leaves packed with natural calming oils. Save to Stash for Doc's Yarrow Calm Tea.",
        bestAction: "SAVE_ITEM",
        saveItemId: "ITEM_YARROW",
        saveQty: 2,
        compostSafe: true,
        chopBoost: { n: 5, p: 4, k: 5, clay: -2, om: 3, mulch: 1, taprootEvent: 0 }
      },
      REMNANT_CHARLIE: {
        id: "REMNANT_CHARLIE",
        name: "Creeping Charlie Runners",
        kind: "INVASIVE_WEED",
        crop_id: "CROP_CREEPING_CHARLIE",
        badge: "Invasive Spreader",
        speaker: "Treegle",
        desc: "Scalloped mint-scented vines rooting at every stem joint. Pull and discard it cleanly; tossing live runners into a cool compost pile lets them sprout right back inside your beds!",
        bestAction: "PULL_DISCARD",
        saveItemId: "ITEM_CREEPING_CHARLIE",
        saveQty: 1,
        compostSafe: false,
        compostWarnNote: "Careful! Live Creeping Charlie runners can survive a cool backyard compost pile and spread back into your beds. Pull and discard (or dry out completely) instead.",
        chopBoost: { n: 2, p: 1, k: 1, clay: 0, om: 1, mulch: 0, taprootEvent: 0 }
      },
      REMNANT_THISTLE: {
        id: "REMNANT_THISTLE",
        name: "Prickly Edge Thistle",
        kind: "INVASIVE_WEED",
        crop_id: null,
        badge: "Nuisance Weed",
        speaker: "Treegle",
        desc: "Spiky leftover weeds crowding the sunny corner. Pull and discard cleanly before they set windblown seeds or poke paws.",
        bestAction: "PULL_DISCARD",
        saveItemId: "ITEM_COMPOST_GREENS",
        saveQty: 1,
        compostSafe: false,
        compostWarnNote: "Thistle roots and seed heads survive cool backyard compost piles. Pulling and discarding keeps your compost clean.",
        chopBoost: { n: 2, p: 1, k: 1, clay: 0, om: 1, mulch: 0, taprootEvent: 0 }
      }
    },

    // US-2.3: Anti-grind XP thresholds & Spring-gated skills (Level 3-4 max in Spring, 0 Mastered in Spring)
    xpConfig: {
      // Natural pacing: 14-day Spring lands cleanly at ~340-410 XP (Level 3-4) with zero Summer Day 1 jump
      levelThresholds: [0, 0, 110, 240, 390, 580, 820, 1100, 1450, 1850, 2300],
      springMaxLevel: 4,
      actionXp: {
        routine: 2,
        soil_test: 2,
        weed_sort: 3,
        plant: 3,
        mulch: 3,
        compost_set: 4,
        biochar_step: 3,
        biochar_quench: 6,
        chop_drop: 5,
        harvest: 5,
        discovery: 8,
        story_gate: 8
      }
    },

    // Only 2 skills can reach UNLOCKED (and at most LEARNING) in Spring; 0 reach MASTERED in Spring
    skillCatalog: [
      {
        skill_id: "SKILL_ROOT_HANDLING",
        name: "Gentle Root Handling",
        bucket: "Observation & Foundation",
        min_level: 2,
        min_season: "Spring",
        spring_max_status: "LEARNING",
        xp_to_learning: 30,
        xp_to_mastered: 120,
        desc: "Boosts transplant survival (+10%) and eases root shock when moving young starts."
      },
      {
        skill_id: "SKILL_TAPROOT_SPADE",
        name: "Soil Prep & Taproot Care",
        bucket: "Observation & Foundation",
        min_level: 3,
        min_season: "Spring",
        spring_max_status: "LEARNING",
        xp_to_learning: 35,
        xp_to_mastered: 140,
        desc: "Improves clay loosening from cover crops and boosts taproot survival (+10%)."
      },
      {
        skill_id: "SKILL_HARDENING_OFF",
        name: "Sun & Wind Hardening",
        bucket: "Energy, Water & Yield",
        min_level: 4,
        min_season: "Summer",
        spring_max_status: "LOCKED",
        xp_to_learning: 80,
        xp_to_mastered: 200,
        desc: "Unlocks in Summer. Protects outdoor starts from hot sun and gusty winds."
      },
      {
        skill_id: "SKILL_COMPOST_TEA_DIP",
        name: "Root Compost Tea Dip",
        bucket: "Guilds, Edges & Feedback",
        min_level: 5,
        min_season: "Summer",
        spring_max_status: "LOCKED",
        xp_to_learning: 90,
        xp_to_mastered: 220,
        desc: "Unlocks in Summer. Coats roots with living microbes during planting and amending."
      },
      {
        skill_id: "SKILL_SAPLING_CARE",
        name: "Orchard & Sapling Care",
        bucket: "Systems Mastery & Resilience",
        min_level: 6,
        min_season: "Autumn",
        spring_max_status: "LOCKED",
        xp_to_learning: 100,
        xp_to_mastered: 250,
        desc: "Unlocks in Autumn / Year 2. Supports fruit trees, berry shrubs, and perennial guilds."
      }
    ],

    weatherPool: [
      {
        id: "WX_CHICKADEE_FROST",
        weather_key: "FROST_RISK",
        bird: "Black-Capped Chickadee",
        headline: "40F · Crisp Early Frost Risk",
        detail: "Chickadee chirps at the feeder: Chilly overnight air! Keep warm veggies inside the Cold Frame and plant hardy Clover, Kale, or Daikon outdoors.",
        sun: 6.5, rain: 4, earlySpringPreferred: true
      },
      {
        id: "WX_BLACKBIRD_MIST",
        weather_key: "CLOUDY_MIST",
        bird: "Red-Winged Blackbird",
        headline: "52F · Cool Spring Mist",
        detail: "Red-Winged Blackbird trills: Gentle mist keeps topsoil damp and makes transplanting starts much easier today.",
        sun: 5.5, rain: 14, earlySpringPreferred: true
      },
      {
        id: "WX_ROBIN_SUN",
        weather_key: "MILD_SUN",
        bird: "American Robin",
        headline: "64F · Mild Sunny Morning",
        detail: "Robin hops along the porch rail: Earthworms are active near the surface. Great morning for soil testing and sowing guilds!",
        sun: 8.0, rain: 0, earlySpringPreferred: false
      },
      {
        id: "WX_JAY_BREEZE",
        weather_key: "WINDY_DRY",
        bird: "Blue Jay",
        headline: "68F · Brisk Drying Breeze",
        detail: "Blue Jay calls from the oak branch: Dry afternoon wind ahead! Beds covered with leaf mulch or chop-and-drop will hold far more water.",
        sun: 8.5, rain: 0, earlySpringPreferred: false
      },
      {
        id: "WX_DOVE_WARM",
        weather_key: "HEATWAVE_85F",
        bird: "Mourning Dove",
        headline: "82F · Warm Sunburst Afternoon",
        detail: "Mourning Dove coos on the eaves: Hot sun ahead! Bare soil will dry out fast unless you layer dry leaves as mulch.",
        sun: 9.5, rain: 0, earlySpringPreferred: false
      }
    ],

    // Core inventory items with structured attribute tags (US-3.5)
    // Additional plant items from plants-midwest-6a.js are auto-registered on boot so nothing is dropped.
    items: [
      { item_id: "ITEM_LEAVES", name: "Dry Leaves", category: "Supply", qty: 5, sprite_key: "item_leaves",
        tags: { wild: true, cultivated: false, forageOnly: false, compostBrown: true, mulchSource: true },
        desc: "Carbon-rich Browns for Compost, Bed Mulch (+1 in), and Fire Pit fuel." },
      { item_id: "ITEM_COMPOST", name: "Rich Compost", category: "Amendment", qty: 1, sprite_key: "item_compost",
        tags: { wild: false, cultivated: true, forageOnly: false },
        desc: "Living humus that feeds N-P-K and slowly builds Organic Matter." },
      { item_id: "ITEM_BIOCHAR", name: "Charged Biochar", category: "Amendment", qty: 0, sprite_key: "item_biochar",
        tags: { wild: false, cultivated: true, forageOnly: false },
        desc: "Porous charcoal sponge that holds water and nutrients in clay soil." },
      { item_id: "ITEM_WOOD_ASH", name: "Clean Wood Ash", category: "Amendment", qty: 0, sprite_key: "item_wood_ash",
        tags: { wild: false, cultivated: true, forageOnly: false },
        desc: "Mineral-rich ash adding Potassium (K) and helping loosen tight clay." },
      { item_id: "ITEM_COMPOST_GREENS", name: "Fresh Compost Greens", category: "Supply", qty: 1, sprite_key: "item_clover",
        tags: { wild: true, cultivated: true, forageOnly: false, compostGreen: true },
        desc: "Nitrogen-rich green scraps ready to pair with Dry Leaves in the Compost Bin." },
      { item_id: "ITEM_HARDWOOD_TWIGS", name: "Hardwood Twigs", category: "Supply", qty: 2, sprite_key: "item_leaves",
        tags: { wild: true, cultivated: false, forageOnly: false, compostBrown: true },
        desc: "Dry woody kindling ideal for starting Fire Pit Biochar batches." },
      { item_id: "ITEM_COLD_FRAME_PARTS", name: "Cold Frame Sash & Boards", category: "Salvage", qty: 0, sprite_key: "item_cedar",
        tags: { wild: false, cultivated: true, forageOnly: false },
        desc: "Salvaged glass lid and cedar frame pieces to build the Day 1 Cold Frame." },
      { item_id: "ITEM_YARROW_TEA", name: "Yarrow Calm Tea", category: "Remedy", qty: 1, sprite_key: "item_tea",
        tags: { wild: true, cultivated: false, forageOnly: false },
        desc: "Instantly clears Catmint Giggles and restores +2 stamina." },
      { item_id: "ITEM_PLANTAIN_TEA", name: "Plantain Tummy Tea", category: "Remedy", qty: 0, sprite_key: "item_tea",
        tags: { wild: true, cultivated: false, forageOnly: false },
        desc: "Instantly cures Dora's upset tummy and restores +2 stamina." },

      // Day 1 Starter Seeds & Herbs
      { item_id: "ITEM_CLOVER_SEED", name: "Clover Seeds", category: "Seed", qty: 3, sprite_key: "crop_clover",
        tags: { cultivated: true, wild: true, forageOnly: false }, desc: "Early-spring nitrogen fixer and soil builder." },
      { item_id: "ITEM_DAIKON_SEED", name: "Daikon Seeds", category: "Seed", qty: 2, sprite_key: "crop_daikon",
        tags: { cultivated: true, wild: false, forageOnly: false }, desc: "Deep taproot radish that drills through packed clay." },
      { item_id: "ITEM_KALE_SEED", name: "Kale Seeds", category: "Seed", qty: 2, sprite_key: "crop_kale",
        tags: { cultivated: true, wild: false, forageOnly: false }, desc: "Frost-hardy leafy green for Early Spring and Cold Frame." },
      { item_id: "ITEM_TOMATO_SEED", name: "Tomato Seeds", category: "Seed", qty: 2, sprite_key: "crop_tomato",
        tags: { cultivated: true, wild: false, forageOnly: false }, desc: "Warm fruiting crop (Cold Frame early, outdoors Day 6+)." },
      { item_id: "ITEM_LUFFA_SEED", name: "Luffa Seeds", category: "Seed", qty: 1, sprite_key: "crop_luffa",
        tags: { cultivated: true, wild: false, forageOnly: false }, desc: "Warm climbing gourd (outdoors Day 6+)." },
      { item_id: "ITEM_NASTURTIUM_SEED", name: "Nasturtium Seeds", category: "Seed", qty: 2, sprite_key: "crop_nasturtium",
        tags: { cultivated: true, wild: false, forageOnly: false }, desc: "Decoy companion flower shielding veggies from pests." },
      { item_id: "ITEM_CATMINT_SEED", name: "Catmint Seeds", category: "Seed", qty: 1, sprite_key: "crop_catmint",
        tags: { cultivated: true, wild: true, forageOnly: false }, desc: "Perennial bee-friendly herb loved by cats." },

      // Core Foraged Herbs & Produce
      { item_id: "ITEM_CLOVER", name: "Red & White Clover", category: "Herb", qty: 2, sprite_key: "crop_clover",
        tags: { cultivated: true, wild: true, forageOnly: false, compostGreen: true, catSnack: true, snackStamina: 2 },
        desc: "Nitrogen-rich greens for Compost or a quick +2 stamina nibble." },
      { item_id: "ITEM_DANDELION", name: "Dandelion Greens", category: "Yard Herb", qty: 1, sprite_key: "crop_dandelion",
        tags: { cultivated: false, wild: true, forageOnly: true, compostGreen: true, catSnack: true, snackStamina: 2 },
        desc: "Foraged wild herb for Compost Greens or +2 stamina snack." },
      { item_id: "ITEM_PLANTAIN", name: "Broadleaf Plantain", category: "Yard Herb", qty: 1, sprite_key: "crop_plantain",
        tags: { cultivated: false, wild: true, forageOnly: true, compostGreen: true },
        desc: "Soothing wild path-edge herb used to brew Plantain Tummy Tea." },
      { item_id: "ITEM_YARROW", name: "Wild Yarrow", category: "Yard Herb", qty: 1, sprite_key: "crop_yarrow",
        tags: { cultivated: false, wild: true, forageOnly: true, compostGreen: true },
        desc: "Prairie wild herb used to brew Yarrow Calm Tea." },
      { item_id: "ITEM_CHICKWEED", name: "Chickweed", category: "Yard Herb", qty: 0, sprite_key: "crop_chickweed",
        tags: { cultivated: false, wild: true, forageOnly: true, compostGreen: true, catSnack: true, snackStamina: 2 },
        desc: "Tender cool-spring wild yard herb." },
      { item_id: "ITEM_CREEPING_CHARLIE", name: "Creeping Charlie", category: "Yard Herb", qty: 0, sprite_key: "crop_creeping_charlie",
        tags: { cultivated: false, wild: true, forageOnly: true, invasive: true },
        desc: "Aggressive lawn mint runner. Dry thoroughly before discarding." },
      { item_id: "ITEM_TOMATO", name: "Cherry Tomatoes", category: "Produce", qty: 0, sprite_key: "crop_tomato",
        tags: { cultivated: true, wild: false, forageOnly: false, catSnack: true, snackStamina: 3 },
        desc: "Sun-warmed cherry tomatoes (+3 stamina snack)." },
      { item_id: "ITEM_KALE", name: "Frost Kale Leaves", category: "Produce", qty: 0, sprite_key: "crop_kale",
        tags: { cultivated: true, wild: false, forageOnly: false, compostGreen: true, catSnack: true, snackStamina: 2 },
        desc: "Crisp cool-season greens (+2 stamina snack or compost Greens)." },
      { item_id: "ITEM_DAIKON", name: "Daikon Radish", category: "Produce", qty: 0, sprite_key: "crop_daikon",
        tags: { cultivated: true, wild: false, forageOnly: false, compostGreen: true, catSnack: true, snackStamina: 2 },
        desc: "Deep clay-breaking root (+2 stamina snack)." }
    ],

    // 14-day Spring morning headlines & tips
    dayBeats: {
      1: { title: "Day 1: Wake Up the Porch & Cold Frame", tip: "Check the Bird Feeder, clear the yard edge, rebuild the Cedar Compost Bin, and build the Cold Frame for early starts." },
      2: { title: "Day 2: Garden Bed 1 Opens (Early Spring)", tip: "Dry Kibble is now available! Inspect and sort overwintered plants in Bed 1 before planting cool-spring soil builders." },
      3: { title: "Day 3: Watch Water & Sun Patterns", tip: "Hope studies rainwater flow from the eaves while Treegle eyes the overgrown Fire Pit stones." },
      4: { title: "Day 4: Clear the Fire Pit & Tame Edge Weeds", tip: "Clear the Fire Pit so Biochar can start on Day 5, and keep Creeping Charlie out of cool compost." },
      5: { title: "Day 5: Last Chilly Day Before Frost Clears", tip: "Chop & Drop mature early cover crops and prep Bed 1 soil. Warm-season planting opens outdoors tomorrow!" },
      6: { title: "Day 6: Spring Frost Window Clears!", tip: "Warm-season veggies (Tomato, Beans, Squash, Luffa) are now in their Ideal Window outdoors. Watch your 1-to-4 action Biochar window!" },
      7: { title: "Day 7: Garden Bed 2 Unlocks!", tip: "Bed 2 opens with heavy Midwest clay and overwintered Daikon. Sort its remnants and test its soil with Doc." },
      8: { title: "Day 8: Mulch Against Drying Winds", tip: "Bare soil loses moisture fast. Layer Dry Leaves (+1 in mulch) or Chop & Drop to protect water levels." },
      9: { title: "Day 9: Garden Bed 3 Unlocks!", tip: "Your final Spring outdoor bed opens with 5 nights left in Spring. Plant quick warm crops and helper flowers!" },
      10: { title: "Day 10: Dead Hedge Pollinators", tip: "Mason bees and beneficial bugs are humming along the sunny border. Pair helper flowers with your veggies." },
      11: { title: "Day 11: Check Harvest Regrowth & Nutrients", tip: "Healthy, hydrated beds bounce back on a 1-day harvest cooldown instead of 2 days." },
      12: { title: "Day 12: Seed Saving & Rotation", tip: "Wait for full Botanical maturity on a few crops so you save free seed packets for Summer." },
      13: { title: "Day 13: Slim Kibble Day (1/1 Cap)", tip: "The humans got absorbed in screens again and left only 1 Dry Kibble scoop today. Lean on garden snacks and cat specialties!" },
      14: { title: "Day 14: Final Day of Spring", tip: "Wrap up Spring harvests, apply mulch ahead of Summer heat, and prepare for your Season Transition!" }
    },

    // All 8 Spring decision forks aligned to Days 1/2/7/9 plots (zero em dashes, plain language)
    decisionGates: {
      DORA_RISKY_FIND: {
        gate_id: "DORA_RISKY_FIND",
        day: 2,
        speaker_cat_id: "CAT_DORA",
        req_cat_id: "CAT_DORA",
        badge: "Dora's Scout Arc: Fork 1",
        title: "Curious Nibbles Near the Old Compost Edge",
        prompt: "While exploring behind the porch steps, Dora spots fuzzy sprouting shoots with a sharp peppery smell. Should she nibble one right away or pause to ask Doc first?",
        choices: [
          {
            choice_id: "DORA_TASTE",
            label: "Nibble First, Ask Later",
            sublabel: "Fast find (+2 Clover Seeds, +1 Dry Leaves), but gives Dora an upset tummy (+1 energy cost until cured with Plantain Tea)",
            cat_id: "CAT_DORA",
            stamina_delta: -1,
            set_flag: "DORA_TUMMY_UPSET",
            give_items: { ITEM_CLOVER_SEED: 2, ITEM_LEAVES: 1 },
            outcome: "Dora takes a bold chomp and uncovers tucked-away Clover seeds, though her stomach rumbles (+1 action energy cost until Doc brews Plantain Tummy Tea)."
          },
          {
            choice_id: "DORA_ASK_DOC",
            label: "Watch Before You Dig: Bring a Leaf to Doc",
            sublabel: "Safe choice (+2 Broadleaf Plantain, +2 Daikon Seeds, no upset tummy)",
            cat_id: "CAT_DORA",
            stamina_delta: -1,
            give_items: { ITEM_PLANTAIN: 2, ITEM_DAIKON_SEED: 2 },
            outcome: "Doc sniffs the leaf and warns Dora it is bitter ornamental ivy. On the walk back, they spot fresh Plantain and a dry packet of Daikon seeds."
          }
        ]
      },
      HOPE_PATTERN_D3: {
        gate_id: "HOPE_PATTERN_D3",
        day: 3,
        speaker_cat_id: "CAT_HOPE",
        req_cat_id: "CAT_HOPE",
        badge: "Hope's Systems Arc: Fork 1",
        title: "Sun-Puddles & Eaves Runoff Pattern",
        prompt: "From the porch rail, Hope watches morning dew drip off the gutter toward the garden slope while warm sun hits the Cold Frame. How should she map today's energy flow?",
        choices: [
          {
            choice_id: "HOPE_SWALE_ROUTE",
            label: "Catch & Store Water: Scratch a shallow drip furrow",
            sublabel: "+14 Soil Water across all unlocked beds and +2 Dry Leaves",
            cat_id: "CAT_HOPE",
            stamina_delta: -2,
            plot_water_delta: 14,
            give_items: { ITEM_LEAVES: 2 },
            outcome: "Hope guides Treegle to scratch a gentle rainwater furrow from the eaves, soaking +14% moisture evenly into every unlocked bed."
          },
          {
            choice_id: "HOPE_SUN_MAP",
            label: "Microclimate Sun-Map: Log warm garden pockets",
            sublabel: "+2 Kale Seeds, +2 Nasturtium Seeds, and +2 stamina inspiration for Hope",
            cat_id: "CAT_HOPE",
            stamina_delta: 2,
            give_items: { ITEM_KALE_SEED: 2, ITEM_NASTURTIUM_SEED: 2 },
            outcome: "By napping in three sunny spots across the yard, Hope maps the warmest microclimates and uncovers seed packets under the porch bench."
          }
        ]
      },
      TREEGLE_CHARLIE_CLASH: {
        gate_id: "TREEGLE_CHARLIE_CLASH",
        day: 4,
        speaker_cat_id: "CAT_TREEGLE",
        req_cat_id: "CAT_TREEGLE",
        req_plot_id: "PLOT_1",
        badge: "Treegle's Builder Arc: Fork 1",
        title: "Creeping Charlie Mat at Bed 1 Edge",
        prompt: "Scalloped Creeping Charlie vines are creeping along the damp edge of Bed 1. Should Treegle claw them out fast, or smother them under a thick blanket of Dry Leaves?",
        choices: [
          {
            choice_id: "TREEGLE_RIP_CHARLIE",
            label: "Brute-Force Claw Rip: Pull runners fast",
            sublabel: "Clears fast (+2 Creeping Charlie), but packs wet clay tighter (+6% Clay on Bed 1)",
            cat_id: "CAT_TREEGLE",
            stamina_delta: -2,
            target_plot: "PLOT_1",
            plot_clay_delta: 6,
            plot_compaction_event: 1,
            give_items: { ITEM_CREEPING_CHARLIE: 2 },
            outcome: "Treegle rips out a mound of runners, though digging wet clay packs Bed 1 tighter (+6% Clay)."
          },
          {
            choice_id: "TREEGLE_SHEET_MULCH",
            label: "Smother-Layering (Sheet Mulch): Cover with Dry Leaves",
            sublabel: "Uses -1 Dry Leaves, adds +1 in mulch to Bed 1, softens clay (-5% Clay, +6 N, +2 Clover Seeds)",
            cat_id: "CAT_TREEGLE",
            stamina_delta: -2,
            item_costs: { ITEM_LEAVES: 1 },
            target_plot: "PLOT_1",
            plot_clay_delta: -5,
            plot_n_delta: 6,
            plot_mulch_delta: 1,
            give_items: { ITEM_CLOVER_SEED: 2 },
            outcome: "Treegle blankets the edge in thick Dry Leaves (-1 Dry Leaves), blocking light from the vines while worms soften Bed 1 (-5% Clay, +1 in mulch)!"
          }
        ]
      },
      DOC_SOIL_RX_D5: {
        gate_id: "DOC_SOIL_RX_D5",
        day: 5,
        speaker_cat_id: "CAT_DOC",
        req_cat_id: "CAT_DOC",
        req_plot_id: "PLOT_1",
        badge: "Doc's Soil Arc: Fork 1",
        title: "Midwest Heavy Clay Prescription",
        prompt: "Doc presses a tabby paw into Bed 1's dense subsoil. Packed Midwest clay holds hidden minerals but traps roots without air pockets. How should we open it up?",
        choices: [
          {
            choice_id: "DOC_TAPROOT_RX",
            label: "Living Taproots: Sow Daikon & Clover helpers",
            sublabel: "+2 Daikon Seeds, +2 Clover Seeds, and +6 P/K on Bed 1",
            cat_id: "CAT_DOC",
            stamina_delta: -1,
            target_plot: "PLOT_1",
            plot_p_delta: 6,
            plot_k_delta: 6,
            give_items: { ITEM_DAIKON_SEED: 2, ITEM_CLOVER_SEED: 2 },
            outcome: "Doc prescribes deep taproots and clover to drill natural air channels through clay without heavy digging."
          },
          {
            choice_id: "DOC_MINERAL_RX",
            label: "Mineral Top-Dress: Dust Bed 1 with Wood Ash",
            sublabel: "Immediate clay relief on Bed 1 (-6% Clay, +10 K, +1 Clean Wood Ash)",
            cat_id: "CAT_DOC",
            stamina_delta: -2,
            target_plot: "PLOT_1",
            plot_clay_delta: -6,
            plot_k_delta: 10,
            give_items: { ITEM_WOOD_ASH: 1 },
            outcome: "Minerals in clean wood ash help sticky clay particles clump into crumbly soil (-6% Clay on Bed 1)."
          }
        ]
      },
      TREEGLE_CHAR_D6: {
        gate_id: "TREEGLE_CHAR_D6",
        day: 6,
        speaker_cat_id: "CAT_TREEGLE",
        req_cat_id: "CAT_TREEGLE",
        badge: "Treegle's Builder Arc: Fork 2",
        title: "Charging Fresh Fire-Pit Biochar",
        prompt: "Treegle and Doc inspect glowing embers in the backyard fire pit. Raw charcoal acts like a dry sponge until soaked with living nutrients. How should we quench today's burn?",
        choices: [
          {
            choice_id: "TREEGLE_TEA_QUENCH",
            label: "Living Charge: Quench with compost tea crumbs",
            sublabel: "+2 Charged Biochar and +6 N / +5 P across all unlocked beds",
            cat_id: "CAT_TREEGLE",
            stamina_delta: -2,
            plot_n_delta: 6,
            plot_p_delta: 5,
            give_items: { ITEM_BIOCHAR: 2 },
            outcome: "Steam rises as helpful soil microbes fill the charcoal pores, creating 2 Charged Biochar ready to lock water and nutrients into any bed."
          },
          {
            choice_id: "TREEGLE_ASH_QUENCH",
            label: "Cool Mist & Ash Sift: Save extra Potassium Ash",
            sublabel: "+1 Charged Biochar, +2 Clean Wood Ash, and -4% Clay across unlocked beds",
            cat_id: "CAT_TREEGLE",
            stamina_delta: -2,
            plot_clay_delta: -4,
            give_items: { ITEM_BIOCHAR: 1, ITEM_WOOD_ASH: 2 },
            outcome: "Careful sifting yields mineral-rich Wood Ash alongside Charged Biochar to help loosen tight clay."
          }
        ]
      },
      HOPE_GUILD_D9: {
        gate_id: "HOPE_GUILD_D9",
        day: 9,
        speaker_cat_id: "CAT_HOPE",
        req_cat_id: "CAT_HOPE",
        badge: "Hope's Systems Arc: Fork 2",
        title: "Catmint Corner & Pollinator Border",
        prompt: "Warm mid-spring sun has the porch Catmint humming with native bumblebees and tempting the crew into afternoon flops. How should Hope organize the border?",
        choices: [
          {
            choice_id: "HOPE_GUILD_INTERPLANT",
            label: "Build a Plant Team (Guild): Pair helper flowers",
            sublabel: "+2 Nasturtium Seeds, +2 Catmint Seeds, and +6 N/P/K across unlocked beds",
            cat_id: "CAT_HOPE",
            stamina_delta: -2,
            plot_n_delta: 6,
            plot_p_delta: 6,
            plot_k_delta: 6,
            give_items: { ITEM_NASTURTIUM_SEED: 2, ITEM_CATMINT_SEED: 2 },
            outcome: "Weaving bright helper flowers around your vegetable beds brings steady bees and pest protection to every unlocked plot."
          },
          {
            choice_id: "HOPE_HARVEST_MINT",
            label: "Trim & Bundle: Stock Doc's apothecary basket",
            sublabel: "+2 Catmint, +2 Wild Yarrow, and +1 Yarrow Calm Tea",
            cat_id: "CAT_HOPE",
            stamina_delta: -1,
            give_items: { ITEM_YARROW: 2, ITEM_YARROW_TEA: 1, ITEM_CLOVER: 2 },
            outcome: "Hope neatly trims back the vigorous border sprigs before anyone naps on them, stocking Doc's tea shelf."
          }
        ]
      },
      DORA_HEDGE_FIND_D10: {
        gate_id: "DORA_HEDGE_FIND_D10",
        day: 10,
        speaker_cat_id: "CAT_DORA",
        req_cat_id: "CAT_DORA",
        badge: "Dora's Scout Arc: Fork 2",
        title: "Hollow Log & Native Mason Bees",
        prompt: "Inside a weathered cedar log along the brushy yard edge, Dora spots shiny blue-black native mason bees carrying yellow pollen into tiny wood tunnels.",
        choices: [
          {
            choice_id: "DORA_BEE_SANCTUARY",
            label: "Protect Wild Edges: Guard the Mason Bee log",
            sublabel: "+8 P and +8 K pollination boost on all beds plus +2 Luffa Seeds",
            cat_id: "CAT_DORA",
            stamina_delta: -1,
            plot_p_delta: 8,
            plot_k_delta: 8,
            give_items: { ITEM_LUFFA_SEED: 2, ITEM_TOMATO_SEED: 1 },
            outcome: "Dora marks the dead-hedge bee hotel! Gentle orchard mason bees supercharge blossoms across your warm crops."
          },
          {
            choice_id: "DORA_BARK_SALVAGE",
            label: "Gather Leaf Mold: Scoop rich forest floor mulch",
            sublabel: "+4 Dry Leaves and +2 Rich Compost",
            cat_id: "CAT_DORA",
            stamina_delta: -2,
            give_items: { ITEM_LEAVES: 4, ITEM_COMPOST: 2 },
            outcome: "Leaving the bee tunnels safe, Dora scoops dark fungal leaf mold from under the edge brush to feed the beds."
          }
        ]
      },
      DOC_APOTHECARY_D11: {
        gate_id: "DOC_APOTHECARY_D11",
        day: 11,
        speaker_cat_id: "CAT_DOC",
        req_cat_id: "CAT_DOC",
        badge: "Doc's Apothecary Arc: Fork 2",
        title: "Screen Door Aroma & The Distracted Humans",
        prompt: "Inside the house, glowing screens flicker behind the blinds while the afternoon kibble bowl sits low. Doc sets a fresh bundle of herbs by the porch screen.",
        choices: [
          {
            choice_id: "DOC_PORCH_STEAM",
            label: "Aromatic Herb Breeze: Waft Yarrow & Tomato scent inside",
            sublabel: "Gently nudges a human outside! +1 Extra Dry Kibble charge today and +2 Cherry Tomatoes",
            cat_id: "CAT_DOC",
            stamina_delta: -1,
            bonus_kibble: 1,
            give_items: { ITEM_TOMATO: 2 },
            outcome: "A warm breeze carries Yarrow and garden tomato scent through the screen. A human steps out blinking in the sun, refills the kibble bowl (+1 Kibble!), and smiles at the thriving beds."
          },
          {
            choice_id: "DOC_CREW_TONIC",
            label: "Brew Crew Tonics: Prep for late-Spring harvests",
            sublabel: "+2 Yarrow Calm Tea, +2 Plantain Tummy Tea, and +2 stamina for Doc",
            cat_id: "CAT_DOC",
            stamina_delta: 2,
            give_items: { ITEM_YARROW_TEA: 2, ITEM_PLANTAIN_TEA: 2 },
            outcome: "Doc bottles four batches of soothing herbal tea so the whole crew stays sharp through the rest of Spring."
          }
        ]
      }
    }
  };
})();