import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap page empty">
      <h1>Halaman tidak ditemukan</h1>
      <p>Alamatnya mungkin salah atau villanya sudah tidak tersedia.</p>
      <Link className="button" href="/villa">Lihat semua villa</Link>
    </div>
  );
}
