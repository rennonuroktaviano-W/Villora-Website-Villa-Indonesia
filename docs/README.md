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

Adegan dibuat dengan Three.js di `web/src/lib/three/`, berkasnya di `web/public/3d/`:

- `stage.ts`: kanvas, putaran kamera, klik, jeda saat tidak terlihat, dan penurunan ketajaman bila komputer lambat.
- `models.ts`: bentuk 6 villa dalam meter. Alat susunnya di `kit.ts`, bahan dan waktu di `materials.ts`.
- `villa-scene.ts`: cahaya pagi, sore, malam, lampu, dan tanaman. Pohon di `nature.ts`, air di `water.ts`.
- `map-scene.ts`: peta Indonesia dari citra satelit dan data ketinggian.
- `depth-photo.ts`: foto kartu villa yang bergerak 3D. Foto tanpa peta kedalaman tetap tampil biasa.

Dua perintah berikut perlu dijalankan lagi bila isinya berubah. Alat tambahannya ditulis di awal tiap file.

| Yang berubah | Perintah di `web/` |
| --- | --- |
| Bentuk villa di `models.ts` atau cahaya di `materials.ts` | `node scripts/hitung-cahaya.mjs` |
| Foto utama villa | `node scripts/buat-kedalaman.mjs` |

`npm test` gagal bila bentuk villa berubah tetapi cahayanya belum dihitung ulang.

Sumber bahan:

- Tekstur, langit, perabot, dan tanaman: [Poly Haven](https://polyhaven.com) (CC0), dikecilkan dan sebagian warnanya disesuaikan.
- Citra satelit: NASA Blue Marble, lewat NASA GIBS.
- Ketinggian: [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) di AWS, dari berbagai sumber data publik.
- Peta kedalaman foto: dibuat dengan Depth Anything V2 Small (Apache 2.0).
- Batas wilayah di `web/src/data/indonesia.json`: Natural Earth (domain publik).

Titik destinasi di peta diatur di `web/src/lib/destinations.ts`. Destinasi yang belum terdaftar tetap
muncul di daftar, hanya tanpa menara.

## Harga

`priceWeekday` berlaku untuk malam Minggu sampai Kamis, `priceWeekend` untuk Jumat dan Sabtu.
