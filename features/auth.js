// TIME LUX account and administrator console.
// Uses Supabase Auth/PostgREST directly; no service-role key or trusted role data is shipped.
(() => {
  "use strict";

  const STORAGE_KEY = "timelux-auth-session-v1";
  const STATUS_VALUES = new Set(["pending", "confirmed", "cancelled", "paid", "shipped"]);
  let session = null;
  let user = null;
  let isAdmin = false;
  let initialized = false;
  let busy = false;

  const config = () => window.TIME_LUX_DB || {};
  const baseUrl = () => String(config().url || "").replace(/\/$/, "");
  const apiKey = () => String(config().anonKey || "");
  const $ = selector => document.querySelector(selector);

  function node(tag, attrs = {}, ...children) {
    const el = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
      if (value === null || value === undefined || value === false) continue;
      el.setAttribute(key, value === true ? "" : String(value));
    }
    el.append(...children.filter(value => value !== null && value !== undefined));
    return el;
  }

  function message(target, value, error = false) {
    target.textContent = value;
    target.classList.toggle("is-error", error);
  }

  function readSession() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const value = JSON.parse(raw);
      if (!value || typeof value.access_token !== "string" ||
          typeof value.refresh_token !== "string" || !value.user?.id) return null;
      return value;
    } catch { return null; }
  }

  function saveSession(value) {
    session = value;
    try {
      if (value) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value));
      else sessionStorage.removeItem(STORAGE_KEY);
    } catch { session = null; }
  }

  async function authRequest(path, body) {
    const response = await fetch(baseUrl() + "/auth/v1/" + path, {
      method: "POST",
      headers: { apikey: apiKey(), "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(12000)
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      const error = new Error("Authentication request failed");
      error.code = result.error_code || result.code || "";
      error.description = result.msg || result.message || result.error_description || result.error || "";
      error.status = response.status;
      throw error;
    }
    return result;
  }

  async function refreshSession() {
    if (!session?.refresh_token) return false;
    try {
      const next = await authRequest("token?grant_type=refresh_token", { refresh_token: session.refresh_token });
      if (!next.access_token || !next.refresh_token || !next.user?.id) throw new Error("Invalid session");
      saveSession(next);
      user = next.user;
      return true;
    } catch {
      saveSession(null);
      user = null;
      isAdmin = false;
      return false;
    }
  }

  async function rest(path, options = {}, retry = true) {
    if (!session?.access_token) throw new Error("Authentication required");
    const response = await fetch(baseUrl() + "/rest/v1/" + path, {
      ...options,
      headers: {
        apikey: apiKey(),
        Authorization: "Bearer " + session.access_token,
        "Content-Type": "application/json",
        ...(options.headers || {})
      },
      signal: AbortSignal.timeout(12000)
    });
    if (response.status === 401 && retry && await refreshSession()) return rest(path, options, false);
    if (!response.ok) throw new Error("Database request failed");
    if (response.status === 204) return null;
    return response.json();
  }

  async function resolveRole() {
    isAdmin = false;
    if (!user?.id) return;
    const rows = await rest("admin_users?select=user_id&user_id=eq." + encodeURIComponent(user.id));
    isAdmin = Array.isArray(rows) && rows.some(row => row.user_id === user.id);
  }

  // Administrator lookup is supplementary: a database/RLS lookup failure must
  // never turn a valid customer authentication into a failed sign-in.
  async function resolveRoleSafely() {
    try {
      await resolveRole();
    } catch {
      isAdmin = false;
    }
  }

  function setVisible() {
    const trigger = $("#account-open");
    const adminTrigger = $("#admin-open");
    if (trigger) {
      trigger.textContent = user ? (isAdmin ? "ADMIN" : "MON COMPTE") : "CONNEXION";
      trigger.setAttribute("aria-label", user ? "Account" : "Sign in");
    }
    if (adminTrigger) adminTrigger.hidden = !isAdmin;
    const status = $("#account-status");
    if (status) status.textContent = user ? user.email : "Non connecté";
  }

  function openAccount() {
    $("#account-modal")?.classList.add("show");
    document.body.style.overflow = "hidden";
    renderAccountState();
  }

  function closeAccount() {
    $("#account-modal")?.classList.remove("show");
    document.body.style.overflow = "";
  }

  function renderAccountState() {
    const signedOut = $("#account-signed-out");
    const signedIn = $("#account-signed-in");
    if (signedOut) signedOut.hidden = !!user;
    if (signedIn) signedIn.hidden = !user;
    setVisible();
  }

  // Map provider failures to actionable messages without exposing raw backend details.
  function authFailureMessage(error, action) {
    const code = String(error?.code || "").toLowerCase();
    const status = Number(error?.status || 0);
    const creating = action === "signup";
    if (code === "email_not_confirmed") return "Confirmez votre adresse e-mail avant de vous connecter.";
    if (code === "invalid_credentials") return "Adresse e-mail ou mot de passe incorrect.";
    if (code === "user_already_exists" || code === "email_exists") return "Un compte existe déjà avec cette adresse. Connectez-vous plutôt.";
    if (code === "weak_password") return "Mot de passe trop faible. Choisissez un mot de passe plus robuste.";
    if (code === "email_address_invalid") return "L’adresse e-mail n’est pas valide.";
    if (code === "over_email_send_rate_limit" || status === 429) return "Trop de tentatives. Patientez quelques minutes avant de réessayer.";
    if (status >= 500) return "Le service de comptes rencontre un problème temporaire. Réessayez plus tard.";
    if (error?.name === "AbortError" || error?.name === "TimeoutError" || error instanceof TypeError) {
      return "Connexion au service impossible. Vérifiez votre connexion Internet et réessayez.";
    }
    return creating
      ? "Création impossible. Vérifiez l’adresse e-mail et le mot de passe, puis réessayez."
      : "Connexion impossible. Vérifiez vos identifiants, puis réessayez.";
  }

  async function signIn(event) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const output = $("#account-message");
    const button = form.querySelector('button[type="submit"]');
    const data = new FormData(form);
    const email = String(data.get("email") || "").trim().toLowerCase();
    const password = String(data.get("password") || "");
    if (!email || password.length < 8) return message(output, "Vérifiez votre adresse e-mail et votre mot de passe (8 caractères minimum).", true);
    busy = true; button.disabled = true; message(output, "Connexion en cours…");
    try {
      const result = await authRequest("token?grant_type=password", { email, password });
      if (!result.access_token || !result.refresh_token || !result.user?.id) throw new Error("Invalid session");
      saveSession(result); user = result.user;
      await resolveRoleSafely();
      renderAccountState();
      message(output, isAdmin ? "Connexion administrateur réussie." : "Connexion réussie.");
      form.reset();
    } catch (error) {
      message(output, authFailureMessage(error, "login"), true);
    } finally { busy = false; button.disabled = false; }
  }

  async function signUp(event) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const output = $("#account-message");
    const button = form.querySelector('button[type="submit"]');
    const data = new FormData(form);
    const email = String(data.get("email") || "").trim().toLowerCase();
    const password = String(data.get("password") || "");
    if (!email || password.length < 10) return message(output, "Utilisez une adresse e-mail valide et un mot de passe d’au moins 10 caractères.", true);
    busy = true; button.disabled = true; message(output, "Création du compte…");
    try {
      const result = await authRequest("signup", { email, password });
      if (result.access_token && result.refresh_token && result.user?.id) {
        saveSession(result); user = result.user;
        await resolveRoleSafely();
        renderAccountState();
        message(output, "Compte créé. Votre session est ouverte.");
      } else {
        message(output, "Compte créé. Consultez votre e-mail pour confirmer l’adresse avant la connexion.");
      }
      form.reset();
    } catch (error) {
      message(output, authFailureMessage(error, "signup"), true);
    } finally { busy = false; button.disabled = false; }
  }

  async function signOut() {
    try {
      if (session?.access_token) {
        await fetch(baseUrl() + "/auth/v1/logout", {
          method: "POST",
          headers: { apikey: apiKey(), Authorization: "Bearer " + session.access_token },
          signal: AbortSignal.timeout(8000)
        });
      }
    } catch { /* Local session is cleared even if the network is unavailable. */ }
    saveSession(null); user = null; isAdmin = false;
    renderAccountState(); closeAdmin(); closeAccount();
  }

  function closeAdmin() {
    $("#admin-modal")?.classList.remove("show");
    document.body.style.overflow = "";
  }

  function formatDate(value) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeStyle: "short" }).format(date);
  }

  function renderOrders(orders) {
    const host = $("#admin-orders");
    host.replaceChildren();
    if (!orders.length) {
      host.append(node("p", { class: "empty" }, "Aucune commande enregistrée."));
      return;
    }
    for (const order of orders) {
      const items = Array.isArray(order.order_items) ? order.order_items : [];
      const details = node("ul", { class: "admin-order-items" },
        ...items.map(item => node("li", {}, String(item.quantity) + " × " + item.brand + " " + item.product_name))
      );
      const status = node("select", { class: "admin-status", "aria-label": "Statut de commande" },
        ...Array.from(STATUS_VALUES, value => node("option", { value, selected: value === order.status }, value))
      );
      const save = node("button", { type: "button", class: "ghost-btn admin-save", "data-order-id": order.id }, "Enregistrer");
      const card = node("article", { class: "admin-order" },
        node("div", { class: "admin-order-head" },
          node("strong", {}, "Commande " + order.id.slice(0, 8)),
          node("small", {}, formatDate(order.created_at))
        ),
        node("p", {}, order.customer_name + " · " + order.email),
        node("p", {}, order.country + " · " + order.address),
        details,
        node("div", { class: "admin-order-foot" },
          node("b", {}, new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(Number(order.total))),
          status, save
        )
      );
      host.append(card);
    }
  }

  async function loadOrders() {
    if (!isAdmin) return;
    const host = $("#admin-orders");
    host.replaceChildren(node("p", { class: "empty" }, "Chargement des commandes…"));
    try {
      const orders = await rest("orders?select=id,customer_name,email,country,address,total,status,created_at,order_items(brand,product_name,quantity)&order=created_at.desc&limit=100");
      renderOrders(Array.isArray(orders) ? orders : []);
    } catch {
      host.replaceChildren(node("p", { class: "form-message is-error" }, "Impossible de charger les commandes. Vérifiez les migrations et les règles RLS."));
    }
  }

  async function updateOrder(button) {
    if (!isAdmin || button.disabled) return;
    const card = button.closest(".admin-order");
    const select = card?.querySelector(".admin-status");
    const id = button.dataset.orderId;
    if (!id || !STATUS_VALUES.has(select?.value)) return;
    button.disabled = true;
    try {
      await rest("orders?id=eq." + encodeURIComponent(id), {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ status: select.value })
      });
      button.textContent = "Enregistré";
    } catch {
      button.textContent = "Échec";
      button.disabled = false;
    }
  }

  async function openAdmin() {
    if (!isAdmin) return;
    $("#admin-modal")?.classList.add("show");
    document.body.style.overflow = "hidden";
    await loadOrders();
  }

  function bind() {
    $("#account-open")?.addEventListener("click", openAccount);
    $("#account-close")?.addEventListener("click", closeAccount);
    $("#account-modal")?.addEventListener("click", event => { if (event.target.id === "account-modal") closeAccount(); });
    $("#account-login-form")?.addEventListener("submit", signIn);
    $("#account-signup-form")?.addEventListener("submit", signUp);
    $("#account-signout")?.addEventListener("click", signOut);
    $("#admin-open")?.addEventListener("click", openAdmin);
    $("#admin-close")?.addEventListener("click", closeAdmin);
    $("#admin-refresh")?.addEventListener("click", loadOrders);
    $("#admin-modal")?.addEventListener("click", event => { if (event.target.id === "admin-modal") closeAdmin(); });
    $("#admin-orders")?.addEventListener("click", event => {
      const button = event.target.closest("[data-order-id]");
      if (button) updateOrder(button);
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") { closeAdmin(); closeAccount(); }
    });
  }

  async function init() {
    if (initialized) return;
    initialized = true;
    bind();
    if (!baseUrl() || !apiKey()) {
      const output = $("#account-message");
      if (output) message(output, "Service de compte non configuré. Ajoutez la clé publique Supabase.", true);
      return;
    }
    const stored = readSession();
    if (!stored) { setVisible(); return; }
    saveSession(stored); user = stored.user;
    if (stored.expires_at && stored.expires_at * 1000 < Date.now() + 30000) await refreshSession();
    if (session?.access_token) {
      try { await resolveRole(); }
      catch { isAdmin = false; }
    }
    renderAccountState();
  }

  window.TIME_LUX_AUTH = Object.freeze({ init });
})();
