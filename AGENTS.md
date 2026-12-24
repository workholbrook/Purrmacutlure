# Purrmaculture — Agent Instructions & Guiding Architecture

Cozy, mobile-first permaculture gardening and learning game (`workholbrook/Purrmacutlure` — keep this exact repo spelling in URLs). Zero-build static HTML5 web app evolving from a 5-file MVP toward a **CSP-strict, modular, downloadable offline game** (PWA, itch.io HTML5 ZIP, and future Capacitor APK/AAB).

---

## 1. Guiding Architectural Principles

- **Zero build step & maximum portability:** Vanilla HTML, CSS, and JavaScript with **strictly relative, lowercase paths (`./...`)**. Every file must run identically from GitHub Pages, Vercel/Cloudflare Pages, an installable offline PWA, an itch.io HTML5 ZIP (`index.html` at exact root), and a Capacitor wrapper.
- **No `COOP`/`COEP` dependency:** Never require `SharedArrayBuffer`, `OPFS`, or special cross-origin isolation headers — they break itch.io iframes and standard mobile WebViews.
- **Classic ordered `<script>` + namespace DI (`window.PURR_*`):** Keep the repo's established `window.PURR_*` + `init(ctx)` pattern rather than introducing a bundler. Every module declares explicit dependencies and receives shared state/helpers via `init(ctx)`.
- **Single-responsibility `<= 500`-line cap:** All HTML, logic JS, UI JS, and CSS files must target `<= 500` lines. Pure declarative data packs (seasonal story packs, regional plant catalogs) are exempt from the 500-line cap and split instead by **season** or **climate region**.
- **Headless simulation separation:** Keep ecological math, pacing, XP/skill calculations, and weather logic free of DOM calls so Node-based soak tests (`1,000+` simulated days) run without a browser.
- **SQLite is the single source of truth:** Never keep parallel JS game state that can drift from SQLite.

---

## 2. Target Modular Architecture (Replacing the 5-File MVP)

Current state on `main` (`v6.2.0-c1`): `index.html` (~3,258L with 1 inline `<script>` block), `ui-modals.js` (~1,159L), `styles.css` (~775L), plus pure data packs `spring-data.js` (~1,133L) and `plants-midwest-6a.js` (~1,395L).

Move incrementally toward this layout (each logic/UI/CSS file `<= 500L`):

| Path | Responsibility | Notes |
| :--- | :--- | :--- |
| `index.html` | Pure HTML shell (~60–100L), CSP `<meta>`, `manifest.json` link, ordered `<script>` tags | Root-level for Pages, itch.io ZIP, Capacitor; zero inline JS/CSS |
| `manifest.json`, `sw.js` | Web App Manifest + Network-First Service Worker (`cache: 'no-cache'`) | Root-level; `CACHE_NAME` keyed to `APP_VERSION`, precaches full offline shell |
| `vendor/` | Local `sql-wasm.js` & `sql-wasm.wasm` (`TD-03`) | Zero runtime CDN dependency (`locateFile: (f) => "./vendor/" + f`) |
| `assets/scenes/`, `assets/sprites/` | Compressed `.webp` art (`US-4.27`, `US-4.28`) | Precached by `sw.js`; paired with inline SVG fallbacks |
| `css/base.css`, `css/components.css` | Split from `styles.css` (775L): tokens, Light/Dark themes, `rem` scaling, HUD / cards, modals, toasts | Replaces all inline `style=` attributes & `.style.` mutations |
| `js/dom-utils.js` | **Single** shared `esc()`, formatting, haptics, toasts, modal shell, delegated `data-action` bus | Eliminates twin `esc()` definitions in `index.html` & `ui-modals.js` |
| `js/storage.js` | Dual-store persistence (`IndexedDB` 200 ms `Promise.race` + `localStorage` Base64 + RAM guard) & telemetry export | Keeps saves portable for future export/import across devices |
| `js/db.js` | `sql.js` init, `execSql`/`qAll`/`qOne`/`withTx`, 3NF schema, idempotent `schema_version` migrations, seeding | Must run `PRAGMA foreign_keys = ON;` on every DB open/restore |
| `js/sim-engine.js` | Pure math: stamina, XP/skill curves, soil stoplight tiers, plot crowding, weather, overnight ticks | **Zero DOM** — directly testable in headless Node soak runs |
| `js/actions-*.js` | Split domain actions (`yard`, `plots`, `daily-cycle` / decision gates / story) | Wrap multi-table mutations in `withTx()`; trigger `saveDb()` cleanly |
| `js/ui-sprites.js` | `renderSprite(key, size)` registry with `data-sprite-key` hooks & SVG/`.webp` fallback | Lets art drop in without touching layout or sim code |
| `js/ui-tabs.js` | Tab renderers (Yard, Plots, Stash, Crew) & guided spotlight/walkthrough helpers | Read-only view layer over SQLite queries |
| `js/ui-modals.js`, `js/ui-guides.js` | Split modals: Day-0 intro, unlock/overview modals, Seed Picker, Plant Actions vs. Field Guides, Library, Almanac, Settings | Use Rule-of-3 lookup tables & shared card/header renderers |
| `js/boot.js` | Wire `init(ctx)`, register `data-action` handlers, register `sw.js`, boot app | Loaded last; replaces inline boot script |
| `data/` *(or root until moved)* | Pure data packs: `plants-midwest-6a.js` (+ future `plant-engine.js` per `TD-07`), `spring-data.js`, future `summer-data.js`, `autumn-data.js`, `winter-data.js` | Exempt from 500L cap; split by season/region |

*(Keep filenames lowercase and update `index.html`, `?v=...` cache-busters, and `sw.js` `APP_SHELL` in the **same PR** whenever adding, moving, or renaming a file.)*

---

## 3. CSP Safety Architecture & Ratchets

No CSP `<meta>` tag is live yet. Roll it out in **two stages** so nothing breaks mid-migration:

### Measured Baseline Ratchets (Dec 23, 2026)
**Never increase these counts in new code.** All new UI and edits must trend toward `0`:
- Inline `onclick=` occurrences: **`109`** across 108 lines (`55` in `index.html`, `54` in `ui-modals.js`) → target **`0`**
- Inline `style="` attributes: **`124`** (`23` in `index.html`, `101` in `ui-modals.js`) → target **`0`**
- JS `.style.` mutations: **`1`** (`index.html:309`, `modal-close-btn.style.display`) → target **`0`**
- Inline `<script>` blocks: **`1`** (`index.html` lines 32–3258) → target **`0`**

### Mandatory Rules for All New/Edited Code
- **Event delegation:** Use `data-action="<name>"` plus `data-*` attributes routed through a single delegated click/change listener (`ACTION_HANDLERS` / `PURR_UI.registerActions`). **Zero** new `onclick=` / `onchange=` attributes.
- **Zero new inline styles:** Use CSS classes, `hidden`, or `data-*` state attributes (e.g., `data-state`, `data-weather`, `data-stage`) — **zero** new `style=` attributes or `.style.` mutations.
- **Output escaping (`TD-04`):** `esc(str)` **must** escape `&`, `<`, `>`, `"`, and `'` (`&#39;`). Never bypass `esc()` when interpolating strings into HTML templates.
- **Avoid `eval` / `new Function` / string `setTimeout`:** Forbidden under strict CSP.

### Stage 1 — Transitional CSP *(once `onclick=` → `data-action` and inline `<script>` extracted)*
```text
default-src 'self'; script-src 'self' 'wasm-unsafe-eval' https://cdnjs.cloudflare.com; script-src-attr 'none'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; connect-src 'self' https://cdnjs.cloudflare.com; worker-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self';
```

### Stage 2 — Strict Target CSP *(after `./vendor/` `sql-wasm` + removing inline `style=` / `.style.`)*
```text
default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; script-src-attr 'none'; style-src 'self'; img-src 'self' blob: data:; connect-src 'self'; worker-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self';
```

*(Framing note: Do **not** restrict `frame-ancestors` in a way that blocks itch.io embeds; also note `<meta>` CSP ignores `frame-ancestors` — configure it via host headers only if needed.)*

---

## 4. Downloadable Offline Game Targets

Every architectural choice should keep all four distribution targets working from the **same static folder**:

1. **Static HTTPS Web** (GitHub Pages today; optional Vercel/Cloudflare Preview URLs in `US-11.3`).
2. **Installable Offline PWA (`US-11.1`, `TD-03`):**
   - Vendor `sql-wasm.js` + `sql-wasm.wasm` into `./vendor/` (zero CDN dependency on cold start).
   - Add `manifest.json` (`display: "standalone"` / `"fullscreen"`), icons, and safe-area CSS (`viewport-fit=cover`, `env(safe-area-inset-*)`).
   - Use Network-First `sw.js` (`cache: 'no-cache'`) keyed to `APP_VERSION`, deleting stale caches on `activate` and serving cached shell offline.
3. **itch.io HTML5 ZIP (`US-11.4`):**
   - Package only runtime files with `index.html` at the **exact top-level root** of the ZIP (exclude `.git/`, `.github/`, `.agents/`, `docs/`, `AGENTS.md`).
   - Zero absolute `/...` paths and zero external runtime requests.
4. **Future Native Wrap (Capacitor APK/AAB / Desktop):**
   - Reuse the exact same offline static folder, keep signing `.keystore` backed up outside Git, and never assume browser-only APIs exist without graceful fallbacks (e.g., `navigator.vibrate`, `IndexedDB` timeout, `localStorage` `SecurityError` guard).

### Save & Data Scaling Invariants
- 11+ normalized 3NF SQLite tables; execute `PRAGMA foreign_keys = ON;` on every DB open/restore and `quick_check` / `foreign_key_check` after migrations.
- Wrap multi-table mutations in `withTx(fn)` (ACID atomicity) and always call `stmt.free()` in `try...finally` (`qAll` / `qOne`).
- Use standard SQL `MAX(low, MIN(high, expr))` instead of unregistered JS helpers so exported `.sqlite` files stay portable.
- Gate schema changes via `app_meta.schema_version` (`"6.2c"`) using idempotent forward migrations — never wipe player saves.
- Run `EXPLAIN QUERY PLAN` audits before adding multi-season rollups (`TD-07`).

---

## 5. Recommended Incremental Migration Order

Keep each PR small, reversible, and green in CI (never combine big splits with gameplay changes):

1. **Slice 1 — Foundations:** Extract `js/dom-utils.js` (single `esc()`, `data-action` bus, replace the 1 `.style.` mutation at `index.html:309`).
2. **Slice 2 — Event & Style Cleanup:** Convert all `109` inline `onclick=` → `data-action` and all `124` inline `style=` → CSS classes in `css/`.
3. **Slice 3 — Module Split (`TD-05`):** Extract `index.html`'s inline `<script>` into the `<= 500L` `js/` modules above and split `styles.css`. Enable **Stage 1 Transitional CSP**.
4. **Slice 4 — Offline Engine (`TD-03` / `US-11.1`):** Vendor `sql-wasm` into `./vendor/`, add `manifest.json` + `sw.js`, verify Airplane Mode cold-start, and enable **Stage 2 Strict Target CSP**.
5. **Slice 5 — CI & Packaging (`TD-06` / `US-11.4`):** Tighten `.github/workflows/checks.yml` ratchets to `0`, add ESLint + headless SQLite migration & 1,000-day soak tests, and add an itch.io ZIP packaging script/checklist.

---

## 6. Cast, Tone, Accessibility & Workflow Hygiene

- **Canonical 4 cats:** Hope (black-and-white tuxedo, leader), Dora (small tabby, explorer), Treegle (grey-and-white tuxedo, builder), Doc (brown mackerel tabby, botanist).
- **Plain-English copy with ZERO em dashes (`—`):** Never introduce em dashes in UI text, code comments, or player-facing copy.
- **Intrinsic learning:** Teach permaculture through playable cause-and-effect (e.g., cool-compost weed regrowth, mulch water retention, stoplight soil tests), never pop-up quizzes.
- **Accessibility:** High contrast, `rem` scaling (Large Text), reduced-motion guards, optional gentle haptics (default On), strictly single-line top HUD, non-green empty bed slots.
- **Privacy-by-design:** Day 14 telemetry (`US-10.2`) stays 100% client-side, local-only, and player-initiated (zero cookies, zero background tracking, zero PII).
- **Plant research & automation scope:** PM-side plant research automation is retired. Canonical plant library research and curation live upstream in `workholbrook/My-Garden-Tracker` (GT). Keep PM Antigravity runs limited to game code, QA, and importing compiled, gamified GT regional packs.
- **Git & releases:** Branch from `main`, open a PR, verify `checks.yml`, audit diff for accidental `_2` / `(1)` duplicates, bump `?v=...` (and `sw.js` once added), merge, run a 60-second live smoke test on https://workholbrook.github.io/Purrmacutlure/, and delete the merged branch. Keep public tester docs (`README.md`, `PLAYTESTING.md`) separate from internal dev docs (`docs/ROADMAP.md`, `AGENTS.md`).
