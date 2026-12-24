// Purr-maculture v6.2.0-c2a-spring-mvp - Declarative SVG Sprite & Scene Registry (Rule of 3)
// Zero em dashes, zero en dashes, preserves canonical coats (BUG-7) and data-sprite-key hooks
(function () {
  "use strict";

  let ctx = null;
  const esc = (s) => (ctx && ctx.esc ? ctx.esc(s) : String(s == null ? "" : s));

  function wrapSvg(viewBox, key, body) {
    return `<svg viewBox="${viewBox}" data-sprite-key="${esc(key)}">${body}</svg>`;
  }

  // Rule of 3: Data-driven cat coat renderer (Hope, Dora, Treegle, Doc)
  const CAT_SPECS = {
    cat_hope: {
      ear: "#18181b", earTipX: 10, earIn: "#f9a8d4", earInOp: 0.6,
      head: "#1f2937", headY: 20, headR: 11,
      bib: "M18 19 L11 27 A11 11 0 0 0 25 27 Z", bibCol: "#ffffff",
      muzzleRx: 5.5, muzzleRy: 4, muzzleCol: "#ffffff",
      eyeY: 18.2, eyeLx: 14, eyeRx: 22, eyeR: 1.8, eyeCol: "#fef08a",
      pupilCol: "#111827", pupilR: 0.9, noseY: 22.8, noseCol: "#f472b6"
    },
    cat_dora: {
      ear: "#92400e", earTipX: 9, earIn: "#fde68a", earInOp: 0.7,
      head: "#b45309", headY: 20.5, headR: 10.4,
      stripes: [
        "M15 11.5 L16 15 M18 11 L18 15.5 M21 11.5 L20 15",
        "M9 19 L12 19.5 M27 19 L24 19.5"
      ],
      stripeCol: "#451a03",
      muzzleRx: 5.2, muzzleRy: 3.7, muzzleCol: "#fef3c7",
      eyeY: 18.8, eyeLx: 14.2, eyeRx: 21.8, eyeR: 1.9, eyeCol: "#86efac",
      pupilCol: "#1f2937", pupilR: 0.95, noseY: 23, noseCol: "#f472b6"
    },
    cat_treegle: {
      ear: "#475569", earTipX: 10, earIn: "#e2e8f0", earInOp: 0.65,
      head: "#64748b", headY: 20, headR: 11,
      bib: "M18 18.5 L11.5 27.5 A11 11 0 0 0 24.5 27.5 Z", bibCol: "#f8fafc",
      muzzleRx: 5.8, muzzleRy: 4, muzzleCol: "#f8fafc",
      eyeY: 18.3, eyeLx: 14, eyeRx: 22, eyeR: 1.8, eyeCol: "#fde68a",
      pupilCol: "#1e293b", pupilR: 0.9, noseY: 22.8, noseCol: "#f472b6"
    },
    cat_doc: {
      ear: "#5c3d1e", earTipX: 10,
      head: "#78552b", headY: 20, headR: 11,
      stripes: [
        "M14.5 10.8 L15.5 15 M18 10.2 L18 15.2 M21.5 10.8 L20.5 15",
        "M8.5 19 L12 19.5 M8.8 22 L12 21.8 M27.5 19 L24 19.5 M27.2 22 L24 21.8"
      ],
      stripeCol: "#3b2310",
      muzzleRx: 5.5, muzzleRy: 3.8, muzzleCol: "#e7d7c1",
      eyeY: 18.5, eyeLx: 14, eyeRx: 22, eyeR: 1.8, eyeCol: "#bef264",
      pupilCol: "#1f2937", pupilR: 0.9, noseY: 22.6, noseCol: "#b45309"
    }
  };

  function renderCatSvg(key, s) {
    const innerEars = s.earIn
      ? `<polygon points="8.5,13 10.6,${s.earTipX === 9 ? 5.5 : 6.8} 14,11" fill="${s.earIn}" opacity="${s.earInOp}"/>` +
        `<polygon points="27.5,13 25.4,${s.earTipX === 9 ? 5.5 : 6.8} 22,11" fill="${s.earIn}" opacity="${s.earInOp}"/>`
      : "";
    const bib = s.bib ? `<path d="${s.bib}" fill="${s.bibCol}"/>` : "";
    const stripes = (s.stripes || [])
      .map((d, idx) => `<path d="${d}" stroke="${s.stripeCol}" stroke-width="${idx === 0 ? 1.3 : 1.2}" stroke-linecap="round"/>`)
      .join("");
    const noseTop = (s.noseY - 1.8).toFixed(1);
    return wrapSvg("0 0 36 36", key,
      `<polygon points="6,15 ${s.earTipX},${s.earTipX === 9 ? 2 : 4} 16,11" fill="${s.ear}"/>` +
      `<polygon points="30,15 ${36 - s.earTipX},${s.earTipX === 9 ? 2 : 4} 20,11" fill="${s.ear}"/>` +
      innerEars +
      `<circle cx="18" cy="${s.headY}" r="${s.headR}" fill="${s.head}"/>` +
      bib + stripes +
      `<ellipse cx="18" cy="24.5" rx="${s.muzzleRx}" ry="${s.muzzleRy}" fill="${s.muzzleCol}"/>` +
      `<circle cx="${s.eyeLx}" cy="${s.eyeY}" r="${s.eyeR}" fill="${s.eyeCol}"/>` +
      `<circle cx="${s.eyeRx}" cy="${s.eyeY}" r="${s.eyeR}" fill="${s.eyeCol}"/>` +
      `<circle cx="${(s.eyeLx + 0.2).toFixed(1)}" cy="${s.eyeY}" r="${s.pupilR}" fill="${s.pupilCol}"/>` +
      `<circle cx="${(s.eyeRx + 0.2).toFixed(1)}" cy="${s.eyeY}" r="${s.pupilR}" fill="${s.pupilCol}"/>` +
      `<polygon points="18,${s.noseY} 16.4,${noseTop} 19.6,${noseTop}" fill="${s.noseCol}"/>`
    );
  }

  const CRITTER_COLORS = {
    critter_chipmunk: "#b45309",
    critter_squirrel: "#c2410c",
    critter_opossum: "#6b7280",
    critter_turtle: "#15803d",
    critter_rabbit: "#9ca3af",
    critter_felix: "#1f2937",
    critter_rocky: "#475569"
  };

  const CROP_COLORS = {
    crop_kale: "#15803d",
    crop_luffa: "#65a30d",
    crop_clover: "#16a34a",
    crop_catmint: "#8b5cf6",
    crop_beans: "#16a34a",
    crop_squash: "#ca8a04",
    crop_corn: "#facc15",
    crop_onion: "#22c55e",
    crop_pea: "#4ade80",
    crop_plantain: "#4d7c0f",
    crop_yarrow: "#94a3b8",
    crop_creeping_charlie: "#7c3aed",
    crop_raspberry: "#be123c"
  };

  const ROUND_FRUIT_COLORS = {
    crop_tomato: "#dc2626",
    crop_pepper: "#16a34a"
  };

  const TAPROOT_COLORS = {
    crop_daikon: "#f1f5f9",
    crop_carrot: "#ea580c"
  };

  const FLOWER_COLORS = {
    crop_nasturtium: "#f97316",
    crop_marigold: "#eab308",
    crop_dandelion: "#eab308",
    crop_calendula: "#eab308"
  };

  const STATIC_SPRITES = {
    crop_empty:
      `<ellipse cx="18" cy="24" rx="12" ry="5" fill="#b59d7e" opacity="0.55"/>` +
      `<path d="M18 12 V24 M12 18 H24" stroke="#6b563e" stroke-width="2.6" stroke-linecap="round"/>`,
    cold_frame:
      `<rect x="4" y="16" width="28" height="14" rx="2" fill="#b45309"/>` +
      `<polygon points="4,16 10,7 32,12 32,16" fill="#bae6fd" stroke="#0369a1" stroke-width="1.6"/>` +
      `<line x1="18" y1="9" x2="18" y2="16" stroke="#0369a1" stroke-width="1.3"/>` +
      `<path d="M13 26 C13 21, 17 21, 17 26 M21 26 C21 21, 25 21, 25 26" stroke="#86efac" stroke-width="2" fill="none"/>`,
    item_window_pane:
      `<rect x="5" y="7" width="26" height="22" rx="2" fill="#bae6fd" stroke="#78350f" stroke-width="2.6"/>` +
      `<line x1="18" y1="7" x2="18" y2="29" stroke="#78350f" stroke-width="2"/>` +
      `<line x1="5" y1="18" x2="31" y2="18" stroke="#78350f" stroke-width="2"/>` +
      `<line x1="9" y1="12" x2="14" y2="10" stroke="#ffffff" stroke-width="1.6" opacity="0.8"/>`,
    item_watering_can:
      `<rect x="11" y="15" width="14" height="13" rx="3" fill="#15803d"/>` +
      `<path d="M25 20 L32 14" stroke="#15803d" stroke-width="3" stroke-linecap="round"/>` +
      `<circle cx="32.5" cy="13.5" r="2.2" fill="#38bdf8"/>` +
      `<path d="M11 17 C6 17, 6 26, 11 26" stroke="#14532d" stroke-width="2.2" fill="none"/>` +
      `<path d="M13 15 C13 9, 23 9, 23 15" stroke="#14532d" stroke-width="2" fill="none"/>`,
    item_raspberry_start:
      `<path d="M18 28 V10" stroke="#78350f" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M18 20 L12 14 M18 17 L24 12" stroke="#78350f" stroke-width="2" stroke-linecap="round"/>` +
      `<path d="M18 27 L12 31 M18 27 L24 31 M18 27 L18 32" stroke="#d97706" stroke-width="1.6" stroke-linecap="round"/>` +
      `<circle cx="24" cy="12" r="2" fill="#86efac"/><circle cx="12" cy="14" r="2" fill="#86efac"/>`,
    item_raspberry:
      `<circle cx="18" cy="21" r="4.2" fill="#be123c"/><circle cx="13.5" cy="19" r="3.6" fill="#e11d48"/>` +
      `<circle cx="22.5" cy="19" r="3.6" fill="#e11d48"/><circle cx="15.5" cy="24.5" r="3.6" fill="#9f1239"/>` +
      `<circle cx="20.5" cy="24.5" r="3.6" fill="#9f1239"/>` +
      `<path d="M18 15 L14 9 M18 15 L22 9 M18 15 L18 7" stroke="#15803d" stroke-width="2" stroke-linecap="round"/>`,
    compost:
      `<rect x="5" y="10" width="26" height="20" rx="3" fill="#92400e"/>` +
      `<line x1="5" y1="16" x2="31" y2="16" stroke="#78350f" stroke-width="1.5"/>` +
      `<line x1="5" y1="22" x2="31" y2="22" stroke="#78350f" stroke-width="1.5"/>` +
      `<ellipse cx="18" cy="10" rx="11" ry="4" fill="#44403c"/>` +
      `<path d="M14 7 Q18 3 22 7" stroke="#16a34a" stroke-width="2" fill="none"/>`,
    biochar:
      `<ellipse cx="18" cy="27" rx="13" ry="5" fill="#57534e"/>` +
      `<path d="M18 6 C23 13, 25 18, 22 24 C19 27, 15 27, 13 23 C11 18, 14 13, 18 6 Z" fill="#ea580c"/>` +
      `<path d="M18 13 C20 17, 21 20, 18 23 C15 21, 16 17, 18 13 Z" fill="#fde047"/>`,
    item_leaves:
      `<path d="M8 26 C8 12, 22 8, 28 8 C28 18, 22 28, 8 26 Z" fill="#d97706" stroke="#78350f" stroke-width="1.4"/>` +
      `<path d="M9 25 L24 12" stroke="#fef3c7" stroke-width="1.4"/>`,
    item_tea:
      `<rect x="7" y="13" width="18" height="15" rx="4" fill="#15803d"/>` +
      `<path d="M25 16 C30 16, 30 24, 25 24" stroke="#15803d" stroke-width="2.5" fill="none"/>` +
      `<path d="M13 10 Q15 6 13 4 M19 10 Q21 6 19 4" stroke="#64748b" stroke-width="1.5" fill="none"/>`
  };
  STATIC_SPRITES.item_compost = STATIC_SPRITES.compost;
  STATIC_SPRITES.item_biochar = STATIC_SPRITES.biochar;

  function getSpriteSvg(key) {
    const k = key || "crop_empty";
    if (CAT_SPECS[k]) return renderCatSvg(k, CAT_SPECS[k]);
    if (k.startsWith("critter_")) {
      const fill = CRITTER_COLORS[k] || "#92400e";
      return wrapSvg("0 0 36 36", k,
        `<circle cx="18" cy="18" r="15" fill="${fill}" opacity="0.18"/>` +
        `<circle cx="12" cy="11" r="4" fill="${fill}"/><circle cx="24" cy="11" r="4" fill="${fill}"/>` +
        `<circle cx="18" cy="20" r="9.5" fill="${fill}"/>` +
        `<circle cx="14.8" cy="18.5" r="1.5" fill="#fff"/><circle cx="21.2" cy="18.5" r="1.5" fill="#fff"/>` +
        `<circle cx="18" cy="22" r="1.8" fill="#fde68a"/>`
      );
    }
    if (STATIC_SPRITES[k]) return wrapSvg("0 0 36 36", k, STATIC_SPRITES[k]);
    if (ROUND_FRUIT_COLORS[k]) {
      return wrapSvg("0 0 36 36", k,
        `<circle cx="18" cy="21" r="10" fill="${ROUND_FRUIT_COLORS[k]}"/>` +
        `<path d="M18 11 L14 7 M18 11 L22 7 M18 11 L18 5" stroke="#15803d" stroke-width="2.2" stroke-linecap="round"/>`
      );
    }
    if (TAPROOT_COLORS[k]) {
      return wrapSvg("0 0 36 36", k,
        `<polygon points="12,14 24,14 18,32" fill="${TAPROOT_COLORS[k]}" stroke="#64748b" stroke-width="1.2"/>` +
        `<path d="M18 14 L12 6 M18 14 L18 4 M18 14 L24 6" stroke="#16a34a" stroke-width="2.2" stroke-linecap="round"/>`
      );
    }
    if (FLOWER_COLORS[k]) {
      const col = FLOWER_COLORS[k];
      return wrapSvg("0 0 36 36", k,
        `<circle cx="18" cy="11" r="5" fill="${col}"/><circle cx="25" cy="18" r="5" fill="${col}"/>` +
        `<circle cx="18" cy="25" r="5" fill="${col}"/><circle cx="11" cy="18" r="5" fill="${col}"/>` +
        `<circle cx="18" cy="18" r="4.5" fill="#b45309"/>`
      );
    }
    const fill = CROP_COLORS[k] || "#4d7c0f";
    return wrapSvg("0 0 36 36", k,
      `<circle cx="18" cy="18" r="14" fill="${fill}" opacity="0.18"/>` +
      `<path d="M18 29 V13 M18 18 C11 16, 10 9, 18 8 C26 9, 25 16, 18 18 Z" fill="${fill}" stroke="#1f3a25" stroke-width="1.4"/>`
    );
  }

  function getSceneSvg(sceneKey) {
    if (sceneKey && sceneKey.startsWith("sleep_")) {
      return wrapSvg("0 0 80 80", sceneKey,
        `<circle cx="62" cy="18" r="10" fill="#fde68a"/>` +
        `<circle cx="66" cy="15" r="8" fill="#1b263b"/>` +
        `<circle cx="22" cy="16" r="1.5" fill="#fef3c7"/><circle cx="38" cy="12" r="1.5" fill="#fef3c7"/>` +
        `<ellipse cx="40" cy="60" rx="28" ry="12" fill="#64748b"/>` +
        `<circle cx="28" cy="54" r="9" fill="#1f2937"/><circle cx="50" cy="55" r="8" fill="#b45309"/>` +
        `<text x="48" y="38" fill="#fde68a" font-size="12" font-weight="800">Zzz</text>`
      );
    }
    if (sceneKey === "intro_screens") {
      return wrapSvg("0 0 80 80", "intro_screens",
        `<rect x="10" y="16" width="60" height="38" rx="6" fill="#0f172a" stroke="#93c5fd" stroke-width="2.5"/>` +
        `<text x="40" y="40" text-anchor="middle" fill="#38bdf8" font-size="14" font-weight="800">AI</text>` +
        `<rect x="30" y="54" width="20" height="6" fill="#475569"/>` +
        `<rect x="20" y="60" width="40" height="4" rx="2" fill="#64748b"/>`
      );
    }
    return wrapSvg("0 0 80 80", sceneKey || "intro_yard",
      `<circle cx="60" cy="20" r="11" fill="#fde047"/>` +
      `<rect x="8" y="54" width="64" height="18" rx="4" fill="#15803d"/>` +
      `<path d="M22 54 C22 38, 34 38, 34 54 M44 54 C44 34, 58 34, 58 54" stroke="#86efac" stroke-width="4" fill="none"/>` +
      `<circle cx="24" cy="48" r="8" fill="#1f2937"/>`
    );
  }

  window.PURR_SPRITES = {
    init(c) { ctx = c; },
    getSpriteSvg,
    getSceneSvg
  };
})();
