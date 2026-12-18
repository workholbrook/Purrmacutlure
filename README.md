# Purrmaculture

**A cozy, mobile-first permaculture learning game where four backyard cats restore a neglected Midwest homestead.**

* **Current Build:** `v6.2.0-c-spring-mvp` (Internal QA Playtest)
* **Save Schema:** `6.2c`
* **Play Live:** [https://workholbrook.github.io/Purrmaculture/](https://workholbrook.github.io/Purrmaculture/) *(GitHub Pages)*

---

## Want to Playtest?

We are actively testing the full 14-day Spring Season 1 loop ahead of our public Pay-What-You-Want itch.io launch. Whether you want a 30-second quick start or a step-by-step walkthrough, check out **[PLAYTESTING.md](./PLAYTESTING.md)** to jump in, ask questions in our [Playtester Companion Notebook](https://notebook.google.com/notebook/a3837665-a995-40c8-99c1-faf7d1e937c2), and send your Day 14 telemetry to **work.holbrook@gmail.com**.

---

## About the Game

While their humans are glued to glowing screens indoors, four feline caretakers step up to rebuild a thriving, regenerative backyard ecosystem across a 14-day Spring season:

* **Hope (11y, Black-and-White Tuxedo):** Porch observer, yard planner, and Systems Mastery lead.
* **Doc (7y, Brown Mackerel Tabby):** Soil diagnostician, herbal tea apothecary, and Observation & Foundation lead.
* **Treegle (2y, Grey-and-White Tuxedo):** Heavy clearing, cold frame builder, compost and biochar maker, and Energy, Water & Yield lead.
* **Dora (1y, Small Tabby Scout):** Nimble explorer, guild planter, and Guilds, Edges & Feedback lead.

Instead of lecturing with quizzes, Purrmaculture teaches real ecological principles through play, rewarding observation, soil-first habits, and systems thinking.

---

## Key Features (Sprint 6.2C)

* **14-Day Season 1 (Spring) Loop:** Morning briefings, East Porch Bird Feeder weather forecasts, overnight sleep recaps, 8 branching permaculture decision forks with best-practice takeaways, and a Day 14 playtest telemetry modal.
* **Balanced 28-Energy Crew & Per-Cat Skill Trees:** Each cat starts with a focused energy budget (`6 / 7 / 8 / 7`), earns XP and spendable unlock points inside their own permaculture skill tree, and gains `+2` permanent Max Energy per unlocked skill alongside Day 5 Dry Kibble (`+4` energy per cat).
* **Plain-English Soil Diagnostics & Unlock Guides:** Daily soil health stays hidden until Doc runs a Paw Soil Test, revealing a clear 3-tier stoplight readout (`Good`, `Okay`, `Bad`) backed by full SQLite ecological math under the hood, paired with short just-in-time unlock modals (including plain-English N-P-K).
* **Real Soil, Compost & Plant Ecology:** Active Compost gathering with a hidden invasive-weed check, 3-step Biochar (*Light -> Tend -> Quench & Collect*), spent-crop rotation incentives (**Chop & Drop** vs. **Rip Out Roots**), companion overcrowding warnings, and 47 Midwest Zone 6a species.
* **Mobile-First Ergonomics:** Strictly single-line top HUD, unified bottom thumb-zone dock, 2-column plant cards, sticky modal close headers, in-game Planned Releases roadmap (suggested by Nate Harris), dynamic weather atmosphere tints, and resilient cross-session dual-store saving.

---

## Architecture (5-File Modular Split)

Purrmaculture runs as a zero-build static web app powered by **SQLite in the browser (`sql.js`)** with dual-store persistence (`IndexedDB` + `localStorage` Base64 fallback). All five game files live side-by-side in the repository root:

| File | Responsibility |
| :--- | :--- |
| `index.html` | Core `sql.js` database engine, idempotent schema migrations (`6.1`/`6.2a`/`6.2b` -> `6.2c`), dual-store save/load, tab rendering, bottom HUD dock, and guided walkthrough logic. |
| `styles.css` | Mobile-first stylesheet, single-line top HUD, 3-tier stoplight soil pills, high-contrast decision cards, weather atmosphere tints/overlays, and reduced-motion highlights. |
| `ui-modals.js` | Canonical cat and plant SVG sprite registry, 4-card Day-0 intro, just-in-time unlock modals, Plant Actions modal, Plant Library, Planned Releases, Sleep/Morning/Decision modals, and Day 14 Playtest modal. |
| `spring-data.js` | Intro cards, unlock modals, 6 Field Guides, 4 cat-bound Permaculture Skill Trees, woodland critter visitors, rotating sleep scenes, season-aware weather, Planned Releases data, and decision forks. |
| `plants-midwest-6a.js` | 47 Midwest Zone 6a species (`schemaVersion: 6.2c`), structured flora tags, accurate harvest verbs, dynamic regrowth cooldowns, clay floor math, and companion guild rules. |

---

## Running and Deploying

### GitHub Pages (Primary Mobile-First Workflow)
1. Upload updated files with exact lowercase filenames to the `dev` branch, open a Pull Request to audit the diff, and merge into `main`.
2. In **Settings -> Pages**, keep the source set to `Deploy from a branch` (`main` / `/ (root)`).
3. Wait about 1 minute for GitHub Pages to finish deploying, then run a quick 60-second live smoke test (SQLite boot + hard-refresh persistence check) before publishing a GitHub Release tag.

### Optional Local Testing (Desktop / Laptop)
Opening `index.html` directly from a local folder (`file://`) blocks WebAssembly (`sql-wasm.wasm`) in most browsers. If you are testing on a computer, serve the repo root with a tiny local server:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

---

## Versioning and Releases

* **Repo Versioning:** Follows Semantic Versioning 2.0.0. Internal playtest builds use `mvp-*` pre-release tags (such as `mvp-6.2.0-c`) before resetting cleanly to `v1.0.0-alpha.1` -> `v1.0.0` for Season 1.
* **Data Schema Versioning:** Tracked independently via `schemaVersion` inside the database and regional plant data packs so save files migrate cleanly across updates.
