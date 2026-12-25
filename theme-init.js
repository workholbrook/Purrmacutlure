// Purr-maculture v6.2.0-c2b-spring-mvp - Flash-Free Theme Boot Resolver
// Synchronous head script: zero inline JS, zero style mutations, zero em/en dashes
(function () {
  "use strict";

  var KEY = "purrmaculture_theme_mode";
  var VALID = { system: true, light: true, dark: true };

  function normalize(mode) {
    return VALID[mode] ? mode : "system";
  }

  function readStored() {
    try {
      return typeof localStorage !== "undefined" ? normalize(localStorage.getItem(KEY)) : "system";
    } catch (_) {
      return "system";
    }
  }

  function resolveTheme(mode) {
    var m = normalize(mode);
    if (m === "dark" || m === "light") return m;
    try {
      if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
        return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      }
    } catch (_) {}
    return "light";
  }

  function applyTheme(mode) {
    var resolved = resolveTheme(mode);
    try {
      if (typeof document !== "undefined" && document.documentElement) {
        document.documentElement.dataset.theme = resolved;
      }
    } catch (_) {}
    return resolved;
  }

  applyTheme(readStored());

  if (typeof window !== "undefined") {
    window.PURR_THEME = { KEY: KEY, normalize: normalize, readStored: readStored, resolveTheme: resolveTheme, applyTheme: applyTheme };
  }
})();
