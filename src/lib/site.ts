/** Site-wide config. */

// Business WhatsApp number in international format, digits only (no +, spaces).
// Override at build/runtime with NEXT_PUBLIC_WHATSAPP_NUMBER.
export const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "919000000000";

export const SITE = {
  name: "Durga Jewellery",
  phoneDisplay: "+91 90000 00000",
  city: "Johari Bazaar, Jaipur",
};

/** Build a click-to-chat WhatsApp URL with a prefilled message. */
export function buildWhatsAppUrl(message: string, number: string = WHATSAPP_NUMBER) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
