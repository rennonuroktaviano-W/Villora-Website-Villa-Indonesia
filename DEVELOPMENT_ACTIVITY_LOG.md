# DEVELOPMENT ACTIVITY LOG

## 25 Desember 2026

### Project: Villora
**Modul/Halaman:** Website (`web/`)

**Ringkasan:** Membuat website katalog villa Indonesia dengan 16 villa contoh.

#### Fixed
- [x] Memperbaiki foto yang lambat tampil dengan mengambil ukuran kecil langsung dari Unsplash
- [x] Memperbaiki kolom pencarian agar teks tidak hilang saat mengetik
- [x] Memperbaiki kontras judul di foto beranda

#### Add
- [x] Menambahkan beranda dengan pencarian, villa pilihan, harga per destinasi, dan model villa
- [x] Menambahkan halaman semua villa dengan filter dan urutan yang tersimpan di URL
- [x] Menambahkan halaman detail villa dengan galeri, fasilitas, dan villa mirip
- [x] Menambahkan halaman favorit yang tersimpan di browser
- [x] Menambahkan halaman tidak ditemukan, sitemap, dan robots

#### UI Update
- [x] Menyesuaikan tampilan untuk layar desktop dan HP

#### Logic Update
- [x] Menambahkan perhitungan estimasi menginap dengan harga hari biasa dan akhir pekan
- [x] Menambahkan 6 tes untuk harga, filter, dan data

#### Backend Update
- [x] Menambahkan `GET /api/villas` untuk dibaca aplikasi mobile

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Menambahkan website Villora dengan katalog, detail, dan favorit villa

---

### Project: Villora
**Modul/Halaman:** Aplikasi mobile (`flutter/`)

**Ringkasan:** Membuat aplikasi Flutter. APK debug berhasil dibangun, tetapi belum dicoba di HP. Build iOS belum diperiksa karena butuh macOS.

#### Fixed
- [x] Memperbaiki build Android yang gagal karena cache Kotlin beda drive di Windows

#### Add
- [x] Menambahkan halaman cari dengan pilihan model villa
- [x] Menambahkan halaman detail dengan galeri dan pilihan tanggal
- [x] Menambahkan halaman favorit yang tersimpan di perangkat

#### UI Update
- [x] Menambahkan tema warna Villora

#### Logic Update
- [x] Menambahkan perhitungan estimasi menginap yang aturannya sama dengan web
- [x] Menambahkan 4 tes untuk data, harga, favorit, dan pembukaan halaman detail

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- [ ] Pengambilan data dari API web sudah ditulis, belum diuji dari aplikasi

**Commit terkait:**
- Menambahkan aplikasi Flutter Villora untuk Android dan iOS

---

### Project: Villora
**Modul/Halaman:** Data villa (`data-villa/`, `web/scripts/`)

**Ringkasan:** Menyiapkan template dan alat impor untuk memasukkan data villa asli. Data yang tampil masih contoh.

#### Fixed
- Tidak ada perubahan pada bagian ini.

#### Add
- [x] Menambahkan template `villa.contoh.csv` dan panduan pengisian
- [x] Menambahkan perintah `villa:cek` untuk memeriksa data dan foto
- [x] Menambahkan perintah `villa:impor` untuk mengisi web dan aplikasi sekaligus

#### UI Update
- [x] Menambahkan deretan foto tambahan di detail villa bila foto lebih dari empat
- [x] Menyembunyikan keterangan data contoh setelah data asli diimpor
- [x] Menyembunyikan bagian villa mirip bila tidak ada villa lain

#### Logic Update
- [x] Mengubah villa pilihan di beranda agar mengikuti data yang diimpor
- [x] Mengecilkan foto menjadi maksimal 1600 piksel saat impor
- [x] Menambahkan 4 tes untuk alat impor

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- [ ] Alamat foto dari web sudah disiapkan di aplikasi Flutter, belum diuji di HP

**Commit terkait:**
- Menambahkan template dan alat impor data villa asli

---

### Project: Villora
**Modul/Halaman:** Desain website dan adegan 3D (`web/`)

**Ringkasan:** Merombak desain semua halaman web dan menambahkan miniatur villa serta peta Indonesia 3D yang interaktif.

#### Fixed
- [x] Memperbaiki tata letak beranda di HP agar teks tidak menimpa miniatur

#### Add
- [x] Menambahkan 6 miniatur villa 3D sesuai model villa
- [x] Menambahkan pilihan suasana pagi, sore, dan malam
- [x] Menambahkan respons klik pada kolam, pohon, awan, dan lampu rumah
- [x] Menambahkan putaran miniatur dengan geser
- [x] Menambahkan peta Indonesia 3D dengan menara harga per destinasi
- [x] Menambahkan miniatur 3D di halaman detail villa

#### UI Update
- [x] Mengubah tipografi, warna, dan susunan beranda
- [x] Mengubah halaman detail dengan foto sampul penuh
- [x] Mengubah filter katalog menjadi baris di atas hasil
- [x] Menambahkan efek miring pada kartu villa mengikuti kursor
- [x] Menyesuaikan tampilan baru untuk HP, tablet, dan laptop

#### Logic Update
- [x] Menghentikan adegan 3D saat tidak terlihat di layar
- [x] Menambahkan 2 tes untuk miniatur dan titik destinasi

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- [x] Memasang pustaka Three.js

**Commit terkait:**
- Merombak desain web dan menambahkan villa serta peta 3D interaktif

---

### Project: Villora
**Modul/Halaman:** Beranda dan detail villa (`web/`)

**Ringkasan:** Mengganti adegan 3D bergaya permainan dengan adegan realistis. Diperiksa di browser desktop dan ukuran layar HP 375 px, belum dicoba di HP asli.

#### Fixed
- [x] Memperbaiki klik di teras yang ikut mematikan lampu

#### Add
- [x] Menambahkan 6 villa 3D berukuran asli dengan bahan foto, perabot, kaca, kolam, dan taman
- [x] Menambahkan langit foto untuk pagi, sore, dan malam
- [x] Menambahkan efek 3D pada foto villa di kartu
- [x] Menambahkan peta Indonesia dari citra satelit dengan relief gunung dan awan

#### UI Update
- [x] Menyesuaikan teks beranda agar terbaca di atas pemandangan villa
- [x] Menambahkan penanda saat adegan 3D sedang dimuat

#### Logic Update
- [x] Menambahkan perhitungan cahaya pantulan villa di `scripts/hitung-cahaya.mjs`
- [x] Menambahkan penurunan ketajaman otomatis bila komputer lambat
- [x] Menambahkan 2 tes untuk peta cahaya villa

#### Backend Update
- Tidak ada perubahan pada bagian ini.

#### Database Update
- Tidak ada perubahan pada bagian ini.

#### Integration Update
- Tidak ada perubahan pada bagian ini.

**Commit terkait:**
- Mengubah villa, foto pilihan, dan peta 3D menjadi realistis

---
