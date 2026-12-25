# Dokumentasi teknis

## Alur data

`web/src/data/villas.json` dibaca lewat `web/src/services/villas.ts`, lalu dipakai halaman web
dan `GET /api/villas`. Flutter membaca API itu bila `API_URL` diisi, atau salinan data di
`flutter/assets/data/villas.json`. Tes web memastikan kedua file JSON sama.

Belum ada database. Saat backend tersedia, ganti isi `services/villas.ts` di web.

## Menambah villa

Ikuti [panduan data villa](../data-villa/PANDUAN.md). Alat impor memeriksa data, mengecilkan foto ke
`web/public/foto-villa/`, dan menulis file JSON untuk web dan Flutter sekaligus.

Foto hasil impor disajikan oleh web, jadi aplikasi Flutter perlu `API_URL` untuk menampilkannya.
Tanpa itu, aplikasi menampilkan gambar pengganti.

## Harga

`priceWeekday` berlaku untuk malam Minggu sampai Kamis, `priceWeekend` untuk Jumat dan Sabtu.
