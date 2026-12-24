// Purrmaculture v6.2.0-c2p Polish Pass Verification Suite (Suite 1 & Suite 2)
// Tests all 8 locked tickets (BUG-13..18, US-4.43, US-4.14) + data-action & cache-buster parity
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf8");
const results = [];
const check = (name, ok, detail = "") => results.push({ name, ok: !!ok, detail });

function makeSqlAdapter(db) {
  const shimDb = {
    run: (sql, params = []) => (params.length ? db.prepare(sql).run(...params) : db.exec(sql)),
    exec: (sql) => db.exec(sql),
    prepare: (sql) => db.prepare(sql)
  };
  return {
    getDb: () => shimDb,
    execSql: (sql, params = []) => db.prepare(sql).run(...params),
    qAll: (sql, params = []) => db.prepare(sql).all(...params),
    qOne: (sql, params = []) => db.prepare(sql).get(...params) || null,
    withTx: (fn) => {
      db.exec("BEGIN");
      try { const r = fn(); db.exec("COMMIT"); return r; } catch (e) { db.exec("ROLLBACK"); throw e; }
    }
  };
}

function loadRuntime(mockDom = null) {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON;");
  const sql = makeSqlAdapter(db);
  const modals = [];
  const toasts = [];
  let scrolledTopCount = 0;
  let activeCatId = "CAT_HOPE";
  let activeTab = "yard";
  let expandedPlotId = null;

  const sandbox = {
    console, Math, Date, JSON, Object, Array, String, Number, Boolean, Set, Map, RegExp, Error,
    setTimeout: (fn) => { fn(); return 0; },
    clearTimeout: () => {},
    requestAnimationFrame: (fn) => { fn(); return 1; },
    cancelAnimationFrame: () => {},
    window: null,
    innerWidth: 390,
    innerHeight: 844,
    addEventListener: () => {},
    document: mockDom ? mockDom.document : undefined
  };
  sandbox.window = sandbox;
  const load = (file) => vm.runInNewContext(read(file), sandbox, { filename: file });
  [
    "plants-midwest-6a.js", "spring-data.js", "spring-story-expansion.js",
    "purr-config.js", "purr-sprites.js", "db-schema.js",
    "sim-core.js", "sim-yard.js", "sim-garden.js", "sim-story.js", "sim-rhythm.js",
    "ui-spotlight.js", "ui-modals-core.js", "ui-modals-garden.js", "ui-modals-story.js",
    "ui-story-events.js", "ui-qa-drawer.js", "ui-tabs-yard.js", "ui-tabs-plots.js", "purr-actions.js"
  ].forEach(load);

  const CFG = sandbox.PURR_CONFIG;
  const SPR = sandbox.PURR_SPRITES;
  const SCHEMA = sandbox.PURR_DB_SCHEMA;
  const CORE = sandbox.PURR_SIM_CORE;
  const YARD = sandbox.PURR_SIM_YARD;
  const GARDEN = sandbox.PURR_SIM_GARDEN;
  const SIM_STORY = sandbox.PURR_SIM_STORY;
  const RHYTHM = sandbox.PURR_SIM_RHYTHM;
  const SPOTLIGHT = sandbox.PURR_SPOTLIGHT;
  const UI_CORE = sandbox.PURR_UI_CORE;
  const UI_GARDEN = sandbox.PURR_UI_GARDEN;
  const UI_STORY = sandbox.PURR_UI_STORY;
  const STORY_EVENTS = sandbox.PURR_STORY_EVENTS;
  const TABS_YARD = sandbox.PURR_UI_TABS_YARD;
  const TABS_PLOTS = sandbox.PURR_UI_TABS_PLOTS;
  const ACTIONS = sandbox.PURR_ACTIONS;

  const PLANT_PACK = CFG.getPlantPack(CFG.REGION_ID);
  const H = CFG.ensurePackHelpers(PLANT_PACK);
  const SPRING = CFG.getSpringData();

  const getFlag = (k, d = "") => { const r = sql.qOne("SELECT flag_val FROM story_flags WHERE flag_key = ?", [k]); return r ? r.flag_val : d; };
  const setFlag = (k, v) => sql.execSql("INSERT OR REPLACE INTO story_flags (flag_key, flag_val) VALUES (?, ?)", [k, String(v)]);
  const getIntFlag = (k, d = 0) => { const n = parseInt(getFlag(k, String(d)), 10); return Number.isFinite(n) ? n : d; };

  let modalOpenState = false;
  const ctx = Object.assign({}, CFG, SPR, SCHEMA, CORE, YARD, GARDEN, SIM_STORY, RHYTHM, UI_CORE, UI_GARDEN, UI_STORY, STORY_EVENTS, TABS_YARD, TABS_PLOTS, {
    PLANT_PACK, H, SPRING,
    ...sql, getFlag, setFlag, getIntFlag,
    bumpDailyStat: (k, d = 1) => setFlag("today_" + k, getIntFlag("today_" + k, 0) + d),
    addLog: (cat, title, body) => sql.execSql("INSERT INTO log_entries (day, season, category, title, body) VALUES (?, ?, ?, ?, ?)", [getIntFlag("day", 1), getFlag("season", "Spring"), cat, title, body]),
    saveDb: () => {},
    getStorageMode: () => "memory",
    getActiveTab: () => activeTab, setActiveTab: (t) => { activeTab = t; },
    getActiveCatId: () => activeCatId, setActiveCatId: (id) => { activeCatId = id; },
    getExpandedPlotId: () => expandedPlotId, setExpandedPlotId: (id) => { expandedPlotId = id; },
    showToast: (m, k) => toasts.push({ m, k }),
    triggerHaptic: () => {},
    applyAccessibilityPrefs: () => {},
    applyWeatherAtmosphere: () => {},
    renderAll: () => {},
    switchTab: (t) => { activeTab = t; },
    selectCat: (id) => { activeCatId = id; },
    setModalReopen: () => {}, clearModalReopen: () => {},
    isModalOpen: () => modalOpenState,
    openModal: (title, html, allowClose = true) => {
      if (SPOTLIGHT.isTourActive()) SPOTLIGHT.closeTour(true, false);
      modalOpenState = true;
      modals.push({ title, html, allowClose });
    },
    closeModal: () => { modalOpenState = false; },
    maybeOpenUnlockModal: (id) => (!modalOpenState ? UI_STORY.openUnlockModal(id, true, false) : false),
    enqueueUnlockModal: (id) => UI_CORE.enqueueUnlockModal(id),
    startSpotlightTour: SPOTLIGHT.startTour,
    closeSpotlightTour: SPOTLIGHT.closeTour,
    nextSpotlightStep: SPOTLIGHT.nextStep,
    prevSpotlightStep: SPOTLIGHT.prevStep,
    matchesCurrentTarget: SPOTLIGHT.matchesCurrentTarget,
    onSpotlightTargetClick: SPOTLIGHT.onTargetAction,
    isSpotlightActive: SPOTLIGHT.isTourActive,
    openSleepModal: (s) => modals.push({ title: "SLEEP_STEP", summary: s }),
    openMorningBriefingModal: (n) => modals.push({ title: "MORNING_BRIEF", notes: n })
  });

  // Override closeModal with UI_CORE queue flush using modalOpenState
  let queuedUnlock = "";
  ctx.enqueueUnlockModal = (id) => {
    if (getFlag("seen_unlock_" + id, "0") === "1") return false;
    if (modalOpenState) { queuedUnlock = id; return false; }
    return UI_STORY.openUnlockModal(id, true, false);
  };
  ctx.closeModal = () => {
    modalOpenState = false;
    if (queuedUnlock) {
      const next = queuedUnlock;
      queuedUnlock = "";
      if (getFlag("seen_unlock_" + next, "0") !== "1") UI_STORY.openUnlockModal(next, true, false);
    }
  };
  ctx.openMorningBriefingModal = (n) => UI_STORY.openMorningBriefingModal(n);

  for (const m of [SPR, SCHEMA, CORE, YARD, GARDEN, SIM_STORY, RHYTHM, SPOTLIGHT, UI_CORE, UI_GARDEN, UI_STORY, STORY_EVENTS, TABS_YARD, TABS_PLOTS]) {
    if (m && typeof m.init === "function") m.init(ctx);
  }
  RHYTHM.setHooks({ scrollToTop: () => { scrolledTopCount++; } });
  SCHEMA.seedFreshDb();
  ACTIONS.bind(ctx);
  return {
    db, ctx, SPR, SCHEMA, CORE, YARD, GARDEN, SIM_STORY, RHYTHM, SPOTLIGHT,
    UI_CORE, UI_GARDEN, UI_STORY, STORY_EVENTS, TABS_YARD, TABS_PLOTS, ACTIONS,
    modals, toasts, getScrolled: () => scrolledTopCount, getActiveTab: () => activeTab,
    setModalOpen: (v) => { modalOpenState = v; },
    getFlag, setFlag, getIntFlag
  };
}

// --- Static Checks: ?v=620c2p, data-action parity, eval/new Function ---
const indexHtml = read("index.html");
const localAssets = [...indexHtml.matchAll(/(?:href|src)="(\.\/[^"]+)"/g)].map((m) => m[1]);
const badCache = localAssets.filter((a) => !a.endsWith("?v=620c2p"));
check("Cache-buster ?v=620c2p on all local index.html assets", localAssets.length >= 20 && badCache.length === 0, `${localAssets.length} assets, bad=${badCache.join(",")}`);

const rt0 = loadRuntime();
const allJs = fs.readdirSync(ROOT).filter((f) => f.endsWith(".js"));
const actionMatches = new Set();
for (const f of ["index.html", ...allJs]) {
  const txt = read(f);
  for (const m of txt.matchAll(/data-action="([a-z0-9-]+)"/g)) actionMatches.add(m[1]);
}
const missingActions = [...actionMatches].filter((a) => !rt0.ACTIONS.get(a));
check("100% data-action parity in PURR_ACTIONS", missingActions.length === 0, `${actionMatches.size} actions, missing=${missingActions.join(",")}`);

const evalHits = allJs.filter((f) => /\beval\s*\(|new\s+Function\b/.test(read(f)));
check("Zero eval / new Function in runtime JS", evalHits.length === 0, evalHits.join(","));

// --- BUG-13: Clean story/decision cards & high-contrast choice buttons ---
const rt13 = loadRuntime();
const exp = rt13.ctx.getStoryExpansion();
const allStoryIds = [...Object.keys(exp.events), ...Object.values(exp.chippyEncounters).map((c) => c.id)];
let bug13Bad = [];
for (const id of allStoryIds) {
  rt13.STORY_EVENTS.openStoryEvent(id);
  const last = rt13.modals[rt13.modals.length - 1];
  if (/\b(?:SB|MS)-\d+[a-z]?\b|Moment\s+\d|Cold Frame Upgrade/.test(last.html)) bug13Bad.push(id);
  // Step to last card for choice button class check
  for (let i = 0; i < 4; i++) rt13.STORY_EVENTS.stepStoryDeck(i);
  const finalCard = rt13.modals[rt13.modals.length - 1];
  if (!finalCard.html.includes("decision-choice-btn is-primary")) bug13Bad.push(id + ":no-primary");
}
const sampleGate = Object.values(rt13.ctx.SPRING.decisionGates)[0];
rt13.STORY_EVENTS.openDecisionGateDeck(sampleGate);
rt13.STORY_EVENTS.stepStoryDeck(3);
const gateHtml = rt13.modals[rt13.modals.length - 1].html;
const hasChoiceContrast = gateHtml.includes("is-primary") && gateHtml.includes("is-secondary");
const stylesCss = read("styles.css");
const hasForestPrimary = /decision-choice-btn\.is-primary[\s\S]*?var\(--forest\)/.test(stylesCss);
check("BUG-13 clean story/decision cards & high-contrast choice buttons", bug13Bad.length === 0 && hasChoiceContrast && hasForestPrimary, bug13Bad.join(","));

// --- BUG-14: Spotlight scroll lock order, yield-to-modal, auto-advance & retrack ---
const events = [];
const bodyClasses = new Set();
const makeEl = (id, rect = { top: 200, left: 20, width: 120, height: 44 }) => ({
  id, innerHTML: "", textContent: "",
  attributes: {},
  classList: {
    add: (c) => { if (id === "body") { bodyClasses.add(c); events.push(`body+${c}`); } },
    remove: (c) => { if (id === "body") { bodyClasses.delete(c); events.push(`body-${c}`); } },
    toggle: (c, f) => { if (id === "body") { if (f) { bodyClasses.add(c); events.push(`body+${c}`); } else { bodyClasses.delete(c); events.push(`body-${c}`); } } },
    contains: (c) => id === "body" && bodyClasses.has(c)
  },
  setAttribute(k, v) { this.attributes[k] = v; },
  getAttribute(k) { return this.attributes[k] || ""; },
  scrollIntoView() { events.push(`scroll:${id}`); },
  getBoundingClientRect: () => rect,
  querySelector: (sel) => (sel === "#purr-spot-card" ? cardEl : ringEl),
  appendChild: () => {},
  contains: (o) => o === makeEl
});
const cardEl = makeEl("card");
const ringEl = makeEl("ring");
const varsEl = makeEl("purr-spotlight-vars");
const feederTarget = makeEl("feeder", { top: 100, left: 16, width: 320, height: 64 });
const catBarTarget = makeEl("cat-bar", { top: 680, left: 10, width: 350, height: 50 });
const plotsTabTarget = makeEl("plots-tab", { top: 750, left: 100, width: 80, height: 40 });
const mockSelectors = {
  '[data-action="check-feeder"], .priority-spotlight': feederTarget,
  ".cat-bar": catBarTarget,
  '[data-action="switch-tab"][data-tab="plots"]': plotsTabTarget
};
const mockDoc = {
  body: makeEl("body"),
  head: makeEl("head"),
  createElement: (tag) => makeEl(tag),
  getElementById: (id) => (id === "purr-spotlight-vars" ? varsEl : null),
  querySelector: (sel) => mockSelectors[sel] || null,
  addEventListener: () => {}
};
const rt14 = loadRuntime({ document: mockDoc });
rt14.SPOTLIGHT.startTour("yard_day1_guide", true);
const scrollIdx = events.indexOf("scroll:feeder");
const lockIdx = events.indexOf("body+spotlight-open");
const varsSet = varsEl.textContent.includes("--spot-top: 96px") && varsEl.textContent.includes("--spot-w: 328px");
const autoAdv1 = rt14.SPOTLIGHT.onTargetAction(feederTarget, true);
const stepAfter1 = rt14.SPOTLIGHT.getActiveStep();
rt14.SPOTLIGHT.onTargetAction(catBarTarget, true);
rt14.SPOTLIGHT.onTargetAction(plotsTabTarget, true);
const doneAfterLast = !rt14.SPOTLIGHT.isTourActive() && !bodyClasses.has("spotlight-open") && rt14.getFlag("spotlight_seen_yard_day1_guide") === "1";
rt14.SPOTLIGHT.startTour("yard_day1_guide", true);
rt14.ctx.openModal("Interrupt", "<p>Hi</p>");
const yieldUnlocks = !rt14.SPOTLIGHT.isTourActive() && !bodyClasses.has("spotlight-open");
const spotCss = read("ui-spotlight.css");
check("BUG-14 spotlight scroll-before-lock, auto-advance, retrack & pan-y",
  scrollIdx >= 0 && lockIdx > scrollIdx && varsSet && autoAdv1 && stepAfter1.stepIdx === 1 && doneAfterLast && yieldUnlocks && spotCss.includes("touch-action: pan-y"),
  `scroll=${scrollIdx},lock=${lockIdx},vars=${varsSet},step1=${stepAfter1?.stepIdx},done=${doneAfterLast},yield=${yieldUnlocks}`);

// --- BUG-15: Soil Prep waiting state hides + Plant Seed & updates bottom strip ---
const rt15 = loadRuntime();
rt15.setFlag("pending_gate_id", "");
rt15.setFlag("feeder_checked_today", "1");
rt15.setFlag("GARDEN_CLEARED", "1");
rt15.setFlag("COMPOST_FIXED", "1");
rt15.setFlag("COLD_FRAME_BUILT", "1");
rt15.db.prepare("UPDATE cats SET unlocked = 1").run();
rt15.db.prepare("UPDATE plots SET unlocked = 1, tested_today = 1, prep_ready_day = 99 WHERE plot_id = 'PLOT_1'").run();
rt15.db.prepare("UPDATE plots SET unlocked = 0 WHERE plot_id != 'PLOT_1'").run();
rt15.db.prepare("UPDATE plot_plants SET crop_id = 'CROP_EMPTY', remnant_id = '' WHERE plot_id = 'PLOT_1'").run();
rt15.ctx.setExpandedPlotId("PLOT_1");
const plotsHtml15 = rt15.TABS_PLOTS.renderPlotsTab(rt15.CORE.getGuidanceState());
const g15 = rt15.CORE.getGuidanceState();
const expectedG15 = "Soil is prepped! Next, complete yard foraging and other tasks while soil is waiting to be planted tomorrow.";
check("BUG-15 hides + Plant Seed & sets Soil Prep guidance strip",
  !plotsHtml15.includes("+ Plant Seed") && !plotsHtml15.includes('data-action="open-seed-picker"') &&
  plotsHtml15.includes("Garden Prepped") && plotsHtml15.includes('aria-disabled="true"') && g15.text === expectedG15,
  `guidance=${g15.text}`);

// --- BUG-16: Chippy daily cap, active-cat match only & migration backfill ---
const rt16 = loadRuntime();
rt16.db.prepare("DELETE FROM story_flags WHERE flag_key = 'chippy_last_visit_day'").run();
rt16.SCHEMA.migrateDbIfNeeded();
const backfilled = rt16.getFlag("chippy_last_visit_day", "MISSING");
rt16.setFlag("total_day", "3");
rt16.setFlag("STORY_DONE_SB_01", "1");
rt16.setFlag("STORY_DONE_SB_02", "1");
rt16.setFlag("STORY_DONE_SB_03B", "1");
rt16.setFlag("STORY_DONE_SB_04", "1");
rt16.db.prepare("UPDATE cats SET unlocked = 1").run();
rt16.ctx.setActiveCatId("CAT_DORA");
const origRand = Math.random;
let c1 = null, c2 = null, c3 = null, c4 = null;
try {
  Math.random = () => 0.01;
  c1 = rt16.SIM_STORY.findNextStoryForTrigger("YARD_FORAGE");
  rt16.ctx.setActiveCatId("CAT_TREEGLE");
  c2 = rt16.SIM_STORY.findNextStoryForTrigger("YARD_FORAGE"); // same day -> blocked
  rt16.setFlag("total_day", "4");
  rt16.setFlag("CHIPPY_MET_DORA", "1");
  rt16.ctx.setActiveCatId("CAT_DORA");
  c3 = rt16.SIM_STORY.findNextStoryForTrigger("YARD_FORAGE"); // Dora already met -> skip (no cross-cat)
  rt16.ctx.setActiveCatId("CAT_TREEGLE");
  c4 = rt16.SIM_STORY.findNextStoryForTrigger("YARD_FORAGE"); // next day, unmet active cat -> fires
} finally { Math.random = origRand; }
const qaStillWorks = !!rt16.SIM_STORY.findStoryById("MS_01_HOPE");
check("BUG-16 Chippy 1/day cap, active-cat match, migration backfill & QA bypass",
  backfilled === "0" && c1?.id === "MS_01_DORA" && c2 === null && c3 === null && c4?.id === "MS_01_TREEGLE" && qaStillWorks,
  `backfill=${backfilled},c1=${c1?.id},c2=${c2?.id},c3=${c3?.id},c4=${c4?.id}`);

// --- BUG-17: Skill tree unlock modal fires immediately & queues without looping ---
const rt17 = loadRuntime();
rt17.db.prepare("UPDATE skill_buckets SET xp = 44 WHERE bucket_id = 'BUCKET_SYSTEMS'").run();
rt17.ctx.openModal("Blocking", "<p>Wait</p>");
rt17.CORE.awardXp("story_gate", "SKILL_YARD_PATTERNS");
const queuedBeforeClose = rt17.modals.filter((m) => m.title.includes("Skill Tree")).length === 0;
rt17.ctx.closeModal();
const openedAfterClose = rt17.modals.filter((m) => m.title.includes("Skill Tree")).length === 1;
const skillHtml = rt17.modals[rt17.modals.length - 1].html;
const hasCta = skillHtml.indexOf("open-skills-crew") > 0 && skillHtml.indexOf("open-skills-crew") < skillHtml.indexOf("close-modal");
rt17.ACTIONS.get("open-skills-crew")();
const switchedNoLoop = rt17.getActiveTab() === "crew" && rt17.modals.filter((m) => m.title.includes("Skill Tree")).length === 1 && rt17.getFlag("seen_unlock_skill_points") === "1";
check("BUG-17 skill points modal queues, has Open Skills CTA & never loops",
  queuedBeforeClose && openedAfterClose && hasCta && switchedNoLoop,
  `queued=${queuedBeforeClose},opened=${openedAfterClose},cta=${hasCta},noLoop=${switchedNoLoop}`);

// --- BUG-18: scrollToTop hook, promoted compost card & Wet Food confirmation ---
const rt18 = loadRuntime();
rt18.RHYTHM.confirmAdvanceToMorning();
const s1 = rt18.getScrolled();
rt18.RHYTHM.finishMorningModal();
const s2 = rt18.getScrolled();
rt18.setFlag("compost_ready", "1");
rt18.setFlag("COMPOST_FIXED", "1");
rt18.setFlag("GARDEN_CLEARED", "1");
rt18.db.prepare("UPDATE cats SET unlocked = 1").run();
const yard18 = rt18.TABS_YARD.renderYardTab(rt18.CORE.getGuidanceState());
const compostIdx = yard18.indexOf("Compost Ready to Gather!");
const coldFrameIdx = yard18.indexOf("Mini Sun-Box");
const rem18 = rt18.CORE.getRemainingMajorActions();
rt18.RHYTHM.requestServeWetFood();
const confirmModal = rt18.modals[rt18.modals.length - 1];
const hasBothBtns = confirmModal.html.includes("Stay Awake &amp; Finish") && confirmModal.html.includes("End Day Anyway") && confirmModal.html.includes('data-action="open-night-sleep"');
check("BUG-18 scrollToTop hooks, promoted compost & Wet Food confirm modal",
  s1 >= 1 && s2 > s1 && compostIdx > 0 && (coldFrameIdx < 0 || compostIdx < coldFrameIdx) && rem18.length > 0 && hasBothBtns,
  `s1=${s1},s2=${s2},compostIdx=${compostIdx},rem=${rem18.length}`);

// --- US-4.43: Leaf/Grass sprites, live counts, free mulch copy & rounded is_mulched ---
const rt43 = loadRuntime();
const leafSvg = rt43.SPR.getSpriteSvg("item_dry_leaves");
const greenSvg = rt43.SPR.getSpriteSvg("item_fresh_greens");
rt43.setFlag("GARDEN_CLEARED", "1");
rt43.setFlag("COMPOST_FIXED", "1");
rt43.db.prepare("UPDATE cats SET unlocked = 1").run();
rt43.db.prepare("UPDATE plots SET unlocked = 1, mulch_depth_inches = 0.2 WHERE plot_id = 'PLOT_COLD_FRAME'").run();
rt43.db.prepare("UPDATE plot_plants SET crop_id = 'CROP_CLOVER', growth_stage = 3, is_mulched = 0 WHERE plot_id = 'PLOT_COLD_FRAME' AND slot_index = 1").run();
rt43.ctx.setExpandedPlotId("PLOT_COLD_FRAME");
const yard43 = rt43.TABS_YARD.renderYardTab(rt43.CORE.getGuidanceState());
const plots43 = rt43.TABS_PLOTS.renderPlotsTab(rt43.CORE.getGuidanceState());
const stash43 = rt43.TABS_YARD.renderStashTab();
const slotRow = rt43.db.prepare("SELECT slot_id FROM plot_plants WHERE plot_id = 'PLOT_COLD_FRAME' AND slot_index = 1").get();
rt43.GARDEN.chopDropSlot(slotRow.slot_id);
const pAfter = rt43.db.prepare("SELECT mulch_depth_inches FROM plots WHERE plot_id = 'PLOT_COLD_FRAME'").get();
const sAfter = rt43.db.prepare("SELECT is_mulched FROM plot_plants WHERE plot_id = 'PLOT_COLD_FRAME' AND slot_index = 1").get();
rt43.db.prepare("UPDATE plot_plants SET remnant_id = 'REMNANT_CLOVER', is_mulched = 0 WHERE plot_id = 'PLOT_COLD_FRAME' AND slot_index = 2").run();
const remRow = rt43.db.prepare("SELECT slot_id FROM plot_plants WHERE plot_id = 'PLOT_COLD_FRAME' AND slot_index = 2").get();
rt43.GARDEN.resolveWeedSort(remRow.slot_id, "CHOP_DROP");
const pAfterRem = rt43.db.prepare("SELECT mulch_depth_inches FROM plots WHERE plot_id = 'PLOT_COLD_FRAME'").get();
const sAfterRem = rt43.db.prepare("SELECT is_mulched FROM plot_plants WHERE plot_id = 'PLOT_COLD_FRAME' AND slot_index = 2").get();
const noFloatDrift = /^\d+(\.\d)?$/.test(String(pAfterRem.mulch_depth_inches));
check("US-4.43 shared Leaf/Grass sprites, owned counts & rounded Chop & Drop mulch",
  leafSvg.includes('data-sprite-key="item_dry_leaves"') && greenSvg.includes('data-sprite-key="item_fresh_greens"') &&
  yard43.includes("Have:") && plots43.includes("Have:") && stash43.includes("item_dry_leaves") && stash43.includes("item_fresh_greens") &&
  pAfter.mulch_depth_inches > 0.2 && sAfter.is_mulched === 1 && sAfterRem.is_mulched === 1 && noFloatDrift,
  `mulch1=${pAfter.mulch_depth_inches},mulch2=${pAfterRem.mulch_depth_inches}`);

// --- US-4.14: Restored bird sprites & Day 1 expanded Bird Feeder card ---
const rt14b = loadRuntime();
const birdKeys = ["bird_cardinal", "bird_chickadee", "bird_goldfinch", "bird_blue_jay", "bird_robin", "bird_mourning_dove", "bird_blackbird"];
const allBirdsOk = birdKeys.every((k) => rt14b.SPR.getSpriteSvg(k).includes(`data-sprite-key="${k}"`));
const day1Yard = rt14b.TABS_YARD.renderYardTab(rt14b.CORE.getGuidanceState());
const hasDay1Feeder = day1Yard.includes("feeder-day1-card") && day1Yard.includes("bird_cardinal") && day1Yard.includes("bird_goldfinch");
rt14b.YARD.checkBirdFeeder();
const afterCheckYard = rt14b.TABS_YARD.renderYardTab(rt14b.CORE.getGuidanceState());
const hidesAfterCheck = !afterCheckYard.includes("feeder-day1-card") && afterCheckYard.includes("weather-banner-row") && afterCheckYard.includes("bird_");
check("US-4.14 restored bird sprites & Day 1 expanded Bird Feeder auto-hide",
  allBirdsOk && hasDay1Feeder && hidesAfterCheck,
  `birds=${allBirdsOk},day1=${hasDay1Feeder},autoHide=${hidesAfterCheck}`);

let passed = 0, failed = 0;
console.log("=== Purrmaculture v6.2.0-c2p Polish Verification (Suite 1 & 2) ===");
for (const r of results) {
  if (r.ok) { passed++; console.log(`PASS: ${r.name}${r.detail ? ` (${r.detail})` : ""}`); }
  else { failed++; console.error(`FAIL: ${r.name}${r.detail ? ` (${r.detail})` : ""}`); }
}
console.log(`=== Summary: ${passed} passed, ${failed} failed ===`);
if (failed > 0) process.exit(1);
