#!/usr/bin/env node
// Reusable local verification script for Purrmaculture (zero external deps).
// Uses Node built-in node:sqlite (DatabaseSync) to verify:
//   1. Static hygiene rules matching .github/workflows/checks.yml
//   2. Fresh SQLite schema initialization and seed integrity
//   3. Idempotent migration from legacy schema 6.2c to current schema (6.2c2a)
// Run: node scripts/verify-local.mjs

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");

const EXEMPT_500L = new Set([
  "spring-data.js",
  "plants-midwest-6a.js",
  "spring-story-expansion.js"
]);

const EXPECTED_TABLES = [
  "app_meta",
  "story_flags",
  "cats",
  "inventory",
  "discovered_plants",
  "skill_buckets",
  "crew_skills",
  "plots",
  "berry_patch",
  "plot_plants",
  "log_entries",
  "crew_todos"
];

let passed = 0;
let failed = 0;

function runCheck(name, fn) {
  try {
    const detail = fn();
    passed += 1;
    console.log(`PASS: ${name}${detail ? ` (${detail})` : ""}`);
  } catch (err) {
    failed += 1;
    console.error(`FAIL: ${name}`);
    console.error(`  ${err && err.stack ? err.stack.split("\n").slice(0, 4).join("\n  ") : err}`);
  }
}

function listRootFiles(exts) {
  return fs.readdirSync(ROOT)
    .filter((f) => exts.some((ext) => f.endsWith(ext)))
    .filter((f) => fs.statSync(path.join(ROOT, f)).isFile())
    .sort();
}

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), "utf8");
}

function countMatches(files, regex) {
  const hits = [];
  for (const file of files) {
    const lines = readText(file).split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      const m = lines[i].match(new RegExp(regex.source, regex.flags.includes("g") ? regex.flags : `${regex.flags}g`));
      if (m) {
        for (let j = 0; j < m.length; j += 1) {
          hits.push(`${file}:${i + 1}: ${lines[i].trim().slice(0, 120)}`);
        }
      }
    }
  }
  return hits;
}

// Adapts Node's built-in DatabaseSync to the sql.js subset used by db.js and db-schema.js.
function createSqlJsAdapter(sqliteDb) {
  return {
    run(sql) {
      sqliteDb.exec(sql);
    },
    prepare(sql) {
      const stmt = sqliteDb.prepare(sql);
      const isReader = /^\s*(SELECT|PRAGMA|WITH|EXPLAIN)\b/i.test(sql);
      let boundParams = [];
      let rows = null;
      let idx = -1;
      let done = false;

      return {
        bind(params = []) {
          boundParams = Array.isArray(params) ? params : [];
          rows = null;
          idx = -1;
          done = false;
        },
        step() {
          if (done) return false;
          if (!isReader) {
            stmt.run(...boundParams);
            done = true;
            return false;
          }
          if (rows === null) {
            rows = stmt.all(...boundParams);
          }
          idx += 1;
          if (idx >= rows.length) {
            done = true;
            return false;
          }
          return true;
        },
        getAsObject() {
          if (!rows || idx < 0 || idx >= rows.length) return {};
          return Object.assign({}, rows[idx]);
        },
        free() {
          rows = null;
        }
      };
    }
  };
}

function loadGameRuntime() {
  const sandbox = {
    console,
    Math,
    Date,
    JSON,
    Object,
    Array,
    String,
    Number,
    Boolean,
    RegExp,
    Error,
    parseInt,
    parseFloat,
    isNaN,
    Promise,
    setTimeout,
    clearTimeout
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  const ctxVm = vm.createContext(sandbox);

  const loadOrder = [
    "plants-midwest-6a.js",
    "spring-data.js",
    "spring-story-expansion.js",
    "purr-config.js",
    "db.js",
    "db-schema.js"
  ];
  for (const file of loadOrder) {
    vm.runInContext(readText(file), ctxVm, { filename: file });
  }
  return sandbox;
}

function attachDbContext(runtime, sqliteDb) {
  const CFG = runtime.PURR_CONFIG;
  const DB = runtime.PURR_DB;
  const SCHEMA = runtime.PURR_DB_SCHEMA;
  const PLANT_PACK = CFG.getPlantPack(CFG.REGION_ID);
  const H = CFG.ensurePackHelpers(PLANT_PACK);
  const SPRING = CFG.getSpringData();

  const adapter = createSqlJsAdapter(sqliteDb);
  DB.init(CFG);
  DB.setDb(adapter);

  const shared = Object.assign({}, CFG, {
    PLANT_PACK,
    H,
    SPRING,
    getDb: DB.getDb,
    execSql: DB.execSql,
    qAll: DB.qAll,
    qOne: DB.qOne,
    withTx: DB.withTx,
    getFlag: DB.getFlag,
    getIntFlag: DB.getIntFlag,
    setFlag: DB.setFlag,
    addLog: DB.addLog
  });
  SCHEMA.init(shared);
  return { CFG, DB, SCHEMA, PLANT_PACK, SPRING, adapter };
}

function assertIntegrity(db, label) {
  const qc = db.prepare("PRAGMA quick_check;").all();
  assert.equal(qc.length, 1, `${label}: expected 1 quick_check row`);
  assert.equal(qc[0].quick_check, "ok", `${label}: PRAGMA quick_check failed`);
  const fk = db.prepare("PRAGMA foreign_key_check;").all();
  assert.equal(fk.length, 0, `${label}: foreign_key_check returned ${JSON.stringify(fk)}`);
}

function snapshotDb(db) {
  const tables = [
    "app_meta",
    "story_flags",
    "cats",
    "plots",
    "plot_plants",
    "berry_patch",
    "crew_skills",
    "skill_buckets",
    "discovered_plants"
  ];
  const out = {};
  for (const t of tables) {
    const orderCol = t === "app_meta" ? "key"
      : t === "story_flags" ? "flag_key"
      : t === "cats" ? "cat_id"
      : t === "plots" ? "plot_id"
      : t === "plot_plants" ? "slot_id"
      : t === "berry_patch" ? "patch_id"
      : t === "crew_skills" ? "skill_id"
      : t === "skill_buckets" ? "bucket_id"
      : "crop_id";
    out[t] = db.prepare(`SELECT * FROM ${t} ORDER BY ${orderCol};`).all();
  }
  return JSON.stringify(out);
}

function seedLegacy62cDb(db) {
  // Minimal v6.2.0-c layout (pre-6.2c2a): omits berry_patch and newer plots columns.
  db.exec(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE app_meta (key TEXT PRIMARY KEY, val TEXT);
    CREATE TABLE story_flags (flag_key TEXT PRIMARY KEY, flag_val TEXT);
    CREATE TABLE cats (
      cat_id TEXT PRIMARY KEY, name TEXT, age_years INTEGER, role_title TEXT,
      domain TEXT, specialty_discount INTEGER DEFAULT 1, stamina INTEGER,
      max_stamina INTEGER, unlocked INTEGER DEFAULT 0, debuff TEXT DEFAULT '',
      debuff_turns INTEGER DEFAULT 0, sprite_key TEXT
    );
    CREATE TABLE inventory (
      item_id TEXT PRIMARY KEY, name TEXT, category TEXT, qty INTEGER DEFAULT 0,
      sprite_key TEXT, tags_json TEXT DEFAULT '{}', desc_text TEXT DEFAULT ''
    );
    CREATE TABLE discovered_plants (
      crop_id TEXT PRIMARY KEY, unlocked_day INTEGER DEFAULT 1, source TEXT DEFAULT 'STARTER'
    );
    CREATE TABLE skill_buckets (
      bucket_id TEXT PRIMARY KEY, xp INTEGER DEFAULT 0, level INTEGER DEFAULT 1,
      points_earned INTEGER DEFAULT 0, points_spent INTEGER DEFAULT 0
    );
    CREATE TABLE crew_skills (
      skill_id TEXT PRIMARY KEY, status TEXT DEFAULT 'LOCKED',
      skill_xp INTEGER DEFAULT 0, unlocked_day INTEGER DEFAULT 0
    );
    CREATE TABLE plots (
      plot_id TEXT PRIMARY KEY, name TEXT, location TEXT,
      unlocked INTEGER DEFAULT 0, unlock_day INTEGER DEFAULT 1,
      n REAL DEFAULT 35, p REAL DEFAULT 35, k REAL DEFAULT 35,
      clay REAL DEFAULT 42, clay_floor REAL DEFAULT 22, water REAL DEFAULT 55,
      organic_matter REAL DEFAULT 25, mulch_depth_inches REAL DEFAULT 0,
      has_biochar INTEGER DEFAULT 0, tested_today INTEGER DEFAULT 0,
      last_plant_family TEXT DEFAULT 'None', protects_frost INTEGER DEFAULT 0,
      season_mulch_events INTEGER DEFAULT 0, season_taproot_events INTEGER DEFAULT 0,
      season_biochar_events INTEGER DEFAULT 0, season_compaction_events INTEGER DEFAULT 0
    );
    CREATE TABLE plot_plants (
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
    CREATE TABLE log_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT, day INTEGER, season TEXT,
      category TEXT, title TEXT, body TEXT
    );
    CREATE TABLE crew_todos (
      todo_id TEXT PRIMARY KEY, assigned_cat_id TEXT, title TEXT, detail TEXT,
      status TEXT DEFAULT 'OPEN', created_day INTEGER DEFAULT 1
    );

    INSERT INTO app_meta (key, val) VALUES ('schema_version', '6.2c'), ('app_version', '6.2.0-c-spring-mvp');
    INSERT INTO story_flags (flag_key, flag_val) VALUES
      ('schema_version', '6.2c'), ('day', '6'), ('total_day', '6'),
      ('season', 'Spring'), ('year', '1'), ('GARDEN_CLEARED', '1');

    INSERT INTO cats (cat_id, name, age_years, role_title, domain, specialty_discount, stamina, max_stamina, unlocked, sprite_key) VALUES
      ('CAT_HOPE', 'Hope', 7, 'Lead', 'plan', 1, 5, 6, 1, 'cat_hope'),
      ('CAT_DORA', 'Dora', 3, 'Scout', 'scout', 1, 6, 7, 1, 'cat_dora'),
      ('CAT_TREEGLE', 'Treegle', 5, 'Builder', 'heavy', 1, 8, 8, 1, 'cat_treegle'),
      ('CAT_DOC', 'Doc', 9, 'Botanist', 'soil', 1, 7, 7, 0, 'cat_doc');

    INSERT INTO plots (plot_id, name, location, unlocked, unlock_day, n, p, k, clay, clay_floor, water, organic_matter, protects_frost) VALUES
      ('PLOT_COLD_FRAME', 'Old Cold Frame', 'South Wall', 1, 1, 40, 38, 36, 10, 12, 60, 32, 1),
      ('PLOT_1', 'Sunny Bed A', 'Center', 1, 2, 35, 35, 35, 38, 22, 55, 25, 0),
      ('PLOT_2', 'Back Bed B', 'North', 1, 5, 35, 35, 35, 42, 24, 52, 24, 1);

    INSERT INTO plot_plants (slot_id, plot_id, slot_type, slot_index, crop_id, planted_day, days_grown, growth_stage, health_pct) VALUES
      ('PLOT_COLD_FRAME_P1', 'PLOT_COLD_FRAME', 'PRIMARY', 1, 'CROP_RADISH', 2, 4, 3, 98),
      ('PLOT_1_P1', 'PLOT_1', 'PRIMARY', 1, 'CROP_LETTUCE', 4, 2, 2, 100);

    INSERT INTO discovered_plants (crop_id, unlocked_day, source) VALUES
      ('CROP_RADISH', 1, 'STARTER'),
      ('CROP_LETTUCE', 3, 'FORAGE');

    INSERT INTO inventory (item_id, name, category, qty, sprite_key) VALUES
      ('ITEM_LEAVES', 'Dry Leaves', 'Mulch', 7, 'item_leaves');

    INSERT INTO crew_skills (skill_id, status, skill_xp, unlocked_day) VALUES
      ('SKILL_TAPROOT_SPADE', 'UNLOCKED', 15, 4);
  `);
}

console.log("=== Purrmaculture Local Verification ===");

const htmlFiles = listRootFiles([".html"]);
const jsFiles = listRootFiles([".js"]);
const cssFiles = listRootFiles([".css"]);
const webFiles = [...htmlFiles, ...jsFiles, ...cssFiles];

runCheck("Zero em-dash and en-dash copy check", () => {
  const hits = countMatches(webFiles, /[\u2014\u2013]/g);
  assert.equal(hits.length, 0, `Disallowed dashes found:\n  ${hits.slice(0, 10).join("\n  ")}`);
  return `${webFiles.length} files clean`;
});

runCheck("Zero forbidden geo strings check", () => {
  const hits = countMatches(webFiles, /46845|Fort Wayne|Allen County|0\.33-acre/gi);
  assert.equal(hits.length, 0, `Forbidden geo strings found:\n  ${hits.slice(0, 10).join("\n  ")}`);
  return "0 hits";
});

runCheck("TD-04 single shared esc() escapes single quotes", () => {
  const src = readText("purr-config.js");
  const match = src.match(/function esc\([\s\S]*?\n  \}/);
  assert.ok(match, "esc() function not found in purr-config.js");
  assert.ok(match[0].includes("&#39;"), "esc() must escape single quotes to &#39;");
  const runtime = loadGameRuntime();
  const escaped = runtime.PURR_CONFIG.esc(`<a href="x" title='y'>&</a>`);
  assert.equal(escaped, "&lt;a href=&quot;x&quot; title=&#39;y&#39;&gt;&amp;&lt;/a&gt;");
  return "purr-config.js verified";
});

runCheck("TD-05 non-data HTML/JS <= 500 lines cap", () => {
  const over = [];
  for (const file of [...htmlFiles, ...jsFiles]) {
    if (EXEMPT_500L.has(file)) continue;
    const lines = readText(file).split(/\r?\n/).length;
    if (lines > 500) over.push(`${file}: ${lines}`);
  }
  assert.equal(over.length, 0, `Files exceeding 500 lines: ${over.join(", ")}`);
  return `${htmlFiles.length + jsFiles.length - EXEMPT_500L.size} files checked`;
});

runCheck("TD-05 inline on* handler count is 0", () => {
  const hits = countMatches(
    [...htmlFiles, ...jsFiles],
    /\bon(click|change|input|submit|load|error|focus|blur|key(down|up|press)|mouse[a-z]+|touch[a-z]+)\s*=/g
  );
  assert.equal(hits.length, 0, `Inline on* handlers found:\n  ${hits.slice(0, 10).join("\n  ")}`);
  return "0 inline handlers";
});

runCheck("CSP inline style= count is 0", () => {
  const hits = countMatches([...htmlFiles, ...jsFiles], /style="/g);
  assert.equal(hits.length, 0, `Inline style=" attributes found:\n  ${hits.slice(0, 10).join("\n  ")}`);
  return "0 inline style=\" attributes";
});

runCheck("CSP JS .style. mutation count is 0", () => {
  const hits = countMatches([...htmlFiles, ...jsFiles], /\.style\./g);
  assert.equal(hits.length, 0, `JS .style. mutations found:\n  ${hits.slice(0, 10).join("\n  ")}`);
  return "0 .style. mutations";
});

runCheck("JS syntax check (node --check)", () => {
  for (const file of jsFiles) {
    const res = spawnSync(process.execPath, ["--check", path.join(ROOT, file)], { encoding: "utf8" });
    assert.equal(res.status, 0, `${file} failed node --check: ${res.stderr}`);
  }
  return `${jsFiles.length} JS files OK`;
});

runCheck("SQLite fresh schema initialization (node:sqlite DatabaseSync)", () => {
  const sqliteDb = new DatabaseSync(":memory:");
  try {
    const runtime = loadGameRuntime();
    const { CFG, SCHEMA, PLANT_PACK } = attachDbContext(runtime, sqliteDb);
    SCHEMA.seedFreshDb();
    assertIntegrity(sqliteDb, "fresh");

    const tables = sqliteDb.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map((r) => r.name);
    for (const tbl of EXPECTED_TABLES) {
      assert.ok(tables.includes(tbl), `Missing expected table: ${tbl}`);
    }

    const metaRows = Object.fromEntries(sqliteDb.prepare("SELECT key, val FROM app_meta").all().map((r) => [r.key, r.val]));
    assert.equal(metaRows.schema_version, CFG.SCHEMA_VERSION);
    assert.equal(metaRows.app_version, CFG.APP_VERSION);

    const catCount = sqliteDb.prepare("SELECT COUNT(*) AS n FROM cats").get().n;
    assert.equal(catCount, 4, "Expected 4 canonical cats");

    const plots = sqliteDb.prepare("SELECT plot_id, bed_number, name, is_cold_frame, protects_frost, clay, clay_floor FROM plots ORDER BY bed_number").all();
    assert.equal(plots.length, 5, "Expected 5 beds (Bed 1 to Bed 5)");
    assert.equal(plots[0].name, "Bed 1 (Cold Frame)");
    assert.equal(plots[0].is_cold_frame, 1);
    assert.equal(plots[0].protects_frost, 1);
    for (const p of plots) {
      assert.ok(p.clay_floor >= CFG.GLOBAL_MIN_CLAY_PCT, `${p.plot_id} clay_floor below ${CFG.GLOBAL_MIN_CLAY_PCT}`);
      assert.ok(p.clay >= p.clay_floor, `${p.plot_id} clay below clay_floor`);
    }

    const starterCount = PLANT_PACK.starterLoadout.unlocked_plant_ids.length;
    const discoveredCount = sqliteDb.prepare("SELECT COUNT(*) AS n FROM discovered_plants").get().n;
    assert.equal(discoveredCount, starterCount, "Starter discovered_plants mismatch");

    return `schema=${CFG.SCHEMA_VERSION}, tables=${EXPECTED_TABLES.length}, beds=5, cats=4`;
  } finally {
    sqliteDb.close();
  }
});

runCheck("SQLite idempotent migration 6.2c -> 6.2c2a", () => {
  const sqliteDb = new DatabaseSync(":memory:");
  try {
    seedLegacy62cDb(sqliteDb);
    const runtime = loadGameRuntime();
    const { CFG, SCHEMA } = attachDbContext(runtime, sqliteDb);

    SCHEMA.migrateDbIfNeeded();
    assertIntegrity(sqliteDb, "migration-pass-1");

    const tables = sqliteDb.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map((r) => r.name);
    assert.ok(tables.includes("berry_patch"), "Migration must create berry_patch table");

    const plotCols = sqliteDb.prepare("PRAGMA table_info(plots)").all().map((c) => c.name);
    for (const col of ["bed_number", "is_cold_frame", "prep_ready_day"]) {
      assert.ok(plotCols.includes(col), `Migration must add plots.${col}`);
    }

    const meta = Object.fromEntries(sqliteDb.prepare("SELECT key, val FROM app_meta").all().map((r) => [r.key, r.val]));
    assert.equal(meta.schema_version, CFG.SCHEMA_VERSION);
    assert.equal(sqliteDb.prepare("SELECT flag_val FROM story_flags WHERE flag_key = 'schema_version'").get().flag_val, CFG.SCHEMA_VERSION);

    const plotsById = Object.fromEntries(
      sqliteDb.prepare("SELECT * FROM plots").all().map((r) => [r.plot_id, r])
    );
    assert.equal(Object.keys(plotsById).length, 5, "Migration must seed missing beds up to 5");
    assert.equal(plotsById.PLOT_COLD_FRAME.name, "Bed 1 (Cold Frame)");
    assert.equal(plotsById.PLOT_COLD_FRAME.is_cold_frame, 1);
    assert.equal(plotsById.PLOT_COLD_FRAME.clay_floor, 15, "Clay floor must be clamped to >= 15");
    assert.equal(plotsById.PLOT_COLD_FRAME.clay, 15, "Clay must be >= clay_floor");
    assert.equal(plotsById.PLOT_1.name, "Bed 2");
    assert.equal(plotsById.PLOT_2.name, "Bed 3 (Cold Frame)");
    assert.equal(plotsById.PLOT_2.is_cold_frame, 1, "protects_frost=1 must sync is_cold_frame=1");
    assert.equal(plotsById.PLOT_3.name, "Bed 4");
    assert.equal(plotsById.PLOT_4.name, "Bed 5");

    // Verify player progress survived intact
    assert.equal(sqliteDb.prepare("SELECT flag_val FROM story_flags WHERE flag_key = 'day'").get().flag_val, "6");
    assert.equal(sqliteDb.prepare("SELECT crop_id FROM plot_plants WHERE slot_id = 'PLOT_COLD_FRAME_P1'").get().crop_id, "CROP_RADISH");
    assert.equal(sqliteDb.prepare("SELECT qty FROM inventory WHERE item_id = 'ITEM_LEAVES'").get().qty, 7);
    assert.equal(sqliteDb.prepare("SELECT status FROM crew_skills WHERE skill_id = 'SKILL_TAPROOT_SPADE'").get().status, "UNLOCKED");

    const snap1 = snapshotDb(sqliteDb);
    SCHEMA.migrateDbIfNeeded();
    assertIntegrity(sqliteDb, "migration-pass-2");
    const snap2 = snapshotDb(sqliteDb);
    assert.equal(snap2, snap1, "Second migration pass must be completely idempotent");

    return `6.2c -> ${CFG.SCHEMA_VERSION}, idempotent snapshot identical`;
  } finally {
    sqliteDb.close();
  }
});

console.log(`=== Summary: ${passed} passed, ${failed} failed ===`);
if (failed > 0) process.exit(1);
