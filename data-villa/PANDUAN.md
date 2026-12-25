# Cara mengisi data villa

## 1. Isi `villa.csv`

Bila `villa.csv` belum ada, salin dari `villa.contoh.csv`. Buka dengan Excel. Satu baris untuk satu villa. Baris yang namanya diawali `CONTOH` dilewati.
Saat menyimpan, tetap pakai format **CSV**.

| Kolom | Cara isi |
| --- | --- |
| `nama` | Nama villa, tidak boleh sama dengan villa lain |
| `area` | Daerah dan kabupaten, misalnya `Ubud, Gianyar`. Jangan tulis alamat lengkap |
| `provinsi` | Misalnya `Jawa Barat` |
| `destinasi` | Nama tujuan yang dicari orang, misalnya `Bandung` |
| `model` | Pilih satu: `Tropis`, `Tepi pantai`, `Modern`, `Pegunungan`, `Keluarga`, `Tradisional` |
| `harga_biasa` | Harga per malam, Minggu sampai Kamis |
| `harga_akhir_pekan` | Harga per malam, Jumat dan Sabtu |
| `maks_tamu`, `kamar_tidur`, `kamar_mandi` | Angka saja |
| `luas_bangunan`, `luas_tanah` | Meter persegi, angka saja |
| `fasilitas` | Pisahkan dengan tanda `\|` |
| `sekitar` | Tempat terdekat dan waktunya, pisahkan dengan tanda `\|` |
| `deskripsi` | Dua atau tiga kalimat yang sesuai kondisi villa |

Tulis fasilitas dengan nama yang sama agar filter rapi: `Kolam renang pribadi`, `Wi-Fi`, `AC`,
`Dapur lengkap`, `Parkir mobil`, `Area barbeku`, `Sarapan`, `Akses pantai`, `Pemandangan gunung`,
`Pemandangan laut`, `Boleh bawa hewan`, `Bathtub`, `Air panas`. Fasilitas lain tetap boleh ditulis.

## 2. Masukkan foto

Buat satu folder per villa di `foto/` dengan nama yang sama persis seperti kolom `nama`:

```text
foto/
└── Villa Melati/
    ├── 01-kolam renang.jpg
    ├── 02-ruang keluarga.jpg
    └── 03-kamar tidur utama.jpg
```

- Minimal 3 foto, maksimal 12. Foto `01` menjadi foto utama, usahakan mendatar.
- Format JPG, PNG, atau WebP. Foto HEIC dari iPhone perlu diubah ke JPG dulu.
- Teks setelah nomor menjadi keterangan foto.
- Pakai foto milik sendiri atau yang sudah diizinkan pemilik villa.

## 3. Periksa dan impor

Di folder `web/`:

```bash
npm run villa:cek
npm run villa:impor
```

`villa:cek` hanya memeriksa. `villa:impor` **mengganti semua villa** di web dan aplikasi dengan isi
`villa.csv`, dan tidak mengubah apa pun bila masih ada kesalahan.

`villa.csv` dan folder `foto/` tidak ikut ke GitHub. Jangan menulis nomor HP atau data pribadi pemilik.
