// Filtering and sorting operate on a copy so the canonical catalogue order remains unchanged.
// This keeps pagination, favourites and price ordering deterministic across renders.
// TIME LUX — Pure catalogue query rules
// UI state is supplied as data; this module has no DOM or storage dependency.
(function (global) {
  "use strict";

  function filterProducts(products, options = {}) {
    const {
      category = "Tous",
      brand = "Toutes",
      availability = "all",
      favorites = [],
      query = "",
      sort = "featured",
      language = "fr"
    } = options;
    const q = String(query).trim().toLowerCase();
    const favoriteIds = new Set(favorites);
    const list = products.filter(product => {
      const categoryMatch = category === "Tous" ||
        (category === "Favoris" ? favoriteIds.has(product.id) : product.category === category);
      const brandMatch = brand === "Toutes" || product.brand === brand;
      const availabilityMatch = availability === "all" ||
        (availability === "orderable" && product.orderable === true) ||
        (availability === "estimate" && product.price !== null && product.orderable !== true) ||
        (availability === "request" && product.price === null);
      const queryMatch = !q || [product.name, product.brand, product.category, product.reference, product.movement]
        .join(" ").toLowerCase().includes(q);
      return categoryMatch && brandMatch && availabilityMatch && queryMatch;
    });

    if (sort === "price-asc") list.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
    if (sort === "price-desc") list.sort((a, b) => (b.price ?? -Infinity) - (a.price ?? -Infinity));
    if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name, language));
    if (sort === "brand") list.sort((a, b) => a.brand.localeCompare(b.brand, language) || a.name.localeCompare(b.name, language));
    return list;
  }

  global.TIME_LUX_CATALOG_QUERY = Object.freeze({ filterProducts });
})(window);
