# Villora Mobile

```bash
flutter pub get
flutter run
```

Tanpa konfigurasi, aplikasi memakai data di `assets/data/villas.json`.
Untuk membaca data dari web:

```bash
flutter run --dart-define=API_URL=https://alamat-web
```

Periksa kode dengan `flutter analyze` dan `flutter test`.

## Struktur `lib`

`app` aplikasi, state, dan navigasi, `core` tema dan harga, `features` halaman,
`services` data dan penyimpanan, `shared` model dan widget bersama.

## Bila build Android gagal

Pesan `Unable to establish loopback connection` di Windows bisa diatasi dengan menjalankan ini
di PowerShell sebelum build:

```powershell
$env:JAVA_TOOL_OPTIONS = "-Djdk.net.unixdomain.tmpdir=C:/Users/Public"
```
