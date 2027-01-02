// Build 10 interactive inspection views for EVERY SINGLE WATCH (real photos + optical macro/light/blueprint/calibre studies)
// Normalizes the ten studio frames into the view model used by the product viewer.
// The source frame order is preserved because captions and keyboard navigation are positional.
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

// Builds the balance-wheel illustration with DOM/SVG nodes rather than HTML strings.
// Keeping attributes explicit avoids introducing an HTML parsing sink.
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
