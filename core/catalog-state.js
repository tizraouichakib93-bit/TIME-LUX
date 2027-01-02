// Persisted cart and favourite state is revalidated against the current catalogue on every read.
// Old tabs and manually edited storage must never introduce unknown IDs or excessive quantities.
// TIME LUX — Catalogue-backed browser state
// Keeps cart/favourites/compare validation outside the UI controller.
(function (global) {
  "use strict";

  function create(products, loadStore) {
    function loadCart() {
      const raw = loadStore("timelux-cart-v3", []);
      if (!Array.isArray(raw)) return [];
      const clean = [];
      for (const entry of raw) {
        if (!entry || !Number.isSafeInteger(entry.id) || !Number.isSafeInteger(entry.qty)) continue;
        if (!products.some(product => product.id === entry.id)) continue;
        if (entry.qty < 1 || entry.qty > 5) continue;
        const existing = clean.find(item => item.id === entry.id);
        if (existing) existing.qty = Math.min(5, existing.qty + entry.qty);
        else clean.push({ id: entry.id, qty: entry.qty });
      }
      return clean;
    }

    function loadIdSet(key, maxLen = 60) {
      const raw = loadStore(key, []);
      if (!Array.isArray(raw)) return [];
      return [...new Set(raw.filter(id =>
        Number.isSafeInteger(id) && products.some(product => product.id === id)
      ))].slice(0, maxLen);
    }

    return Object.freeze({ loadCart, loadIdSet });
  }

  global.TIME_LUX_CATALOG_STATE = Object.freeze({ create });
})(window);
