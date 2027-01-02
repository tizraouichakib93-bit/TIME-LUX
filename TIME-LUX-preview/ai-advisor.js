// TIME LUX — Local Private AI Watch Advisor (supports EN, FR, and Arabic prompts)
// Zero external API keys or data exfiltration: deterministic multi-factor horology scoring.

window.TIME_LUX_AI = (function () {
  const BRAND_ALIASES = {
    rolex: "Rolex", "رولكس": "Rolex", "روليكس": "Rolex",
    patek: "Patek Philippe", "patek philippe": "Patek Philippe", "باتيك": "Patek Philippe",
    audemars: "Audemars Piguet", "royal oak": "Audemars Piguet", "ap": "Audemars Piguet", "اي بي": "Audemars Piguet", "أوديمار": "Audemars Piguet",
    "richard mille": "Richard Mille", "rm": "Richard Mille", "ريتشارد": "Richard Mille", "ريتشارد ميل": "Richard Mille",
    jacob: "Jacob & Co.", "جيكوب": "Jacob & Co.", "جاكوب": "Jacob & Co.", "astronomia": "Jacob & Co.", "bugatti": "Jacob & Co.",
    vacheron: "Vacheron Constantin", "فاشرون": "Vacheron Constantin",
    lange: "A. Lange & Söhne", "لانج": "A. Lange & Söhne", "datograph": "A. Lange & Söhne",
    breguet: "Breguet", "بريغيه": "Breguet",
    jaeger: "Jaeger-LeCoultre", "jlc": "Jaeger-LeCoultre", "reverso": "Jaeger-LeCoultre", "جيجر": "Jaeger-LeCoultre",
    cartier: "Cartier", "كارتييه": "Cartier", "santos": "Cartier", "tank": "Cartier",
    omega: "Omega", "أوميغا": "Omega", "اوميغا": "Omega", "speedmaster": "Omega", "moonwatch": "Omega", "seamaster": "Omega",
    iwc: "IWC Schaffhausen", "portugieser": "IWC Schaffhausen",
    breitling: "Breitling", "بريتلينغ": "Breitling", "navitimer": "Breitling",
    blancpain: "Blancpain", "بلانبان": "Blancpain", "fifty fathoms": "Blancpain",
    tudor: "Tudor", "تيودور": "Tudor", "black bay": "Tudor", "pelagos": "Tudor",
    longines: "Longines", "لونجين": "Longines"
  };

  function parsePrompt(text) {
    const q = (text || "").toLowerCase();
    const prefs = {
      brands: [],
      keywords: [],
      maxPrice: null,
      minPrice: null,
      category: null,
      requireOrderable: false
    };

    // Detect brand mentions
    for (const [alias, canonical] of Object.entries(BRAND_ALIASES)) {
      const re = alias.length <= 2 ? new RegExp(`\\b${alias}\\b`, "i") : null;
      const hit = re ? re.test(q) : q.includes(alias);
      if (hit && !prefs.brands.includes(canonical)) prefs.brands.push(canonical);
    }

    // Detect numeric budget expressions ("under 15000", "sous 10k", "أقل من 20000", "15 000 €")
    const numMatch = q.replace(/[\s,.](?=\d{3}\b)/g, "").match(/(?:under|below|max|moins de|sous|أقل من|اقل من|<=?|budget)\s*(\d+(?:\.\d+)?)\s*(k|000)?/i);
    if (numMatch) {
      let val = Number(numMatch[1]);
      if (numMatch[2] && numMatch[2].toLowerCase() === "k") val *= 1000;
      else if (val > 0 && val < 300) val *= 1000;
      prefs.maxPrice = val;
    } else {
      const rawNum = q.replace(/[\s,.](?=\d{3}\b)/g, "").match(/(\d{4,6})\s*(?:€|eur|euro)?/i);
      if (rawNum) prefs.maxPrice = Number(rawNum[1]) * 1.2;
    }

    // Detect universe/style
    if (/dive|diver|diving|plong|sea|ocean|swim|غوص|بحر|رياض/.test(q)) { prefs.category = "Sport"; prefs.keywords.push("dive"); }
    if (/sport|chrono|flyback|racing|aviation|pilot|كرونو|طيران|سباق/.test(q)) { if (!prefs.category) prefs.category = "Sport"; prefs.keywords.push("chrono"); }
    if (/dress|classic|elegant|formal|gala|wedding|habill|soir|mariage|كلاسيك|رسم|سهر|زفاف|أنيق/.test(q)) { prefs.category = "Classique"; prefs.keywords.push("dress"); }
    if (/tourbillon|complication|skeleton|rare|collector|unique|chime|perpetual|توربيون|معقد|نادر|فاخر جدا|أغلى/.test(q)) { prefs.category = "Haute horlogerie"; prefs.keywords.push("complication"); }
    if (/prestige|luxury|icon|status|فخم|فاخر|برستيج/.test(q) && !prefs.category) prefs.category = "Prestige";

    // Attributes
    if (/gmt|travel|dual|voyage|fuseau|سفر/.test(q)) prefs.keywords.push("gmt");
    if (/gold|or\b|ذهب/.test(q)) prefs.keywords.push("gold");
    if (/blue|bleu|أزرق|ازرق/.test(q)) prefs.keywords.push("blue");
    if (/black|noir|أسود|اسود/.test(q)) prefs.keywords.push("black");
    if (/green|vert|أخضر|اخضر/.test(q)) prefs.keywords.push("green");
    if (/moon|lune|قمر/.test(q)) prefs.keywords.push("moon");
    if (/titanium|titane|carbon|تيتانيوم|كربون/.test(q)) prefs.keywords.push("light");
    if (/diamond|diamant|ألماس|الماس/.test(q)) prefs.keywords.push("diamond");
    if (/checkout|available|ready|panier|immédiat|متاح|فوري/.test(q)) prefs.requireOrderable = true;
    return prefs;
  }

  function scoreWatch(p, parsed, filters, lang) {
    let score = 42;
    const reasons = [];
    const blob = `${p.brand} ${p.name} ${p.category} ${p.movement} ${p.case} ${p.dial?.fr || ""} ${p.dial?.en || ""} ${p.history?.fr || ""} ${p.history?.en || ""}`.toLowerCase();

    const targetCategory = filters.style !== "any" ? filters.style : parsed.category;
    if (targetCategory) {
      if (p.category === targetCategory) {
        score += 24;
        reasons.push(lang === "en" ? `Matches your ${targetCategory} universe` : `Correspond à votre univers ${targetCategory}`);
      } else {
        score -= 6;
      }
    }

    if (parsed.brands.length) {
      if (parsed.brands.includes(p.brand)) {
        score += 34;
        reasons.push(lang === "en" ? `Requested maison: ${p.brand}` : `Maison demandée : ${p.brand}`);
      } else {
        score -= 10;
      }
    }

    // Budget matching (dropdown overrides or combines with prompt)
    let minB = null, maxB = parsed.maxPrice;
    if (filters.budget === "under10") maxB = 10500;
    if (filters.budget === "10to30") { minB = 9500; maxB = 31000; }
    if (filters.budget === "30to100") { minB = 29000; maxB = 105000; }
    if (filters.budget === "ultra") { minB = 95000; }

    if (filters.budget === "ultra" && (p.price === null || p.price >= 95000)) {
      score += 20;
      reasons.push(lang === "en" ? "Ultra-luxury / collector tier" : "Segment ultra-luxe / collection");
    } else if (p.price !== null) {
      if (maxB !== null && p.price <= maxB && (minB === null || p.price >= minB)) {
        score += 18;
        reasons.push(lang === "en" ? "Fits your target EUR budget" : "Respecte votre budget EUR");
      } else if (maxB !== null && p.price > maxB) {
        score -= 22;
      } else if (minB !== null && p.price < minB) {
        score -= 12;
      }
    } else if (maxB !== null && maxB < 100000) {
      score -= 15;
    }

    // Occasion matching
    const occ = filters.occasion;
    if (occ === "diving" && /300 m|200 m|1 220 m|150 m/.test(p.water)) {
      score += 20;
      reasons.push(lang === "en" ? `High water resistance (${p.water})` : `Haute étanchéité (${p.water})`);
    }
    if (occ === "travel" && /gmt|dual time|world time|zulu/i.test(blob)) {
      score += 22;
      reasons.push(lang === "en" ? "Built for multi-timezone travel" : "Conçue pour les voyages multi-fuseaux");
    }
    if (occ === "gala" && (p.category === "Classique" || /gold|platinum|or |platine|enamel|émail/.test(blob))) {
      score += 18;
      reasons.push(lang === "en" ? "Refined evening dress profile" : "Silhouette élégante pour soirée");
    }
    if (occ === "collector" && (p.category === "Haute horlogerie" || p.price === null)) {
      score += 22;
      reasons.push(lang === "en" ? "Rare haute horlogerie collector piece" : "Pièce rare de haute horlogerie");
    }
    if (occ === "daily" && p.price !== null && p.price <= 35000 && /steel|titanium|acier/.test(blob)) {
      score += 16;
      reasons.push(lang === "en" ? "Versatile robust everyday case" : "Boîtier polyvalent au quotidien");
    }

    // Keyword bonuses
    for (const kw of parsed.keywords) {
      if (kw === "dive" && /300 m|200 m|1 220 m|submariner|seamaster|fifty fathoms|pelagos|black bay/.test(blob)) {
        score += 18;
        reasons.push(lang === "en" ? `Iconic diver (${p.water})` : `Plongeuse iconique (${p.water})`);
      }
      if (kw === "chrono" && /chrono|flyback|daytona|speedmaster|navitimer|datograph/.test(blob)) {
        score += 16;
        reasons.push(lang === "en" ? "Precision chronograph complication" : "Chronographe de précision");
      }
      if (kw === "gmt" && /gmt|dual time|world time|zulu/.test(blob)) {
        score += 18;
        reasons.push(lang === "en" ? "Dual/world time GMT function" : "Fonction GMT / double fuseau");
      }
      if (kw === "complication" && /tourbillon|perpetual|chime|sonnerie|zeitwerk|skeleton|squelett|astronomia|bugatti/.test(blob)) {
        score += 20;
        reasons.push(lang === "en" ? "Exceptional mechanical complication" : "Complication mécanique majeure");
      }
      if (kw === "gold" && /gold|or rose|or gris|or jaune|or blanc/.test(blob)) {
        score += 14;
        reasons.push(lang === "en" ? "Precious gold case" : "Boîtier en or précieux");
      }
      if (kw === "blue" && /blue|bleu/.test(blob)) {
        score += 12;
        reasons.push(lang === "en" ? "Signature blue dial" : "Cadran bleu signature");
      }
      if (kw === "black" && /black|noir/.test(blob)) {
        score += 10;
        reasons.push(lang === "en" ? "Timeless black dial" : "Cadran noir intemporel");
      }
      if (kw === "green" && /green|vert/.test(blob)) {
        score += 12;
        reasons.push(lang === "en" ? "Distinctive green accent" : "Accent vert recherché");
      }
      if (kw === "moon" && /moon|lune/.test(blob)) {
        score += 18;
        reasons.push(lang === "en" ? "Astronomical moonphase" : "Phase de lune astronomique");
      }
      if (kw === "light" && /titanium|titane|carbon|carbone|alumagnesium|quartz tpt/.test(blob)) {
        score += 16;
        reasons.push(lang === "en" ? "Ultra-light technical case" : "Boîtier technique ultra-léger");
      }
      if (kw === "diamond" && /diamond|diamant/.test(blob)) {
        score += 22;
        reasons.push(lang === "en" ? "High-jewelry diamond setting" : "Sertissage haute joaillerie");
      }
    }

    if (parsed.requireOrderable && p.orderable === true) {
      score += 32;
      reasons.push(lang === "en" ? "Ready for verified checkout" : "Disponible en commande vérifiée");
    }

    // Quality/diversity nudge for iconic pieces with multi-angle photos
    if ((p.gallery?.length || 0) >= 2) score += 3;
    if (p.orderable === true && !parsed.brands.length && filters.style === "any" && filters.budget === "any") score += 4;

    if (!reasons.length) {
      reasons.push(lang === "en" ? `${p.movement} · ${p.power}` : `${p.movement} · ${p.power}`);
    }

    const clamped = Math.max(48, Math.min(99, Math.round(score)));
    return { product: p, match: clamped, reasons: [...new Set(reasons)].slice(0, 3) };
  }

  function recommend(products, query, filters, lang) {
    const parsed = parsePrompt(query);
    const ranked = products
      .map(p => scoreWatch(p, parsed, filters, lang))
      .sort((a, b) => b.match - a.match || (b.product.gallery?.length || 0) - (a.product.gallery?.length || 0));
    return ranked.slice(0, 4);
  }

  return { recommend };
})();
