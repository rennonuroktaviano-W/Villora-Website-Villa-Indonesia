# Dokumentasi teknis

## Alur data

`web/src/data/villas.json` dibaca lewat `web/src/services/villas.ts`, lalu dipakai halaman web
dan `GET /api/villas`. Flutter membaca API itu bila `API_URL` diisi, atau salinan data di
`flutter/assets/data/villas.json`. Tes web memastikan kedua file JSON sama.

Belum ada database. Saat backend tersedia, ganti isi `services/villas.ts` di web.

## Menambah villa

1. Tambahkan data di `web/src/data/villas.json`.
2. Salin file itu ke `flutter/assets/data/villas.json`.
3. Jalankan `npm test` di `web/`.

Foto memakai URL Unsplash. Untuk sumber lain, sesuaikan `web/src/lib/unsplash-loader.ts`
dan `VillaPhoto.sized` di Flutter.

## Harga

`priceWeekday` berlaku untuk malam Minggu sampai Kamis, `priceWeekend` untuk Jumat dan Sabtu.
