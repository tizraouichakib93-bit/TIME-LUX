// Advisor output is rendered as text and DOM nodes, never as HTML supplied by the prompt.
// The interface consumes local scoring results and has no access to privileged server credentials.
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
