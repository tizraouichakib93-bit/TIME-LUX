// TIME LUX V2 — Flagship Geneva Atelier Engine
// Zero innerHTML / insertAdjacentHTML: every node uses createElement, append, replaceChildren, and textContent.

const products = window.TIME_LUX_PRODUCTS || [];
const studioShowcase = window.TIME_LUX_STUDIO || { frames: [] };
const I18N = window.TIME_LUX_I18N || {};
const AI = window.TIME_LUX_AI || { recommend: () => [] };
const dbConfig = window.TIME_LUX_DB || {};
const dbReady = !!(dbConfig.url && dbConfig.anonKey && !dbConfig.url.includes("YOUR_PROJECT_ID") && !dbConfig.anonKey.includes("YOUR_SUPABASE"));
const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const PAGE_SIZE = 12;

// Safe URL sanitizer (external HTTPS or strict local assets/)
function safeUrl(value, allowLocalAsset = false) {
  if (typeof value !== "string" || !value.trim()) return "";
  const t = value.trim();
  if (allowLocalAsset && /^assets\/[a-zA-Z0-9._/-]+\.(jpg|jpeg|png|webp|avif|svg)$/i.test(t) && !t.includes("..")) return t;
  try {
    const u = new URL(t);
    return u.protocol === "https:" ? u.href : "";
  } catch {
    return "";
  }
}

function loadStore(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key) || "null") ?? fallback; } catch { return fallback; }
}
function saveStore(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

function loadLang() {
  try {
    const v = localStorage.getItem("timelux-lang");
    return v === "en" || v === "fr" ? v : "fr";
  } catch { return "fr"; }
}

function loadCart() {
  const raw = loadStore("timelux-cart-v3", []);
  if (!Array.isArray(raw)) return [];
  const clean = [];
  for (const e of raw) {
    if (!e || !Number.isSafeInteger(e.id) || !Number.isSafeInteger(e.qty)) continue;
    if (!products.some(p => p.id === e.id)) continue;
    if (e.qty < 1 || e.qty > 5) continue;
    const ex = clean.find(x => x.id === e.id);
    if (ex) ex.qty = Math.min(5, ex.qty + e.qty);
    else clean.push({ id: e.id, qty: e.qty });
  }
  return clean;
}

function loadIdSet(key, maxLen = 60) {
  const raw = loadStore(key, []);
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.filter(id => Number.isSafeInteger(id) && products.some(p => p.id === id)))].slice(0, maxLen);
}

let lang = loadLang();
let cart = loadCart();
let favorites = loadIdSet("timelux-favs-v2", 60);
let compareIds = loadIdSet("timelux-compare-v2", 3);
let activeCategory = "Tous";
let activeBrand = "Toutes";
let activeAvail = "all";
let sortMode = "featured";
let viewMode = "grid";
let currentPage = 1;
let activeStudioIdx = 0;
let activeDetailProduct = null;
let activeAtelierViews = [];
let activeAtelierIdx = 0;
let activeIsStudio = false;
let heroSlideIdx = 0;
let heroTimer = 0;
let turnstileToken = "";
let turnstileWidgetId = null;

const HERO_SLIDES = [
  { type: "studio", src: "assets/hero-watch.jpg", name: "TIME LUX Concept Octogonal", sub: "Studio 10/10" },
  { type: "product", id: 1 },
  { type: "product", id: 3 },
  { type: "product", id: 2 },
  { type: "product", id: 29 },
  { type: "product", id: 30 }
];

const TIMELINE_DATA = [
  { year: "1904", id: 23 },
  { year: "1917", id: 22 },
  { year: "1931", id: 24 },
  { year: "1932", id: 15 },
  { year: "1945", id: 13 },
  { year: "1952", id: 5 },
  { year: "1953", id: 1 },
  { year: "1953", id: 53 },
  { year: "1957", id: 20 },
  { year: "1972", id: 3 },
  { year: "1976", id: 2 },
  { year: "1994", id: 46 },
  { year: "2018", id: 29 },
  { year: "2020+", id: 34 }
];

const $ = s => document.querySelector(s);
const ui = {
  header: $("#site-header"),
  nav: $("#main-nav"),
  progress: $("#scroll-progress"),
  preloader: $("#preloader"),
  grid: $("#product-grid"),
  pagination: $("#pagination"),
  count: $("#catalogue-count"),
  search: $("#search-input"),
  brand: $("#brand-filter"),
  avail: $("#availability-filter"),
  sort: $("#sort-filter"),
  cartCount: $("#cart-count"),
  favCount: $("#fav-count"),
  cartItems: $("#cart-items"),
  cartTotal: $("#cart-total"),
  cartVerifiedRow: $("#cart-verified-row"),
  cartVerifiedTotal: $("#cart-verified-total"),
  cartQuoteRow: $("#cart-quote-row"),
  cartQuoteTotal: $("#cart-quote-total"),
  checkoutVerifiedBtn: $("#checkout-verified-btn"),
  checkoutQuoteBtn: $("#checkout-quote-btn"),
  modal: $("#product-modal"),
  drawer: $("#cart-drawer"),
  overlay: $("#overlay"),
  checkoutModal: $("#checkout-modal"),
  conciergeModal: $("#concierge-modal"),
  compareBar: $("#compare-bar"),
  compareModal: $("#compare-modal"),
  toasts: $("#toast-region")
};

const dict = () => I18N[lang] || I18N.fr;
const loc = v => (v && typeof v === "object" ? (v[lang] || v.fr || v.en || "") : (v || ""));
const euro = n => new Intl.NumberFormat(lang === "en" ? "en-IE" : "fr-FR", {
  style: "currency", currency: "EUR", maximumFractionDigits: n % 1 === 0 ? 0 : 2
}).format(n);

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === false || v === null || v === undefined) continue;
    node.setAttribute(k, v === true ? "" : String(v));
  }
  node.append(...children.filter(c => c !== null && c !== undefined && c !== false));
  return node;
}

function imgEl(src, alt, attrs = {}) {
  const url = safeUrl(src, true);
  const node = el("img", { src: url, alt: alt || "", referrerpolicy: "no-referrer", decoding: "async", ...attrs });
  return node;
}

function formatPrice(p) {
  const t = dict().collection;
  if (p.price === null || !Number.isFinite(p.price)) {
    return p.priceType === "complication" ? `${t.priceOnRequest} · ${t.priceComplicationSuffix}` : t.priceOnRequest;
  }
  return p.priceType === "verified" ? `${euro(p.price)} · ${t.priceVerifiedSuffix}` : `≈ ${euro(p.price)} · ${t.priceEstimateSuffix}`;
}

function showToast(msg) {
  const node = el("div", { class: "toast" }, msg);
  ui.toasts.append(node);
  setTimeout(() => node.remove(), 3000);
}

function getByPath(obj, path) {
  return path.split(".").reduce((acc, k) => (acc ? acc[k] : undefined), obj);
}

// Build 10 interactive inspection views for EVERY SINGLE WATCH (real photos + optical macro/light/blueprint/calibre studies)
function buildAtelierViews(p) {
  const t = dict().atelier;
  const realUrls = [...new Set((p.gallery?.length ? p.gallery : [p.image]).map(u => safeUrl(u, true)).filter(Boolean))];
  const baseUrl = realUrls[0] || "";
  const views = realUrls.map((src, i) => ({
    src,
    label: realUrls.length > 1 ? `${t.modes.real} ${i + 1}` : t.modes.real,
    badge: t.badgeReal,
    modeClass: "",
    type: "real"
  }));
  const presets = [
    { key: "dialMacro", badge: t.badgeZoom, modeClass: "mode-dial-macro", type: "zoom" },
    { key: "crownStudy", badge: t.badgeZoom, modeClass: "mode-crown-study", type: "zoom" },
    { key: "lugsDetail", badge: t.badgeZoom, modeClass: "mode-lugs-detail", type: "zoom" },
    { key: "lowerDetail", badge: t.badgeZoom, modeClass: "mode-lower-detail", type: "zoom" },
    { key: "lume", badge: t.badgeLight, modeClass: "mode-lume dark-bg", type: "light" },
    { key: "museum", badge: t.badgeLight, modeClass: "mode-museum dark-bg", type: "light" },
    { key: "mono", badge: t.badgeLight, modeClass: "mode-mono dark-bg", type: "light" },
    { key: "blueprint", badge: t.badgeBlueprint, modeClass: "mode-blueprint dark-bg", type: "blueprint" },
    { key: "calibre", badge: t.badgeCalibre, modeClass: "mode-calibre dark-bg", type: "calibre" }
  ];
  for (const pr of presets) {
    if (views.length >= 10) break;
    views.push({
      src: baseUrl,
      label: t.modes[pr.key],
      badge: pr.badge,
      modeClass: pr.modeClass,
      type: pr.type
    });
  }
  return views.slice(0, 10);
}

function buildBalanceWheelSvg() {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 160 160");
  const add = (tag, attrs) => {
    const n = document.createElementNS(ns, tag);
    Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, String(v)));
    svg.appendChild(n);
  };
  add("circle", { cx: 80, cy: 80, r: 66, fill: "none", stroke: "#c9a96e", "stroke-width": 2 });
  add("circle", { cx: 80, cy: 80, r: 50, fill: "none", stroke: "#ead8b0", "stroke-width": 1.2, "stroke-dasharray": "6 6" });
  add("line", { x1: 80, y1: 14, x2: 80, y2: 146, stroke: "#c9a96e", "stroke-width": 2 });
  add("line", { x1: 14, y1: 80, x2: 146, y2: 80, stroke: "#c9a96e", "stroke-width": 2 });
  add("circle", { cx: 80, cy: 80, r: 22, fill: "none", stroke: "#ead8b0", "stroke-width": 1 });
  add("circle", { cx: 80, cy: 80, r: 7, fill: "#b0283d", stroke: "#ead8b0", "stroke-width": 1.5 });
  return svg;
}

// Translations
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

function populateBrandFilter() {
  const brands = [...new Set(products.map(p => p.brand))].sort((a, b) => a.localeCompare(b, lang));
  ui.brand.replaceChildren(
    el("option", { value: "Toutes" }, dict().collection.allBrands),
    ...brands.map(b => el("option", { value: b }, b))
  );
  ui.brand.value = brands.includes(activeBrand) ? activeBrand : "Toutes";
}

function renderMaisonsRibbon() {
  const brands = [...new Set(products.map(p => p.brand))].sort((a, b) => a.localeCompare(b, lang));
  $("#maisons-track").replaceChildren(
    el("button", { type: "button", class: "maison-chip" + (activeBrand === "Toutes" ? " active" : ""), "data-maison": "Toutes" }, dict().collection.allBrands),
    ...brands.map(b => el("button", { type: "button", class: "maison-chip" + (activeBrand === b ? " active" : ""), "data-maison": b }, b))
  );
}

// Hero Watch Carousel
function renderHeroDots() {
  $("#hero-dots").replaceChildren(...HERO_SLIDES.map((_, i) =>
    el("button", { type: "button", class: "hero-dot" + (i === heroSlideIdx ? " active" : ""), "data-hero-dot": i, "aria-label": `${dict().hero.switchWatch} ${i + 1}` })
  ));
}

function setHeroSlide(index) {
  heroSlideIdx = (index + HERO_SLIDES.length) % HERO_SLIDES.length;
  const slide = HERO_SLIDES[heroSlideIdx];
  const btn = $("#hero-watch-btn");
  const img = $("#hero-img");
  btn.classList.add("swapping");
  setTimeout(() => {
    if (slide.type === "studio") {
      img.src = safeUrl(slide.src, true);
      img.alt = slide.name;
      $("#hero-piece-name").textContent = slide.name;
      $("#hero-piece-price").textContent = slide.sub;
    } else {
      const p = products.find(x => x.id === slide.id);
      if (p) {
        img.src = safeUrl(p.image, true);
        img.alt = `${p.brand} ${p.name}`;
        $("#hero-piece-name").textContent = `${p.brand} · ${p.name}`;
        $("#hero-piece-price").textContent = p.price === null ? dict().collection.priceOnRequest : euro(p.price);
      }
    }
    btn.classList.remove("swapping");
    renderHeroDots();
  }, 240);
}

// Ambient Gold Dust Particle Canvas
function initHeroCanvas() {
  if (reducedMotion) return;
  const canvas = $("#hero-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  let w = 0, h = 0;
  const resize = () => { w = canvas.width = canvas.offsetWidth; h = canvas.height = canvas.offsetHeight; };
  resize();
  window.addEventListener("resize", resize, { passive: true });
  const motes = Array.from({ length: 40 }, () => ({
    x: Math.random() * w, y: Math.random() * h,
    r: 0.8 + Math.random() * 2.2,
    vx: (Math.random() - 0.5) * 0.28,
    vy: -0.15 - Math.random() * 0.35,
    a: 0.16 + Math.random() * 0.45
  }));
  const tick = () => {
    if (!document.hidden) {
      ctx.clearRect(0, 0, w, h);
      for (const m of motes) {
        m.x += m.vx; m.y += m.vy;
        if (m.y < -6) { m.y = h + 6; m.x = Math.random() * w; }
        if (m.x < -6) m.x = w + 6;
        if (m.x > w + 6) m.x = -6;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(220, 190, 128, ${m.a})`;
        ctx.fill();
      }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// AI Advisor
function populateAiControls() {
  const t = dict().advisor;
  const style = $("#ai-style"), budget = $("#ai-budget"), occ = $("#ai-occasion");
  const ps = style.value || "any", pb = budget.value || "any", po = occ.value || "any";
  style.replaceChildren(...Object.entries(t.styles).map(([k, v]) => el("option", { value: k }, v)));
  budget.replaceChildren(...Object.entries(t.budgets).map(([k, v]) => el("option", { value: k }, v)));
  occ.replaceChildren(...Object.entries(t.occasions).map(([k, v]) => el("option", { value: k }, v)));
  style.value = ps; budget.value = pb; occ.value = po;
  $("#ai-chips").replaceChildren(...t.quickPrompts.map(q =>
    el("button", { type: "button", class: "ai-chip", "data-ai-prompt": q }, q)
  ));
}

function runAiAdvisor() {
  const query = $("#ai-input").value.trim();
  const filters = {
    style: $("#ai-style").value || "any",
    budget: $("#ai-budget").value || "any",
    occasion: $("#ai-occasion").value || "any"
  };
  const recs = AI.recommend(products, query, filters, lang);
  const t = dict();
  $("#ai-results").replaceChildren(...recs.map(({ product: p, match, reasons }) => {
    const fill = el("div", { class: "ai-match-fill" });
    fill.style.width = match + "%";
    return el("article", { class: "ai-card" },
      el("div", { class: "ai-card-img" },
        imgEl(p.image, `${p.brand} ${p.name}`, { loading: "lazy" }),
        el("span", { class: "ai-match-badge" }, `${match}%`)
      ),
      el("div", { class: "ai-card-body" },
        el("small", {}, p.brand),
        el("h4", {}, p.name),
        el("div", { class: "ai-card-price" }, p.price === null ? t.collection.priceOnRequest : (p.priceType === "verified" ? euro(p.price) : "≈ " + euro(p.price))),
        el("div", { class: "ai-match-bar" }, fill),
        el("ul", { class: "ai-reasons" }, ...reasons.map(r => el("li", {}, r))),
        el("div", { class: "ai-card-actions" },
          el("button", { type: "button", "data-detail": p.id }, t.actions.details),
          el("button", { type: "button", class: "primary", "data-add": p.id }, t.actions.quickAdd)
        )
      )
    );
  }));
}

// Studio 10-Angle Showcase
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
function attachTilt(card) {
  if (reducedMotion || window.matchMedia("(pointer: coarse)").matches) return;
  let raf = 0;
  card.addEventListener("pointermove", e => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      card.style.setProperty("--rx", ((0.5 - y) * 6).toFixed(2) + "deg");
      card.style.setProperty("--ry", ((x - 0.5) * 8).toFixed(2) + "deg");
      card.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
      card.style.setProperty("--my", (y * 100).toFixed(1) + "%");
      raf = 0;
    });
  });
  card.addEventListener("pointerleave", () => {
    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");
  });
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

function getFilteredProducts() {
  const q = (ui.search?.value || "").trim().toLowerCase();
  const list = products.filter(p => {
    const catOk =
      activeCategory === "Tous" ||
      (activeCategory === "Favoris" ? favorites.includes(p.id) : p.category === activeCategory);
    const brandOk = activeBrand === "Toutes" || p.brand === activeBrand;
    const availOk =
      activeAvail === "all" ||
      (activeAvail === "orderable" && p.orderable === true) ||
      (activeAvail === "estimate" && p.price !== null && p.orderable !== true) ||
      (activeAvail === "request" && p.price === null);
    const qOk = !q || `${p.name} ${p.brand} ${p.category} ${p.reference} ${p.movement}`.toLowerCase().includes(q);
    return catOk && brandOk && availOk && qOk;
  });
  if (sortMode === "price-asc") list.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
  if (sortMode === "price-desc") list.sort((a, b) => (b.price ?? -Infinity) - (a.price ?? -Infinity));
  if (sortMode === "name") list.sort((a, b) => a.name.localeCompare(b.name, lang));
  if (sortMode === "brand") list.sort((a, b) => a.brand.localeCompare(b.brand, lang) || a.name.localeCompare(b.name, lang));
  return list;
}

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
function saveCart() { saveStore("timelux-cart-v3", cart); renderCart(); }
function renderCart() {
  const t = dict().cart;
  const verifiedLines = [];
  const quoteLines = [];
  let verifiedSum = 0, quoteSum = 0, count = 0;

  for (const x of cart) {
    const p = products.find(z => z.id === x.id);
    if (!p) continue;
    count += x.qty;
    const priceNum = Number.isFinite(p.price) ? p.price : 0;
    const lineEl = el("div", { class: "cart-line" },
      imgEl(p.image, p.name, { loading: "lazy" }),
      el("div", {},
        el("h4", {}, `${p.brand} · ${p.name}`),
        el("small", {}, p.price === null ? dict().collection.priceOnRequest : euro(p.price)),
        el("div", { class: "qty" },
          el("button", { type: "button", "data-qty": p.id, "data-delta": -1 }, "−"),
          String(x.qty),
          el("button", { type: "button", "data-qty": p.id, "data-delta": 1 }, "+")
        )
      ),
      el("b", {}, p.price === null ? "—" : euro(priceNum * x.qty))
    );
    if (p.orderable === true) { verifiedSum += priceNum * x.qty; verifiedLines.push(lineEl); }
    else { quoteSum += priceNum * x.qty; quoteLines.push(lineEl); }
  }

  ui.cartCount.textContent = count;
  ui.cartVerifiedTotal.textContent = euro(verifiedSum);
  ui.cartQuoteTotal.textContent = euro(quoteSum);
  ui.cartTotal.textContent = euro(verifiedSum + quoteSum);
  ui.cartVerifiedRow.hidden = verifiedLines.length === 0;
  ui.cartQuoteRow.hidden = quoteLines.length === 0;
  ui.checkoutVerifiedBtn.hidden = verifiedLines.length === 0;
  ui.checkoutQuoteBtn.hidden = quoteLines.length === 0;

  const content = [];
  if (verifiedLines.length) {
    content.push(el("div", { class: "cart-group-title" }, t.verifiedTitle), ...verifiedLines);
  }
  if (quoteLines.length) {
    content.push(el("div", { class: "cart-group-title" }, t.quoteTitle), ...quoteLines);
  }
  ui.cartItems.replaceChildren(...(content.length ? content : [el("div", { class: "empty" }, t.empty)]));
}

// Compare Bar & Matrix
function renderCompareBar() {
  ui.compareBar.classList.toggle("show", compareIds.length > 0);
  const items = compareIds.map(id => products.find(p => p.id === id)).filter(Boolean);
  $("#compare-bar-items").replaceChildren(...items.map(p => imgEl(p.image, p.name, { class: "cmp-thumb" })));
  $("#compare-bar-count").textContent = `${items.length} / 3 ${dict().compare.barLabel}`;
}

function openCompareModal() {
  const t = dict().compare;
  const items = compareIds.map(id => products.find(p => p.id === id)).filter(Boolean);
  const host = $("#compare-matrix");
  if (!items.length) { host.replaceChildren(el("p", { class: "empty" }, t.empty)); ui.compareModal.classList.add("show"); return; }
  const thead = el("thead", {}, el("tr", {},
    el("th", {}, "—"),
    ...items.map(p => el("th", { class: "compare-watch-head" }, imgEl(p.image, p.name), el("b", {}, `${p.brand} ${p.name}`)))
  ));
  const rowDefs = [
    p => p.brand,
    p => p.reference,
    p => dict().collection.categories[p.category] || p.category,
    p => p.price === null ? dict().collection.priceOnRequest : euro(p.price),
    p => p.movement,
    p => p.power,
    p => p.case,
    p => p.water,
    p => loc(p.dial)
  ];
  const tbody = el("tbody", {}, ...t.rows.map((label, idx) =>
    el("tr", {}, el("th", {}, label), ...items.map(p => el("td", {}, rowDefs[idx](p))))
  ));
  host.replaceChildren(el("table", { class: "compare-table" }, thead, tbody));
  ui.compareModal.classList.add("show");
  document.body.style.overflow = "hidden";
}

function closeAll() {
  ui.modal.classList.remove("show");
  ui.compareModal.classList.remove("show");
  ui.checkoutModal.classList.remove("show");
  ui.conciergeModal.classList.remove("show");
  ui.drawer.classList.remove("open");
  ui.overlay.classList.remove("show");
  document.body.style.overflow = "";
}
function openCart() { ui.drawer.classList.add("open"); ui.overlay.classList.add("show"); document.body.style.overflow = "hidden"; }

// Global Click Delegation
document.addEventListener("click", e => {
  const langBtn = e.target.closest(".lang-btn");
  if (langBtn) {
    const next = langBtn.dataset.lang === "en" ? "en" : "fr";
    if (next !== lang) { lang = next; saveStore("timelux-lang", lang); applyTranslations(); }
    return;
  }
  const dot = e.target.closest("[data-hero-dot]");
  if (dot) { setHeroSlide(Number(dot.dataset.heroDot)); return; }
  const mChip = e.target.closest("[data-maison]");
  if (mChip) {
    activeBrand = mChip.dataset.maison;
    ui.brand.value = activeBrand;
    currentPage = 1;
    renderMaisonsRibbon();
    renderProducts();
    $("#collection").scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }
  const aiPrompt = e.target.closest("[data-ai-prompt]");
  if (aiPrompt) { $("#ai-input").value = aiPrompt.dataset.aiPrompt; runAiAdvisor(); return; }
  const st = e.target.closest("[data-studio-index]");
  if (st) { activeStudioIdx = Number(st.dataset.studioIndex); renderStudio(); return; }
  const gBtn = e.target.closest("[data-gallery]");
  if (gBtn && activeAtelierViews.length > 1) {
    activeAtelierIdx = (activeAtelierIdx + (gBtn.dataset.gallery === "next" ? 1 : -1) + activeAtelierViews.length) % activeAtelierViews.length;
    renderAtelierStage();
    return;
  }
  const gThumb = e.target.closest("[data-gallery-index]");
  if (gThumb) { activeAtelierIdx = Number(gThumb.dataset.galleryIndex); renderAtelierStage(); return; }
  const favBtn = e.target.closest("[data-fav]");
  if (favBtn) {
    const id = Number(favBtn.dataset.fav);
    const p = products.find(x => x.id === id);
    if (!p) return;
    if (favorites.includes(id)) {
      favorites = favorites.filter(x => x !== id);
      showToast(dict().cart.favRemovedToast);
    } else {
      favorites.push(id);
      showToast(dict().cart.favAddedToast + p.name);
    }
    saveStore("timelux-favs-v2", favorites);
    renderProducts();
    if (activeDetailProduct?.id === id) {
      const df = $("#detail-fav");
      df.classList.toggle("active", favorites.includes(id));
      df.textContent = (favorites.includes(id) ? "♥ " : "♡ ") + dict().actions.favoriteBtn;
    }
    return;
  }
  const cmpBtn = e.target.closest("[data-compare]");
  if (cmpBtn) {
    const id = Number(cmpBtn.dataset.compare);
    const p = products.find(x => x.id === id);
    if (!p) return;
    if (compareIds.includes(id)) compareIds = compareIds.filter(x => x !== id);
    else if (compareIds.length >= 3) { showToast(dict().compare.maxToast); return; }
    else { compareIds.push(id); showToast(dict().compare.addedToast + p.name); }
    saveStore("timelux-compare-v2", compareIds);
    renderCompareBar();
    renderProducts();
    if (activeDetailProduct?.id === id) {
      const dc = $("#detail-compare");
      dc.classList.toggle("active", compareIds.includes(id));
      dc.textContent = "⇄ " + (compareIds.includes(id) ? dict().actions.comparingBtn : dict().actions.compareBtn);
    }
    return;
  }
  const det = e.target.closest("[data-detail]");
  if (det) { openDetails(Number(det.dataset.detail)); return; }
  const add = e.target.closest("[data-add]");
  if (add) {
    const id = Number(add.dataset.add);
    const p = products.find(x => x.id === id);
    if (!p) return;
    const item = cart.find(x => x.id === id);
    if (item) {
      if (item.qty >= 5) { showToast(dict().cart.maxQtyToast); return; }
      item.qty += 1;
    } else cart.push({ id, qty: 1 });
    saveCart();
    ui.modal.classList.remove("show");
    showToast(dict().cart.addedToast + p.name);
    openCart();
    return;
  }
  const qty = e.target.closest("[data-qty]");
  if (qty) {
    const item = cart.find(x => x.id === Number(qty.dataset.qty));
    if (item) {
      const delta = Number(qty.dataset.delta);
      if (delta !== -1 && delta !== 1) return;
      const next = item.qty + delta;
      if (next <= 0) cart = cart.filter(x => x !== item);
      else if (next <= 5) item.qty = next;
      else showToast(dict().cart.maxQtyToast);
      saveCart();
    }
  }
});

// Controls Wiring
$("#hero-watch-btn").addEventListener("click", () => {
  const s = HERO_SLIDES[heroSlideIdx];
  if (s.type === "studio") openStudioModal(0);
  else openDetails(s.id);
});
$("#studio-open-btn").addEventListener("click", () => openStudioModal(activeStudioIdx));
$("#ai-form").addEventListener("submit", e => { e.preventDefault(); runAiAdvisor(); });
["#ai-style", "#ai-budget", "#ai-occasion"].forEach(id => $(id).addEventListener("change", runAiAdvisor));

$("#filters").addEventListener("click", e => {
  const b = e.target.closest("[data-category]");
  if (!b) return;
  activeCategory = b.dataset.category;
  currentPage = 1;
  document.querySelectorAll("#filters .filter").forEach(x => {
    const a = x === b; x.classList.toggle("active", a); x.setAttribute("aria-selected", String(a));
  });
  renderProducts();
});
let sTimer = 0;
ui.search.addEventListener("input", () => { clearTimeout(sTimer); sTimer = setTimeout(() => { currentPage = 1; renderProducts(); }, 140); });
ui.brand.addEventListener("change", e => { activeBrand = e.target.value; currentPage = 1; renderMaisonsRibbon(); renderProducts(); });
ui.avail.addEventListener("change", e => { activeAvail = e.target.value; currentPage = 1; renderProducts(); });
ui.sort.addEventListener("change", e => { sortMode = e.target.value; currentPage = 1; renderProducts(); });
$("#reset-filters").addEventListener("click", () => {
  activeCategory = "Tous"; activeBrand = "Toutes"; activeAvail = "all"; sortMode = "featured"; ui.search.value = ""; currentPage = 1;
  document.querySelectorAll("#filters .filter").forEach(x => x.classList.toggle("active", x.dataset.category === "Tous"));
  ui.brand.value = "Toutes"; ui.avail.value = "all"; ui.sort.value = "featured";
  renderMaisonsRibbon(); renderProducts();
});
$("#view-grid-btn").addEventListener("click", () => { viewMode = "grid"; $("#view-grid-btn").classList.add("active"); $("#view-compact-btn").classList.remove("active"); renderProducts(); });
$("#view-compact-btn").addEventListener("click", () => { viewMode = "compact"; $("#view-compact-btn").classList.add("active"); $("#view-grid-btn").classList.remove("active"); renderProducts(); });
$("#fav-jump").addEventListener("click", () => {
  activeCategory = "Favoris"; currentPage = 1;
  document.querySelectorAll("#filters .filter").forEach(x => x.classList.toggle("active", x.dataset.category === "Favoris"));
  renderProducts();
  $("#collection").scrollIntoView({ behavior: "smooth", block: "start" });
});

$("#pagination").addEventListener("click", e => {
  const b = e.target.closest("[data-page]");
  if (!b || b.disabled) return;
  currentPage = Number(b.dataset.page);
  renderProducts();
  $("#collection").scrollIntoView({ behavior: "smooth", block: "start" });
});

$("#cart-open").addEventListener("click", openCart);
$("#cart-close").addEventListener("click", closeAll);
ui.overlay.addEventListener("click", closeAll);
$("#detail-close").addEventListener("click", closeAll);
$("#compare-close").addEventListener("click", closeAll);
$("#compare-open-btn").addEventListener("click", openCompareModal);
$("#compare-clear-btn").addEventListener("click", () => { compareIds = []; saveStore("timelux-compare-v2", []); renderCompareBar(); renderProducts(); });
ui.modal.addEventListener("click", e => { if (e.target.id === "product-modal") closeAll(); });
ui.compareModal.addEventListener("click", e => { if (e.target.id === "compare-modal") closeAll(); });
$("#modal-close").addEventListener("click", closeAll);
$("#concierge-close").addEventListener("click", closeAll);

// Verified Checkout (strictly IDs 3–5 -> Supabase Edge Function)
ui.checkoutVerifiedBtn.addEventListener("click", () => {
  const verifiedItems = cart.filter(x => products.find(p => p.id === x.id)?.orderable === true);
  if (!verifiedItems.length) return;
  ui.drawer.classList.remove("open");
  ui.overlay.classList.remove("show");
  ui.checkoutModal.classList.add("show");
  const msg = $("#form-message");
  if (!dbReady || !dbConfig.turnstileSiteKey) { msg.textContent = dict().checkout.disabledMsg; return; }
  if (!window.turnstile) { msg.textContent = dict().checkout.turnstileMissing; return; }
  if (turnstileWidgetId === null) {
    turnstileWidgetId = window.turnstile.render("#turnstile-container", {
      sitekey: dbConfig.turnstileSiteKey,
      callback: tok => { turnstileToken = tok; },
      "expired-callback": () => { turnstileToken = ""; msg.textContent = dict().checkout.turnstileExpired; },
      "error-callback": () => { turnstileToken = ""; msg.textContent = dict().checkout.turnstileError; }
    });
  }
});

$("#checkout-form").addEventListener("submit", async e => {
  e.preventDefault();
  const t = dict().checkout;
  const msg = $("#form-message");
  const btn = e.target.querySelector('button[type="submit"]');
  if (btn.disabled) return;
  const verifiedItems = cart.filter(x => products.find(p => p.id === x.id)?.orderable === true);
  if (!dbReady || !dbConfig.turnstileSiteKey) { msg.textContent = t.disabledMsg; return; }
  if (!turnstileToken) { msg.textContent = t.needCaptcha; return; }
  if (!verifiedItems.length) { msg.textContent = t.emptyCart; return; }
  btn.disabled = true; msg.textContent = t.sending;
  const data = Object.fromEntries(new FormData(e.target));
  try {
    const res = await fetch(dbConfig.url.replace(/\/$/, "") + "/functions/v1/create-order", {
      method: "POST",
      headers: { apikey: dbConfig.anonKey, Authorization: "Bearer " + dbConfig.anonKey, "Content-Type": "application/json" },
      body: JSON.stringify({ customer: data, items: verifiedItems.map(x => ({ id: x.id, qty: x.qty })), turnstileToken }),
      signal: AbortSignal.timeout(15000)
    });
    const out = await res.json();
    if (!res.ok || !out || typeof out.order_id !== "string") throw new Error("Failed");
    msg.textContent = `${t.successPrefix}${out.order_id}.${t.totalPrefix}${euro(Number(out.total))}.${t.noPayment}`;
    cart = cart.filter(x => !verifiedItems.some(v => v.id === x.id));
    saveCart(); e.target.reset();
  } catch { msg.textContent = t.fail; }
  finally {
    turnstileToken = "";
    if (turnstileWidgetId !== null) window.turnstile?.reset(turnstileWidgetId);
    btn.disabled = false;
  }
});

// Private Quote / Reservation Cart Request
ui.checkoutQuoteBtn.addEventListener("click", () => {
  const quotes = cart.filter(x => products.find(p => p.id === x.id)?.orderable !== true);
  if (!quotes.length) return;
  const lines = quotes.map(x => {
    const p = products.find(z => z.id === x.id);
    return `• ${x.qty}× ${p.brand} ${p.name} (${p.reference})`;
  });
  ui.drawer.classList.remove("open"); ui.overlay.classList.remove("show");
  $("#concierge-watch").textContent = lines.join("\n");
  $("#concierge-message").textContent = "";
  ui.conciergeModal.classList.add("show");
});
$("#concierge-form").addEventListener("submit", e => {
  e.preventDefault();
  $("#concierge-message").textContent = dict().concierge.sent;
  showToast(dict().concierge.sent);
  e.target.reset();
});

// Keyboard shortcuts
document.addEventListener("keydown", e => {
  if (e.key === "Escape") { closeAll(); return; }
  if (ui.modal.classList.contains("show") && activeAtelierViews.length > 1) {
    if (e.key === "ArrowRight") { activeAtelierIdx = (activeAtelierIdx + 1) % activeAtelierViews.length; renderAtelierStage(); }
    if (e.key === "ArrowLeft") { activeAtelierIdx = (activeAtelierIdx - 1 + activeAtelierViews.length) % activeAtelierViews.length; renderAtelierStage(); }
  }
});

// Mobile Nav & Search
$("#menu-toggle").addEventListener("click", () => {
  const open = ui.nav.classList.toggle("open");
  $("#menu-toggle").setAttribute("aria-expanded", String(open));
});
ui.nav.addEventListener("click", e => { if (e.target.tagName === "A") ui.nav.classList.remove("open"); });
$("#search-toggle").addEventListener("click", () => {
  $("#search-row").scrollIntoView({ behavior: "smooth", block: "center" });
  setTimeout(() => ui.search.focus(), 300);
});

// Live Geneva Clock
function updateClock() {
  try {
    $("#clock-time").textContent = new Intl.DateTimeFormat("fr-CH", {
      timeZone: "Europe/Zurich", hour: "2-digit", minute: "2-digit", second: "2-digit"
    }).format(new Date());
  } catch {}
}
updateClock();
setInterval(updateClock, 1000);

// Scroll Progress & Header Shrink
let scRaf = 0;
window.addEventListener("scroll", () => {
  if (scRaf) return;
  scRaf = requestAnimationFrame(() => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    ui.progress.style.setProperty("--scroll-ratio", Math.min(1, Math.max(0, window.scrollY / max)).toFixed(4));
    ui.header.classList.toggle("scrolled", window.scrollY > 40);
    scRaf = 0;
  });
}, { passive: true });

// Custom Gold Cursor Halo (desktop pointer fine)
if (!reducedMotion && window.matchMedia("(pointer: fine)").matches) {
  const ring = $("#cursor-ring"), dot = $("#cursor-dot");
  let mx = -100, my = -100, rx = -100, ry = -100;
  window.addEventListener("pointermove", e => {
    document.body.classList.add("cursor-on");
    mx = e.clientX; my = e.clientY;
    dot.style.setProperty("--cx", mx + "px");
    dot.style.setProperty("--cy", my + "px");
    document.body.classList.toggle("cursor-hover", !!e.target.closest("a, button, input, select, .product-card"));
  }, { passive: true });
  const follow = () => {
    rx += (mx - rx) * 0.14;
    ry += (my - ry) * 0.14;
    ring.style.setProperty("--cx", rx.toFixed(1) + "px");
    ring.style.setProperty("--cy", ry.toFixed(1) + "px");
    requestAnimationFrame(follow);
  };
  requestAnimationFrame(follow);
}

// Scroll Reveal
if ("IntersectionObserver" in window && !reducedMotion) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { threshold: 0.1 });
  document.querySelectorAll(".reveal").forEach(n => io.observe(n));
} else {
  document.querySelectorAll(".reveal").forEach(n => n.classList.add("in"));
}

// Boot
attachTilt($("#studio-stage-card"));
initHeroCanvas();
applyTranslations();
if (!reducedMotion) {
  heroTimer = setInterval(() => { if (!document.hidden && !ui.modal.classList.contains("show")) setHeroSlide(heroSlideIdx + 1); }, 5500);
}
const done = () => { document.body.classList.add("loaded"); ui.preloader?.classList.add("done"); };
if (reducedMotion) done(); else setTimeout(done, 480);
