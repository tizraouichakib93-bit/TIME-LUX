// Hero controls initialize once; reduced-motion preferences take precedence over decorative animation.
// The featured image is high priority while secondary Studio frames remain lazy-loaded.
// Hero animation and navigation are initialized once; reduced-motion preferences take precedence.
// Featured imagery is high priority while secondary Studio imagery stays lazy-loaded.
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

  let w = 0, h = 0, rafId = 0, running = false, inViewport = true;
  const resize = () => {
    const bounds = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = Math.max(1, bounds.width);
    h = Math.max(1, bounds.height);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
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
    if (!running) return;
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
    rafId = requestAnimationFrame(tick);
  };

  const stop = () => {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
  };
  const start = () => {
    if (running || document.hidden || !inViewport) return;
    running = true;
    rafId = requestAnimationFrame(tick);
  };

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else start();
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      inViewport = entries.some(entry => entry.isIntersecting);
      if (inViewport) start();
      else stop();
    }, { threshold: 0.01 });
    observer.observe(canvas);
  } else {
    start();
  }
}
