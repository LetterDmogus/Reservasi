---
description: Guide for coding this project
---

Projek Laravel: Reservasi Peminjaman Barang
aplikasi rental asset yang berbasis web front end react dan backend laravel dengan inertiajs. gunakan tema desain yang sederhana dan modern.

Fitur Utama:

• Manajemen Katalog: CRUD barang (elektronik, buku, alat praktek).

• Sistem Pinjam/Kembali: Validasi stok dan tanggal peminjaman.

• Laporan: Cetak bukti pinjam & laporan keuangan (PDF).

Struktur Database & Teknis:

• Roles: User (1), Staff (2), Manager (3), Admin (4), Superadmin (5).
Admin: Kontrol penuh (User, Barang, Keuangan).
Staff: Approval reservasi, verifikasi barang kembali, input denda.
User: Lihat katalog, reservasi barang, tanya chatbot AI.
Superadmin: Kontrol penuh terhadap websitenya
Manager: Melihat dan print laporan keuangan

• Tabel Keuangan: Sistem Ledger (Debit/Kredit) untuk denda dan operasional.

• Anti-Ghost Booking: Sistem Auto-Cancel jika barang tidak diambil dalam waktu tertentu.

• Sistem Penalti:

  • Banned sementara (berdasarkan `banned_until`).

  • Lock sistem (tidak bisa pinjam jika ada denda yang belum lunas).

  • Poin penalti untuk pelanggaran berulang.

• Sistem KYC: Verifikasi identitas pengguna sebelum pinjam.

• Sistem Auto-Cancel: Otomatis cancel reservasi jika tidak diambil dalam waktu tertentu.

• Sistem Auto-Return: Otomatis return barang jika tidak diambil dalam waktu tertentu.

Terdapat sistem trust level yang akan menentukan batas maksimal peminjaman barang.

Deskripsi dari database
users	id, name, email, password, role	Data akun pengguna
categories	id, name, desc, slug	Kategori barang
asset types	id, category_id, name, desc, stock_total, stock_available, is_need_deposit, insurance_fee, price_per_day	Tipe asset yang di rental
asset units	id, asset_type_id, serial_number, status, desc	Deskripsi per asset unit
reservations	id, user_id, reservation_code, status, expired_at, deposit_amount	Induk transaksi pinjam
res_details	id, reservation_id, item_id, qty, start_date, end_date, actual_return_date	Detail item & durasi
transactions	id, reservation_id, user_id, date, desc, type (debit/kredit), amount, status	Laporan Keuangan
bans	id, user_id, expired_at, reason, is_permanent	Waktu ban user
trust_level	id, user_id, trust_point, trust_level, max_borrow_limit	Level kepercayaan user dalam meminjam
feedback	id, user_id, reservation_id, rating, comment	Feedback user terhadap barang yang dipinjam
verification	id, user_id, photo, phone, birthdate, national_id	Data hasil KYC

