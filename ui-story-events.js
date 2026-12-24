// Purr-maculture v6.2.0-c2a-spring-mvp - Multi-Card Story & Decision Deck Renderer
// Matches the 4-card intro rhythm: visual scene banner, progress dots, Back/Next, choices on final card.
// Zero inline styles, zero style property mutations, zero em/en dashes.
(function () {
  "use strict";

  let ctx = null;
  let activeDeck = null;
  let deckStep = 0;

  function formatFinderCallout(ev) {
    if (!ev || !ev.finderCalloutTemplate) return "";
    const active = ctx.getActiveCat ? ctx.getActiveCat() : null;
    if (active && active.cat_id === "CAT_DORA") {
      return ev.doraDirectLine || ev.finderCalloutTemplate.replace("{FINDER}", "Dora");
    }
    const name = active ? active.name : "Hope";
    return ev.finderCalloutTemplate.replace("{FINDER}", name);
  }

  function pickSceneForEvent(ev) {
    if (!ev) return "intro_yard";
    const id = String(ev.id || "");
    if (id === "SB_01") return "scene_crabapple";
    if (id === "SB_02") return "scene_oak";
    if (id === "SB_03" || id === "SB_03B") return "scene_mailboxes";
    if (id === "SB_04" || id === "SB_04B" || id === "SB_04C") return "scene_window";
    if (id === "SB_05") return "scene_recycle";
    if (id.startsWith("MS_01")) return "scene_woodpile";
    return ev.sceneKey || "intro_yard";
  }

  function buildStoryCards(ev) {
    const finderLine = formatFinderCallout(ev);
    const bodyParas = [];
    if (finderLine) bodyParas.push(finderLine);
    for (const p of (ev.body || [])) {
      if (p && String(p).trim()) bodyParas.push(String(p).trim());
    }
    if (!bodyParas.length) bodyParas.push("");

    const sceneKey = pickSceneForEvent(ev);
    const cards = [];
    // Keep decks snappy (max 4 cards matching intro rhythm, bundling extra beats gracefully)
    if (bodyParas.length <= 4) {
      for (let i = 0; i < bodyParas.length; i++) {
        cards.push({
          scene: sceneKey,
          badge: ev.badge || "Story Event",
          subtitle: i === 0 ? (ev.code || ev.title) : `Moment ${i + 1}`,
          text: bodyParas[i],
          eduNote: i === bodyParas.length - 1 ? (ev.eduNote || "") : ""
        });
      }
    } else {
      const target = 4;
      for (let i = 0; i < target; i++) {
        const start = Math.floor((i * bodyParas.length) / target);
        const end = Math.floor(((i + 1) * bodyParas.length) / target);
        const chunk = bodyParas.slice(start, end).join(" ");
        cards.push({
          scene: sceneKey,
          badge: ev.badge || "Story Event",
          subtitle: i === 0 ? (ev.code || ev.title) : (i === target - 1 ? "Your Next Move" : `Moment ${i + 1}`),
          text: chunk,
          eduNote: i === target - 1 ? (ev.eduNote || "") : ""
        });
      }
    }
    return cards;
  }

  function buildDecisionCards(gate, cat) {
    const raw = String(gate.prompt || "").trim();
    const parts = raw.split(/(?<=[.!?])\s+/).filter(Boolean);
    const cards = [];
    if (parts.length >= 2) {
      cards.push({
        scene: "scene_decision",
        badge: gate.badge || "Crew Decision",
        subtitle: cat ? `${cat.name} notices something...` : "Crew Moment",
        text: parts.slice(0, parts.length - 1).join(" "),
        eduNote: ""
      });
      cards.push({
        scene: "scene_decision",
        badge: gate.badge || "Crew Decision",
        subtitle: "Make the Call",
        text: parts[parts.length - 1],
        eduNote: ""
      });
    } else {
      cards.push({
        scene: "scene_decision",
        badge: gate.badge || "Crew Decision",
        subtitle: "Make the Call",
        text: raw,
        eduNote: ""
      });
    }
    return cards;
  }

  function renderDeckCard() {
    if (!activeDeck) return false;
    const esc = ctx.esc;
    const cards = activeDeck.cards;
    const total = cards.length;
    deckStep = Math.max(0, Math.min(total - 1, deckStep));
    const card = cards[deckStep];
    const isLast = deckStep === total - 1;

    const dotsHtml = total > 1
      ? `<div class="intro-dots">${cards.map((_, i) => `<span class="intro-dot ${i === deckStep ? "active" : ""}"></span>`).join("")}</div>`
      : "";

    const bannerHtml = `
      <div class="scene-banner ${activeDeck.isDecision ? "decision-banner" : ""}">
        <div class="scene-art">${ctx.getSceneSvg(card.scene)}</div>
        <div class="u-min-w0">
          <div class="u-chip-row-tight u-mb-4">
            <span class="badge amber">${esc(card.badge)}</span>
          </div>
          <div class="story-deck-sub">${esc(card.subtitle)}</div>
        </div>
        <span class="sprite-box lg story-deck-speaker">${ctx.getSpriteSvg(activeDeck.speakerSprite || "cat_dora")}</span>
      </div>
    `;

    const eduHtml = card.eduNote
      ? `<div class="takeaway-box u-mb-10"><strong>Permaculture Note:</strong> ${esc(card.eduNote)}</div>`
      : "";

    const choicesHtml = isLast
      ? `<div class="u-stack u-mb-8">${activeDeck.choices.map((ch) => `
          <button class="decision-choice-btn" data-action="${esc(activeDeck.choiceAction)}" ${activeDeck.choiceIdAttr}="${esc(activeDeck.id)}" data-choice-id="${esc(ch.choice_id)}">
            <span class="decision-choice-title">${esc(ch.label)}</span>
            <span class="decision-choice-sub">${esc(ch.sublabel || "")}</span>
          </button>
        `).join("")}</div>`
      : "";

    const navLeft = deckStep > 0
      ? `<button class="act-btn secondary" data-action="story-deck-step" data-step="${deckStep - 1}">Back</button>`
      : (activeDeck.allowClose
          ? `<button class="act-btn secondary compact" data-action="close-modal">Decide Later</button>`
          : (total > 1 ? `<button class="act-btn secondary compact" data-action="story-deck-step" data-step="${total - 1}">Skip to Choice</button>` : ""));

    const navRight = !isLast
      ? `<button class="act-btn primary u-flex-1" data-action="story-deck-step" data-step="${deckStep + 1}">Next</button>`
      : "";

    const navHtml = `${dotsHtml}${(navLeft || navRight) ? `<div class="u-nav-row">${navLeft}${navRight}</div>` : ""}`;

    ctx.openModal(activeDeck.title, `
      ${bannerHtml}
      <p class="story-deck-body">${esc(card.text)}</p>
      ${eduHtml}
      ${choicesHtml}
      ${navHtml}
    `, !!activeDeck.allowClose);
    return true;
  }

  function stepStoryDeck(nextIdx) {
    if (!activeDeck) return false;
    deckStep = Number(nextIdx) || 0;
    return renderDeckCard();
  }

  function openStoryEvent(storyId) {
    const ev = ctx.findStoryById ? ctx.findStoryById(storyId) : null;
    if (!ev) return false;
    ctx.setModalReopen(null);
    activeDeck = {
      id: ev.id,
      title: ev.title,
      speakerSprite: ev.speakerSprite || "cat_dora",
      cards: buildStoryCards(ev),
      choices: ev.choices || [],
      choiceAction: "resolve-story-choice",
      choiceIdAttr: "data-story-id",
      allowClose: false,
      isDecision: false
    };
    deckStep = 0;
    return renderDeckCard();
  }

  function openDecisionGateDeck(gate) {
    if (!gate) return false;
    const cat = (ctx.SPRING && ctx.SPRING.cats || []).find((c) => c.cat_id === gate.speaker_cat_id) || null;
    ctx.setModalReopen(null);
    activeDeck = {
      id: gate.gate_id,
      title: gate.title,
      speakerSprite: cat ? cat.sprite_key : "cat_hope",
      cards: buildDecisionCards(gate, cat),
      choices: gate.choices || [],
      choiceAction: "resolve-decision",
      choiceIdAttr: "data-gate-id",
      allowClose: true,
      isDecision: true
    };
    deckStep = 0;
    return renderDeckCard();
  }

  function resolveAndShowOutcome(storyId, choiceId) {
    activeDeck = null;
    const res = ctx.resolveStoryChoice ? ctx.resolveStoryChoice(storyId, choiceId) : { ok: false };
    if (!res || !res.ok) return false;
    const esc = ctx.esc;
    const ev = res.event;
    const ch = res.choice;

    // SB-04 direct handoff: "Go to Stash Now" switches tab & launches stash_window_upgrade spotlight
    if (ch.afterAction === "OPEN_STASH_WINDOW_SPOTLIGHT") {
      ctx.closeModal();
      ctx.switchTab("stash");
      ctx.renderAll();
      if (ctx.startSpotlightTour) {
        setTimeout(() => ctx.startSpotlightTour("stash_window_upgrade", true), 60);
      }
      return true;
    }

    const rewardPills = Object.entries(ch.giveItems || {}).map(([id, qty]) =>
      `<span class="badge green">+${qty} ${esc(ctx.formatItemName(id))}</span>`
    ).join(" ");

    ctx.openModal(ev.title, `
      <div class="scene-banner">
        <div class="scene-art">${ctx.getSceneSvg(pickSceneForEvent(ev))}</div>
        <div class="u-min-w0">
          <span class="badge green u-mb-4">Story Complete</span>
          <div class="story-deck-sub">${esc(ch.label)}</div>
        </div>
        <span class="sprite-box lg story-deck-speaker">${ctx.getSpriteSvg(ev.speakerSprite || "cat_dora")}</span>
      </div>
      <p class="story-deck-body">${esc(ch.outcome || "")}</p>
      ${rewardPills ? `<div class="u-chip-row u-mb-10">${rewardPills}</div>` : ""}
      <button class="act-btn primary u-full" data-action="close-modal">Continue</button>
    `, true);
    if (ctx.renderAll) ctx.renderAll();
    return true;
  }

  function maybeTriggerYardForageStory() {
    const ev = ctx.findNextStoryForTrigger ? ctx.findNextStoryForTrigger("YARD_FORAGE") : null;
    if (!ev) return false;
    return openStoryEvent(ev.id);
  }

  function maybeTriggerMorningStory() {
    const ev = ctx.findNextStoryForTrigger ? ctx.findNextStoryForTrigger("MORNING") : null;
    if (!ev) return false;
    return openStoryEvent(ev.id);
  }

  window.PURR_STORY_EVENTS = {
    init(c) { ctx = c; },
    openStoryEvent,
    openDecisionGateDeck,
    stepStoryDeck,
    resolveAndShowOutcome,
    maybeTriggerYardForageStory,
    maybeTriggerMorningStory
  };
})();
