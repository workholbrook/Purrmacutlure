// Purr-maculture v6.2.0-c1-spring-mvp - Modular Visual Sprites, Modals, Unlock Guides, Plant Actions, In-Place Cat Switch & Out-of-Energy Helper
// Zero em dashes, plain-language first, visual-first high-contrast layouts
(function () {
  "use strict";

  let ctx = null;
  let introStep = 0;
  let libRegionId = "midwest-6a";
  let libFilter = "ALL";
  let logTab = "log";
  let currentModalReopen = null;
  let pendingEnergyResume = null;

  function esc(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function clearModalReopen() {
    currentModalReopen = null;
    pendingEnergyResume = null;
  }

  // --- US-4.37: Universal One-Tap "Select [Cat]" Banner Across Modals ---
  function renderQuickCatBanner(recommendedCatId, reasonText) {
    if (!recommendedCatId) return "";
    const active = ctx.getActiveCat();
    if (active && active.cat_id === recommendedCatId) return "";
    const rec = ctx.qOne("SELECT * FROM cats WHERE cat_id = ? AND unlocked = 1", [recommendedCatId]);
    if (!rec) return "";
    return `
      <div class="quick-cat-bar">
        <div class="quick-cat-info">
          <span class="sprite-box sm">${getSpriteSvg(rec.sprite_key)}</span>
          <div>
            <strong>${esc(rec.name)} (${rec.stamina}/${rec.max_stamina}⚡)</strong>
            <div class="card-sub">${esc(reasonText)}</div>
          </div>
        </div>
        <button class="act-btn primary compact" onclick="PURR_UI.quickSelectCat('${esc(rec.cat_id)}')">Select ${esc(rec.name)}</button>
      </div>
    `;
  }

  function quickSelectCat(catId) {
    ctx.selectCat(catId);
    if (typeof currentModalReopen === "function") {
      currentModalReopen();
    }
  }

  // --- US-4.38: Out-of-Energy Cat-Suggestion Modal (In-Place Cat Switching) ---
  function openOutOfEnergyModal(opts) {
    const o = opts || {};
    const actionLabel = o.actionLabel || "this action";
    const baseCost = Number(o.baseCost) || 1;
    const domain = o.domain || "";
    const active = ctx.getActiveCat();
    const activeCost = ctx.calcCost(baseCost, domain);

    // Preserve any open modal callback (such as Seed Picker) so switching cats returns right back to it
    pendingEnergyResume = (typeof o.onResume === "function")
      ? o.onResume
      : (ctx.isModalOpen && ctx.isModalOpen() && typeof currentModalReopen === "function" ? currentModalReopen : null);

    const unlockedCats = ctx.qAll("SELECT * FROM cats WHERE unlocked = 1 ORDER BY rowid ASC");
    const readyCats = unlockedCats
      .map((c) => {
        const costForCat = ctx.calcCostForCat ? ctx.calcCostForCat(c, baseCost, domain) : baseCost;
        return {
          cat: c,
          cost: costForCat,
          isSpecialty: !!(domain && c.domain === domain),
          isPreferred: !!(o.preferredCatId && c.cat_id === o.preferredCatId)
        };
      })
      .filter((x) => x.cat.stamina >= x.cost)
      .sort((a, b) => {
        if (a.isPreferred !== b.isPreferred) return a.isPreferred ? -1 : 1;
        if (a.isSpecialty !== b.isSpecialty) return a.isSpecialty ? -1 : 1;
        return b.cat.stamina - a.cat.stamina;
      });

    const kCap = ctx.getIntFlag("kibble_cap", 0);
    const kUsed = ctx.getIntFlag("kibble_used", 0);
    const kRem = Math.max(0, kCap - kUsed);

    let bodyHtml = `
      <div class="warn-banner">
        <strong>${esc(active ? active.name : "Active Cat")} is low on energy</strong> (${active ? active.stamina : 0}/${activeCost}⚡ needed for ${esc(actionLabel)}).
      </div>
    `;

    if (readyCats.length > 0) {
      bodyHtml += `<p style="font-size:13px; margin:0 0 8px;"><strong>Tap a ready cat to switch right here:</strong></p>`;
      bodyHtml += `<div style="display:flex; flex-direction:column; gap:8px; margin-bottom:10px;">`;
      for (const item of readyCats) {
        const c = item.cat;
        bodyHtml += `
          <button class="energy-cat-option" onclick="PURR_UI.selectEnergyCat('${esc(c.cat_id)}')">
            <div style="display:flex; align-items:center; gap:9px; min-width:0;">
              <span class="sprite-box">${getSpriteSvg(c.sprite_key)}</span>
              <div style="min-width:0;">
                <strong>${esc(c.name)}</strong>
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
      bodyHtml += `
        <p style="font-size:13px; margin:0 0 10px;">
          The whole crew is too tired for <strong>${esc(actionLabel)}</strong> right now. Recharge or wrap up the day:
        </p>
      `;
    }

    bodyHtml += `<div style="display:flex; flex-direction:column; gap:7px;">`;
    if (kRem > 0) {
      bodyHtml += `<button class="act-btn primary" onclick="eatDryKibble(); PURR_UI.resumeAfterEnergyModal();">Graze Dry Kibble (+4⚡/cat &middot; ${kRem}/${kCap} left)</button>`;
    }
    bodyHtml += `<button class="act-btn secondary" onclick="closeModal(); switchTab('stash');">Open Stash (Snacks &amp; Teas)</button>`;
    if (readyCats.length === 0) {
      bodyHtml += `<button class="act-btn warn" onclick="requestServeWetFood()">Serve Wet Food (End Day)</button>`;
    }
    bodyHtml += `<button class="act-btn secondary" onclick="PURR_UI.resumeAfterEnergyModal()">${pendingEnergyResume ? "Back" : "Close"}</button>`;
    bodyHtml += `</div>`;

    ctx.openModal("Cat Out of Energy", bodyHtml, true);
  }

  function selectEnergyCat(catId) {
    ctx.selectCat(catId);
    resumeAfterEnergyModal();
  }

  function resumeAfterEnergyModal() {
    const fn = pendingEnergyResume;
    pendingEnergyResume = null;
    if (typeof fn === "function") {
      fn();
    } else {
      ctx.closeModal();
    }
  }

  // --- Rich Visual SVG Sprite & Scene Registry (BUG-7 canonical coats + data-sprite-key hooks preserved) ---
  function getSpriteSvg(key) {
    const k = key || "crop_empty";

    if (k === "cat_hope") {
      return `<svg viewBox="0 0 36 36" data-sprite-key="cat_hope">
        <polygon points="6,15 10,4 16,11" fill="#18181b"/>
        <polygon points="30,15 26,4 20,11" fill="#18181b"/>
        <polygon points="8.5,13 10.6,6.8 14,11" fill="#f9a8d4" opacity="0.6"/>
        <polygon points="27.5,13 25.4,6.8 22,11" fill="#f9a8d4" opacity="0.6"/>
        <circle cx="18" cy="20" r="11" fill="#1f2937"/>
        <path d="M18 19 L11 27 A11 11 0 0 0 25 27 Z" fill="#ffffff"/>
        <ellipse cx="18" cy="24.5" rx="5.5" ry="4" fill="#ffffff"/>
        <circle cx="14" cy="18.2" r="1.8" fill="#fef08a"/><circle cx="22" cy="18.2" r="1.8" fill="#fef08a"/>
        <circle cx="14.2" cy="18.2" r="0.9" fill="#111827"/><circle cx="22.2" cy="18.2" r="0.9" fill="#111827"/>
        <polygon points="18,22.8 16.4,21 19.6,21" fill="#f472b6"/>
      </svg>`;
    }
    if (k === "cat_dora") {
      return `<svg viewBox="0 0 36 36" data-sprite-key="cat_dora">
        <polygon points="6,15 9,2 16,11" fill="#92400e"/>
        <polygon points="30,15 27,2 20,11" fill="#92400e"/>
        <polygon points="8.5,13 10,5.5 14,11" fill="#fde68a" opacity="0.7"/>
        <polygon points="27.5,13 26,5.5 22,11" fill="#fde68a" opacity="0.7"/>
        <circle cx="18" cy="20.5" r="10.4" fill="#b45309"/>
        <path d="M15 11.5 L16 15 M18 11 L18 15.5 M21 11.5 L20 15" stroke="#451a03" stroke-width="1.3" stroke-linecap="round"/>
        <path d="M9 19 L12 19.5 M27 19 L24 19.5" stroke="#451a03" stroke-width="1.2" stroke-linecap="round"/>
        <ellipse cx="18" cy="24.5" rx="5.2" ry="3.7" fill="#fef3c7"/>
        <circle cx="14.2" cy="18.8" r="1.9" fill="#86efac"/><circle cx="21.8" cy="18.8" r="1.9" fill="#86efac"/>
        <circle cx="14.4" cy="18.8" r="0.95" fill="#1f2937"/><circle cx="22" cy="18.8" r="0.95" fill="#1f2937"/>
        <polygon points="18,23 16.5,21.2 19.5,21.2" fill="#f472b6"/>
      </svg>`;
    }
    if (k === "cat_treegle") {
      return `<svg viewBox="0 0 36 36" data-sprite-key="cat_treegle">
        <polygon points="6,15 10,4 16,11" fill="#475569"/>
        <polygon points="30,15 26,4 20,11" fill="#475569"/>
        <polygon points="8.5,13 10.6,6.8 14,11" fill="#e2e8f0" opacity="0.65"/>
        <polygon points="27.5,13 25.4,6.8 22,11" fill="#e2e8f0" opacity="0.65"/>
        <circle cx="18" cy="20" r="11" fill="#64748b"/>
        <path d="M18 18.5 L11.5 27.5 A11 11 0 0 0 24.5 27.5 Z" fill="#f8fafc"/>
        <ellipse cx="18" cy="24.5" rx="5.8" ry="4" fill="#f8fafc"/>
        <circle cx="14" cy="18.3" r="1.8" fill="#fde68a"/><circle cx="22" cy="18.3" r="1.8" fill="#fde68a"/>
        <circle cx="14.2" cy="18.3" r="0.9" fill="#1e293b"/><circle cx="22.2" cy="18.3" r="0.9" fill="#1e293b"/>
        <polygon points="18,22.8 16.4,21 19.6,21" fill="#f472b6"/>
      </svg>`;
    }
    if (k === "cat_doc") {
      return `<svg viewBox="0 0 36 36" data-sprite-key="cat_doc">
        <polygon points="6,15 10,4 16,11" fill="#5c3d1e"/>
        <polygon points="30,15 26,4 20,11" fill="#5c3d1e"/>
        <circle cx="18" cy="20" r="11" fill="#78552b"/>
        <path d="M14.5 10.8 L15.5 15 M18 10.2 L18 15.2 M21.5 10.8 L20.5 15" stroke="#3b2310" stroke-width="1.4" stroke-linecap="round"/>
        <path d="M8.5 19 L12 19.5 M8.8 22 L12 21.8 M27.5 19 L24 19.5 M27.2 22 L24 21.8" stroke="#3b2310" stroke-width="1.2" stroke-linecap="round"/>
        <ellipse cx="18" cy="24.5" rx="5.5" ry="3.8" fill="#e7d7c1"/>
        <circle cx="14" cy="18.5" r="1.8" fill="#bef264"/><circle cx="22" cy="18.5" r="1.8" fill="#bef264"/>
        <circle cx="14.2" cy="18.5" r="0.9" fill="#1f2937"/><circle cx="22.2" cy="18.5" r="0.9" fill="#1f2937"/>
        <polygon points="18,22.6 16.4,20.9 19.6,20.9" fill="#b45309"/>
      </svg>`;
    }

    if (k.startsWith("critter_")) {
      const critCols = {
        critter_chipmunk: "#b45309", critter_squirrel: "#c2410c",
        critter_opossum: "#6b7280", critter_turtle: "#15803d", critter_rabbit: "#9ca3af"
      };
      const fill = critCols[k] || "#92400e";
      return `<svg viewBox="0 0 36 36" data-sprite-key="${esc(k)}">
        <circle cx="18" cy="18" r="15" fill="${fill}" opacity="0.18"/>
        <circle cx="12" cy="11" r="4" fill="${fill}"/><circle cx="24" cy="11" r="4" fill="${fill}"/>
        <circle cx="18" cy="20" r="9.5" fill="${fill}"/>
        <circle cx="14.8" cy="18.5" r="1.5" fill="#fff"/><circle cx="21.2" cy="18.5" r="1.5" fill="#fff"/>
        <circle cx="18" cy="22" r="1.8" fill="#fde68a"/>
      </svg>`;
    }

    if (k === "crop_empty") {
      return `<svg viewBox="0 0 36 36" data-sprite-key="crop_empty">
        <ellipse cx="18" cy="24" rx="12" ry="5" fill="#b59d7e" opacity="0.55"/>
        <path d="M18 12 V24 M12 18 H24" stroke="#6b563e" stroke-width="2.6" stroke-linecap="round"/>
      </svg>`;
    }

    if (k === "cold_frame") {
      return `<svg viewBox="0 0 36 36" data-sprite-key="cold_frame">
        <rect x="4" y="16" width="28" height="14" rx="2" fill="#b45309"/>
        <polygon points="4,16 10,7 32,12 32,16" fill="#bae6fd" stroke="#0369a1" stroke-width="1.6"/>
        <line x1="18" y1="9" x2="18" y2="16" stroke="#0369a1" stroke-width="1.3"/>
        <path d="M13 26 C13 21, 17 21, 17 26 M21 26 C21 21, 25 21, 25 26" stroke="#86efac" stroke-width="2" fill="none"/>
      </svg>`;
    }
    if (k === "compost" || k === "item_compost") {
      return `<svg viewBox="0 0 36 36" data-sprite-key="${esc(k)}">
        <rect x="5" y="10" width="26" height="20" rx="3" fill="#92400e"/>
        <line x1="5" y1="16" x2="31" y2="16" stroke="#78350f" stroke-width="1.5"/>
        <line x1="5" y1="22" x2="31" y2="22" stroke="#78350f" stroke-width="1.5"/>
        <ellipse cx="18" cy="10" rx="11" ry="4" fill="#44403c"/>
        <path d="M14 7 Q18 3 22 7" stroke="#16a34a" stroke-width="2" fill="none"/>
      </svg>`;
    }
    if (k === "biochar" || k === "item_biochar") {
      return `<svg viewBox="0 0 36 36" data-sprite-key="${esc(k)}">
        <ellipse cx="18" cy="27" rx="13" ry="5" fill="#57534e"/>
        <path d="M18 6 C23 13, 25 18, 22 24 C19 27, 15 27, 13 23 C11 18, 14 13, 18 6 Z" fill="#ea580c"/>
        <path d="M18 13 C20 17, 21 20, 18 23 C15 21, 16 17, 18 13 Z" fill="#fde047"/>
      </svg>`;
    }
    if (k === "item_leaves") {
      return `<svg viewBox="0 0 36 36" data-sprite-key="item_leaves">
        <path d="M8 26 C8 12, 22 8, 28 8 C28 18, 22 28, 8 26 Z" fill="#d97706" stroke="#78350f" stroke-width="1.4"/>
        <path d="M9 25 L24 12" stroke="#fef3c7" stroke-width="1.4"/>
      </svg>`;
    }
    if (k === "item_tea") {
      return `<svg viewBox="0 0 36 36" data-sprite-key="item_tea">
        <rect x="7" y="13" width="18" height="15" rx="4" fill="#15803d"/>
        <path d="M25 16 C30 16, 30 24, 25 24" stroke="#15803d" stroke-width="2.5" fill="none"/>
        <path d="M13 10 Q15 6 13 4 M19 10 Q21 6 19 4" stroke="#64748b" stroke-width="1.5" fill="none"/>
      </svg>`;
    }
    if (k === "crop_tomato" || k === "crop_pepper") {
      const col = k === "crop_tomato" ? "#dc2626" : "#16a34a";
      return `<svg viewBox="0 0 36 36" data-sprite-key="${esc(k)}">
        <circle cx="18" cy="21" r="10" fill="${col}"/>
        <path d="M18 11 L14 7 M18 11 L22 7 M18 11 L18 5" stroke="#15803d" stroke-width="2.2" stroke-linecap="round"/>
      </svg>`;
    }
    if (k === "crop_daikon" || k === "crop_carrot") {
      const col = k === "crop_daikon" ? "#f1f5f9" : "#ea580c";
      return `<svg viewBox="0 0 36 36" data-sprite-key="${esc(k)}">
        <polygon points="12,14 24,14 18,32" fill="${col}" stroke="#64748b" stroke-width="1.2"/>
        <path d="M18 14 L12 6 M18 14 L18 4 M18 14 L24 6" stroke="#16a34a" stroke-width="2.2" stroke-linecap="round"/>
      </svg>`;
    }
    if (k === "crop_nasturtium" || k === "crop_marigold" || k === "crop_dandelion" || k === "crop_calendula") {
      const col = k === "crop_nasturtium" ? "#f97316" : "#eab308";
      return `<svg viewBox="0 0 36 36" data-sprite-key="${esc(k)}">
        <circle cx="18" cy="11" r="5" fill="${col}"/><circle cx="25" cy="18" r="5" fill="${col}"/>
        <circle cx="18" cy="25" r="5" fill="${col}"/><circle cx="11" cy="18" r="5" fill="${col}"/>
        <circle cx="18" cy="18" r="4.5" fill="#b45309"/>
      </svg>`;
    }

    const cropColors = {
      crop_kale: "#15803d", crop_luffa: "#65a30d", crop_clover: "#16a34a",
      crop_catmint: "#8b5cf6", crop_beans: "#16a34a", crop_squash: "#ca8a04",
      crop_corn: "#facc15", crop_onion: "#22c55e", crop_pea: "#4ade80",
      crop_plantain: "#4d7c0f", crop_yarrow: "#94a3b8", crop_creeping_charlie: "#7c3aed"
    };
    const fill = cropColors[k] || "#4d7c0f";
    return `<svg viewBox="0 0 36 36" data-sprite-key="${esc(k)}">
      <circle cx="18" cy="18" r="14" fill="${fill}" opacity="0.18"/>
      <path d="M18 29 V13 M18 18 C11 16, 10 9, 18 8 C26 9, 25 16, 18 18 Z" fill="${fill}" stroke="#1f3a25" stroke-width="1.4"/>
    </svg>`;
  }

  function getSceneSvg(sceneKey) {
    if (sceneKey && sceneKey.startsWith("sleep_")) {
      return `<svg viewBox="0 0 80 80" data-sprite-key="${esc(sceneKey)}">
        <circle cx="62" cy="18" r="10" fill="#fde68a"/>
        <circle cx="66" cy="15" r="8" fill="#1b263b"/>
        <circle cx="22" cy="16" r="1.5" fill="#fef3c7"/><circle cx="38" cy="12" r="1.5" fill="#fef3c7"/>
        <ellipse cx="40" cy="60" rx="28" ry="12" fill="#64748b"/>
        <circle cx="28" cy="54" r="9" fill="#1f2937"/><circle cx="50" cy="55" r="8" fill="#b45309"/>
        <text x="48" y="38" fill="#fde68a" font-size="12" font-weight="800">Zzz</text>
      </svg>`;
    }
    if (sceneKey === "intro_screens") {
      return `<svg viewBox="0 0 80 80" data-sprite-key="intro_screens">
        <rect x="10" y="16" width="60" height="38" rx="6" fill="#0f172a" stroke="#93c5fd" stroke-width="2.5"/>
        <text x="40" y="40" text-anchor="middle" fill="#38bdf8" font-size="14" font-weight="800">AI</text>
        <rect x="30" y="54" width="20" height="6" fill="#475569"/>
        <rect x="20" y="60" width="40" height="4" rx="2" fill="#64748b"/>
      </svg>`;
    }
    return `<svg viewBox="0 0 80 80" data-sprite-key="${esc(sceneKey || 'intro_yard')}">
      <circle cx="60" cy="20" r="11" fill="#fde047"/>
      <rect x="8" y="54" width="64" height="18" rx="4" fill="#15803d"/>
      <path d="M22 54 C22 38, 34 38, 34 54 M44 54 C44 34, 58 34, 58 54" stroke="#86efac" stroke-width="4" fill="none"/>
      <circle cx="24" cy="48" r="8" fill="#1f2937"/>
    </svg>`;
  }

  // --- US-1.1 & US-4.1: 4-Card Day-0 Intro Modal ---
  function showIntroModal(force = false, stepIdx = 0) {
    if (!force && ctx.getFlag("splash_seen", "0") === "1") return;
    currentModalReopen = null;
    const cards = ctx.SPRING.introCards;
    introStep = Math.max(0, Math.min(cards.length - 1, stepIdx));
    const card = cards[introStep];

    const dotsHtml = cards.map((_, i) => `<span class="intro-dot ${i === introStep ? 'active' : ''}"></span>`).join("");
    let innerHtml = "";
    if (card.isCrewGrid) {
      const catCards = ctx.SPRING.cats.map((c) => `
        <div class="intro-cat-card">
          <span class="sprite-box lg" style="margin:0 auto 4px;">${getSpriteSvg(c.sprite_key)}</span>
          <div style="font-weight:800; font-size:13px;">${esc(c.name)} (${c.age_years}y)</div>
          <div class="card-sub">${esc(c.role_title)}</div>
        </div>
      `).join("");
      innerHtml = `<div class="intro-cat-grid">${catCards}</div>`;
    } else {
      innerHtml = `
        <div class="scene-banner">
          <div class="scene-art">${getSceneSvg(card.scene)}</div>
          <div>
            <span class="badge amber" style="margin-bottom:4px;">${esc(card.badge)}</span>
            <div style="font-size:15px; font-weight:800;">${esc(card.subtitle)}</div>
          </div>
        </div>
        <p style="font-size:13.5px; margin:4px 0 8px;">${esc(card.body)}</p>
      `;
    }

    const isLast = introStep === cards.length - 1;
    const navHtml = `
      ${dotsHtml ? `<div class="intro-dots">${dotsHtml}</div>` : ""}
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-top:8px;">
        ${introStep > 0
          ? `<button class="act-btn secondary" onclick="PURR_UI.stepIntro(${introStep - 1})">Back</button>`
          : `<button class="act-btn secondary compact" onclick="PURR_UI.finishIntro()">Skip</button>`}
        ${isLast
          ? `<button class="act-btn primary" style="flex:1;" onclick="PURR_UI.finishIntro()">${esc(card.cta || "Start Day 1")}</button>`
          : `<button class="act-btn primary" style="flex:1;" onclick="PURR_UI.stepIntro(${introStep + 1})">Next</button>`}
      </div>
    `;
    ctx.openModal(card.title, innerHtml + navHtml, false);
  }

  function stepIntro(nextIdx) {
    showIntroModal(true, nextIdx);
  }

  function finishIntro() {
    ctx.setFlag("splash_seen", "1");
    ctx.closeModal();
    ctx.switchTab("yard");
    ctx.selectCat("CAT_HOPE");
    ctx.saveDb();
  }

  // --- US-1.8: Just-in-Time Short Unlock Modal (Zero Scroll, Plain English, Zero Formulas) ---
  function openUnlockModal(unlockId, markFirstTime = true) {
    const u = ctx.SPRING.unlockModals && ctx.SPRING.unlockModals[unlockId];
    if (!u) return false;
    const flagKey = "seen_unlock_" + unlockId;
    if (markFirstTime && ctx.getFlag(flagKey, "0") === "1") return false;
    ctx.setFlag(flagKey, "1");
    ctx.saveDb();

    currentModalReopen = () => openUnlockModal(unlockId, false);
    const catRec = unlockId === "soil_test_npk"
      ? renderQuickCatBanner("CAT_DOC", "Doc saves energy running Paw Soil Tests!")
      : unlockId === "planting_guilds" || unlockId === "harvest_chop_drop" || unlockId === "fence_swap"
      ? renderQuickCatBanner("CAT_DORA", "Dora saves energy planting, harvesting & scouting!")
      : "";

    ctx.openModal(u.title, `
      <div style="display:flex; align-items:center; gap:10px; margin-bottom:10px;">
        <span class="sprite-box lg">${getSpriteSvg(u.icon)}</span>
        <div>
          <span class="badge amber">${esc(u.badge || "Unlocked")}</span>
          <div style="font-weight:800; font-size:14px; margin-top:2px;">${esc(u.title)}</div>
        </div>
      </div>
      ${catRec}
      <div class="unlock-card-box">
        <strong>How It Works:</strong> ${esc(u.how_it_works)}
      </div>
      <div class="tip-banner" style="display:block; margin-bottom:10px;">
        <strong>What To Do Next:</strong> ${esc(u.what_to_do_next)}
      </div>
      <button class="act-btn primary" style="width:100%;" onclick="closeModal()">Got It</button>
    `);
    return true;
  }

  // --- US-1.2 & US-1.3: First-Activation & On-Demand Field Guides ---
  function openFieldGuide(guideId, markFirstTime = false) {
    const g = ctx.SPRING.fieldGuides[guideId];
    if (!g) return false;
    const flagKey = "guide_seen_" + guideId;
    if (markFirstTime && ctx.getFlag(flagKey, "0") === "1") return false;
    ctx.setFlag(flagKey, "1");
    ctx.saveDb();

    currentModalReopen = () => openFieldGuide(guideId, false);
    const catRec = (guideId === "compost" || guideId === "cold_frame" || guideId === "biochar")
      ? renderQuickCatBanner("CAT_TREEGLE", "Treegle saves energy on building, compost & biochar!")
      : (guideId === "plots_overview")
      ? renderQuickCatBanner("CAT_DOC", "Doc saves energy checking daily soil health!")
      : "";

    ctx.openModal(g.title, `
      <div style="display:flex; align-items:center; gap:10px; margin-bottom:10px;">
        <span class="sprite-box lg">${getSpriteSvg(g.icon)}</span>
        <div>
          <span class="badge green">${esc(g.bucket)}</span>
          <div style="font-weight:800; font-size:13.5px; margin-top:3px;">${esc(g.summary)}</div>
        </div>
      </div>
      ${catRec}
      <div class="tip-banner" style="display:block;">
        <strong>How It Works:</strong> ${esc(g.how_it_works)}
      </div>
      <div class="takeaway-box">
        <strong>Real-World Permaculture:</strong> ${esc(g.real_world)}
      </div>
      <button class="act-btn primary" style="width:100%;" onclick="closeModal()">Got It</button>
    `);
    return true;
  }

  // --- US-9.4: Clickable Frost Watch Tip Modal ---
  function openFrostWatchModal() {
    currentModalReopen = null;
    ctx.openModal("Early-Spring Frost Watch", `
      <div class="tip-banner" style="display:block;">
        <strong>Days 1 to 5 Outdoor Chill:</strong> Night air is still frosty outdoors, so warm crops like Tomatoes, Peppers, Beans, Corn, and Squash grow best starting on Spring Day 6.
      </div>
      <p style="font-size:13px; margin:6px 0 10px;">
        <strong>What to do now:</strong> Use your <strong>Cold Frame</strong> for early warm starts, sort leftover weeds in outdoor beds, and plant cold-hardy helpers (<strong>Clover, Daikon, Peas, Kale</strong>).
      </p>
      <button class="act-btn primary" style="width:100%;" onclick="closeModal()">Back to Yard</button>
    `);
  }

  // --- US-7.1: Clickable Multi-Region Plant Library Modal (Fixed planting_windows + US-4.16 verbs) ---
  function openPlantLibrary(regionId = libRegionId, filter = libFilter) {
    currentModalReopen = null;
    libRegionId = regionId || "midwest-6a";
    libFilter = filter || "ALL";
    const regions = window.PURR_PLANT_REGIONS || { "midwest-6a": ctx.PLANT_PACK };
    const pack = regions[libRegionId] || ctx.PLANT_PACK;
    const foundRows = ctx.qAll("SELECT crop_id, unlocked_day, source FROM discovered_plants");
    const foundMap = {};
    for (const r of foundRows) foundMap[r.crop_id] = r;

    const allSpecies = pack.crops.filter((c) => c.slot_type !== "SYSTEM");
    const classify = (c) => (c.item_tags && c.item_tags.forageOnly) ? "YARD_HERB" : c.slot_type;

    const counts = { ALL: 0, PRIMARY: 0, COMPANION: 0, YARD_HERB: 0 };
    const foundCounts = { ALL: 0, PRIMARY: 0, COMPANION: 0, YARD_HERB: 0 };
    for (const c of allSpecies) {
      const t = classify(c);
      counts.ALL++; counts[t] = (counts[t] || 0) + 1;
      if (foundMap[c.crop_id]) { foundCounts.ALL++; foundCounts[t] = (foundCounts[t] || 0) + 1; }
    }

    const regionTabs = Object.keys(regions).map((rid) => {
      const rp = regions[rid];
      return `<button class="filter-pill ${rid === libRegionId ? 'active' : ''}" onclick="PURR_UI.openPlantLibrary('${esc(rid)}','${esc(libFilter)}')">${esc(rp.regionName || rid)}</button>`;
    }).join("");

    const filterBtns = [
      ["ALL", `All (${foundCounts.ALL}/${counts.ALL})`],
      ["PRIMARY", `Primary (${foundCounts.PRIMARY}/${counts.PRIMARY})`],
      ["COMPANION", `Companion (${foundCounts.COMPANION}/${counts.COMPANION})`],
      ["YARD_HERB", `Yard Herb (${foundCounts.YARD_HERB}/${counts.YARD_HERB})`]
    ].map(([fk, label]) => `
      <button class="filter-pill ${libFilter === fk ? 'active' : ''}" onclick="PURR_UI.openPlantLibrary('${esc(libRegionId)}','${fk}')">${esc(label)}</button>
    `).join("");

    const filtered = allSpecies
      .filter((c) => libFilter === "ALL" || classify(c) === libFilter)
      .sort((a, b) => Number(!!foundMap[b.crop_id]) - Number(!!foundMap[a.crop_id]));

    const cardsHtml = filtered.map((c) => {
      const isFound = !!foundMap[c.crop_id];
      const catType = classify(c);
      const typeLabel = catType === "YARD_HERB" ? "Yard Herb" : catType === "PRIMARY" ? "Primary" : "Companion";
      const typeTone = catType === "PRIMARY" ? "green" : catType === "COMPANION" ? "amber" : "neutral";
      if (!isFound) {
        const srcs = (c.discovery && c.discovery.sources || ["YARD_FORAGE"]).map((s) => s.replace(/_/g, " ").toLowerCase()).join(", ");
        const seasons = (c.discovery && c.discovery.seasons || ["Spring"]).join(", ");
        return `
          <div class="seed-option low-eff" style="opacity:0.75;">
            <div class="card-head">
              <div><strong>??? (Undiscovered)</strong> <span class="badge ${typeTone}">${typeLabel}</span></div>
              <span class="badge neutral">${esc(seasons)}</span>
            </div>
            <div class="card-sub">Hint: Found via ${esc(srcs)}</div>
          </div>
        `;
      }
      const winText = (c.planting_windows || []).map((w) => `${w.season} D${w.startDay}-${w.endDay}`).join(", ") || "Seasonal Forage";
      const verbs = ctx.H.getHarvestLabels(c);
      return `
        <div class="seed-option ideal">
          <div class="card-head">
            <div style="display:flex; align-items:center; gap:8px;">
              <span class="sprite-box">${getSpriteSvg(c.sprite_key)}</span>
              <div>
                <strong>${esc(c.name)}</strong> <span class="badge ${typeTone}">${typeLabel}</span>
                <div class="card-sub">${esc(verbs.primaryVerb)} ${c.game_culinary_day}d &middot; ${esc(verbs.seedVerb)} ${c.game_botanical_day}d &middot; ${esc(winText)}</div>
              </div>
            </div>
          </div>
          <div class="card-sub" style="margin-top:4px; color:var(--ink);">${esc(c.edu_note)}</div>
        </div>
      `;
    }).join("");

    ctx.openModal(`Plant Library (${foundCounts.ALL}/${counts.ALL})`, `
      <div class="filter-row">${regionTabs}</div>
      <div class="filter-row">${filterBtns}</div>
      <div>${cardsHtml}</div>
    `);
  }

  // --- US-3.19 + US-4.37: Compact Plant Actions Modal with One-Tap Cat Switch ---
  function openPlantActionsModal(slotId, confirmMode = "") {
    const slot = ctx.qOne("SELECT * FROM plot_plants WHERE slot_id = ?", [slotId]);
    if (!slot || slot.crop_id === "CROP_EMPTY" || slot.crop_id === "CROP_WEEDY") return;
    const plot = ctx.qOne("SELECT * FROM plots WHERE plot_id = ?", [slot.plot_id]);
    const c = ctx.H.getPlantById(slot.crop_id);
    if (!plot || !c) return;

    currentModalReopen = () => openPlantActionsModal(slotId, confirmMode);

    const eff = ctx.getEffectiveSpotSoil(plot, slot);
    const stageObj = ctx.PLANT_PACK.growthStages[ctx.clamp(slot.growth_stage, 0, 5)];
    const days = ctx.H.formatGrowthDays(c, slot.days_grown);
    const prev = ctx.H.getHarvestPreview(c, slot, eff);
    const verbs = ctx.H.getHarvestLabels(c);
    const isSpent = ctx.H.isSlotExhausted(c, slot);
    const year = ctx.getIntFlag("year", 1);

    const activeBedIds = ctx.qAll("SELECT crop_id, harvests_this_cycle FROM plot_plants WHERE plot_id = ? AND crop_id NOT IN ('CROP_EMPTY','CROP_WEEDY')", [plot.plot_id])
      .filter((r) => !ctx.H.isSlotExhausted(ctx.H.getPlantById(r.crop_id), r))
      .map((r) => r.crop_id);
    const guild = ctx.H.evaluatePlotGuild(activeBedIds);
    const crowded = (slot.slot_type === "COMPANION" && c.slot_type === "PRIMARY");

    const guildHtml = [
      isSpent ? `<span class="badge neutral">Spent Cycle</span>` : "",
      ...guild.synergies.map((g) => `<span class="badge green">+ ${esc(g.label)}</span>`),
      ...guild.antagonisms.map((g) => `<span class="badge red">! ${esc(g.label)}</span>`),
      crowded ? `<span class="badge red">Crowded Spot</span>` : ""
    ].filter(Boolean).join(" ");

    const quickCatHtml = prev.canHarvest
      ? renderQuickCatBanner("CAT_DORA", "Dora saves energy harvesting!")
      : renderQuickCatBanner("CAT_TREEGLE", "Treegle saves energy on Chop & Drop!");

    const needsEarlyChopConfirm = !isSpent && !(c.item_tags && c.item_tags.coverCrop) && (slot.harvests_this_cycle || 0) === 0;
    const harvCost = ctx.calcCost(1, "scout");
    const cutCost = ctx.calcCost(1, "heavy");

    let confirmBanner = "";
    if (confirmMode === "chop") {
      confirmBanner = `
        <div class="warn-banner">
          <strong>Cut Early?</strong> ${esc(c.label)} has not been harvested yet. Chop &amp; Drop still turns its stems into leaf mulch and feeds the soil.
          <div class="btn-row">
            <button class="act-btn warn compact" onclick="if (chopDropSlot('${esc(slotId)}')) closeModal();">Yes, Chop &amp; Drop (${cutCost}⚡)</button>
            <button class="act-btn secondary compact" onclick="PURR_UI.openPlantActionsModal('${esc(slotId)}')">Cancel</button>
          </div>
        </div>
      `;
    } else if (confirmMode === "rip") {
      confirmBanner = `
        <div class="danger-banner">
          <strong>Rip Out Roots?</strong> Pulling roots disturbs living soil, packs clay slightly tighter, and skips free root mulch. Chop &amp; Drop is healthier for the bed!
          <div class="btn-row">
            <button class="act-btn danger compact" onclick="if (ripOutSlot('${esc(slotId)}')) closeModal();">Rip Out Anyway (${cutCost}⚡)</button>
            <button class="act-btn secondary compact" onclick="PURR_UI.openPlantActionsModal('${esc(slotId)}')">Cancel</button>
          </div>
        </div>
      `;
    }

    const chopOnClick = needsEarlyChopConfirm
      ? `PURR_UI.openPlantActionsModal('${esc(slotId)}','chop')`
      : `if (chopDropSlot('${esc(slotId)}')) closeModal();`;

    ctx.openModal(c.name, `
      <div class="card-head" style="margin-bottom:8px;">
        <div style="display:flex; align-items:center; gap:9px;">
          <span class="sprite-box lg">${getSpriteSvg(c.sprite_key)}</span>
          <div>
            <strong>${esc(stageObj.label)} (Stage ${slot.growth_stage}/5)</strong>
            <div class="card-sub">Grown ${days.grownDays}d &middot; ${esc(verbs.primaryVerb)} ${c.game_culinary_day}d &middot; ${esc(verbs.seedVerb)} ${c.game_botanical_day}d</div>
          </div>
        </div>
        <button class="help-btn" onclick="PURR_UI.openFieldGuide('plot_detail', false)" aria-label="Plant Guide">?</button>
      </div>
      ${quickCatHtml}
      ${guildHtml ? `<div style="display:flex; flex-wrap:wrap; gap:4px; margin-bottom:8px;">${guildHtml}</div>` : ""}
      <div class="${isSpent ? 'warn-banner' : 'tip-banner'}" style="display:block; margin-bottom:9px;">
        <strong>Status:</strong> ${esc(prev.reason)}
        ${c.multi_harvest && !isSpent ? ` &middot; Harvests ${slot.harvests_this_cycle}/${c.max_harvests_per_cycle}` : ""}
      </div>
      ${confirmBanner}
      <div style="display:flex; flex-direction:column; gap:7px;">
        ${prev.canHarvest ? `<button class="act-btn primary" onclick="if (harvestSlot('${esc(slotId)}')) closeModal();">${esc(prev.label)} (${harvCost}⚡)</button>` : ""}
        <button class="act-btn ${isSpent ? 'primary' : 'warn'}" onclick="${chopOnClick}">Chop &amp; Drop (${cutCost}⚡) - Feeds Soil &amp; Mulch</button>
        <button class="act-btn secondary" onclick="PURR_UI.openPlantActionsModal('${esc(slotId)}','rip')">Rip Out Roots (${cutCost}⚡)</button>
        ${year >= 2 ? `<button class="act-btn secondary" onclick="PURR_UI.openPlantDetailModal('${esc(slotId)}')">Year 2+ Per-Plant Care</button>` : ""}
      </div>
    `);
  }

  // --- US-3.1 (Year 2+): Per-Plant Detail Modal with Localized Nutrients ---
  function openPlantDetailModal(slotId) {
    const slot = ctx.qOne("SELECT * FROM plot_plants WHERE slot_id = ?", [slotId]);
    if (!slot || slot.crop_id === "CROP_EMPTY" || slot.crop_id === "CROP_WEEDY") return;
    const plot = ctx.qOne("SELECT * FROM plots WHERE plot_id = ?", [slot.plot_id]);
    const c = ctx.H.getPlantById(slot.crop_id);
    if (!plot || !c) return;

    currentModalReopen = () => openPlantDetailModal(slotId);

    const eff = ctx.getEffectiveSpotSoil(plot, slot);
    const stageObj = ctx.PLANT_PACK.growthStages[ctx.clamp(slot.growth_stage, 0, 5)];
    const days = ctx.H.formatGrowthDays(c, slot.days_grown);
    const prev = ctx.H.getHarvestPreview(c, slot, eff);
    const verbs = ctx.H.getHarvestLabels(c);
    const fmtDelta = (v) => v > 0 ? ` (+${v})` : v < 0 ? ` (${v})` : "";

    const bar = (lbl, val, mod, col, suffix = "") => `
      <div class="soil-metric">
        <div class="soil-label"><span>${lbl}</span><span>${val}${suffix}${fmtDelta(mod)}</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:${ctx.clamp(val,0,100)}%; background:${col};"></div></div>
      </div>
    `;

    ctx.openModal(`${c.name} Root Care`, `
      <div class="card-head" style="margin-bottom:8px;">
        <div style="display:flex; align-items:center; gap:9px;">
          <span class="sprite-box lg">${getSpriteSvg(c.sprite_key)}</span>
          <div>
            <strong>${esc(stageObj.label)} (Stage ${slot.growth_stage}/5)</strong>
            <div class="card-sub">Grown ${days.grownDays}d &middot; ${esc(verbs.primaryVerb)}: ${c.game_culinary_day}d &middot; ${esc(verbs.seedVerb)}: ${c.game_botanical_day}d</div>
          </div>
        </div>
      </div>
      ${renderQuickCatBanner("CAT_DOC", "Doc saves energy on soil & root care!")}
      <div class="soil-grid">
        ${bar("N (Leaves)", eff.n, ctx.roundInt(slot.spot_n_mod || 0), "#16a34a")}
        ${bar("P (Roots)", eff.p, ctx.roundInt(slot.spot_p_mod || 0), "#2563eb")}
        ${bar("K (Strength)", eff.k, ctx.roundInt(slot.spot_k_mod || 0), "#d97706")}
        ${bar("Water", eff.water, ctx.roundInt(slot.spot_water_mod || 0), "#0284c7", "%")}
        ${bar("Clay", eff.clay, ctx.roundInt(slot.spot_clay_mod || 0), "#9c4221", "%")}
      </div>
      <div class="btn-row" style="margin-top:10px;">
        <button class="act-btn" onclick="applySpotAction('${esc(slotId)}','spot_water')">Spot Water (${ctx.calcCost(1,'heavy')}⚡)</button>
        <button class="act-btn" onclick="applySpotAction('${esc(slotId)}','side_dress')">Side-Dress Compost (${ctx.getItemQty('ITEM_COMPOST')})</button>
        <button class="act-btn" onclick="applySpotAction('${esc(slotId)}','root_biochar')">Root Biochar (${ctx.getItemQty('ITEM_BIOCHAR')})</button>
        ${prev.canHarvest ? `<button class="act-btn primary" onclick="if (harvestSlot('${esc(slotId)}')) closeModal();">${esc(prev.label)} (${ctx.calcCost(1,'scout')}⚡)</button>` : ""}
        <button class="act-btn warn" onclick="if (chopDropSlot('${esc(slotId)}')) closeModal();">Chop &amp; Drop (${ctx.calcCost(1,'heavy')}⚡)</button>
      </div>
    `);
  }

  // --- US-3.10 + US-4.37: Weed & Sort Modal with One-Tap Cat Switch ---
  function openWeedSortModal(slotId) {
    const slot = ctx.qOne("SELECT * FROM plot_plants WHERE slot_id = ?", [slotId]);
    if (!slot || !slot.remnant_id) return;
    const rem = ctx.SPRING.weedRemnantCatalog[slot.remnant_id];
    if (!rem) return;

    currentModalReopen = () => openWeedSortModal(slotId);

    const cost = ctx.calcCost(1, "scout");
    const firstGuideNote = ctx.getFlag("guide_seen_weed_sort", "0") === "0"
      ? `<div class="tip-banner" style="display:block;"><strong>Tip:</strong> Save beneficial herbs, Chop &amp; Drop cover crops, and Pull &amp; Discard invasive spreaders.</div>`
      : "";
    ctx.setFlag("guide_seen_weed_sort", "1");

    const remPlant = rem.crop_id ? ctx.H.getPlantById(rem.crop_id) : null;
    const remSprite = remPlant ? remPlant.sprite_key : "crop_creeping_charlie";

    ctx.openModal("Weed & Sort", `
      ${firstGuideNote}
      ${renderQuickCatBanner("CAT_DORA", "Dora saves energy sorting weeds & herbs!")}
      <div style="display:flex; align-items:center; gap:9px; margin-bottom:8px;">
        <span class="sprite-box lg">${getSpriteSvg(remSprite)}</span>
        <div>
          <span class="badge ${rem.kind === 'INVASIVE_WEED' ? 'red' : rem.kind === 'COVER_CROP' ? 'green' : 'amber'}">${esc(rem.badge)}</span>
          <div style="font-weight:800; font-size:14.5px; margin-top:2px;">${esc(rem.name)}</div>
        </div>
      </div>
      <p style="font-size:12.5px; margin:0 0 10px;"><strong>${esc(rem.speaker)}:</strong> ${esc(rem.desc)}</p>
      <div style="display:flex; flex-direction:column; gap:7px;">
        <button class="act-btn ${rem.bestAction === 'SAVE_ITEM' ? 'primary' : ''}" onclick="resolveWeedSort('${esc(slotId)}','SAVE_ITEM')">Save to Stash (${cost}⚡)</button>
        <button class="act-btn" onclick="resolveWeedSort('${esc(slotId)}','SEND_COMPOST')">Send to Compost (${cost}⚡)</button>
        <button class="act-btn ${rem.bestAction === 'CHOP_DROP' ? 'primary' : ''}" onclick="resolveWeedSort('${esc(slotId)}','CHOP_DROP')">Chop &amp; Drop (${cost}⚡)</button>
        <button class="act-btn ${rem.bestAction === 'PULL_DISCARD' ? 'warn' : ''}" onclick="resolveWeedSort('${esc(slotId)}','PULL_DISCARD')">Pull &amp; Discard (${cost}⚡)</button>
      </div>
    `);
  }

  // --- BUG-1 + US-3.2 + US-3.4 + US-4.16 + US-4.37 + US-4.38: Seed Picker with In-Place Select Dora ---
  function openSeedPicker(slotId) {
    const slot = ctx.qOne("SELECT * FROM plot_plants WHERE slot_id = ?", [slotId]);
    if (!slot) return;
    const plot = ctx.qOne("SELECT * FROM plots WHERE plot_id = ?", [slot.plot_id]);
    const cat = ctx.getActiveCat();
    const plantCost = ctx.calcCost(2, "scout");
    const season = ctx.getFlag("season", "Spring");
    const day = ctx.getIntFlag("day", 1);

    currentModalReopen = () => openSeedPicker(slotId);

    const existingCropIds = ctx.qAll(
      "SELECT crop_id, harvests_this_cycle FROM plot_plants WHERE plot_id = ? AND crop_id NOT IN ('CROP_EMPTY','CROP_WEEDY')",
      [slot.plot_id]
    ).filter((r) => !ctx.H.isSlotExhausted(ctx.H.getPlantById(r.crop_id), r)).map((r) => r.crop_id);

    const unlockedIds = new Set(ctx.qAll("SELECT crop_id FROM discovered_plants").map((r) => r.crop_id));

    const candidates = ctx.PLANT_PACK.crops
      .filter((c) => c.slot_type !== "SYSTEM" && !ctx.H.isForageOnlyHerb(c) && unlockedIds.has(c.crop_id) && c.seed_item_id && ctx.getItemQty(c.seed_item_id) > 0)
      .map((c) => ctx.H.evaluatePlantingCandidate(c, {
        slotType: slot.slot_type,
        season,
        day,
        plotId: slot.plot_id,
        existingCropIds,
        lastPlantFamily: slot.last_plant_family || plot.last_plant_family
      }))
      .sort((a, b) => b.score - a.score);

    const staminaOk = cat && cat.stamina >= plantCost;
    const doraQuickBar = renderQuickCatBanner("CAT_DORA", "Dora saves energy when planting!");

    // If current cat is out of energy, offer an inline one-tap Switch Cat button right inside the Seed Picker
    const switchBtnHtml = !staminaOk
      ? `<div style="margin-top:6px;"><button class="act-btn primary compact" onclick="PURR_UI.openOutOfEnergyModal({ actionLabel: 'Planting', baseCost: 2, domain: 'scout', preferredCatId: 'CAT_DORA' })">Switch to a Ready Cat</button></div>`
      : "";

    const staminaBanner = `
      <div class="${staminaOk ? 'tip-banner' : 'warn-banner'}" style="display:block;">
        <strong>Active: ${esc(cat ? cat.name : "Cat")}</strong> (${cat ? cat.stamina : 0}/${cat ? cat.max_stamina : 0}⚡) &middot; Plant Cost ${plantCost}⚡
        ${staminaOk ? "" : "<br>Not enough energy with this cat."}
        ${switchBtnHtml}
      </div>
    `;

    const slotHint = slot.slot_type === "COMPANION"
      ? `<div class="warn-banner"><strong>Companion Spot:</strong> Best for flowers, herbs, or clover. Main veggies here crowd the bed and reduce yield across all plants here.</div>`
      : (season === "Spring" && day <= 5)
      ? `<div class="tip-banner" style="display:block;"><strong>Early Spring (D1-5):</strong> ${slot.plot_id === "PLOT_COLD_FRAME" ? "Cold Frame protects warm crops early!" : "Plant Clover, Daikon, Peas, or Kale now before Day 6 warm veggies."}</div>`
      : "";

    let listHtml = "";
    if (!candidates.length) {
      listHtml = `<p class="card-sub">No plantable seeds in Stash. Check the Bird Feeder or explore the yard.</p>`;
    } else {
      for (const item of candidates) {
        const c = item.plant;
        const qty = ctx.getItemQty(c.seed_item_id);
        const verbs = ctx.H.getHarvestLabels(c);
        const winCls = item.window.state === "IDEAL" ? "green" : item.window.state === "BEFORE" ? "blue" : "amber";
        const cardCls = item.overcrowding ? "crowded" : (item.window.state === "IDEAL" && item.score >= 100) ? "ideal" : item.score < 60 ? "low-eff" : "";

        const synHtml = item.synergies.map((s) => `<span class="badge green">+ ${esc(s)}</span>`).join(" ");
        const clashHtml = item.clashes.map((s) => `<span class="badge red">! ${esc(s)}</span>`).join(" ");
        const effHtml = item.efficiencyBadge
          ? `<span class="badge ${item.efficiencyBadge.tone === 'good' ? 'green' : item.efficiencyBadge.tone === 'red' ? 'red' : item.efficiencyBadge.tone === 'warn' ? 'amber' : 'neutral'}">${esc(item.efficiencyBadge.text)}</span>`
          : "";
        const rotHtml = item.rotation.status === "BONUS"
          ? `<span class="badge green">+6 N Rotation</span>`
          : item.rotation.status === "PENALTY"
          ? `<span class="badge amber">Same Family</span>`
          : "";

        listHtml += `
          <div class="seed-option ${cardCls}">
            <div class="card-head">
              <div style="display:flex; align-items:center; gap:7px; min-width:0;">
                <span class="sprite-box">${getSpriteSvg(c.sprite_key)}</span>
                <div style="min-width:0;">
                  <strong>${esc(c.label)}</strong> <span class="badge neutral">x${qty}</span>
                  <div class="card-sub">${esc(verbs.primaryVerb)} ${c.game_culinary_day}d &middot; ${esc(verbs.seedVerb)} ${c.game_botanical_day}d</div>
                </div>
              </div>
              <button class="act-btn ${item.overcrowding ? 'warn' : 'primary'} compact" onclick="plantSeedInSlot('${esc(slotId)}','${esc(c.crop_id)}')">Plant (${plantCost}⚡)</button>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:4px; margin-top:5px;">
              <span class="badge ${winCls}">${esc(item.window.label)}</span>
              ${effHtml} ${synHtml} ${clashHtml} ${rotHtml}
            </div>
            ${item.notes.length ? `<div class="card-sub" style="margin-top:4px; ${item.overcrowding ? 'color:var(--danger); font-weight:700;' : ''}">${esc(item.notes[0])}</div>` : ""}
          </div>
        `;
      }
    }

    ctx.openModal(`Plant ${slot.slot_type === "PRIMARY" ? "Primary" : "Companion"}`, doraQuickBar + staminaBanner + slotHint + listHtml);
  }

  // --- US-9.1: Nighttime End-of-Day Sleeping Modal ---
  function openSleepModal(summary) {
    currentModalReopen = null;
    const scenes = ctx.SPRING.sleepScenes;
    const scene = scenes[(summary.curTotalDay - 1) % scenes.length] || scenes[0];
    const pills = summary.highlights.length
      ? summary.highlights.map((h) => `<span class="badge green">${esc(h)}</span>`).join(" ")
      : `<span class="badge neutral">Restful Yard Day</span>`;

    ctx.openModal(`Goodnight! End of ${summary.curSeason} Day ${summary.curDay}`, `
      <div class="scene-banner night">
        <div class="scene-art">${getSceneSvg(scene.id)}</div>
        <div>
          <div style="font-size:15px; font-weight:800;">${esc(scene.title)}</div>
          <div style="font-size:12px; opacity:0.9; margin-top:3px;">${esc(scene.msg)}</div>
        </div>
      </div>
      <div style="margin-bottom:10px;">
        <div class="card-sub" style="margin-bottom:5px; font-weight:700;">Today's Highlights</div>
        <div style="display:flex; flex-wrap:wrap; gap:5px;">${pills}</div>
      </div>
      <button class="act-btn primary" style="width:100%;" onclick="confirmAdvanceToMorning()">Next Morning: Start ${esc(summary.nextSeason)} Day ${summary.nextDay}</button>
    `, false);
  }

  // --- US-9.2: Morning Briefing Modal (Bird Feeder + Alerts Strictly Before Decision Forks) ---
  function openMorningBriefingModal(recapNotes = []) {
    currentModalReopen = () => openMorningBriefingModal(recapNotes);
    const day = ctx.getIntFlag("day", 1);
    const season = ctx.getFlag("season", "Spring");
    const feederDone = ctx.getFlag("feeder_checked_today", "0") === "1";
    const beat = (season === "Spring" && ctx.SPRING.dayBeats[day]) || {
      title: `${season} Day ${day}`,
      tip: "Check the Bird Feeder, test soil with Doc, and tend your growing guilds."
    };

    const hopeQuickBar = !feederDone
      ? renderQuickCatBanner("CAT_HOPE", "Hope saves energy checking the Bird Feeder!")
      : "";

    const alerts = ctx.collectMorningGardenAlerts();
    const wxBlock = feederDone
      ? `<div class="tip-banner" style="display:block;"><strong>Today's Weather:</strong> ${esc(ctx.getFlag("weather_headline", ""))} (Sun ${esc(ctx.getFlag("weather_sun", "7"))}h, Rain +${esc(ctx.getFlag("weather_rain", "0"))}%)</div>`
      : `<div class="card priority-spotlight" style="margin-bottom:9px;">
           <div class="card-head">
             <div>
               <strong>East Porch Bird Feeder</strong>
               <div class="card-sub">Check morning weather before heading out.</div>
             </div>
             <button class="act-btn primary compact pulse-target" onclick="checkBirdFeederFromMorning()">Check Feeder (${ctx.calcCost(1,'plan')}⚡)</button>
           </div>
         </div>`;

    const allNotes = [...recapNotes, ...alerts];
    const alertHtml = allNotes.length
      ? `<div style="margin-bottom:10px;"><div class="card-sub" style="font-weight:700; margin-bottom:4px;">Garden Alerts</div><ul style="margin:0; padding-left:18px; font-size:12.5px;">${allNotes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul></div>`
      : "";

    ctx.openModal(`Good Morning! ${season} Day ${day}`, `
      <p style="margin:0 0 4px; font-size:14px;"><strong>${esc(beat.title)}</strong></p>
      <p class="card-sub" style="margin-bottom:9px;">${esc(beat.tip)}</p>
      ${hopeQuickBar}
      ${wxBlock}
      ${alertHtml}
      <button class="act-btn primary" style="width:100%;" onclick="finishMorningModal()">Start ${esc(season)} Day ${day}</button>
    `, false);
  }

  // --- US-9.3: Post-Decision Result Modal & Teachable Takeaway ---
  function openDecisionResultModal(gate, choice, deltas) {
    currentModalReopen = null;
    const day = ctx.getIntFlag("day", 1);
    const cat = ctx.SPRING.cats.find((c) => c.cat_id === gate.speaker_cat_id) || ctx.SPRING.cats[0];
    const isOptimal = gate.best_choice_id === choice.choice_id;
    const takeaway = gate.is_learning_fork
      ? (isOptimal ? gate.takeaway_optimal : gate.takeaway_tradeoff)
      : "";
    const deltaHtml = deltas.length
      ? `<div style="display:flex; flex-wrap:wrap; gap:5px; margin:8px 0;">${deltas.map((d) => `<span class="badge ${d.tone || 'green'}">${esc(d.text)}</span>`).join("")}</div>`
      : "";

    ctx.openModal(gate.title, `
      <div style="display:flex; align-items:center; gap:9px; margin-bottom:8px;">
        <span class="sprite-box lg">${getSpriteSvg(cat.sprite_key)}</span>
        <div>
          <span class="badge ${isOptimal ? 'green' : 'amber'}">${isOptimal ? 'Best Practice' : 'Trade-Off Choice'}</span>
          <div style="font-weight:800; font-size:13.5px; margin-top:2px;">${esc(choice.label)}</div>
        </div>
      </div>
      <p style="font-size:13px; margin:0 0 6px;">${esc(choice.outcome)}</p>
      ${deltaHtml}
      ${takeaway ? `<div class="takeaway-box ${isOptimal ? '' : 'tradeoff'}"><strong>Takeaway:</strong> ${esc(takeaway)}</div>` : ""}
      <button class="act-btn primary" style="width:100%; margin-top:6px;" onclick="closeModal()">Continue Day ${day}</button>
    `, false);
  }

  // --- US-10.2: Day 14 End-of-Spring Playtest Telemetry Download & Feedback Modal ---
  function openDay14PlaytestModal() {
    currentModalReopen = null;
    const email = ctx.PLAYTEST_EMAIL || "work.holbrook@gmail.com";
    const nbUrl = ctx.PLAYTEST_NOTEBOOK_URL || "";
    const subject = encodeURIComponent(`Purrmaculture ${ctx.APP_VERSION} Spring Playtest Telemetry`);
    const body = encodeURIComponent(
      "Hi!\n\nI just finished the 14-day Spring Season 1 playtest of Purrmaculture (" + ctx.APP_VERSION + ").\n" +
      "Reminder: Please attach the downloaded .json telemetry file from your Downloads folder before sending!\n\n" +
      "Quick Feedback:\n" +
      "1. Where did you pause or feel confused?\n\n" +
      "2. What felt most fun or satisfying?\n\n" +
      "3. Any bugs or layout issues (Phone/Desktop)?\n"
    );
    const mailtoHref = `mailto:${email}?subject=${subject}&body=${body}`;

    ctx.openModal("Spring Season 1 Complete!", `
      <div class="scene-banner">
        <div class="scene-art">${getSceneSvg("intro_yard")}</div>
        <div>
          <span class="badge amber" style="margin-bottom:4px;">14-Day Spring Playtest</span>
          <div style="font-size:15px; font-weight:800;">Thank you for playing Purrmaculture!</div>
        </div>
      </div>
      <p style="font-size:12.5px; margin:0 0 10px;">
        Your Spring run helps us polish Season 1 for our upcoming public itch.io release. Send your run data in two quick taps:
      </p>
      <div class="playtest-step-box">
        <div style="font-weight:800; font-size:13px; margin-bottom:4px;">Step 1: Download Your Telemetry File</div>
        <div class="card-sub" style="margin-bottom:7px;">Saves your Spring run file (<code>.json</code>) straight to your Downloads folder.</div>
        <button class="act-btn primary" style="width:100%;" onclick="exportTelemetry(true)">Download Telemetry File (.json)</button>
      </div>
      <div class="playtest-step-box">
        <div style="font-weight:800; font-size:13px; margin-bottom:4px;">Step 2: Email File &amp; Quick Notes</div>
        <div class="card-sub" style="margin-bottom:7px;">Opens a pre-filled email to <strong>${esc(email)}</strong>. Remember to attach the <code>.json</code> file you just downloaded!</div>
        <a class="act-btn secondary" style="width:100%;" href="${mailtoHref}">Email Feedback to ${esc(email)}</a>
      </div>
      ${nbUrl ? `
        <div class="tip-banner" style="display:block; margin-bottom:10px;">
          <strong>Secondary Option (Gemini Notebook):</strong> Want to ask questions about how the game works or share notes in the Playtester Companion Notebook?
          <div style="margin-top:6px;">
            <a class="act-btn secondary compact" href="${esc(nbUrl)}" target="_blank" rel="noopener noreferrer">Open Playtester Companion Notebook</a>
          </div>
        </div>
      ` : ""}
      <button class="act-btn primary" style="width:100%;" onclick="closeModal()">Continue Into Summer</button>
    `);
  }

  // --- US-4.22: In-Game Planned Releases & Roadmap (Suggested by Nate Harris) ---
  function openPlannedReleases() {
    currentModalReopen = null;
    const pr = ctx.SPRING.plannedReleases;
    const roadmapUrl = ctx.ROADMAP_WEBSITE_URL || "";
    const milestonesHtml = (pr.milestones || []).map((m) => `
      <div class="seed-option">
        <div style="margin-bottom:3px;"><span class="badge green">${esc(m.tag)}</span></div>
        <div style="font-weight:800; font-size:13px;">${esc(m.title)}</div>
        <div class="card-sub" style="color:var(--ink); margin-top:3px;">${esc(m.detail)}</div>
      </div>
    `).join("");

    const hubBlock = roadmapUrl
      ? `<a class="act-btn primary" style="width:100%;" href="${esc(roadmapUrl)}" target="_blank" rel="noopener noreferrer">Visit Purrmaculture Roadmap &amp; Links</a>`
      : `<div class="tip-banner" style="display:block;"><strong>Companion Roadmap Website:</strong> Coming soon! Check back here as we launch our public hub.</div>`;

    ctx.openModal("Planned Releases & Roadmap", `
      <div class="takeaway-box" style="margin-top:0;">
        <strong>${esc(pr.nextReleaseTitle)}</strong><br>
        ${esc(pr.nextReleaseSummary)}
      </div>
      ${milestonesHtml}
      ${hubBlock}
      <p class="card-sub" style="margin-top:8px;">Feature suggested by playtester ${esc(pr.suggestedBy)}.</p>
    `);
  }

  // --- US-1.3, US-1.8 & US-4.22: Log Book with Activity Log, Guides & Planned Releases ---
  function openLogBook(tab = logTab) {
    currentModalReopen = null;
    logTab = tab || "log";
    const tabsHtml = `
      <div class="filter-row">
        <button class="filter-pill ${logTab === 'log' ? 'active' : ''}" onclick="PURR_UI.openLogBook('log')">Activity Log</button>
        <button class="filter-pill ${logTab === 'guides' ? 'active' : ''}" onclick="PURR_UI.openLogBook('guides')">Field Guides</button>
        <button class="filter-pill ${logTab === 'releases' ? 'active' : ''}" onclick="PURR_UI.openLogBook('releases')">Planned Releases</button>
      </div>
    `;
    let contentHtml = "";
    if (logTab === "guides") {
      const unlocks = Object.values(ctx.SPRING.unlockModals || {});
      const guides = Object.values(ctx.SPRING.fieldGuides || {});
      const unlockRows = unlocks.map((u) => {
        const seen = ctx.getFlag("seen_unlock_" + u.id, "0") === "1";
        return `
          <div class="seed-option ${seen ? 'ideal' : ''}">
            <div class="card-head">
              <div style="display:flex; align-items:center; gap:8px;">
                <span class="sprite-box">${getSpriteSvg(u.icon)}</span>
                <div>
                  <strong>${esc(u.title)}</strong>
                  <div class="card-sub">${esc(u.badge || "Mechanic Guide")}</div>
                </div>
              </div>
              <button class="act-btn secondary compact" onclick="PURR_UI.openUnlockModal('${esc(u.id)}', false)">Read</button>
            </div>
          </div>
        `;
      }).join("");
      const guideRows = guides.map((g) => {
        const seen = ctx.getFlag("guide_seen_" + g.id, "0") === "1";
        return `
          <div class="seed-option ${seen ? 'ideal' : ''}">
            <div class="card-head">
              <div style="display:flex; align-items:center; gap:8px;">
                <span class="sprite-box">${getSpriteSvg(g.icon)}</span>
                <div>
                  <strong>${esc(g.title)}</strong>
                  <div class="card-sub">${esc(g.bucket)}</div>
                </div>
              </div>
              <button class="act-btn secondary compact" onclick="PURR_UI.openFieldGuide('${esc(g.id)}', false)">Read</button>
            </div>
          </div>
        `;
      }).join("");
      contentHtml = `<div class="card-sub" style="font-weight:800; margin-bottom:6px;">Mechanic Quick Guides</div>` + unlockRows +
        `<div class="card-sub" style="font-weight:800; margin:10px 0 6px;">Station &amp; Permaculture Field Guides</div>` + guideRows;
    } else if (logTab === "releases") {
      const pr = ctx.SPRING.plannedReleases;
      contentHtml = `
        <div class="takeaway-box" style="margin-top:0;">
          <strong>${esc(pr.nextReleaseTitle)}</strong><br>
          ${esc(pr.nextReleaseSummary)}
        </div>
        ${(pr.milestones || []).map((m) => `
          <div class="seed-option">
            <span class="badge green">${esc(m.tag)}</span>
            <div style="font-weight:800; font-size:13px; margin-top:3px;">${esc(m.title)}</div>
            <div class="card-sub" style="color:var(--ink); margin-top:2px;">${esc(m.detail)}</div>
          </div>
        `).join("")}
        <p class="card-sub">Suggested by playtester ${esc(pr.suggestedBy)}.</p>
      `;
    } else {
      const entries = ctx.qAll("SELECT * FROM log_entries ORDER BY id DESC LIMIT 40");
      contentHtml = entries.length
        ? entries.map((e) => `
            <div style="border-bottom:1px solid var(--border); padding:7px 0;">
              <div style="display:flex; justify-content:space-between; font-size:11px; color:var(--muted);">
                <span class="badge neutral">${esc(e.category)}</span>
                <span>${esc(e.season)} D${e.day}</span>
              </div>
              <div style="font-weight:700; font-size:13px; margin-top:2px;">${esc(e.title)}</div>
              <div style="font-size:12px; color:var(--muted);">${esc(e.body)}</div>
            </div>
          `).join("")
        : `<p class="card-sub">No log entries yet.</p>`;
    }
    ctx.openModal("Backyard Log Book", tabsHtml + contentHtml);
  }

  // --- Settings Modal (US-4.26 Large Text, US-4.35 Haptics, US-6.3 Weather FX, US-10.2 Telemetry) ---
  function openSettings() {
    currentModalReopen = null;
    const packCheck = ctx.H.validateRegionPack(ctx.PLANT_PACK);
    const largeTextOn = ctx.getFlag("large_text_enabled", "0") === "1";
    const hapticsOn = ctx.getFlag("haptics_enabled", "1") !== "0";
    const wxFxOn = ctx.getFlag("weather_fx_enabled", "1") !== "0";
    ctx.openModal("Settings & Accessibility", `
      <p style="font-size:12.5px; margin-top:0;">
        <strong>Version:</strong> ${esc(ctx.APP_VERSION)} &middot; <strong>Schema:</strong> ${esc(ctx.SCHEMA_VERSION)}<br>
        <strong>Storage:</strong> ${esc(ctx.getStorageMode())} &middot; <strong>Species:</strong> ${packCheck.speciesCount} (${packCheck.valid ? "Valid" : "Check"})
      </p>
      <div style="display:flex; flex-direction:column; gap:8px;">
        <button class="act-btn ${largeTextOn ? 'selected' : 'secondary'}" onclick="toggleLargeText()">Large Text: ${largeTextOn ? "On" : "Off"}</button>
        <button class="act-btn ${hapticsOn ? 'selected' : 'secondary'}" onclick="toggleHaptics()">Haptic Vibration: ${hapticsOn ? "On" : "Off"}</button>
        <button class="act-btn ${wxFxOn ? 'selected' : 'secondary'}" onclick="toggleWeatherFx()">Weather Effects: ${wxFxOn ? "On" : "Off"}</button>
        <button class="act-btn secondary" onclick="PURR_UI.openPlannedReleases()">Planned Releases &amp; Roadmap</button>
        <button class="act-btn secondary" onclick="closeModal(); PURR_UI.showIntroModal(true, 0);">Replay 4-Card Intro</button>
        ${ctx.ENABLE_PLAYTEST_MODAL ? `<button class="act-btn primary" onclick="PURR_UI.openDay14PlaytestModal()">Send Playtest Feedback &amp; Telemetry</button>` : `<button class="act-btn primary" onclick="exportTelemetry(false)">Download Telemetry JSON</button>`}
        <button class="act-btn warn" onclick="resetGameSave()">Reset Save (Fresh Day 1)</button>
      </div>
      <p class="card-sub" style="margin-top:10px;">
        Original permaculture skill principles inspired by ecological gardening practice. Built for cross-session play.
      </p>
    `);
  }

  window.PURR_UI = {
    init(c) { ctx = c; },
    clearModalReopen,
    quickSelectCat,
    openOutOfEnergyModal,
    selectEnergyCat,
    resumeAfterEnergyModal,
    getSpriteSvg,
    getSceneSvg,
    showIntroModal,
    stepIntro,
    finishIntro,
    openUnlockModal,
    openFieldGuide,
    openFrostWatchModal,
    openPlantLibrary,
    openPlantActionsModal,
    openPlantDetailModal,
    openWeedSortModal,
    openSeedPicker,
    openSleepModal,
    openMorningBriefingModal,
    openDecisionResultModal,
    openDay14PlaytestModal,
    openPlannedReleases,
    openLogBook,
    openSettings
  };
})();
