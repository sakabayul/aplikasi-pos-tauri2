/**
 * POS keyboard shortcuts.
 * Source: PRD000 Section 11 — POS KEYBOARD SHORTCUTS
 */

export const KEYBOARD_SHORTCUTS = {
  /** Open product search in POS */
  SEARCH_PRODUCT: "F2",
  /** Open payment dialog */
  OPEN_PAYMENT: "F4",
  /** Hold / suspend current transaction */
  HOLD_TRANSACTION: "F8",
  /** Open customer selection */
  SELECT_CUSTOMER: "F9",
  /** Close dialog / cancel */
  CLOSE_DIALOG: "Escape",
  /** Global command palette search */
  GLOBAL_SEARCH: "ctrl+k",
  /** Print */
  PRINT: "ctrl+p",
  /** Confirm / submit */
  CONFIRM: "Enter",
  /** Remove selected cart item */
  REMOVE_CART_ITEM: "Delete",
} as const;

export type KeyboardShortcut = (typeof KEYBOARD_SHORTCUTS)[keyof typeof KEYBOARD_SHORTCUTS];
