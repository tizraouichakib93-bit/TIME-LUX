// Displays the currently selected studio frame and keeps its caption/index synchronized.
// Frame navigation wraps within the validated ten-view collection.
function renderAtelierStage() {
  const t = dict().atelier;
  const root = $("#detail-image");
  const view = activeAtelierViews[activeAtelierIdx];
  if (!view) return;

  const mainImg = imgEl(view.src, view.label, {
    loading: "eager",
    class: "detail-main-image" + (activeIsStudio ? " dark-studio" : "")
  });

  const stage = el("div", { class: "gallery-stage " + (view.modeClass || "") },
    mainImg,
    el("div", { class: "gallery-controls" },
      el("button", { type: "button", "data-gallery": "prev", "aria-label": t.prevImg }, "‹"),
      el("button", { type: "button", "data-gallery": "next", "aria-label": t.nextImg }, "›")
    ),
    el("span", { class: "gallery-mode-label" }, view.label),
    el("span", { class: "gallery-counter" }, `${activeAtelierIdx + 1} / ${activeAtelierViews.length}`)
  );

  if (view.type === "blueprint" && activeDetailProduct) {
    stage.append(el("div", { class: "blueprint-hud" },
      el("div", { class: "blueprint-row" }, el("span", {}, `CASE: ${activeDetailProduct.case}`), el("span", {}, `REF: ${activeDetailProduct.reference}`)),
      el("div", { class: "blueprint-row" }, el("span", {}, `WATER: ${activeDetailProduct.water}`), el("span", {}, `RESERVE: ${activeDetailProduct.power}`))
    ));
  }
  if (view.type === "calibre") {
    stage.append(el("div", { class: "calibre-viz" },
      buildBalanceWheelSvg(),
      el("b", {}, activeDetailProduct ? activeDetailProduct.movement : "Concept Mechanical Calibre"),
      el("small", {}, "28,800 VPH · 4 HZ · LIVE VISUALIZER")
    ));
  }

  // Interactive ×2.4 optical watchmaker loupe
  stage.addEventListener("pointermove", e => {
    if (window.matchMedia("(pointer: coarse)").matches || view.type === "calibre") return;
    const r = stage.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    mainImg.style.setProperty("--lx", x.toFixed(1) + "%");
    mainImg.style.setProperty("--ly", y.toFixed(1) + "%");
  });
  stage.addEventListener("pointerenter", () => {
    if (!window.matchMedia("(pointer: coarse)").matches && view.type !== "calibre") stage.classList.add("loupe-active");
  });
  stage.addEventListener("pointerleave", () => stage.classList.remove("loupe-active"));

  let tx = 0;
  stage.addEventListener("touchstart", e => { tx = e.changedTouches[0]?.screenX || 0; }, { passive: true });
  stage.addEventListener("touchend", e => {
    const dx = (e.changedTouches[0]?.screenX || 0) - tx;
    if (Math.abs(dx) > 40) {
      activeAtelierIdx = (activeAtelierIdx + (dx < 0 ? 1 : -1) + activeAtelierViews.length) % activeAtelierViews.length;
      renderAtelierStage();
    }
  }, { passive: true });

  const thumbs = el("div", { class: "gallery-thumbs" }, ...activeAtelierViews.map((v, i) =>
    el("button", {
      type: "button",
      class: "gallery-thumb" + (i === activeAtelierIdx ? " active" : ""),
      "data-gallery-index": i,
      "aria-label": `${t.showImg}${i + 1}: ${v.label}`
    },
      imgEl(v.src, v.label, { loading: "lazy" }),
      el("span", {}, `${String(i + 1).padStart(2, "0")} · ${v.label}`)
    )
  ));

  $("#detail-mode-pill").textContent = view.badge;
  root.replaceChildren(stage, thumbs);
}

// Opens a product detail view using the canonical catalogue record for the selected ID.
// Unknown IDs are ignored rather than rendering partial or untrusted product data.
function openDetails(id, startIdx = 0) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  const t = dict();
  activeIsStudio = false;
  activeDetailProduct = p;
  activeAtelierViews = buildAtelierViews(p);
  activeAtelierIdx = Math.min(Math.max(0, startIdx), activeAtelierViews.length - 1);

  const aura = $("#atelier-aura");
  aura.className = "atelier-aura cat-" + (p.category.startsWith("Haute") ? "Haute" : p.category);
  $("#detail-brand").textContent = p.brand;
  $("#detail-name").textContent = p.name;
  $("#detail-ref").textContent = t.atelier.refPrefix + p.reference;
  $("#detail-price").textContent = formatPrice(p);
  $("#detail-history").textContent = loc(p.history);
  $("#detail-year").textContent = loc(p.year);
  $("#detail-loupe-hint").textContent = t.atelier.loupeHint;
  $("#detail-confidence").textContent = loc(p.confidence);

  const specs = [
    [t.atelier.labels.movement, p.movement],
    [t.atelier.labels.power, p.power],
    [t.atelier.labels.case, p.case],
    [t.atelier.labels.water, p.water],
    [t.atelier.labels.dial, loc(p.dial)],
    [t.atelier.labels.bezel, loc(p.bezel)],
    [t.atelier.labels.category, t.collection.categories[p.category] || p.category],
    [t.atelier.labels.status, p.orderable === true ? t.atelier.statusOrderable : t.atelier.statusQuote]
  ];
  $("#detail-specs").replaceChildren(...specs.map(([k, v]) => el("div", { class: "spec-row" }, el("span", {}, k), el("b", {}, v))));

  const add = $("#detail-add");
  add.hidden = false;
  add.dataset.add = String(p.id);
  const cmp = $("#detail-compare");
  cmp.hidden = false;
  cmp.dataset.compare = String(p.id);
  cmp.textContent = compareIds.includes(p.id) ? `⇄ ${t.actions.comparingBtn}` : `⇄ ${t.actions.compareBtn}`;
  cmp.classList.toggle("active", compareIds.includes(p.id));
  const fav = $("#detail-fav");
  fav.hidden = false;
  fav.dataset.fav = String(p.id);
  fav.textContent = favorites.includes(p.id) ? `♥ ${t.actions.favoriteBtn}` : `♡ ${t.actions.favoriteBtn}`;
  fav.classList.toggle("active", favorites.includes(p.id));
  const srcLink = $("#detail-source");
  const validSrc = safeUrl(p.source, false);
  srcLink.hidden = !validSrc;
  if (validSrc) srcLink.href = validSrc;

  renderAtelierStage();
  ui.modal.classList.add("show");
  document.body.style.overflow = "hidden";
}

function openStudioModal(startIdx = 0) {
  const t = dict();
  activeIsStudio = true;
  activeDetailProduct = null;
  activeAtelierViews = (studioShowcase.frames || []).map((f, i) => ({
    src: safeUrl(f.src, true),
    label: t.studio.frames[i]?.label || `Angle ${i + 1}`,
    badge: f.type === "crop" ? t.atelier.badgeZoom : t.atelier.badgeReal,
    modeClass: "dark-bg",
    type: f.type
  })).filter(v => v.src);
  activeAtelierIdx = Math.min(Math.max(0, startIdx), activeAtelierViews.length - 1);

  $("#atelier-aura").className = "atelier-aura cat-Prestige";
  $("#detail-brand").textContent = "TIME LUX STUDIO";
  $("#detail-name").textContent = studioShowcase.name;
  $("#detail-ref").textContent = t.studio.watchRef;
  $("#detail-price").textContent = t.collection.priceOnRequest;
  $("#detail-history").textContent = t.studio.subtitle;
  $("#detail-year").textContent = t.studio.note;
  $("#detail-loupe-hint").textContent = t.atelier.loupeHint;
  $("#detail-confidence").textContent = t.studio.note;

  const specs = [
    [t.atelier.labels.case, "18k Rose Gold & Brushed Titanium, 41 mm"],
    [t.atelier.labels.dial, "Midnight Sunburst Blue Guilloché"],
    [t.atelier.labels.movement, "Concept Mechanical Calibre"],
    [t.atelier.labels.status, "10/10 Local Studio Showcase"]
  ];
  $("#detail-specs").replaceChildren(...specs.map(([k, v]) => el("div", { class: "spec-row" }, el("span", {}, k), el("b", {}, v))));
  $("#detail-add").hidden = true;
  $("#detail-compare").hidden = true;
  $("#detail-fav").hidden = true;
  $("#detail-source").hidden = true;

  renderAtelierStage();
  ui.modal.classList.add("show");
  document.body.style.overflow = "hidden";
}

// Dual Cart Drawer (ALL 60 watches addable; Verified IDs 3–5 separated from Private Quote items!)
