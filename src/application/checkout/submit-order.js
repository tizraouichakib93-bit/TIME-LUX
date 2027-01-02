import { validateOrderInput } from "../../domain/order/order-policy.js";

/**
 * Application use case. The gateway is injected so this layer does not know
 * about Fetch, Supabase, browser globals or DOM elements.
 */
export async function submitOrder(input, orderGateway) {
  const validation = validateOrderInput(input);
  if (!validation.valid) return { ok: false, message: validation.message };
  if (!orderGateway || typeof orderGateway.createOrder !== "function") {
    throw new Error("Order service is unavailable");
  }
  const result = await orderGateway.createOrder(input);
  return { ok: true, result };
}
