# Villora Web

```bash
npm install
npm run dev
```

Buka http://localhost:3000. Perintah lain: `npm test`, `npm run typecheck`, `npm run build`.

## Environment

Salin `.env.example` menjadi `.env.local`.

- `NEXT_PUBLIC_SITE_URL`: alamat publik untuk SEO dan sitemap.
- `NEXT_PUBLIC_WHATSAPP`: nomor penerima pertanyaan (format `62...`). Bila kosong, tombol WhatsApp tidak tampil.

## Struktur `src`

`app` halaman dan API, `components` tampilan, `hooks` favorit, `services` akses data,
`utils` filter dan harga, `types` tipe data, `lib` konfigurasi, `data` villa contoh.
