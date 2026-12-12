// Purr-maculture v5.6.0-spring-mvp — Day 1 Welcome Splash, Crew Unlock Arc, Items & 14-Day Spring Narrative
window.PURR_SPRING_DATA = {
  version: "5.6.0-spring-mvp",

  welcomeSplash: {
    badge: "Spring Day 1 · 0.33-Acre Midwest Homestead",
    title: "Welcome to Purr-maculture!",
    intro: "While the humans drift back into their glowing VR headsets indoors, four resourceful homestead cats step out onto the sunlit East Porch to regenerate 0.33 acres of tight Heartland clay into thriving polyculture guilds.",
    pacing_note: "Each cat brings daily stamina (⚡) and a -2⚡ specialty discount. On Day 1, Dry Kibble stays tucked indoors so you can feel natural crew pacing—when everyone's paws are tired, serve Wet Food (End Day) to cure compost, grow multi-crop beds overnight, and wake refreshed! (Dry Kibble unlocks on Day 2.)",
    cta_label: "☀️ Begin Hope's Day 1 Morning Watch"
  },

  catmintBreezeEvent: {
    title: "🌿 Garden Fog Cleared — Catmint Breeze & Dora Bounds Out!",
    body: "Hope parts the waist-high weeds around Legacy Bed 1, uncovering a resilient Volunteer Cherry Tomato—and disturbing a sun-warmed border clump of wild Catmint! A fragrant breeze gives Hope playful Catmint Giggles (3 actions, 25% sunbeam-flop chance; sip Yarrow Calm Tea in Stash anytime to clear). Spotting Hope rolling happily in a porch sunbeam, nimble 1-year-old Dora bounds outside to take over scouting!"
  },

  cats: [
    {
      cat_id: "CAT_HOPE",
      name: "Hope",
      age: 11,
      birthday_season: "Spring",
      role: "Matriarch & Systems",
      domain: "plan",
      discount: 2,
      max_stamina: 12,
      unlocked: 1,
      sprite_key: "cat_hope",
      bio: "Black-and-white tuxedo matriarch (11y). Reads porch sun-puddles, weather shifts, and whole-yard patterns."
    },
    {
      cat_id: "CAT_DORA",
      name: "Dora",
      age: 1,
      birthday_season: "Winter",
      role: "Nimble Scout",
      domain: "scout",
      discount: 2,
      max_stamina: 15,
      unlocked: 0,
      sprite_key: "cat_dora",
      bio: "Small curled-tail tabby explorer (1y). Squeezes under tight edges, scouts wild herbs, and sows seeds."
    },
    {
      cat_id: "CAT_TREEGLE",
      name: "Treegle",
      age: 2,
      birthday_season: "Late Summer",
      role: "Heavy Lifter & Builder",
      domain: "heavy",
      discount: 2,
      max_stamina: 16,
      unlocked: 0,
      sprite_key: "cat_treegle",
      bio: "Fluffy grey-and-white tuxedo with white boots (2y). Hauls cedar boards, layers compost, and tends the fire pit."
    },
    {
      cat_id: "CAT_DOC",
      name: "Doc",
      age: 7,
      birthday_season: "Late Fall",
      role: "Soil & Apothecary",
      domain: "soil",
      discount: 2,
      max_stamina: 15,
      unlocked: 0,
      sprite_key: "cat_doc",
      bio: "Soft-voiced brown mackerel tabby (7y). Tests N-P-K by paw for free and brews herbal remedies from yard weeds."
    }
  ],

  items: [
    { item_id: "ITEM_LEAVES", name: "Dry Leaves (Browns)", category: "material", start_qty: 2, sprite_key: "item_leaves", desc: "High-carbon oak & maple litter for compost layering and fire-pit kindling." },
    { item_id: "ITEM_CEDAR", name: "Cedar Boards", category: "material", start_qty: 0, sprite_key: "item_cedar", desc: "Salvaged rot-resistant cedar slats from the backline dead hedge." },
    { item_id: "ITEM_COMPOST", name: "Rich Compost", category: "amendment", start_qty: 1, sprite_key: "item_compost", desc: "Dark, crumbly 'Black Gold' humus cured overnight. Boosts N-P-K and loosens clay." },
    { item_id: "ITEM_BIOCHAR", name: "Charged Biochar", category: "amendment", start_qty: 0, sprite_key: "item_biochar", desc: "Porous pyrolyzed wood carbon. Locks nutrients & moisture into root zones permanently." },
    { item_id: "ITEM_WOOD_ASH", name: "Clean Wood Ash", category: "amendment", start_qty: 0, sprite_key: "item_wood_ash", desc: "Mineral-rich fire-pit ash that adds potassium and breaks up heavy Midwest clay." },
    { item_id: "ITEM_ALMANAC", name: "Heartland Almanac", category: "relic", start_qty: 0, sprite_key: "item_almanac", desc: "Weathered kitchen & garden notebook rescued from the old compost bay." },

    { item_id: "ITEM_CLOVER", name: "Red & White Clover", category: "herb", start_qty: 2, sprite_key: "item_clover", desc: "Nitrogen-rich legume 'Greens' for compost layering, soil cover, and tonics." },
    { item_id: "ITEM_DANDELION", name: "Dandelion Greens", category: "herb", start_qty: 1, sprite_key: "item_dandelion", desc: "Mineral-rich leaves & taproots; edible snack (+2⚡) or compost Greens." },
    { item_id: "ITEM_PLANTAIN", name: "Yard Plantain", category: "herb", start_qty: 1, sprite_key: "item_plantain", desc: "Broadleaf & narrowleaf plantain. Brews into soothing tummy & paw remedy tea." },
    { item_id: "ITEM_YARROW", name: "Wild Yarrow", category: "herb", start_qty: 1, sprite_key: "item_yarrow", desc: "Feathery prairie herb used in Doc's Calm Tea to cure Catmint Giggles & strain." },
    { item_id: "ITEM_PURSLANE", name: "Wild Purslane", category: "herb", start_qty: 0, sprite_key: "item_purslane", desc: "Warm-weather succulent forage (+2⚡ snack) and living ground mulch." },
    { item_id: "ITEM_CREEPING_CHARLIE", name: "Creeping Charlie", category: "herb", start_qty: 0, sprite_key: "item_charlie", desc: "Aromatic mint-family groundcover runners; compost greens or edge study." },
    { item_id: "ITEM_BURDOCK", name: "Burdock Leaf & Root", category: "herb", start_qty: 0, sprite_key: "item_burdock", desc: "Deep-mining biennial root and broad leaves for heavy compost biomass." },
    { item_id: "ITEM_CATMINT", name: "Catmint Sprigs", category: "herb", start_qty: 1, sprite_key: "item_catmint", desc: "Fragrant perennial mint. Draws pollinators—or triggers playful Catmint Giggles!" },
    { item_id: "ITEM_NASTURTIUM", name: "Nasturtium Blossoms", category: "herb", start_qty: 0, sprite_key: "item_nasturtium", desc: "Peppery companion flowers that lure aphids away from fruiting crops; usable as compost Greens." },
    { item_id: "ITEM_MARIGOLD", name: "Marigold Blossoms", category: "herb", start_qty: 0, sprite_key: "crop_marigold", desc: "Golden companion blooms that deter soil nematodes and feed compost Greens." },

    { item_id: "ITEM_CORN", name: "Sweet Corn Ears", category: "harvest", start_qty: 0, sprite_key: "crop_corn", desc: "Golden Heartland sweet corn harvested from Three Sisters stalks (+3⚡ crew snack in Stash)." },
    { item_id: "ITEM_BEANS", name: "Garden Snap Beans", category: "harvest", start_qty: 0, sprite_key: "crop_beans", desc: "Crisp nitrogen-fixing garden beans (+2⚡ crew snack in Stash)." },
    { item_id: "ITEM_SQUASH", name: "Heartland Squash", category: "harvest", start_qty: 0, sprite_key: "crop_squash", desc: "Tender patch squash grown beneath sunny stalks (+3⚡ crew snack in Stash)." },
    { item_id: "ITEM_TOMATO", name: "Cherry Tomatoes", category: "harvest", start_qty: 0, sprite_key: "crop_tomato", desc: "Sun-warmed heirloom cherry tomatoes (+3⚡ crew snack in Stash)." },
    { item_id: "ITEM_LUFFA", name: "Luffa Gourds", category: "harvest", start_qty: 0, sprite_key: "crop_luffa", desc: "Climbing gourds harvested young for culinary greens or matured into natural scrub sponges." },
    { item_id: "ITEM_PEPPER", name: "Sweet Bell Peppers", category: "harvest", start_qty: 0, sprite_key: "crop_pepper", desc: "Crisp Heartland bell peppers (+3⚡ crew snack in Stash)." },
    { item_id: "ITEM_KALE", name: "Frost Kale", category: "harvest", start_qty: 0, sprite_key: "crop_kale", desc: "Hardy mineral-packed greens (+2⚡ crew snack in Stash)." },
    { item_id: "ITEM_GREEN_ONION", name: "Green Onion Scallions", category: "harvest", start_qty: 0, sprite_key: "crop_onion", desc: "Pungent pest-masking scallions for the human kitchen or compost Greens (alliums are unsafe for cat snacks!)." },

    { item_id: "ITEM_YARROW_TEA", name: "Yarrow Calm Tea", category: "remedy", start_qty: 1, sprite_key: "item_tea_yarrow", desc: "Steeped by Doc. Immediately clears Catmint Giggles and restores +2⚡." },
    { item_id: "ITEM_PLANTAIN_TEA", name: "Plantain Tummy Tea", category: "remedy", start_qty: 0, sprite_key: "item_tea_plantain", desc: "Soothing herbal infusion that cures Dora's Tummy Upset (+1⚡ penalty) and restores +2⚡." },

    { item_id: "ITEM_CORN_SEED", name: "Corn Seeds", category: "seed", start_qty: 2, sprite_key: "seed_packet", desc: "Three Sisters sweet corn kernels (Primary — Poaceae, Culinary 3d / Seeds 4d)." },
    { item_id: "ITEM_BEAN_SEED", name: "Bean Seeds", category: "seed", start_qty: 2, sprite_key: "seed_packet", desc: "Nitrogen-fixing pole & bush bean seeds (Primary — Fabaceae, Culinary 2d / Seeds 3d)." },
    { item_id: "ITEM_SQUASH_SEED", name: "Squash Seeds", category: "seed", start_qty: 2, sprite_key: "seed_packet", desc: "Living-mulch patch squash seeds (Primary — Cucurbitaceae, Culinary 3d / Seeds 4d)." },
    { item_id: "ITEM_TOMATO_SEED", name: "Tomato Seeds", category: "seed", start_qty: 2, sprite_key: "seed_packet", desc: "Saved cherry tomato seeds (Primary — Solanaceae, Culinary 3d / Seeds 4d)." },
    { item_id: "ITEM_LUFFA_SEED", name: "Luffa Seeds", category: "seed", start_qty: 2, sprite_key: "seed_packet", desc: "Rattling dark gourd seeds (Primary — Cucurbitaceae, Culinary 3d / Sponge+Seeds 5d)." },
    { item_id: "ITEM_PEPPER_SEED", name: "Pepper Seeds", category: "seed", start_qty: 2, sprite_key: "seed_packet", desc: "Sweet bell pepper seeds (Primary — Solanaceae, Culinary 3d / Seeds 4d)." },
    { item_id: "ITEM_KALE_SEED", name: "Kale Seeds", category: "seed", start_qty: 2, sprite_key: "seed_packet", desc: "Cool-season leafy brassica seeds (Primary — Brassicaceae, Culinary 2d / Seeds 4d)." },
    { item_id: "ITEM_CLOVER_SEED", name: "Clover Seeds", category: "seed", start_qty: 3, sprite_key: "seed_packet", desc: "Nitrogen-fixing red & white clover mix (Primary/Companion — Fabaceae, Culinary 2d / Seeds 3d)." },
    { item_id: "ITEM_DANDELION_SEED", name: "Dandelion Seeds", category: "seed", start_qty: 2, sprite_key: "seed_packet", desc: "Taproot mineral accumulator seeds (Primary/Companion — Asteraceae, Culinary 2d / Seeds 3d)." },
    { item_id: "ITEM_NASTURTIUM_SEED", name: "Nasturtium Seeds", category: "seed", start_qty: 2, sprite_key: "seed_packet", desc: "Aphid-trap companion flower seeds (Companion — Tropaeolaceae, Culinary 2d / Seeds 3d)." },
    { item_id: "ITEM_MARIGOLD_SEED", name: "Marigold Seeds", category: "seed", start_qty: 2, sprite_key: "seed_packet", desc: "Nematode-shield French marigold seeds (Companion — Asteraceae, Culinary 2d / Seeds 3d)." },
    { item_id: "ITEM_ONION_SEED", name: "Green Onion Seeds", category: "seed", start_qty: 2, sprite_key: "seed_packet", desc: "Aromatic pest-masking scallion seeds (Companion — Amaryllidaceae, Culinary 2d / Seeds 3d)." },
    { item_id: "ITEM_CATMINT_SEED", name: "Catmint Seeds", category: "seed", start_qty: 2, sprite_key: "seed_packet", desc: "Perennial pollinator mint seeds (Companion — Lamiaceae, Culinary 2d / Seeds 3d)." }
  ],

  landmarks: [
    {
      landmark_id: "LM_FEEDER",
      zone: "Zone 1 · East Porch",
      name: "East Porch Bird Feeder",
      domain: "plan",
      sprite_key: "lm_feeder",
      summary: "Morning sun perch where songbirds trade Heartland weather reports. Auto-hides once checked until tomorrow!"
    },
    {
      landmark_id: "LM_GARDEN_FOG",
      zone: "Zone 2 · Backyard Garden",
      name: "Overgrown Legacy Garden",
      domain: "plan",
      sprite_key: "lm_garden_clear",
      summary: "Waist-high spring weeds & wild Catmint hiding multi-crop raised beds and a Volunteer Cherry Tomato."
    },
    {
      landmark_id: "LM_COMPOST",
      zone: "Zone 3 · Compost Bay",
      name: "Cedar Compost Bin",
      domain: "heavy",
      sprite_key: "lm_compost",
      summary: "Turns Carbon Browns (Dry Leaves) + Nitrogen Greens into +2 Rich Compost overnight (1 curing batch/day)."
    },
    {
      landmark_id: "LM_FIRE_PIT",
      zone: "Zone 3 · Fire Pit",
      name: "Cinder-Block Fire Pit",
      domain: "heavy",
      sprite_key: "lm_fire_pit",
      summary: "3-step controlled pyrolysis station (Light -> 1 task -> Tend Airflow -> 1 task -> Quench), 1 batch/day."
    },
    {
      landmark_id: "LM_DEAD_HEDGE",
      zone: "Zone 5 · Back Border",
      name: "Backline Dead Hedge",
      domain: "heavy",
      sprite_key: "lm_dead_hedge",
      summary: "Stacked branches and brush sheltering wildlife while supplying cedar slats and dry leaves."
    }
  ],

  introMilestones: [
    {
      step: 1,
      id: "CHECK_FEEDER",
      title: "Morning Watch on the East Porch",
      cat_id: "CAT_HOPE",
      hint: "Tap Check Feeder & Weather on the highlighted East Porch Bird Feeder card.",
      target_btn: "ACT_FEEDER"
    },
    {
      step: 2,
      id: "CLEAR_GARDEN_FOG",
      title: "Part the Overgrown Garden Fog",
      cat_id: "CAT_HOPE",
      hint: "Have Hope part the Overgrown Legacy Garden fog—watch out for that wild Catmint breeze!",
      target_btn: "ACT_CLEAR_GARDEN"
    },
    {
      step: 3,
      id: "DORA_SCOUT_SPOTS",
      title: "Dora Scouts the Backyard Corners",
      cat_id: "CAT_DORA",
      hint: "With Hope giggling in a sunbeam, use nimble Dora to scout the Compost Bay, Fire Pit, and Dead Hedge.",
      target_btn: "SCOUT_ALL"
    },
    {
      step: 4,
      id: "TREEGLE_CLEAR_HEDGE",
      title: "Treegle Salvages Cedar & Leaves",
      cat_id: "CAT_TREEGLE",
      hint: "Use heavy-lifter Treegle to salvage 4 Cedar Boards and 3 Dry Leaves from the Backline Dead Hedge.",
      target_btn: "ACT_CLEAR_HEDGE"
    },
    {
      step: 5,
      id: "TREEGLE_REBUILD_COMPOST",
      title: "Rebuild the Cedar Compost Bin",
      cat_id: "CAT_TREEGLE",
      hint: "Have Treegle slot the 4 Cedar Boards into the Cedar Compost Bin.",
      target_btn: "ACT_REBUILD_COMPOST"
    },
    {
      step: 6,
      id: "TREEGLE_LAYER_COMPOST",
      title: "Layer Browns + Greens (Calls Doc!)",
      cat_id: "CAT_TREEGLE",
      hint: "Layer 1 Dry Leaves + 1 Greens into the Compost Bin—its earthy steam draws Doc outside!",
      target_btn: "ACT_LAYER_COMPOST"
    },
    {
      step: 7,
      id: "TREEGLE_CLEAR_FIRE",
      title: "Clear the Cinder-Block Fire Pit",
      cat_id: "CAT_TREEGLE",
      hint: "Switch to Treegle (or Doc) to clear brush from the Fire Pit and sift Clean Wood Ash.",
      target_btn: "ACT_CLEAR_FIRE"
    },
    {
      step: 8,
      id: "DOC_GUIDE_BIOCHAR",
      title: "3-Step Biochar Burn (1 Task Between Steps)",
      cat_id: "CAT_DOC",
      hint: "Run Light -> Tend Airflow -> Quench at the Fire Pit, weaving 1 yard or plot task while coals stabilize!",
      target_btn: "ACT_BIOCHAR"
    },
    {
      step: 9,
      id: "DOC_SOIL_TEST",
      title: "Run Doc's First Daily Paw Soil Test",
      cat_id: "CAT_DOC",
      hint: "Open Plots (Legacy Bed 1 auto-expands with its 6 guild slots!) and run Doc's free Paw Soil Test.",
      target_btn: "TAB_PLOTS"
    },
    {
      step: 10,
      id: "INTRO_COMPLETE",
      title: "Homestead Crew Ready!",
      cat_id: "CAT_HOPE",
      hint: "Build 6-slot crop guilds, test soil daily, and serve Wet Food when ready to advance the day!",
      target_btn: ""
    }
  ],

  decisionGates: {
    DORA_RISKY_FIND: {
      gate_id: "DORA_RISKY_FIND",
      day: 2,
      speaker_cat_id: "CAT_DORA",
      badge: "Dora's Scout Arc · Fork 1",
      title: "Mystery Sprout by the Dead Hedge",
      prompt: "Dora's whiskers twitch at a glossy, purplish-green shoot poking through damp leaves beside the backline dead hedge. It smells faintly sweet—and a little peppery. What should Dora do?",
      choices: [
        {
          choice_id: "DORA_TASTE",
          label: "Nibbled Curiosity — Taste a leaf right away",
          sublabel: "+1⚡ Scout rush now, but causes Tummy Upset (+1⚡ cost for 3 actions/days or until cured with Tea)",
          cat_id: "CAT_DORA",
          stamina_delta: 1,
          set_flag: "DORA_TUMMY_UPSET",
          give_items: { ITEM_PLANTAIN: 1 },
          todo: {
            cat_id: "CAT_DOC",
            title: "Brew Plantain or Yarrow Tea for Dora",
            detail: "Dora sampled an unknown hedge sprout and has a mild tummy upset (+1⚡ action cost). Craft & use tea in Stash!"
          },
          outcome: "Ouch—sour nightshade relative! Dora gets a gurgly Tummy Upset (+1⚡ cost on actions until it wears off or Doc brews Plantain/Yarrow Tea), though she spots soothing Plantain nearby (+1 Plantain)."
        },
        {
          choice_id: "DORA_CONSULT",
          label: "Observe First — Fetch Hope & Doc to identify it",
          sublabel: "Permaculture Principle 1: Observe & Interact (+2 Wild Yarrow, +2 Yard Plantain)",
          cat_id: "CAT_DORA",
          stamina_delta: -1,
          set_flag: "DORA_SAFE_ID",
          give_items: { ITEM_YARROW: 2, ITEM_PLANTAIN: 2 },
          outcome: "Smart pause! Doc identifies young bittersweet nightshade—great for native birds, bad for cat tummies—and points out thriving Wild Yarrow and Plantain right beside it."
        }
      ]
    },

    HOPE_PATTERN_D3: {
      gate_id: "HOPE_PATTERN_D3",
      day: 3,
      speaker_cat_id: "CAT_HOPE",
      badge: "Hope's Systems Arc · Fork 1",
      title: "Sun-Puddles & Eaves Runoff Pattern",
      prompt: "From the East Porch railing, Hope watches morning dew drip off the downspout toward the yard slope while golden sunbeams warm the legacy beds. How should she map today's energy flow?",
      choices: [
        {
          choice_id: "HOPE_SWALE_ROUTE",
          label: "Catch & Store Water — Scratch a shallow drip furrow to the beds",
          sublabel: "Principle 2: +15 Soil Water across all unlocked garden beds & +1 Dry Leaves",
          cat_id: "CAT_HOPE",
          stamina_delta: -2,
          plot_water_delta: 15,
          give_items: { ITEM_LEAVES: 1 },
          outcome: "Hope guides Treegle to scratch a gentle contour channel from the eaves, soaking +15% moisture evenly into all unlocked soil beds."
        },
        {
          choice_id: "HOPE_SUN_MAP",
          label: "Microclimate Sun-Map — Log warm pockets for Three Sisters & Guilds",
          sublabel: "Principle 7: +2 Corn Seeds, +2 Bean Seeds, +2 Marigold Seeds & +2⚡ Hope inspiration",
          cat_id: "CAT_HOPE",
          stamina_delta: 2,
          give_items: { ITEM_CORN_SEED: 2, ITEM_BEAN_SEED: 2, ITEM_MARIGOLD_SEED: 2 },
          outcome: "By napping in three sun-puddles across Zone 2, Hope maps the warmest guild pockets and uncovers Three Sisters & Marigold seed packets under the porch bench."
        }
      ]
    },

    TREEGLE_CHARLIE_CLASH: {
      gate_id: "TREEGLE_CHARLIE_CLASH",
      day: 4,
      speaker_cat_id: "CAT_TREEGLE",
      badge: "Treegle's Builder Arc · Fork 1",
      title: "Creeping Charlie Mat at Bed 2",
      prompt: "Scalloped, mint-scented Creeping Charlie runners are creeping across the damp border of Bed 2. Treegle flexes his white-booted paws—rip the mat out fast, or smother it with sheet mulch?",
      choices: [
        {
          choice_id: "TREEGLE_RIP_CHARLIE",
          label: "Brute-Force Claw Rip — Tear out every runner now",
          sublabel: "Fast clear (+3 Creeping Charlie for compost), but churns wet clay (+8% Clay on Bed 2)",
          cat_id: "CAT_TREEGLE",
          stamina_delta: -2,
          target_plot: "PLOT_2",
          plot_clay_delta: 8,
          plot_n_delta: -5,
          give_items: { ITEM_CREEPING_CHARLIE: 3 },
          outcome: "Treegle rips out a huge pile of aromatic runners for the compost bin, though clawing wet subsoil packs Bed 2's clay tighter (+8% Clay)."
        },
        {
          choice_id: "TREEGLE_SHEET_MULCH",
          label: "Sheet-Mulch Smother — Layer Dry Leaves on the edge",
          sublabel: "Principle 6 & 11: Uses -1 Dry Leaves, softens Bed 2 (-8% Clay, +10 N, +8 K, +2 Squash Seeds)",
          cat_id: "CAT_TREEGLE",
          stamina_delta: -2,
          item_costs: { ITEM_LEAVES: 1 },
          target_plot: "PLOT_2",
          plot_clay_delta: -8,
          plot_n_delta: 10,
          plot_k_delta: 8,
          give_items: { ITEM_SQUASH_SEED: 2 },
          outcome: "Treegle blankets the edge in thick leaf litter (-1 Dry Leaves), starving Creeping Charlie of light while earthworms pull organic matter into Bed 2 (-8% Clay, +10 N)!"
        }
      ]
    },

    DOC_SOIL_RX_D5: {
      gate_id: "DOC_SOIL_RX_D5",
      day: 5,
      speaker_cat_id: "CAT_DOC",
      badge: "Doc's Soil & Apothecary Arc · Fork 1",
      title: "Midwest Hardpan Clay Prescription",
      prompt: "Doc presses a brown tabby paw into Bed 3's dense subsoil. 'Classic Heartland clay,' he murmurs. 'Rich in locked minerals, low in air pockets. How should we open it up?'",
      choices: [
        {
          choice_id: "DOC_TAPROOT_RX",
          label: "Biological Tillage — Seed Dandelion & Clover taproots",
          sublabel: "Principle 9 (Small & Slow): +3 Dandelion Seeds, +3 Clover Seeds, +6 P/K on Bed 3",
          cat_id: "CAT_DOC",
          stamina_delta: -1,
          target_plot: "PLOT_3",
          plot_p_delta: 6,
          plot_k_delta: 6,
          give_items: { ITEM_DANDELION_SEED: 3, ITEM_CLOVER_SEED: 3 },
          outcome: "Doc prescribes living taproots to drill natural channels into the clay without heavy digging—handing out fresh Dandelion and Clover seeds."
        },
        {
          choice_id: "DOC_MINERAL_RX",
          label: "Mineral & Carbon Boost — Top-dress with Wood Ash & Biochar",
          sublabel: "Immediate structure relief on Bed 3 (-10% Clay, +12 K, +1 Wood Ash)",
          cat_id: "CAT_DOC",
          stamina_delta: -2,
          target_plot: "PLOT_3",
          plot_clay_delta: -10,
          plot_k_delta: 12,
          give_items: { ITEM_WOOD_ASH: 1 },
          outcome: "Calcium and potassium ions in clean wood ash help flocculate sticky clay platelets into crumbly aggregates (-10% Clay on Bed 3)."
        }
      ]
    },

    TREEGLE_CHAR_D6: {
      gate_id: "TREEGLE_CHAR_D6",
      day: 6,
      speaker_cat_id: "CAT_TREEGLE",
      badge: "Treegle's Builder Arc · Fork 2",
      title: "Inoculating Fresh Fire-Pit Biochar",
      prompt: "Treegle and Doc inspect glowing embers in the cinder-block fire pit. Raw charcoal acts like a dry sponge until 'charged' with biology. How should we quench today's burn?",
      choices: [
        {
          choice_id: "TREEGLE_TEA_QUENCH",
          label: "Biological Charge — Quench with herbal steep & compost crumbs",
          sublabel: "+2 Charged Biochar & +8 N / +6 P across all unlocked plots",
          cat_id: "CAT_TREEGLE",
          stamina_delta: -2,
          plot_n_delta: 8,
          plot_p_delta: 6,
          give_items: { ITEM_BIOCHAR: 2 },
          outcome: "Steam hisses as beneficial microbes colonize the porous carbon lattice—producing 2 Charged Biochar ready to lock fertility into any guild bed!"
        },
        {
          choice_id: "TREEGLE_ASH_QUENCH",
          label: "Cool Mist & Ash Sift — Maximize potassium wood ash",
          sublabel: "+1 Charged Biochar, +3 Clean Wood Ash, & -6% Clay across all unlocked beds",
          cat_id: "CAT_TREEGLE",
          stamina_delta: -2,
          plot_clay_delta: -6,
          give_items: { ITEM_BIOCHAR: 1, ITEM_WOOD_ASH: 3 },
          outcome: "Careful sifting yields a generous pan of mineral-dense Wood Ash alongside Charged Biochar to sweeten heavy Midwest clay."
        }
      ]
    },

    HOPE_GUILD_D9: {
      gate_id: "HOPE_GUILD_D9",
      day: 9,
      speaker_cat_id: "CAT_HOPE",
      badge: "Hope's Systems Arc · Fork 2",
      title: "Catmint Corner & Pollinator Guild",
      prompt: "Warm mid-spring sun has the porch Catmint humming with native bumblebees—and tempting Treegle and Doc into midday belly-flops. How should Hope organize the border guild?",
      choices: [
        {
          choice_id: "HOPE_GUILD_INTERPLANT",
          label: "Integrate Guild — Ring beds with Nasturtium, Marigold & Onion seeds",
          sublabel: "Principle 8: +2 Nasturtium Seeds, +2 Marigold Seeds, +2 Onion Seeds & +8 N/P/K across beds",
          cat_id: "CAT_HOPE",
          stamina_delta: -2,
          plot_n_delta: 8,
          plot_p_delta: 8,
          plot_k_delta: 8,
          give_items: { ITEM_NASTURTIUM_SEED: 2, ITEM_MARIGOLD_SEED: 2, ITEM_ONION_SEED: 2 },
          outcome: "Hope stocks the Companion seed tray and weaves pollinator borders around the vegetable guilds, boosting soil vitality across every bed!"
        },
        {
          choice_id: "HOPE_HARVEST_MINT",
          label: "Prune & Bundle — Harvest fragrant Catmint & Yarrow cuttings",
          sublabel: "+3 Catmint Sprigs, +2 Wild Yarrow, & +1 Yarrow Calm Tea",
          cat_id: "CAT_HOPE",
          stamina_delta: -1,
          give_items: { ITEM_CATMINT: 3, ITEM_YARROW: 2, ITEM_YARROW_TEA: 1 },
          outcome: "Hope neatly trims back the vigorous Catmint tips before anyone naps on them, stocking Doc's apothecary basket."
        }
      ]
    },

    DORA_HEDGE_FIND_D10: {
      gate_id: "DORA_HEDGE_FIND_D10",
      day: 10,
      speaker_cat_id: "CAT_DORA",
      badge: "Dora's Scout Arc · Fork 2",
      title: "Hollow Log & Mason Bee Discovery",
      prompt: "Tucked inside a weathered cedar log along the Zone 5 dead hedge, Dora spots shiny blue-black native mason bees carrying yellow pollen pellets into tiny wood tunnels.",
      choices: [
        {
          choice_id: "DORA_BEE_SANCTUARY",
          label: "Protect Habitat — Mark the log as a Mason Bee Sanctuary",
          sublabel: "Principle 11 (Use Edges): +10 P & +10 K pollination boost on all beds + 2 Luffa & Squash Seeds",
          cat_id: "CAT_DORA",
          stamina_delta: -1,
          plot_p_delta: 10,
          plot_k_delta: 10,
          give_items: { ITEM_LUFFA_SEED: 2, ITEM_SQUASH_SEED: 2 },
          outcome: "Dora guards the dead-hedge bee hotel! Gentle orchard mason bees surge across Tomatoes, Peppers, Squash, and Luffa."
        },
        {
          choice_id: "DORA_BARK_SALVAGE",
          label: "Harvest Loose Bark & Leaf Mold — Fuel Compost & Beds",
          sublabel: "+4 Dry Leaves, +2 Rich Compost, & +2 Burdock",
          cat_id: "CAT_DORA",
          stamina_delta: -2,
          give_items: { ITEM_LEAVES: 4, ITEM_COMPOST: 2, ITEM_BURDOCK: 2 },
          outcome: "Leaving the bee tunnels undisturbed, Dora scoops rich fungal leaf mold from beneath the dead hedge to supercharge the compost bin."
        }
      ]
    },

    DOC_APOTHECARY_D11: {
      gate_id: "DOC_APOTHECARY_D11",
      day: 11,
      speaker_cat_id: "CAT_DOC",
      badge: "Doc's Soil & Apothecary Arc · Fork 2",
      title: "Zone 0 Screen Door & The VR Humans",
      prompt: "Inside the house, blue VR headset glow flickers behind the blinds—the humans almost forgot to refill the afternoon kibble bowl. Doc gathers fresh herbs on the back porch.",
      choices: [
        {
          choice_id: "DOC_PORCH_STEAM",
          label: "Aromatic Porch Steep — Waft Yarrow & Catmint through the screen",
          sublabel: "Gently rouses the humans! +1 Extra Daily Kibble charge today & +2 Cherry Tomatoes",
          cat_id: "CAT_DOC",
          stamina_delta: -1,
          bonus_kibble: 1,
          give_items: { ITEM_TOMATO: 2 },
          outcome: "A warm breeze carries Yarrow, Catmint, and fresh tomato scent inside—a human steps out blinking in the sunshine, tops up the kibble bowl (+1 Kibble!), and smiles at the thriving guild beds."
        },
        {
          choice_id: "DOC_CREW_TONIC",
          label: "Crew Restorative Tonic — Brew teas for late-Spring harvest push",
          sublabel: "+2 Yarrow Calm Tea, +2 Plantain Tummy Tea, & +2⚡ for Doc",
          cat_id: "CAT_DOC",
          stamina_delta: 2,
          give_items: { ITEM_YARROW_TEA: 2, ITEM_PLANTAIN_TEA: 2 },
          outcome: "Doc bottles four batches of soothing herbal tea so the whole feline crew stays sharp through the final Spring harvest."
        }
      ]
    }
  },

  storyBeats: [
    {
      day: 1,
      cat_id: "CAT_HOPE",
      title: "Day 1 · Morning Sun on the East Porch",
      text: "The humans slip back into their glowing VR headsets. Hope steps onto the sunlit East Porch—check the Bird Feeder, then part the garden fog (Dry Kibble unlocks tomorrow after your first Wet Food rest!).",
      gate_id: null
    },
    {
      day: 2,
      cat_id: "CAT_DORA",
      title: "Day 2 · Dry Kibble Unlocked & Dead-Hedge Whispers",
      text: "Morning Dry Kibble (2/2) is now set out on the porch! With the dew lifting, Dora's curled tail bounces toward the backline dead hedge—where an unfamiliar glossy sprout catches her nose.",
      gate_id: "DORA_RISKY_FIND"
    },
    {
      day: 3,
      cat_id: "CAT_HOPE",
      title: "Day 3 · Reading the Roof & Sun Patterns",
      text: "Hope climbs the porch railing to trace how morning sunbeams and roof runoff cross the 0.33-acre lot before the crew tends today's multi-crop guild beds.",
      gate_id: "HOPE_PATTERN_D3"
    },
    {
      day: 4,
      cat_id: "CAT_TREEGLE",
      title: "Day 4 · Scalloped Runners at Bed 2",
      text: "Treegle's white boots stop short at Bed 2: fragrant Creeping Charlie runners are spilling out of the damp lawn edge toward the garden beds.",
      gate_id: "TREEGLE_CHARLIE_CLASH"
    },
    {
      day: 5,
      cat_id: "CAT_DOC",
      title: "Day 5 · Paw-Testing the Heartland Clay",
      text: "Doc makes his morning rounds across all three plots, pressing a gentle paw into the soil to check how polyculture guilds shifted N-P-K and clay compaction.",
      gate_id: "DOC_SOIL_RX_D5"
    },
    {
      day: 6,
      cat_id: "CAT_TREEGLE",
      title: "Day 6 · Pyrolysis & Porous Carbon",
      text: "Dry oak branches crackle down into clean red coals in the cinder-block fire pit. Doc joins Treegle to decide how to charge today's biochar batch.",
      gate_id: "TREEGLE_CHAR_D6"
    },
    {
      day: 7,
      cat_id: "CAT_HOPE",
      title: "Day 7 · Mid-Spring Equinox Check-In",
      text: "One full week into Spring! Three Sisters triads, companion pest shields, and cured compost are turning tight clay into living sponge soil. Watch culinary vs. seed-saving harvest stages!",
      gate_id: null
    },
    {
      day: 8,
      cat_id: "CAT_DORA",
      title: "Day 8 · April Showers & Earthworm Castings",
      text: "An overnight spring shower drums on the porch roof, soaking +12% moisture into every bed and bringing earthworms to the surface beneath Squash and Nasturtium leaves.",
      gate_id: null,
      weather_rain_bonus: 12
    },
    {
      day: 9,
      cat_id: "CAT_HOPE",
      title: "Day 9 · Pollinators & The Catmint Corner",
      text: "Bumblebees and hoverflies dance above the Catmint border while Treegle eyes the patch for an afternoon roll. Hope considers how to weave companion flowers into every guild.",
      gate_id: "HOPE_GUILD_D9"
    },
    {
      day: 10,
      cat_id: "CAT_DORA",
      title: "Day 10 · Buzzing in the Dead Hedge",
      text: "While scouting the Zone 5 dead hedge for dry leaves and wild herbs, Dora hears a gentle hum inside an old cedar log.",
      gate_id: "DORA_HEDGE_FIND_D10"
    },
    {
      day: 11,
      cat_id: "CAT_DOC",
      title: "Day 11 · The Quiet House & The Screen Door",
      text: "Late-spring warmth fills the yard while the humans linger inside their virtual worlds. Doc sets his apothecary mortar on the back porch.",
      gate_id: "DOC_APOTHECARY_D11"
    },
    {
      day: 12,
      cat_id: "CAT_TREEGLE",
      title: "Day 12 · Guild Canopies & Compost Gold",
      text: "Climbing Beans and Luffa tendrils reach for the warm sun while cured compost darkens the soil across Zone 2. Two days remain before Spring's seasonal harvest tally!",
      gate_id: null
    },
    {
      day: 13,
      cat_id: "CAT_HOPE",
      title: "Day 13 · Humans Deep in Simulation (1 Kibble/Day)",
      text: "The humans are deeply immersed in their headsets today—only 1 afternoon Dry Kibble refill is set out, so our garden harvest snacks and herbal teas carry the crew!",
      gate_id: null
    },
    {
      day: 14,
      cat_id: "CAT_ALL",
      title: "Day 14 · Spring Harvest Finale!",
      text: "Final day of Spring on the 0.33-acre Heartland homestead! Bring in Culinary or Botanical seed harvests, check your guild soil balance, and serve Wet Food tonight for your Spring Recap.",
      gate_id: null
    }
  ],

  weatherPool: [
    {
      id: "WX_ROBIN_SUN",
      bird: "American Robin",
      headline: "62°F · Crisp Morning Sun",
      detail: "Robin hops along the East Porch rail: 'Earthworms are near the surface—prime morning for soil testing and sowing companion guilds!'"
    },
    {
      id: "WX_JAY_BREEZE",
      bird: "Blue Jay",
      headline: "58°F · Brisk Prairie Breeze",
      detail: "Blue Jay calls from the oak limb: 'Dry afternoon wind incoming—Squash mulch and biochar beds will hold moisture twice as long.'"
    },
    {
      id: "WX_CHICKADEE_DEW",
      bird: "Black-Capped Chickadee",
      headline: "55°F · Heavy Morning Dew",
      detail: "Chickadee flits by the feeder: 'Cool damp morning—great for layering compost greens and browns without drying out.'"
    },
    {
      id: "WX_BLACKBIRD_SHOWER",
      bird: "Red-Winged Blackbird",
      headline: "64°F · Passing Spring Mist",
      detail: "Red-Winged Blackbird trills: 'Light mist rolling across the creek—check N-P-K uptake across your multi-crop beds!'"
    },
    {
      id: "WX_DOVE_WARM",
      bird: "Mourning Dove",
      headline: "68°F · Warm Golden Afternoon",
      detail: "Mourning Dove coos on the eaves: 'Warm sunbeams ahead—fruiting Corn, Tomatoes, Peppers, and Luffa will drink extra water today.'"
    }
  ]
};