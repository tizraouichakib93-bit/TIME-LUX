// Persists only the validated cart representation exposed by the catalogue state module.
// The browser cart is a convenience view and never substitutes for server validation.
function saveCart() { saveStore("timelux-cart-v3", cart); renderCart(); }
// Renders cart rows from canonical product records and validated quantities.
// Missing product IDs are skipped so stale browser storage cannot create phantom items.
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
// Updates the comparison summary from the current unique product ID set.
// The rendered count is derived from state rather than trusted from the DOM.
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
