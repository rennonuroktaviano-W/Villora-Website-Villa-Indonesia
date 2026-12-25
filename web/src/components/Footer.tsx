import Link from "next/link";
import { destinations, isSampleData } from "@/services/villas";

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div>
          <p className="logo">Villora</p>
          <p>Tempat melihat dan membandingkan villa di Indonesia.</p>
        </div>
        <nav aria-label="Destinasi">
          {destinations.map((d) => <Link key={d} href={`/villa?destinasi=${encodeURIComponent(d)}`}>{d}</Link>)}
        </nav>
        {isSampleData && <p className="note">Data villa, harga, dan foto di situs ini masih contoh. Foto dari Unsplash.</p>}
      </div>
    </footer>
  );
}
