// Purr-maculture v6.2.0-c2a-spring-mvp - US-1.6 Four-Panel Spotlight Walkthrough Engine
// Zero inline style property mutations: positions cutout by updating textContent on <style id="purr-spotlight-vars">
// BUG-12 + BUG-11 no-deadlock rule: completing OR skipping/closing planting_first_visit marks SQLite seen flags immediately.
(function () {
  "use strict";

  let ctx = null;
  let activeTour = null;
  let stepIdx = 0;
  let rootEl = null;
  let cardEl = null;
  let ringEl = null;
  let varsStyleEl = null;

  function getTours() {
    const exp = ctx && ctx.getStoryExpansion ? ctx.getStoryExpansion() : null;
    return (exp && exp.spotlightTours) || {};
  }

  function ensureVarsStyle() {
    if (varsStyleEl) return varsStyleEl;
    if (typeof document === "undefined") return null;
    varsStyleEl = document.getElementById("purr-spotlight-vars");
    if (!varsStyleEl) {
      varsStyleEl = document.createElement("style");
      varsStyleEl.id = "purr-spotlight-vars";
      document.head.appendChild(varsStyleEl);
    }
    return varsStyleEl;
  }

  function setCutoutRect(rect) {
    const styleEl = ensureVarsStyle();
    if (!styleEl) return;
    const pad = 6;
    const vw = typeof window !== "undefined" ? window.innerWidth : 390;
    const vh = typeof window !== "undefined" ? window.innerHeight : 844;
    const top = Math.max(0, Math.round(rect.top - pad));
    const left = Math.max(0, Math.round(rect.left - pad));
    const w = Math.min(vw - left, Math.max(0, Math.round(rect.width + pad * 2)));
    const h = Math.min(vh - top, Math.max(0, Math.round(rect.height + pad * 2)));
    styleEl.textContent = `:root { --spot-top: ${top}px; --spot-left: ${left}px; --spot-w: ${w}px; --spot-h: ${h}px; }`;
    if (cardEl) {
      const placeAbove = (top + h) > vh * 0.56;
      cardEl.classList.toggle("pos-above", placeAbove);
      cardEl.classList.toggle("pos-below", !placeAbove);
    }
  }

  function ensureDom() {
    if (rootEl || typeof document === "undefined") return;
    rootEl = document.createElement("div");
    rootEl.id = "purr-spot-root";
    rootEl.className = "purr-spot-root is-hidden";
    rootEl.setAttribute("role", "dialog");
    rootEl.setAttribute("aria-modal", "false");
    rootEl.innerHTML = `
      <div class="purr-spot-panel purr-spot-top" data-action="spotlight-skip"></div>
      <div class="purr-spot-panel purr-spot-bottom" data-action="spotlight-skip"></div>
      <div class="purr-spot-panel purr-spot-left" data-action="spotlight-skip"></div>
      <div class="purr-spot-panel purr-spot-right" data-action="spotlight-skip"></div>
      <div class="purr-spot-ring" aria-hidden="true"></div>
      <div class="purr-spot-card pos-below" id="purr-spot-card"></div>
    `;
    document.body.appendChild(rootEl);
    ringEl = rootEl.querySelector(".purr-spot-ring");
    cardEl = rootEl.querySelector("#purr-spot-card");
    window.addEventListener("resize", () => {
      if (activeTour) positionCurrentStep();
    });
  }

  function markTourSeen(tour) {
    if (!tour || !ctx) return;
    ctx.setFlag(tour.flagKey, "1");
    if (tour.guideUnlockFlag) ctx.setFlag(tour.guideUnlockFlag, "1");
    if (tour.unlockModalFlag) ctx.setFlag(tour.unlockModalFlag, "1");
    ctx.saveDb();
  }

  function findTargetEl(step) {
    if (!step || typeof document === "undefined") return null;
    if (step.selector) {
      const hit = document.querySelector(step.selector);
      if (hit) return hit;
    }
    if (step.fallbackSelector) {
      const fb = document.querySelector(step.fallbackSelector);
      if (fb) return fb;
    }
    return document.getElementById("app-main") || document.body;
  }

  function positionCurrentStep() {
    if (!activeTour) return;
    const step = activeTour.steps[stepIdx];
    const target = findTargetEl(step);
    if (!target || typeof target.getBoundingClientRect !== "function") return;
    if (typeof target.scrollIntoView === "function") {
      try { target.scrollIntoView({ block: "center", behavior: "instant" }); } catch (_) {}
    }
    const rect = target.getBoundingClientRect();
    setCutoutRect(rect);
  }

  function renderStepCard() {
    if (!activeTour || !cardEl) return;
    const esc = ctx.esc;
    const total = activeTour.steps.length;
    const step = activeTour.steps[stepIdx];
    const isLast = stepIdx === total - 1;
    cardEl.innerHTML = `
      <div class="purr-spot-meta">
        <span class="badge green">${esc(activeTour.title)} (${stepIdx + 1}/${total})</span>
        <button class="act-btn secondary compact" data-action="spotlight-skip">Skip</button>
      </div>
      <h4 class="purr-spot-title">${esc(step.title)}</h4>
      <p class="purr-spot-line"><strong>What it does:</strong> ${esc(step.whatItDoes)}</p>
      <p class="purr-spot-line"><strong>How it helps:</strong> ${esc(step.howItHelps)}</p>
      <div class="purr-spot-nav">
        <button class="act-btn secondary compact" data-action="spotlight-back" ${stepIdx === 0 ? "disabled" : ""}>Back</button>
        <div class="purr-spot-nav-group">
          <button class="act-btn primary compact" data-action="spotlight-next">${isLast ? "Done" : "Next"}</button>
        </div>
      </div>
    `;
    positionCurrentStep();
  }

  function startTour(tourId, force = false) {
    const tour = getTours()[tourId];
    if (!tour || !ctx) return false;
    const seen = ctx.getFlag(tour.flagKey, "0") === "1";
    if (!force && seen) return false;

    // Headless Node safety: mark seen immediately if no DOM exists
    if (typeof document === "undefined" || !document.body) {
      markTourSeen(tour);
      return true;
    }
    if (ctx.isModalOpen && ctx.isModalOpen() && !force) return false;

    ensureDom();
    activeTour = tour;
    stepIdx = 0;
    // Mark seen right away on BUG-12 planting tour so closing/reloading never deadlocks planting
    if (tourId === "planting_first_visit") {
      markTourSeen(tour);
    }
    rootEl.classList.remove("is-hidden");
    renderStepCard();
    return true;
  }

  function closeTour(markDone = true) {
    const finishedTour = activeTour;
    activeTour = null;
    stepIdx = 0;
    if (rootEl) rootEl.classList.add("is-hidden");
    if (ringEl) ringEl.setAttribute("aria-hidden", "true");
    const styleEl = ensureVarsStyle();
    if (styleEl) styleEl.textContent = ":root { --spot-top: 0px; --spot-left: 0px; --spot-w: 0px; --spot-h: 0px; }";
    if (markDone && finishedTour) {
      markTourSeen(finishedTour);
    }
    if (ctx && typeof ctx.renderAll === "function") ctx.renderAll();
  }

  function nextStep() {
    if (!activeTour) return;
    if (stepIdx < activeTour.steps.length - 1) {
      stepIdx += 1;
      renderStepCard();
    } else {
      closeTour(true);
    }
  }

  function prevStep() {
    if (!activeTour || stepIdx <= 0) return;
    stepIdx -= 1;
    renderStepCard();
  }

  function resetAllTours() {
    if (!ctx) return;
    for (const t of Object.values(getTours())) {
      ctx.setFlag(t.flagKey, "0");
    }
    ctx.saveDb();
    if (ctx.showToast) ctx.showToast("All 4 spotlight tours reset!");
  }

  function isTourActive() {
    return !!activeTour;
  }

  window.PURR_SPOTLIGHT = {
    init(c) { ctx = c; },
    startTour,
    closeTour,
    nextStep,
    prevStep,
    resetAllTours,
    isTourActive
  };
})();
