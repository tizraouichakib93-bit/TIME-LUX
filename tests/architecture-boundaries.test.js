import test from "node:test";
import assert from "node:assert/strict";
import { normalizeCart, parseCart } from "../src/domain/cart/cart-policy.js";
import { validateOrderInput } from "../src/domain/order/order-policy.js";
import { loadCart, saveCart, CART_STORAGE_KEY } from "../src/infrastructure/browser/cart-storage.js";
import { createOrderGateway } from "../src/infrastructure/http/order-gateway.js";
import { submitOrder } from "../src/application/checkout/submit-order.js";
import { bindCheckoutForm } from "../src/presentation/checkout/checkout-controller.js";

const products = [
  { id: 1, orderable: true, price: 100 },
  { id: 2, orderable: false, price: 200 },
  { id: 3, orderable: true, price: 0 }
];

test("cart normalization rejects invalid, unavailable and non-orderable products", () => {
  assert.deepEqual(normalizeCart([
    { id: 1, qty: 2 }, { id: 2, qty: 1 }, { id: 3, qty: 1 },
    { id: 999, qty: 1 }, { id: 1, qty: 9 }, { id: "1", qty: 1 }
  ], products), [{ id: 1, qty: 2 }]);
});

test("corrupt browser cart data is treated as an empty cart", () => {
  assert.deepEqual(parseCart("{not-json", products), []);
  assert.deepEqual(parseCart("{}", products), []);
});

test("cart storage gracefully handles unavailable storage", () => {
  assert.deepEqual(loadCart(null, products), []);
  assert.equal(saveCart(null, []), false);
});

test("cart storage reads and writes the expected key", () => {
  const values = new Map();
  const storage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value)
  };
  assert.equal(saveCart(storage, [{ id: 1, qty: 2 }]), true);
  assert.equal(values.has(CART_STORAGE_KEY), true);
  assert.deepEqual(loadCart(storage, products), [{ id: 1, qty: 2 }]);
});

const validOrder = {
  customer: { name: "Test Customer", email: "test@example.com", country: "France", address: "10 Rue Exemple" },
  items: [{ id: 1, qty: 2 }],
  turnstileToken: "test-token"
};

test("order policy accepts valid bounded input", () => {
  assert.equal(validateOrderInput(validOrder).valid, true);
});

test("order policy rejects duplicate products and oversized quantities", () => {
  assert.equal(validateOrderInput({ ...validOrder, items: [{ id: 1, qty: 1 }, { id: 1, qty: 1 }] }).valid, false);
  assert.equal(validateOrderInput({ ...validOrder, items: [{ id: 1, qty: 6 }] }).valid, false);
});

test("order gateway uses HTTPS and validates the server response", async () => {
  let requestedUrl = "";
  const gateway = createOrderGateway({
    baseUrl: "https://example.supabase.co",
    anonKey: "public-test-key",
    fetchImpl: async (url) => {
      requestedUrl = url;
      return { ok: true, json: async () => ({ order_id: "order-123", total: 200 }) };
    }
  });
  const result = await gateway.createOrder(validOrder);
  assert.equal(requestedUrl, "https://example.supabase.co/functions/v1/create-order");
  assert.equal(result.order_id, "order-123");
});

test("application use case rejects invalid data before calling the gateway", async () => {
  let called = false;
  const result = await submitOrder({ ...validOrder, items: [{ id: 1, qty: 0 }] }, {
    createOrder: async () => { called = true; }
  });
  assert.equal(result.ok, false);
  assert.equal(called, false);
});

test("checkout presentation controller handles a successful submit", async () => {
  let handler;
  const button = { disabled: false };
  const form = {
    querySelector: () => button,
    addEventListener: (event, callback) => { handler = callback; }
  };
  const message = { textContent: "" };
  let succeeded = false;
  let finalized = false;
  bindCheckoutForm({
    form, message,
    getPayload: () => validOrder,
    submit: async () => ({ ok: true, result: { order_id: "order-1", total: 200 } }),
    onSuccess: () => { succeeded = true; },
    onFinally: () => { finalized = true; }
  });
  await handler({ preventDefault() {} });
  assert.equal(succeeded, true);
  assert.equal(finalized, true);
  assert.equal(button.disabled, false);
});

test("order gateway refuses non-HTTPS service URLs", async () => {
  const gateway = createOrderGateway({ baseUrl: "http://example.supabase.co", anonKey: "public-key" });
  await assert.rejects(() => gateway.createOrder(validOrder), /not configured/);
});
