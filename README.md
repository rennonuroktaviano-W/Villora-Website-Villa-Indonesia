# Villora

Tempat melihat dan membandingkan villa di Indonesia: model, harga, kapasitas, dan fasilitas.
Data villa, harga, dan foto saat ini masih contoh.

## Struktur

| Folder | Isi |
| --- | --- |
| `web/` | Website, Next.js 16 + TypeScript (App Router) |
| `flutter/` | Aplikasi mobile Android dan iOS, Flutter + Dart |
| `data-villa/` | Template dan panduan mengisi data villa |
| `docs/` | Dokumentasi teknis |

## Kebutuhan

- Node.js 22.18 ke atas
- Flutter 3.47 ke atas, Android SDK untuk Android, macOS + Xcode untuk iOS

## Menjalankan

```bash
cd web
npm install
npm run dev
```

```bash
cd flutter
flutter pub get
flutter run
```

Dependency kedua aplikasi terpisah. Konfigurasi web ada di `web/.env.example`.
Panduan pengembangan ada di [docs/README.md](docs/README.md).
