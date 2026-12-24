// Purr-maculture v6.2.0-c2a-spring-mvp - CSP-Safe Story Expansion Modal Renderer
// Uses shared esc(), data-action delegation, zero inline styles, zero style property mutations, zero em/en dashes.
(function () {
  "use strict";

  let ctx = null;

  function formatFinderCallout(ev) {
    if (!ev || !ev.finderCalloutTemplate) return "";
    const active = ctx.getActiveCat ? ctx.getActiveCat() : null;
    if (active && active.cat_id === "CAT_DORA") {
      return ev.doraDirectLine || ev.finderCalloutTemplate.replace("{FINDER}", "Dora");
    }
    const name = active ? active.name : "Hope";
    return ev.finderCalloutTemplate.replace("{FINDER}", name);
  }

  function openStoryEvent(storyId) {
    const ev = ctx.findStoryById ? ctx.findStoryById(storyId) : null;
    if (!ev) return false;
    const esc = ctx.esc;
    ctx.setModalReopen(null);

    const finderLine = formatFinderCallout(ev);
    const paras = [];
    if (finderLine) paras.push(`<p class="u-note"><strong>${esc(finderLine)}</strong></p>`);
    for (const p of (ev.body || [])) {
      paras.push(`<p class="u-note">${esc(p)}</p>`);
    }

    const eduHtml = ev.eduNote
      ? `<div class="takeaway-box u-mb-10"><strong>Permaculture Note:</strong> ${esc(ev.eduNote)}</div>`
      : "";

    const choicesHtml = (ev.choices || []).map((ch) => `
      <button class="decision-choice-btn" data-action="resolve-story-choice" data-story-id="${esc(ev.id)}" data-choice-id="${esc(ch.choice_id)}">
        <span class="decision-choice-title">${esc(ch.label)}</span>
        <span class="decision-choice-sub">${esc(ch.sublabel || "")}</span>
      </button>
    `).join("");

    ctx.openModal(ev.title, `
      ${ctx.renderSpriteHeader(ev.speakerSprite || "cat_dora", "amber", ev.badge || "Story Event", ev.code || "", "u-mb-8")}
      ${paras.join("")}
      ${eduHtml}
      <div class="u-stack">${choicesHtml}</div>
    `, false);
    return true;
  }

  function resolveAndShowOutcome(storyId, choiceId) {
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
      ${ctx.renderSpriteHeader(ev.speakerSprite || "cat_dora", "green", "Story Complete", ch.label, "u-mb-8")}
      <p class="u-note">${esc(ch.outcome || "")}</p>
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
    resolveAndShowOutcome,
    maybeTriggerYardForageStory,
    maybeTriggerMorningStory
  };
})();
