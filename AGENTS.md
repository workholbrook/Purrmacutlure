# Purrmaculture — Agent Instructions

Cozy, mobile-first permaculture gardening and learning game (`workholbrook/Purrmacutlure` — keep this exact repo spelling in URLs). Zero-build static HTML5 web app hosted on GitHub Pages.

## Architecture & Database Invariants
- **5-file zero-build layout (target split in `TD-05`):**
  - `index.html` — core loop, SQLite (`sql.js`) engine, migrations, dual-store save bridge, tab rendering (currently ~3,258L; target split `<= 500L` per logic/UI module)
  - `styles.css` — mobile-first CSS, single-line top HUD, stoplight soil pills, high-contrast cards, `rem` text scaling
  - `ui-modals.js` — SVG sprite registry, Day-0 intro, unlock modals, Field Guides, Plant Library, Planned Releases, Day 14 telemetry modal
  - `spring-data.js` — pure Season 1 data pack (exempt from 500L cap; split by season)
  - `plants-midwest-6a.js` — pure Midwest Zone 6a botanical data pack, 47 species (exempt from 500L cap; split by region)
- **Relative, lowercase paths (`./...`)** so the same folder runs on GitHub Pages, Vercel/Cloudflare, itch.io HTML5 ZIP, and Capacitor.
- **SQLite is the single source of truth:**
  - 11 normalized 3NF tables; execute `PRAGMA foreign_keys = ON;` on every DB open/restore.
  - Wrap multi-table writes in `withTx(fn)` (ACID atomicity).
  - Always free prepared statements in `try...finally` (`qAll` / `qOne`).
  - Prefer `MAX(low, MIN(high, expr))` in SQL over unregistered JS helpers.
  - Run idempotent forward migrations using `app_meta.schema_version` (`"6.2c"`), never wiping player saves.
- **Dual-store persistence:** `saveDb()` snapshots SQLite bytes to IndexedDB (`Promise.race` 200 ms timeout) with `localStorage` Base64 fallback and volatile RAM guard (`memBytes`).
- **Asset decoupling:** Keep `data-sprite-key` hooks on inline SVGs so `.webp` art drops in cleanly (`US-4.27`/`US-4.28`).

## Cast, Tone & Accessibility Rules
- **Canonical 4 cats:**
  - Hope (black-and-white tuxedo, leader)
  - Dora (small tabby, explorer)
  - Treegle (grey-and-white tuxedo, builder)
  - Doc (brown mackerel tabby, botanist)
- **Plain-English copy with ZERO em dashes (`—`):** Never introduce em dashes in UI text, code comments, or player-facing copy.
- **Accessibility:** Maintain high button/card contrast, `rem` scaling for Large Text, reduced-motion guards, optional gentle haptics (default On), strictly single-line top HUD, and non-green empty bed slots.
- **Intrinsic learning:** Teach permaculture through playable cause-and-effect (e.g., cool-compost weed regrowth, mulch moisture retention, stoplight soil test), never quizzes.

## Security & Tech Debt Guardrails
- **`TD-04` (`esc()` escaping):** Both `index.html` and `ui-modals.js` `esc(str)` **must** escape `&`, `<`, `>`, `"`, and `'` (`&#39;`). Never remove single-quote escaping while inline JS string interpolation exists.
- **`TD-05` (CSP & Event Delegation ratchet):** Do **not** increase the inline `onclick=` count (baseline: `109` occurrences across `108` lines: `55` in `index.html`, `54` in `ui-modals.js`). Prefer `data-action` delegated listeners for new UI.
- **`TD-03` (Offline PWA):** Pending Laptop Block 1 — vendor `sql-wasm.js`/`sql-wasm.wasm` into `./vendor/` and add `sw.js` + `manifest.json`.

## Git, Cache-Busting & Playtesting Hygiene
- Bump `?v=...` query strings on any edited local `.css`/`.js` asset referenced in `index.html`.
- Work on a branch from `main`, open a PR, verify `checks.yml`, audit the diff for accidental `_2` / `(1)` duplicate files, merge, run a 60-second live smoke test on https://workholbrook.github.io/Purrmacutlure/, and delete the merged branch.
- Keep public tester docs (`README.md`, `PLAYTESTING.md`) clean and separate from internal dev SOPs/roadmaps (`docs/ROADMAP.md`).
- Day 14 telemetry (`US-10.2`) stays 100% client-side, local-only, and player-initiated (zero PII/background tracking).
