// Purr-maculture v6.2.0-c2a-spring-mvp - SQLite Schema, Idempotent 6.2c Migration & Seeding (ZERO DOM calls)
// Zero em dashes, zero en dashes, safe to execute directly in headless Node tests
(function () {
  "use strict";

  let ctx = null;

  const CORE_DDL = `
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS app_meta (key TEXT PRIMARY KEY, val TEXT);
    CREATE TABLE IF NOT EXISTS story_flags (flag_key TEXT PRIMARY KEY, flag_val TEXT);
    CREATE TABLE IF NOT EXISTS cats (
      cat_id TEXT PRIMARY KEY, name TEXT, age_years INTEGER, role_title TEXT,
      domain TEXT, specialty_discount INTEGER DEFAULT 1, stamina INTEGER,
      max_stamina INTEGER, unlocked INTEGER DEFAULT 0, debuff TEXT DEFAULT '',
      debuff_turns INTEGER DEFAULT 0, sprite_key TEXT
    );
    CREATE TABLE IF NOT EXISTS inventory (
      item_id TEXT PRIMARY KEY, name TEXT, category TEXT, qty INTEGER DEFAULT 0,
      sprite_key TEXT, tags_json TEXT DEFAULT '{}', desc_text TEXT DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS discovered_plants (
      crop_id TEXT PRIMARY KEY, unlocked_day INTEGER DEFAULT 1, source TEXT DEFAULT 'STARTER'
    );
    CREATE TABLE IF NOT EXISTS skill_buckets (
      bucket_id TEXT PRIMARY KEY, xp INTEGER DEFAULT 0, level INTEGER DEFAULT 1,
      points_earned INTEGER DEFAULT 0, points_spent INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS crew_skills (
      skill_id TEXT PRIMARY KEY, status TEXT DEFAULT 'LOCKED',
      skill_xp INTEGER DEFAULT 0, unlocked_day INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS plots (
      plot_id TEXT PRIMARY KEY, name TEXT, location TEXT, unlocked INTEGER DEFAULT 0,
      unlock_day INTEGER DEFAULT 1, n REAL DEFAULT 35, p REAL DEFAULT 35, k REAL DEFAULT 35,
      clay REAL DEFAULT 42, clay_floor REAL DEFAULT 22, water REAL DEFAULT 55,
      organic_matter REAL DEFAULT 25, mulch_depth_inches REAL DEFAULT 0,
      has_biochar INTEGER DEFAULT 0, tested_today INTEGER DEFAULT 0,
      last_plant_family TEXT DEFAULT 'None', protects_frost INTEGER DEFAULT 0,
      season_mulch_events INTEGER DEFAULT 0, season_taproot_events INTEGER DEFAULT 0,
      season_biochar_events INTEGER DEFAULT 0, season_compaction_events INTEGER DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS plot_plants (
      slot_id TEXT PRIMARY KEY, plot_id TEXT NOT NULL, slot_type TEXT NOT NULL,
      slot_index INTEGER NOT NULL, crop_id TEXT NOT NULL DEFAULT 'CROP_EMPTY',
      remnant_id TEXT DEFAULT '', is_volunteer INTEGER DEFAULT 0, planted_day INTEGER DEFAULT 0,
      days_grown REAL DEFAULT 0, growth_stage INTEGER DEFAULT 0, watered_today INTEGER DEFAULT 0,
      yield_bonus INTEGER DEFAULT 0, health_pct INTEGER DEFAULT 100, shock_days INTEGER DEFAULT 0,
      last_harvest_day INTEGER DEFAULT -1, harvests_this_cycle INTEGER DEFAULT 0,
      harvest_cooldown_left INTEGER DEFAULT 0, is_vernalized INTEGER DEFAULT 0,
      is_mulched INTEGER DEFAULT 0, is_dormant INTEGER DEFAULT 0, established_years INTEGER DEFAULT 0,
      last_plant_family TEXT DEFAULT 'None', spot_n_mod REAL DEFAULT 0, spot_p_mod REAL DEFAULT 0,
      spot_k_mod REAL DEFAULT 0, spot_water_mod REAL DEFAULT 0, spot_clay_mod REAL DEFAULT 0,
      FOREIGN KEY (plot_id) REFERENCES plots(plot_id)
    );
    CREATE TABLE IF NOT EXISTS log_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT, day INTEGER, season TEXT,
      category TEXT, title TEXT, body TEXT
    );
    CREATE TABLE IF NOT EXISTS crew_todos (
      todo_id TEXT PRIMARY KEY, assigned_cat_id TEXT, title TEXT, detail TEXT,
      status TEXT DEFAULT 'OPEN', created_day INTEGER DEFAULT 1
    );
  `;

  const COLUMN_MIGRATIONS = [
    ["plots", "unlock_day", "INTEGER DEFAULT 1"],
    ["plots", "clay_floor", "REAL DEFAULT 22"],
    ["plots", "protects_frost", "INTEGER DEFAULT 0"],
    ["plots", "season_mulch_events", "INTEGER DEFAULT 0"],
    ["plots", "season_taproot_events", "INTEGER DEFAULT 0"],
    ["plots", "season_biochar_events", "INTEGER DEFAULT 0"],
    ["plots", "season_compaction_events", "INTEGER DEFAULT 0"],
    ["plot_plants", "remnant_id", "TEXT DEFAULT ''"],
    ["plot_plants", "harvest_cooldown_left", "INTEGER DEFAULT 0"],
    ["plot_plants", "spot_n_mod", "REAL DEFAULT 0"],
    ["plot_plants", "spot_p_mod", "REAL DEFAULT 0"],
    ["plot_plants", "spot_k_mod", "REAL DEFAULT 0"],
    ["plot_plants", "spot_water_mod", "REAL DEFAULT 0"],
    ["plot_plants", "spot_clay_mod", "REAL DEFAULT 0"],
    ["skill_buckets", "points_earned", "INTEGER DEFAULT 0"],
    ["skill_buckets", "points_spent", "INTEGER DEFAULT 0"],
    ["crew_skills", "status", "TEXT DEFAULT 'LOCKED'"],
    ["crew_skills", "skill_xp", "INTEGER DEFAULT 0"],
    ["inventory", "tags_json", "TEXT DEFAULT '{}'"],
    ["inventory", "desc_text", "TEXT DEFAULT ''"],
    ["cats", "age_years", "INTEGER DEFAULT 1"],
    ["cats", "role_title", "TEXT DEFAULT ''"],
    ["cats", "domain", "TEXT DEFAULT 'plan'"],
    ["cats", "specialty_discount", "INTEGER DEFAULT 1"],
    ["cats", "sprite_key", "TEXT DEFAULT 'cat_hope'"]
  ];

  const DEFAULT_FLAGS = {
    splash_seen: "0", weather_fx_enabled: "1", haptics_enabled: "1", large_text_enabled: "0",
    day: "1", season: "Spring", year: "1", total_day: "1", kibble_used: "0", kibble_cap: "0",
    feeder_checked_today: "0", GARDEN_CLEARED: "0", COMPOST_FIXED: "0", COLD_FRAME_BUILT: "0",
    FIRE_PIT_CLEARED: "0", compost_curing: "0", compost_ready: "0", compost_has_invasive: "0",
    biochar_stage: "0", biochar_stage_actions: "0", biochar_done_today: "0", action_seq: "0",
    daily_forage_scouts: "0", daily_discovery_rolls: "0", rolls_since_new_unlock: "0",
    crew_xp: "0", crew_xp_level: "1", total_harvests: "0", total_chop_drops: "0",
    pending_gate_id: "", day14_playtest_modal_seen: "0", playtest_modal_pending: "0",
    weather_id: "WX_CHICKADEE_FROST", weather_key: "FROST_RISK",
    weather_headline: "Check East Porch Feeder", weather_sun: "6.5", weather_rain: "4"
  };

  function createCoreTables() {
    ctx.getDb().run(CORE_DDL);
  }

  function ensureColumn(table, colName, colDef) {
    const cols = ctx.qAll(`PRAGMA table_info(${table})`).map((c) => c.name);
    if (!cols.includes(colName)) {
      ctx.getDb().run(`ALTER TABLE ${table} ADD COLUMN ${colName} ${colDef};`);
    }
  }

  function autoRegisterPlantItems() {
    for (const c of ctx.PLANT_PACK.crops) {
      if (c.slot_type === "SYSTEM") continue;
      if (c.seed_item_id && !ctx.qOne("SELECT item_id FROM inventory WHERE item_id = ?", [c.seed_item_id])) {
        ctx.execSql(
          "INSERT INTO inventory (item_id, name, category, qty, sprite_key, tags_json, desc_text) VALUES (?, ?, ?, 0, ?, ?, ?)",
          [c.seed_item_id, `${c.label} Seeds`, "Seed", c.sprite_key, JSON.stringify(c.item_tags), c.edu_note]
        );
      }
      const allYields = [].concat(c.culinary_yield || [], c.botanical_yield || []);
      for (const y of allYields) {
        if (ctx.qOne("SELECT item_id FROM inventory WHERE item_id = ?", [y.item_id])) continue;
        const isHerb = c.item_tags && c.item_tags.forageOnly;
        const cat = y.item_id.includes("SEED") ? "Seed" : isHerb ? "Yard Herb" : "Produce";
        const extraTags = Object.assign({}, c.item_tags, {
          compostGreen: cat !== "Seed",
          catSnack: cat === "Produce" && c.family !== "Amaryllidaceae",
          snackStamina: cat === "Produce" ? 2 : 0
        });
        ctx.execSql(
          "INSERT INTO inventory (item_id, name, category, qty, sprite_key, tags_json, desc_text) VALUES (?, ?, ?, 0, ?, ?, ?)",
          [y.item_id, ctx.formatItemName(y.item_id), cat, c.sprite_key, JSON.stringify(extraTags), c.edu_note]
        );
      }
    }
  }

  function calcBucketLevel(xp) {
    const th = (ctx.SPRING && ctx.SPRING.xpConfig && ctx.SPRING.xpConfig.bucketLevelThresholds)
      || [0, 0, 45, 115, 215, 350, 520, 730, 980, 1280, 1650];
    let lvl = 1;
    for (let i = 2; i < th.length; i++) if (xp >= th[i]) lvl = i;
    return ctx.clamp(lvl, 1, 10);
  }

  function calcCrewLevel(xp, season, year) {
    const th = (ctx.SPRING && ctx.SPRING.xpConfig && ctx.SPRING.xpConfig.levelThresholds)
      || [0, 0, 150, 340, 580, 880, 1240, 1660, 2140, 2680, 3300];
    let lvl = 1;
    for (let i = 2; i < th.length; i++) if (xp >= th[i]) lvl = i;
    if (season === "Spring" && year === 1) {
      lvl = Math.min(lvl, (ctx.SPRING && ctx.SPRING.xpConfig && ctx.SPRING.xpConfig.springMaxLevel) || 4);
    }
    return lvl;
  }

  function syncReadySkillStates() {
    const season = ctx.getFlag("season", "Spring");
    const year = ctx.getIntFlag("year", 1);
    const curRank = (year - 1) * 4 + (ctx.SEASON_RANK[season] || 1);
    const bucketAvail = {};
    for (const b of ctx.qAll("SELECT * FROM skill_buckets")) {
      bucketAvail[b.bucket_id] = Math.max(0, (b.points_earned || 0) - (b.points_spent || 0));
    }
    for (const sk of ctx.SPRING.skillCatalog) {
      const row = ctx.qOne("SELECT * FROM crew_skills WHERE skill_id = ?", [sk.skill_id]);
      if (!row || (row.status !== "LOCKED" && row.status !== "READY_TO_UNLOCK")) continue;
      const eligible = curRank >= (ctx.SEASON_RANK[sk.min_season] || 1) && (bucketAvail[sk.bucket_id] || 0) >= (sk.point_cost || 1);
      const desired = eligible ? "READY_TO_UNLOCK" : "LOCKED";
      if (row.status !== desired) {
        ctx.execSql("UPDATE crew_skills SET status = ? WHERE skill_id = ?", [desired, sk.skill_id]);
      }
    }
  }

  function rollInitialClayFloor(def) {
    const [lo, hi] = def.clay_floor_range || [22, 30];
    let floor = lo + Math.floor(Math.random() * (hi - lo + 1));
    const hasCover = (def.remnants || []).some((r) => {
      const rem = ctx.SPRING.weedRemnantCatalog[r.remnant_id];
      return rem && rem.kind === "COVER_CROP";
    });
    if (hasCover) floor -= 2;
    return ctx.clamp(floor, ctx.GLOBAL_MIN_CLAY_PCT, 50);
  }

  function seedPlotFromDef(def) {
    const clayFloor = rollInitialClayFloor(def);
    const initClay = Math.max(clayFloor, def.initial_clay);
    ctx.execSql(`
      INSERT INTO plots (
        plot_id, name, location, unlocked, unlock_day, n, p, k, clay, clay_floor, water,
        organic_matter, mulch_depth_inches, has_biochar, tested_today, last_plant_family, protects_frost
      ) VALUES (?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0, 0, 'None', ?)
    `, [
      def.plot_id, def.name, def.location, def.unlock_day, def.initial_n, def.initial_p,
      def.initial_k, initClay, clayFloor, def.initial_water, def.initial_om, def.protects_frost ? 1 : 0
    ]);
    const remMap = {};
    for (const r of (def.remnants || [])) remMap[r.slot_index] = r.remnant_id;
    for (let i = 1; i <= def.primary_slots; i++) {
      const remId = remMap[i] || "";
      ctx.execSql(
        "INSERT INTO plot_plants (slot_id, plot_id, slot_type, slot_index, crop_id, remnant_id, health_pct) VALUES (?, ?, 'PRIMARY', ?, ?, ?, 100)",
        [`${def.plot_id}_P${i}`, def.plot_id, i, remId ? "CROP_WEEDY" : "CROP_EMPTY", remId]
      );
    }
    for (let j = 1; j <= def.companion_slots; j++) {
      const idx = def.primary_slots + j;
      ctx.execSql(
        "INSERT INTO plot_plants (slot_id, plot_id, slot_type, slot_index, crop_id, remnant_id, health_pct) VALUES (?, ?, 'COMPANION', ?, 'CROP_EMPTY', '', 100)",
        [`${def.plot_id}_C${idx}`, def.plot_id, idx]
      );
    }
  }

  function migrateDbIfNeeded() {
    createCoreTables();
    const metaRow = ctx.qOne("SELECT val FROM app_meta WHERE key = 'schema_version'");
    const oldSchema = metaRow ? metaRow.val : "6.1";

    ctx.withTx(() => {
      for (const [tbl, col, def] of COLUMN_MIGRATIONS) ensureColumn(tbl, col, def);
      const skillCols = ctx.qAll("PRAGMA table_info(crew_skills)").map((c) => c.name);
      if (skillCols.includes("unlocked")) {
        ctx.execSql("UPDATE crew_skills SET status = 'UNLOCKED' WHERE unlocked = 1 AND (status IS NULL OR status = '' OR status = 'LOCKED')");
      }
      for (const b of ctx.SPRING.skillBuckets) {
        ctx.execSql("INSERT OR IGNORE INTO skill_buckets (bucket_id, xp, level, points_earned, points_spent) VALUES (?, 0, 1, 0, 0)", [b.bucket_id]);
      }
      for (const sk of ctx.SPRING.skillCatalog) {
        ctx.execSql("INSERT OR IGNORE INTO crew_skills (skill_id, status, skill_xp, unlocked_day) VALUES (?, 'LOCKED', 0, 0)", [sk.skill_id]);
      }
      if (!ctx.qOne("SELECT plot_id FROM plots WHERE plot_id = 'PLOT_COLD_FRAME'")) {
        seedPlotFromDef(ctx.SPRING.plotDefinitions[0]);
      }
      ctx.execSql("UPDATE plots SET unlock_day = 4 WHERE plot_id = 'PLOT_2' AND unlocked = 0");
      ctx.execSql("UPDATE plots SET unlock_day = 5 WHERE plot_id = 'PLOT_3' AND unlocked = 0");
      for (const p of ctx.qAll("SELECT * FROM plots")) {
        const floor = Math.max(ctx.GLOBAL_MIN_CLAY_PCT, ctx.roundInt(p.clay_floor || 22));
        ctx.execSql(
          "UPDATE plots SET clay_floor = ?, clay = ?, water = ?, n = ?, p = ?, k = ?, organic_matter = ? WHERE plot_id = ?",
          [floor, Math.max(floor, ctx.roundInt(p.clay)), ctx.clamp(ctx.roundInt(p.water), 0, 100),
            ctx.clamp(ctx.roundInt(p.n), 0, 100), ctx.clamp(ctx.roundInt(p.p), 0, 100),
            ctx.clamp(ctx.roundInt(p.k), 0, 100), ctx.clamp(ctx.roundInt(p.organic_matter), 0, 100), p.plot_id]
        );
      }
      if (oldSchema !== ctx.SCHEMA_VERSION) {
        const activeSkillMap = {};
        for (const r of ctx.qAll("SELECT skill_id, status FROM crew_skills")) {
          if (r.status === "UNLOCKED" || r.status === "LEARNING" || r.status === "MASTERED") activeSkillMap[r.skill_id] = true;
        }
        for (const b of ctx.SPRING.skillBuckets) {
          const bRow = ctx.qOne("SELECT * FROM skill_buckets WHERE bucket_id = ?", [b.bucket_id]);
          const newLvl = calcBucketLevel(bRow ? (bRow.xp || 0) : 0);
          const unlockedInBucket = ctx.SPRING.skillCatalog.filter((s) => s.bucket_id === b.bucket_id && activeSkillMap[s.skill_id]).length;
          ctx.execSql("UPDATE skill_buckets SET level = ?, points_earned = ?, points_spent = ? WHERE bucket_id = ?",
            [newLvl, Math.max(unlockedInBucket, newLvl - 1), unlockedInBucket, b.bucket_id]);
        }
        for (const cDef of ctx.SPRING.cats) {
          const unlockedPrimary = ctx.SPRING.skillCatalog.filter((s) => s.cat_id === cDef.cat_id && activeSkillMap[s.skill_id]).length;
          const rescaledMax = ctx.clamp(cDef.max_stamina + (unlockedPrimary * 2), cDef.max_stamina, ctx.MAX_CAT_STAMINA_CAP);
          ctx.execSql(`
            UPDATE cats SET age_years = COALESCE(NULLIF(age_years, 0), ?), role_title = ?, domain = ?,
              specialty_discount = ?, sprite_key = ?, max_stamina = ?, stamina = MIN(stamina, ?)
            WHERE cat_id = ?
          `, [cDef.age_years, cDef.role_title, cDef.domain, cDef.specialty_discount, cDef.sprite_key, rescaledMax, rescaledMax, cDef.cat_id]);
        }
        const season = ctx.getFlag("season", "Spring");
        const year = ctx.getIntFlag("year", 1);
        ctx.setFlag("crew_xp_level", calcCrewLevel(ctx.getIntFlag("crew_xp", 0), season, year));
        if (season === "Spring" && year === 1) {
          for (const sk of ctx.SPRING.skillCatalog) {
            ctx.execSql("UPDATE crew_skills SET skill_xp = MIN(skill_xp, ?) WHERE skill_id = ?", [sk.xp_to_learning, sk.skill_id]);
          }
        }
      }
      const ensureFlags = [
        ["daily_forage_scouts", "0"], ["compost_ready", "0"], ["compost_has_invasive", "0"],
        ["day14_playtest_modal_seen", "0"], ["playtest_modal_pending", "0"],
        ["haptics_enabled", "1"], ["large_text_enabled", "0"]
      ];
      for (const [fk, fv] of ensureFlags) if (ctx.getFlag(fk, "") === "") ctx.setFlag(fk, fv);
      syncReadySkillStates();
      autoRegisterPlantItems();
      ctx.execSql("INSERT OR REPLACE INTO app_meta (key, val) VALUES ('schema_version', ?)", [ctx.SCHEMA_VERSION]);
      ctx.execSql("INSERT OR REPLACE INTO app_meta (key, val) VALUES ('app_version', ?)", [ctx.APP_VERSION]);
      ctx.setFlag("schema_version", ctx.SCHEMA_VERSION);
    });
  }

  function seedFreshDb() {
    createCoreTables();
    ctx.withTx(() => {
      ctx.execSql("INSERT OR REPLACE INTO app_meta (key, val) VALUES ('schema_version', ?)", [ctx.SCHEMA_VERSION]);
      ctx.execSql("INSERT OR REPLACE INTO app_meta (key, val) VALUES ('app_version', ?)", [ctx.APP_VERSION]);
      ctx.setFlag("schema_version", ctx.SCHEMA_VERSION);
      for (const [k, v] of Object.entries(DEFAULT_FLAGS)) ctx.setFlag(k, v);
      for (const b of ctx.SPRING.skillBuckets) {
        ctx.execSql("INSERT INTO skill_buckets (bucket_id, xp, level, points_earned, points_spent) VALUES (?, 0, 1, 0, 0)", [b.bucket_id]);
      }
      for (const c of ctx.SPRING.cats) {
        ctx.execSql(
          "INSERT INTO cats (cat_id, name, age_years, role_title, domain, specialty_discount, stamina, max_stamina, unlocked, sprite_key) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
          [c.cat_id, c.name, c.age_years, c.role_title, c.domain, c.specialty_discount, c.max_stamina, c.max_stamina, c.unlocked_default, c.sprite_key]
        );
      }
      for (const it of ctx.SPRING.items) {
        ctx.execSql(
          "INSERT INTO inventory (item_id, name, category, qty, sprite_key, tags_json, desc_text) VALUES (?, ?, ?, ?, ?, ?, ?)",
          [it.item_id, it.name, it.category, it.qty, it.sprite_key, JSON.stringify(it.tags || {}), it.desc || ""]
        );
      }
      autoRegisterPlantItems();
      for (const cropId of ctx.PLANT_PACK.starterLoadout.unlocked_plant_ids) {
        ctx.execSql("INSERT OR IGNORE INTO discovered_plants (crop_id, unlocked_day, source) VALUES (?, 1, 'STARTER')", [cropId]);
      }
      for (const sk of ctx.SPRING.skillCatalog) {
        ctx.execSql("INSERT INTO crew_skills (skill_id, status, skill_xp, unlocked_day) VALUES (?, 'LOCKED', 0, 0)", [sk.skill_id]);
      }
      for (const def of ctx.SPRING.plotDefinitions) seedPlotFromDef(def);
      ctx.addLog("Story", "Day 1: Wake Up", "Hope steps onto the East Porch. Check the Bird Feeder, clear the yard edge, and call Treegle.");
    });
  }

  window.PURR_DB_SCHEMA = {
    init(c) { ctx = c; },
    createCoreTables,
    ensureColumn,
    autoRegisterPlantItems,
    calcBucketLevel,
    calcCrewLevel,
    syncReadySkillStates,
    migrateDbIfNeeded,
    seedPlotFromDef,
    seedFreshDb
  };
})();
