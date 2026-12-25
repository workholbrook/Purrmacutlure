// Purr-maculture v6.2.0-c2b-spring-mvp - Shared Rule-of-3 Icon & Shorthand Pill Helper (US-4.18)
// Zero em dashes, zero en dashes, zero inline styles, compact micro-SVG labels for 360px phones
(function () {
  "use strict";

  let ctx = null;

  const PILL_TONE_ICON = {
    window: "cal",
    cf: "cf",
    synergy: "plus",
    clash: "warn",
    soil: "soil",
    fam: "fam",
    crowd: "crowd",
    info: "spark"
  };

  function shortSeasonRange(raw) {
    const abbr = (ctx && ctx.SEASON_ABBR) || { Spring: "SPR", Summer: "SUM", Autumn: "AUT", Winter: "WIN" };
    let text = String(raw || "").trim();
    for (const [full, code] of Object.entries(abbr)) {
      text = text.replace(new RegExp(full, "gi"), code);
    }
    text = text.replace(/\bDay\s*/gi, "D").replace(/\s+to\s+/gi, "-").replace(/\s*,\s*/g, "/");
    return text.replace(/\s+/g, " ").trim();
  }

  function shortCropName(raw) {
    let text = String(raw || "").trim()
      .replace(/^Helps\s+/i, "")
      .replace(/^Bad\s+Neighbor\s+(?:with\s+)?/i, "")
      .replace(/^Protects\s+/i, "")
      .replace(/^Clashes\s+(?:with\s+)?/i, "")
      .replace(/\s*\([^)]*\)\s*/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const parts = text.split(" ");
    if (parts.length > 2 || text.length > 14) {
      return parts[0].slice(0, 12);
    }
    return text;
  }

  function renderPill(kind, tone, label, iconKey = "", title = "") {
    const esc = ctx.esc;
    const iKey = iconKey || PILL_TONE_ICON[kind] || "spark";
    const iconHtml = ctx.getMicroIconSvg ? ctx.getMicroIconSvg(iKey) : "";
    const titleAttr = title ? ` title="${esc(title)}"` : "";
    return `<span class="badge micro-pill ${esc(tone)}" data-pill-kind="${esc(kind)}"${titleAttr}>${iconHtml}<span>${esc(label)}</span></span>`;
  }

  function renderWindowPill(winObj, fallbackRange = "") {
    if (!winObj) {
      const txt = fallbackRange ? shortSeasonRange(fallbackRange) : "Forage";
      return renderPill("window", "neutral", txt, "cal", fallbackRange || "Seasonal forage");
    }
    const range = shortSeasonRange(winObj.rangeText || winObj.label || "");
    if (winObj.isColdFrameBoost) {
      const lbl = range ? `CF ${range}` : "CF Early";
      return renderPill("cf", "blue", lbl, "cf", winObj.label);
    }
    if (winObj.state === "IDEAL") {
      return renderPill("window", "green", range || "Now", "cal", winObj.label);
    }
    if (winObj.state === "BEFORE") {
      return renderPill("window", "blue", range ? `Early ${range}` : "Early", "cal", winObj.label);
    }
    return renderPill("window", "amber", range ? `Late ${range}` : "Late", "cal", winObj.label);
  }

  function renderGuildPill(type, rawLabel) {
    const isGood = type === "synergy" || type === "SYNERGY";
    const name = shortCropName(rawLabel);
    if (isGood) {
      return renderPill("synergy", "green", `+${name}`, "plus", rawLabel);
    }
    return renderPill("clash", "red", `!${name}`, "warn", rawLabel);
  }

  function renderEfficiencyPill(badge) {
    if (!badge || !badge.text) return "";
    const txt = String(badge.text);
    if (/crowd/i.test(txt)) return renderPill("crowd", "red", "Crowds", "crowd", txt);
    if (/soil\s*builder/i.test(txt)) return renderPill("soil", "green", "Soil+", "soil", txt);
    if (/low\s*yield/i.test(txt)) return renderPill("info", "amber", "Low Fit", "warn", txt);
    if (/companion/i.test(txt)) return renderPill("info", "neutral", "Helper", "spark", txt);
    return renderPill("info", badge.tone === "good" ? "green" : badge.tone === "red" ? "red" : badge.tone === "warn" ? "amber" : "neutral", txt, "spark", txt);
  }

  function renderRotationPill(rotation) {
    if (!rotation || rotation.status === "NEUTRAL") return "";
    if (rotation.status === "BONUS") {
      return renderPill("soil", "green", "Soil+", "soil", rotation.note || "Rotation bonus (+6 N)");
    }
    return renderPill("fam", "amber", "Same Fam", "fam", rotation.note || "Same plant family as last crop");
  }

  function renderCrowdPill() {
    return renderPill("crowd", "red", "Crowds", "crowd", "Main crop in a Companion spot crowds the bed");
  }

  function renderPillLegend() {
    const rows = [
      [renderWindowPill({ state: "IDEAL", rangeText: "SPR D6-14", label: "Ideal window" }), "Best season & day range"],
      [renderGuildPill("synergy", "Helps Kale"), "Good neighbor pair"],
      [renderGuildPill("clash", "Bad Neighbor with Fennel"), "Clashing neighbor pair"],
      [renderPill("soil", "green", "Soil+", "soil"), "Rotation boost or soil builder"],
      [renderPill("fam", "amber", "Same Fam", "fam"), "Same family as previous crop"],
      [renderCrowdPill(), "Main crop crowding helper spot"]
    ];
    return `<div class="pill-legend">${rows.map(([p, desc]) => `<div class="pill-legend-row">${p}<span>${ctx.esc(desc)}</span></div>`).join("")}</div>`;
  }

  window.PURR_UI_PILLS = {
    init(c) { ctx = c; },
    shortSeasonRange,
    shortCropName,
    renderPill,
    renderWindowPill,
    renderGuildPill,
    renderEfficiencyPill,
    renderRotationPill,
    renderCrowdPill,
    renderPillLegend
  };
})();
