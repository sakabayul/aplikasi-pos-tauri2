# 📖 BUKU PANDUAN PENGGUNA (USER GUIDE)
## Aplikasi Kasir Point of Sale (POS) Modern — Tauri v2 & Next.js

Selamat datang di **Aplikasi Kasir POS Modern**. Panduan ini dirancang untuk membantu pemilik toko, manajer, dan kasir dalam mengoperasikan seluruh fitur sistem penjualan secara efektif, aman, dan akurat.

---

## 📑 DAFTAR ISI
1. [Prinsip Sistem & Keamanan Data](#1-prinsip-sistem--keamanan-data)
2. [Akun Demo & Login Pertama Kali](#2-akun-demo--login-pertama-kali)
3. [Alur Kasir Penjualan (POS Checkout)](#3-alur-kasir-penjualan-pos-checkout)
4. [Cetak & Format Struk Kasir (Receipt Printing)](#4-cetak--format-struk-kasir-receipt-printing)
5. [Manajemen Produk & Kategori](#5-manajemen-produk--kategori)
6. [Inventori & Mutasi Stok](#6-inventori--mutasi-stok)
7. [Shift Kasir (Cash Sessions) & Pengeluaran](#7-shift-kasir-cash-sessions--pengeluaran)
8. [Proses Retur & Refund Barang](#8-proses-retur--refund-barang)
9. [Laporan Bisnis & Laba Rugi](#9-laporan-bisnis--laba-rugi)
10. [Cadangan & Pemulihan Database (Backup & Restore)](#10-cadangan--pemulihan-database-backup--restore)
11. [Daftar Pintasan Papan Ketik (Keyboard Shortcuts)](#11-daftar-pintasan-papan-ketik-keyboard-shortcuts)

---

## 1. Prinsip Sistem & Keamanan Data
- **Offline-First (Lokal Penuh)**: Seluruh data toko (produk, transaksi, pelanggan, keuangan) tersimpan secara aman di komputer lokal Anda menggunakan database **SQLite**. Aplikasi dapat beroperasi 100% tanpa sambungan internet.
- **Nilai Mata Uang Akurat**: Seluruh pencatatan finansial menggunakan bilangan bulat Rupiah (integer) sehingga bebas dari kesalahan pembulatan angka desimal.
- **Audit Mutasi & Transaksi Atomik**: Setiap penjualan dan pengembalian barang langsung memotong/memulihkan stok secara atomik dan mencatat riwayat mutasi stok.

---

## 2. Akun Demo & Login Pertama Kali
Saat aplikasi pertama kali dibuka, database SQLite otomatis diinisialisasi dengan akun demo:

| Peran (Role) | Username | Password | Hak Akses |
|---|---|---|---|
| **Administrator** | `admin` | `admin123` | Akses penuh ke seluruh menu (Laporan, Pengaturan, User, Backup, Produk, Kasir). |
| **Kasir** | `kasir` | `kasir123` | Akses operasional kasir (POS, Pelanggan, Transaksi, Kas Kecil). Menu admin otomatis terkunci. |

> **Tips Keamanan**: Anda dapat mengganti password atau membuat kasir baru melalui menu **Pengaturan ➔ Tab Pengguna**.

---

## 3. Alur Kasir Penjualan (POS Checkout)
Untuk memulai melayani pelanggan:
1. Buka menu **POS Kasir** di sidebar (atau tekan `F4`).
2. **Memilih Produk**:
   - **Scan Barcode**: Arahkan barcode scanner ke produk, tekan `Enter` — produk otomatis masuk ke keranjang belanja.
   - **Pencarian Nama/SKU**: Ketik nama atau SKU di kotak pencarian (tekan `F2` untuk fokus cepat).
   - **Katalog Visual**: Klik kartu produk pada grid katalog.
3. **Mengatur Keranjang**:
   - Gunakan tombol `+` atau `-` untuk mengubah jumlah belanjaan.
   - Masukkan diskon total (Rp) jika ada potongan harga khusus.
   - (Opsional) Pilih nama pelanggan terdaftar pada dropdown pelanggan di atas keranjang.
4. **Pembayaran Tunai (Checkout)**:
   - Klik tombol **`[BAYAR (F4)]`**.
   - Masukkan nominal uang yang diterima dari pembeli atau klik tombol pecahan cepat (**Uang Pas**, **Rp 50.000**, **Rp 100.000**, dst.).
   - Sistem akan otomatis menghitung uang kembalian (*Change*).
   - Klik **"Selesaikan Transaksi"**.
   - Stok produk otomatis terpotong dan transaksi berhasil tercatat.

---

## 4. Cetak & Format Struk Kasir (Receipt Printing)
- Setelah transaksi selesai, jendela konfirmasi akan menampilkan tombol **"Cetak Struk"**.
- Anda dapat memilih ukuran kertas printer:
  - **Thermal 58mm**: Cocok untuk printer kasir mini portabel / Bluetooth / USB 58mm.
  - **Thermal 80mm**: Cocok untuk printer kasir desktop standar 80mm.
- **Cetak Ulang (Reprint)**: Jika struk hilang atau pelanggan meminta cetak ulang, buka menu **Transaksi ➔ Klik "Rincian" ➔ Klik "Cetak Ulang (Reprint)"**.

---

## 5. Manajemen Produk & Kategori
Menu **Produk** digunakan untuk mengelola master barang dagangan:
- **Tambah Produk**: Klik tombol `+ Tambah Produk`, isi Nama, SKU (wajib unik), Barcode, Kategori, Harga Modal (HPP), Harga Jual, Stok Awal, dan Batas Stok Minimum.
- **Peringatan Stok Menipis**: Produk yang stoknya berada di bawah batas minimum akan ditandai dengan badge peringatan kuning *"Sisa X"*.
- **Hapus / Nonaktifkan Produk**: Produk dinonaktifkan secara aman (*soft delete*) agar histori transaksi lama tetap utuh.

---

## 6. Inventori & Mutasi Stok
Menu **Inventori** mencatat seluruh pergerakan barang fisik:
- **Koreksi Stok (Penyesuaian)**:
  - Klik **"Penyesuaian Stok"**, pilih produk, tipe mutasi (Koreksi Tambah, Koreksi Kurang, Barang Rusak/Expired, Selisih Hilang), jumlah unit, dan alasan wajib.
- **Audit Trail Mutasi**:
  - Seluruh penjualan kasir (`SALE`), retur (`RETURN`), dan koreksi manual (`ADJUSTMENT`) tercatat lengkap dengan status perubahan stok sebelum ➔ sesudah.

---

## 7. Shift Kasir (Cash Sessions) & Pengeluaran
Menu **Kas & Biaya** memastikan uang kas di laci kasir selalu seimbang dengan pembukuan sistem:
1. **Buka Shift**: Sebelum mulai berjualan, kasir memasukkan nominal **Modal Awal** (uang kembalian di laci).
2. **Catat Pengeluaran Toko**: Jika ada biaya harian yang diambil dari kas laci (misal: beli lakban, plastik, token listrik), klik **"Catat Pengeluaran"** dan isi nominal serta keterangannya.
3. **Tutup Shift Kasir**:
   - Di akhir shift, kasir menghitung fisik uang tunai di laci dan memasukkan nominalnya.
   - Sistem membandingkan kas fisik dengan kas sistem (`Modal + Penjualan Tunai - Pengeluaran`).
   - Status selisih (*PAS*, *SURPLUS*, atau *SELISIH KURANG*) akan tercatat pada laporan shift untuk audit pemilik toko.

---

## 8. Proses Retur & Refund Barang
Jika ada pembeli yang mengembalikan produk (misal: kemasan rusak):
1. Buka menu **Transaksi**.
2. Cari nomor invoice pembelian dan klik **"Rincian"**.
3. Klik tombol **"Proses Retur / Refund"**.
4. Tentukan jumlah item yang dikembalikan dan tuliskan alasan pengembalian.
5. Klik **"Konfirmasi Retur & Pulihkan Stok"**.
6. Sistem akan mengembalikan dana refund ke pelanggan dan secara otomatis mengembalikan stok barang ke master inventori.

---

## 9. Laporan Bisnis & Laba Rugi
Buka menu **Laporan** untuk melihat performa keuangan:
- **Penjualan Harian**: Omzet per hari, HPP, jumlah transaksi, dan laba bersih.
- **Laporan Laba Rugi**: Rekapitulasi `Omzet Penjualan - HPP Modal - Biaya Operasional = Laba Bersih`.
- **Performa Produk**: Menampilkan produk mana yang paling laris dan memberikan sumbangsih laba terbesar.
- **Kinerja Kasir**: Menilai produktivitas masing-masing operator kasir.

---

## 10. Cadangan & Pemulihan Database (Backup & Restore)
Menu **Pengaturan ➔ Tab Backup & Restore**:
- **Download Backup JSON**: Unduh file cadangan database utuh secara berkala ke Flashdisk atau Google Drive.
- **Ekspor CSV**: Unduh file spreadsheet `.csv` untuk master produk, riwayat penjualan, dan biaya toko.
- **Restore Database**: Jika Anda mengganti komputer, unggah file backup JSON untuk memulihkan seluruh data toko seketika.

---

## 11. Daftar Pintasan Papan Ketik (Keyboard Shortcuts)

| Tombol | Fungsi Cepat |
|---|---|
| **`F2`** | Fokus langsung ke kotak Pencarian Produk di POS Kasir |
| **`F4`** | Buka dialog Pembayaran / Selesaikan Checkout |
| **`Enter`** | Masukkan produk ke keranjang setelah scan barcode |
| **`Esc`** | Menutup modal/dialog yang sedang aktif |

---

*Aplikasi Point of Sale ini telah memenuhi seluruh standar kendali mutu dan siap untuk operasional produksi harian toko.* 🚀
