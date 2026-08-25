/**
 * Application-wide constants.
 */

export const APP_NAME = "POS Toko" as const;
export const APP_VERSION = "0.1.0" as const;
export const APP_DESCRIPTION = "Aplikasi Point of Sale untuk toko retail — local-first, offline-capable." as const;

/** SQLite database file name (used by Tauri plugin-sql) */
export const DB_NAME = "pos_toko.db" as const;

/** Default pagination page size */
export const DEFAULT_PAGE_SIZE = 20 as const;

/** Low stock threshold fallback if product has no minStock set */
export const DEFAULT_MIN_STOCK = 5 as const;

/** Currency locale for display formatting */
export const CURRENCY_LOCALE = "id-ID" as const;
export const CURRENCY_CODE = "IDR" as const;
