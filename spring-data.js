/* ============================================================================
 * Purr-maculture v6.1.0-spring-mvp — Spring Narrative, Crew, Gates & Weather
 * Synced to plants-midwest-6a.js (schemaVersion: 6.1 · ZIP 46845 / Zone 6a)
 * ============================================================================ */
window.PURR_SPRING_DATA = {
  "version": "6.1.0-spring-mvp",
  "schemaVersion": "6.1",
  "regionId": "midwest-6a",
  "welcomeSplash": {
    "badge": "0.33-Acre Midwest Homestead · ZIP 46845 (Zone 6a) · Season 1: Spring",
    "title": "Purr-maculture: Homestead Crew",
    "subtitle": "While the humans slip into their glowing VR headsets, four backyard cats team up to heal compacted Heartland clay into a living polyculture food forest.",
    "bullets": [
      "1. Observe & Unlock Your Crew: Start with Hope on the East Porch. Check the Bird Feeder for weather, clear garden fog, and unlock Dora, Treegle, and Doc naturally.",
      "2. Start Small & Discover Regional Flora: Begin with 9 backyard staples and discover 38 more Midwest Zone 6a plants as Seeds or transplantable Starts via birds, foraging, compost, and fence swaps.",
      "3. Living Soil, Guilds & Pacing: Cure compost overnight, run 3-step biochar with a 1-task pause between steps, build 4 Primary + 2 Companion guilds, and serve Wet Food to advance time! (Dry Kibble unlocks Day 2.)"
    ],
    "pacing_note": "Dry Kibble is withheld on Day 1 so the crew learns stamina pacing and ends Day 1 with Wet Food. Kibble unlocks on Day 2 (2/2)!",
    "cta": "☀️ Begin Hope's Day 1 Morning Watch"
  },
  "catmintBreezeEvent": {
    "badge": "Zone 2 · Wild Catmint Breeze!",
    "title": "😹 Hope Caught the Catmint Giggles!",
    "body": "Parting the tall legacy weeds releases a cloud of wild Catmint oils! Eleven-year-old Hope catches a joyful case of Catmint Giggles (+1⚡ action cost & 25% chance to flop in a sunbeam for 3 actions, curable anytime with Yarrow Calm Tea). Hearing Hope's happy chirps, nimble 1-year-old Dora bounds off the porch to scout the backyard corners!",
    "tip": "Dora has a -2⚡ Scout discount! Tap Dora in the bottom Cat Selector to scout the Compost Bay, Fire Pit, and Dead Hedge while Hope giggles in a sunbeam.",
    "debuff": "CATMINT_GIGGLES",
    "debuff_turns": 3
  },
  "cats": [
    {
      "cat_id": "CAT_HOPE",
      "name": "Hope",
      "age": 11,
      "birthday_season": "Spring",
      "role": "Matriarch & Systems",
      "domain": "plan",
      "discount": 2,
      "max_stamina": 12,
      "unlocked": 1,
      "sprite_key": "cat_hope",
      "bio": "Black-and-white tuxedo matriarch (11y). Reads porch sun-puddles, weather shifts, and whole-yard patterns."
    },
    {
      "cat_id": "CAT_DORA",
      "name": "Dora",
      "age": 1,
      "birthday_season": "Winter",
      "role": "Nimble Scout",
      "domain": "scout",
      "discount": 2,
      "max_stamina": 15,
      "unlocked": 0,
      "sprite_key": "cat_dora",
      "bio": "Small curled-tail tabby explorer (1y). Squeezes under tight edges, scouts wild herbs, and spots hidden seeds & starts."
    },
    {
      "cat_id": "CAT_TREEGLE",
      "name": "Treegle",
      "age": 2,
      "birthday_season": "Late Summer",
      "role": "Heavy Lifter & Builder",
      "domain": "heavy",
      "discount": 2,
      "max_stamina": 16,
      "unlocked": 0,
      "sprite_key": "cat_treegle",
      "bio": "Fluffy grey-and-white tuxedo with white boots (2y). Hauls cedar boards, layers compost, and tends the fire pit."
    },
    {
      "cat_id": "CAT_DOC",
      "name": "Doc",
      "age": 7,
      "birthday_season": "Late Fall",
      "role": "Soil & Apothecary",
      "domain": "soil",
      "discount": 2,
      "max_stamina": 15,
      "unlocked": 0,
      "sprite_key": "cat_doc",
      "bio": "Soft-voiced brown mackerel tabby (7y). Tests N-P-K by paw (0⚡), guides biochar, and brews herbal remedies."
    }
  ],
  "items": [
    {
      "item_id": "ITEM_LEAVES",
      "name": "Dry Leaves (Browns)",
      "category": "material",
      "start_qty": 2,
      "sprite_key": "item_leaves",
      "desc": "High-carbon oak & maple litter for compost layering, fire-pit kindling, and 4-in. Winter mulch."
    },
    {
      "item_id": "ITEM_CEDAR",
      "name": "Cedar Boards",
      "category": "material",
      "start_qty": 0,
      "sprite_key": "item_cedar",
      "desc": "Salvaged rot-resistant cedar slats from the backline dead hedge."
    },
    {
      "item_id": "ITEM_HARDWOOD_TWIGS",
      "name": "Hardwood Twigs",
      "category": "material",
      "start_qty": 0,
      "sprite_key": "item_leaves",
      "desc": "Pruned orchard branches & canes—prime carbon kindling for Biochar and the Dead Hedge."
    },
    {
      "item_id": "ITEM_COMPOST_GREENS",
      "name": "Compost Greens",
      "category": "herb",
      "start_qty": 0,
      "sprite_key": "item_clover",
      "desc": "Fresh chopped green stems & salvaged starts—ready-to-layer Nitrogen Greens for the Compost Bin."
    },
    {
      "item_id": "ITEM_COMPOST",
      "name": "Rich Compost",
      "category": "amendment",
      "start_qty": 1,
      "sprite_key": "item_compost",
      "desc": "Dark, crumbly 'Black Gold' humus cured overnight. Boosts N-P-K, organic matter, and loosens clay."
    },
    {
      "item_id": "ITEM_BIOCHAR",
      "name": "Charged Biochar",
      "category": "amendment",
      "start_qty": 0,
      "sprite_key": "item_biochar",
      "desc": "Porous pyrolyzed wood carbon. Permanently locks nutrients & water into Midwest clay root zones."
    },
    {
      "item_id": "ITEM_WOOD_ASH",
      "name": "Clean Wood Ash",
      "category": "amendment",
      "start_qty": 0,
      "sprite_key": "item_wood_ash",
      "desc": "Mineral-rich fire-pit ash that supplies Potassium and flocculates tight clay platelets."
    },
    {
      "item_id": "ITEM_ALMANAC",
      "name": "Heartland Almanac",
      "category": "relic",
      "start_qty": 0,
      "sprite_key": "item_almanac",
      "desc": "Weathered ZIP 46845 kitchen & garden field guide rescued from the old compost bay. Tap Read Almanac!"
    },
    {
      "item_id": "ITEM_CLOVER",
      "name": "Red & White Clover",
      "category": "herb",
      "start_qty": 2,
      "sprite_key": "item_clover",
      "desc": "Nitrogen-rich legume 'Greens' for compost layering, soil cover, and tonics."
    },
    {
      "item_id": "ITEM_DANDELION",
      "name": "Dandelion Greens",
      "category": "herb",
      "start_qty": 1,
      "sprite_key": "item_dandelion",
      "desc": "Mineral-rich leaves & taproot greens; edible snack (+2⚡) or compost Greens."
    },
    {
      "item_id": "ITEM_PLANTAIN",
      "name": "Yard Plantain",
      "category": "herb",
      "start_qty": 1,
      "sprite_key": "item_plantain",
      "desc": "Broadleaf & narrowleaf plantain. Brews into soothing tummy & paw remedy tea."
    },
    {
      "item_id": "ITEM_YARROW",
      "name": "Wild Yarrow",
      "category": "herb",
      "start_qty": 1,
      "sprite_key": "item_yarrow",
      "desc": "Feathery prairie native used in Doc's Calm Tea to cure Catmint Giggles & strain."
    },
    {
      "item_id": "ITEM_PURSLANE",
      "name": "Wild Purslane",
      "category": "herb",
      "start_qty": 0,
      "sprite_key": "item_purslane",
      "desc": "Warm-weather omega-3 succulent (+2⚡ snack) and living ground mulch."
    },
    {
      "item_id": "ITEM_CREEPING_CHARLIE",
      "name": "Creeping Charlie",
      "category": "herb",
      "start_qty": 0,
      "sprite_key": "item_charlie",
      "desc": "Aromatic mint-family runners—slice & smother rather than pulling! Usable as compost Greens."
    },
    {
      "item_id": "ITEM_BURDOCK",
      "name": "Burdock Leaf & Root",
      "category": "herb",
      "start_qty": 0,
      "sprite_key": "item_burdock",
      "desc": "Deep-mining biennial taproot & broad leaves for heavy compost biomass."
    },
    {
      "item_id": "ITEM_CHICKWEED",
      "name": "Cool-Season Chickweed",
      "category": "herb",
      "start_qty": 0,
      "sprite_key": "crop_chickweed",
      "desc": "Tender spring & autumn forage (+2⚡ snack) or fast soft-green compost Nitrogen."
    },
    {
      "item_id": "ITEM_WOOD_SORREL",
      "name": "Yellow Wood Sorrel",
      "category": "herb",
      "start_qty": 0,
      "sprite_key": "crop_wood_sorrel",
      "desc": "Tart native border leaves adding biodiversity and compost Greens."
    },
    {
      "item_id": "ITEM_CATMINT",
      "name": "Catmint Sprigs",
      "category": "herb",
      "start_qty": 1,
      "sprite_key": "item_catmint",
      "desc": "Fragrant perennial mint. Draws native bees—or triggers playful Catmint Giggles!"
    },
    {
      "item_id": "ITEM_NASTURTIUM",
      "name": "Nasturtium Blossoms",
      "category": "herb",
      "start_qty": 0,
      "sprite_key": "item_nasturtium",
      "desc": "Peppery trap-crop flowers that lure aphids away from Brassicas & Squash; compost Greens."
    },
    {
      "item_id": "ITEM_MARIGOLD",
      "name": "Marigold Blossoms",
      "category": "herb",
      "start_qty": 0,
      "sprite_key": "crop_marigold",
      "desc": "Golden companion blooms whose roots suppress Root-Knot Nematodes; compost Greens."
    },
    {
      "item_id": "ITEM_TOMATO",
      "name": "Cherry Tomatoes",
      "category": "harvest",
      "start_qty": 0,
      "sprite_key": "crop_tomato",
      "desc": "Sun-warmed heirloom cherry tomatoes (+3⚡ crew snack in Stash)."
    },
    {
      "item_id": "ITEM_KALE",
      "name": "Frost Kale",
      "category": "harvest",
      "start_qty": 0,
      "sprite_key": "crop_kale",
      "desc": "Hardy frost-sweetened mineral greens (+2⚡ crew snack in Stash)."
    },
    {
      "item_id": "ITEM_DAIKON",
      "name": "Daikon Radish",
      "category": "harvest",
      "start_qty": 0,
      "sprite_key": "crop_daikon",
      "desc": "Crisp clay-drilling radish root (+2⚡ crew snack in Stash)."
    },
    {
      "item_id": "ITEM_LUFFA_YOUNG",
      "name": "Young Edible Luffa",
      "category": "harvest",
      "start_qty": 0,
      "sprite_key": "crop_luffa",
      "desc": "Tender young climbing luffa harvested at culinary maturity (+2⚡ crew snack)."
    },
    {
      "item_id": "ITEM_LUFFA_SPONGE",
      "name": "Cured Luffa Sponge",
      "category": "harvest",
      "start_qty": 0,
      "sprite_key": "crop_luffa",
      "desc": "Botanically mature fibrous luffa gourd cured into a natural household scrubber!"
    },
    {
      "item_id": "ITEM_PEPPER_GREEN",
      "name": "Green Bell Peppers",
      "category": "harvest",
      "start_qty": 0,
      "sprite_key": "crop_pepper",
      "desc": "Crisp culinary-stage bell peppers (+2⚡ crew snack in Stash)."
    },
    {
      "item_id": "ITEM_PEPPER_RED",
      "name": "Sweet Red Peppers",
      "category": "harvest",
      "start_qty": 0,
      "sprite_key": "crop_pepper",
      "desc": "Fully ripened botanical-stage sweet red peppers (+3⚡ crew snack in Stash)."
    },
    {
      "item_id": "ITEM_SWEET_CORN",
      "name": "Sweet Corn Ears",
      "category": "harvest",
      "start_qty": 0,
      "sprite_key": "crop_sweet_corn",
      "desc": "Golden Heartland Three Sisters sweet corn (+3⚡ crew snack in Stash)."
    },
    {
      "item_id": "ITEM_CORN_STALK",
      "name": "Dry Corn Stalks",
      "category": "material",
      "start_qty": 0,
      "sprite_key": "item_leaves",
      "desc": "Carbon-rich stalks from Sweet Corn—high-grade compost Browns!"
    },
    {
      "item_id": "ITEM_SNAP_BEAN",
      "name": "Garden Snap Beans",
      "category": "harvest",
      "start_qty": 0,
      "sprite_key": "crop_bush_bean",
      "desc": "Crisp nitrogen-fixing snap beans (+2⚡ crew snack in Stash)."
    },
    {
      "item_id": "ITEM_DRY_BEAN",
      "name": "Pantry Dry Beans",
      "category": "harvest",
      "start_qty": 0,
      "sprite_key": "crop_bush_bean",
      "desc": "Cured botanical dry beans packed with winter protein (+3⚡ crew snack)."
    },
    {
      "item_id": "ITEM_SUMMER_SQUASH",
      "name": "Summer Squash",
      "category": "harvest",
      "start_qty": 0,
      "sprite_key": "crop_summer_squash",
      "desc": "Tender zucchini/summer squash picked daily (+2⚡ crew snack)."
    },
    {
      "item_id": "ITEM_WINTER_SQUASH",
      "name": "Winter Squash",
      "category": "harvest",
      "start_qty": 0,
      "sprite_key": "crop_winter_squash",
      "desc": "Cured Three Sisters storage squash (+3⚡ crew snack in Stash)."
    },
    {
      "item_id": "ITEM_GREEN_ONION",
      "name": "Green Onion Scallions",
      "category": "harvest",
      "start_qty": 0,
      "sprite_key": "crop_green_onion",
      "desc": "Pungent pest-masking scallions for the human kitchen or compost Greens (alliums are unsafe for cat snacks!)."
    },
    {
      "item_id": "ITEM_YARROW_TEA",
      "name": "Yarrow Calm Tea",
      "category": "remedy",
      "start_qty": 1,
      "sprite_key": "item_tea_yarrow",
      "desc": "Steeped by Doc. Immediately clears Catmint Giggles or Tummy Upset and restores +2⚡."
    },
    {
      "item_id": "ITEM_PLANTAIN_TEA",
      "name": "Plantain Tummy Tea",
      "category": "remedy",
      "start_qty": 0,
      "sprite_key": "item_tea_plantain",
      "desc": "Soothing herbal infusion that cures Dora's Tummy Upset (+1⚡ penalty) and restores +2⚡."
    },
    {
      "item_id": "ITEM_TOMATO_SEED",
      "name": "Tomato Seeds",
      "category": "seed",
      "start_qty": 2,
      "sprite_key": "seed_packet",
      "desc": "Starter Primary · Solanaceae (Culinary 7d / Seeds 8d, 1×/day harvest)."
    },
    {
      "item_id": "ITEM_KALE_SEED",
      "name": "Kale Seeds",
      "category": "seed",
      "start_qty": 2,
      "sprite_key": "seed_packet",
      "desc": "Starter Primary · Brassicaceae Biennial (Culinary 6d / Yr-2 Seed 11d, 1×/day)."
    },
    {
      "item_id": "ITEM_DAIKON_SEED",
      "name": "Daikon Seeds",
      "category": "seed",
      "start_qty": 2,
      "sprite_key": "seed_packet",
      "desc": "Starter Primary/Companion · Clay Bio-Driller (Culinary 6d / Seeds 9d; Chop & Drop -18 Clay!)."
    },
    {
      "item_id": "ITEM_LUFFA_SEED",
      "name": "Luffa Seeds",
      "category": "seed",
      "start_qty": 2,
      "sprite_key": "seed_packet",
      "desc": "Starter Primary · Cucurbitaceae Vine (Young Edible 6d / Cured Sponge + Seeds 13d)."
    },
    {
      "item_id": "ITEM_CLOVER_SEED",
      "name": "Clover Seeds",
      "category": "seed",
      "start_qty": 3,
      "sprite_key": "seed_packet",
      "desc": "Starter Companion/Primary · Fabaceae Nitrogen Fixer (+4 N/day, Culinary 5d / Seeds 7d)."
    },
    {
      "item_id": "ITEM_DANDELION_SEED",
      "name": "Dandelion Seeds",
      "category": "seed",
      "start_qty": 2,
      "sprite_key": "seed_packet",
      "desc": "Starter Companion/Primary · Deep Taproot Mineral Accumulator (+3 K/day, Culinary 5d / Seeds 7d)."
    },
    {
      "item_id": "ITEM_PLANTAIN_SEED",
      "name": "Plantain Seeds",
      "category": "seed",
      "start_qty": 2,
      "sprite_key": "seed_packet",
      "desc": "Starter Companion · Compacted-Path Apothecary Herb (Culinary 5d / Seeds 7d)."
    },
    {
      "item_id": "ITEM_NASTURTIUM_SEED",
      "name": "Nasturtium Seeds",
      "category": "seed",
      "start_qty": 2,
      "sprite_key": "seed_packet",
      "desc": "Starter Companion · Aphid-Trap Flower (-50% Brassica pests, Culinary 5d / Seeds 8d)."
    },
    {
      "item_id": "ITEM_CATMINT_SEED",
      "name": "Catmint Seeds",
      "category": "seed",
      "start_qty": 2,
      "sprite_key": "seed_packet",
      "desc": "Starter Companion · Perennial Pollinator & Feline Herb (Culinary 6d / Seeds 8d)."
    }
  ],
  "landmarks": [
    {
      "landmark_id": "LM_FEEDER",
      "zone": "Zone 1 · East Porch",
      "name": "East Porch Bird Feeder",
      "domain": "plan",
      "sprite_key": "lm_feeder",
      "summary": "Morning sun perch where songbirds trade ZIP 46845 weather reports (sun/rain/wind) and drop surprise seeds."
    },
    {
      "landmark_id": "LM_GARDEN_FOG",
      "zone": "Zone 2 · Backyard Garden",
      "name": "Overgrown Legacy Garden",
      "domain": "plan",
      "sprite_key": "lm_garden_clear",
      "summary": "Waist-high spring weeds & wild Catmint hiding 6-slot guild beds and a Volunteer Cherry Tomato."
    },
    {
      "landmark_id": "LM_COMPOST",
      "zone": "Zone 3 · Compost Bay",
      "name": "Cedar Compost Bin",
      "domain": "heavy",
      "sprite_key": "lm_compost",
      "summary": "Turns Carbon Browns (Dry Leaves) + Nitrogen Greens into Rich Compost overnight (and occasional volunteer starts!)."
    },
    {
      "landmark_id": "LM_FIRE_PIT",
      "zone": "Zone 3 · Fire Pit",
      "name": "Cinder-Block Fire Pit",
      "domain": "heavy",
      "sprite_key": "lm_fire_pit",
      "summary": "3-step controlled pyrolysis (Light -> 1 task -> Tend Airflow -> 1 task -> Quench), 1 batch/day."
    },
    {
      "landmark_id": "LM_DEAD_HEDGE",
      "zone": "Zone 5 · Back Border",
      "name": "Backline Dead Hedge",
      "domain": "heavy",
      "sprite_key": "lm_dead_hedge",
      "summary": "Stacked branches sheltering wildlife while supplying cedar boards, dry leaves, and rare edge seeds/starts."
    }
  ],
  "introMilestones": [
    {
      "step": 1,
      "id": "CHECK_FEEDER",
      "title": "Morning Watch on the East Porch",
      "cat_id": "CAT_HOPE",
      "hint": "Tap Check Feeder & Weather on the highlighted East Porch Bird Feeder card.",
      "target_btn": "ACT_FEEDER"
    },
    {
      "step": 2,
      "id": "CLEAR_GARDEN_FOG",
      "title": "Part the Overgrown Garden Fog",
      "cat_id": "CAT_HOPE",
      "hint": "Have Hope part the Overgrown Legacy Garden fog—watch out for that wild Catmint breeze!",
      "target_btn": "ACT_CLEAR_GARDEN"
    },
    {
      "step": 3,
      "id": "DORA_SCOUT_SPOTS",
      "title": "Dora Scouts the Backyard Corners",
      "cat_id": "CAT_DORA",
      "hint": "With Hope giggling in a sunbeam, use nimble Dora to scout the Compost Bay, Fire Pit, and Dead Hedge.",
      "target_btn": "SCOUT_ALL"
    },
    {
      "step": 4,
      "id": "TREEGLE_CLEAR_HEDGE",
      "title": "Treegle Salvages Cedar & Leaves",
      "cat_id": "CAT_TREEGLE",
      "hint": "Use heavy-lifter Treegle to salvage 4 Cedar Boards and 3 Dry Leaves from the Backline Dead Hedge.",
      "target_btn": "ACT_CLEAR_HEDGE"
    },
    {
      "step": 5,
      "id": "TREEGLE_REBUILD_COMPOST",
      "title": "Rebuild the Cedar Compost Bin",
      "cat_id": "CAT_TREEGLE",
      "hint": "Have Treegle slot the 4 Cedar Boards into the Cedar Compost Bin.",
      "target_btn": "ACT_REBUILD_COMPOST"
    },
    {
      "step": 6,
      "id": "TREEGLE_LAYER_COMPOST",
      "title": "Layer Browns + Greens (Calls Doc!)",
      "cat_id": "CAT_TREEGLE",
      "hint": "Layer 1 Dry Leaves + 1 Greens into the Compost Bin—its earthy steam draws Doc outside!",
      "target_btn": "ACT_LAYER_COMPOST"
    },
    {
      "step": 7,
      "id": "TREEGLE_CLEAR_FIRE",
      "title": "Clear the Cinder-Block Fire Pit",
      "cat_id": "CAT_TREEGLE",
      "hint": "Switch to Treegle (or Doc) to clear brush from the Fire Pit and sift Clean Wood Ash.",
      "target_btn": "ACT_CLEAR_FIRE"
    },
    {
      "step": 8,
      "id": "DOC_GUIDE_BIOCHAR",
      "title": "3-Step Biochar Burn (1 Task Between Steps)",
      "cat_id": "CAT_DOC",
      "hint": "Run Light -> Tend Airflow -> Quench at the Fire Pit, weaving 1 yard or plot task while coals stabilize!",
      "target_btn": "ACT_BIOCHAR"
    },
    {
      "step": 9,
      "id": "DOC_SOIL_TEST",
      "title": "Expand Bed 1 & Run Doc's Paw Soil Test",
      "cat_id": "CAT_DOC",
      "hint": "Open Plots (Bed 1 auto-expands with its 6 guild slots) and run Doc's free 0⚡ Paw Soil Test.",
      "target_btn": "TAB_PLOTS"
    },
    {
      "step": 10,
      "id": "INTRO_COMPLETE",
      "title": "Homestead Crew Ready!",
      "cat_id": "CAT_HOPE",
      "hint": "Discover new Zone 6a seeds & starts, grow 6-slot guilds, and serve Wet Food to advance time!",
      "target_btn": ""
    }
  ],
  "decisionGates": {
    "DORA_RISKY_FIND": {
      "gate_id": "DORA_RISKY_FIND",
      "day": 2,
      "speaker_cat_id": "CAT_DORA",
      "badge": "Dora's Scout Arc · Fork 1",
      "title": "Mystery Sprout by the Dead Hedge",
      "prompt": "Dora's whiskers twitch at a glossy, purplish-green shoot poking through damp leaves beside the backline dead hedge. It smells faintly sweet—and a little peppery. What should Dora do?",
      "choices": [
        {
          "choice_id": "DORA_TASTE",
          "label": "Nibbled Curiosity — Taste a leaf right away",
          "sublabel": "+1⚡ Scout rush now, but causes Tummy Upset (+1⚡ cost for 3 actions/days or until cured with Tea)",
          "cat_id": "CAT_DORA",
          "stamina_delta": 1,
          "set_flag": "DORA_TUMMY_UPSET",
          "give_items": {
            "ITEM_PLANTAIN": 1
          },
          "todo": {
            "cat_id": "CAT_DOC",
            "title": "Brew Plantain or Yarrow Tea for Dora",
            "detail": "Dora sampled an unknown hedge sprout and has a mild tummy upset (+1⚡ action cost). Craft & use tea in Stash!"
          },
          "outcome": "Ouch—sour nightshade relative! Dora gets a gurgly Tummy Upset (+1⚡ cost on actions until it wears off or Doc brews Plantain/Yarrow Tea), though she spots soothing Plantain nearby (+1 Plantain)."
        },
        {
          "choice_id": "DORA_CONSULT",
          "label": "Observe First — Fetch Hope & Doc to identify it",
          "sublabel": "Permaculture Principle 1: Observe & Interact (+2 Wild Yarrow, +2 Yard Plantain, unlocks Wild Yarrow!)",
          "cat_id": "CAT_DORA",
          "stamina_delta": -1,
          "set_flag": "DORA_SAFE_ID",
          "unlock_plants": [
            "CROP_YARROW"
          ],
          "give_items": {
            "ITEM_YARROW": 2,
            "ITEM_PLANTAIN": 2,
            "ITEM_YARROW_SEED": 1
          },
          "outcome": "Smart pause! Doc identifies young bittersweet nightshade—great for native birds, bad for cat tummies—and unlocks Wild Yarrow right beside it (+2 Yarrow, +1 Yarrow Seed, +2 Plantain)."
        }
      ]
    },
    "HOPE_PATTERN_D3": {
      "gate_id": "HOPE_PATTERN_D3",
      "day": 3,
      "speaker_cat_id": "CAT_HOPE",
      "badge": "Hope's Systems Arc · Fork 1",
      "title": "Sun-Puddles & Eaves Runoff Pattern",
      "prompt": "From the East Porch railing, Hope watches morning dew drip off the downspout toward the yard slope while golden sunbeams warm the legacy beds. How should she map today's energy flow?",
      "choices": [
        {
          "choice_id": "HOPE_SWALE_ROUTE",
          "label": "Catch & Store Water — Scratch a shallow drip furrow to the beds",
          "sublabel": "Principle 2: +15 Soil Water across all unlocked garden beds & +1 Dry Leaves",
          "cat_id": "CAT_HOPE",
          "stamina_delta": -2,
          "plot_water_delta": 15,
          "give_items": {
            "ITEM_LEAVES": 1
          },
          "outcome": "Hope guides Treegle to scratch a gentle contour channel from the eaves, soaking +15% moisture evenly into all unlocked soil beds."
        },
        {
          "choice_id": "HOPE_SUN_MAP",
          "label": "Microclimate Sun-Map — Log warm pockets for Three Sisters & Guilds",
          "sublabel": "Principle 7: Unlocks & grants +2 Corn, +2 Bean & +2 Marigold Seeds +2⚡ Hope inspiration",
          "cat_id": "CAT_HOPE",
          "stamina_delta": 2,
          "unlock_plants": [
            "CROP_SWEET_CORN",
            "CROP_BUSH_BEAN",
            "CROP_MARIGOLD"
          ],
          "give_items": {
            "ITEM_CORN_SEED": 2,
            "ITEM_BEAN_SEED": 2,
            "ITEM_MARIGOLD_SEED": 2
          },
          "outcome": "By napping in three sun-puddles across Zone 2, Hope maps the warmest guild pockets and uncovers Three Sisters & Marigold seed packets tucked under the porch bench!"
        }
      ]
    },
    "TREEGLE_CHARLIE_CLASH": {
      "gate_id": "TREEGLE_CHARLIE_CLASH",
      "day": 4,
      "speaker_cat_id": "CAT_TREEGLE",
      "badge": "Treegle's Builder Arc · Fork 1",
      "title": "Creeping Charlie Mat at Bed 2",
      "prompt": "Scalloped, mint-scented Creeping Charlie runners are creeping across the damp border of Bed 2. Treegle flexes his white-booted paws—rip the mat out fast, or smother it with sheet mulch?",
      "choices": [
        {
          "choice_id": "TREEGLE_RIP_CHARLIE",
          "label": "Brute-Force Claw Rip — Tear out every runner now",
          "sublabel": "Fast clear (+3 Creeping Charlie for compost), but snaps nodes into wet clay (+8% Clay on Bed 2)",
          "cat_id": "CAT_TREEGLE",
          "stamina_delta": -2,
          "target_plot": "PLOT_2",
          "plot_clay_delta": 8,
          "plot_n_delta": -5,
          "give_items": {
            "ITEM_CREEPING_CHARLIE": 3
          },
          "outcome": "Treegle rips out a huge pile of aromatic runners for the compost bin, though clawing wet subsoil packs Bed 2's clay tighter (+8% Clay) and leaves stem nodes behind!"
        },
        {
          "choice_id": "TREEGLE_SHEET_MULCH",
          "label": "Sheet-Mulch Smother — Layer Dry Leaves on the edge",
          "sublabel": "Principle 6 & 11: Uses -1 Dry Leaves, softens Bed 2 (-8% Clay, +10 N, +8 K, unlocks Winter Squash!)",
          "cat_id": "CAT_TREEGLE",
          "stamina_delta": -2,
          "item_costs": {
            "ITEM_LEAVES": 1
          },
          "target_plot": "PLOT_2",
          "plot_clay_delta": -8,
          "plot_n_delta": 10,
          "plot_k_delta": 8,
          "unlock_plants": [
            "CROP_WINTER_SQUASH"
          ],
          "give_items": {
            "ITEM_WINTER_SQUASH_SEED": 2
          },
          "outcome": "Treegle blankets the edge in thick leaf litter (-1 Dry Leaves), starving Creeping Charlie of light while earthworms soften Bed 2 (-8% Clay, +10 N) and uncovering Winter Squash seeds!"
        }
      ]
    },
    "DOC_SOIL_RX_D5": {
      "gate_id": "DOC_SOIL_RX_D5",
      "day": 5,
      "speaker_cat_id": "CAT_DOC",
      "badge": "Doc's Soil & Apothecary Arc · Fork 1",
      "title": "Midwest Hardpan Clay Prescription",
      "prompt": "Doc presses a brown tabby paw into Bed 3's dense Pewamo/Blount subsoil. 'Classic Heartland clay,' he murmurs. 'Rich in locked minerals, low in air pockets. How should we open it up?'",
      "choices": [
        {
          "choice_id": "DOC_TAPROOT_RX",
          "label": "Biological Tillage — Seed Daikon, Dandelion & Clover taproots",
          "sublabel": "Principle 9 (Small & Slow): +2 Daikon, +2 Dandelion & +2 Clover Seeds, +6 P/K on Bed 3",
          "cat_id": "CAT_DOC",
          "stamina_delta": -1,
          "target_plot": "PLOT_3",
          "plot_p_delta": 6,
          "plot_k_delta": 6,
          "give_items": {
            "ITEM_DAIKON_SEED": 2,
            "ITEM_DANDELION_SEED": 2,
            "ITEM_CLOVER_SEED": 2
          },
          "outcome": "Doc prescribes deep Daikon & Dandelion taproots to bio-drill natural air channels into Fort Wayne clay without heavy digging!"
        },
        {
          "choice_id": "DOC_MINERAL_RX",
          "label": "Mineral & Carbon Boost — Top-dress with Wood Ash & Biochar",
          "sublabel": "Immediate structure relief on Bed 3 (-10% Clay, +12 K, +1 Clean Wood Ash)",
          "cat_id": "CAT_DOC",
          "stamina_delta": -2,
          "target_plot": "PLOT_3",
          "plot_clay_delta": -10,
          "plot_k_delta": 12,
          "give_items": {
            "ITEM_WOOD_ASH": 1
          },
          "outcome": "Calcium and potassium ions in clean wood ash flocculate sticky clay platelets into crumbly aggregates (-10% Clay on Bed 3)."
        }
      ]
    },
    "TREEGLE_CHAR_D6": {
      "gate_id": "TREEGLE_CHAR_D6",
      "day": 6,
      "speaker_cat_id": "CAT_TREEGLE",
      "badge": "Treegle's Builder Arc · Fork 2",
      "title": "Inoculating Fresh Fire-Pit Biochar",
      "prompt": "Treegle and Doc inspect glowing embers in the cinder-block fire pit. Raw charcoal acts like a dry sponge until 'charged' with biology. How should we quench today's burn?",
      "choices": [
        {
          "choice_id": "TREEGLE_TEA_QUENCH",
          "label": "Biological Charge — Quench with herbal steep & compost crumbs",
          "sublabel": "+2 Charged Biochar & +8 N / +6 P across all unlocked plots",
          "cat_id": "CAT_TREEGLE",
          "stamina_delta": -2,
          "plot_n_delta": 8,
          "plot_p_delta": 6,
          "give_items": {
            "ITEM_BIOCHAR": 2
          },
          "outcome": "Steam hisses as beneficial microbes colonize the porous carbon lattice—producing 2 Charged Biochar ready to lock fertility into any guild bed!"
        },
        {
          "choice_id": "TREEGLE_ASH_QUENCH",
          "label": "Cool Mist & Ash Sift — Maximize potassium wood ash",
          "sublabel": "+1 Charged Biochar, +3 Clean Wood Ash, & -6% Clay across all unlocked beds",
          "cat_id": "CAT_TREEGLE",
          "stamina_delta": -2,
          "plot_clay_delta": -6,
          "give_items": {
            "ITEM_BIOCHAR": 1,
            "ITEM_WOOD_ASH": 3
          },
          "outcome": "Careful sifting yields a generous pan of mineral-dense Wood Ash alongside Charged Biochar to sweeten heavy Midwest clay."
        }
      ]
    },
    "HOPE_GUILD_D9": {
      "gate_id": "HOPE_GUILD_D9",
      "day": 9,
      "speaker_cat_id": "CAT_HOPE",
      "badge": "Hope's Systems Arc · Fork 2",
      "title": "Catmint Corner & Pollinator Guild",
      "prompt": "Warm mid-spring sun has the porch Catmint humming with native bumblebees—and tempting Treegle and Doc into midday belly-flops. How should Hope organize the border guild?",
      "choices": [
        {
          "choice_id": "HOPE_GUILD_INTERPLANT",
          "label": "Integrate Guild — Ring beds with Nasturtium, Marigold & Onion seeds",
          "sublabel": "Principle 8: Unlocks Marigold & Green Onion (+2 each +2 Nasturtium Seeds, +8 N/P/K)",
          "cat_id": "CAT_HOPE",
          "stamina_delta": -2,
          "plot_n_delta": 8,
          "plot_p_delta": 8,
          "plot_k_delta": 8,
          "unlock_plants": [
            "CROP_MARIGOLD",
            "CROP_GREEN_ONION"
          ],
          "give_items": {
            "ITEM_NASTURTIUM_SEED": 2,
            "ITEM_MARIGOLD_SEED": 2,
            "ITEM_ONION_SEED": 2
          },
          "outcome": "Hope stocks the Companion seed tray and weaves nematode-suppressing Marigolds and scent-masking Green Onions around the vegetable guilds!"
        },
        {
          "choice_id": "HOPE_HARVEST_MINT",
          "label": "Prune & Bundle — Harvest fragrant Catmint & Yarrow cuttings",
          "sublabel": "+3 Catmint Sprigs, +2 Wild Yarrow, & +1 Yarrow Calm Tea",
          "cat_id": "CAT_HOPE",
          "stamina_delta": -1,
          "give_items": {
            "ITEM_CATMINT": 3,
            "ITEM_YARROW": 2,
            "ITEM_YARROW_TEA": 1
          },
          "outcome": "Hope neatly trims back the vigorous Catmint tips before anyone naps on them, stocking Doc's apothecary basket."
        }
      ]
    },
    "DORA_HEDGE_FIND_D10": {
      "gate_id": "DORA_HEDGE_FIND_D10",
      "day": 10,
      "speaker_cat_id": "CAT_DORA",
      "badge": "Dora's Scout Arc · Fork 2",
      "title": "Hollow Log & Mason Bee Discovery",
      "prompt": "Tucked inside a weathered cedar log along the Zone 5 dead hedge, Dora spots shiny blue-black native mason bees carrying yellow pollen pellets into tiny wood tunnels.",
      "choices": [
        {
          "choice_id": "DORA_BEE_SANCTUARY",
          "label": "Protect Habitat — Mark the log as a Mason Bee Sanctuary",
          "sublabel": "Principle 11: +10 P/K pollination boost on all beds, unlocks Pepper & Summer Squash (+2 seeds each)",
          "cat_id": "CAT_DORA",
          "stamina_delta": -1,
          "plot_p_delta": 10,
          "plot_k_delta": 10,
          "unlock_plants": [
            "CROP_PEPPER",
            "CROP_SUMMER_SQUASH"
          ],
          "give_items": {
            "ITEM_PEPPER_SEED": 2,
            "ITEM_SQUASH_SEED": 2
          },
          "outcome": "Dora guards the dead-hedge bee hotel! Gentle orchard mason bees surge across Tomatoes, Peppers, Squash, and Luffa."
        },
        {
          "choice_id": "DORA_BARK_SALVAGE",
          "label": "Harvest Loose Bark & Leaf Mold — Fuel Compost & Beds",
          "sublabel": "+4 Dry Leaves, +2 Rich Compost, & +2 Burdock",
          "cat_id": "CAT_DORA",
          "stamina_delta": -2,
          "give_items": {
            "ITEM_LEAVES": 4,
            "ITEM_COMPOST": 2,
            "ITEM_BURDOCK": 2
          },
          "outcome": "Leaving the bee tunnels undisturbed, Dora scoops rich fungal leaf mold from beneath the dead hedge to supercharge the compost bin."
        }
      ]
    },
    "DOC_APOTHECARY_D11": {
      "gate_id": "DOC_APOTHECARY_D11",
      "day": 11,
      "speaker_cat_id": "CAT_DOC",
      "badge": "Doc's Soil & Apothecary Arc · Fork 2",
      "title": "Zone 0 Screen Door & The VR Humans",
      "prompt": "Inside the house, blue VR headset glow flickers behind the blinds—the humans almost forgot to refill the afternoon kibble bowl. Doc gathers fresh herbs on the back porch.",
      "choices": [
        {
          "choice_id": "DOC_PORCH_STEAM",
          "label": "Aromatic Porch Steep — Waft Yarrow & Catmint through the screen",
          "sublabel": "Gently rouses the humans! +1 Extra Daily Kibble charge today & +2 Cherry Tomatoes",
          "cat_id": "CAT_DOC",
          "stamina_delta": -1,
          "bonus_kibble": 1,
          "give_items": {
            "ITEM_TOMATO": 2
          },
          "outcome": "A warm breeze carries Yarrow, Catmint, and fresh tomato scent inside—a human steps out blinking in the sunshine, tops up the kibble bowl (+1 Kibble!), and smiles at the thriving guild beds."
        },
        {
          "choice_id": "DOC_CREW_TONIC",
          "label": "Crew Restorative Tonic — Brew teas for late-Spring harvest push",
          "sublabel": "+2 Yarrow Calm Tea, +2 Plantain Tummy Tea, & +2⚡ for Doc",
          "cat_id": "CAT_DOC",
          "stamina_delta": 2,
          "give_items": {
            "ITEM_YARROW_TEA": 2,
            "ITEM_PLANTAIN_TEA": 2
          },
          "outcome": "Doc bottles four batches of soothing herbal tea so the whole feline crew stays sharp through the final Spring harvest."
        }
      ]
    }
  },
  "storyBeats": [
    {
      "day": 1,
      "cat_id": "CAT_HOPE",
      "title": "Day 1 · Morning Sun on the East Porch",
      "text": "The humans slip back into their glowing VR headsets without setting out afternoon Dry Kibble today. Hope steps onto the sunlit East Porch, spotting an American Robin by the bird feeder and a wild Volunteer Tomato tangling through the foggy backyard garden.",
      "gate_id": null
    },
    {
      "day": 2,
      "cat_id": "CAT_DORA",
      "title": "Day 2 · Whispers Along the Dead Hedge (Kibble Unlocked!)",
      "text": "Dry Kibble (2/2) is back on the porch today—and the Neighbor Fence Swap is open! With morning dew lifting, Dora's curled tail bounces toward the backline dead hedge where an unfamiliar glossy sprout catches her nose.",
      "gate_id": "DORA_RISKY_FIND"
    },
    {
      "day": 3,
      "cat_id": "CAT_HOPE",
      "title": "Day 3 · Reading the Roof & Sun Patterns",
      "text": "Hope climbs the porch railing to trace how morning sunbeams and roof runoff cross the 0.33-acre lot before the crew tends today's sprouting guild beds.",
      "gate_id": "HOPE_PATTERN_D3"
    },
    {
      "day": 4,
      "cat_id": "CAT_TREEGLE",
      "title": "Day 4 · Scalloped Runners at Bed 2",
      "text": "Treegle's white boots stop short at Bed 2: fragrant Creeping Charlie runners are spilling out of the damp lawn edge toward the raised beds.",
      "gate_id": "TREEGLE_CHARLIE_CLASH"
    },
    {
      "day": 5,
      "cat_id": "CAT_DOC",
      "title": "Day 5 · Paw-Testing the Heartland Clay",
      "text": "Doc makes his morning rounds across all three plots, pressing a gentle paw into the Pewamo/Blount clay to track overnight N-P-K uptake and moisture.",
      "gate_id": "DOC_SOIL_RX_D5"
    },
    {
      "day": 6,
      "cat_id": "CAT_TREEGLE",
      "title": "Day 6 · Pyrolysis & Porous Carbon (Last Spring Frost Passes!)",
      "text": "Average Zone 6a last frost clears today—warm-season Tomatoes, Peppers, Beans, Corn, and Luffa enter their prime planting window! Glowing embers crackle in the fire pit as Doc joins Treegle.",
      "gate_id": "TREEGLE_CHAR_D6"
    },
    {
      "day": 7,
      "cat_id": "CAT_HOPE",
      "title": "Day 7 · Mid-Spring Check-In & Purslane Emergence",
      "text": "One full week into Spring! Warm soil wakes wild Purslane along sunny edges, and maturing guild crops reach Culinary Maturity (or hold longer for Botanical heirloom seeds!).",
      "gate_id": null
    },
    {
      "day": 8,
      "cat_id": "CAT_DORA",
      "title": "Day 8 · April Showers & Earthworm Castings",
      "text": "An overnight spring shower drums on the porch roof, soaking +12% moisture into every bed and bringing earthworms to the surface beneath mulched roots.",
      "gate_id": null,
      "weather_rain_bonus": 12
    },
    {
      "day": 9,
      "cat_id": "CAT_HOPE",
      "title": "Day 9 · Pollinators & The Catmint Corner",
      "text": "Bumblebees and hoverflies dance above the Catmint border while Treegle eyes the patch for an afternoon roll. Hope considers how to weave companion flowers into the guild.",
      "gate_id": "HOPE_GUILD_D9"
    },
    {
      "day": 10,
      "cat_id": "CAT_DORA",
      "title": "Day 10 · Buzzing in the Dead Hedge",
      "text": "While scouting the Zone 5 dead hedge for dry leaves, starts, and wild herbs, Dora hears a gentle hum inside an old cedar log.",
      "gate_id": "DORA_HEDGE_FIND_D10"
    },
    {
      "day": 11,
      "cat_id": "CAT_DOC",
      "title": "Day 11 · The Quiet House & The Screen Door",
      "text": "Late-spring warmth fills the yard while the humans linger inside their virtual worlds. Doc sets his apothecary mortar on the back porch.",
      "gate_id": "DOC_APOTHECARY_D11"
    },
    {
      "day": 12,
      "cat_id": "CAT_TREEGLE",
      "title": "Day 12 · Trellis Vines & Compost Gold",
      "text": "Climbing Luffa tendrils reach for the warm sun while cured compost darkens the clay across Zone 2. Two days remain before Spring's seasonal transition!",
      "gate_id": null
    },
    {
      "day": 13,
      "cat_id": "CAT_HOPE",
      "title": "Day 13 · Humans Deep in Simulation (1 Kibble/Day)",
      "text": "The humans are deeply immersed in their headsets today—only 1 afternoon Dry Kibble refill is set out, so our garden harvest and herbal teas carry the crew!",
      "gate_id": null
    },
    {
      "day": 14,
      "cat_id": "CAT_ALL",
      "title": "Day 14 · Hope's 11th Birthday & Spring Finale!",
      "text": "Final day of Spring on the 0.33-acre Heartland homestead! Bring in ready crops, check your N-P-K balance, and serve Wet Food tonight to manage your Season-End Transitions and view your Spring Recap!",
      "gate_id": null
    }
  ],
  "weatherPool": [
    {
      "id": "WX_ROBIN_SUN",
      "bird": "American Robin",
      "weather_key": "MILD_SUN",
      "sun_hours": 7.5,
      "rain_water": 6,
      "headline": "62°F · Crisp Morning Sun (7.5h Sun)",
      "detail": "Robin hops along the East Porch rail: 'Earthworms are near the surface—prime morning for soil testing and sowing companion guilds!'"
    },
    {
      "id": "WX_JAY_BREEZE",
      "bird": "Blue Jay",
      "weather_key": "WINDY_DRY",
      "sun_hours": 8.0,
      "rain_water": 2,
      "headline": "58°F · Brisk Prairie Breeze (-10% Transplant)",
      "detail": "Blue Jay calls from the oak limb: 'Dry afternoon wind incoming—watch fragile transplants and keep Squash mulch & biochar beds hydrated!'"
    },
    {
      "id": "WX_CHICKADEE_DEW",
      "bird": "Black-Capped Chickadee",
      "weather_key": "CLOUDY_MIST",
      "sun_hours": 5.5,
      "rain_water": 12,
      "headline": "55°F · Heavy Morning Dew (+10% Transplant)",
      "detail": "Chickadee flits by the feeder: 'Cool misty morning—ideal for transplanting delicate Starts (+10% survival) and layering compost!'"
    },
    {
      "id": "WX_BLACKBIRD_SHOWER",
      "bird": "Red-Winged Blackbird",
      "weather_key": "CLOUDY_MIST",
      "sun_hours": 5.0,
      "rain_water": 16,
      "headline": "64°F · Passing Spring Shower (+10% Transplant)",
      "detail": "Red-Winged Blackbird trills: 'Gentle mist & rain rolling across the creek—check clay drainage and N-P-K uptake across your beds!'"
    },
    {
      "id": "WX_DOVE_WARM",
      "bird": "Mourning Dove",
      "weather_key": "HEATWAVE_85F",
      "sun_hours": 9.5,
      "rain_water": 0,
      "headline": "85°F · Warm Golden Surge (-20% Transplant)",
      "detail": "Mourning Dove coos on the eaves: 'Hot afternoon sunbeams ahead—fruiting Corn, Tomatoes, and Luffa love it, but avoid transplanting in midday heat!'"
    }
  ]
};