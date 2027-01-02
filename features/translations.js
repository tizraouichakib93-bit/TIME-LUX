// Translations
// Applies the selected locale to text, placeholders, labels and accessible attributes.
// Missing optional keys leave the existing fallback text intact.
function applyTranslations() {
  const t = dict();
  document.documentElement.lang = lang;
  document.title = t.pageTitle;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute("content", t.metaDesc);
  $("#announcement-bar").textContent = t.announcement;

  document.querySelectorAll("[data-i18n]").forEach(n => {
    const v = getByPath(t, n.dataset.i18n);
    if (typeof v === "string") n.textContent = v;
  });

  $("#hero-line-1").textContent = t.hero.titleLine1;
  $("#hero-italic").textContent = t.hero.titleItalic;
  $("#ai-line-1").textContent = t.advisor.titleLine1;
  $("#ai-italic").textContent = t.advisor.titleItalic;
  $("#studio-line-1").textContent = t.studio.titleLine1;
  $("#studio-italic").textContent = t.studio.titleItalic;
  $("#timeline-line-1").textContent = t.timeline.titleLine1;
  $("#timeline-italic").textContent = t.timeline.titleItalic;
  $("#editorial-line-1").textContent = t.editorial.titleLine1;
  $("#editorial-italic").textContent = t.editorial.titleItalic;
  $("#security-line-1").textContent = t.security.titleLine1;
  $("#security-italic").textContent = t.security.titleItalic;
  $("#book-line-1").textContent = t.book.titleLine1;
  $("#book-italic").textContent = t.book.titleItalic;

  $("#ai-input").placeholder = t.advisor.placeholder;
  ui.search.placeholder = t.collection.searchPlaceholder;
  ui.search.setAttribute("aria-label", t.collection.searchAria);
  ui.brand.setAttribute("aria-label", t.collection.brandAria);
  ui.avail.setAttribute("aria-label", t.collection.availabilityAria);
  ui.sort.setAttribute("aria-label", t.collection.sortAria);

  document.querySelectorAll(".lang-btn").forEach(b => {
    const cur = b.dataset.lang === lang;
    b.classList.toggle("active", cur);
    b.setAttribute("aria-pressed", String(cur));
  });
  document.querySelectorAll("#filters .filter").forEach(b => {
    b.textContent = t.collection.categories[b.dataset.category] || b.dataset.category;
  });

  // Trust Marquee
  $("#trust-track").replaceChildren(
    ...[...t.trust, ...t.trust].map(label => el("span", { class: "marquee-item" }, el("b", {}, "✦"), label))
  );

  // Dropdowns
  const prevAvail = activeAvail;
  ui.avail.replaceChildren(
    el("option", { value: "all" }, t.collection.availAll),
    el("option", { value: "orderable" }, t.collection.availOrderable),
    el("option", { value: "estimate" }, t.collection.availEstimate),
    el("option", { value: "request" }, t.collection.availRequest)
  );
  ui.avail.value = prevAvail;

  const prevSort = sortMode;
  ui.sort.replaceChildren(
    el("option", { value: "featured" }, t.collection.sortFeatured),
    el("option", { value: "price-asc" }, t.collection.sortPriceAsc),
    el("option", { value: "price-desc" }, t.collection.sortPriceDesc),
    el("option", { value: "name" }, t.collection.sortName),
    el("option", { value: "brand" }, t.collection.sortBrand)
  );
  ui.sort.value = prevSort;

  populateAiControls();
  populateBrandFilter();
  renderMaisonsRibbon();
  renderHeroDots();
  renderStudio();
  renderTimeline();
  renderSecurity();
  renderBook();
  renderProducts();
  renderCart();
  renderCompareBar();
  runAiAdvisor();
  if (ui.modal.classList.contains("show")) {
    if (activeIsStudio) openStudioModal(activeAtelierIdx);
    else if (activeDetailProduct) openDetails(activeDetailProduct.id, activeAtelierIdx);
  }
}
