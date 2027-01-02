// Application composition root:
// Feature modules are loaded as ordered classic scripts and share the deliberately small page state below.
// Keep data validation in core/, UI rendering in feature modules, and event orchestration in features/events.js.
// Non-critical image nodes default to lazy loading; explicitly eager-load only content needed immediately.
// Animation timers pause when the document is hidden and respect the user's reduced-motion preference.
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
let clockTimer = 0;
let turnstileToken = "";
let turnstileWidgetId = null;

const HERO_SLIDES = [
  { type: "studio", src: "assets/studio/angle-02-threequarter.webp", name: "TIME LUX Concept Octogonal", sub: "Studio 10/10" },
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

// Creates image nodes with safe defaults and defers non-critical image downloads.
// Callers can override loading for the hero or an image that must be visible immediately.
function imgEl(src, alt, attrs = {}) {
  const url = safeUrl(src, true);
  const node = el("img", { src: url, alt: alt || "", loading: "lazy", referrerpolicy: "no-referrer", decoding: "async", ...attrs });
  return node;
}

// Formats display-only prices in the site's EUR locale.
// This presentation helper never establishes an orderable price or payment authority.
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

// Live Geneva Clock
function updateClock() {
  try {
    $("#clock-time").textContent = new Intl.DateTimeFormat("fr-CH", {
      timeZone: "Europe/Zurich", hour: "2-digit", minute: "2-digit", second: "2-digit"
    }).format(new Date());
  } catch {}
}
// Starts one Geneva clock timer and avoids duplicate intervals.
// Visibility changes are handled centrally so hidden tabs do not waste CPU.
function startClock() {
  if (clockTimer || document.hidden) return;
  updateClock();
  clockTimer = setInterval(updateClock, 1000);
}

function stopClock() {
  if (clockTimer) clearInterval(clockTimer);
  clockTimer = 0;
}

// Starts the hero carousel only when motion is permitted and the page is visible.
// The matching stop function owns timer cleanup to prevent duplicate rotations.
function startHeroRotation() {
  if (reducedMotion || heroTimer || document.hidden) return;
  heroTimer = setInterval(() => {
    if (!ui.modal.classList.contains("show")) setHeroSlide(heroSlideIdx + 1);
  }, 5500);
}

function stopHeroRotation() {
  if (heroTimer) clearInterval(heroTimer);
  heroTimer = 0;
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    stopClock();
    stopHeroRotation();
  } else {
    startClock();
    startHeroRotation();
  }
});

startClock();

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
  let cursorRaf = 0;
  const follow = () => {
    rx += (mx - rx) * 0.14;
    ry += (my - ry) * 0.14;
    ring.style.setProperty("--cx", rx.toFixed(1) + "px");
    ring.style.setProperty("--cy", ry.toFixed(1) + "px");
    if (Math.abs(mx - rx) + Math.abs(my - ry) > 0.2) {
      cursorRaf = requestAnimationFrame(follow);
    } else {
      rx = mx;
      ry = my;
      ring.style.setProperty("--cx", mx + "px");
      ring.style.setProperty("--cy", my + "px");
      cursorRaf = 0;
    }
  };
  window.addEventListener("pointermove", () => {
    if (!cursorRaf) cursorRaf = requestAnimationFrame(follow);
  }, { passive: true });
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

// Compose user interactions after all feature dependencies are initialized.
bindApplicationEvents();
window.TIME_LUX_AUTH?.init();

// Boot
attachTilt($("#studio-stage-card"));
initHeroCanvas();
applyTranslations();
startHeroRotation();
const done = () => { document.body.classList.add("loaded"); ui.preloader?.classList.add("done"); };
if (reducedMotion) done(); else setTimeout(done, 480);
