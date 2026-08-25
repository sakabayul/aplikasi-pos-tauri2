# Local-First Desktop Point of Sale (POS) — Toko Retail

**Dokumen:** PRD  
**Versi:** 1.0.0  
**Status:** Ready for Sequential Development  
**Metodologi:** Konseptual Waterfall Murni  
**Platform:** Desktop Application  
**Target:** Toko retail skala kecil–menengah  
**Database:** SQLite lokal melalui Tauri `@tauri-apps/plugin-sql`

---

## 1. Ringkasan Produk

Aplikasi ini adalah **Point of Sale (POS) desktop berbasis Local-First** yang dirancang untuk operasional toko retail secara offline. Seluruh proses inti—produk, stok, transaksi, pembayaran, laporan, dan pencatatan kas—berjalan dari database SQLite lokal di komputer toko.

Aplikasi harus tetap berfungsi ketika tidak ada koneksi internet. Integrasi cloud/sinkronisasi dapat menjadi pengembangan fase lanjutan, tetapi bukan dependency untuk operasional inti.

Produk akan dibangun dengan pendekatan **Waterfall murni**. Artinya:

1. Modul dikembangkan secara berurutan.
2. Modul berikutnya **tidak boleh dimulai** sebelum modul sebelumnya selesai secara utuh.
3. Setiap modul memiliki:
   - tujuan,
   - dependency,
   - ruang lingkup,
   - requirement,
   - output,
   - acceptance criteria,
   - completion gate.
4. Tidak ada overlapping antar modul.
5. Perubahan terhadap modul yang telah dinyatakan selesai harus diperlakukan sebagai change request dan dapat menyebabkan pengulangan validasi pada modul terkait serta modul dependennya.

---

# 2. Visi Produk

Menyediakan aplikasi POS desktop yang:

- cepat,
- offline-first,
- aman,
- mudah digunakan kasir,
- nyaman untuk touchscreen maupun mouse/keyboard,
- memiliki pencatatan stok yang dapat diaudit,
- mendukung pencetakan struk,
- memiliki backup dan restore,
- memiliki laporan bisnis,
- memiliki struktur kode yang siap dikembangkan menjadi sistem yang lebih besar.

---

# 3. Sasaran Produk

## 3.1 Sasaran Utama

1. Mempercepat proses transaksi toko.
2. Mengurangi kesalahan pencatatan manual.
3. Menyediakan informasi stok secara real-time.
4. Menyediakan histori transaksi yang lengkap.
5. Menyediakan laporan penjualan dan profit.
6. Menyediakan pencatatan kas.
7. Menyediakan backup dan restore data lokal.
8. Menyediakan print dan reprint struk.
9. Menyediakan fondasi yang dapat dikembangkan ke cloud/multi-device di masa depan.

## 3.2 Sasaran Non-Fungsional

- Operasional inti tidak bergantung internet.
- Startup aplikasi harus melakukan validasi/initialization database secara otomatis.
- Semua operasi transaksi kritis harus atomic.
- Data transaksi harus dapat diaudit.
- Struktur kode harus typed dan modular.
- UI harus konsisten menggunakan design system.
- Aplikasi harus mampu menghadapi data produk/transaksi yang terus bertambah tanpa perubahan arsitektur besar.

---

# 4. Teknologi

## 4.1 Core Stack

| Area | Teknologi |
|---|---|
| Frontend | Next.js App Router |
| Language | TypeScript |
| Desktop Wrapper | Tauri |
| Database | SQLite |
| SQLite Integration | `@tauri-apps/plugin-sql` |
| UI | Tailwind CSS |
| Component Library | shadcn/ui |
| Icons | Lucide React |
| Forms | React Hook Form |
| Validation | Zod |
| Theme | next-themes |
| State Management | Zustand (disarankan) |
| Table | shadcn/ui Data Table |
| Chart | Library chart yang kompatibel dengan React/Next.js, dipilih saat Modul Reporting |
| Printing | Tauri/native printing strategy, ditentukan pada Modul Printing |

## 4.2 Prinsip Teknologi

- TypeScript strict.
- Tidak menggunakan `any` tanpa alasan yang terdokumentasi.
- Business logic tidak boleh ditempatkan langsung di komponen UI.
- Akses database melalui service/repository layer.
- Validasi input dilakukan dua tingkat:
  - UI/form validation,
  - business/domain validation.
- Semua operasi database kritis menggunakan transaction/atomic operation.
- SQL migration versioned.
- Tidak boleh bergantung pada API internet untuk checkout transaksi.

---

# 5. Prinsip Arsitektur

## 5.1 Layered Architecture

Arsitektur target:

```text
Presentation Layer
    ↓
Application / Use Case Layer
    ↓
Domain Layer
    ↓
Infrastructure / Data Access Layer
    ↓
Tauri SQLite / File System / Printer
```

### Presentation Layer

Berisi:

- page,
- layout,
- component,
- dialog,
- form,
- table,
- chart,
- toast,
- state UI.

### Application Layer

Berisi use case:

- create product,
- update product,
- create transaction,
- close cash session,
- create stock adjustment,
- create backup,
- restore backup,
- print receipt.

### Domain Layer

Berisi:

- model,
- interface,
- type,
- validation,
- business rule,
- enum.

### Infrastructure Layer

Berisi:

- SQLite connection,
- repository,
- migration runner,
- file export/import,
- printer adapter,
- Tauri bridge.

---

# 6. Prinsip Local-First

## 6.1 Primary Data Source

```text
UI
 ↓
Application Service
 ↓
Repository
 ↓
SQLite
```

SQLite lokal adalah source of truth utama untuk versi pertama.

## 6.2 Offline Behavior

Saat internet mati:

- login lokal tetap berfungsi,
- produk tetap dapat dicari,
- transaksi tetap dapat dibuat,
- stok tetap berubah,
- laporan tetap tersedia,
- struk tetap dapat dicetak,
- backup lokal tetap dapat dibuat.

---

# 7. Modul Waterfall

Urutan wajib:

```text
M01 Fondasi Proyek & Arsitektur
 ↓
M02 Database & Migration
 ↓
M03 Global UI System & Layout
 ↓
M04 Authentication & User/Role
 ↓
M05 Category & Product Management
 ↓
M06 Inventory & Stock Movement
 ↓
M07 POS Cart & Checkout
 ↓
M08 Transaction History & Detail
 ↓
M09 Receipt & Printing
 ↓
M10 Customers
 ↓
M11 Expenses & Cash Session
 ↓
M12 Returns / Refund
 ↓
M13 Dashboard & Reporting
 ↓
M14 Backup / Restore / Import / Export
 ↓
M15 Settings & System Configuration
 ↓
M16 Audit Log & Security Hardening
 ↓
M17 Quality Assurance, Performance & Packaging
 ↓
M18 Release Acceptance & Production Readiness
```

> **Aturan Waterfall:** Tidak ada modul yang boleh dinyatakan “in progress” secara paralel dengan modul lain. Modul berikutnya hanya dibuka setelah Completion Gate modul sebelumnya berstatus **PASS**.

---

# MODUL 01 — FONDASI PROYEK & ARSITEKTUR

## 1. Tujuan

Membangun fondasi teknis yang stabil sebelum pembuatan UI bisnis dan fitur aplikasi.

## 1.1 Dependency

Tidak ada.

## 1.2 Scope

- bootstrap Next.js,
- TypeScript strict,
- Tauri,
- shadcn/ui,
- Tailwind,
- Lucide,
- React Hook Form,
- Zod,
- Zustand,
- struktur folder,
- coding convention,
- linting/formatting,
- environment strategy,
- domain model convention.

## 1.3 Struktur Folder Target

```text
src/
├── app/
│   ├── (auth)/
│   │   └── login/
│   ├── (dashboard)/
│   │   ├── dashboard/
│   │   ├── pos/
│   │   ├── transactions/
│   │   ├── products/
│   │   ├── inventory/
│   │   ├── customers/
│   │   ├── expenses/
│   │   ├── reports/
│   │   └── settings/
│   ├── layout.tsx
│   └── globals.css
│
├── components/
│   ├── ui/
│   ├── layout/
│   ├── forms/
│   ├── feedback/
│   ├── pos/
│   ├── products/
│   ├── inventory/
│   ├── transactions/
│   ├── customers/
│   ├── expenses/
│   ├── reports/
│   └── settings/
│
├── domain/
│   ├── auth/
│   ├── products/
│   ├── inventory/
│   ├── transactions/
│   ├── customers/
│   ├── expenses/
│   ├── cash/
│   ├── reports/
│   └── settings/
│
├── services/
│   ├── auth/
│   ├── products/
│   ├── inventory/
│   ├── transactions/
│   ├── customers/
│   ├── expenses/
│   ├── cash/
│   ├── reports/
│   ├── backup/
│   └── printing/
│
├── repositories/
│   ├── auth/
│   ├── products/
│   ├── inventory/
│   ├── transactions/
│   ├── customers/
│   ├── expenses/
│   ├── cash/
│   └── settings/
│
├── db/
│   ├── migrations/
│   ├── connection.ts
│   ├── migrate.ts
│   └── seed.ts
│
├── schemas/
├── stores/
├── hooks/
├── lib/
├── types/
└── constants/
```

## 1.4 Kontrak Data

Semua entity utama harus mempunyai:

- interface/type,
- input type,
- update type,
- filter type bila diperlukan,
- enum untuk status/mode.

Contoh:

```ts
export interface Product {
  id: number;
  sku: string;
  barcode: string | null;
  name: string;
  description: string | null;
  categoryId: number | null;
  costPrice: number;
  sellingPrice: number;
  stock: number;
  minStock: number;
  unit: string;
  image: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
```

## 1.5 Aturan Uang

Semua nilai uang disimpan sebagai integer satuan Rupiah.

```text
Rp150.000 → 150000
```

Jangan gunakan floating point sebagai representation utama uang.

## 1.6 Output

- Project berhasil build.
- Tauri berhasil dijalankan.
- Konvensi folder selesai.
- TypeScript strict aktif.
- Base types/interfaces tersedia.

## 1.7 Acceptance Criteria

- [ ] `npm run build` berhasil.
- [ ] Tauri application berhasil dibuka.
- [ ] Tidak ada TypeScript error.
- [ ] Tidak ada import path architecture violation.
- [ ] Folder architecture sesuai PRD.
- [ ] Base UI dapat dirender.
- [ ] State management tersedia.
- [ ] Form validation tersedia.

## 1.8 Completion Gate

**M01 PASS** jika seluruh acceptance criteria terpenuhi.

---

# MODUL 02 — DATABASE SQLITE & MIGRATION

## 2. Tujuan

Membuat database lokal yang konsisten dan dapat berevolusi secara aman.

## 2.1 Dependency

M01 harus PASS.

## 2.2 Database File

```text
pos_toko.db
```

## 2.3 Tabel

### users

```text
id
name
username
password_hash / pin_hash
role
is_active
created_at
updated_at
```

### categories

```text
id
name
description
created_at
updated_at
```

### products

```text
id
sku
barcode
name
description
category_id
cost_price
selling_price
stock
min_stock
unit
image
is_active
created_at
updated_at
```

### customers

```text
id
name
phone
email
address
created_at
updated_at
```

### transactions

```text
id
invoice_number
user_id
customer_id
subtotal
discount
tax
total_amount
payment_method
payment_status
cash_received
change_returned
notes
created_at
```

### transaction_items

```text
id
transaction_id
product_id
quantity
price_at_sale
cost_at_sale
discount
subtotal
```

### stock_movements

```text
id
product_id
type
quantity
stock_before
stock_after
reference_type
reference_id
note
created_by
created_at
```

### expenses

```text
id
category_id
amount
description
created_by
created_at
```

### expense_categories

```text
id
name
created_at
```

### cash_sessions

```text
id
user_id
opening_balance
closing_balance
expected_balance
difference
status
opened_at
closed_at
```

### returns

```text
id
transaction_id
invoice_number
reason
total_amount
created_by
created_at
```

### return_items

```text
id
return_id
transaction_item_id
product_id
quantity
refund_amount
```

### settings

```text
key
value
updated_at
```

### activity_logs

```text
id
user_id
action
entity_type
entity_id
metadata
created_at
```

## 2.4 Migration

```text
migrations/
├── 001_initial_schema.sql
├── 002_users_and_auth.sql
├── 003_products_and_categories.sql
├── 004_transactions.sql
├── 005_inventory.sql
├── 006_customers.sql
├── 007_expenses_and_cash.sql
├── 008_returns.sql
└── 009_audit_logs.sql
```

## 2.5 Database Rules

- Foreign key wajib aktif.
- SKU unique.
- Invoice number unique.
- Barcode unique bila ada.
- Transaction insert dan stock deduction harus atomic.
- Delete product secara fisik tidak boleh dilakukan jika sudah memiliki histori transaksi. Gunakan soft-delete / `is_active`.
- Semua timestamp konsisten.

## 2.6 Acceptance Criteria

- [ ] Database dibuat otomatis saat aplikasi dibuka.
- [ ] Migration berjalan otomatis.
- [ ] Migration idempotent.
- [ ] Foreign key berjalan.
- [ ] Semua tabel tersedia.
- [ ] CRUD repository dasar dapat mengakses database.
- [ ] Rollback/recovery strategy terdokumentasi.
- [ ] Seed data development tersedia.

## 2.7 Completion Gate

**M02 PASS** hanya jika database fresh install dan existing database migration berhasil tanpa kehilangan data.

---

# MODUL 03 — GLOBAL UI SYSTEM & LAYOUT UTAMA

## 3. Tujuan

Membuat design system dan struktur navigasi konsisten.

## 3.1 Dependency

M02 PASS.

## 3.2 Theme

Gunakan:

- slate/zinc/indigo,
- light mode,
- dark mode,
- semantic colors.

## 3.3 Global Components

- AppShell
- Sidebar
- Header
- Breadcrumb
- PageHeader
- Button
- Input
- Select
- Combobox
- Dialog
- AlertDialog
- Dropdown
- Tabs
- Card
- Badge
- Table
- Pagination
- Tooltip
- Toast
- Skeleton
- EmptyState
- ErrorState
- LoadingState
- ConfirmDialog

## 3.4 Navigation

```text
Dashboard
POS
Transactions
Products
Inventory
Customers
Expenses
Reports
Settings
```

## 3.5 UX Rules

- Touch-friendly.
- Fokus keyboard jelas.
- Dialog tidak boleh terlalu kecil.
- Action utama selalu mudah dijangkau.
- destructive action memakai confirmation.
- loading state tersedia.
- success/error memakai toast.

## 3.6 Acceptance Criteria

- [ ] AppShell selesai.
- [ ] Sidebar bekerja.
- [ ] Theme switch bekerja.
- [ ] Responsiveness memadai.
- [ ] Semua global components dapat dipakai ulang.
- [ ] Tidak ada page yang memiliki style global sendiri secara duplikatif.

## 3.7 Completion Gate

**M03 PASS** jika seluruh shell aplikasi dapat dinavigasikan tanpa business functionality.

---

# MODUL 04 — AUTHENTICATION & USER / ROLE

## 4. Tujuan

Membuat akses lokal berbasis user dan role.

## 4.1 Dependency

M03 PASS.

## 4.2 Role Minimum

### ADMIN

Akses penuh.

### CASHIER

- POS,
- transaksi,
- customer,
- history sesuai permission,
- tidak boleh mengubah setting kritis.

## 4.3 Authentication

- Username/PIN atau credential lokal.
- Session lokal.
- Logout.
- Switch cashier bila diperlukan.

## 4.4 Security Rules

- Credential tidak disimpan plaintext.
- Permission diverifikasi di application layer.
- UI hiding bukan satu-satunya security boundary.

## 4.5 Acceptance Criteria

- [ ] Login bekerja.
- [ ] Logout bekerja.
- [ ] Role restriction bekerja.
- [ ] Unauthorized navigation diblok.
- [ ] Password/PIN tidak disimpan plaintext.

## 4.6 Completion Gate

**M04 PASS** jika user dan permission bekerja konsisten di UI serta application layer.

---

# MODUL 05 — CATEGORY & PRODUCT MANAGEMENT

## 5. Tujuan

Membangun master data produk.

## 5.1 Dependency

M04 PASS.

## 5.2 Category

- List
- Search
- Create
- Edit
- Deactivate

## 5.3 Product

Field:

- SKU
- Barcode
- Name
- Description
- Category
- Cost Price
- Selling Price
- Stock
- Minimum Stock
- Unit
- Image
- Active status

## 5.4 Validation

Zod:

- name required,
- SKU required,
- price integer >= 0,
- cost price >= 0,
- stock integer >= 0,
- min stock integer >= 0,
- SKU unique.

## 5.5 Product Table

- search,
- filter,
- sorting,
- pagination,
- low-stock indicator,
- active/inactive indicator.

## 5.6 Acceptance Criteria

- [ ] CRUD produk lengkap.
- [ ] CRUD kategori lengkap.
- [ ] Validation berfungsi.
- [ ] Duplicate SKU ditolak.
- [ ] Product soft-delete/deactivate bekerja.
- [ ] Search dan pagination bekerja.

## 5.7 Completion Gate

**M05 PASS** jika master produk stabil dan dapat dipakai untuk modul inventory maupun POS.

---

# MODUL 06 — INVENTORY & STOCK MOVEMENT

## 6. Tujuan

Membuat sistem stok yang dapat diaudit.

## 6.1 Dependency

M05 PASS.

## 6.2 Stock Movement Type

```text
INITIAL
PURCHASE
SALE
RETURN
ADJUSTMENT_IN
ADJUSTMENT_OUT
DAMAGE
LOSS
```

## 6.3 Fitur

- stock overview,
- low stock,
- stock adjustment,
- movement history,
- stock before/after,
- alasan adjustment.

## 6.4 Business Rule

Setiap perubahan stock harus memiliki movement record.

Tidak boleh mengubah `products.stock` tanpa movement untuk operasi bisnis yang relevan.

## 6.5 Acceptance Criteria

- [ ] Adjustment menambah/mengurangi stok.
- [ ] Movement tercatat.
- [ ] Stok tidak boleh negatif kecuali policy secara eksplisit mengizinkan.
- [ ] Low-stock threshold bekerja.
- [ ] Histori stok dapat difilter.

## 6.6 Completion Gate

**M06 PASS** jika seluruh perubahan stock dapat ditelusuri.

---

# MODUL 07 — POS CART & CHECKOUT

## 7. Tujuan

Membangun alur penjualan utama.

## 7.1 Dependency

M06 PASS.

## 7.2 Layout

```text
┌──────────────────────────────┬─────────────────────┐
│ Produk                       │ Cart                │
│ Search                       │                     │
│ Barcode                      │ Item                │
│ Category                     │ Quantity            │
│ Product Grid/List            │ Price               │
│                              │ Discount            │
│                              │                     │
│                              │ Total               │
│                              │                     │
│                              │ [BAYAR]             │
└──────────────────────────────┴─────────────────────┘
```

## 7.3 Cart Requirements

- add product,
- remove product,
- increase quantity,
- decrease quantity,
- manual quantity,
- clear cart,
- discount,
- subtotal,
- total.

## 7.4 Payment

Minimum:

- Cash.

Structure harus mendukung:

- QRIS,
- transfer,
- debit,
- credit,
- e-wallet.

## 7.5 Cash Checkout

Validation:

```text
cash_received >= total_amount
```

Change:

```text
change = cash_received - total_amount
```

## 7.6 Transaction Atomicity

Checkout harus diproses sebagai satu business transaction:

```text
BEGIN
  validate cart
  validate stock
  create transaction
  create transaction items
  deduct stock
  create stock movements
COMMIT
```

Jika salah satu gagal:

```text
ROLLBACK
```

## 7.7 Invoice Number

Format dapat menggunakan:

```text
INV-YYYYMMDD-XXXX
```

Contoh:

```text
INV-20260824-0001
```

## 7.8 Acceptance Criteria

- [ ] Produk dapat ditambahkan ke cart.
- [ ] Quantity dapat diubah.
- [ ] Stok tervalidasi sebelum checkout.
- [ ] Cash kurang ditolak.
- [ ] Change benar.
- [ ] Transaction tersimpan.
- [ ] Transaction item tersimpan.
- [ ] Stock berkurang.
- [ ] Stock movement tercatat.
- [ ] Tidak ada partial transaction.

## 7.9 Completion Gate

**M07 PASS** jika kasir dapat menyelesaikan transaksi end-to-end tanpa data inconsistency.

---

# MODUL 08 — TRANSACTION HISTORY & DETAIL

## 8. Tujuan

Menyediakan histori penjualan.

## 8.1 Dependency

M07 PASS.

## 8.2 Fitur

- list transactions,
- search invoice,
- filter date,
- filter cashier,
- filter payment method,
- detail transaction,
- print,
- reprint.

## 8.3 Detail

Tampilkan:

- invoice,
- waktu,
- cashier,
- customer,
- items,
- qty,
- price,
- discount,
- subtotal,
- total,
- payment,
- cash received,
- change.

## 8.4 Acceptance Criteria

- [ ] Histori transaksi akurat.
- [ ] Filter bekerja.
- [ ] Detail transaksi lengkap.
- [ ] Transaction yang sudah tersimpan immutable untuk field histori kritis, kecuali melalui proses refund/adjustment resmi.

## 8.5 Completion Gate

**M08 PASS** jika semua transaksi dapat dicari dan diverifikasi.

---

# MODUL 09 — RECEIPT & PRINTING

## 9. Tujuan

Menyediakan struk digital dan cetak.

## 9.1 Dependency

M08 PASS.

## 9.2 Receipt Formats

### Thermal

- 58mm
- 80mm

### A4

Untuk invoice/report bila diperlukan.

## 9.3 Receipt Contents

- logo,
- nama toko,
- alamat,
- telepon,
- invoice,
- tanggal,
- cashier,
- customer,
- item,
- subtotal,
- discount,
- total,
- payment method,
- cash received,
- change,
- footer.

## 9.4 Fitur

- preview,
- print,
- reprint,
- print test,
- printer selection,
- auto print toggle.

## 9.5 Acceptance Criteria

- [ ] Receipt preview benar.
- [ ] Thermal print berjalan sesuai target printer.
- [ ] Reprint berjalan.
- [ ] Print error memiliki feedback jelas.
- [ ] Receipt total sama dengan transaction.

## 9.6 Completion Gate

**M09 PASS** setelah verifikasi pada printer target.

---

# MODUL 10 — CUSTOMERS

## 10. Tujuan

Menyimpan informasi customer secara opsional.

## 10.1 Dependency

M09 PASS.

## 10.2 Fitur

- CRUD customer,
- search,
- assign customer ke transaksi,
- customer transaction history.

## 10.3 Acceptance Criteria

- [ ] Customer dapat dibuat.
- [ ] Customer dapat diedit.
- [ ] Customer dapat dipilih saat checkout.
- [ ] Riwayat customer dapat dilihat.

## 10.4 Completion Gate

**M10 PASS** jika customer dapat digunakan tanpa mengganggu checkout guest/default customer.

---

# MODUL 11 — EXPENSES & CASH SESSION

## 11.1 Tujuan

Mengelola kas toko dan shift kasir.

## 11.2 Dependency

M10 PASS.

## 11.3 Cash Session

### Open

```text
Opening Balance
```

### During Shift

- cash sales,
- expenses,
- refund,
- adjustment.

### Close

System menghitung:

```text
Expected Cash
Actual Cash
Difference
```

## 11.4 Expenses

- category,
- amount,
- description,
- date,
- creator.

## 11.5 Acceptance Criteria

- [ ] Kasir dapat membuka shift.
- [ ] Satu cashier tidak dapat memiliki shift aktif ganda sesuai policy.
- [ ] Pengeluaran tercatat.
- [ ] Closing menghitung expected balance.
- [ ] Difference tercatat.

## 11.6 Completion Gate

**M11 PASS** jika cash lifecycle dari opening sampai closing dapat diaudit.

---

# MODUL 12 — RETURNS / REFUND

## 12.1 Tujuan

Menangani pengembalian barang.

## 12.2 Dependency

M11 PASS.

## 12.3 Fitur

- pilih transaksi lama,
- pilih item,
- qty return,
- reason,
- refund amount,
- stock returned,
- return history.

## 12.4 Business Rule

Qty return tidak boleh melebihi qty terjual yang masih eligible untuk return.

## 12.5 Acceptance Criteria

- [ ] Return terkait ke transaksi asli.
- [ ] Stock dikembalikan.
- [ ] Return movement tercatat.
- [ ] Refund/cash adjustment tercatat.
- [ ] Tidak dapat return melebihi quantity eligible.

## 12.6 Completion Gate

**M12 PASS** jika return tidak merusak data transaksi dan stok.

---

# MODUL 13 — DASHBOARD & REPORTING

## 13.1 Tujuan

Menyediakan insight bisnis.

## 13.2 Dependency

M12 PASS.

## 13.3 Dashboard KPI

- sales today,
- transaction count,
- profit,
- low stock,
- top products,
- expense today,
- net cash.

## 13.4 Report

### Sales Report

- daily,
- weekly,
- monthly,
- custom range.

### Product Report

- top selling,
- low selling,
- revenue by product.

### Profit Report

```text
revenue
- cost of goods sold
- expenses
= estimated net profit
```

### Inventory Report

- current stock,
- stock value,
- movement.

### Cashier Report

- sales by cashier,
- transaction count,
- cash difference.

## 13.5 Filters

- date range,
- cashier,
- category,
- product,
- payment method.

## 13.6 Acceptance Criteria

- [ ] KPI dashboard akurat.
- [ ] Report totals reconcile dengan transactions.
- [ ] Filter bekerja.
- [ ] Report tidak mengubah data transaksi.

## 13.7 Completion Gate

**M13 PASS** jika hasil laporan dapat direkonsiliasi dengan data database.

---

# MODUL 14 — BACKUP / RESTORE / IMPORT / EXPORT

## 14.1 Tujuan

Melindungi data dan mempermudah migrasi.

## 14.2 Dependency

M13 PASS.

## 14.3 Backup

### Database Backup

Backup file SQLite.

### JSON Export

Export structured application data.

### CSV Export

Minimal:

- products,
- transactions,
- transaction_items,
- expenses.

## 14.4 Restore

- pilih backup,
- validate backup,
- backup current database terlebih dahulu,
- restore,
- migrate if needed,
- verify.

## 14.5 Import

Minimal import product CSV.

## 14.6 Automatic Backup

Opsional tetapi direkomendasikan:

- daily,
- weekly,
- manual.

## 14.7 Acceptance Criteria

- [ ] Manual backup berhasil.
- [ ] Restore berhasil.
- [ ] Current DB di-backup sebelum restore.
- [ ] Data hasil restore dapat diverifikasi.
- [ ] CSV export bekerja.
- [ ] JSON export bekerja.
- [ ] Product import bekerja jika feature diaktifkan.

## 14.8 Completion Gate

**M14 PASS** setelah diuji pada fresh installation dan existing data.

---

# MODUL 15 — SETTINGS & SYSTEM CONFIGURATION

## 15.1 Tujuan

Memusatkan konfigurasi toko.

## 15.2 Dependency

M14 PASS.

## 15.3 Settings

### Store

- store name,
- address,
- phone,
- email,
- logo.

### Receipt

- header,
- footer,
- show logo,
- show cashier,
- show customer.

### Printer

- printer,
- paper width,
- auto print.

### Payment

- enabled methods,
- default method.

### Appearance

- light/dark,
- density.

### Database

- backup,
- restore,
- database status.

## 15.4 Acceptance Criteria

- [ ] Settings tersimpan.
- [ ] Settings digunakan secara real-time atau setelah restart sesuai kebutuhan.
- [ ] Invalid configuration ditolak.

## 15.5 Completion Gate

**M15 PASS** jika seluruh konfigurasi utama berjalan konsisten di seluruh aplikasi.

---

# MODUL 16 — AUDIT LOG & SECURITY HARDENING

## 16.1 Tujuan

Meningkatkan keamanan dan traceability.

## 16.2 Dependency

M15 PASS.

## 16.3 Audit Events

Minimal:

- login,
- logout,
- create product,
- update product,
- stock adjustment,
- transaction,
- return,
- expense,
- cash session open/close,
- backup,
- restore,
- setting change.

## 16.4 Security

- permission matrix,
- protected actions,
- sensitive action confirmation,
- credential protection,
- database access boundary.

## 16.5 Acceptance Criteria

- [ ] Audit logs tercatat.
- [ ] Unauthorized actions diblok.
- [ ] Critical actions dapat ditelusuri.
- [ ] Restore/backup memiliki audit trail.

## 16.6 Completion Gate

**M16 PASS** jika security dan audit baseline telah diverifikasi.

---

# MODUL 17 — QUALITY ASSURANCE, PERFORMANCE & PACKAGING

## 17.1 Tujuan

Validasi final sebelum release.

## 17.2 Dependency

M16 PASS.

## 17.3 Functional Testing

Test scenario minimal:

### Product

- create,
- update,
- deactivate,
- duplicate SKU.

### Inventory

- sale decreases stock,
- return increases stock,
- adjustment,
- insufficient stock.

### POS

- add item,
- edit qty,
- discount,
- cash payment,
- insufficient cash,
- checkout rollback.

### Transaction

- search,
- filter,
- detail,
- reprint.

### Backup

- backup,
- restore,
- restore invalid file.

### Cash

- open,
- sale,
- expense,
- close.

## 17.4 Performance Target

Target awal:

- application launch: acceptable on target hardware,
- product search feels immediate for normal store dataset,
- cart calculation immediate,
- transaction write atomic and responsive,
- reports paginated or optimized untuk dataset besar.

## 17.5 Data Integrity Testing

Simulasi:

- force checkout failure,
- database unavailable,
- invalid migration,
- interrupted backup,
- insufficient stock,
- duplicate invoice.

## 17.6 Packaging

- Windows installer/package,
- application icon,
- app metadata,
- database initialization,
- migration on update.

## 17.7 Acceptance Criteria

- [ ] Functional regression PASS.
- [ ] Data integrity PASS.
- [ ] No blocker/critical bug.
- [ ] Build release berhasil.
- [ ] Installer berhasil.
- [ ] Upgrade migration diuji.

## 17.8 Completion Gate

**M17 PASS** jika candidate release memenuhi seluruh mandatory test.

---

# MODUL 18 — RELEASE ACCEPTANCE & PRODUCTION READINESS

## 18.1 Tujuan

Menentukan apakah aplikasi siap digunakan toko.

## 18.2 Dependency

M17 PASS.

## 18.3 Production Checklist

- [ ] Backup procedure terdokumentasi.
- [ ] Restore procedure terdokumentasi.
- [ ] Printer target teruji.
- [ ] Installer teruji.
- [ ] First-run database initialization teruji.
- [ ] Migration teruji.
- [ ] Login teruji.
- [ ] Product setup teruji.
- [ ] Checkout teruji.
- [ ] Receipt teruji.
- [ ] Inventory teruji.
- [ ] Cash closing teruji.
- [ ] Report teruji.
- [ ] No critical bug.
- [ ] User guide dasar tersedia.

## 18.4 Final Acceptance

Release dinyatakan **PRODUCTION READY** apabila:

1. Semua modul M01–M17 berstatus PASS.
2. Tidak ada blocker/critical defect.
3. Data transaksi dapat direkonsiliasi.
4. Backup/restore telah diuji.
5. Printer target telah diuji.
6. Toko dapat melakukan operational flow end-to-end.

---

# 8. GLOBAL FUNCTIONAL REQUIREMENTS

## 8.1 Product

- CRUD.
- Search.
- Filter.
- Pagination.
- Barcode.
- Category.
- Low stock.
- Soft delete.

## 8.2 Sales

- Cart.
- Quantity.
- Discount.
- Checkout.
- Payment.
- Change.
- Invoice.
- Receipt.
- Reprint.

## 8.3 Inventory

- Stock.
- Movement.
- Adjustment.
- Return.
- Low-stock alert.

## 8.4 Finance

- Cash session.
- Expense.
- Profit estimation.
- Cash difference.

## 8.5 Reporting

- Sales.
- Profit.
- Product.
- Inventory.
- Cashier.
- Expense.

## 8.6 Data Protection

- Backup.
- Restore.
- Export.
- Import.
- Audit.

---

# 9. GLOBAL NON-FUNCTIONAL REQUIREMENTS

## 9.1 Reliability

Transaksi harus atomic dan tidak boleh menghasilkan:

- transaksi tanpa item,
- item tanpa transaksi,
- stock reduction tanpa sale record,
- stock movement tanpa perubahan stock yang sesuai.

## 9.2 Usability

- Touch target nyaman.
- Kontras cukup.
- Keyboard accessible.
- Shortcut untuk POS.
- Toast feedback.
- Confirmation untuk destructive action.

## 9.3 Maintainability

- Domain types.
- Service layer.
- Repository layer.
- Reusable UI.
- Migration system.
- No duplicated business logic.

## 9.4 Scalability

Arsitektur harus memungkinkan penambahan:

- supplier,
- purchase,
- multi payment,
- barcode,
- loyalty,
- cloud sync,
- multi-device,
- multi-store.

Fitur tersebut bukan bagian wajib MVP tetapi tidak boleh terhambat oleh desain awal.

---

# 10. KEY BUSINESS RULES

## BR-001 Product SKU

SKU wajib unique.

## BR-002 Barcode

Barcode harus unique bila diisi.

## BR-003 Money

Semua currency disimpan sebagai integer.

## BR-004 Stock

Stock tidak boleh negatif kecuali business policy eksplisit mengizinkan.

## BR-005 Transaction

Invoice number harus unique.

## BR-006 Checkout

Cash tidak boleh kurang dari total.

## BR-007 Atomicity

Checkout harus atomic.

## BR-008 Historical Price

Transaction item menyimpan `price_at_sale` dan `cost_at_sale`, sehingga perubahan harga produk di masa depan tidak mengubah histori.

## BR-009 Product Delete

Produk yang memiliki histori transaksi tidak boleh dihapus secara fisik.

## BR-010 Audit

Perubahan kritis harus dapat dilacak.

---

# 11. POS KEYBOARD SHORTCUTS

Target awal:

| Shortcut | Action |
|---|---|
| F2 | Search Product |
| F4 | Open Payment |
| F8 | Hold Transaction |
| F9 | Customer |
| Esc | Close Dialog |
| Ctrl+K | Global Search |
| Ctrl+P | Print |
| Enter | Confirm |
| Delete | Remove Selected Cart Item |

Shortcut dapat dikembangkan setelah core flow stabil.

---

# 12. HOLD / SUSPEND TRANSACTION

Fitur ini direkomendasikan untuk fase lanjutan setelah POS core stabil.

Flow:

```text
Customer A
 ↓
Add Items
 ↓
Hold
 ↓
Customer B
 ↓
Checkout
 ↓
Resume Customer A
```

Belum menjadi dependency untuk checkout MVP.

---

# 13. FUTURE SCALE ROADMAP

Setelah aplikasi local-first stabil:

```text
Local SQLite
      ↓
Sync Engine
      ↓
Cloud API
      ↓
PostgreSQL
```

Kemungkinan fitur:

- multi-device,
- multi-store,
- centralized inventory,
- cloud backup,
- remote dashboard,
- online reporting,
- subscription/license management.

Arsitektur MVP harus menjaga boundary sehingga evolusi ini memungkinkan.

---

# 14. DEFINITION OF DONE GLOBAL

Sebuah modul dianggap selesai jika:

- seluruh scope modul telah diimplementasikan,
- seluruh acceptance criteria PASS,
- tidak ada critical/blocker defect,
- integration dengan modul sebelumnya PASS,
- database migration yang diperlukan selesai,
- UI/UX sesuai design system,
- error handling tersedia,
- loading/empty/error state tersedia,
- tidak ada business logic penting yang tertinggal di UI,
- dokumentasi teknis modul diperbarui.

---

# 15. WATERFALL CHANGE CONTROL

## 15.1 Perubahan Requirement

Jika requirement berubah setelah modul PASS:

1. Catat change request.
2. Identifikasi modul terdampak.
3. Tentukan apakah dependency perlu diulang.
4. Re-open modul terdampak.
5. Re-test seluruh downstream module yang terkena dampak.
6. Kembalikan status ke PASS hanya setelah seluruh validation selesai.

## 15.2 Tidak Diperbolehkan

- membuat M07 sebelum M06 PASS,
- membuat laporan berdasarkan schema yang belum final,
- membuat printing sebelum transaction structure stabil,
- membuat cloud sync sebelum local-first core stabil,
- bypass service/repository hanya karena feature kecil.

---

# 16. IMPLEMENTATION ORDER CHECKLIST

## M01

- [ ] Bootstrap project
- [ ] Tauri
- [ ] TypeScript strict
- [ ] Tailwind
- [ ] shadcn/ui
- [ ] React Hook Form
- [ ] Zod
- [ ] Zustand
- [ ] Folder architecture
- [ ] Domain types

## M02

- [ ] SQLite
- [ ] `pos_toko.db`
- [ ] Connection
- [ ] Migration runner
- [ ] Initial schema
- [ ] Repository foundation

## M03

- [ ] AppShell
- [ ] Sidebar
- [ ] Header
- [ ] Theme
- [ ] Feedback components
- [ ] Navigation

## M04

- [ ] Login
- [ ] Session
- [ ] Role
- [ ] Permission
- [ ] Logout

## M05

- [ ] Categories
- [ ] Products
- [ ] Search
- [ ] Pagination
- [ ] Validation

## M06

- [ ] Stock
- [ ] Stock movement
- [ ] Adjustment
- [ ] Low stock

## M07

- [ ] POS
- [ ] Cart
- [ ] Discount
- [ ] Checkout
- [ ] Cash
- [ ] Transaction atomicity

## M08

- [ ] Transaction history
- [ ] Transaction detail
- [ ] Search
- [ ] Filters

## M09

- [ ] Receipt
- [ ] Preview
- [ ] Print
- [ ] Reprint

## M10

- [ ] Customer CRUD
- [ ] Customer history

## M11

- [ ] Expense
- [ ] Cash session
- [ ] Shift opening
- [ ] Shift closing

## M12

- [ ] Returns
- [ ] Refund
- [ ] Stock return

## M13

- [ ] Dashboard
- [ ] Sales report
- [ ] Profit report
- [ ] Inventory report
- [ ] Cashier report
- [ ] Expense report

## M14

- [ ] SQLite backup
- [ ] Restore
- [ ] JSON
- [ ] CSV
- [ ] Import

## M15

- [ ] Store settings
- [ ] Printer settings
- [ ] Receipt settings
- [ ] Payment settings
- [ ] Appearance

## M16

- [ ] Audit
- [ ] Security hardening
- [ ] Permission audit

## M17

- [ ] Full test
- [ ] Performance test
- [ ] Migration test
- [ ] Installer
- [ ] Release build

## M18

- [ ] Production checklist
- [ ] Final acceptance
- [ ] User guide
- [ ] Release

---

# 17. PRIORITAS FITUR

## Tier A — Mandatory Core

- SQLite local database
- Products
- Categories
- Inventory
- POS
- Cart
- Checkout
- Cash payment
- Transactions
- Receipt
- Print
- Reprint
- Dashboard
- Backup
- Restore

## Tier B — Operational

- Users
- Roles
- Customers
- Expenses
- Cash sessions
- Stock movement
- Returns
- Reports
- Audit logs

## Tier C — Advanced

- Hold transaction
- Barcode optimization
- Supplier
- Purchasing
- Multi-payment
- Loyalty
- Cloud sync
- Multi-device
- Multi-store

---

# 18. FINAL END-TO-END BUSINESS FLOW

```text
APPLICATION START
      ↓
Load Tauri
      ↓
Open pos_toko.db
      ↓
Run migrations
      ↓
Login
      ↓
Open Cash Session
      ↓
POS
      ↓
Search / Scan Product
      ↓
Add To Cart
      ↓
Modify Quantity / Discount
      ↓
Checkout
      ↓
Validate Stock
      ↓
Validate Payment
      ↓
Create Transaction
      ↓
Create Transaction Items
      ↓
Deduct Stock
      ↓
Create Stock Movements
      ↓
Commit Transaction
      ↓
Generate Receipt
      ↓
Print / Reprint
      ↓
Transaction History
      ↓
Dashboard / Reports
      ↓
Close Cash Session
      ↓
Backup Database
```

---

# 19. DEFINITION OF PRODUCT SUCCESS

Aplikasi dianggap berhasil apabila operator toko dapat melakukan seluruh aktivitas berikut **tanpa internet**:

```text
Login
 ↓
Membuka shift
 ↓
Mencari produk
 ↓
Menambahkan produk ke cart
 ↓
Checkout
 ↓
Menerima uang
 ↓
Menghitung kembalian
 ↓
Mencatat transaksi
 ↓
Mengurangi stok
 ↓
Mencetak struk
 ↓
Melihat transaksi
 ↓
Melihat laporan
 ↓
Menutup shift
 ↓
Backup database
```

Tanpa kehilangan konsistensi data.

---

# 20. REKOMENDASI IMPLEMENTASI FINAL

Gunakan urutan berikut secara ketat:

```text
M01 → M02 → M03 → M04 → M05 → M06 → M07 → M08 → M09
→ M10 → M11 → M12 → M13 → M14 → M15 → M16 → M17 → M18
```

Jangan mengerjakan modul dengan urutan lain.

Fondasi yang paling penting adalah:

1. **M01 — Architecture**
2. **M02 — Database & Migration**
3. **M03 — Global UI**
4. **M04 — Authentication**
5. **M05 — Product**
6. **M06 — Inventory**
7. **M07 — POS**

Setelah M07 selesai, aplikasi sudah memiliki **core POS yang benar-benar dapat berjualan**. Modul setelahnya memperluas operasional menjadi sistem toko yang lebih lengkap.

---

# 21. STATUS TRACKER

Gunakan tracker berikut selama implementasi:

| Module | Status | Gate |
|---|---|---|
| M01 Foundation | NOT STARTED | PENDING |
| M02 Database | NOT STARTED | LOCKED |
| M03 Global UI | NOT STARTED | LOCKED |
| M04 Auth | NOT STARTED | LOCKED |
| M05 Products | NOT STARTED | LOCKED |
| M06 Inventory | NOT STARTED | LOCKED |
| M07 POS | NOT STARTED | LOCKED |
| M08 Transactions | NOT STARTED | LOCKED |
| M09 Printing | NOT STARTED | LOCKED |
| M10 Customers | NOT STARTED | LOCKED |
| M11 Cash & Expenses | NOT STARTED | LOCKED |
| M12 Returns | NOT STARTED | LOCKED |
| M13 Reports | NOT STARTED | LOCKED |
| M14 Backup | NOT STARTED | LOCKED |
| M15 Settings | NOT STARTED | LOCKED |
| M16 Audit & Security | NOT STARTED | LOCKED |
| M17 QA & Packaging | NOT STARTED | LOCKED |
| M18 Production Release | NOT STARTED | LOCKED |

### Status Convention

```text
NOT STARTED
↓
IN DEVELOPMENT
↓
TESTING
↓
PASS
```

Modul berikutnya hanya boleh berubah dari `LOCKED` menjadi `NOT STARTED` setelah modul sebelumnya berstatus `PASS`.

---

# 22. KESIMPULAN

PRD ini mendefinisikan aplikasi sebagai **Local-First Desktop POS**, bukan sekadar aplikasi CRUD produk.

Core architecture harus memisahkan:

```text
UI
↓
Use Cases
↓
Domain
↓
Repository
↓
SQLite / Tauri
```

Core business model harus mendukung:

```text
Products
Inventory
Transactions
Customers
Cash
Expenses
Returns
Reports
Backup
Audit
Printing
```

Pengembangan dilakukan secara **Waterfall murni dan sekuensial**, dari fondasi sampai release. Setiap modul memiliki completion gate dan downstream module tetap terkunci sampai gate tersebut PASS.

**End state:** aplikasi POS desktop offline yang stabil, dapat mencatat penjualan dan stok secara konsisten, mencetak struk, mengelola kas, membuat laporan, serta memiliki backup/restore dan fondasi teknis yang siap diperluas ke cloud/multi-device di masa depan.
