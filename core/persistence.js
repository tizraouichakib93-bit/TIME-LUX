// Centralize storage reads and URL validation: browser storage and incoming URLs are untrusted inputs.
// Keeping this boundary shared prevents each feature from implementing weaker validation.
// TIME LUX — Core persistence and URL policy
(function (global) {
  "use strict";
  function safeUrl(value, allowLocalAsset = false) {
    if (typeof value !== "string" || !value.trim()) return "";
    const candidate = value.trim();
    if (allowLocalAsset && /^assets\/[a-zA-Z0-9._/-]+\.(jpg|jpeg|png|webp|avif|svg)$/i.test(candidate) && !candidate.includes("..")) return candidate;
    try { const url = new URL(candidate); return url.protocol === "https:" && !url.username && !url.password ? url.href : ""; }
    catch { return ""; }
  }
  function loadStore(key, fallback) {
    try { return JSON.parse(global.localStorage.getItem(key) || "null") ?? fallback; }
    catch { return fallback; }
  }
  function saveStore(key, value) {
    try { global.localStorage.setItem(key, JSON.stringify(value)); }
    catch { /* Storage may be unavailable or full. */ }
  }
  function loadLang() {
    try {
      const value = global.localStorage.getItem("timelux-lang");
      return value === "en" || value === "fr" ? value : "fr";
    } catch { return "fr"; }
  }
  global.TIME_LUX_CORE = Object.freeze({ safeUrl, loadStore, saveStore, loadLang });
})(window);
