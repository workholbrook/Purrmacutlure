// Purr-maculture v6.2.0-c2a-spring-mvp - Story, Guides, Log Book, Daily Rhythm & Settings Modals
// BUG-11: Strictly hides unseen guides/unlocks in Log Book & guards locked reads; zero inline on*
(function () {
  "use strict";

  let ctx = null;
  let introStep = 0;
  let logTab = "log";

  function showIntroModal(force = false, stepIdx = 0) {
    if (!force && ctx.getFlag("splash_seen", "0") === "1") return;
    ctx.setModalReopen(null);
    const esc = ctx.esc;
    const cards = ctx.SPRING.introCards;
    introStep = Math.max(0, Math.min(cards.length - 1, stepIdx));
    const card = cards[introStep];
    const dotsHtml = cards.map((_, i) => `<span class="intro-dot ${i === introStep ? "active" : ""}"></span>`).join("");

    let innerHtml = "";
    if (card.isThemePicker) {
      innerHtml = `
        <div class="scene-banner">
          <div class="scene-art">${ctx.getSceneSvg(card.scene)}</div>
          <div>
            <span class="badge amber u-mb-4">${esc(card.badge)}</span>
            <div class="u-title-md">${esc(card.subtitle)}</div>
          </div>
        </div>
        <div class="theme-intro-wrap">${ctx.renderThemeSelector ? ctx.renderThemeSelector("intro") : ""}</div>
        <p class="u-body modal-intro-tight">${esc(card.body)}</p>
      `;
    } else if (card.isCrewGrid) {
      innerHtml = `<div class="intro-cat-grid">${ctx.SPRING.cats.map((c) => `
        <div class="intro-cat-card">
          <span class="sprite-box lg u-mx-auto">${ctx.getSpriteSvg(c.sprite_key)}</span>
          <div class="u-name-sm">${esc(c.name)} (${c.age_years}y)</div>
          <div class="card-sub">${esc(c.role_title)}</div>
        </div>
      `).join("")}</div>`;
    } else {
      innerHtml = `
        <div class="scene-banner">
          <div class="scene-art">${ctx.getSceneSvg(card.scene)}</div>
          <div>
            <span class="badge amber u-mb-4">${esc(card.badge)}</span>
            <div class="u-title-md">${esc(card.subtitle)}</div>
          </div>
        </div>
        <p class="u-body">${esc(card.body)}</p>
      `;
    }

    const isLast = introStep === cards.length - 1;
    const navHtml = `
      ${dotsHtml ? `<div class="intro-dots">${dotsHtml}</div>` : ""}
      <div class="u-nav-row">
        ${introStep > 0
          ? `<button class="act-btn secondary" data-action="step-intro" data-step="${introStep - 1}">Back</button>`
          : `<button class="act-btn secondary compact" data-action="finish-intro">Skip</button>`}
        ${isLast
          ? `<button class="act-btn primary u-flex-1" data-action="finish-intro">${esc(card.cta || "Start Day 1")}</button>`
          : `<button class="act-btn primary u-flex-1" data-action="step-intro" data-step="${introStep + 1}">Next</button>`}
      </div>
    `;
    ctx.openModal(card.title, innerHtml + navHtml, false);
  }

  function stepIntro(nextIdx) {
    showIntroModal(true, Number(nextIdx) || 0);
  }

  function finishIntro() {
    ctx.setFlag("splash_seen", "1");
    ctx.closeModal();
    ctx.switchTab("yard");
    ctx.selectCat("CAT_HOPE");
    ctx.saveDb();
    // US-1.9 guardrail: only fire cozy_start (chaining yard_day1_guide) when unseen
    if (ctx.getFlag("seen_overview_cozy_start", "0") !== "1" && ctx.openOverviewModal) {
      setTimeout(() => ctx.openOverviewModal("cozy_start", true, false), 60);
    }
  }

  // BUG-11: When requireUnlocked is true (e.g. Log Book click), locked entries cannot be opened
  function openUnlockModal(unlockId, markFirstTime = true, requireUnlocked = false) {
    const u = ctx.SPRING.unlockModals && ctx.SPRING.unlockModals[unlockId];
    if (!u) return false;
    const flagKey = "seen_unlock_" + unlockId;
    const seen = ctx.getFlag(flagKey, "0") === "1";
    if (requireUnlocked && !seen) return false;
    if (markFirstTime && seen) return false;
    if (!seen) {
      ctx.setFlag(flagKey, "1");
      ctx.saveDb();
    }

    ctx.setModalReopen(() => openUnlockModal(unlockId, false, false));
    const catRec = unlockId === "soil_test_npk"
      ? ctx.renderQuickCatBanner("CAT_DOC", "Doc saves energy running Paw Soil Tests!")
      : (unlockId === "planting_guilds" || unlockId === "harvest_chop_drop" || unlockId === "fence_swap")
      ? ctx.renderQuickCatBanner("CAT_DORA", "Dora saves energy planting, harvesting & scouting!")
      : "";

    const ctaHtml = unlockId === "skill_points"
      ? `<div class="u-stack-sm">
          <button class="act-btn primary u-full" data-action="open-skills-crew">Open Skills (Crew)</button>
          <button class="act-btn secondary u-full" data-action="close-modal">Got It</button>
        </div>`
      : `<button class="act-btn primary u-full" data-action="close-modal">Got It</button>`;

    ctx.openModal(u.title, `
      ${ctx.renderSpriteHeader(u.icon, "amber", u.badge || "Unlocked", u.title, "u-mb-10")}
      ${catRec}
      <div class="unlock-card-box"><strong>How It Works:</strong> ${ctx.esc(u.how_it_works)}</div>
      <div class="tip-banner u-block u-mb-10"><strong>What To Do Next:</strong> ${ctx.esc(u.what_to_do_next)}</div>
      ${ctaHtml}
    `);
    return true;
  }

  function openFieldGuide(guideId, markFirstTime = false, requireUnlocked = false) {
    const g = ctx.SPRING.fieldGuides && ctx.SPRING.fieldGuides[guideId];
    if (!g) return false;
    const flagKey = "guide_seen_" + guideId;
    const seen = ctx.getFlag(flagKey, "0") === "1";
    if (requireUnlocked && !seen) return false;
    if (markFirstTime && seen) return false;
    if (!seen) {
      ctx.setFlag(flagKey, "1");
      ctx.saveDb();
    }

    ctx.setModalReopen(() => openFieldGuide(guideId, false, false));
    const catRec = (guideId === "compost" || guideId === "cold_frame" || guideId === "biochar")
      ? ctx.renderQuickCatBanner("CAT_TREEGLE", "Treegle saves energy on building, compost & biochar!")
      : guideId === "plots_overview"
      ? ctx.renderQuickCatBanner("CAT_DOC", "Doc saves energy checking daily soil health!")
      : "";

    ctx.openModal(g.title, `
      ${ctx.renderSpriteHeader(g.icon, "green", g.bucket, g.summary, "u-mb-10")}
      ${catRec}
      <div class="tip-banner u-block"><strong>How It Works:</strong> ${ctx.esc(g.how_it_works)}</div>
      <div class="takeaway-box"><strong>Real-World Permaculture:</strong> ${ctx.esc(g.real_world)}</div>
      <button class="act-btn primary u-full" data-action="close-modal">Got It</button>
    `);
    return true;
  }

  function openFrostWatchModal() {
    ctx.setModalReopen(null);
    ctx.openModal("Early-Spring Frost Watch", `
      <div class="tip-banner u-block">
        <strong>Days 1 to 5 Outdoor Chill:</strong> Night air is still frosty outdoors, so warm crops like Tomatoes, Peppers, Beans, Corn, and Squash grow best starting on Spring Day 6.
      </div>
      <p class="u-note">
        <strong>What to do now:</strong> Use your <strong>Cold Frame</strong> for early warm starts, sort leftover weeds in outdoor beds, and plant cold-hardy helpers (<strong>Clover, Daikon, Peas, Kale</strong>).
      </p>
      <button class="act-btn primary u-full" data-action="close-modal">Back to Yard</button>
    `);
  }

  function openSleepModal(summary) {
    ctx.setModalReopen(null);
    const esc = ctx.esc;
    const scenes = ctx.SPRING.sleepScenes;
    const scene = scenes[(summary.curTotalDay - 1) % scenes.length] || scenes[0];
    const pills = summary.highlights.length
      ? summary.highlights.map((h) => `<span class="badge green">${esc(h)}</span>`).join(" ")
      : `<span class="badge neutral">Restful Yard Day</span>`;

    ctx.openModal(`Goodnight! End of ${summary.curSeason} Day ${summary.curDay}`, `
      <div class="scene-banner night">
        <div class="scene-art">${ctx.getSceneSvg(scene.id)}</div>
        <div>
          <div class="u-title-md">${esc(scene.title)}</div>
          <div class="u-scene-sub">${esc(scene.msg)}</div>
        </div>
      </div>
      <div class="u-mb-10">
        <div class="card-sub u-note-bold u-mb-4">Today's Highlights</div>
        <div class="u-chip-row">${pills}</div>
      </div>
      <button class="act-btn primary u-full" data-action="confirm-morning">Next Morning: Start ${esc(summary.nextSeason)} Day ${summary.nextDay}</button>
    `, false);
  }

  function openMorningBriefingModal(recapNotes = []) {
    ctx.setModalReopen(() => openMorningBriefingModal(recapNotes));
    const esc = ctx.esc;
    const day = ctx.getIntFlag("day", 1);
    const season = ctx.getFlag("season", "Spring");
    const feederDone = ctx.getFlag("feeder_checked_today", "0") === "1";
    const beat = (season === "Spring" && ctx.SPRING.dayBeats[day]) || {
      title: `${season} Day ${day}`, tip: "Check the Bird Feeder, test soil with Doc, and tend your growing guilds."
    };
    const hopeQuickBar = !feederDone ? ctx.renderQuickCatBanner("CAT_HOPE", "Hope saves energy checking the Bird Feeder!") : "";
    const birdKey = ctx.getBirdSpriteKey
      ? ctx.getBirdSpriteKey(ctx.getFlag("weather_bird", "") || ctx.getFlag("weather_key", ""))
      : "bird_chickadee";
    const birdIcon = `<span class="bird-icon-inline">${ctx.getSpriteSvg(birdKey)}</span>`;
    const wxBlock = feederDone
      ? `<div class="tip-banner weather-banner-row">${birdIcon}<span><strong>Today's Weather:</strong> ${esc(ctx.getFlag("weather_headline", ""))} (Sun ${esc(ctx.getFlag("weather_sun", "7"))}h, Rain +${esc(ctx.getFlag("weather_rain", "0"))}%)</span></div>`
      : `<div class="card priority-spotlight u-mb-8"><div class="card-head"><div class="u-media-row-tight"><span class="sprite-box">${ctx.getSpriteSvg(birdKey)}</span><div><strong>East Porch Bird Feeder</strong><div class="card-sub">Check morning weather before heading out.</div></div></div><button class="act-btn primary compact pulse-target" data-action="check-feeder-morning">Check Feeder (${ctx.calcCost(1, "plan")}⚡)</button></div></div>`;
    const allNotes = [...recapNotes, ...ctx.collectMorningGardenAlerts()];
    const alertHtml = allNotes.length
      ? `<div class="u-mb-10"><div class="card-sub u-note-bold u-mb-4">Garden Alerts</div><ul class="u-alert-list">${allNotes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul></div>`
      : "";

    ctx.openModal(`Good Morning! ${season} Day ${day}`, `
      <p class="u-title-md u-mb-4">${esc(beat.title)}</p>
      <p class="card-sub u-mb-8">${esc(beat.tip)}</p>
      ${hopeQuickBar}${wxBlock}${alertHtml}
      <button class="act-btn primary u-full" data-action="finish-morning">Start ${esc(season)} Day ${day}</button>
    `, false);
  }

  function openDecisionResultModal(gate, choice, deltas) {
    ctx.setModalReopen(null);
    const esc = ctx.esc;
    const day = ctx.getIntFlag("day", 1);
    const cat = ctx.SPRING.cats.find((c) => c.cat_id === gate.speaker_cat_id) || ctx.SPRING.cats[0];
    const isOptimal = gate.best_choice_id === choice.choice_id;
    const takeaway = gate.is_learning_fork ? (isOptimal ? gate.takeaway_optimal : gate.takeaway_tradeoff) : "";
    const deltaHtml = deltas.length
      ? `<div class="u-chip-row u-mb-8">${deltas.map((d) => `<span class="badge ${d.tone || "green"}">${esc(d.text)}</span>`).join("")}</div>`
      : "";

    ctx.openModal(gate.title, `
      ${ctx.renderSpriteHeader(cat.sprite_key, isOptimal ? "green" : "amber", isOptimal ? "Best Practice" : "Trade-Off Choice", choice.label, "u-mb-8")}
      <p class="u-note">${esc(choice.outcome)}</p>
      ${deltaHtml}
      ${takeaway ? `<div class="takeaway-box ${isOptimal ? "" : "tradeoff"}"><strong>Takeaway:</strong> ${esc(takeaway)}</div>` : ""}
      <button class="act-btn primary u-full u-mt-6" data-action="close-modal">Continue Day ${day}</button>
    `, false);
  }

  function openDay14PlaytestModal() {
    ctx.setModalReopen(null);
    const esc = ctx.esc;
    const email = ctx.PLAYTEST_EMAIL || "work.holbrook@gmail.com";
    const nbUrl = ctx.PLAYTEST_NOTEBOOK_URL || "";
    const subject = encodeURIComponent(`Purrmaculture ${ctx.APP_VERSION} Spring Playtest Telemetry`);
    const body = encodeURIComponent(
      "Hi!\n\nI just finished the 14-day Spring Season 1 playtest of Purrmaculture (" + ctx.APP_VERSION + ").\n" +
      "Reminder: Please attach the downloaded .json telemetry file from your Downloads folder before sending!\n\n" +
      "Quick Feedback:\n1. Where did you pause or feel confused?\n\n2. What felt most fun or satisfying?\n\n3. Any bugs or layout issues (Phone/Desktop)?\n"
    );
    const mailtoHref = `mailto:${email}?subject=${subject}&body=${body}`;

    ctx.openModal("Spring Season 1 Complete!", `
      <div class="scene-banner">
        <div class="scene-art">${ctx.getSceneSvg("intro_yard")}</div>
        <div><span class="badge amber u-mb-4">14-Day Spring Playtest</span><div class="u-title-md">Thank you for playing Purrmaculture!</div></div>
      </div>
      <p class="u-note">Your Spring run helps us polish Season 1 for our upcoming public itch.io release. Send your run data in two quick taps:</p>
      <div class="playtest-step-box">
        <div class="u-name-sm u-mb-4">Step 1: Download Your Telemetry File</div>
        <div class="card-sub u-mb-8">Saves your Spring run file (<code>.json</code>) straight to your Downloads folder.</div>
        <button class="act-btn primary u-full" data-action="export-telemetry" data-day14="1">Download Telemetry File (.json)</button>
      </div>
      <div class="playtest-step-box">
        <div class="u-name-sm u-mb-4">Step 2: Email File &amp; Quick Notes</div>
        <div class="card-sub u-mb-8">Opens a pre-filled email to <strong>${esc(email)}</strong>. Remember to attach the <code>.json</code> file you just downloaded!</div>
        <a class="act-btn secondary u-full" href="${mailtoHref}">Email Feedback to ${esc(email)}</a>
      </div>
      ${nbUrl ? `<div class="tip-banner u-block u-mb-10"><strong>Secondary Option (Gemini Notebook):</strong> Ask questions or share notes in the Playtester Companion Notebook.<div class="u-mt-6"><a class="act-btn secondary compact" href="${esc(nbUrl)}" target="_blank" rel="noopener noreferrer">Open Playtester Companion Notebook</a></div></div>` : ""}
      <button class="act-btn primary u-full" data-action="close-modal">Continue Into Summer</button>
    `);
  }

  function renderMilestoneList(milestones) {
    return (milestones || []).map((m) => `
      <div class="seed-option">
        <div class="u-mb-4"><span class="badge green">${ctx.esc(m.tag)}</span></div>
        <div class="u-name-sm">${ctx.esc(m.title)}</div>
        <div class="card-sub u-edu-note">${ctx.esc(m.detail)}</div>
      </div>
    `).join("");
  }

  function openPlannedReleases() {
    ctx.setModalReopen(null);
    const pr = ctx.SPRING.plannedReleases;
    const roadmapUrl = ctx.ROADMAP_WEBSITE_URL || "";
    const hubBlock = roadmapUrl
      ? `<a class="act-btn primary u-full" href="${ctx.esc(roadmapUrl)}" target="_blank" rel="noopener noreferrer">Visit Purrmaculture Roadmap &amp; Links</a>`
      : `<div class="tip-banner u-block"><strong>Companion Roadmap Website:</strong> Coming soon! Check back here as we launch our public hub.</div>`;

    ctx.openModal("Planned Releases & Roadmap", `
      <div class="takeaway-box u-mt-0"><strong>${ctx.esc(pr.nextReleaseTitle)}</strong><br>${ctx.esc(pr.nextReleaseSummary)}</div>
      ${renderMilestoneList(pr.milestones)}${hubBlock}
      <p class="card-sub u-mt-8">Feature suggested by playtester ${ctx.esc(pr.suggestedBy)}.</p>
    `);
  }

  // BUG-11: Build ONLY unlocked guides, overviews & unlocks for Log Book -> Guides (zero locked spoilers)
  function buildUnlockedGuidesHtml() {
    const esc = ctx.esc;
    const overviewHtml = ctx.buildUnlockedOverviewsHtml ? ctx.buildUnlockedOverviewsHtml() : "";
    const unlockedUnlocks = Object.values(ctx.SPRING.unlockModals || {})
      .filter((u) => ctx.getFlag("seen_unlock_" + u.id, "0") === "1");
    const unlockedGuides = Object.values(ctx.SPRING.fieldGuides || {})
      .filter((g) => ctx.getFlag("guide_seen_" + g.id, "0") === "1");

    if (!overviewHtml && !unlockedUnlocks.length && !unlockedGuides.length) {
      return `
        <div class="tip-banner u-block">
          <strong>No guides unlocked yet!</strong> Keep exploring the Yard, building stations, planting beds, and running Doc's Soil Tests to unlock Field Guides here.
        </div>
      `;
    }

    const row = (icon, title, sub, action, attrName, id) => `
      <div class="seed-option ideal">
        <div class="card-head">
          <div class="u-media-row-tight">
            <span class="sprite-box">${ctx.getSpriteSvg(icon)}</span>
            <div><strong>${esc(title)}</strong><div class="card-sub">${esc(sub)}</div></div>
          </div>
          <button class="act-btn secondary compact" data-action="${action}" ${attrName}="${esc(id)}" data-require-unlocked="1">Read</button>
        </div>
      </div>
    `;

    let out = overviewHtml;
    if (unlockedUnlocks.length) {
      out += `<div class="card-sub u-section-hdr">Mechanic Quick Guides</div>` +
        unlockedUnlocks.map((u) => row(u.icon, u.title, u.badge || "Mechanic Guide", "open-unlock-modal", "data-unlock-id", u.id)).join("");
    }
    if (unlockedGuides.length) {
      out += `<div class="card-sub u-section-hdr">Station &amp; Permaculture Field Guides</div>` +
        unlockedGuides.map((g) => row(g.icon, g.title, g.bucket, "open-field-guide", "data-guide-id", g.id)).join("");
    }
    return out;
  }

  function openLogBook(tab = logTab) {
    ctx.setModalReopen(null);
    logTab = tab || "log";
    const esc = ctx.esc;
    const tabsHtml = `
      <div class="filter-row">
        <button class="filter-pill ${logTab === "log" ? "active" : ""}" data-action="open-log-book" data-tab="log">Activity Log</button>
        <button class="filter-pill ${logTab === "guides" ? "active" : ""}" data-action="open-log-book" data-tab="guides">Field Guides</button>
        <button class="filter-pill ${logTab === "releases" ? "active" : ""}" data-action="open-log-book" data-tab="releases">Planned Releases</button>
      </div>
    `;
    let contentHtml = "";
    if (logTab === "guides") {
      contentHtml = buildUnlockedGuidesHtml();
    } else if (logTab === "releases") {
      const pr = ctx.SPRING.plannedReleases;
      contentHtml = `
        <div class="takeaway-box u-mt-0"><strong>${esc(pr.nextReleaseTitle)}</strong><br>${esc(pr.nextReleaseSummary)}</div>
        ${renderMilestoneList(pr.milestones)}
        <p class="card-sub">Suggested by playtester ${esc(pr.suggestedBy)}.</p>
      `;
    } else {
      const entries = ctx.qAll("SELECT * FROM log_entries ORDER BY id DESC LIMIT 40");
      contentHtml = entries.length
        ? entries.map((e) => `
            <div class="log-entry-row">
              <div class="log-entry-meta"><span class="badge neutral">${esc(e.category)}</span><span>${esc(e.season)} D${e.day}</span></div>
              <div class="u-name-sm">${esc(e.title)}</div>
              <div class="card-sub">${esc(e.body)}</div>
            </div>
          `).join("")
        : `<p class="card-sub">No log entries yet.</p>`;
    }
    ctx.openModal("Backyard Log Book", tabsHtml + contentHtml);
  }

  function openSettings() {
    ctx.setModalReopen(null);
    const packCheck = ctx.H.validateRegionPack(ctx.PLANT_PACK);
    const largeTextOn = ctx.getFlag("large_text_enabled", "0") === "1";
    const hapticsOn = ctx.getFlag("haptics_enabled", "1") !== "0";
    const wxFxOn = ctx.getFlag("weather_fx_enabled", "1") !== "0";
    const themeBlock = ctx.renderThemeSelector
      ? `<div class="u-mb-8"><div class="settings-group-label">Display Theme</div>${ctx.renderThemeSelector("settings")}</div>`
      : "";
    ctx.openModal("Settings & Accessibility", `
      <p class="u-note">
        <strong>Version:</strong> ${ctx.esc(ctx.APP_VERSION)} &middot; <strong>Schema:</strong> ${ctx.esc(ctx.SCHEMA_VERSION)}<br>
        <strong>Storage:</strong> ${ctx.esc(ctx.getStorageMode())} &middot; <strong>Species:</strong> ${packCheck.speciesCount} (${packCheck.valid ? "Valid" : "Check"})
      </p>
      ${themeBlock}
      <div class="u-stack">
        <button class="act-btn ${largeTextOn ? "selected" : "secondary"}" data-action="toggle-large-text">Large Text: ${largeTextOn ? "On" : "Off"}</button>
        <button class="act-btn ${hapticsOn ? "selected" : "secondary"}" data-action="toggle-haptics">Haptic Vibration: ${hapticsOn ? "On" : "Off"}</button>
        <button class="act-btn ${wxFxOn ? "selected" : "secondary"}" data-action="toggle-weather-fx">Weather Effects: ${wxFxOn ? "On" : "Off"}</button>
        <button class="act-btn secondary" data-action="open-planned-releases">Planned Releases &amp; Roadmap</button>
        <button class="act-btn secondary" data-action="replay-intro">Replay Intro</button>
        ${ctx.ENABLE_PLAYTEST_MODAL
          ? `<button class="act-btn primary" data-action="open-day14-playtest">Send Playtest Feedback &amp; Telemetry</button>`
          : `<button class="act-btn primary" data-action="export-telemetry" data-day14="0">Download Telemetry JSON</button>`}
        <button class="act-btn warn" data-action="reset-save">Reset Save (Fresh Day 1)</button>
      </div>
      ${ctx.renderQaDrawerHtml ? ctx.renderQaDrawerHtml() : ""}
      <p class="card-sub u-mt-10">Original permaculture skill principles inspired by ecological gardening practice. Built for cross-session play.</p>
      <div class="privacy-link-row"><a class="privacy-link-subtle" href="./privacy.html" target="_blank" rel="noopener noreferrer">Privacy Policy</a></div>
    `);
  }

  window.PURR_UI_STORY = {
    init(c) { ctx = c; },
    showIntroModal, stepIntro, finishIntro, openUnlockModal, openFieldGuide,
    openFrostWatchModal, openSleepModal, openMorningBriefingModal, openDecisionResultModal,
    openDay14PlaytestModal, openPlannedReleases, openLogBook, buildUnlockedGuidesHtml, openSettings
  };
})();
