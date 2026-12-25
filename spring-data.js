// Purr-maculture v6.2.0-c-spring-mvp - Spring Story, Intro, Guides, Unlock Modals, Skills, Crew, Weather & Items
// Schema Version: 6.2c (Zero em dashes, plain-language first, generalized Midwest suburban yard)
(function () {
  "use strict";

  window.PURR_SPRING_DATA = {
    version: "6.2.0-c2b-spring-mvp",
    schemaVersion: "6.2c2a",

    // US-1.1 & US-1.7: 5-Card Day-0 Intro starting with Display Preference (Zero Scrolling, Plain Language)
    introCards: [
      {
        step: 1,
        badge: "Display Preference",
        scene: "intro_yard",
        title: "Choose Your Yard Look",
        subtitle: "Pick how Purr-maculture looks right away. Switch anytime in Settings.",
        body: "System follows your device theme automatically, Light stays warm and papery, and Dark feels cozy at night.",
        isThemePicker: true
      },
      {
        step: 2,
        badge: "Act I: Spring Wake-Up",
        scene: "intro_yard",
        title: "Purr-maculture: The Backyard Crew",
        subtitle: "A Midwest suburban yard, four clever cats, and living soil waiting to wake up.",
        body: "Guide four backyard cats as they turn packed spring clay into thriving garden guilds, one cozy day at a time."
      },
      {
        step: 3,
        badge: "An Absolute Travesty",
        scene: "intro_screens",
        title: "The Humans Forgot the Garden",
        subtitle: "Glowing screens and AI gadgets stole all their attention.",
        body: "The humans used to tend this yard every spring. Now dinner bowls run late and the garden sits tangled, so the cats are taking charge to feed the soil and win their humans back."
      },
      {
        step: 4,
        badge: "Meet Your Crew",
        scene: "intro_crew",
        title: "Four Cats, Four Specialties",
        subtitle: "Each cat saves -1 energy on their specialty and grows their own permaculture skill tree.",
        isCrewGrid: true
      },
      {
        step: 5,
        badge: "Day 1 Kickoff",
        scene: "intro_feeder",
        title: "Hope Starts Watch on the Porch",
        subtitle: "Watch before you dig.",
        body: "Start by checking the East Porch Bird Feeder for weather, clearing the yard edge to wake Dora, calling Treegle to build Compost and the Cold Frame, and ending Day 1 with Wet Food. Dry Kibble unlocks on Day 5.",
        cta: "Start Hope's Day 1 Watch"
      }
    ],

    // US-1.9: 5-Part Just-in-Time Plain-English Overview Modals (Zero Raw Math, BUG-11 Hidden Until Unlocked)
    overviewModals: {
      cozy_start: {
        id: "cozy_start",
        flagKey: "seen_overview_cozy_start",
        title: "Cozy Tips & Daily Rhythm",
        badge: "Part 1 of 5",
        icon: "cat_hope",
        summary: "No timers, no failure states, just one cozy spring day at a time.",
        items: [
          { label: "One Focus at a Time", text: "Follow the top card and gentle orange pulse rings whenever you want a hint." },
          { label: "Switch Cats to Save Energy", text: "Each cat saves 1 energy on their specialty: Hope plans, Dora scouts, Treegle builds, Doc tests soil." },
          { label: "Wet Food Ends the Day", text: "When your crew winds down, tap Serve Wet Food in the bottom dock to rest cats and grow crops overnight." }
        ],
        cta: "Start Day 1"
      },
      first_bed: {
        id: "first_bed",
        flagKey: "seen_overview_first_bed",
        title: "Your First Garden Bed",
        badge: "Part 2 of 5",
        icon: "crop_clover",
        summary: "Quick tour of planting spots, Soil Tests, Water, and all 4 amendments.",
        items: [
          { label: "Primary vs. Companion", text: "Primary spots fit main veggies. Companion spots hold flowers, herbs, or clover that help neighbors." },
          { label: "Soil Test & Water", text: "Tap Soil Test with Doc each morning to see Good, Okay, or Bad tiers. Water keeps soil moist so roots grow steadily." },
          { label: "Compost & Mulch", text: "Compost feeds soil nutrients and loosens clay. Mulch blankets soil with leaves so water lasts longer." },
          { label: "Biochar & Wood Ash", text: "Biochar helps clay drain and hold moisture long-term. Wood Ash adds mineral strength and helps sticky clay crumble." }
        ],
        cta: "See Spot Tour"
      },
      weed_sort: {
        id: "weed_sort",
        flagKey: "seen_overview_weed_sort",
        title: "Overwintered Plants & Soil Prep",
        badge: "Part 3 of 5",
        icon: "crop_dandelion",
        summary: "Outdoor beds carry leftovers from winter before fresh seeds go in.",
        items: [
          { label: "Weed & Sort Choices", text: "Save helpful herbs to Stash, Chop & Drop cover crops for free mulch, and Pull & Discard invasive spreaders." },
          { label: "Watch Cool Compost", text: "Tossing live invasive runners into cool backyard compost lets them sprout back later." },
          { label: "2-Day Prep Rhythm", text: "Clearing the last leftover sets Soil Prep Day: water, mulch, or amend today, then plant fresh seeds tomorrow morning." }
        ],
        cta: "Got It"
      },
      cold_frame_dora: {
        id: "cold_frame_dora",
        flagKey: "seen_overview_cold_frame_dora",
        title: "Cold Frame & Dora's Bonus",
        badge: "Part 4 of 5",
        icon: "cold_frame",
        summary: "Your first sheltered seed is in the ground!",
        items: [
          { label: "Warm Early-Spring Pocket", text: "The Cold Frame traps sunlight and blocks chilly night air, letting warm crops start safely during Days 1 to 5 Frost Watch." },
          { label: "Dora's Scouting Bonus", text: "Dora is your fast explorer: switching to her saves 1 energy on planting, harvesting, weed sorting, and foraging." },
          { label: "Upgrade More Beds Later", text: "If you find a Salvaged Window Pane, use it from Stash to turn Bed 2 through Bed 5 into extra Cold Frames." }
        ],
        cta: "Keep Planting"
      },
      first_harvest: {
        id: "first_harvest",
        flagKey: "seen_overview_first_harvest",
        title: "Ready to Harvest & Plant Card Guide",
        badge: "Part 5 of 5",
        icon: "crop_tomato",
        summary: "A crop is ripe! Here is how simplified plot tiles and shorthand pills work.",
        items: [
          { label: "Harvest vs. Chop & Drop", text: "Tap a Ready crop to harvest fresh food or seeds. When a crop is Spent, Chop & Drop leaves roots in soil for free mulch." },
          { label: "Why Tiles Stay Calm", text: "Plot tiles show just the sprite, short name, and one status cue. Tap any tile to see days grown, guild pairs, and actions." }
        ],
        showExampleCard: true,
        cta: "Got It"
      }
    },

    // US-1.8: Just-in-Time Short Unlock Modals (Zero Scroll, Plain English, Zero Raw Formulas)
    unlockModals: {
      soil_test_npk: {
        id: "soil_test_npk",
        title: "Doc's Paw Soil Test & N-P-K",
        badge: "New Mechanic",
        icon: "cat_doc",
        how_it_works: "Plants eat three main soil foods: N (Nitrogen) grows green leaves, P (Phosphorus) builds strong roots and blooms, and K (Potassium) keeps stems hardy and healthy. Each morning, soil health stays hidden until Doc checks a bed with his paws, showing a simple Good, Okay, or Bad readout.",
        what_to_do_next: "Switch to Doc in the bottom bar, open a bed on Plots, and tap Soil Test in the top-right corner of the bed."
      },
      planting_guilds: {
        id: "planting_guilds",
        title: "Planting & Helper Guilds",
        badge: "New Mechanic",
        icon: "crop_nasturtium",
        how_it_works: "Primary spots grow main vegetables, while Companion spots grow helper flowers, herbs, or clover. Good neighbors shield veggies from pests, shade soil moisture, and share natural plant food.",
        what_to_do_next: "Pick a green-highlighted seed at the top of the list for your current season, and watch for helper tags."
      },
      harvest_chop_drop: {
        id: "harvest_chop_drop",
        title: "Harvesting & Chop-and-Drop",
        badge: "New Mechanic",
        icon: "crop_clover",
        how_it_works: "Tap any planted crop to harvest ripe food or cut it back. Once a plant finishes its harvests (Spent), it stops feeding the soil and waits to be rotated. Chop & Drop cuts stems at ground level to make renewable free mulch while roots loosen clay and feed microbes.",
        what_to_do_next: "Tap a Ready crop to harvest, or tap a Spent plant and choose Chop & Drop to add free mulch and feed the next crop."
      },
      dry_kibble: {
        id: "dry_kibble",
        title: "Dry Kibble Bowls Unlocked!",
        badge: "Day 5 Milestone",
        icon: "cat_hope",
        how_it_works: "Dry Kibble gives every unlocked cat a quick mid-day energy boost (+4 energy each) so your crew can finish tending all three garden beds, compost, and biochar in one day.",
        what_to_do_next: "Spend energy across your cats first, then tap Kibble in the bottom-left dock when the crew is ready for a refill."
      },
      skill_points: {
        id: "skill_points",
        title: "Per-Cat Skill Tree Points",
        badge: "New Mechanic",
        icon: "cat_treegle",
        how_it_works: "Each cat leads one permaculture skill tree. Doing actions in that area fills that tree's XP bar and earns points you spend right inside that same tree. Every unlock boosts that cat's specialty and permanently adds +2 Max Energy.",
        what_to_do_next: "Open the Crew tab whenever you see the orange dot and tap Unlock on a ready skill."
      },
      fence_swap: {
        id: "fence_swap",
        title: "Yard Forage & Fence Swap",
        badge: "New Mechanic",
        icon: "critter_chipmunk",
        how_it_works: "Scouting the yard finds dry leaves, wild herbs, and occasional new plants up to 5 times per day. Once a day, you can also trade 2 Dry Leaves with a friendly woodland neighbor at the fence for fresh seeds or supplies.",
        what_to_do_next: "Switch to Dora (she saves energy on scouting) to forage for herbs and swap leaves at the fence."
      }
    },

    // US-1.2 & US-1.3: First-Activation & On-Demand (?) Field Guides
    fieldGuides: {
      cold_frame: {
        id: "cold_frame",
        title: "Mini Sun-Box (Cold Frame)",
        bucket: "Energy, Water & Yield",
        icon: "cold_frame",
        summary: "A low clear-topped box that traps early spring sun and blocks chilly frost air.",
        how_it_works: "Build it with Treegle on Day 1. Warm crops like Cherry Tomato stay protected inside even during Days 1 to 5 frost watch.",
        real_world: "Cold frames extend growing seasons by creating a small warm pocket (microclimate) using only sunlight."
      },
      compost: {
        id: "compost",
        title: "Cedar Compost Bin",
        bucket: "Observation & Foundation",
        icon: "compost",
        summary: "Turns dead leaves and fresh plant scraps into dark, crumbly plant food overnight.",
        how_it_works: "Mix 1 Dry Leaves (Browns) + 1 Fresh Greens, sleep overnight, and tap Gather Compost the next morning to collect +2 Rich Compost. Keep live invasive runners out of cool compost!",
        real_world: "Balancing carbon-rich Browns with nitrogen-rich Greens feeds soil microbes, while cool backyard piles cannot kill tough invasive roots."
      },
      biochar: {
        id: "biochar",
        title: "Backyard Fire Pit (Biochar)",
        bucket: "Energy, Water & Yield",
        icon: "biochar",
        summary: "Slow low-oxygen charring turns woody leaves into a permanent soil sponge.",
        how_it_works: "3 steps: Light Pit (2 Leaves) -> do 1 to 4 other actions -> Tend Airflow -> do 1 to 4 other actions -> Quench & Collect. Waiting 5 actions burns out the coals (retry allowed with spare leaves). Biochar helps beds hold water longer rather than adding water directly.",
        real_world: "Charged biochar holds water and nutrients inside tiny charcoal pores so hard clay drains and breathes better."
      },
      plots_overview: {
        id: "plots_overview",
        title: "Garden Plots & Early Prep",
        bucket: "Observation & Foundation",
        icon: "crop_clover",
        summary: "Every bed shares living soil: Leaf food (N), Root food (P), Strength (K), Water, Clay, and Mulch.",
        how_it_works: "Tap a bed to open it (only one bed stays open at a time). Sort leftover weeds first, run Doc's Paw Soil Test in the top corner to reveal today's Good / Okay / Bad status, and mulch with Dry Leaves or Chop & Drop (renewable free mulch from cover crops and spent stems).",
        real_world: "Protecting soil with leaf mulch, Chop & Drop plant clippings, and living roots reduces water loss and loosens compacted clay without heavy digging."
      },
      plot_detail: {
        id: "plot_detail",
        title: "Plant Spots, Guilds & Harvests",
        bucket: "Guilds, Edges & Feedback",
        icon: "crop_tomato",
        summary: "Primary spots grow main crops; Companion spots grow helper flowers, herbs, or cover crops.",
        how_it_works: "Tap any planted crop to Harvest, Chop & Drop, or Rip Out. Good neighbors boost growth; main crops in Companion spots crowd the bed. Out of Dry Leaves? Chop & Drop turns spent plants and cover crops into renewable free mulch right on the bed.",
        real_world: "Polyculture guilds pair plants that help each other with nitrogen, shade, pollination, and pest decoys."
      },
      weed_sort: {
        id: "weed_sort",
        title: "Early-Spring Weed & Sort",
        bucket: "Observation & Foundation",
        icon: "crop_dandelion",
        summary: "Not every wild plant in a bed is bad. Look closely before pulling!",
        how_it_works: "Save beneficial herbs (Dandelion, Plantain, Yarrow) to Stash, Chop & Drop overwintered cover crops (Clover, Daikon) for renewable free mulch that costs zero Dry Leaves, and Pull & Discard invasive spreaders (Creeping Charlie, Thistle) instead of composting live runners.",
        real_world: "Live invasive roots and seeds can survive cool backyard compost piles and spread right back into garden beds. Cutting clean greens at the base builds free mulch in place."
      }
    },

    // US-4.22: In-Game Planned Releases & Roadmap (Suggested by Tester Nate Harris)
    plannedReleases: {
      suggestedBy: "Nate Harris",
      currentVersion: "v6.2.0-c-spring-mvp",
      nextReleaseTitle: "Next Up: Season 1 Public Beta on itch.io & Offline App",
      nextReleaseSummary: "We are polishing the full 14-day Spring Season 1 experience so you can install Purrmaculture right to your phone home screen, play completely offline, and support the backyard cats on itch.io with a Pay-What-You-Want release.",
      milestones: [
        {
          tag: "Live Now (6.2C)",
          title: "Balanced Energy, Per-Cat Skill Trees & Plain-English Guides",
          detail: "28-energy crew pacing, per-tree skill points (+2 Max Energy per unlock), 3-tier stoplight soil tests, short mechanic unlock modals, and Day 14 telemetry sharing."
        },
        {
          tag: "Next Pass (6.2C Polish)",
          title: "Light & Dark Themes, Large Text & Neighborhood Visitors",
          detail: "System/Light/Dark mode prompt, larger readable text option, 3-tab Log Book, Miss Brenda's Porch, and Hope's Day 14 Birthday celebration."
        },
        {
          tag: "Milestone 1 (v1.0.0)",
          title: "Full 14-Day Spring Release (itch.io + Offline PWA)",
          detail: "Installable full-screen web app with local offline SQLite, formal HTTPS hosting, and public $0 Pay-What-You-Want itch.io launch."
        },
        {
          tag: "Future Seasons",
          title: "Summer, Autumn, Winter & Year 2 Deep Systems",
          detail: "Seasonal story packs, 5-level progressive soil/weather detail unlocks, optional cat customization (suggested by Jeremy Porter), and Year 2 per-plant care."
        }
      ]
    },

    catmintBreezeEvent: {
      title: "Catmint Breeze on the Porch!",
      body: "As Hope clears the tall grass along the yard edge, a sweet wave of Catmint drifts past her whiskers. Hope gets Catmint Giggles (3 turns), and 1-year-old Dora bounds outside with salvaged Cold Frame parts and Dry Leaves!"
    },

    // BUG-7 & US-2.5: Canonical cast coats/lore + approved 28 starting base energy (6/7/8/7) + 1-to-1 primary trees
    cats: [
      {
        cat_id: "CAT_HOPE",
        name: "Hope",
        age_years: 11,
        birthday_season: "Spring",
        role_title: "Porch Observer & Planner",
        domain: "plan",
        primary_bucket_id: "BUCKET_SYSTEMS",
        specialty_discount: 1,
        max_stamina: 6,
        unlocked_default: 1,
        sprite_key: "cat_hope",
        bio: "Black-and-white tuxedo matriarch who watches sun, rain, and birds before anyone digs."
      },
      {
        cat_id: "CAT_DORA",
        name: "Dora",
        age_years: 1,
        birthday_season: "Summer",
        role_title: "Nimble Scout & Planter",
        domain: "scout",
        primary_bucket_id: "BUCKET_GUILDS",
        specialty_discount: 1,
        max_stamina: 7,
        unlocked_default: 0,
        sprite_key: "cat_dora",
        bio: "Small tabby explorer with alert ears who scouts seeds, wild herbs, and plants tidy guilds."
      },
      {
        cat_id: "CAT_TREEGLE",
        name: "Treegle",
        age_years: 2,
        birthday_season: "Autumn",
        role_title: "Builder, Mulch & Fire Pit",
        domain: "heavy",
        primary_bucket_id: "BUCKET_ENERGY",
        specialty_discount: 1,
        max_stamina: 8,
        unlocked_default: 0,
        sprite_key: "cat_treegle",
        bio: "Grey-and-white tuxedo builder with white boots who fixes frames, hauls mulch, and tends the Fire Pit."
      },
      {
        cat_id: "CAT_DOC",
        name: "Doc",
        age_years: 7,
        birthday_season: "Winter",
        role_title: "Soil Tester & Apothecary",
        domain: "soil",
        primary_bucket_id: "BUCKET_OBSERVE",
        specialty_discount: 1,
        max_stamina: 7,
        unlocked_default: 0,
        sprite_key: "cat_doc",
        bio: "Wise brown mackerel tabby who reads soil health with his paws and brews soothing teas."
      }
    ],

    // US-3.24: Standardized Upgradable Beds 1-5 (Bed 1 starts as Cold Frame with 0 overwintered plants; Beds 2-5 roll 2-6 dynamically)
    plotDefinitions: [
      {
        plot_id: "PLOT_COLD_FRAME",
        bed_number: 1,
        name: "Bed 1 (Cold Frame)",
        location: "Cold_Frame",
        unlock_day: 1,
        is_cold_frame: true,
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
        bed_number: 2,
        name: "Bed 2",
        location: "Main_Bed",
        unlock_day: 2,
        is_cold_frame: false,
        primary_slots: 4,
        companion_slots: 2,
        initial_n: 36, initial_p: 38, initial_k: 36,
        initial_clay: 42, clay_floor_range: [22, 27],
        initial_water: 54, initial_om: 28,
        protects_frost: false,
        remnants: []
      },
      {
        plot_id: "PLOT_2",
        bed_number: 3,
        name: "Bed 3",
        location: "Main_Bed",
        unlock_day: 4,
        is_cold_frame: false,
        primary_slots: 4,
        companion_slots: 2,
        initial_n: 30, initial_p: 34, initial_k: 34,
        initial_clay: 54, clay_floor_range: [30, 36],
        initial_water: 50, initial_om: 22,
        protects_frost: false,
        remnants: []
      },
      {
        plot_id: "PLOT_3",
        bed_number: 4,
        name: "Bed 4",
        location: "Main_Bed",
        unlock_day: 5,
        is_cold_frame: false,
        primary_slots: 4,
        companion_slots: 2,
        initial_n: 32, initial_p: 36, initial_k: 32,
        initial_clay: 48, clay_floor_range: [26, 32],
        initial_water: 52, initial_om: 25,
        protects_frost: false,
        remnants: []
      },
      {
        plot_id: "PLOT_4",
        bed_number: 5,
        name: "Bed 5",
        location: "Main_Bed",
        unlock_day: 6,
        is_cold_frame: false,
        primary_slots: 4,
        companion_slots: 2,
        initial_n: 34, initial_p: 35, initial_k: 35,
        initial_clay: 46, clay_floor_range: [25, 31],
        initial_water: 52, initial_om: 24,
        protects_frost: false,
        remnants: []
      }
    ],

    // US-3.10: Overwintered Bed Remnants
    weedRemnantCatalog: {
      REMNANT_CLOVER: {
        id: "REMNANT_CLOVER",
        name: "Overwintered Clover",
        kind: "COVER_CROP",
        crop_id: "CROP_CLOVER",
        badge: "Cover Crop",
        speaker: "Doc",
        desc: "Last year's clover with tiny nitrogen beads on its roots. Cut at the base (Chop & Drop) to feed leaf-food into the bed.",
        bestAction: "CHOP_DROP",
        saveItemId: "ITEM_CLOVER",
        saveQty: 2,
        compostSafe: true,
        chopBoost: { n: 12, p: 4, k: 4, clay: -3, om: 4, mulch: 1, taprootEvent: 0 }
      },
      REMNANT_DAIKON: {
        id: "REMNANT_DAIKON",
        name: "Frost-Softened Daikon",
        kind: "COVER_CROP",
        crop_id: "CROP_DAIKON",
        badge: "Clay Breaker",
        speaker: "Doc",
        desc: "A thick radish root that froze over winter. Cut at the base (Chop & Drop) to leave deep air tunnels in packed clay.",
        bestAction: "CHOP_DROP",
        saveItemId: "ITEM_COMPOST_GREENS",
        saveQty: 2,
        compostSafe: true,
        chopBoost: { n: 8, p: 6, k: 8, clay: -5, om: 5, mulch: 1, taprootEvent: 1 }
      },
      REMNANT_DANDELION: {
        id: "REMNANT_DANDELION",
        name: "Wild Dandelion",
        kind: "BENEFICIAL_HERB",
        crop_id: "CROP_DANDELION",
        badge: "Yard Herb",
        speaker: "Hope",
        desc: "Early spring dandelion leaves with a deep mineral root. Save to Stash for snacks and greens, or send to Compost.",
        bestAction: "SAVE_ITEM",
        saveItemId: "ITEM_DANDELION",
        saveQty: 2,
        compostSafe: true,
        chopBoost: { n: 5, p: 4, k: 6, clay: -3, om: 3, mulch: 1, taprootEvent: 1 }
      },
      REMNANT_PLANTAIN: {
        id: "REMNANT_PLANTAIN",
        name: "Broadleaf Plantain",
        kind: "BENEFICIAL_HERB",
        crop_id: "CROP_PLANTAIN",
        badge: "Yard Herb",
        speaker: "Doc",
        desc: "Ribbed oval leaves growing along the bed edge. Save to Stash so Doc can brew soothing Plantain Tummy Tea.",
        bestAction: "SAVE_ITEM",
        saveItemId: "ITEM_PLANTAIN",
        saveQty: 2,
        compostSafe: true,
        chopBoost: { n: 4, p: 3, k: 4, clay: -2, om: 3, mulch: 1, taprootEvent: 0 }
      },
      REMNANT_YARROW: {
        id: "REMNANT_YARROW",
        name: "Wild Yarrow",
        kind: "BENEFICIAL_HERB",
        crop_id: "CROP_YARROW",
        badge: "Native Herb",
        speaker: "Doc",
        desc: "Soft feathery prairie leaves full of calming oils. Save to Stash for Doc's Yarrow Calm Tea.",
        bestAction: "SAVE_ITEM",
        saveItemId: "ITEM_YARROW",
        saveQty: 2,
        compostSafe: true,
        chopBoost: { n: 5, p: 4, k: 5, clay: -2, om: 3, mulch: 1, taprootEvent: 0 }
      },
      REMNANT_CHARLIE: {
        id: "REMNANT_CHARLIE",
        name: "Creeping Charlie",
        kind: "INVASIVE_WEED",
        crop_id: "CROP_CREEPING_CHARLIE",
        badge: "Invasive",
        speaker: "Treegle",
        desc: "Scalloped vines rooting at every stem joint. Pull and discard cleanly so live runners do not spread in cool compost.",
        bestAction: "PULL_DISCARD",
        saveItemId: "ITEM_CREEPING_CHARLIE",
        saveQty: 1,
        compostSafe: false,
        compostWarnNote: "Live Creeping Charlie runners survived inside the cool cedar compost pile and sprouted fresh vines! Pulling and discarding invasives keeps compost clean.",
        chopBoost: { n: 2, p: 1, k: 1, clay: 0, om: 1, mulch: 0, taprootEvent: 0 }
      },
      REMNANT_THISTLE: {
        id: "REMNANT_THISTLE",
        name: "Prickly Thistle",
        kind: "INVASIVE_WEED",
        crop_id: null,
        badge: "Weed",
        speaker: "Treegle",
        desc: "Spiky weeds crowding the corner. Pull and discard cleanly before they drop seeds or poke paws.",
        bestAction: "PULL_DISCARD",
        saveItemId: "ITEM_COMPOST_GREENS",
        saveQty: 1,
        compostSafe: false,
        compostWarnNote: "Prickly Thistle seeds and tough root bits survived the cool compost pile and spoiled this batch! Pull and discard tough invasives instead.",
        chopBoost: { n: 2, p: 1, k: 1, clay: 0, om: 1, mulch: 0, taprootEvent: 0 }
      }
    },

    // US-2.1, US-2.4 & US-2.5: 4 Permaculture Skill Trees Bound 1-to-1 to the 4 Cats
    skillBuckets: [
      {
        bucket_id: "BUCKET_OBSERVE",
        name: "Observation & Foundation",
        cat_id: "CAT_DOC",
        cat_name: "Doc",
        color: "#78552b",
        principles: ["Watch Before You Dig", "Turn Scraps into Soil", "Start Small and Grow Steady"],
        icon: "cat_doc",
        min_season: "Spring"
      },
      {
        bucket_id: "BUCKET_ENERGY",
        name: "Energy, Water & Yield",
        cat_id: "CAT_TREEGLE",
        cat_name: "Treegle",
        color: "#0369a1",
        principles: ["Capture Sun & Rain", "Harvest What Feeds You", "Lean on Living Resources"],
        icon: "cat_treegle",
        min_season: "Spring"
      },
      {
        bucket_id: "BUCKET_GUILDS",
        name: "Guilds, Edges & Feedback",
        cat_id: "CAT_DORA",
        cat_name: "Dora",
        color: "#15803d",
        principles: ["Listen to the Land", "Grow as a Guild", "Work the Wild Edges"],
        icon: "cat_dora",
        min_season: "Spring"
      },
      {
        bucket_id: "BUCKET_SYSTEMS",
        name: "Systems Mastery & Resilience",
        cat_id: "CAT_HOPE",
        cat_name: "Hope",
        color: "#7c3aed",
        principles: ["Read the Whole Yard", "Plant for Diversity", "Adapt With the Seasons"],
        icon: "cat_hope",
        min_season: "Spring"
      }
    ],

    // BUG-10 & US-2.4: Rising per-tree XP curve + balanced total XP thresholds (zero Summer Day 1 cliff)
    xpConfig: {
      levelThresholds: [0, 0, 150, 340, 580, 880, 1240, 1660, 2140, 2680, 3300],
      bucketLevelThresholds: [0, 0, 45, 115, 215, 350, 520, 730, 980, 1280, 1650],
      springMaxLevel: 4,
      actionXp: {
        routine: 2,
        feeder: 4,
        soil_test: 3,
        weed_sort: 3,
        plant: 3,
        rotation_bonus: 3,
        water: 2,
        mulch: 3,
        amend: 3,
        compost_set: 3,
        compost_gather: 4,
        tea_brew: 3,
        biochar_step: 3,
        biochar_quench: 5,
        chop_drop: 4,
        harvest: 3,
        guild_harvest: 3,
        forage: 2,
        neighbor_swap: 4,
        discovery: 6,
        story_gate: 8
      },
      xpBucketMap: {
        soil_test: "BUCKET_OBSERVE",
        weed_sort: "BUCKET_OBSERVE",
        compost_set: "BUCKET_OBSERVE",
        compost_gather: "BUCKET_OBSERVE",
        tea_brew: "BUCKET_OBSERVE",
        chop_drop: "BUCKET_OBSERVE",
        water: "BUCKET_ENERGY",
        mulch: "BUCKET_ENERGY",
        amend: "BUCKET_ENERGY",
        biochar_step: "BUCKET_ENERGY",
        biochar_quench: "BUCKET_ENERGY",
        plant: "BUCKET_GUILDS",
        harvest: "BUCKET_GUILDS",
        forage: "BUCKET_GUILDS",
        neighbor_swap: "BUCKET_GUILDS",
        discovery: "BUCKET_GUILDS",
        feeder: "BUCKET_SYSTEMS",
        story_gate: "BUCKET_SYSTEMS",
        rotation_bonus: "BUCKET_SYSTEMS",
        guild_harvest: "BUCKET_SYSTEMS",
        routine: "BUCKET_SYSTEMS"
      }
    },

    // US-2.4 & US-2.5: Wave-1 Spring starter skill in ALL 4 trees + deeper Summer/Autumn skills
    // Unlocking any skill spends 1 point from its own tree and grants +2 Max Energy to its paired cat
    skillCatalog: [
      {
        skill_id: "SKILL_TAPROOT_SPADE",
        name: "Soil Prep & Taproot Care",
        bucket_id: "BUCKET_OBSERVE",
        cat_id: "CAT_DOC",
        bucket: "Observation & Foundation",
        point_cost: 1,
        min_season: "Spring",
        spring_max_status: "LEARNING",
        l1_pct: 10, l2_pct: 20, l3_pct: 35,
        xp_to_learning: 35,
        xp_to_mastered: 140,
        gate_text: "1 Observe Pt (Spring)",
        desc: "Doc loosens clay deeper with cover crops and gains +2 permanent Max Energy."
      },
      {
        skill_id: "SKILL_MULCH_RETENTION",
        name: "Deep Mulch & Water Craft",
        bucket_id: "BUCKET_ENERGY",
        cat_id: "CAT_TREEGLE",
        bucket: "Energy, Water & Yield",
        point_cost: 1,
        min_season: "Spring",
        spring_max_status: "LEARNING",
        l1_pct: 10, l2_pct: 20, l3_pct: 35,
        xp_to_learning: 35,
        xp_to_mastered: 140,
        gate_text: "1 Energy Pt (Spring)",
        desc: "Treegle improves mulch moisture savings and gains +2 permanent Max Energy."
      },
      {
        skill_id: "SKILL_ROOT_HANDLING",
        name: "Gentle Root & Guild Care",
        bucket_id: "BUCKET_GUILDS",
        cat_id: "CAT_DORA",
        bucket: "Guilds, Edges & Feedback",
        point_cost: 1,
        min_season: "Spring",
        spring_max_status: "LEARNING",
        l1_pct: 10, l2_pct: 20, l3_pct: 35,
        xp_to_learning: 35,
        xp_to_mastered: 140,
        gate_text: "1 Guilds Pt (Spring)",
        desc: "Dora boosts guild planting survival and gains +2 permanent Max Energy."
      },
      {
        skill_id: "SKILL_YARD_PATTERNS",
        name: "Porch Pattern Reading",
        bucket_id: "BUCKET_SYSTEMS",
        cat_id: "CAT_HOPE",
        bucket: "Systems Mastery & Resilience",
        point_cost: 1,
        min_season: "Spring",
        spring_max_status: "LEARNING",
        l1_pct: 10, l2_pct: 20, l3_pct: 35,
        xp_to_learning: 35,
        xp_to_mastered: 140,
        gate_text: "1 Systems Pt (Spring)",
        desc: "Hope sharpens yard planning resilience and gains +2 permanent Max Energy."
      },
      {
        skill_id: "SKILL_SOIL_DIAGNOSTICS",
        name: "Living Soil Diagnostics",
        bucket_id: "BUCKET_OBSERVE",
        cat_id: "CAT_DOC",
        bucket: "Observation & Foundation",
        point_cost: 1,
        min_season: "Summer",
        spring_max_status: "LOCKED",
        l1_pct: 10, l2_pct: 20, l3_pct: 35,
        xp_to_learning: 80,
        xp_to_mastered: 200,
        gate_text: "1 Observe Pt (Summer+)",
        desc: "Strengthens Doc's soil amendments and grants +2 permanent Max Energy."
      },
      {
        skill_id: "SKILL_HARDENING_OFF",
        name: "Sun & Wind Hardening",
        bucket_id: "BUCKET_ENERGY",
        cat_id: "CAT_TREEGLE",
        bucket: "Energy, Water & Yield",
        point_cost: 1,
        min_season: "Summer",
        spring_max_status: "LOCKED",
        l1_pct: 10, l2_pct: 20, l3_pct: 35,
        xp_to_learning: 80,
        xp_to_mastered: 200,
        gate_text: "1 Energy Pt (Summer+)",
        desc: "Protects Treegle's outdoor beds from heat and grants +2 permanent Max Energy."
      },
      {
        skill_id: "SKILL_COMPOST_TEA_DIP",
        name: "Root Compost Tea Dip",
        bucket_id: "BUCKET_GUILDS",
        cat_id: "CAT_DORA",
        bucket: "Guilds, Edges & Feedback",
        point_cost: 1,
        min_season: "Summer",
        spring_max_status: "LOCKED",
        l1_pct: 10, l2_pct: 20, l3_pct: 35,
        xp_to_learning: 90,
        xp_to_mastered: 220,
        gate_text: "1 Guilds Pt (Summer+)",
        desc: "Coats roots with living microbes on planting and grants Dora +2 Max Energy."
      },
      {
        skill_id: "SKILL_SAPLING_CARE",
        name: "Orchard & Sapling Care",
        bucket_id: "BUCKET_SYSTEMS",
        cat_id: "CAT_HOPE",
        bucket: "Systems Mastery & Resilience",
        point_cost: 1,
        min_season: "Autumn",
        spring_max_status: "LOCKED",
        l1_pct: 10, l2_pct: 20, l3_pct: 35,
        xp_to_learning: 100,
        xp_to_mastered: 250,
        gate_text: "1 Systems Pt (Autumn+)",
        desc: "Supports fruit trees and perennial guilds, granting Hope +2 Max Energy."
      }
    ],

    // US-6.2: Woodland Critter Neighbor Swap Hosts
    critterVisitors: [
      { id: "CRIT_CHIPMUNK", name: "Pip the Chipmunk", title: "Fence-Line Seed Trader", sprite_key: "critter_chipmunk", line: "Cheeks stuffed with heirloom seeds! Trade 2 Dry Leaves for a backyard find." },
      { id: "CRIT_SQUIRREL", name: "Hazel the Squirrel", title: "Oak Branch Scavenger", sprite_key: "critter_squirrel", line: "Found dry seed pods near the fence post. Got 2 Dry Leaves to swap?" },
      { id: "CRIT_OPOSSUM", name: "Mabel the Opossum", title: "Night Garden Helper", sprite_key: "critter_opossum", line: "Cleared beetles along the cedar edge and brought fresh starts to share." },
      { id: "CRIT_TURTLE", name: "Barnaby the Box Turtle", title: "Mossy Border Wanderer", sprite_key: "critter_turtle", line: "Slow and steady along the garden edge with hardy seeds in tow." },
      { id: "CRIT_RABBIT", name: "Clover the Cottontail", title: "Meadow Edge Neighbor", sprite_key: "critter_rabbit", line: "Promises not to nibble Bed 1 if you swap 2 Dry Leaves at the fence." }
    ],

    // US-9.1: Rotating Nighttime End-of-Day Sleeping Scenes
    sleepScenes: [
      { id: "sleep_pile", title: "Moonlit Cat Pile", msg: "Full of warm wet food, Hope, Dora, Treegle, and Doc curl into one purring heap while the garden rests overnight." },
      { id: "sleep_bowls", title: "Clean Dinner Bowls", msg: "Four empty wet food bowls gleam by the screen door as night dew settles across the mulched beds." },
      { id: "sleep_porch", title: "East Porch Cushion", msg: "Hope and Doc snooze on the warm porch bench while compost microbes quietly cook fresh plant food." },
      { id: "sleep_basket", title: "Cedar Basket Nap", msg: "Treegle and Dora tuck paws together in the laundry basket, dreaming of tomorrow's sprouts and bird calls." }
    ],

    // NOTE-S2: Season-aware weather pool with clean Summer fallback entries until summer-data.js ships
    weatherPool: [
      {
        id: "WX_CHICKADEE_FROST",
        seasons: ["Spring"],
        weather_key: "FROST_RISK",
        bird: "Black-Capped Chickadee",
        bird_sprite: "bird_chickadee",
        short_label: "40F Frost Risk",
        headline: "40F · Early Frost Risk",
        detail: "Chilly overnight air! Keep warm veggies inside the Cold Frame and sow hardy Clover, Kale, or Daikon outdoors.",
        sun: 6.5, rain: 4, earlySpringPreferred: true
      },
      {
        id: "WX_BLACKBIRD_MIST",
        seasons: ["Spring"],
        weather_key: "CLOUDY_MIST",
        bird: "Red-Winged Blackbird",
        bird_sprite: "bird_blackbird",
        short_label: "52F Spring Mist",
        headline: "52F · Cool Spring Mist",
        detail: "Gentle mist keeps topsoil damp and makes transplanting starts easier today.",
        sun: 5.5, rain: 14, earlySpringPreferred: true
      },
      {
        id: "WX_ROBIN_SUN",
        seasons: ["Spring"],
        weather_key: "MILD_SUN",
        bird: "American Robin",
        bird_sprite: "bird_robin",
        short_label: "64F Mild Sun",
        headline: "64F · Mild Sunny Morning",
        detail: "Earthworms are active near the surface. Great morning for soil testing and sowing guilds!",
        sun: 8.0, rain: 0, earlySpringPreferred: false
      },
      {
        id: "WX_JAY_BREEZE",
        seasons: ["Spring"],
        weather_key: "WINDY_DRY",
        bird: "Blue Jay",
        bird_sprite: "bird_blue_jay",
        short_label: "68F Drying Wind",
        headline: "68F · Brisk Drying Breeze",
        detail: "Dry wind ahead! Beds covered with leaf mulch or chop-and-drop hold far more water.",
        sun: 8.5, rain: 0, earlySpringPreferred: false
      },
      {
        id: "WX_DOVE_WARM",
        seasons: ["Spring"],
        weather_key: "HEATWAVE_85F",
        bird: "Mourning Dove",
        bird_sprite: "bird_mourning_dove",
        short_label: "82F Warm Sun",
        headline: "82F · Warm Sunburst",
        detail: "Hot sun ahead! Bare soil dries out fast unless you layer dry leaves as mulch.",
        sun: 9.5, rain: 0, earlySpringPreferred: false
      },
      {
        id: "WX_SUMMER_DEW",
        seasons: ["Summer", "Autumn", "Winter"],
        weather_key: "MILD_SUN",
        bird: "American Robin",
        bird_sprite: "bird_robin",
        short_label: "74F Warm Dew",
        headline: "74F · Warm Morning Dew",
        detail: "Bright growing weather! Check mulched beds and rotate spent Spring crops into warm-season guilds.",
        sun: 9.0, rain: 6, earlySpringPreferred: false
      },
      {
        id: "WX_SUMMER_SUN",
        seasons: ["Summer", "Autumn", "Winter"],
        weather_key: "HEATWAVE_85F",
        bird: "Mourning Dove",
        bird_sprite: "bird_mourning_dove",
        short_label: "84F Bright Sun",
        headline: "84F · Bright Summer Sun",
        detail: "High midday sun dries bare beds quickly. Deep leaf mulch and biochar keep roots cool.",
        sun: 10.0, rain: 0, earlySpringPreferred: false
      },
      {
        id: "WX_SUMMER_SHOWER",
        seasons: ["Summer", "Autumn", "Winter"],
        weather_key: "CLOUDY_MIST",
        bird: "Blue Jay",
        bird_sprite: "bird_blue_jay",
        short_label: "76F Passing Shower",
        headline: "76F · Passing Warm Shower",
        detail: "A welcome passing shower refills soil moisture across your outdoor beds.",
        sun: 7.0, rain: 16, earlySpringPreferred: false
      }
    ],

    items: [
      { item_id: "ITEM_LEAVES", name: "Dry Leaves", category: "Supply", qty: 5, sprite_key: "item_dry_leaves",
        tags: { wild: true, cultivated: false, forageOnly: false, compostBrown: true, mulchSource: true },
        desc: "Browns for Compost, Bed Mulch (+1 in), and Fire Pit fuel." },
      { item_id: "ITEM_COMPOST", name: "Rich Compost", category: "Amendment", qty: 1, sprite_key: "item_compost",
        tags: { wild: false, cultivated: true, forageOnly: false },
        desc: "Living humus that feeds N-P-K and builds Organic Matter." },
      { item_id: "ITEM_BIOCHAR", name: "Charged Biochar", category: "Amendment", qty: 0, sprite_key: "item_biochar",
        tags: { wild: false, cultivated: true, forageOnly: false },
        desc: "Porous charcoal sponge holding water and nutrients in clay soil." },
      { item_id: "ITEM_WOOD_ASH", name: "Clean Wood Ash", category: "Amendment", qty: 0, sprite_key: "item_wood_ash",
        tags: { wild: false, cultivated: true, forageOnly: false },
        desc: "Mineral ash adding Potassium (K) and helping loosen tight clay." },
      { item_id: "ITEM_COMPOST_GREENS", name: "Fresh Compost Greens", category: "Supply", qty: 1, sprite_key: "item_fresh_greens",
        tags: { wild: true, cultivated: true, forageOnly: false, compostGreen: true },
        desc: "Nitrogen-rich green scraps for the Cedar Compost Bin." },
      { item_id: "ITEM_HARDWOOD_TWIGS", name: "Hardwood Twigs", category: "Supply", qty: 2, sprite_key: "item_leaves",
        tags: { wild: true, cultivated: false, forageOnly: false, compostBrown: true },
        desc: "Dry woody kindling for Fire Pit Biochar batches." },
      { item_id: "ITEM_COLD_FRAME_PARTS", name: "Cold Frame Sash & Boards", category: "Salvage", qty: 0, sprite_key: "cold_frame",
        tags: { wild: false, cultivated: true, forageOnly: false },
        desc: "Salvaged glass lid and cedar frame for Treegle to build." },
      { item_id: "ITEM_YARROW_TEA", name: "Yarrow Calm Tea", category: "Remedy", qty: 1, sprite_key: "item_tea",
        tags: { wild: true, cultivated: false, forageOnly: false },
        desc: "Clears Catmint Giggles and restores +2 energy." },
      { item_id: "ITEM_PLANTAIN_TEA", name: "Plantain Tummy Tea", category: "Remedy", qty: 0, sprite_key: "item_tea",
        tags: { wild: true, cultivated: false, forageOnly: false },
        desc: "Cures Dora's upset tummy and restores +2 energy." },

      { item_id: "ITEM_CLOVER_SEED", name: "Clover Seeds", category: "Seed", qty: 3, sprite_key: "crop_clover",
        tags: { cultivated: true, wild: true, forageOnly: false }, desc: "Early-spring nitrogen fixer and soil builder." },
      { item_id: "ITEM_DAIKON_SEED", name: "Daikon Seeds", category: "Seed", qty: 2, sprite_key: "crop_daikon",
        tags: { cultivated: true, wild: false, forageOnly: false }, desc: "Deep taproot radish that loosens packed clay." },
      { item_id: "ITEM_KALE_SEED", name: "Kale Seeds", category: "Seed", qty: 2, sprite_key: "crop_kale",
        tags: { cultivated: true, wild: false, forageOnly: false }, desc: "Frost-hardy leafy green for Early Spring." },
      { item_id: "ITEM_TOMATO_SEED", name: "Tomato Seeds", category: "Seed", qty: 2, sprite_key: "crop_tomato",
        tags: { cultivated: true, wild: false, forageOnly: false }, desc: "Warm fruiting crop (Cold Frame early, outdoors Day 6+)." },
      { item_id: "ITEM_LUFFA_SEED", name: "Luffa Seeds", category: "Seed", qty: 1, sprite_key: "crop_luffa",
        tags: { cultivated: true, wild: false, forageOnly: false }, desc: "Warm climbing gourd (outdoors Day 6+)." },
      { item_id: "ITEM_NASTURTIUM_SEED", name: "Nasturtium Seeds", category: "Seed", qty: 2, sprite_key: "crop_nasturtium",
        tags: { cultivated: true, wild: false, forageOnly: false }, desc: "Decoy flower shielding veggies from pests." },
      { item_id: "ITEM_CATMINT_SEED", name: "Catmint Seeds", category: "Seed", qty: 1, sprite_key: "crop_catmint",
        tags: { cultivated: true, wild: true, forageOnly: false }, desc: "Perennial bee-friendly herb loved by cats." },

      { item_id: "ITEM_CLOVER", name: "Red & White Clover", category: "Herb", qty: 2, sprite_key: "crop_clover",
        tags: { cultivated: true, wild: true, forageOnly: false, compostGreen: true, catSnack: true, snackStamina: 2 },
        desc: "Greens for Compost or a +2 energy nibble." },
      { item_id: "ITEM_DANDELION", name: "Dandelion Greens", category: "Yard Herb", qty: 1, sprite_key: "crop_dandelion",
        tags: { cultivated: false, wild: true, forageOnly: true, compostGreen: true, catSnack: true, snackStamina: 2 },
        desc: "Wild herb for Compost Greens or +2 energy snack." },
      { item_id: "ITEM_PLANTAIN", name: "Broadleaf Plantain", category: "Yard Herb", qty: 1, sprite_key: "crop_plantain",
        tags: { cultivated: false, wild: true, forageOnly: true, compostGreen: true },
        desc: "Soothing wild herb used for Plantain Tummy Tea." },
      { item_id: "ITEM_YARROW", name: "Wild Yarrow", category: "Yard Herb", qty: 1, sprite_key: "crop_yarrow",
        tags: { cultivated: false, wild: true, forageOnly: true, compostGreen: true },
        desc: "Prairie wild herb used for Yarrow Calm Tea." },
      { item_id: "ITEM_CHICKWEED", name: "Chickweed", category: "Yard Herb", qty: 0, sprite_key: "crop_chickweed",
        tags: { cultivated: false, wild: true, forageOnly: true, compostGreen: true, catSnack: true, snackStamina: 2 },
        desc: "Tender cool-spring wild yard herb." },
      { item_id: "ITEM_CREEPING_CHARLIE", name: "Creeping Charlie", category: "Yard Herb", qty: 0, sprite_key: "crop_creeping_charlie",
        tags: { cultivated: false, wild: true, forageOnly: true, invasive: true },
        desc: "Invasive lawn runner. Dry out before discarding." },
      { item_id: "ITEM_TOMATO", name: "Cherry Tomatoes", category: "Produce", qty: 0, sprite_key: "crop_tomato",
        tags: { cultivated: true, wild: false, forageOnly: false, catSnack: true, snackStamina: 3 },
        desc: "Sun-warmed cherry tomatoes (+3 energy snack)." },
      { item_id: "ITEM_KALE", name: "Frost Kale Leaves", category: "Produce", qty: 0, sprite_key: "crop_kale",
        tags: { cultivated: true, wild: false, forageOnly: false, compostGreen: true, catSnack: true, snackStamina: 2 },
        desc: "Crisp cool greens (+2 energy snack or compost Greens)." },
      { item_id: "ITEM_DAIKON", name: "Daikon Radish", category: "Produce", qty: 0, sprite_key: "crop_daikon",
        tags: { cultivated: true, wild: false, forageOnly: false, compostGreen: true, catSnack: true, snackStamina: 2 },
        desc: "Deep clay-breaking root (+2 energy snack)." },
      { item_id: "ITEM_WINDOW_PANE", name: "Salvaged Window Pane", category: "Salvage", qty: 0, sprite_key: "item_window_pane",
        tags: { wild: false, cultivated: false, forageOnly: false, upgrade: true },
        desc: "Use in Stash to upgrade Bed 2 through Bed 5 into a frost-protected Cold Frame." },
      { item_id: "ITEM_WATERING_CAN", name: "Salvaged Watering Can", category: "Tool", qty: 0, sprite_key: "item_watering_can",
        tags: { wild: false, cultivated: false, forageOnly: false, tool: true },
        desc: "Gentle rain-rose spout lowers bed watering energy from 3 to 2 (2 to 1 for Treegle)." },
      { item_id: "ITEM_RASPBERRY_START", name: "Bare Raspberry Cane Start", category: "Perennial", qty: 0, sprite_key: "item_raspberry_start",
        tags: { wild: false, cultivated: true, forageOnly: false, perennial: true },
        desc: "Plant in the dedicated Perennial Berry Patch. Builds roots in Year 1; fruits Year 2+ Summer." },
      { item_id: "ITEM_RASPBERRY", name: "Fresh Raspberries", category: "Produce", qty: 0, sprite_key: "item_raspberry",
        tags: { cultivated: true, wild: false, forageOnly: false, catSnack: true, snackStamina: 3 },
        desc: "Sweet perennial berries harvested from the Berry Patch in Year 2+ Summer (+3 energy)." },
      { item_id: "ITEM_SUNFLOWER_SEED", name: "Wild Sunflower Seeds", category: "Seed", qty: 0, sprite_key: "crop_marigold",
        tags: { cultivated: true, wild: true, forageOnly: false },
        desc: "Cheerful pollinator gift from Felix along the mailbox curb." }
    ],

    // 14-day Spring headlines aligned to Day 5 Kibble & Day 5 Bed 3 unlock (US-3.14)
    dayBeats: {
      1: { title: "Day 1: Wake Up the Porch & Cold Frame", tip: "Check the Bird Feeder, clear the yard edge, call Treegle to rebuild Compost and the Cold Frame, and wake Doc." },
      2: { title: "Day 2: Garden Bed 1 Opens", tip: "Gather cured Compost, sort overwintered weeds in Bed 1, test soil with Doc, and plant cool-spring helpers." },
      3: { title: "Day 3: Fire Pit & Water Patterns", tip: "Clear the Fire Pit stones for Biochar and watch how water moves across the yard." },
      4: { title: "Day 4: Garden Bed 2 Unlocks", tip: "Bed 2 opens with heavy clay and frost-softened Daikon. Sort remnants and mulch well!" },
      5: { title: "Day 5: Bed 3 & Dry Kibble Unlock!", tip: "Your third outdoor bed and Dry Kibble bowls (+4 energy/cat) are now open! Prep soil before frost clears tomorrow." },
      6: { title: "Day 6: Frost Watch Clears!", tip: "Warm crops (Tomato, Beans, Squash, Luffa) are now in their Ideal Window outdoors!" },
      7: { title: "Day 7: Mid-Spring Soil & Skill Check", tip: "Check the Crew tab to spend per-tree skill points and unlock +2 permanent Max Energy for your cats." },
      8: { title: "Day 8: Mulch Against Drying Winds", tip: "Bare soil loses moisture fast. Layer Dry Leaves (+1 in mulch) or Chop & Drop spent crops." },
      9: { title: "Day 9: Pollinator Borders", tip: "Pair helper flowers with main veggies to trigger active guild shields and boosts." },
      10: { title: "Day 10: Dead Hedge Pollinators", tip: "Native mason bees are active along the sunny edge. Keep flowering crops hydrated." },
      11: { title: "Day 11: Regrowth & Harvest Cadence", tip: "Healthy, hydrated beds bounce back in 1 day instead of 2 after harvesting." },
      12: { title: "Day 12: Seed Saving & Rotation", tip: "Chop & Drop spent plants to feed the soil and rotate in fresh plant families." },
      13: { title: "Day 13: Slim Kibble Day (1/1 Cap)", tip: "The humans stayed glued to screens and left only 1 Kibble scoop today. Lean on garden snacks and cat specialties!" },
      14: { title: "Day 14: Final Day of Spring", tip: "Wrap up Spring harvests, add leaf mulch ahead of Summer heat, and complete Season 1!" }
    },

    // All 8 Spring decision forks with Post-Decision Teachable Takeaways (US-9.3)
    decisionGates: {
      DORA_RISKY_FIND: {
        gate_id: "DORA_RISKY_FIND",
        day: 2,
        speaker_cat_id: "CAT_DORA",
        req_cat_id: "CAT_DORA",
        is_learning_fork: true,
        best_choice_id: "DORA_ASK_DOC",
        badge: "Dora's Scout Arc",
        title: "Curious Nibbles Near the Compost Edge",
        prompt: "Behind the porch steps, Dora spots fuzzy sprouting shoots with a sharp smell. Should she nibble one now or bring a leaf to Doc first?",
        takeaway_optimal: "Watch Before You Dig: Checking unfamiliar yard plants first keeps the crew healthy while still uncovering useful native herbs.",
        takeaway_tradeoff: "Fast nibbling brought Clover seeds, but unknown plants can upset tummies (+1 energy cost). Checking with Doc first avoids debuffs while finding safe herbs.",
        choices: [
          {
            choice_id: "DORA_TASTE",
            label: "Nibble First, Ask Later",
            sublabel: "+2 Clover Seeds, +1 Dry Leaves, but Dora gets Tummy Upset (+1 energy cost)",
            cat_id: "CAT_DORA",
            stamina_delta: -1,
            set_flag: "DORA_TUMMY_UPSET",
            give_items: { ITEM_CLOVER_SEED: 2, ITEM_LEAVES: 1 },
            outcome: "Dora takes a bold bite and uncovers Clover seeds, though her stomach rumbles until Doc brews Plantain Tummy Tea."
          },
          {
            choice_id: "DORA_ASK_DOC",
            label: "Bring a Leaf to Doc First",
            sublabel: "Safe choice: +2 Broadleaf Plantain, +2 Daikon Seeds",
            cat_id: "CAT_DORA",
            stamina_delta: -1,
            give_items: { ITEM_PLANTAIN: 2, ITEM_DAIKON_SEED: 2 },
            outcome: "Doc warns Dora the sprout is bitter ivy. On the walk back, they find fresh Plantain and Daikon seeds."
          }
        ]
      },
      HOPE_PATTERN_D3: {
        gate_id: "HOPE_PATTERN_D3",
        day: 3,
        speaker_cat_id: "CAT_HOPE",
        req_cat_id: "CAT_HOPE",
        is_learning_fork: true,
        best_choice_id: "HOPE_SWALE_ROUTE",
        badge: "Hope's Systems Arc",
        title: "Sun-Puddles & Eaves Runoff",
        prompt: "Hope watches morning dew drip off the gutter toward the garden slope while warm sun hits the Cold Frame. How should she use this pattern?",
        takeaway_optimal: "Capture Sun & Rain: Guiding roof runoff into shallow furrows stores free water straight inside your beds.",
        takeaway_tradeoff: "Sun-mapping gave extra seeds and energy, though guiding roof runoff into beds saves watering stamina across dry days.",
        choices: [
          {
            choice_id: "HOPE_SWALE_ROUTE",
            label: "Scratch a Shallow Drip Furrow",
            sublabel: "+14% Soil Water on all open beds and +2 Dry Leaves",
            cat_id: "CAT_HOPE",
            stamina_delta: -2,
            plot_water_delta: 14,
            give_items: { ITEM_LEAVES: 2 },
            outcome: "Hope guides Treegle to scratch a gentle rainwater furrow, soaking moisture evenly into every open bed."
          },
          {
            choice_id: "HOPE_SUN_MAP",
            label: "Nap & Map Warm Sun Pockets",
            sublabel: "+2 Kale Seeds, +2 Nasturtium Seeds, +2 energy for Hope",
            cat_id: "CAT_HOPE",
            stamina_delta: 2,
            give_items: { ITEM_KALE_SEED: 2, ITEM_NASTURTIUM_SEED: 2 },
            outcome: "By napping in three sunny spots, Hope maps warm microclimates and uncovers seed packets under the bench."
          }
        ]
      },
      TREEGLE_CHARLIE_CLASH: {
        gate_id: "TREEGLE_CHARLIE_CLASH",
        day: 4,
        speaker_cat_id: "CAT_TREEGLE",
        req_cat_id: "CAT_TREEGLE",
        req_plot_id: "PLOT_1",
        is_learning_fork: true,
        best_choice_id: "TREEGLE_SHEET_MULCH",
        badge: "Treegle's Builder Arc",
        title: "Creeping Charlie at Bed 1 Edge",
        prompt: "Creeping Charlie vines are edging into damp Bed 1. Should Treegle rip them out fast or smother them under Dry Leaves?",
        takeaway_optimal: "Smother-Layering (Sheet Mulch) blocks weed light without disturbing wet clay, feeding worms and adding water-saving mulch.",
        takeaway_tradeoff: "Ripping wet soil packs clay tighter. Smothering invasive edges with Dry Leaves softens clay and builds soil instead.",
        choices: [
          {
            choice_id: "TREEGLE_RIP_CHARLIE",
            label: "Claw Rip Runners Fast",
            sublabel: "+2 Creeping Charlie, but packs wet clay tighter on Bed 1",
            cat_id: "CAT_TREEGLE",
            stamina_delta: -2,
            target_plot: "PLOT_1",
            plot_clay_delta: 6,
            plot_compaction_event: 1,
            give_items: { ITEM_CREEPING_CHARLIE: 2 },
            outcome: "Treegle rips out a mound of vines, though digging wet soil packs Bed 1 tighter."
          },
          {
            choice_id: "TREEGLE_SHEET_MULCH",
            label: "Smother With Dry Leaves (Sheet Mulch)",
            sublabel: "-1 Dry Leaves, +1 in mulch, loosens clay, +2 Clover Seeds",
            cat_id: "CAT_TREEGLE",
            stamina_delta: -2,
            item_costs: { ITEM_LEAVES: 1 },
            target_plot: "PLOT_1",
            plot_clay_delta: -5,
            plot_n_delta: 6,
            plot_mulch_delta: 1,
            give_items: { ITEM_CLOVER_SEED: 2 },
            outcome: "Treegle blankets the edge in thick Dry Leaves, blocking light while earthworms soften Bed 1."
          }
        ]
      },
      DOC_SOIL_RX_D5: {
        gate_id: "DOC_SOIL_RX_D5",
        day: 5,
        speaker_cat_id: "CAT_DOC",
        req_cat_id: "CAT_DOC",
        req_plot_id: "PLOT_1",
        is_learning_fork: true,
        best_choice_id: "DOC_TAPROOT_RX",
        badge: "Doc's Soil Arc",
        title: "Heavy Midwest Clay Prescription",
        prompt: "Doc presses a paw into Bed 1's dense clay. Packed clay holds minerals but needs air tunnels. How should we open it up?",
        takeaway_optimal: "Lean on Living Resources: Deep taproots like Daikon and nitrogen-fixing Clover drill permanent air channels without heavy digging.",
        takeaway_tradeoff: "Wood Ash gives fast short-term relief and Potassium, while pairing it with living taproots builds lasting loose soil.",
        choices: [
          {
            choice_id: "DOC_TAPROOT_RX",
            label: "Living Taproots (Daikon & Clover)",
            sublabel: "+2 Daikon Seeds, +2 Clover Seeds, boosts P & K on Bed 1",
            cat_id: "CAT_DOC",
            stamina_delta: -1,
            target_plot: "PLOT_1",
            plot_p_delta: 6,
            plot_k_delta: 6,
            give_items: { ITEM_DAIKON_SEED: 2, ITEM_CLOVER_SEED: 2 },
            outcome: "Doc prescribes deep taproots and clover to drill natural air channels through clay."
          },
          {
            choice_id: "DOC_MINERAL_RX",
            label: "Mineral Top-Dress (Wood Ash)",
            sublabel: "Loosens Bed 1 clay, boosts K, +1 Clean Wood Ash",
            cat_id: "CAT_DOC",
            stamina_delta: -2,
            target_plot: "PLOT_1",
            plot_clay_delta: -6,
            plot_k_delta: 10,
            give_items: { ITEM_WOOD_ASH: 1 },
            outcome: "Minerals in clean wood ash help sticky clay clump into looser crumbs."
          }
        ]
      },
      TREEGLE_CHAR_D6: {
        gate_id: "TREEGLE_CHAR_D6",
        day: 6,
        speaker_cat_id: "CAT_TREEGLE",
        req_cat_id: "CAT_TREEGLE",
        is_learning_fork: true,
        best_choice_id: "TREEGLE_TEA_QUENCH",
        badge: "Treegle's Builder Arc",
        title: "Charging Fire-Pit Biochar",
        prompt: "Glowing embers sit ready in the Fire Pit. Raw charcoal acts like an empty sponge until soaked with nutrients. How should we quench it?",
        takeaway_optimal: "Charging Biochar with compost microbes fills its pores with plant food first so it feeds roots instead of pulling nitrogen away.",
        takeaway_tradeoff: "Saving extra Wood Ash is handy for Potassium, while compost-charged Biochar delivers stronger lasting water and nutrient storage.",
        choices: [
          {
            choice_id: "TREEGLE_TEA_QUENCH",
            label: "Living Compost Charge",
            sublabel: "+2 Charged Biochar, feeds N & P on all open beds",
            cat_id: "CAT_TREEGLE",
            stamina_delta: -2,
            plot_n_delta: 6,
            plot_p_delta: 5,
            give_items: { ITEM_BIOCHAR: 2 },
            outcome: "Helpful soil microbes fill the charcoal pores, yielding 2 Charged Biochar ready for any bed."
          },
          {
            choice_id: "TREEGLE_ASH_QUENCH",
            label: "Cool Mist & Ash Sift",
            sublabel: "+1 Charged Biochar, +2 Wood Ash, softens clay on open beds",
            cat_id: "CAT_TREEGLE",
            stamina_delta: -2,
            plot_clay_delta: -4,
            give_items: { ITEM_BIOCHAR: 1, ITEM_WOOD_ASH: 2 },
            outcome: "Careful sifting yields mineral-rich Wood Ash alongside Charged Biochar."
          }
        ]
      },
      HOPE_GUILD_D9: {
        gate_id: "HOPE_GUILD_D9",
        day: 9,
        speaker_cat_id: "CAT_HOPE",
        req_cat_id: "CAT_HOPE",
        is_learning_fork: true,
        best_choice_id: "HOPE_GUILD_INTERPLANT",
        badge: "Hope's Systems Arc",
        title: "Catmint Corner & Pollinator Border",
        prompt: "Mid-spring sun has the porch Catmint humming with native bumblebees. How should Hope organize the border?",
        takeaway_optimal: "Grow as a Guild: Weaving helper flowers near veggies attracts pollinators and lures pests away from food crops.",
        takeaway_tradeoff: "Stocking Doc's tea shelf helps recovery, while interplanting helper flowers boosts every bed passively day after day.",
        choices: [
          {
            choice_id: "HOPE_GUILD_INTERPLANT",
            label: "Build a Plant Team (Guild)",
            sublabel: "+2 Nasturtium Seeds, +2 Catmint Seeds, boosts N/P/K on open beds",
            cat_id: "CAT_HOPE",
            stamina_delta: -2,
            plot_n_delta: 6,
            plot_p_delta: 6,
            plot_k_delta: 6,
            give_items: { ITEM_NASTURTIUM_SEED: 2, ITEM_CATMINT_SEED: 2 },
            outcome: "Helper flowers around your beds draw steady bees and pest shields to every open plot."
          },
          {
            choice_id: "HOPE_HARVEST_MINT",
            label: "Trim & Stock Tea Basket",
            sublabel: "+2 Wild Yarrow, +1 Yarrow Calm Tea, +2 Clover",
            cat_id: "CAT_HOPE",
            stamina_delta: -1,
            give_items: { ITEM_YARROW: 2, ITEM_YARROW_TEA: 1, ITEM_CLOVER: 2 },
            outcome: "Hope trims vigorous border sprigs before anyone flops on them, stocking Doc's tea shelf."
          }
        ]
      },
      DORA_HEDGE_FIND_D10: {
        gate_id: "DORA_HEDGE_FIND_D10",
        day: 10,
        speaker_cat_id: "CAT_DORA",
        req_cat_id: "CAT_DORA",
        is_learning_fork: true,
        best_choice_id: "DORA_BEE_SANCTUARY",
        badge: "Dora's Scout Arc",
        title: "Hollow Log & Native Mason Bees",
        prompt: "Inside a cedar log along the brush edge, Dora spots gentle native mason bees tucking yellow pollen into wood tunnels.",
        takeaway_optimal: "Work the Wild Edges: Leaving woody brush habitats intact gives native bees shelter that supercharges blossom yields.",
        takeaway_tradeoff: "Leaf mold is great mulch, while protecting wild pollinator edges pays off across every fruiting crop in the yard.",
        choices: [
          {
            choice_id: "DORA_BEE_SANCTUARY",
            label: "Guard the Mason Bee Log",
            sublabel: "Pollination boost on all beds, +2 Luffa Seeds, +1 Tomato Seed",
            cat_id: "CAT_DORA",
            stamina_delta: -1,
            plot_p_delta: 8,
            plot_k_delta: 8,
            give_items: { ITEM_LUFFA_SEED: 2, ITEM_TOMATO_SEED: 1 },
            outcome: "Dora marks the dead-hedge bee hotel! Gentle mason bees supercharge blossoms across your crops."
          },
          {
            choice_id: "DORA_BARK_SALVAGE",
            label: "Scoop Forest Leaf Mold",
            sublabel: "+4 Dry Leaves and +2 Rich Compost",
            cat_id: "CAT_DORA",
            stamina_delta: -2,
            give_items: { ITEM_LEAVES: 4, ITEM_COMPOST: 2 },
            outcome: "Leaving the bee tunnels safe, Dora scoops dark leaf mold from the edge brush."
          }
        ]
      },
      DOC_APOTHECARY_D11: {
        gate_id: "DOC_APOTHECARY_D11",
        day: 11,
        speaker_cat_id: "CAT_DOC",
        req_cat_id: "CAT_DOC",
        is_learning_fork: true,
        best_choice_id: "DOC_PORCH_STEAM",
        badge: "Doc's Apothecary Arc",
        title: "Screen Door Aroma & The Humans",
        prompt: "Inside the house, glowing screens flicker behind the blinds while the kibble bowl sits low. Doc sets fresh herbs by the porch screen.",
        takeaway_optimal: "Listen to the Land: Bringing real backyard aromas to the porch reconnects the distracted humans with their garden.",
        takeaway_tradeoff: "Bottling extra herbal teas keeps the crew steady, while nudging the humans outside reconnects the household and refills Kibble.",
        choices: [
          {
            choice_id: "DOC_PORCH_STEAM",
            label: "Waft Herb & Tomato Aroma Inside",
            sublabel: "+1 Extra Kibble scoop today and +2 Cherry Tomatoes",
            cat_id: "CAT_DOC",
            stamina_delta: -1,
            bonus_kibble: 1,
            give_items: { ITEM_TOMATO: 2 },
            outcome: "A warm breeze carries Yarrow and tomato scent inside. A human steps out blinking, refills Kibble (+1!), and smiles at the beds."
          },
          {
            choice_id: "DOC_CREW_TONIC",
            label: "Brew Late-Spring Crew Tonics",
            sublabel: "+2 Yarrow Calm Tea, +2 Plantain Tummy Tea, +2 energy for Doc",
            cat_id: "CAT_DOC",
            stamina_delta: 2,
            give_items: { ITEM_YARROW_TEA: 2, ITEM_PLANTAIN_TEA: 2 },
            outcome: "Doc bottles four batches of soothing herbal tea to carry the crew through late Spring."
          }
        ]
      }
    }
  };
})();
