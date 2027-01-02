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
// Persistence and URL policy live in a dedicated core module.
if (!window.TIME_LUX_CORE) throw new Error("TIME LUX core module must load before app.js.");
const { safeUrl, loadStore, saveStore, loadLang } = window.TIME_LUX_CORE;

// Catalogue-backed user state is isolated from rendering and event handling.
const { loadCart, loadIdSet } = window.TIME_LUX_CATALOG_STATE.create(products, loadStore);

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
