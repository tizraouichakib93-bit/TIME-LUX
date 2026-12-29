// TIME LUX order gateway — deploy as Supabase Edge Function: create-order
// Required secrets: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY,
// TURNSTILE_SECRET_KEY, ALLOWED_ORIGIN (exact production origin).
// Never expose any of these secrets in browser code.
const allowedOrigin = Deno.env.get("ALLOWED_ORIGIN") || "";
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "access-control-allow-origin": allowedOrigin, "vary": "Origin" },
  });

Deno.serve(async (req: Request) => {
  const origin = Deno.env.get("ALLOWED_ORIGIN");
  const requestOrigin = req.headers.get("origin");
  if (req.method === "OPTIONS") {
    if (!origin || requestOrigin !== origin) return new Response(null, { status: 403 });
    return new Response(null, { status: 204, headers: {
      "access-control-allow-origin": origin,
      "access-control-allow-methods": "POST, OPTIONS",
      "access-control-allow-headers": "authorization, apikey, content-type",
      "vary": "Origin",
    }});
  }
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  if (!origin || requestOrigin !== origin) return json({ error: "Origin not allowed" }, 403);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const turnstileSecret = Deno.env.get("TURNSTILE_SECRET_KEY");
  const allowedHostname = Deno.env.get("ALLOWED_HOSTNAME");
  if (!supabaseUrl || !serviceKey || !turnstileSecret || !allowedHostname) return json({ error: "Order service is not configured" }, 503);

  let rawBody: string;
  try { rawBody = await req.text(); } catch { return json({ error: "Invalid request" }, 400); }
  if (rawBody.length > 12288) return json({ error: "Request too large" }, 413);
  let body: Record<string, unknown>;
  try { body = JSON.parse(rawBody); } catch { return json({ error: "Invalid request" }, 400); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return json({ error: "Invalid request" }, 400);

  const token = typeof body.turnstileToken === "string" ? body.turnstileToken : "";
  const customer = body.customer;
  const items = body.items;
  if (!token || token.length > 2048 || !customer || typeof customer !== "object" ||
      Array.isArray(customer) || !Array.isArray(items) || items.length < 1 || items.length > 10) {
    return json({ error: "Invalid order details or CAPTCHA" }, 400);
  }

  const forwardedFor = req.headers.get("x-forwarded-for") || "";
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-real-ip") || forwardedFor.split(",")[0].trim();
  if (!ip) return json({ error: "Client network could not be verified" }, 400);
  const form = new URLSearchParams({ secret: turnstileSecret, response: token });
  if (ip) form.set("remoteip", ip);
  try {
    const verify = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: form,
      signal: AbortSignal.timeout(5000),
    });
    if (!verify.ok) return json({ error: "CAPTCHA verification unavailable" }, 503);
    const result = await verify.json();
    if (result.success !== true || result.hostname !== allowedHostname) return json({ error: "CAPTCHA verification failed" }, 403);
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(ip));
    const ipHash = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
    const serviceHeaders = {
      apikey: serviceKey,
      authorization: `Bearer ${serviceKey}`,
      "content-type": "application/json",
    };
    const limiterResponse = await fetch(`${supabaseUrl.replace(/\\/$/, "")}/rest/v1/rpc/consume_order_rate_limit`, {
      method: "POST",
      headers: serviceHeaders,
      body: JSON.stringify({ p_ip_hash: ipHash }),
      signal: AbortSignal.timeout(5000),
    });
    if (!limiterResponse.ok) return json({ error: "Order protection temporarily unavailable" }, 503);
    const allowed = await limiterResponse.json();
    if (allowed !== true) return json({ error: "Too many order attempts. Try again later." }, 429);
  } catch { return json({ error: "CAPTCHA verification unavailable" }, 503); }

  try {
    const orderResponse = await fetch(`${supabaseUrl.replace(/\\/$/, "")}/rest/v1/rpc/place_order`, {
      method: "POST",
      headers: serviceHeaders,
      body: JSON.stringify({ p_customer: customer, p_items: items }),
      signal: AbortSignal.timeout(8000),
    });
    if (!orderResponse.ok) return json({ error: "Order could not be created" }, 400);
    const data = await orderResponse.json();
    if (!data || typeof data.order_id !== "string" || !Number.isFinite(Number(data.total))) {
      return json({ error: "Order could not be confirmed" }, 502);
    }
    return json({ order_id: data.order_id, total: data.total, status: "pending" });
  } catch { return json({ error: "Order service temporarily unavailable" }, 503); }
});
