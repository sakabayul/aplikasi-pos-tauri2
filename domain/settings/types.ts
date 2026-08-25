import type { ID, Timestamp } from "@/types/common";

// ─── Entities ─────────────────────────────────────────────────────────────────

export interface StoreSettings {
  id: ID;
  storeName: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  taxNumber: string | null;
  /** Receipt footer text */
  receiptFooter: string | null;
  /** Logo image path (relative to Tauri app data dir) */
  logoPath: string | null;
  updatedAt: Timestamp;
}

export interface PrinterSettings {
  id: ID;
  printerName: string | null;
  paperWidth: number;
  printAutomatically: boolean;
  updatedAt: Timestamp;
}

// ─── Input Types ──────────────────────────────────────────────────────────────

export interface UpdateStoreSettingsInput {
  storeName?: string;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  taxNumber?: string | null;
  receiptFooter?: string | null;
  logoPath?: string | null;
}

export interface UpdatePrinterSettingsInput {
  printerName?: string | null;
  paperWidth?: number;
  printAutomatically?: boolean;
}
