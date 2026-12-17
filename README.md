# Purrmaculture

Purrmaculture is a cozy permaculture simulation and learning game set in a Midwest backyard with four cats: Hope, Doc, Treegle, and Dora. Players care for garden beds, build plant guilds, manage soil and water, and learn permaculture principles through hands-on play.

**Current Baseline:** `v6.2.0-b-spring-mvp` (Schema `6.2b`, 5-file modular architecture)[cite: 9]

## How to Play and Test (GitHub Pages)

The easiest way to play and test Purrmaculture is through the live GitHub Pages link:

1. Open the live GitHub Pages URL for this repository in your mobile or desktop browser.
2. Play through the opening flow, yard actions, and garden beds. Your progress saves automatically in your browser (`IndexedDB` and `localStorage`) so refreshing or closing the tab keeps your run[cite: 9].
3. To start over fresh, use the reset option in the game's settings.

### Local Testing Note (For Computers)

Purrmaculture is a static web app with no build step required. If you test on a computer, avoid opening `index.html` directly from your file manager (`file://` address), because browser security rules can block WebAssembly (`sql-wasm.wasm`) and offline features[cite: 7, 9]. Instead, run a small local web server in the project folder and open the `http://localhost` address shown in your terminal[cite: 7].

## Project File Layout

* `index.html` - Core game loop, in-browser SQLite engine, save persistence, and screen layout[cite: 9].
* `styles.css` - Layout, weather visual tints, modal styling, and mobile spacing[cite: 9].
* `ui-modals.js` - Modals, guides, Plant Library, and visual helpers[cite: 9].
* `spring-data.js` - Spring season data, skill trees, visitors, and story choices[cite: 9].
* `plants-midwest-6a.js` - Midwest Zone 6a plant catalog, tags, and soil rules[cite: 9].
* `PLAYTESTING.md` - Two-track guide for playtesters (quick start and step-by-step walkthrough).

## Want to Playtest?

We welcome playtesters with any level of gardening or gaming experience. See [PLAYTESTING.md](PLAYTESTING.md) for quick-start links, step-by-step instructions, how to export and email your Day 14 telemetry file, and how to use the Playtester Gemini Notebook[cite: 5].