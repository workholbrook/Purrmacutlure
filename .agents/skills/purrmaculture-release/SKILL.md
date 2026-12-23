---
name: purrmaculture-release
description: Release checklist for Purrmacutlure — bumps ?v= cache-busters, verifies JS/inline syntax, zero em dashes, TD-04 esc() escaping, TD-05 inline onclick ratchet, opens a PR, runs smoke test, and tags pre-releases.
---

# Purrmaculture Release Runbook

Run from the repository root (`workholbrook/Purrmacutlure`).

## 1. Cache-Buster & Version Check
- Bump `?v=...` in `index.html` for every modified local `.css` / `.js` asset (e.g., `./ui-modals.js?v=620c2`).
- Update `APP_VERSION` in `index.html` when cutting a new release build.
- Confirm no duplicate `_2` or `(1)` files exist in the repo root.

## 2. Run Local Automated Checks
```bash
# 1. Zero em dashes across HTML/JS/CSS
! grep -rn "—" *.html *.js *.css

# 2. TD-04: esc() must escape single quotes in both index.html and ui-modals.js
grep -n "&#39;" index.html ui-modals.js

# 3. TD-05: inline onclick occurrences must not exceed baseline (109)
grep -ho "onclick=" index.html ui-modals.js | wc -l

# 4. Syntax check standalone JS files
for f in *.js; do node --check "$f"; done
```

## 3. Branch, PR, Merge & Smoke Test
- Create a branch from `main` (avoid mixing capitalized `Dev` and lowercase `dev`).
- Open a PR with `gh pr create` and confirm `.github/workflows/checks.yml` passes.
- Merge PR and delete the merged branch.
- Run a **60-second live smoke test** on https://workholbrook.github.io/Purrmacutlure/:
  1. App boots cleanly with no console errors.
  2. One core action executes and persists across hard refresh.
  3. Apostrophe-containing labels (e.g., `Miss Brenda's Porch`, `Hope's Birthday`) render and click safely.
- Create a GitHub Pre-Release tag (`mvp-...` or SemVer `1.0.0-alpha.N`) once verified.
- Update `docs/ROADMAP.md` (and note completion in the Google Drive tracker).
