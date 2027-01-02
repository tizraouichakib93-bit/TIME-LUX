export function createOrderGateway({ baseUrl, anonKey, fetchImpl = globalThis.fetch, timeoutMs = 15000 } = {}) {
  return {
    async createOrder(payload) {
      let endpoint;
      try {
        const base = new URL(baseUrl);
        if (base.protocol !== "https:" || base.username || base.password) throw new Error();
        endpoint = new URL("/functions/v1/create-order", base).href;
      } catch {
        throw new Error("Order service is not configured");
      }
      if (typeof anonKey !== "string" || anonKey.length < 1 || typeof fetchImpl !== "function") {
        throw new Error("Order service is not configured");
      }
      const response = await fetchImpl(endpoint, {
        method: "POST",
        headers: {
          apikey: anonKey,
          authorization: `Bearer ${anonKey}`,
          "content-type": "application/json"
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(timeoutMs)
      });
      let result;
      try {
        result = await response.json();
      } catch {
        throw new Error("Invalid order response");
      }
      if (!response.ok || !result || typeof result.order_id !== "string" ||
          !Number.isFinite(Number(result.total))) {
        throw new Error("Order request could not be confirmed");
      }
      return result;
    }
  };
}
