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
  let retrackRaf = 0;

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

  function setBodyLocked(locked) {
    if (typeof document === "undefined" || !document.body) return;
    document.body.classList.toggle("spotlight-open", !!locked);
  }

  function setCutoutRect(rect) {
    const styleEl = ensureVarsStyle();
    if (!styleEl) return;
    const pad = 4;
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
      if (activeTour) scheduleRetrack();
    });
  }

  function markTourSeen(tour) {
    if (!tour || !ctx) return;
    ctx.setFlag(tour.flagKey, "1");
    if (tour.guideUnlockFlag) ctx.setFlag(tour.guideUnlockFlag, "1");
    if (tour.unlockModalFlag) ctx.setFlag(tour.unlockModalFlag, "1");
    ctx.saveDb();
  }

  function findStrictTargetEl(step) {
    if (!step || typeof document === "undefined") return null;
    if (step.selector) {
      const hit = document.querySelector(step.selector);
      if (hit) return hit;
    }
    if (step.fallbackSelector) {
      const fb = document.querySelector(step.fallbackSelector);
      if (fb) return fb;
    }
    return null;
  }

  function findTargetEl(step) {
    return findStrictTargetEl(step) || (typeof document !== "undefined" ? (document.getElementById("app-main") || document.body) : null);
  }

  // Guardrail #1: scroll target cleanly into view BEFORE locking body.spotlight-open and measuring rect
  function positionCurrentStep(scrollFirst = true) {
    if (!activeTour) return;
    if (ctx && ctx.isModalOpen && ctx.isModalOpen()) {
      closeTour(true, false);
      return;
    }
    const step = activeTour.steps[stepIdx];
    const target = findStrictTargetEl(step);
    if (!target || typeof target.getBoundingClientRect !== "function") {
      closeTour(true, false);
      return;
    }
    if (scrollFirst) {
      setBodyLocked(false);
      if (typeof target.scrollIntoView === "function") {
        try { target.scrollIntoView({ block: "center", behavior: "instant" }); } catch (_) {}
      }
      setBodyLocked(true);
    }
    const rect = target.getBoundingClientRect();
    if (!rect || (rect.width === 0 && rect.height === 0)) {
      closeTour(true, false);
      return;
    }
    setCutoutRect(rect);
  }

  function scheduleRetrack() {
    if (!activeTour) return;
    if (typeof requestAnimationFrame !== "function") {
      positionCurrentStep(false);
      return;
    }
    if (retrackRaf) return;
    retrackRaf = requestAnimationFrame(() => {
      retrackRaf = 0;
      if (!activeTour) return;
      if (ctx && ctx.isModalOpen && ctx.isModalOpen()) {
        closeTour(true, false);
        return;
      }
      positionCurrentStep(false);
    });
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
    positionCurrentStep(true);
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

  function closeTour(markDone = true, triggerRender = true) {
    const finishedTour = activeTour;
    activeTour = null;
    stepIdx = 0;
    if (retrackRaf && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(retrackRaf);
      retrackRaf = 0;
    }
    setBodyLocked(false);
    if (rootEl) rootEl.classList.add("is-hidden");
    if (ringEl) ringEl.setAttribute("aria-hidden", "true");
    const styleEl = ensureVarsStyle();
    if (styleEl) styleEl.textContent = ":root { --spot-top: 0px; --spot-left: 0px; --spot-w: 0px; --spot-h: 0px; }";
    if (markDone && finishedTour) {
      markTourSeen(finishedTour);
    }
    if (triggerRender && ctx && typeof ctx.renderAll === "function") ctx.renderAll();
  }

  function nextStep() {
    if (!activeTour) return;
    if (ctx && ctx.isModalOpen && ctx.isModalOpen()) {
      closeTour(true, false);
      return;
    }
    if (stepIdx < activeTour.steps.length - 1) {
      const candidateIdx = stepIdx + 1;
      const nextEl = findStrictTargetEl(activeTour.steps[candidateIdx]);
      if (!nextEl) {
        closeTour(true, false);
        return;
      }
      stepIdx = candidateIdx;
      renderStepCard();
    } else {
      closeTour(true, true);
    }
  }

  function prevStep() {
    if (!activeTour || stepIdx <= 0) return;
    stepIdx -= 1;
    renderStepCard();
  }

  // BUG-14: Auto-advance when player taps the currently highlighted target control
  function onTargetAction(el, preMatched = false) {
    if (!activeTour || !el) return false;
    const act = el.getAttribute ? el.getAttribute("data-action") : "";
    if (act === "spotlight-next" || act === "spotlight-back" || act === "spotlight-skip") return false;
    const step = activeTour.steps[stepIdx];
    const target = preMatched ? true : findTargetEl(step);
    const hit = preMatched || (target && el && (el === target || (target.contains && target.contains(el)) || (el.contains && el.contains(target))));
    if (!hit) return false;
    if (ctx && ctx.isModalOpen && ctx.isModalOpen()) {
      closeTour(true, false);
      return true;
    }
    if (stepIdx < activeTour.steps.length - 1) {
      stepIdx += 1;
      const nextEl = findStrictTargetEl(activeTour.steps[stepIdx]);
      if (!nextEl) {
        closeTour(true, false);
      } else {
        renderStepCard();
      }
    } else {
      closeTour(true, false);
    }
    return true;
  }

  function matchesCurrentTarget(el) {
    if (!activeTour || !el) return false;
    const act = el.getAttribute ? el.getAttribute("data-action") : "";
    if (act === "spotlight-next" || act === "spotlight-back" || act === "spotlight-skip") return false;
    const target = findStrictTargetEl(activeTour.steps[stepIdx]);
    if (!target) return false;
    return el === target || !!(target.contains && target.contains(el)) || !!(el.contains && el.contains(target));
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

  function getActiveStep() {
    return activeTour ? { tourId: activeTour.id, stepIdx, total: activeTour.steps.length } : null;
  }

  window.PURR_SPOTLIGHT = {
    init(c) { ctx = c; },
    startTour,
    closeTour,
    nextStep,
    prevStep,
    scheduleRetrack,
    matchesCurrentTarget,
    onTargetAction,
    resetAllTours,
    isTourActive,
    getActiveStep
  };
})();
