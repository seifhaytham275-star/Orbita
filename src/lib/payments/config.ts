export type PaymentMethod = "instapay";

export function getPaymentConfiguration() {
  const receiver = (process.env.INSTAPAY_RECEIVER_IDENTIFIER ?? "").trim();
  const whatsapp = (process.env.ORBITA_SUPPORT_WHATSAPP ?? "").replace(/[^0-9]/g, "");

  // Fawry is intentionally not advertised until its official checkout and
  // signature-verified webhook are implemented and tested.
  return {
    enabledMethods: receiver ? (["instapay"] as const) : ([] as const),
    instapayReceiverIdentifier: receiver,
    instapayEnabled: Boolean(receiver),
    whatsappSupportNumber: whatsapp,
    whatsappSupportEnabled: Boolean(whatsapp),
    confirmation: "manual_owner_review" as const
  };
}

// Never mark a payment as paid from a screenshot or client-side button.
// InstaPay submissions remain pending until an owner verifies them.
// Fawry is not an enabled collection method until a verified provider flow exists.
