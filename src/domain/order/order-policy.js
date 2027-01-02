const EMAIL_PATTERN = /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+$/i;

const isRecord = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const isText = (value, min, max) => typeof value === "string" && value.trim().length >= min && value.trim().length <= max;

export function validateOrderInput(input) {
  if (!isRecord(input) || !isRecord(input.customer) || !Array.isArray(input.items)) {
    return { valid: false, message: "Vérifiez les informations de votre demande." };
  }
  const customer = input.customer;
  const email = typeof customer.email === "string" ? customer.email.trim() : "";
  if (!isText(customer.name, 2, 100) || !isText(email, 3, 254) || !EMAIL_PATTERN.test(email) ||
      !isText(customer.country, 2, 80) || !isText(customer.address, 5, 500)) {
    return { valid: false, message: "Vérifiez le nom, l’adresse e-mail, le pays et l’adresse de livraison." };
  }
  if (input.items.length < 1 || input.items.length > 10) {
    return { valid: false, message: "Le panier ne contient pas un nombre valide d’articles." };
  }
  const seen = new Set();
  for (const item of input.items) {
    if (!isRecord(item) || !Number.isSafeInteger(item.id) || item.id < 1 ||
        !Number.isSafeInteger(item.qty) || item.qty < 1 || item.qty > 5 || seen.has(item.id)) {
      return { valid: false, message: "Un article du panier est invalide. Actualisez le panier et réessayez." };
    }
    seen.add(item.id);
  }
  if (typeof input.turnstileToken !== "string" || input.turnstileToken.length < 1 || input.turnstileToken.length > 2048) {
    return { valid: false, message: "Veuillez effectuer le contrôle anti-robot avant de continuer." };
  }
  return { valid: true, message: "" };
}
