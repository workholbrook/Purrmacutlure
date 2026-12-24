// Purr-maculture v6.2.0-c2a-spring-mvp - Spring Story Expansion Pack (Batch 1 Data)
// Pure declarative data pack (exempt from 500L cap). Zero em dashes, zero en dashes, zero forbidden geo strings.
// Canon: Hope (b&w tux leader), Dora (small tabby explorer), Treegle (grey&w tux builder), Doc (brown mackerel tabby botanist).
// Safety: All snacks eaten by cats are cat-safe; toxic plants (lilies, onions) are warned explicitly.
(function () {
  "use strict";

  const STORY_EVENTS = {
    SB_01: {
      id: "SB_01",
      code: "SB-01",
      title: "The Crabapple Lookout",
      badge: "Backyard Discovery",
      triggerType: "YARD_FORAGE",
      minDay: 1,
      maxDay: 5,
      pityDay: 5,
      flagDone: "STORY_DONE_SB_01",
      speakerSprite: "cat_dora",
      sceneKey: "intro_yard",
      finderCalloutTemplate: "{FINDER} spots Dora pausing beneath the gnarled crabapple tree near the back corner fence.",
      doraDirectLine: "Dora trots straight to the gnarled crabapple tree near the back corner fence, tail twitching with focus.",
      body: [
        "Sunlight flickers through swelling pink buds. Dora bounds up the rough trunk, claws tapping cleanly against old bark, until she reaches a sturdy lookout fork high above the garden fence.",
        "From up here, the whole street opens up: the front yard edge along the sidewalk, a sunny strip by the front mailboxes, and quiet porches lined with pots.",
        "Hope watches calmly from the porch step below. 'Observe the whole edge before we cross it. Lilies and onions stay strictly off-limits for nibbling, and watch for loud dogs near the gates.'",
        "New Beyond-the-Yard foraging is now open! Stage 1: Front Yard Edge and Front Mailboxes."
      ],
      eduNote: "Permaculture Principle: Observe and Interact. Mapping edges and sun lines around your yard reveals new microclimates and neighborhood resources.",
      choices: [
        {
          choice_id: "SB01_SCOUT_NOW",
          label: "Map the Front Edge (Unlocks Outside Forage)",
          sublabel: "Sets Crabapple Lookout flag, +2 Dry Leaves, +1 Clover Seed",
          setFlags: { FLAG_CRABAPPLE_DISCOVERED: "1", FLAG_STAGE1_OPEN: "1" },
          giveItems: { ITEM_LEAVES: 2, ITEM_CLOVER_SEED: 1 },
          xpKey: "story_gate",
          outcome: "Dora hops down grinning. Beyond-the-Yard Stage 1 (Front Yard Edge & Front Mailboxes) is now open on your Yard tab!"
        }
      ]
    },

    SB_02: {
      id: "SB_02",
      code: "SB-02",
      title: "The Tall Backyard Oak",
      badge: "Mid-Spring Story",
      triggerType: "YARD_FORAGE",
      minDay: 7,
      maxDay: 14,
      pityDay: 8,
      reqFlags: ["FLAG_CRABAPPLE_DISCOVERED"],
      flagDone: "STORY_DONE_SB_02",
      speakerSprite: "cat_dora",
      sceneKey: "intro_yard",
      body: [
        "A quiet mid-spring breeze rolls through the big backyard oak. Feeling brave after conquering the crabapple, Dora sprints straight up the wide gray trunk.",
        "Three branches higher than she planned, the limb slims down and sways. Her ears flatten and her paws freeze. It looks much farther to the grass from up here.",
        "Hope steps into the patch of shade below and speaks evenly. 'Slow breath, Dora. Do not jump. Turn your shoulders toward the trunk one paw at a time.'",
        "Doc adds briskly, 'Classic physics! Center of gravity back, tail for balance, descending step by step. Fascinating stuff, really, just do it slightly slower next time!'",
        "Dora slows down, turns gingerly, and pads safely down the bark. From her high glimpse, she spotted a sunlit fence gap leading deeper down the block."
      ],
      eduNote: "Permaculture Lesson: Respect limits and recover with calm feedback. Safe climbing routes and shade trees anchor backyard shelter.",
      choices: [
        {
          choice_id: "SB02_DESCEND_SAFE",
          label: "Follow Hope & Doc Down Safely",
          sublabel: "Opens Stage 2 Deeper Neighborhood discovery, +3 Dry Leaves",
          setFlags: { FLAG_STAGE2_OPEN: "1" },
          giveItems: { ITEM_LEAVES: 3 },
          xpKey: "story_gate",
          outcome: "Dora lands on all four paws with a shaky purr. Deeper Neighborhood routes (Stage 2 Outside Forage) are now open!"
        }
      ]
    },

    SB_03: {
      id: "SB_03",
      code: "SB-03",
      title: "Front Mailboxes & Felix",
      badge: "Stage 1 Outside Discovery",
      triggerType: "OUTSIDE_FORAGE",
      stageReq: 1,
      reqFlags: ["FLAG_CRABAPPLE_DISCOVERED"],
      flagDone: "STORY_DONE_SB_03",
      speakerSprite: "critter_felix",
      sceneKey: "intro_yard",
      body: [
        "A sleek black-and-white shadow drops off the brick mailbox column with a soft thump. The crew freezes. For half a second, everyone thinks it is Hope, until they spot the jaunty half-tail.",
        "'Whoa, easy there, backyard squad,' Felix says with a slow, laid-back grin. 'Name is Felix. I used to live in the house down the lane before my old folks brought home a dog that barks at clouds. Now I sleep indoors next door when it gets cold and patrol the sunny curb by day.'",
        "Treegle squares his white-booted shoulders ready to guard the fence. Doc launches into a rapid-fire curiosity spiral about Felix's territory map. Dora tilts her head fascinated, and Hope holds calm, steady eye contact.",
        "Felix nudges a dormant bare raspberry cane start across the concrete edge. 'Neighbor trimmed these canes back last fall. If you want a truce by the mailboxes, it is yours. Or if you want to be rivals, keep the sidewalk and grab some wild sunflower seeds instead.'"
      ],
      eduNote: "Real-World Safety: Neighborhood cats share sunny outdoor edges. Keep yards friendly, and avoid putting toxic flowers like lilies or onion bulbs near shared paths.",
      choices: [
        {
          choice_id: "SB03_DIPLOMATIC",
          label: "Diplomatic: Share the Mailbox Edge",
          sublabel: "Sets Diplomatic stance, gifts Raspberry Cane Start, opens Berry Patch",
          setFlags: { FELIX_STANCE: "DIPLOMATIC", FLAG_BERRY_PATCH_OPEN: "1" },
          giveItems: { ITEM_RASPBERRY_START: 1 },
          xpKey: "story_gate",
          outcome: "Felix flicks his half-tail and slides the cut-back cane over. Dora sniffs it like a chew-stick, Treegle sizes it up like a build-stick, and Doc grins: 'A perennial cane! Year 1 builds roots, Year 2+ brings summer raspberries!' The Berry Patch is now open in Plots."
        },
        {
          choice_id: "SB03_RIVAL",
          label: "Rival: Hold the Back Fence Line",
          sublabel: "Sets Rival stance, gifts 2 Wild Sunflower Seeds, unlocks SB-03b fallback",
          setFlags: { FELIX_STANCE: "RIVAL", FLAG_SB03B_ELIGIBLE: "1" },
          giveItems: { ITEM_SUNFLOWER_SEED: 2 },
          xpKey: "story_gate",
          outcome: "Felix shrugs with easy swagger and tosses 2 Wild Sunflower Seeds over the curb. 'Fair enough, tough crowd.' No hard feelings, though Hope notes the crew can still search the backyard edge for a spare raspberry cane later."
        }
      ]
    },

    SB_03B: {
      id: "SB_03B",
      code: "SB-03b",
      title: "Spare Cane by the Back Fence",
      badge: "Berry Patch Fallback",
      triggerType: "YARD_FORAGE",
      minDay: 2,
      maxDay: 14,
      pityDay: 6,
      reqFlags: ["FLAG_SB03B_ELIGIBLE"],
      flagDone: "STORY_DONE_SB_03B",
      speakerSprite: "item_raspberry_start",
      sceneKey: "intro_yard",
      body: [
        "Tucked inside damp leaf litter along the shared fence, Dora discovers a healthy, cut-back bare raspberry cane with white root buds already waking up.",
        "Doc inspects it briskly: 'Dormant perennial cane, completely viable! Keep it out of the rotating annual veggie beds. Give it a dedicated Berry Patch corner so its roots can settle in Year 1 without getting disturbed.'",
        "Treegle clears a tidy strip along the fence line. The Perennial Berry Patch is ready to plant!"
      ],
      eduNote: "Perennial berries stay in one permanent spot. Cutting back old canes and mulching lets them establish deep roots in Year 1 for sweet summer harvests in Year 2+.",
      choices: [
        {
          choice_id: "SB03B_CLAIM",
          label: "Save Raspberry Start & Open Berry Patch",
          sublabel: "+1 Bare Raspberry Cane Start, opens Perennial Berry Patch",
          setFlags: { FLAG_BERRY_PATCH_OPEN: "1" },
          giveItems: { ITEM_RASPBERRY_START: 1 },
          xpKey: "story_gate",
          outcome: "You tucked the bare raspberry cane start into Stash and cleared a permanent Berry Patch in the Plots tab!"
        }
      ]
    },

    SB_04: {
      id: "SB_04",
      code: "SB-04",
      title: "Salvaged Window Pane",
      badge: "Cold Frame Upgrade",
      triggerType: "YARD_FORAGE",
      minDay: 2,
      maxDay: 3,
      pityDay: 3,
      flagDone: "STORY_DONE_SB_04",
      speakerSprite: "item_window_pane",
      sceneKey: "intro_yard",
      body: [
        "Leaning behind the shed out of the wind, Treegle uncovers an intact salvaged wooden window pane dusted with dry oak leaves.",
        "He taps the glass gently with a white boot. 'No cracks! Lay this over any open garden bed and boom: instant Cold Frame. It traps afternoon warmth and keeps frosty morning air off baby greens.'",
        "The pane goes right into your Stash. Open Stash and tap Upgrade Bed to turn Beds 2 through 5 into frost-protected Cold Frames."
      ],
      eduNote: "Upcycling an old window sash over a raised bed creates a passive solar microclimate with zero electricity.",
      choices: [
        {
          choice_id: "SB04_GO_STASH",
          label: "Go to Stash Now",
          sublabel: "+1 Salvaged Window Pane, opens Stash with guided upgrade spotlight",
          giveItems: { ITEM_WINDOW_PANE: 1 },
          xpKey: "story_gate",
          afterAction: "OPEN_STASH_WINDOW_SPOTLIGHT",
          outcome: "Salvaged Window Pane added to Stash!"
        },
        {
          choice_id: "SB04_KEEP_PLAYING",
          label: "Keep in Stash for Later",
          sublabel: "+1 Salvaged Window Pane added to Stash",
          giveItems: { ITEM_WINDOW_PANE: 1 },
          xpKey: "story_gate",
          outcome: "Salvaged Window Pane saved in Stash. Use it anytime on Beds 2 through 5."
        }
      ]
    },

    SB_04B: {
      id: "SB_04B",
      code: "SB-04b",
      title: "Frost-Sweetened Kale",
      badge: "Crisp Frost Morning",
      triggerType: "MORNING",
      minDay: 2,
      maxDay: 5,
      flagDone: "STORY_DONE_SB_04B",
      speakerSprite: "cat_doc",
      sceneKey: "intro_yard",
      body: [
        "Crisp silver frost sparkles along the leaf edges of the garden beds this morning. Hope checks every corner to make sure nothing shivered too hard.",
        "Doc hops over, eyes bright. 'Wait, wait, look at that kale! Brilliant little chemistry trick, honestly. When temperatures dip near freezing, cool-season greens convert bitter stored starches into simple sugars. Natural plant antifreeze!'",
        "He reassures the crew with a warm smile: 'No Year-1 frost deaths here. Your frost-hardy crops actually taste sweeter after a chilly morning like this.'"
      ],
      eduNote: "Natural Antifreeze: Cool-season brassicas like Kale convert starch to sugar in cold snaps, lowering their freezing point and softening leaf flavor.",
      choices: [
        {
          choice_id: "SB04B_NOTE",
          label: "Nice! Keep Growing",
          sublabel: "+2 Dry Leaves, +1 Kale Seed (Doc bonus note)",
          giveItems: { ITEM_LEAVES: 2, ITEM_KALE_SEED: 1 },
          xpKey: "story_gate",
          outcome: "Everyone relaxes knowing Year-1 frost mornings keep hardy greens safe and sweet."
        }
      ]
    },

    SB_04C: {
      id: "SB_04C",
      code: "SB-04c",
      title: "The Prop-Open Stick",
      badge: "Warm Afternoon Tip",
      triggerType: "MORNING",
      minDay: 5,
      maxDay: 6,
      flagDone: "STORY_DONE_SB_04C",
      speakerSprite: "cat_treegle",
      sceneKey: "intro_yard",
      body: [
        "Afternoon sunshine warms up fast, fogging the inside of the Cold Frame glass with tiny beads of moisture.",
        "Treegle grabs a stout hardwood twig and props the front sash open a couple of paw-widths. 'Cold frames are awesome in frost, yet on sunny afternoons they turn into little saunas. Give seedlings a breeze so they do not overheat!'",
        "Hope nods approvingly from the sunny bench. 'Watch the sun and adjust with one simple stick.'"
      ],
      eduNote: "Venting a Cold Frame on bright days stops tender seedlings from overheating or getting damp leaf stress while keeping night warmth trapped later.",
      choices: [
        {
          choice_id: "SB04C_PROP",
          label: "Prop the Lid & Vent Gently",
          sublabel: "+1 Hardwood Twigs, +2 Dry Leaves",
          giveItems: { ITEM_HARDWOOD_TWIGS: 1, ITEM_LEAVES: 2 },
          xpKey: "story_gate",
          outcome: "Fresh spring air circulates cleanly through the Cold Frame."
        }
      ]
    },

    SB_05: {
      id: "SB_05",
      code: "SB-05",
      title: "Neighbor's Yard Edge & Rocky",
      badge: "Stage 2 Outside Discovery",
      triggerType: "OUTSIDE_FORAGE",
      stageReq: 2,
      reqFlags: ["FLAG_STAGE2_OPEN"],
      flagDone: "STORY_DONE_SB_05",
      speakerSprite: "critter_rocky",
      sceneKey: "intro_yard",
      body: [
        "CLATTER! A plastic recycling bin tips beside the neighbor's sunny hedge. Dora's ears snap straight up: 'Raccoon alert! Remember the tiger joke?'",
        "Out pops Rocky (working name), an overly enthusiastic neighborhood upcycler wearing a smudge of leaf dust across his striped mask. 'Hey, hey, hey! Nothing dangerous here, just top-tier curbside salvage!'",
        "Doc, Treegle, and Rocky immediately form a chaotic high-energy trio comparing shiny junk. With zero hesitation, Rocky dives head-first back into the bin and emerges triumphantly holding a slightly dented green metal watering can.",
        "The gentle spout distributes water evenly without blasting seedlings flat, cutting watering effort across every bed (3 to 2 energy; 2 to 1 for Treegle!).",
        "Warm wind gusts across the bare dirt curb. Hope glances over toward a sunlit porch across the lane where Miss Brenda often reads by her potted herbs: 'Feel how fast heat and wind steal water from bare soil? A blanket of dry leaves locks moisture right down.'",
        "Dora nods firmly: 'Confirming that! Bare soil dries fast, mulched soil stays cool and damp!'"
      ],
      eduNote: "Even gentle watering protects soil structure, and leaf mulch slows evaporation during sunny or windy days. Also keep toxic lilies and onions away from pet-friendly porches.",
      choices: [
        {
          choice_id: "SB05_DOC_CATALOG",
          label: "Doc: Catalog the Salvage Spout",
          sublabel: "+1 Watering Can, +4 Dry Leaves, +1 Rich Compost",
          giveItems: { ITEM_WATERING_CAN: 1, ITEM_LEAVES: 4, ITEM_COMPOST: 1 },
          xpKey: "story_gate",
          setFlags: { FLAG_BRENDA_TEASED: "1" },
          outcome: "Doc logs the gentle rain-rose spout while Rocky cheers. Watering beds now costs 1 less energy!"
        },
        {
          choice_id: "SB05_TREEGLE_TEST",
          label: "Treegle: Field-Test the Pour",
          sublabel: "+1 Watering Can, +4 Dry Leaves, +2 Hardwood Twigs",
          giveItems: { ITEM_WATERING_CAN: 1, ITEM_LEAVES: 4, ITEM_HARDWOOD_TWIGS: 2 },
          xpKey: "story_gate",
          setFlags: { FLAG_BRENDA_TEASED: "1" },
          outcome: "Treegle balances the handle effortlessly. Watering costs drop from 3 to 2 energy (2 to 1 for Treegle)!"
        },
        {
          choice_id: "SB05_DORA_INVESTIGATE",
          label: "Dora: Investigate the Bin Corner",
          sublabel: "+1 Watering Can, +4 Dry Leaves, +1 Nasturtium Seeds",
          giveItems: { ITEM_WATERING_CAN: 1, ITEM_LEAVES: 4, ITEM_NASTURTIUM_SEED: 1 },
          xpKey: "story_gate",
          setFlags: { FLAG_BRENDA_TEASED: "1" },
          outcome: "Dora finds bonus flower seeds behind the bin and gives Rocky a friendly nose tap. Watering energy reduced!"
        }
      ]
    }
  };

  // MS-01: Chippy the Chipmunk 4-cat Year-1 pool (individual SQLite flags; Pip stays on Fence Swap card)
  const CHIPPY_ENCOUNTERS = {
    CAT_TREEGLE: {
      id: "MS_01_TREEGLE",
      flagKey: "CHIPPY_MET_TREEGLE",
      catId: "CAT_TREEGLE",
      title: "Chippy & Treegle: Twig Haul",
      badge: "MS-01 Chippy Encounter",
      speakerSprite: "critter_chipmunk",
      body: [
        "Chippy pops up atop a loose cedar board, cheeks bulging with oak twigs. 'Nice build skills, tall boots! Want straight twigs for the Fire Pit or extra dry leaves for mulch?'",
        "Treegle swaps a quick nod with the tiny builder. Dead woody edges shelter beetles and native bees when stacked neatly."
      ],
      eduNote: "Permaculture Tip: Brush piles and dry twigs feed both biochar burns and beneficial backyard habitat.",
      choices: [
        {
          choice_id: "CHIPPY_TR_STD",
          label: "Standard: Gather Dry Leaves",
          sublabel: "+3 Dry Leaves",
          giveItems: { ITEM_LEAVES: 3 },
          xpKey: "forage",
          outcome: "Chippy nudges a neat stack of dry oak leaves into Treegle's paws."
        },
        {
          choice_id: "CHIPPY_TR_BONUS",
          label: "Bonus: Bundle Twigs & Leaves",
          sublabel: "+2 Dry Leaves, +2 Hardwood Twigs",
          giveItems: { ITEM_LEAVES: 2, ITEM_HARDWOOD_TWIGS: 2 },
          xpKey: "forage",
          outcome: "Treegle stacks a tidy dead-hedge bundle. Great fuel for biochar!"
        }
      ]
    },

    CAT_DORA: {
      id: "MS_01_DORA",
      flagKey: "CHIPPY_MET_DORA",
      catId: "CAT_DORA",
      title: "Chippy & Dora: Tiger Stripes Joke",
      badge: "MS-01 Chippy Encounter",
      speakerSprite: "critter_chipmunk",
      body: [
        "Dora crouches beside the woodpile squinting at Chippy's dark back stripes. 'Wait... are you a tiny squirrel or a pocket-sized tiger? Definitely looks like a miniature raccoon cousin!'",
        "Chippy squeaks laughing so hard he drops two clover packets. 'Strictly ground-level chipmunk! No climbing bins with masked bandits, I promise.'",
        "Dora giggles, tucking a mental note about raccoons away for her next outside walk."
      ],
      eduNote: "Observation Tip: Small edge critters like chipmunks spread fallen seeds and help aerate leaf litter across quiet fence borders.",
      choices: [
        {
          choice_id: "CHIPPY_DO_STD",
          label: "Standard: Take Fallen Leaves",
          sublabel: "+3 Dry Leaves",
          giveItems: { ITEM_LEAVES: 3 },
          xpKey: "forage",
          outcome: "Chippy waves goodbye from a mossy stone and leaves behind a dry leaf stash."
        },
        {
          choice_id: "CHIPPY_DO_BONUS",
          label: "Bonus: Laugh at the Raccoon/Tiger Joke",
          sublabel: "+2 Clover Seeds, +2 Dry Leaves (safe cat snack tip)",
          giveItems: { ITEM_CLOVER_SEED: 2, ITEM_LEAVES: 2 },
          xpKey: "forage",
          outcome: "Chippy tosses bonus Clover Seeds! Doc reminds everyone later: clover and cat grass are safe nibbles, while onions and lilies are toxic to cats."
        }
      ]
    },

    CAT_HOPE: {
      id: "MS_01_HOPE",
      flagKey: "CHIPPY_MET_HOPE",
      catId: "CAT_HOPE",
      title: "Chippy & Hope: Quiet Sun Lines",
      badge: "MS-01 Chippy Encounter",
      speakerSprite: "critter_chipmunk",
      body: [
        "Hope sits silently beside the porch steps while Chippy darts along the sunny brick edge. After a minute, Chippy stops and flicks an ear respectfully.",
        "'You watch where the warm sun stays longest,' Chippy notes. 'That south strip dries quickest, so keep leaves thick over bare clay there.'"
      ],
      eduNote: "Microclimate Tip: Sun-baked brick edges lose moisture fastest. Thick leaf mulch keeps soil cool and steady.",
      choices: [
        {
          choice_id: "CHIPPY_HO_STD",
          label: "Standard: Collect Mulch Leaves",
          sublabel: "+3 Dry Leaves",
          giveItems: { ITEM_LEAVES: 3 },
          xpKey: "forage",
          outcome: "Hope tucks the dry leaves away for the warmest bed."
        },
        {
          choice_id: "CHIPPY_HO_BONUS",
          label: "Bonus: Map Warm Sun Strip",
          sublabel: "+2 Dry Leaves, +1 Nasturtium Seeds",
          giveItems: { ITEM_LEAVES: 2, ITEM_NASTURTIUM_SEED: 1 },
          xpKey: "forage",
          outcome: "Chippy shares a bonus Nasturtium seed dropped along the warm edge."
        }
      ]
    },

    CAT_DOC: {
      id: "MS_01_DOC",
      flagKey: "CHIPPY_MET_DOC",
      catId: "CAT_DOC",
      title: "Chippy & Doc: Toxic Plant Safety",
      badge: "MS-01 Chippy Encounter",
      speakerSprite: "critter_chipmunk",
      body: [
        "Chippy drags a crisp green leaf toward the edge and checks with Doc. 'Safe to tuck in my pantry or leave strictly alone?'",
        "Doc inspects briskly with a bright grin. 'Brilliant instinct checking first! Broadleaf plantain and dandelion are wonderful helpers. Lilies and onions, however, stay completely off the cat menu, highly toxic! Always label and double-check.'"
      ],
      eduNote: "Real-World Cat Safety: Lilies and alliums (onions, garlic, chives) are toxic to cats. Safe backyard herbs include plantain, dandelion, and clover.",
      choices: [
        {
          choice_id: "CHIPPY_DC_STD",
          label: "Standard: Safe Herb Share",
          sublabel: "+1 Broadleaf Plantain, +2 Dry Leaves",
          giveItems: { ITEM_PLANTAIN: 1, ITEM_LEAVES: 2 },
          xpKey: "forage",
          outcome: "Doc stores the soothing plantain safely for tea brewing."
        },
        {
          choice_id: "CHIPPY_DC_BONUS",
          label: "Bonus: Swap Field Notes",
          sublabel: "+1 Wild Yarrow, +1 Broadleaf Plantain, +2 Dry Leaves",
          giveItems: { ITEM_YARROW: 1, ITEM_PLANTAIN: 1, ITEM_LEAVES: 2 },
          xpKey: "forage",
          outcome: "Chippy chirps proudly and brings extra safe herbs to Doc's tea shelf."
        }
      ]
    }
  };

  const SPOTLIGHT_TOURS = {
    yard_day1_guide: {
      id: "yard_day1_guide",
      flagKey: "spotlight_seen_yard_day1_guide",
      title: "Yard Day 1 Orientation",
      steps: [
        {
          selector: '[data-action="check-feeder"], .priority-spotlight',
          fallbackSelector: "#app-main .card",
          title: "Check the Bird Feeder First",
          whatItDoes: "Reads today's sun, rain, and frost pattern from morning birds.",
          howItHelps: "Knowing the weather helps you choose the smartest chores and protect tender seedlings."
        },
        {
          selector: '.cat-bar',
          fallbackSelector: "#bottom-dock",
          title: "Switch Cats to Save Energy",
          whatItDoes: "Each cat has a specialty that cuts energy cost by 1 on matching tasks.",
          howItHelps: "Hope plans, Dora scouts & plants, Treegle builds & hauls mulch, and Doc tests soil."
        },
        {
          selector: '[data-action="switch-tab"][data-tab="plots"]',
          fallbackSelector: "#bottom-dock",
          title: "Your Garden Beds Live in Plots",
          whatItDoes: "Tap Plots in the bottom bar anytime to view your garden beds and growing spots.",
          howItHelps: "Once Treegle builds your first sheltered bed, head into Plots to check the soil and plant your first seed."
        }
      ]
    },
    plots_first_visit: {
      id: "plots_first_visit",
      flagKey: "spotlight_seen_plots_first_visit",
      title: "Plots First Visit",
      steps: [
        {
          selector: '[data-action="soil-test-plot"]',
          fallbackSelector: "#app-main .card",
          title: "Start with Doc's Soil Test",
          whatItDoes: "Reveals today's Good / Okay / Bad ratings for N-P-K, Water, Clay, and Mulch.",
          howItHelps: "Testing before digging shows what the bed actually needs. Switch to Doc to save 1 energy!"
        },
        {
          selector: '[data-action="toggle-plot"]',
          fallbackSelector: "#app-main .card",
          title: "Open One Bed at a Time",
          whatItDoes: "Expands the bed so you can water, mulch, amend, sort weeds, and plant.",
          howItHelps: "Only one bed stays open at once to keep mobile screens calm and easy to read."
        }
      ]
    },
    planting_first_visit: {
      id: "planting_first_visit",
      flagKey: "spotlight_seen_planting_first_visit",
      guideUnlockFlag: "guide_seen_plot_detail",
      unlockModalFlag: "seen_unlock_planting_guilds",
      title: "Primary & Companion Spots",
      steps: [
        {
          selector: '.slot-group-section.primary-section, .slot-group-header.primary-hdr',
          fallbackSelector: "#app-main .card",
          title: "Primary Spots: Main Crops",
          whatItDoes: "Holds your main food crops like Kale, Daikon, Peas, and Tomatoes.",
          howItHelps: "Main crops need full root space to produce big, healthy harvests."
        },
        {
          selector: '.slot-group-section.companion-section, .slot-group-header.companion-hdr',
          fallbackSelector: "#app-main .card",
          title: "Companion Spots: Helper Plants",
          whatItDoes: "Grows flowers, herbs, or clover that protect and feed nearby veggies.",
          howItHelps: "Good helpers lure pests away and add nitrogen. Putting a main crop here crowds the whole bed!"
        },
        {
          selector: '.plant-tile.empty-slot',
          fallbackSelector: "#app-main .card",
          title: "Ready to Plant!",
          whatItDoes: "Tap any empty spot to open the Seed Picker and sow a seed.",
          howItHelps: "Green badges at the top show the best seasonal picks. Cold Frame beds protect warm starts from frost!"
        }
      ]
    },
    stash_window_upgrade: {
      id: "stash_window_upgrade",
      flagKey: "spotlight_seen_stash_window_upgrade",
      title: "Upgrade a Bed with Window Pane",
      steps: [
        {
          selector: '[data-action="open-window-upgrade"], [data-spotlight="window-pane-btn"]',
          fallbackSelector: "#app-main .card",
          title: "Salvaged Window Pane",
          whatItDoes: "Turns any open bed (Beds 2 through 5) into a frost-protected Cold Frame.",
          howItHelps: "Cold Frames trap early spring sun so warm veggies stay safe during chilly nights."
        }
      ]
    }
  };

  window.PURR_SPRING_STORY_EXPANSION = {
    version: "6.2.0-c2a-spring-mvp",
    events: STORY_EVENTS,
    chippyEncounters: CHIPPY_ENCOUNTERS,
    spotlightTours: SPOTLIGHT_TOURS
  };
})();
