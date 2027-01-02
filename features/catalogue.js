// Studio 10-Angle Showcase
// Renders the ten-view studio from the dedicated local studio data module.
// Image loading stays lazy so the first screen is not blocked by below-the-fold frames.
function renderStudio() {
  const t = dict().studio;
  const frames = studioShowcase.frames || [];
  if (!frames.length) return;
  const cur = frames[activeStudioIdx] || frames[0];
  const meta = t.frames[activeStudioIdx] || { label: "", caption: "" };
  const img = $("#studio-featured-img");
  img.src = safeUrl(cur.src, true);
  img.alt = `${studioShowcase.name} — ${meta.label}`;
  $("#studio-frame-label").textContent = meta.label;
  $("#studio-frame-caption").textContent = meta.caption;

  $("#studio-filmstrip").replaceChildren(...frames.map((frame, i) => {
    const fm = t.frames[i] || { label: `0${i + 1}`, caption: "" };
    return el("button", {
      type: "button", role: "option",
      class: "filmstrip-item" + (i === activeStudioIdx ? " active" : ""),
      "aria-selected": String(i === activeStudioIdx),
      "data-studio-index": i
    },
      imgEl(frame.src, fm.label, { loading: "lazy" }),
      el("div", { class: "filmstrip-meta" }, el("b", {}, fm.label), el("small", {}, frame.type === "crop" ? "Macro" : "Studio"))
    );
  }));
}

// Timeline
// Builds the historical timeline from catalogue metadata without changing source records.
// All user-visible copy is inserted as text, not interpreted as markup.
function renderTimeline() {
  $("#timeline-track").replaceChildren(...TIMELINE_DATA.map(item => {
    const p = products.find(x => x.id === item.id);
    if (!p) return null;
    return el("button", { type: "button", class: "timeline-item", "data-detail": p.id },
      el("span", { class: "tl-year" }, item.year),
      el("div", { class: "tl-thumb" }, imgEl(p.image, `${p.brand} ${p.name}`, { loading: "lazy" })),
      el("small", {}, p.brand),
      el("b", {}, p.name)
    );
  }).filter(Boolean));
}

function renderSecurity() {
  $("#security-grid").replaceChildren(...dict().security.pillars.map(p =>
    el("article", { class: "sec-card reveal in" }, el("span", { class: "sec-code" }, p.code), el("h3", {}, p.title), el("p", {}, p.desc))
  ));
}

function renderBook() {
  $("#book-grid").replaceChildren(...dict().book.chapters.map(c =>
    el("article", { class: "book-card reveal in" }, el("span", { class: "book-num" }, c.num), el("h3", {}, c.title), el("p", {}, c.body))
  ));
}

// Tilt Helper
// Coalesces pointer movement into one animation-frame update for each product card.
// Pointer exit and cancellation reset transforms and release any pending frame.
function attachTilt(card) {
  if (reducedMotion || window.matchMedia("(pointer: coarse)").matches) return;
  let raf = 0;
  let pointerX = 0;
  let pointerY = 0;

  const resetTilt = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");
  };

  card.addEventListener("pointermove", e => {
    pointerX = e.clientX;
    pointerY = e.clientY;
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const r = card.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (pointerX - r.left) / r.width));
      const y = Math.max(0, Math.min(1, (pointerY - r.top) / r.height));
      card.style.setProperty("--rx", ((0.5 - y) * 6).toFixed(2) + "deg");
      card.style.setProperty("--ry", ((x - 0.5) * 8).toFixed(2) + "deg");
      card.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
      card.style.setProperty("--my", (y * 100).toFixed(1) + "%");
    });
  }, { passive: true });

  card.addEventListener("pointerleave", resetTilt);
  card.addEventListener("pointercancel", resetTilt);
}

// Product Card (60 real watches, multi-angle hover, Favorite, Compare, Add to Cart, Atelier 10)
function productCard(p, index) {
  const t = dict();
  const isFav = favorites.includes(p.id);
  const isCmp = compareIds.includes(p.id);
  const gal = (p.gallery || []).map(u => safeUrl(u, true)).filter(Boolean);
  const hasAlt = gal.length >= 2;
  const priceTag = p.orderable === true ? t.collection.priceVerifiedBadge : (p.price === null ? t.collection.priceRequestBadge : t.collection.priceEstimateBadge);

  const imgBox = el("div", { class: "product-image" },
    imgEl(p.image, `${p.brand} ${p.name}`, { loading: "lazy", class: "primary-photo" }),
    hasAlt ? imgEl(gal[1], `${p.brand} ${p.name} — angle 2`, { loading: "lazy", class: "alt-photo" }) : false,
    el("span", { class: "tag" }, p.brand),
    el("span", { class: "atelier-badge" }, "✦ 10-VIEW ATELIER"),
    el("span", { class: "price-badge" + (p.orderable === true ? " verified" : "") }, priceTag)
  );

  const card = el("article", { class: "product-card tilt-card" + (hasAlt ? " has-alt" : "") },
    el("div", { class: "tilt-sheen", "aria-hidden": "true" }),
    el("div", { class: "card-tools-overlay" },
      el("button", { type: "button", class: "tool-pill fav" + (isFav ? " active" : ""), "data-fav": p.id, "aria-label": t.actions.favoriteBtn, title: t.actions.favoriteBtn }, isFav ? "♥" : "♡"),
      el("button", { type: "button", class: "tool-pill cmp" + (isCmp ? " active" : ""), "data-compare": p.id, "aria-label": t.actions.compareBtn, title: t.actions.compareBtn }, "⇄")
    ),
    el("button", { type: "button", class: "product-open", "data-detail": p.id },
      imgBox,
      el("div", { class: "product-info" },
        el("div", { class: "product-meta" }, `${t.collection.categories[p.category] || p.category} · ${p.reference}`),
        el("h3", {}, p.name),
        el("div", { class: "product-desc" }, `${p.movement} · ${t.collection.cardReserve}: ${p.power} · ${p.water}`)
      )
    ),
    el("div", { class: "product-card-footer" },
      el("span", { class: "price" + (p.price === null ? " on-request" : "") },
        p.price === null ? t.collection.priceOnRequest : (p.priceType === "verified" ? euro(p.price) : "≈ " + euro(p.price))
      ),
      el("div", { class: "card-actions" },
        el("button", { type: "button", class: "mini-btn primary", "data-add": p.id }, t.actions.quickAdd),
        el("button", { type: "button", class: "mini-btn", "data-detail": p.id }, t.actions.details)
      )
    )
  );
  card.style.animationDelay = Math.min(index * 40, 360) + "ms";
  attachTilt(card);
  return card;
}

// Delegates filtering and sorting to the pure catalogue query module.
// A fresh result list is returned so the canonical catalogue order remains unchanged.
function getFilteredProducts() {
  return window.TIME_LUX_CATALOG_QUERY.filterProducts(products, {
    category: activeCategory,
    brand: activeBrand,
    availability: activeAvail,
    favorites,
    query: ui.search?.value || "",
    sort: sortMode,
    language: lang
  });
}

// Reconciles visible product cards with the current filters and search state.
// Card actions remain delegated through stable data attributes.
function renderProducts() {
  const t = dict().collection;
  const list = getFilteredProducts();
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  currentPage = Math.min(currentPage, pages);
  const shown = list.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  ui.grid.classList.toggle("compact", viewMode === "compact");
  ui.count.textContent = `${list.length} ${list.length > 1 ? t.countSuffixMany : t.countSuffixOne} · ${t.pageWord} ${currentPage} / ${pages}`;
  ui.favCount.textContent = favorites.length;
  const emptyMsg = activeCategory === "Favoris" ? t.emptyFavs : t.empty;
  ui.grid.replaceChildren(...(shown.length ? shown.map((p, i) => productCard(p, i)) : [el("p", { class: "empty" }, emptyMsg)]));
  ui.pagination.replaceChildren(...(pages > 1 ? [
    el("button", { type: "button", "data-page": currentPage - 1, disabled: currentPage === 1 }, dict().actions.prev),
    el("span", {}, `${t.pageWord} ${currentPage} ${t.pageOf} ${pages}`),
    el("button", { type: "button", "data-page": currentPage + 1, disabled: currentPage === pages }, dict().actions.next)
  ] : []));
}

// UNIVERSAL 10-VIEW ATELIER MODAL
