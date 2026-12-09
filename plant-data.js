// Purr-maculture v5.5.0-spring-mvp — Static Botanical, Growth Stage & Forage Data
window.PURR_PLANT_DATA = {
  version: "5.5.0-spring-mvp",

  growthStages: [
    { stage: 0, code: "SEED", label: "Seed", icon: "🌰", desc: "Germinating beneath soil warmth. Early Biochar & Compost maximize root establishment." },
    { stage: 1, code: "SPROUT", label: "Sprout", icon: "🌱", desc: "First true leaves emerging. Needs steady moisture and gentle microbial nutrition." },
    { stage: 2, code: "GROWING", label: "Growing", icon: "🌿", desc: "Active stem & foliage expansion. Dynamic accumulators and fixers build biomass." },
    { stage: 3, code: "FLOWERING", label: "Flowering / Fruiting", icon: "🌼", desc: "Blossoms setting fruit & seed. Watering now boosts final harvest yield!" },
    { stage: 4, code: "READY", label: "Ready to Harvest", icon: "🧺", desc: "Peak maturity reached! Harvest now for produce and saved seeds." }
  ],

  stageActionMultipliers: {
    water: {
      0: { water: 26, yieldBonus: 0, note: "Gently moistens seedbed for even germination without washing seeds away." },
      1: { water: 28, yieldBonus: 0, note: "Supports tender sprout root hairs as they anchor into topsoil." },
      2: { water: 28, yieldBonus: 0, note: "Fuels steady leaf transpiration and photosynthesis." },
      3: { water: 30, yieldBonus: 1, note: "Flowering/Fruiting hydration surge! Plumps developing fruit/seeds (+1 bonus harvest yield)." },
      4: { water: 20, yieldBonus: 0, note: "Keeps mature crop crisp until harvested." }
    },
    compost: {
      0: { n: 18, p: 14, k: 14, clay: -8, note: "Early Seedbed Compost (1.5x): Inoculates the root zone with beneficial microbes before taproots dive." },
      1: { n: 16, p: 12, k: 12, clay: -7, note: "Sprout Top-Dress (1.35x): Feeds active feeder roots during rapid early establishment." },
      2: { n: 12, p: 10, k: 10, clay: -5, note: "Mid-Growth Side-Dress (1.0x): Sustains leafy canopy growth and moisture retention." },
      3: { n: 9, p: 8, k: 8, clay: -4, note: "Late-Stage Mulch Layer (0.75x): Buffers soil temperature and prevents surface crusting during fruiting." },
      4: { n: 8, p: 6, k: 6, clay: -4, note: "Preps bed biology for the next succession crop." }
    },
    biochar: {
      0: { n: 12, p: 12, k: 16, clay: -12, water: 10, note: "Prime Seedbed Biochar (1.5x): Porous carbon sponge locks nutrients & water right where new roots form!" },
      1: { n: 10, p: 10, k: 14, clay: -10, water: 8, note: "Early Root-Zone Biochar (1.25x): Creates permanent fungal & bacterial housing around young roots." },
      2: { n: 8, p: 8, k: 12, clay: -8, water: 6, note: "Side-Dressed Biochar (1.0x): Reduces nutrient leaching during spring rains." },
      3: { n: 6, p: 6, k: 10, clay: -6, water: 5, note: "Surface Biochar Buffer (0.75x): Holds moisture through warm afternoons." },
      4: { n: 6, p: 6, k: 8, clay: -6, water: 4, note: "Conditions soil carbon ahead of harvest." }
    },
    chop_drop: {
      0: { n: 4, p: 2, k: 3, clay: -2, note: "Early Seedbed Mulch: Minimal above-ground biomass yet, returning a light protective mulch." },
      1: { n: 8, p: 5, k: 6, clay: -4, note: "Young Sprout Chop & Drop: Tender green shoots break down rapidly into available nitrogen." },
      2: { n: 14, p: 8, k: 12, clay: -7, note: "Lush Vegetative Chop & Drop: Sacrifices foliage to feed earthworms and leave root channels intact!" },
      3: { n: 18, p: 12, k: 16, clay: -9, note: "Peak Biomass Chop & Drop: Maximum green-manure pulse! Deep roots decompose in place to aerate clay." },
      4: { n: 16, p: 10, k: 14, clay: -8, note: "Full-Canopy Chop & Drop: Returns entire mature plant mass directly back into living topsoil." }
    }
  },

  crops: [
    {
      crop_id: "CROP_EMPTY",
      label: "Empty",
      name: "Cleared Soil Bed",
      family: "None",
      category: "Open",
      role: "Ready for planting",
      mature_days: 0,
      perennial: 0,
      need_n: 0, need_p: 0, need_k: 0, max_clay: 100, need_water: 0,
      n_delta: 0, p_delta: 0, k_delta: 0,
      seed_item_id: null,
      yield_item_id: null,
      yield_qty: 0,
      sprite_key: "crop_empty",
      edu_note: "Open living soil. Rotate plant families to prevent pest buildup and balance N-P-K."
    },
    {
      crop_id: "CROP_WEEDY",
      label: "Weeds",
      name: "Overgrown Legacy Weeds",
      family: "Mixed",
      category: "Wild Cover",
      role: "Wild Pioneer Cover",
      mature_days: 0,
      perennial: 0,
      need_n: 0, need_p: 0, need_k: 0, max_clay: 100, need_water: 0,
      n_delta: 0, p_delta: 0, k_delta: 0,
      seed_item_id: null,
      yield_item_id: "ITEM_CLOVER",
      yield_qty: 1,
      sprite_key: "crop_weedy",
      edu_note: "Chop & Drop cuts weeds at the crown so roots rot into humus; Rip Out disturbs clay structure."
    },
    {
      crop_id: "CROP_TOMATO",
      label: "Tomato",
      name: "Cherry Tomato",
      family: "Solanaceae",
      category: "Fruiting",
      role: "Heavy Feeder",
      mature_days: 3,
      perennial: 0,
      need_n: 55, need_p: 50, need_k: 55, max_clay: 38, need_water: 55,
      n_delta: -14, p_delta: -10, k_delta: -12,
      seed_item_id: "ITEM_TOMATO_SEED",
      yield_item_id: "ITEM_TOMATO",
      yield_qty: 3,
      sprite_key: "crop_tomato",
      edu_note: "Heavy nightshade feeder. Thrives after nitrogen-fixing clover and rich compost."
    },
    {
      crop_id: "CROP_LUFFA",
      label: "Luffa",
      name: "Luffa",
      family: "Cucurbitaceae",
      category: "Climbing",
      role: "Climbing Vine / Heavy Feeder",
      mature_days: 4,
      perennial: 0,
      need_n: 50, need_p: 55, need_k: 55, max_clay: 40, need_water: 60,
      n_delta: -12, p_delta: -12, k_delta: -14,
      seed_item_id: "ITEM_LUFFA_SEED",
      yield_item_id: "ITEM_LUFFA",
      yield_qty: 2,
      sprite_key: "crop_luffa",
      edu_note: "Vigorous climbing gourd that shades soil, yields edible young shoots, and cures into natural scrub sponges."
    },
    {
      crop_id: "CROP_PEPPER",
      label: "Pepper",
      name: "Sweet Bell Pepper",
      family: "Solanaceae",
      category: "Fruiting",
      role: "Warm Fruiting Crop",
      mature_days: 4,
      perennial: 0,
      need_n: 50, need_p: 55, need_k: 50, max_clay: 38, need_water: 50,
      n_delta: -12, p_delta: -10, k_delta: -10,
      seed_item_id: "ITEM_PEPPER_SEED",
      yield_item_id: "ITEM_PEPPER",
      yield_qty: 3,
      sprite_key: "crop_pepper",
      edu_note: "Phosphorus and potassium fuel blossom set; biochar helps hold warmth and moisture."
    },
    {
      crop_id: "CROP_NASTURTIUM",
      label: "Nasturtium",
      name: "Nasturtium",
      family: "Tropaeolaceae",
      category: "Companion",
      role: "Trap Crop & Pollinator Guild",
      mature_days: 2,
      perennial: 0,
      need_n: 30, need_p: 35, need_k: 35, max_clay: 55, need_water: 40,
      n_delta: -4, p_delta: -4, k_delta: -4,
      seed_item_id: "ITEM_NASTURTIUM_SEED",
      yield_item_id: "ITEM_NASTURTIUM",
      yield_qty: 3,
      sprite_key: "crop_nasturtium",
      edu_note: "Peppery companion flower that lures aphids away from tomatoes and peppers while shielding soil."
    },
    {
      crop_id: "CROP_CATMINT",
      label: "Catmint",
      name: "Catmint",
      family: "Lamiaceae",
      category: "Herb",
      role: "Perennial Pollinator & Feline Favorite",
      mature_days: 2,
      perennial: 1,
      need_n: 35, need_p: 35, need_k: 40, max_clay: 58, need_water: 40,
      n_delta: -4, p_delta: -4, k_delta: -4,
      seed_item_id: "ITEM_CATMINT_SEED",
      yield_item_id: "ITEM_CATMINT",
      yield_qty: 2,
      sprite_key: "crop_catmint",
      edu_note: "Hardy perennial mint that tolerates Midwest clay and draws native bees—though cats can't resist flopping in it!"
    },
    {
      crop_id: "CROP_CLOVER",
      label: "Clover",
      name: "Red & White Clover",
      family: "Fabaceae",
      category: "Cover",
      role: "Nitrogen Fixer",
      mature_days: 2,
      perennial: 0,
      need_n: 20, need_p: 35, need_k: 35, max_clay: 65, need_water: 40,
      n_delta: 16, p_delta: -2, k_delta: -2,
      seed_item_id: "ITEM_CLOVER_SEED",
      yield_item_id: "ITEM_CLOVER",
      yield_qty: 3,
      sprite_key: "crop_clover",
      edu_note: "Rhizobium root nodules capture atmospheric nitrogen, enriching the bed for heavy feeders next."
    },
    {
      crop_id: "CROP_DANDELION",
      label: "Dandelion",
      name: "Dandelion",
      family: "Asteraceae",
      category: "Accumulator",
      role: "Deep Taproot Mineral Accumulator",
      mature_days: 2,
      perennial: 1,
      need_n: 20, need_p: 30, need_k: 30, max_clay: 70, need_water: 35,
      n_delta: -2, p_delta: 6, k_delta: 12,
      seed_item_id: "ITEM_DANDELION_SEED",
      yield_item_id: "ITEM_DANDELION",
      yield_qty: 3,
      sprite_key: "crop_dandelion",
      edu_note: "Deep taproots fracture tight Midwest clay and mine potassium and calcium from subsoil."
    },
    {
      crop_id: "CROP_KALE",
      label: "Kale",
      name: "Frost Kale",
      family: "Brassicaceae",
      category: "Greens",
      role: "Cool-Season Leafy Green",
      mature_days: 3,
      perennial: 0,
      need_n: 55, need_p: 45, need_k: 50, max_clay: 42, need_water: 55,
      n_delta: -14, p_delta: -6, k_delta: -8,
      seed_item_id: "ITEM_KALE_SEED",
      yield_item_id: "ITEM_KALE",
      yield_qty: 3,
      sprite_key: "crop_kale",
      edu_note: "Cool-weather brassica rich in minerals; thrives with steady nitrogen and morning dew."
    }
  ],

  yardForagePool: [
    {
      id: "FORAGE_PLANTAIN",
      item_id: "ITEM_PLANTAIN",
      qty: 2,
      seasons: ["Spring", "Summer", "Autumn"],
      min_day: 1,
      title: "Broadleaf & Narrowleaf Plantain",
      edu: "Found along compacted yard paths! Plantain thrives in trodden soil and brews into soothing poultices and tummy-calming tea."
    },
    {
      id: "FORAGE_DANDELION",
      item_id: "ITEM_DANDELION",
      qty: 2,
      seasons: ["Spring", "Summer"],
      min_day: 1,
      title: "Wild Dandelion Greens & Taproot",
      edu: "Early spring pollinator fuel. Eat as a +2⚡ snack in Stash, layer as compost Greens, or save unopened buds for future-year capers."
    },
    {
      id: "FORAGE_CLOVER",
      item_id: "ITEM_CLOVER",
      qty: 2,
      seasons: ["Spring", "Summer", "Autumn"],
      min_day: 1,
      title: "Red & White Clover Patch",
      edu: "Nitrogen-rich legume runners weaving through the lawn—great as compost 'Greens' or gentle herbal tonic."
    },
    {
      id: "FORAGE_YARROW",
      item_id: "ITEM_YARROW",
      qty: 2,
      seasons: ["Spring", "Summer"],
      min_day: 2,
      title: "Feathery Wild Yarrow",
      edu: "Aromatic prairie native near the sunny edge. Core ingredient in Doc's Calm & Remedy Teas."
    },
    {
      id: "FORAGE_CATMINT",
      item_id: "ITEM_CATMINT",
      qty: 2,
      seasons: ["Spring", "Summer", "Autumn"],
      min_day: 2,
      title: "Porch Border Catmint Sprigs",
      edu: "Fragrant perennial mint buzzing with early native bees—and irresistible for sudden feline sunbeam rolls!"
    },
    {
      id: "FORAGE_CHARLIE",
      item_id: "ITEM_CREEPING_CHARLIE",
      qty: 2,
      seasons: ["Spring", "Summer"],
      min_day: 3,
      title: "Creeping Charlie Runners",
      edu: "Mint-family groundcover spreading along damp shade edges. Pulling runners before flowering keeps beds clear while feeding the compost pile."
    },
    {
      id: "FORAGE_BURDOCK",
      item_id: "ITEM_BURDOCK",
      qty: 1,
      seasons: ["Spring", "Summer", "Autumn"],
      min_day: 4,
      title: "Young Burdock Leaves & Root",
      edu: "Massive biennial taproot that breaks up hardpan clay and adds mineral-dense biomass to compost."
    },
    {
      id: "FORAGE_PURSLANE",
      item_id: "ITEM_PURSLANE",
      qty: 2,
      seasons: ["Spring", "Summer"],
      min_day: 7,
      title: "Warm-Weather Purslane",
      edu: "Succulent trailing 'weed' emerging as late-spring soils warm—acts as a living moisture-trapping mulch or +2⚡ snack."
    },
    {
      id: "FORAGE_LEAVES",
      item_id: "ITEM_LEAVES",
      qty: 3,
      seasons: ["Spring", "Summer", "Autumn", "Winter"],
      min_day: 1,
      title: "Dry Oak & Maple Leaf Litter",
      edu: "High-carbon 'Browns' tucked beneath the backyard trees—essential for balancing nitrogen-rich greens in compost."
    }
  ]
};
