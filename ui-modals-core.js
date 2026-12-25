// Purr-maculture v6.2.0-c2a-spring-mvp - Core Modal Shell, Toasts, A11y & Out-of-Energy UI
// Zero em dashes, zero en dashes, zero inline on* attributes, zero inline style mutations
(function () {
  "use strict";

  let ctx = null;
  let currentModalReopen = null;
  let modalOnClose = null;
  let pendingEnergyResume = null;
  let pendingUnlockId = "";

  function setModalReopen(fn) {
    currentModalReopen = typeof fn === "function" ? fn : null;
  }

  function setModalOnClose(fn) {
    modalOnClose = typeof fn === "function" ? fn : null;
  }

  function clearModalReopen() {
    currentModalReopen = null;
    pendingEnergyResume = null;
  }

  function getModalReopen() {
    return currentModalReopen;
  }

  // US-4.7 & US-4.39: Compact, capped toast stack (max 2 visible, bottom viewport over dock)
  function showToast(msg, kind = "ok", durationMs = 3400) {
    const layer = document.getElementById("toast-layer");
    if (!layer) return;
    const existing = Array.from(layer.children);
    while (existing.length >= 2) {
      const drop = existing.find((el) => !el.classList.contains("error")) || existing[0];
      if (drop && drop.parentNode) drop.remove();
      existing.splice(existing.indexOf(drop), 1);
    }
    const div = document.createElement("div");
    div.className = "toast-item" + (kind === "warn" ? " warn" : kind === "error" ? " error" : "");
    div.innerHTML = `<span>${ctx.esc(msg)}</span><button class="toast-dismiss" data-action="dismiss-toast" aria-label="Close">&#x2715;</button>`;
    layer.appendChild(div);
    setTimeout(() => { if (div.parentNode) div.remove(); }, kind === "error" ? Math.max(durationMs, 4800) : durationMs);
  }

  function isModalOpen() {
    const el = document.getElementById("center-modal");
    return !!(el && el.classList.contains("open"));
  }

  function openModal(title, htmlBody, allowClose = true) {
    if (ctx && ctx.isSpotlightActive && ctx.isSpotlightActive() && ctx.closeSpotlightTour) {
      ctx.closeSpotlightTour(true, false);
    }
    modalOnClose = null;
    const titleEl = document.getElementById("modal-title");
    const bodyEl = document.getElementById("modal-body");
    const closeBtn = document.getElementById("modal-close-btn");
    const modal = document.getElementById("center-modal");
    if (!titleEl || !bodyEl || !closeBtn || !modal) return;
    titleEl.textContent = title;
    bodyEl.innerHTML = htmlBody;
    bodyEl.scrollTop = 0;
    closeBtn.classList.toggle("is-hidden", !allowClose);
    modal.classList.add("open");
    document.body.classList.add("modal-open");
  }

  // Guardrail #2: dequeue pendingUnlockId & modalOnClose before invoking so closeModal() never loops
  function enqueueUnlockModal(unlockId) {
    if (!unlockId || !ctx) return false;
    const flagKey = "seen_unlock_" + unlockId;
    if (ctx.getFlag(flagKey, "0") === "1") return false;
    if (isModalOpen()) {
      pendingUnlockId = unlockId;
      return false;
    }
    return ctx.openUnlockModal ? ctx.openUnlockModal(unlockId, true, false) : false;
  }

  function closeModal() {
    const modal = document.getElementById("center-modal");
    if (modal) modal.classList.remove("open");
    document.body.classList.remove("modal-open");
    clearModalReopen();
    const onClose = modalOnClose;
    modalOnClose = null;
    if (pendingUnlockId) {
      const nextId = pendingUnlockId;
      pendingUnlockId = "";
      if (ctx && ctx.getFlag("seen_unlock_" + nextId, "0") !== "1" && ctx.openUnlockModal) {
        ctx.openUnlockModal(nextId, true, false);
      }
    }
    if (!isModalOpen() && typeof onClose === "function") {
      onClose();
    }
  }

  function triggerHaptic(pattern = 14) {
    try {
      if (!ctx || !ctx.getDb || !ctx.getDb() || ctx.getFlag("haptics_enabled", "1") === "0") return;
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate(pattern);
      }
    } catch (_) {}
  }

  function getThemeMode() {
    const raw = (ctx && ctx.getDb && ctx.getDb())
      ? ctx.getFlag("theme_mode", "system")
      : (typeof window !== "undefined" && window.PURR_THEME ? window.PURR_THEME.readStored() : "system");
    return (raw === "light" || raw === "dark" || raw === "system") ? raw : "system";
  }

  function applyThemePref(modeOverride) {
    const mode = (modeOverride === "light" || modeOverride === "dark" || modeOverride === "system")
      ? modeOverride
      : getThemeMode();
    if (typeof window !== "undefined" && window.PURR_THEME) {
      window.PURR_THEME.applyTheme(mode);
    } else if (typeof document !== "undefined" && document.documentElement) {
      let dark = false;
      try {
        dark = mode === "dark" || (mode === "system" && typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
      } catch (_) {}
      document.documentElement.dataset.theme = dark ? "dark" : "light";
    }
  }

  function setThemeMode(mode, source = "") {
    const next = (mode === "light" || mode === "dark" || mode === "system") ? mode : "system";
    if (ctx && ctx.getDb && ctx.getDb()) {
      ctx.setFlag("theme_mode", next);
    }
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(ctx.THEME_STORAGE_KEY || "purrmaculture_theme_mode", next);
      }
    } catch (_) {}
    applyThemePref(next);
    triggerHaptic(10);
    if (ctx && ctx.getDb && ctx.getDb()) ctx.saveDb();
    if (source === "intro" && ctx.stepIntro) ctx.stepIntro(0);
    else if (source === "settings" && ctx.openSettings) ctx.openSettings();
  }

  function renderThemeSelector(source = "settings") {
    const cur = getThemeMode();
    const modes = (ctx && ctx.THEME_MODES) || [
      { id: "system", label: "System", icon: "system", hint: "Follow device" },
      { id: "light", label: "Light", icon: "sun", hint: "Warm paper" },
      { id: "dark", label: "Dark", icon: "moon", hint: "Cozy night" }
    ];
    return `<div class="theme-seg-row" role="group" aria-label="Theme mode">${modes.map((m) => {
      const active = cur === m.id;
      const icon = ctx.getMicroIconSvg ? ctx.getMicroIconSvg(m.icon) : "";
      return `<button class="theme-seg-btn ${active ? "active" : ""}" data-action="set-theme-mode" data-theme-mode="${ctx.esc(m.id)}" data-theme-source="${ctx.esc(source)}" aria-pressed="${active ? "true" : "false"}">${icon}<span>${ctx.esc(m.label)}</span><span class="theme-seg-sub">${ctx.esc(m.hint)}</span></button>`;
    }).join("")}</div>`;
  }

  function applyAccessibilityPrefs() {
    if (typeof document === "undefined" || !document.body) return;
    document.body.classList.toggle("large-text", ctx.getFlag("large_text_enabled", "0") === "1");
    applyThemePref();
  }

  function applyWeatherAtmosphere() {
    if (typeof document === "undefined" || !document.body) return;
    document.body.setAttribute("data-weather", ctx.getFlag("weather_key", "FROST_RISK"));
    document.body.classList.toggle("weather-fx-off", ctx.getFlag("weather_fx_enabled", "1") === "0");
  }

  function toggleSettingFlag(flagKey, defaultOn, hapticMs) {
    const cur = defaultOn ? ctx.getFlag(flagKey, "1") !== "0" : ctx.getFlag(flagKey, "0") === "1";
    const next = !cur;
    ctx.setFlag(flagKey, next ? "1" : "0");
    applyAccessibilityPrefs();
    applyWeatherAtmosphere();
    if (!defaultOn || next) triggerHaptic(hapticMs);
    ctx.saveDb();
    if (ctx.openSettings) ctx.openSettings();
  }

  function toggleLargeText() { toggleSettingFlag("large_text_enabled", false, 14); }
  function toggleHaptics() { toggleSettingFlag("haptics_enabled", true, 18); }
  function toggleWeatherFx() { toggleSettingFlag("weather_fx_enabled", true, 12); }

  function renderStoplightPill(tier) {
    return `<span class="stoplight-pill ${ctx.esc(tier.cls)}"><span class="stoplight-dot"></span>${ctx.esc(tier.label)}</span>`;
  }

  // Rule of 3: Shared modal hero header with sprite + badge + heading
  function renderSpriteHeader(spriteKey, badgeTone, badgeText, titleText, extraClass = "") {
    return `
      <div class="u-media-row ${extraClass}">
        <span class="sprite-box lg">${ctx.getSpriteSvg(spriteKey)}</span>
        <div>
          <span class="badge ${ctx.esc(badgeTone)}">${ctx.esc(badgeText)}</span>
          <div class="u-title-sm">${ctx.esc(titleText)}</div>
        </div>
      </div>
    `;
  }

  // US-4.37: Universal one-tap "Select [Cat]" banner across modals
  function renderQuickCatBanner(recommendedCatId, reasonText) {
    if (!recommendedCatId) return "";
    const active = ctx.getActiveCat();
    if (active && active.cat_id === recommendedCatId) return "";
    const rec = ctx.qOne("SELECT * FROM cats WHERE cat_id = ? AND unlocked = 1", [recommendedCatId]);
    if (!rec) return "";
    return `
      <div class="quick-cat-bar">
        <div class="quick-cat-info">
          <span class="sprite-box sm">${ctx.getSpriteSvg(rec.sprite_key)}</span>
          <div>
            <strong>${ctx.esc(rec.name)} (${rec.stamina}/${rec.max_stamina}⚡)</strong>
            <div class="card-sub">${ctx.esc(reasonText)}</div>
          </div>
        </div>
        <button class="act-btn primary compact" data-action="quick-select-cat" data-cat-id="${ctx.esc(rec.cat_id)}">Select ${ctx.esc(rec.name)}</button>
      </div>
    `;
  }

  function quickSelectCat(catId) {
    ctx.selectCat(catId);
    if (typeof currentModalReopen === "function") currentModalReopen();
  }

  // US-4.38: Out-of-Energy Cat-Suggestion Modal (in-place cat switching)
  function openOutOfEnergyModal(opts) {
    const o = opts || {};
    const actionLabel = o.actionLabel || "this action";
    const baseCost = Number(o.baseCost) || 1;
    const domain = o.domain || "";
    const active = ctx.getActiveCat();
    const activeCost = ctx.calcCost(baseCost, domain);

    pendingEnergyResume = (typeof o.onResume === "function")
      ? o.onResume
      : (isModalOpen() && typeof currentModalReopen === "function" ? currentModalReopen : null);

    const readyCats = ctx.qAll("SELECT * FROM cats WHERE unlocked = 1 ORDER BY rowid ASC")
      .map((c) => ({
        cat: c,
        cost: ctx.calcCostForCat(c, baseCost, domain),
        isSpecialty: !!(domain && c.domain === domain),
        isPreferred: !!(o.preferredCatId && c.cat_id === o.preferredCatId)
      }))
      .filter((x) => x.cat.stamina >= x.cost)
      .sort((a, b) => {
        if (a.isPreferred !== b.isPreferred) return a.isPreferred ? -1 : 1;
        if (a.isSpecialty !== b.isSpecialty) return a.isSpecialty ? -1 : 1;
        return b.cat.stamina - a.cat.stamina;
      });

    const kCap = ctx.getIntFlag("kibble_cap", 0);
    const kRem = Math.max(0, kCap - ctx.getIntFlag("kibble_used", 0));

    let bodyHtml = `
      <div class="warn-banner">
        <strong>${ctx.esc(active ? active.name : "Active Cat")} is low on energy</strong> (${active ? active.stamina : 0}/${activeCost}⚡ needed for ${ctx.esc(actionLabel)}).
      </div>
    `;

    if (readyCats.length > 0) {
      bodyHtml += `<p class="u-note-bold">Tap a ready cat to switch right here:</p><div class="u-stack u-mb-10">`;
      for (const item of readyCats) {
        const c = item.cat;
        bodyHtml += `
          <button class="energy-cat-option" data-action="select-energy-cat" data-cat-id="${ctx.esc(c.cat_id)}">
            <div class="u-media-row-tight">
              <span class="sprite-box">${ctx.getSpriteSvg(c.sprite_key)}</span>
              <div class="u-min-w0">
                <strong>${ctx.esc(c.name)}</strong>
                ${item.isSpecialty ? `<span class="badge green">Best Fit</span>` : ""}
                <div class="card-sub">${c.stamina}/${c.max_stamina}⚡ left &middot; Costs ${item.cost}⚡</div>
              </div>
            </div>
            <span class="badge green">Switch</span>
          </button>
        `;
      }
      bodyHtml += `</div>`;
    } else {
      bodyHtml += `<p class="u-note">The whole crew is too tired for <strong>${ctx.esc(actionLabel)}</strong> right now. Recharge or wrap up the day:</p>`;
    }

    bodyHtml += `<div class="u-stack-sm">`;
    if (kRem > 0) {
      bodyHtml += `<button class="act-btn primary" data-action="kibble-and-resume">Graze Dry Kibble (+4⚡/cat &middot; ${kRem}/${kCap} left)</button>`;
    }
    bodyHtml += `<button class="act-btn secondary" data-action="close-and-tab" data-tab="stash">Open Stash (Snacks &amp; Teas)</button>`;
    if (readyCats.length === 0) {
      bodyHtml += `<button class="act-btn warn" data-action="serve-wet-food">Serve Wet Food (End Day)</button>`;
    }
    bodyHtml += `<button class="act-btn secondary" data-action="resume-energy-modal">${pendingEnergyResume ? "Back" : "Close"}</button></div>`;

    openModal("Cat Out of Energy", bodyHtml, true);
  }

  function selectEnergyCat(catId) {
    ctx.selectCat(catId);
    resumeAfterEnergyModal();
  }

  function resumeAfterEnergyModal() {
    const fn = pendingEnergyResume;
    pendingEnergyResume = null;
    if (typeof fn === "function") fn();
    else closeModal();
  }

  // Playtest polish: Dora Cold Frame help modal matching Out-of-Energy cat-switcher pattern
  function openColdFrameHelpModal(treegleUnlocked = true) {
    const tr = ctx.qOne("SELECT * FROM cats WHERE cat_id = 'CAT_TREEGLE'");
    const baseCost = 2;
    const trCost = tr ? ctx.calcCostForCat(tr, baseCost, "heavy") : 1;
    let bodyHtml = `
      <div class="warn-banner">
        <strong>Dora asks for a paw:</strong> "These cedar boards and glass lid are heavy! I should ask Treegle to help build the Cold Frame."
      </div>
    `;
    if (treegleUnlocked && tr && tr.unlocked === 1) {
      bodyHtml += `
        <p class="u-note-bold">Switch to Treegle (builder specialty, -1⚡ heavy work):</p>
        <div class="u-stack u-mb-10">
          <button class="energy-cat-option" data-action="select-treegle-cold-frame">
            <div class="u-media-row-tight">
              <span class="sprite-box">${ctx.getSpriteSvg(tr.sprite_key)}</span>
              <div class="u-min-w0">
                <strong>${ctx.esc(tr.name)}</strong>
                <span class="badge green">Best Fit</span>
                <div class="card-sub">${tr.stamina}/${tr.max_stamina}⚡ left &middot; Build costs ${trCost}⚡</div>
              </div>
            </div>
            <span class="badge green">Select &amp; Build</span>
          </button>
        </div>
      `;
    } else {
      bodyHtml += `<p class="u-note">Treegle is not outside yet! Use <strong>Call Treegle Outside</strong> on the Yard tab first, then let him assemble the Cold Frame.</p>`;
    }
    bodyHtml += `<button class="act-btn secondary u-full" data-action="close-modal">Back</button>`;
    openModal("Ask Treegle for Help", bodyHtml, true);
  }

  // US-4.43: Shared inline resource icon (Dry Leaves / Fresh Greens)
  function renderResIcon(spriteKey) {
    return `<span class="res-icon">${ctx.getSpriteSvg(spriteKey)}</span>`;
  }

  // BUG-18: Wet Food major-actions confirmation modal (up to 5 items + "+X more")
  function openPendingActionsModal(items = []) {
    const esc = ctx.esc;
    const shown = items.slice(0, 5);
    const extra = Math.max(0, items.length - shown.length);
    const listHtml = `<ul class="pending-action-list">${shown.map((t) => `<li>${esc(t)}</li>`).join("")}${extra > 0 ? `<li>+${extra} more waiting today</li>` : ""}</ul>`;
    const opener = (ctx && ctx.openModal) ? ctx.openModal : openModal;
    opener("Major Actions Still Waiting Today", `
      <p class="u-note">A few helpful tasks are still open before your cats curl up for the night:</p>
      ${listHtml}
      <div class="u-stack-sm">
        <button class="act-btn primary u-full" data-action="close-modal">Stay Awake &amp; Finish</button>
        <button class="act-btn secondary u-full" data-action="open-night-sleep">End Day Anyway</button>
      </div>
    `, true);
  }

  function showDebuffHint(catId, debuffKind) {
    const remedy = ctx.getRemedyById(debuffKind);
    if (!remedy) return;
    const cat = catId ? ctx.qOne("SELECT name, debuff_turns FROM cats WHERE cat_id = ?", [catId]) : null;
    const prefix = cat && debuffKind === "giggles" ? `${cat.name}: ` : "";
    triggerHaptic(10);
    showToast(`${prefix}${remedy.hint}`, "warn", 4600);
  }

  window.PURR_UI_CORE = {
    init(c) { ctx = c; },
    setModalReopen,
    setModalOnClose,
    clearModalReopen,
    getModalReopen,
    showToast,
    isModalOpen,
    openModal,
    enqueueUnlockModal,
    closeModal,
    triggerHaptic,
    getThemeMode,
    applyThemePref,
    setThemeMode,
    renderThemeSelector,
    applyAccessibilityPrefs,
    applyWeatherAtmosphere,
    toggleLargeText,
    toggleHaptics,
    toggleWeatherFx,
    renderStoplightPill,
    renderSpriteHeader,
    renderQuickCatBanner,
    renderResIcon,
    quickSelectCat,
    openOutOfEnergyModal,
    openColdFrameHelpModal,
    openPendingActionsModal,
    selectEnergyCat,
    resumeAfterEnergyModal,
    showDebuffHint
  };
})();
