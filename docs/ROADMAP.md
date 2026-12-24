# Purrmaculture Roadmap

**Live Baseline (`main`):** `v6.2.0-c1-spring-mvp` (PR #7 merged Dec 19, 2026; PR #8 pipeline/CI merged Dec 23, 2026; Save Schema `"6.2c"`; GitHub Pre-Release tag `mvp-6.2.0-c`)  
**In Review (`origin/dev` -> PR #9):** `v6.2.0-c2a-spring-mvp` (Save Schema `"6.2c2a"`; open PR #9 targeting `main`)  
**Live Host:** https://workholbrook.github.io/Purrmacutlure/  
**North Star Milestone 1:** Full 14-Day Spring Season 1 playable web build on itch.io ($0 upfront / Pay What You Want + optional Ko-fi tips)  
**Source Tracker:** `Purrmaculture 6.2 Active Backlog & Review` (Google Drive)

> **Hygiene note (Dec 24, 2026):** Drive's `Purrmaculture/6.2c/index.html` is an older `v6.2.0-c` snapshot (141 KB). Never overwrite `main` or `dev` with it. `origin/dev` is currently active with PR #9 open against `main` (Pass 1, Pass 2, and Polish Pass); do not push directly to `dev` or `main` or modify PR #9.

---

## Completed on `main`
- **6.2A to 6.2B:** Engine rebalance, 15% clay floor, mulch moisture retention, 5-file modular split, dual-store persistence, Field Guides, Plant Library (`X/47`), 1,000-day soak verification.
- **`v6.2.0-c` (Dec 18):** 28-energy crew rebalance, cat-bound skill trees, plain-English N-P-K unlock modals (`US-1.8`), daily Soil Test visibility gate & 3-tier stoplight soil, active Compost Gather + invasive weed check, 5/day Forage cap, Planned Releases (`US-4.22`), Day 14 telemetry modal (`US-10.2`), `PLAYTESTING.md` (`US-11.6`).
- **`v6.2.0-c1` (Dec 19, PR #7):** Large Text (`US-4.26`), closed-bed Soil Test (`US-4.31`), clean cat dock (`US-4.32`), high contrast (`US-4.33`), minimized Compost & hidden Biochar (`US-4.34`), haptics default On (`US-4.35`), grouped slots & clear empty colors (`US-4.36`), in-modal Select Cat & Out-of-Energy switcher (`US-4.37`/`4.38`), End-of-Day Wet Food banner (`US-9.14`).
- **Pipeline & CI Baseline (Dec 23, PR #8):** `.github/workflows/checks.yml` hygiene checks and ratchets, updated `AGENTS.md` architecture guide, initial `TD-04` single-quote escaping patch.

---

## Completed on `origin/dev` (PR #9, `v6.2.0-c2a-spring-mvp`)

### Pass 1: Modular Split, Stage 1 CSP & Critical Fixes (`8094083`, `53da8e5`, `b682b73`, `825884c`)
- **`TD-05` (Modular Split, Rule of 3 & Event Delegation):** Extracted inline `<script>` from `index.html` (down to 58L) and replaced `ui-modals.js` (1,160L deleted) with layered `window.PURR_*` modules all `<= 500L` (`purr-config.js`, `purr-sprites.js`, `db.js`, `db-schema.js`, `sim-core.js`, `sim-yard.js`, `sim-garden.js`, `sim-rhythm.js`, `ui-modals-core.js`, `ui-modals-garden.js`, `ui-modals-story.js`, `ui-tabs-yard.js`, `ui-tabs-plots.js`, `purr-actions.js`, `app-boot.js`). Removed all inline `on*` handlers (`0` remaining) and JS `.style.` mutations (`0` remaining). Enabled single-line Stage 1 CSP `<meta>` (zero `'unsafe-inline'` in `script-src`). Added `window.PURR_ACTIONS` delegated event bus (`register`, `registerChange`, `bind`, `get`). Refactored sprites into Rule-of-3 declarative tables in `purr-sprites.js`.
- **`TD-04` (Single Shared `esc()`):** Consolidated into one shared `esc()` in `purr-config.js` escaping `&`, `<`, `>`, `"`, and `'` (`&#39;`).
- **`BUG-11` (Hide Unseen Guides & Help Buttons):** Hides locked `seen_unlock_*` and `guide_seen_*` entries in Log Book -> Guides, guards `openFieldGuide()` / `openUnlockModal()` with `requireUnlocked`, and hides `?` buttons on locked stations/mechanics.
- **`US-3.1` (Defer Per-Plant Care Until Year 2+):** Gated `Care & Soil (Year 2+)`, `openPlantDetailModal()`, and `applySpotAction()` behind `year >= 2`.
- **`US-4.39` (Bottom-Viewport Toasts):** Moved `#toast-layer` to bottom viewport above the dock with safe-area offset and `flex-direction: column-reverse`.
- **`US-4.40` (Clear Debuff Cure Guidance & Remedy Highlights):** Added `.cat-debuff-chip` hints on the dock, `.debuff-cure-hint` in Crew, explicit Stash brew/use labels (`Plantain Tea -> Cures Dora's Tummy`, `Yarrow Tea -> Clears Catmint Giggles`), and `.remedy-alert-box` / `.remedy-needed` highlights.
- **Storage & CI Hardening:** Lowered IndexedDB timeout to 200ms with `localStorage` fallback and Node-safe guards. Tightened `.github/workflows/checks.yml` (`esc()` check on `purr-config.js`, `on*` and `.style.` ratchets to `0`, `<= 500L` cap, en-dash & forbidden geo string checks).

### Pass 2: Story Expansion, Spotlight Tours, Beds 1-5 & Balance (`76086f0`, `83d0095`, `22f99e0`)
- **Story Expansion Pack & Engine:** Added `spring-story-expansion.js` (532L exempt data pack covering `SB-01`, `SB-02`, `SB-03`, `SB-03b`, `SB-04`, `SB-04b`, `SB-04c`, `SB-05` and 4 spotlight tour definitions), DOM-free `sim-story.js` (293L), and `ui-story-events.js` (270L). Added Settings QA drawer in `ui-qa-drawer.js` (96L) for testing story beats and spotlight tours.
- **`US-1.6` (Spotlight Walkthrough Tours):** Added `ui-spotlight.js` (207L) and `ui-spotlight.css` (135L) covering `yard_day1_guide`, `plots_first_visit`, `planting_first_visit`, and `stash_window_upgrade` using `<style id="purr-spotlight-vars">` instead of JS `.style.` mutations.
- **`BUG-12` (First-Bed Planting Gate):** Gates planting behind the Primary/Companion spotlight walkthrough and marks seen flags immediately on open/skip to prevent deadlock.
- **`US-3.22` (Dry Leaves Balance & Flexible Fence Swap):** Added `FENCE_SWAP_OPTIONS` (`leaves`, `herbs`, `greens`, `ash`) in `purr-config.js` and resolver in `sim-story.js`, plus bonus Dry Leaves on bed clearing in `sim-garden.js` and `sim-yard.js`.
- **`US-3.23` (Dedicated Perennial Berry Patch):** Added `berry_patch` SQLite table in `db-schema.js`, simulation helpers in `sim-story.js`, and Plots UI in `ui-tabs-plots.js`.
- **`US-3.24` (Standardized Upgradable Beds 1-5 & 2-Day Soil Prep):** Migrated `plots` schema to `"6.2c2a"` with `bed_number`, `is_cold_frame`, and `prep_ready_day`, standardized names (`Bed 1 (Cold Frame)` through `Bed 5`), and added `protects_frost` sync and bed-clear soil prep loop.
- **`US-6.9` (Watering Can Cost Reduction):** Wired Watering Can base watering discount (3 to 2 energy, 2 to 1 for Treegle) in `sim-core.js`.

### Polish Pass: Typography, Rounded Spotlight & Multi-Card Story Decks (`90833f5`)
- **Multi-Card Story & Decision Decks:** Rebuilt `ui-story-events.js` into a 4-card deck rhythm with scene banners, progress dots, Back/Next navigation (`story-deck-step`), and choices on the final card; routed decision gates through `openDecisionGateDeck()`.
- **Cold Frame Help Modal:** Added `openColdFrameHelpModal()` in `ui-modals-core.js` with `select-treegle-cold-frame` action when Dora tries to build the Cold Frame without Treegle.
- **Rounded Spotlight Mask:** Updated `ui-spotlight.css` and `ui-spotlight.js` (`pad = 4`) so transparent panels catch stray clicks while the rounded ring renders the dimmed mask.
- **Typography & Sprites:** Added `Fraunces`, `Plus Jakarta Sans`, and `JetBrains Mono` web fonts in `index.html` (updating Stage 1 CSP `style-src` / `font-src` for Google Fonts) with matching typography rules in `styles.css`, and added additional sprites in `purr-sprites.js`.

---

## Remaining Work Queue

### Next Up (`v6.2.0-c2b` / Pass 3 & Polish)
- **`US-1.7` / `US-4.25`:** System / Light / Dark mode toggle
- **`US-1.9`:** Just-in-time 5-part onboarding & harvest overview modals (Katie Clock feedback)
- **`US-4.41`:** Further simplified plant cards (Roland feedback)
- **Inline `style="` cleanup & ratchet tightening:** Eliminate remaining inline `style="` attributes (down from 124 baseline to 3 on `origin/dev`, targeted for 0 on Pass 3 prep) and tighten CI ratchet once verified
- **Local Verification Tooling:** Reusable Node test runner (`scripts/verify-local.mjs`) using `node:sqlite` (`DatabaseSync`) for schema init, `6.2c -> 6.2c2a` migration idempotency, and CI hygiene checks
- **`US-11.3`:** Formal static web hosting (Vercel/Cloudflare Preview URLs + `/privacy.html`)

### Offline Packaging, Strict CSP & Tech Debt
- **`TD-03` / `US-11.1` (Offline PWA):** Vendor `sql-wasm.js` / `sql-wasm.wasm` locally in `./vendor/`, self-host or fall back off Google Fonts for cold offline start, add `manifest.json`, safe-area polish, and versioned `sw.js` Network-First Service Worker.
- **Stage 2 Strict CSP:** Remove `'unsafe-inline'` from `style-src` (requires replacing dynamic `<style id="purr-spotlight-vars">` and zero inline `style="` attributes) and remove external CDNs (`cdnjs.cloudflare.com`, `fonts.googleapis.com`, `fonts.gstatic.com`) once vendored locally.
- **`TD-05` CSS Split:** Split `styles.css` (953L) into `css/base.css` and `css/components.css` (`<= 500L` each).
- **`TD-06` (CI Expansion):** Expand `.github/workflows/checks.yml` with ESLint, automated SQLite migration & 1,000-day headless soak tests, and trigger coverage on `dev` PRs as well as `main`; tighten inline `style="` ratchet to `0`.
- **`US-4.27` / `US-4.28`:** Compressed `.webp` scene banners/sprites in `./assets/` with inline SVG fallbacks.
- **World & Almanac (`6.2C-4`):** `US-6.4` to `6.6`, `US-7.4`, `US-9.9`, `US-9.11` (Hope's Birthday), `US-9.12`, `US-9.15`.
- **Pre-Launch & Milestone 1:** `US-11.2` (Ko-fi), `US-11.5` (External Roadmap Hub), `US-11.4` (itch.io HTML5 ZIP PWYW release with `index.html` at exact root).
- **Future `6.3+`:** `TD-07` (`EXPLAIN QUERY PLAN` + `plant-engine.js`), `US-10.3` (My Garden Tracker Bed Editor integration), Season 2 to 4 packs.

---

## Remaining Docs to Bring Over From External Notes
- **`02_Season1_Permaculture_GDD.md`** (permanent lore/mechanics canon)
- **`05 SOP`** (release / phone-upload checklist)
