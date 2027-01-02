import { normalizeCart } from "../../domain/cart/cart-policy.js";

export const CART_STORAGE_KEY = "timelux-cart-v2";

export function loadCart(storage, products) {
  try {
    if (!storage || typeof storage.getItem !== "function") return [];
    const raw = storage.getItem(CART_STORAGE_KEY);
    return normalizeCart(JSON.parse(typeof raw === "string" ? raw : "[]"), products);
  } catch {
    return [];
  }
}

export function saveCart(storage, cart) {
  try {
    if (!storage || typeof storage.setItem !== "function") return false;
    storage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    return true;
  } catch {
    return false;
  }
}
