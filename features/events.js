// Event wiring is grouped by responsibility; handlers retain the existing shared app state.
function bindApplicationEvents() {
  bindGlobalClickEvents();
  bindPageControls();
  bindCheckoutEvents();
  bindKeyboardAndNavigationEvents();
}

function bindGlobalClickEvents() {
  document.addEventListener("click", handleDelegatedClick);
}

// Routes delegated storefront actions to their single-purpose handlers.
// The explicit dispatch order prevents nested card controls from triggering twice.
function handleDelegatedClick(e) {
  if (handleLanguageAndNavigationClick(e)) return;
  if (handleFavoriteClick(e)) return;
  if (handleCompareClick(e)) return;
  if (handleDetailClick(e)) return;
  if (handleAddToCartClick(e)) return;
  handleQuantityClick(e);
}

function handleLanguageAndNavigationClick(e) {
  const langBtn = e.target.closest(".lang-btn");
  if (langBtn) {
    const next = langBtn.dataset.lang === "en" ? "en" : "fr";
    if (next !== lang) { lang = next; saveStore("timelux-lang", lang); applyTranslations(); }
    return true;
  }
  const dot = e.target.closest("[data-hero-dot]");
  if (dot) { setHeroSlide(Number(dot.dataset.heroDot)); return true; }
  const mChip = e.target.closest("[data-maison]");
  if (mChip) {
    activeBrand = mChip.dataset.maison;
    ui.brand.value = activeBrand;
    currentPage = 1;
    renderMaisonsRibbon();
    renderProducts();
    $("#collection").scrollIntoView({ behavior: "smooth", block: "start" });
    return true;
  }
  const aiPrompt = e.target.closest("[data-ai-prompt]");
  if (aiPrompt) { $("#ai-input").value = aiPrompt.dataset.aiPrompt; runAiAdvisor(); return true; }
  const st = e.target.closest("[data-studio-index]");
  if (st) { activeStudioIdx = Number(st.dataset.studioIndex); renderStudio(); return true; }
  const gBtn = e.target.closest("[data-gallery]");
  if (gBtn && activeAtelierViews.length > 1) {
    activeAtelierIdx = (activeAtelierIdx + (gBtn.dataset.gallery === "next" ? 1 : -1) + activeAtelierViews.length) % activeAtelierViews.length;
    renderAtelierStage();
    return true;
  }
  const gThumb = e.target.closest("[data-gallery-index]");
  if (gThumb) { activeAtelierIdx = Number(gThumb.dataset.galleryIndex); renderAtelierStage(); return true; }
  return false;
}

function handleFavoriteClick(e) {
  const favBtn = e.target.closest("[data-fav]");
  if (!favBtn) return false;
  const id = Number(favBtn.dataset.fav);
  const p = products.find(x => x.id === id);
  if (!p) return true;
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
  return true;
}

function handleCompareClick(e) {
  const cmpBtn = e.target.closest("[data-compare]");
  if (!cmpBtn) return false;
  const id = Number(cmpBtn.dataset.compare);
  const p = products.find(x => x.id === id);
  if (!p) return true;
  if (compareIds.includes(id)) compareIds = compareIds.filter(x => x !== id);
  else if (compareIds.length >= 3) { showToast(dict().compare.maxToast); return true; }
  else { compareIds.push(id); showToast(dict().compare.addedToast + p.name); }
  saveStore("timelux-compare-v2", compareIds);
  renderCompareBar();
  renderProducts();
  if (activeDetailProduct?.id === id) {
    const dc = $("#detail-compare");
    dc.classList.toggle("active", compareIds.includes(id));
    dc.textContent = "⇄ " + (compareIds.includes(id) ? dict().actions.comparingBtn : dict().actions.compareBtn);
  }
  return true;
}

function handleDetailClick(e) {
  const det = e.target.closest("[data-detail]");
  if (!det) return false;
  openDetails(Number(det.dataset.detail));
  return true;
}

function handleAddToCartClick(e) {
  const add = e.target.closest("[data-add]");
  if (!add) return false;
  const id = Number(add.dataset.add);
  const p = products.find(x => x.id === id);
  if (!p) return true;
  const item = cart.find(x => x.id === id);
  if (item) {
    if (item.qty >= 5) { showToast(dict().cart.maxQtyToast); return true; }
    item.qty += 1;
  } else cart.push({ id, qty: 1 });
  saveCart();
  ui.modal.classList.remove("show");
  showToast(dict().cart.addedToast + p.name);
  openCart();
  return true;
}

function handleQuantityClick(e) {
  const qty = e.target.closest("[data-qty]");
  if (!qty) return false;
  const item = cart.find(x => x.id === Number(qty.dataset.qty));
  if (item) {
    const delta = Number(qty.dataset.delta);
    if (delta !== -1 && delta !== 1) return true;
    const next = item.qty + delta;
    if (next <= 0) cart = cart.filter(x => x !== item);
    else if (next <= 5) item.qty = next;
    else showToast(dict().cart.maxQtyToast);
    saveCart();
  }
  return true;
}

function bindPageControls() {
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
}

// Cloudflare requires its live, provider-hosted Turnstile API; it must not be self-hosted
// or pinned to a stale integrity hash. Load it only when a configured verified checkout opens.
let turnstileApiPromise = null;
// Loads Cloudflare's managed challenge script only for configured verified checkout.
// A shared promise prevents duplicate downloads when the checkout is opened repeatedly.
function loadTurnstileApi() {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (turnstileApiPromise) return turnstileApiPromise;
  turnstileApiPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.defer = true;
    script.onload = () => window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile API unavailable"));
    script.onerror = () => reject(new Error("Turnstile script failed to load"));
    document.head.append(script);
  }).catch(error => {
    turnstileApiPromise = null;
    throw error;
  });
  return turnstileApiPromise;
}

// Separates server-verified orders from local quote/reservation requests.
// Only explicitly orderable IDs and a verified Turnstile token reach the order endpoint.
function bindCheckoutEvents() {
// Verified Checkout (strictly IDs 3–5 -> Supabase Edge Function)
ui.checkoutVerifiedBtn.addEventListener("click", async () => {
  const verifiedItems = cart.filter(x => products.find(p => p.id === x.id)?.orderable === true);
  if (!verifiedItems.length) return;
  ui.drawer.classList.remove("open");
  ui.overlay.classList.remove("show");
  ui.checkoutModal.classList.add("show");
  const msg = $("#form-message");
  if (!dbReady || !dbConfig.turnstileSiteKey) { msg.textContent = dict().checkout.disabledMsg; return; }
  msg.textContent = dict().checkout.sending;
  try {
    const turnstile = await loadTurnstileApi();
    if (turnstileWidgetId === null) {
      turnstileWidgetId = turnstile.render("#turnstile-container", {
        sitekey: dbConfig.turnstileSiteKey,
        callback: tok => { turnstileToken = tok; },
        "expired-callback": () => { turnstileToken = ""; msg.textContent = dict().checkout.turnstileExpired; },
        "error-callback": () => { turnstileToken = ""; msg.textContent = dict().checkout.turnstileError; }
      });
    }
  } catch {
    msg.textContent = dict().checkout.turnstileMissing;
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
}

function bindKeyboardAndNavigationEvents() {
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
}
