/**
 * Payment methods supported by the POS.
 * Cash is the only Tier A (mandatory) method.
 * Additional methods (QRIS, card, etc.) are Tier C — future roadmap.
 */
export enum PaymentMethod {
  CASH = "cash",
}
