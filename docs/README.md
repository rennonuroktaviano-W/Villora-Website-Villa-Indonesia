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

## Adegan 3D

Adegan dibuat dengan Three.js di `web/src/lib/three/`, tanpa file model dari luar:

- `stage.ts`: kanvas, putaran, klik, dan jeda saat tidak terlihat.
- `kit.ts` dan `models.ts`: bentuk dasar dan 6 miniatur villa. Model villa baru perlu miniatur di sini.
- `villa-scene.ts`: cahaya pagi, sore, malam, lampu, riak air, dan awan.
- `map-scene.ts`: peta Indonesia. Garis pantai di `web/src/data/indonesia.json` berasal dari Natural Earth (domain publik).

Titik destinasi di peta diatur di `web/src/lib/destinations.ts`. Destinasi yang belum terdaftar tetap
muncul di daftar, hanya tanpa menara.

## Harga

`priceWeekday` berlaku untuk malam Minggu sampai Kamis, `priceWeekend` untuk Jumat dan Sabtu.
