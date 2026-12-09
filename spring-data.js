/* ==========================================================================
 * Purr-maculture v5.4.0-spring-guided — Content, Guided Intro, 14-Day Arc & Flora
 * ========================================================================== */
window.PURR_SPRING_DATA = {
  version: '5.4.0-spring-guided',
  schemaVersion: '5.4',

  /* Step-by-Step Story Milestone Cards (Shown once at major transitions) */
  introMilestones: {
    WELCOME_D1: {
      id: 'WELCOME_D1',
      badge: 'Guided Intro • Step 1 of 10',
      sprite: 'cat_hope',
      title: '🌅 Morning Sun on the East Porch',
      body: '11-year-old tuxedo matriarch Hope stretches on the sunny porch rail while the humans stay tucked indoors. Thick morning mist covers the neglected yard—let’s take things one calm paw-step at a time.',
      tip: 'Tap the glowing gold button on the East Porch Bird Feeder (3⚡) to get Robin’s weather report and fallen seeds.',
      cta: 'Check the Bird Feeder 🐦'
    },
    UNLOCK_DORA: {
      id: 'UNLOCK_DORA',
      badge: 'New Crew Member • Step 3 of 10',
      sprite: 'cat_dora',
      title: '🐾 Dora (1y) Bounds Onto the Porch!',
      body: 'Hope cleared the garden edge (and caught a giggly whiff of Porch Catmint!). Curious 1-year-old Dora trotted over with her tail curled high—ready to scout the three misty corners of the backyard.',
      tip: 'Dora’s Nimble Scout specialty cuts scouting costs by -2⚡ (only 5⚡ per foggy corner). Scout all 3 misty spots!',
      cta: 'Start Scouting with Dora 🧭'
    },
    UNLOCK_TREEGLE: {
      id: 'UNLOCK_TREEGLE',
      badge: 'New Crew Member • Step 4 of 10',
      sprite: 'cat_treegle',
      title: '💪 Treegle (2y) Arrives in White Boots!',
      body: 'Dora mapped every heavy obstacle and called in former street-forager Treegle! His Heavy Lifter specialty saves -2⚡ on brush clearing, wet limbs, and cedar carpentry.',
      tip: 'Start with the Tangled Dead Hedge to salvage 4 Cedar Boards. If Treegle gets low on energy, Dry Kibble will unlock below!',
      cta: 'Haul Brush with Treegle 🪵'
    },
    UNLOCK_DOC: {
      id: 'UNLOCK_DOC',
      badge: 'New Crew Member • Step 7 of 10',
      sprite: 'cat_doc',
      title: '🩺 Soft-Voiced Doc (7y) & The Soil Loop!',
      body: 'With the Cedar Compost Bin rebuilt and the Pocket Guide recovered, gentle Soil Doctor Doc has joined the crew! A struggling Volunteer Cherry Tomato is waiting in Bed 1, and it needs living soil amendments.',
      tip: 'Doc saves -2⚡ on Soil & Apothecary care. Let’s layer an overnight Compost batch and bake porous Biochar at the Fire Pit!',
      cta: 'Brew Compost & Biochar ♻️'
    },
    INTRO_COMPLETE: {
      id: 'INTRO_COMPLETE',
      badge: 'Homestead Loop Mastered! 🌸',
      sprite: 'crop_tomato',
      title: '🍅 First Harvest & Full Yard Unlocked!',
      body: 'You rescued and harvested the Volunteer Cherry Tomato—and saved a seed to keep the cycle thriving! Every mist veil across the homestead, all 3 garden beds, and all tabs are now wide open.',
      tip: 'Explore Beds 2 & 3, rotate plant families for +10 N bonuses, and guide the 4-cat crew through Day 14: Hope’s 11th Birthday!',
      cta: 'Explore the Full Homestead ☀️'
    }
  },

  weatherPool: [
    { id: 'WX_DEW', bird: 'Robin', text: 'Robin Report: "Cool dewy morning—ideal for paw-testing beds and loosening clay!"', waterDelta: 4 },
    { id: 'WX_SUN', bird: 'Cardinal', text: 'Cardinal Call: "Warm spring sun ahead—keep seedlings watered and mulched!"', waterDelta: -4 },
    { id: 'WX_RAIN', bird: 'Blue Jay', text: 'Blue Jay Dispatch: "Soft April showers overnight—earthworms are working the subsoil!"', waterDelta: 10 },
    { id: 'WX_BREEZE', bird: 'Mourning Dove', text: 'Mourning Dove Note: "Gentle breeze—sweet catmint and yarrow scents drift across the yard."', waterDelta: -2 }
  ],

  /* Seasonal Midwest Flora, Companions & Multi-Year Teasers */
  cropsAndFlora: [
    { cropId: 'CROP_EMPTY', name: 'Open Mulch Bed', family: 'None', role: 'Empty', sprite: 'crop_empty', seedId: null, harvestId: null, harvestQty: 0, perennial: 0, nD: 0, pD: 0, kD: 0, clayD: 0, needN: 0, needP: 0, needK: 0, maxClay: 100, needWater: 0, seasonNote: 'Ready for planting or cover-crop rotation.' },
    { cropId: 'CROP_WEEDY', name: 'Wild Yard Patch (Dandelion, Clover & Creeping Charlie)', family: 'Mixed', role: 'Wild', sprite: 'crop_weedy', seedId: null, harvestId: null, harvestQty: 0, perennial: 0, nD: 0, pD: 0, kD: 0, clayD: 0, needN: 0, needP: 0, needK: 0, maxClay: 100, needWater: 0, seasonNote: 'Spring weeds protect bare soil—Chop & Drop keeps roots alive!' },
    { cropId: 'CROP_TOMATO', name: 'Volunteer Cherry Tomato', family: 'Nightshade', role: 'Heavy Feeder', sprite: 'crop_tomato', seedId: 'ITEM_SEED_TOMATO', harvestId: 'ITEM_TOMATO', harvestQty: 3, perennial: 0, nD: -8, pD: -6, kD: -6, clayD: 0, needN: 55, needP: 45, needK: 50, maxClay: 35, needWater: 55, seasonNote: 'Legacy heirloom surviving from last summer.' },
    { cropId: 'CROP_PEPPER', name: 'Sweet Bell Peppers', family: 'Nightshade', role: 'Heavy Feeder', sprite: 'crop_pepper', seedId: 'ITEM_SEED_PEPPER', harvestId: 'ITEM_PEPPER', harvestQty: 3, perennial: 0, nD: -6, pD: -6, kD: -6, clayD: 0, needN: 50, needP: 45, needK: 48, maxClay: 36, needWater: 50, seasonNote: 'Loves warm spring beds paired with Nasturtium borders.' },
    { cropId: 'CROP_LOOFAH', name: 'Climbing Loofah Gourd', family: 'Cucurbit', role: 'Vining Trellis', sprite: 'crop_loofah', seedId: 'ITEM_SEED_LOOFAH', harvestId: 'ITEM_LOOFAH_GOURD', harvestQty: 2, perennial: 0, nD: -5, pD: -5, kD: -5, clayD: 0, needN: 48, needP: 42, needK: 45, maxClay: 38, needWater: 55, seasonNote: 'Spring vines set gourds; later drying creates household scrubbers for humans!' },
    { cropId: 'CROP_NASTURTIUM', name: 'Nasturtium Companion Border', family: 'Brassicales', role: 'Trap & Pollinator', sprite: 'crop_nasturtium', seedId: 'ITEM_SEED_NASTURTIUM', harvestId: 'ITEM_NASTURTIUM', harvestQty: 2, perennial: 0, nD: 4, pD: 4, kD: 4, clayD: -4, needN: 30, needP: 30, needK: 30, maxClay: 55, needWater: 40, seasonNote: 'Draws aphids away from Peppers & Tomatoes while feeding pollinators.' },
    { cropId: 'CROP_TAPROOT', name: 'Dandelion & Red/White Clover Guild', family: 'Legume-Aster', role: 'N-Fixer & Taproot', sprite: 'crop_taproot', seedId: 'ITEM_SEED_CLOVER', harvestId: 'ITEM_CLOVER', harvestQty: 2, perennial: 0, nD: 16, pD: 6, kD: 10, clayD: -16, needN: 25, needP: 25, needK: 25, maxClay: 65, needWater: 40, seasonNote: 'Deep dandelion taproots crack clay; clover fixes nitrogen. (Unopened buds saved for Year 2+ capers!)' },
    { cropId: 'CROP_KALE', name: 'Frost Kale', family: 'Brassica', role: 'Cool Leafy', sprite: 'crop_kale', seedId: 'ITEM_SEED_KALE', harvestId: 'ITEM_KALE', harvestQty: 3, perennial: 0, nD: -5, pD: -4, kD: -4, clayD: 0, needN: 45, needP: 38, needK: 40, maxClay: 40, needWater: 50, seasonNote: 'Thrives in cool Midwest spring mornings.' },
    { cropId: 'CROP_CATMINT', name: 'Porch Catmint Patch', family: 'Mint', role: 'Perennial Herb', sprite: 'crop_catmint', seedId: null, harvestId: 'ITEM_CLOVER', harvestQty: 2, perennial: 1, nD: 2, pD: 2, kD: 4, clayD: -3, needN: 30, needP: 30, needK: 30, maxClay: 60, needWater: 42, seasonNote: 'Perennial pollinator magnet—gives cats Calm Focus and occasional 😹 Giggles!' }
  ],

  /* Seasonal & Multi-Year Field Guide Entries */
  floraGuide: [
    { id: 'FG_DANDELION', name: 'Dandelion', window: 'Spring (Active)', status: 'Active', desc: 'Young spring greens & deep clay-busting taproots. Unopened flower buds will be saved in future years for homemade capers.' },
    { id: 'FG_CLOVER', name: 'Red & White Clover', window: 'Spring–Autumn', status: 'Active', desc: 'Fixes atmospheric nitrogen into root nodules and blankets bare soil.' },
    { id: 'FG_PLANTAIN', name: 'Broadleaf Plantain', window: 'Spring–Summer', status: 'Active', desc: 'Tough-soil pioneer; soothing leaf poultice for minor scrapes and stings.' },
    { id: 'FG_PURSLANE', name: 'Purslane', window: 'Late Spring–Summer', status: 'Next Step', desc: 'Succulent living mulch rich in omega-3s that shades soil as temperatures warm.' },
    { id: 'FG_CHARLIE', name: 'Creeping Charlie', window: 'Spring (Manage Carefully)', status: 'Active', desc: 'Aggressive mint-family spreader—rip-out breaks nodes and spreads it faster; shade & smother instead!' },
    { id: 'FG_BURDOCK', name: 'Burdock', window: 'Spring (1st-Year Root)', status: 'Active', desc: 'Deep biennial taproot mining subsoil minerals; watch out for velcro burrs later!' },
    { id: 'FG_LOOFAH', name: 'Loofah Gourd', window: 'Spring Start → Autumn Cure', status: 'Active', desc: 'Start vines in Spring; once dried and peeled later, becomes natural sponges so the crew can help keep humans & home clean.' },
    { id: 'FG_FUNGI', name: 'Backyard Mycelium & Log Fungi', window: 'Year 2 / Year 3 Unlock', status: 'Future Teaser', desc: 'Shaded dead-hedge logs inoculate slowly—mushrooms and deep fungal networks awaken in Year 2+.' }
  ],

  /* Branched Decision Gates */
  branches: {
    DORA_RISKY_FIND: {
      id: 'DORA_RISKY_FIND',
      title: '🐾 Dora’s Curled-Tail Discovery!',
      body: 'While scouting the damp garden edge, 1-year-old Dora spots a speckled toadstool and an unfamiliar bitter sprout tucked beside a moss patch. Her tail curls excitedly over her back—what does she do?',
      choices: [
        {
          id: 'DORA_TASTE',
          label: 'Nibbles a tiny taste right away (-2⚡ Dora)',
          flag: 'DORA_ATE_RISKY',
          forbidFlag: 'DORA_CHECKED_FIRST',
          staminaCat: 'CAT_DORA',
          staminaCost: 2,
          tone: 'warn',
          resultTitle: '🤢 Uh-oh—Tummy Rumbling!',
          resultBody: 'Dora took a curious nibble and immediately made a squinty face—mild bitter upset! Doc & Hope need to brew soothing Plantain & Yarrow Tea to settle her stomach.',
          tip: 'New Principle Rule: Never taste an unknown sprout or fungus before checking with Doc or Hope!',
          grantItem: null,
          grantQty: 0,
          todoFor: 'CAT_DOC',
          todoText: 'Brew Plantain & Yarrow Remedy Tea in Stash for Dora!'
        },
        {
          id: 'DORA_ASK',
          label: 'Calls Hope & Doc to inspect first (-2⚡ Dora)',
          flag: 'DORA_CHECKED_FIRST',
          forbidFlag: 'DORA_ATE_RISKY',
          staminaCat: 'CAT_DORA',
          staminaCost: 2,
          tone: 'story',
          resultTitle: '🧠 Smart Observation!',
          resultBody: 'Dora chirped for Doc and Hope. Doc identified harmless spring moss, edible Broadleaf Plantain, and a toxic look-alike sprout to leave strictly alone!',
          tip: 'Principle 1 (Observe & Interact): Pausing to identify plants keeps the whole crew safe.',
          grantItem: 'ITEM_PLANTAIN',
          grantQty: 2,
          todoFor: null,
          todoText: null
        }
      ]
    },

    TREEGLE_CHARLIE_CLASH: {
      id: 'TREEGLE_CHARLIE_CLASH',
      title: '💪 Treegle vs. Creeping Charlie',
      body: 'Treegle (2, formerly a dumpster-foraging street survivor) flexes his white boots over a thick mat of Creeping Charlie invading Bed 2. He wants to yank every runner out by force—or pause and ask Doc & Hope.',
      choices: [
        {
          id: 'TREEGLE_RIP',
          label: 'Yank it all out by the roots! (-5⚡ Treegle)',
          flag: 'TREEGLE_RIPPED_CHARLIE',
          forbidFlag: 'TREEGLE_MANAGED_CHARLIE',
          staminaCat: 'CAT_TREEGLE',
          staminaCost: 5,
          tone: 'warn',
          resultTitle: '🌿 Broken Nodes Spread Faster!',
          resultBody: 'Treegle muscled out a huge pile (+2 Dry Leaves), but snapped dozens of tiny Creeping Charlie stem nodes back into the clay—compaction rose (+8%) and runners will bounce back stronger!',
          tip: 'Creeping Charlie roots at every leaf node; ripping leaves fragments behind while tearing fungal threads.',
          grantItem: 'ITEM_LEAVES',
          grantQty: 2,
          plotEffect: { plotId: 'PLOT_2', clayDelta: 8, nDelta: -5 },
          todoFor: 'CAT_DOC',
          todoText: 'Smother & Chop-Drop Bed 2 with Dandelion/Clover to out-shade Creeping Charlie!'
        },
        {
          id: 'TREEGLE_CONSULT',
          label: 'Pause & ask Hope/Doc how to manage (-3⚡ Treegle)',
          flag: 'TREEGLE_MANAGED_CHARLIE',
          forbidFlag: 'TREEGLE_RIPPED_CHARLIE',
          staminaCat: 'CAT_TREEGLE',
          staminaCost: 3,
          tone: 'good',
          resultTitle: '🛡️ Sheet-Mulch & Border Strategy!',
          resultBody: 'Hope and Doc showed Treegle how to slice the runners flat, lay Dry Leaves mulch, and border the bed with Nasturtium and Clover—reducing clay compaction (-6%) and harvesting Plantain & Clover!',
          tip: 'Work with nature: smothering and out-competing aggressive spreaders beats brute-force pulling.',
          grantItem: 'ITEM_CLOVER',
          grantQty: 2,
          plotEffect: { plotId: 'PLOT_2', clayDelta: -6, nDelta: 6 },
          todoFor: null,
          todoText: null
        }
      ]
    }
  },

  /* 14-Day Reactive Morning Story Beats */
  storyBeats: [
    {
      id: 'BEAT_D1', minDay: 1, maxDay: 1, priority: 100, reqFlag: null, forbidFlag: 'BEAT_D1_DONE',
      bird: 'Robin', weather: 'Robin Report: "Cool dewy morning—check the East Porch Feeder before digging wet clay!"',
      title: '🌅 Day 1: Morning Sun on the East Porch',
      body: 'Hope (11, black-and-white tuxedo) stretches in the morning sun on the East Porch. A Fog of Neglect hides the backyard beds, fire pit, and compost bay. Start at the Bird Feeder (3⚡), then clear the garden edge!',
      branchId: null
    },
    {
      id: 'BEAT_D2', minDay: 2, maxDay: 3, priority: 95, reqFlag: 'GARDEN_CLEARED', forbidFlag: 'BEAT_D2_DONE',
      bird: 'Robin', weather: 'Robin Report: "Soft breeze—Dora’s curled tail is twitching to scout the foggy corners!"',
      title: '🧭 Day 2: Dora’s Mossy Border Discovery',
      body: 'With morning dew sparkling along the cleared garden border, curious 1-year-old Dora spots something unusual tucked beside the moss!',
      branchId: 'DORA_RISKY_FIND'
    },
    {
      id: 'BEAT_D3_REMEDY', minDay: 3, maxDay: 5, priority: 98, reqFlag: 'DORA_ATE_RISKY', forbidFlag: 'DORA_CURED',
      bird: 'Mourning Dove', weather: 'Mourning Dove Note: "Gentle morning—Doc’s apothecary herbs will settle Dora’s tummy."',
      title: '🍵 Day 3: Apothecary Remedy Needed',
      body: 'Dora is still a bit sluggish from her risky nibble yesterday. Gather Plantain or Wild Yarrow and brew Remedy Tea in the Stash tab to restore her bounce!',
      branchId: null
    },
    {
      id: 'BEAT_D4', minDay: 3, maxDay: 5, priority: 90, reqFlag: 'TREEGLE_UNLOCKED', forbidFlag: 'BEAT_D4_DONE',
      bird: 'Blue Jay', weather: 'Blue Jay Dispatch: "Heavy cedar boards and wet limbs are no match for Treegle’s white boots!"',
      title: '💪 Day 4: Heavy Lifting & The Creeping Charlie Fork',
      body: 'Treegle (2) flexes his white boots! After clearing heavy yard brush, he spots a thick carpet of Creeping Charlie invading Bed 2.',
      branchId: 'TREEGLE_CHARLIE_CLASH'
    },
    {
      id: 'BEAT_D5', minDay: 5, maxDay: 7, priority: 88, reqFlag: 'COMPOST_FIXED', forbidFlag: 'BEAT_D5_DONE',
      bird: 'Cardinal', weather: 'Cardinal Call: "Warm sun on the new Cedar Compost Bin—keep layering Browns and Greens!"',
      title: '♻️ Day 5: Living Humus & Carbon Sponges',
      body: 'With the Cedar Compost Bin and Fire Pit humming, Doc & Treegle can keep Rich Compost curing overnight and charge more beds with Biochar before spring rains arrive!',
      branchId: null
    },
    {
      id: 'BEAT_D6', minDay: 6, maxDay: 8, priority: 85, reqFlag: 'TOMATO_READY', forbidFlag: 'BEAT_D6_DONE',
      bird: 'Robin', weather: 'Robin Report: "Bright blossoms on the Volunteer Cherry Tomato—great day to plant Loofah & Peppers!"',
      title: '🌱 Day 6: Expanding the Spring Guilds',
      body: 'With Bed 1 thriving, open beds are ready for Climbing Loofah Gourds, Sweet Bell Peppers, and Nasturtium companion borders.',
      branchId: null
    },
    {
      id: 'BEAT_D7', minDay: 7, maxDay: 8, priority: 80, reqFlag: null, forbidFlag: 'BEAT_D7_DONE',
      bird: 'Blue Jay', weather: 'Blue Jay Dispatch: "Clouds gathering west—check soil moisture and biochar sponges before tomorrow’s rain!"',
      title: '⛅ Day 7: Mid-Spring Yard Check-In',
      body: 'One week into Spring! Doc checks N-P-K levels across all three beds while Hope reviews which crew specialist should handle today’s heavy vs. nimble tasks.',
      branchId: null
    },
    {
      id: 'BEAT_D8', minDay: 8, maxDay: 9, priority: 92, reqFlag: null, forbidFlag: 'BEAT_D8_DONE',
      bird: 'Blue Jay', weather: 'Blue Jay Dispatch: "Steady April rain soaking the 0.33-acre lot—Biochar beds hold nutrients tight!"',
      title: '🌧️ Day 8: April Showers & Biochar Payoff',
      body: 'Warm spring rain drenches the yard! Beds amended with Biochar and mulch hold moisture and nitrogen, while bare clay beds run slick.',
      branchId: null
    },
    {
      id: 'BEAT_D9', minDay: 9, maxDay: 10, priority: 84, reqFlag: null, forbidFlag: 'BEAT_D9_DONE',
      bird: 'Cardinal', weather: 'Cardinal Call: "Post-rain sunshine—weeds, dandelion greens, and clover are surging!"',
      title: '🌼 Day 9: Dandelions, Burdock & Living Mulch',
      body: 'Spring rains woke up Dandelions, Broadleaf Plantain, and Burdock along the sunny edges. Chop & Drop keeps their mineral-rich roots feeding the soil.',
      branchId: null
    },
    {
      id: 'BEAT_D10', minDay: 10, maxDay: 11, priority: 86, reqFlag: null, forbidFlag: 'BEAT_D10_DONE',
      bird: 'Robin', weather: 'Robin Report: "Pollinators buzzing around Nasturtium and Catmint—avoid planting same families twice!"',
      title: '🔄 Day 10: Botanical Crop Rotation',
      body: 'Doc reminds the crew: rotating plant families (Legume-Aster → Nightshade → Cucurbit/Brassica) boosts Nitrogen (+10 N) and keeps soil pests guessing.',
      branchId: null
    },
    {
      id: 'BEAT_D11', minDay: 11, maxDay: 12, priority: 82, reqFlag: null, forbidFlag: 'BEAT_D11_DONE',
      bird: 'Mourning Dove', weather: 'Mourning Dove Note: "Loofah tendrils are reaching for the fence—harvested crops energize the whole crew!"',
      title: '🧽 Day 11: Loofah Vines & Caretaker Foresight',
      body: 'Dora inspects the climbing Loofah vines. Growing and drying gourds now will later give the crew natural sponges to help keep the house and humans clean!',
      branchId: null
    },
    {
      id: 'BEAT_D12', minDay: 12, maxDay: 12, priority: 90, reqFlag: null, forbidFlag: 'BEAT_D12_DONE',
      bird: 'Robin', weather: 'Robin Report: "Warm golden morning—first spring fruits and greens are ready to gather!"',
      title: '🍅 Day 12: Abundant Spring Harvests',
      body: 'Ripe Cherry Tomatoes, crisp Frost Kale, and fragrant herbs reward the crew’s soil stewardship. Save seeds on every harvest to keep the cycle self-sustaining.',
      branchId: null
    },
    {
      id: 'BEAT_D13', minDay: 13, maxDay: 13, priority: 92, reqFlag: null, forbidFlag: 'BEAT_D13_DONE',
      bird: 'Mourning Dove', weather: 'Mourning Dove Note: "Curtains stay drawn in Zone 0 today—humans are deep inside their VR simulation."',
      title: '🥽 Day 13: Quiet Windows in Zone 0',
      body: 'Inside the house, glowing VR visors keep the humans absorbed past noon—only 1 Dry Kibble refill was left out today. Homegrown harvests and herbal teas keep the crew strong!',
      branchId: null
    },
    {
      id: 'BEAT_D14', minDay: 14, maxDay: 14, priority: 100, reqFlag: null, forbidFlag: 'BEAT_D14_DONE',
      bird: 'All Yard Birds', weather: 'Yard Chorus: "Golden twilight over a restored Midwest homestead—Spring Finale!"',
      title: '🎂 Day 14: Hope’s 11th Birthday & Spring Finale',
      body: 'On the final day of Spring, the crew celebrates Hope’s 11th birthday on the East Porch with fresh catmint, soft puppy-cat purrs from Doc, chin rubs for Treegle, and a cozy evening basket ride for Dora. End the day with Wet Food to view your Season 1 Recap!',
      branchId: null
    }
  ],

  /* Randomized Yard Vignettes */
  randomVignettes: [
    { id: 'VIG_DOC_OPERA', cat: 'Doc', title: '🎭 Doc’s Empty-Bowl Opera', body: 'Soft-voiced Doc sat beside a kibble bowl that was still half full and delivered a dramatic, squeaky-hoarse aria until Hope gave him a head-bonk.', delta: '+1⚡ Doc' },
    { id: 'VIG_DORA_TAIL', cat: 'Dora', title: '🌀 Curled-Tail Patrol', body: 'Dora trotted down the garden path with her tail curled tightly over her spine, proudly presenting a dry oak leaf like a trophy.', delta: '+1 Dry Leaves' },
    { id: 'VIG_TREEGLE_CHIPS', cat: 'Treegle', title: '🌮 Tortilla-Chip Radar', body: 'Former dumpster-forager Treegle paused mid-haul, ears locked toward the kitchen window at the faint crinkle of a tortilla chip bag.', delta: '+1⚡ Treegle' },
    { id: 'VIG_HOPE_SUNBEAM', cat: 'Hope', title: '☀️ Tuxedo Sunbeam Audit', body: 'Hope inspected all three beds, approved the mulch thickness, and claimed the warmest square inch of the porch rail.', delta: '+1⚡ Hope' },
    { id: 'VIG_ROBIN_TIP', cat: 'Crew', title: '🐦 Robin’s Worm Report', body: 'A plump robin hopped along the compost slats, pointing out earthworms thriving under the damp leaf mulch.', delta: '+1 Green Clover' }
  ]
};
