# Database Architecture & Recovery Strategy

Dokumen ini menjelaskan struktur database SQLite lokal, proses migrasi, dan strategi pemulihan / rollback data untuk **POS Toko**.

---

## 1. Konsep Database

- **Database Engine**: SQLite 3 (berjalan lokal di komputer kasir / desktop).
- **Driver**: `@tauri-apps/plugin-sql` (Rust SQLite bridge).
- **Lokasi File**: Ditangani otomatis oleh Tauri app data directory (`sqlite:pos_toko.db`).
- **Pragma Settings**:
  - `PRAGMA foreign_keys = ON;` (Menjamin integritas relasi antar tabel).
  - `PRAGMA journal_mode = WAL;` (Write-Ahead Logging untuk performa baca/tulis concurrent yang tinggi dan proteksi terhadap crash).

---

## 2. Struktur Migrasi (Versioned Migrations)

Semua skema dikelola melalui script migrasi berurutan di `db/migrations/`:

| Versi | File | Deskripsi |
|---|---|---|
| 001 | `001_initial_schema.sql` | Tabel `schema_migrations` & `settings` |
| 002 | `002_users_and_auth.sql` | Tabel `users` (admin, kasir) |
| 003 | `003_products_and_categories.sql` | Tabel `categories` & `products` |
| 004 | `004_transactions.sql` | Tabel `transactions` & `transaction_items` |
| 005 | `005_inventory.sql` | Tabel `stock_movements` (audit stok) |
| 006 | `006_customers.sql` | Tabel `customers` |
| 007 | `007_expenses_and_cash.sql` | Tabel `expense_categories`, `expenses`, `cash_sessions` |
| 008 | `008_returns.sql` | Tabel `returns` & `return_items` |
| 009 | `009_audit_logs.sql` | Tabel `activity_logs` |

Migration runner (`db/migrate.ts`) mengecek tabel `schema_migrations` dan hanya mengeksekusi versi yang belum diaplikasikan secara sekuensial.

---

## 3. Strategi Pemulihan (Recovery) & Rollback

### 3.1 Otomatisasi Startup
Setiap kali aplikasi dibuka, fungsi `initDatabase()` di `db/init.ts` otomatis:
1. Membuka koneksi `pos_toko.db`.
2. Menjalankan migrasi yang tertunda.
3. Memastikan seed baseline tersedia bila database baru dibuat.

### 3.2 Rollback Skema
- Di lingkungan SQLite desktop, skema dianjurkan maju (forward-only migrations).
- Jika terjadi kegagalan skema di versi baru, buat migrasi perbaikan berikutnya (misal: `010_fix_...sql`).

### 3.3 Backup & Restore Fisik
- File `pos_toko.db` dan file pendampingnya (`pos_toko.db-wal`, `pos_toko.db-shm`) dapat disalin langsung sebagai backup lengkap.
- Pada Modul 14 (Backup & Restore), aplikasi menyediakan fitur satu-klik ekspor dan impor SQLite database terkompresi.

### 3.4 Data Integrity Rules
- Nilai uang selalu disimpan dalam integer Rupiah (tanpa float).
- Transaksi penjualan dan pemotongan stok wajib dieksekusi di dalam transaksi database (`BEGIN TRANSACTION ... COMMIT`).
- Penghapusan produk dengan riwayat transaksi dilarang secara fisik; gunakan soft-delete (`is_active = 0`).
