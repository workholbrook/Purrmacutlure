# Purrmaculture Roadmap

**Live Baseline:** `v6.2.0-c1-spring-mvp` (PR #7 merged Dec 19, 2026; Save Schema `"6.2c"`; GitHub Pre-Release tag `mvp-6.2.0-c`)  
**Live Host:** https://workholbrook.github.io/Purrmacutlure/  
**North Star Milestone 1:** Full 14-Day Spring Season 1 playable web build on itch.io ($0 upfront / Pay What You Want + optional Ko-fi tips)  
**Source Tracker:** `Purrmaculture 6.2 Active Backlog & Review` (Google Drive)

> **Hygiene note (Dec 23, 2026):** Drive's `Purrmaculture/6.2c/index.html` is an older `v6.2.0-c` snapshot (141 KB). Never overwrite `main` with it. Remote `origin/dev` is already fully merged into `main` (0 commits ahead) and can be cleaned up.

---

## Completed on `main`
- **6.2A–6.2B:** Engine rebalance, 15% clay floor, mulch moisture retention, 5-file modular split, dual-store persistence, Field Guides, Plant Library (`X/47`), 1,000-day soak verification.
- **`v6.2.0-c` (Dec 18):** 28-energy crew rebalance, cat-bound skill trees, plain-English N-P-K unlock modals (`US-1.8`), daily Soil Test visibility gate & 3-tier stoplight soil, active Compost Gather + invasive weed check, 5/day Forage cap, Planned Releases (`US-4.22`), Day 14 telemetry modal (`US-10.2`), `PLAYTESTING.md` (`US-11.6`).
- **`v6.2.0-c1` (Dec 19):** Large Text (`US-4.26`), closed-bed Soil Test (`US-4.31`), clean cat dock (`US-4.32`), high contrast (`US-4.33`), minimized Compost & hidden Biochar (`US-4.34`), haptics default On (`US-4.35`), grouped slots & clear empty colors (`US-4.36`), in-modal Select Cat & Out-of-Energy switcher (`US-4.37`/`4.38`), End-of-Day Wet Food banner (`US-9.14`).
- **`TD-04` (this setup PR):** Single-quote escaping (`&#39;`) patched in both `index.html` and `ui-modals.js`.

---

## Next Up — `v6.2.0-c2` (Phone-Friendly Pass)
- `US-4.39` — Move toast notifications to bottom viewport (over Kibble/Wet Food row)
- `US-4.40` / `US-4.41` — Clear debuff cure guidance & simplified plant cards (Roland feedback)
- `US-1.6` — First-time gray transparent spotlight walkthrough (Plots & Planting)
- `US-1.9` — Just-in-time 5-part onboarding & harvest overview modals (Katie Clock feedback)
- `US-3.22` — Dry Leaves drop balance & flexible Fence Swap trade options
- `US-3.23` — Dedicated perennial Berry Patch
- `US-3.24` — Standardized upgradable Beds 1–5 & two-day soil prep loop
- `US-9.13` — Day 3 activity density & early-Spring story beats
- `US-1.7` / `US-4.25` — System / Light / Dark mode toggle
- `US-11.3` — Formal static web hosting (Vercel/Cloudflare Preview URLs + `/privacy.html`)

## Laptop Blocks & Tech Debt Queue
- **Laptop Block 1 (`TD-03`, `US-11.1`):** Vendor `sql-wasm.js`/`sql-wasm.wasm` locally in `./vendor/`, add `manifest.json`, safe-area CSS, and versioned `sw.js` offline PWA.
- **Laptop Block 2 (`US-4.27`, `US-4.28`, `TD-05`):** `.webp` scene banners/sprites in `./assets/`, `ui-modals.js` DRY + event delegation refactor, split `index.html` (~3,258L) into `<= 500L` logic/UI modules, roll out Transitional -> Strict CSP.
- **World & Almanac (`6.2C-4`):** `US-6.4`–`6.6`, `US-6.9`, `US-7.4`, `US-9.9`, `US-9.11` (Hope's Birthday), `US-9.12`, `US-9.15`.
- **Pre-Launch & Milestone 1 (Laptop Block 3):** `US-11.2` (Ko-fi), `US-11.5` (External Roadmap Hub), `TD-06` (expand `.github/workflows/checks.yml` with ESLint + SQLite migration & 1,000-day soak tests), `US-11.4` (itch.io HTML5 ZIP PWYW release).
- **Future `6.3+`:** `TD-07` (`EXPLAIN QUERY PLAN` + `plant-engine.js`), `US-10.3` (My Garden Tracker Bed Editor integration), Season 2–4 packs.

---

## Missing Drafts / Docs to Bring Over From Gemini Notebooks
The following items are referenced in the Drive tracker/V2 summary but are not yet committed in GitHub or saved in Drive:
- **Batch 1 drafted code:** `spring-story-expansion.js`, `ui-story-events.js`, `ui-spotlight.js`, `ui-spotlight.css`
- **Drafted `ui-modals.js` refactor** (`TD-05` event delegation / Rule-of-3 lookup tables)
- **`02_Season1_Permaculture_GDD.md`** (permanent lore/mechanics canon)
- **`05 SOP`** (release / phone-upload checklist)
