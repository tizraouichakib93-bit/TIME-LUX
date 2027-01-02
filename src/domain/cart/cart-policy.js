export const MAX_CART_ITEMS = 10;
export const MAX_CART_QUANTITY = 5;

export function normalizeCart(entries, products) {
  if (!Array.isArray(entries) || !Array.isArray(products)) return [];
  const clean = [];
  for (const entry of entries) {
    if (!entry || typeof entry !== "object" ||
        !Number.isSafeInteger(entry.id) || entry.id < 1 ||
        !Number.isSafeInteger(entry.qty) || entry.qty < 1 || entry.qty > MAX_CART_QUANTITY) continue;
    const product = products.find((item) =>
      item.id === entry.id && item.orderable === true &&
      Number.isFinite(item.price) && item.price > 0
    );
    if (!product) continue;
    const existing = clean.find((item) => item.id === entry.id);
    if (existing) existing.qty = Math.min(MAX_CART_QUANTITY, existing.qty + entry.qty);
    else if (clean.length < MAX_CART_ITEMS) clean.push({ id: entry.id, qty: entry.qty });
  }
  return clean;
}

export function parseCart(serialized, products) {
  try {
    return normalizeCart(JSON.parse(typeof serialized === "string" ? serialized : "[]"), products);
  } catch {
    return [];
  }
}
