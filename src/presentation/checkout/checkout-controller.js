/**
 * Presentation adapter for the checkout form.
 * It owns form events and UI lifecycle, while the application use case is injected.
 */
export function bindCheckoutForm({ form, message, getPayload, submit, onSuccess, onFailure, onFinally }) {
  const submitButton = form?.querySelector('button[type="submit"]');
  if (!form || !message || !submitButton || typeof getPayload !== "function" || typeof submit !== "function") {
    throw new TypeError("Checkout controller dependencies are incomplete");
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submitButton.disabled) return;

    submitButton.disabled = true;
    message.textContent = "Envoi sécurisé de votre demande…";
    try {
      const outcome = await submit(getPayload(form));
      if (!outcome?.ok) {
        message.textContent = outcome?.message || "Vérifiez les informations de votre demande.";
        return;
      }
      onSuccess?.(outcome.result, form);
    } catch {
      onFailure?.(message);
    } finally {
      try {
        await onFinally?.();
      } finally {
        submitButton.disabled = false;
      }
    }
  });
}
