import Image from "next/image";
import Link from "next/link";
import { VillaCard } from "@/components/VillaCard";
import { destinations, getVillas, types } from "@/services/villas";
import { formatPrice } from "@/utils/price";

const TYPE_NOTES: Record<string, string> = {
  Tropis: "Taman rindang dan kolam di tengah pepohonan",
  "Tepi pantai": "Dekat pasir, tebing, atau langsung di atas air",
  Modern: "Garis bersih dan ruang terbuka ke kolam",
  Pegunungan: "Udara dingin, dek kayu, dan api unggun",
  Keluarga: "Banyak kamar untuk rombongan besar",
  Tradisional: "Bangunan kayu dengan atap tinggi",
};

export default function Home() {
  const villas = getVillas();
  // Satu villa per destinasi lebih dulu, sisanya mengikuti urutan data.
  const first = villas.filter((v, i) => villas.findIndex((x) => x.destination === v.destination) === i);
  const featured = [...new Set([...first, ...villas])].slice(0, 6);
  return (
    <>
      <section className="hero">
        <Image src="https://images.unsplash.com/photo-1584132967334-10e028bd69f7" alt="Kolam tanpa batas di dek kayu yang teduh" fill preload sizes="100vw" />
        <div className="wrap">
          <h1>Cari villa untuk liburan berikutnya</h1>
          <form action="/villa" className="search">
            <label>Destinasi
              <select name="destinasi" id="cari-destinasi"><option value="">Seluruh Indonesia</option>{destinations.map((d) => <option key={d}>{d}</option>)}</select>
            </label>
            <label>Model villa
              <select name="model" id="cari-model"><option value="">Semua model</option>{types.map((t) => <option key={t}>{t}</option>)}</select>
            </label>
            <label>Jumlah tamu
              <input name="tamu" id="cari-tamu" type="number" min="1" max="30" placeholder="Bebas" />
            </label>
            <button className="button">Cari villa</button>
          </form>
        </div>
      </section>

      <section className="wrap band">
        <div className="section-head"><h2>Villa pilihan</h2><Link href="/villa">Lihat {villas.length} villa</Link></div>
        <div className="grid">{featured.map((v) => <VillaCard key={v.slug} villa={v} />)}</div>
      </section>

      <section className="places">
        <div className="wrap band">
          <h2>Harga mulai per destinasi</h2>
          <ul>
            {destinations.map((d) => {
              const list = villas.filter((v) => v.destination === d);
              return (
                <li key={d}><Link href={`/villa?destinasi=${encodeURIComponent(d)}`}>
                  <strong>{d}</strong><span>{list.length} villa</span><span>{formatPrice(Math.min(...list.map((v) => v.priceWeekday)))}</span>
                </Link></li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="wrap band">
        <h2>Pilih model villa</h2>
        <div className="types">
          {types.map((t) => {
            const photo = villas.findLast((v) => v.type === t)!.photos[0];
            return (
              <Link key={t} href={`/villa?model=${encodeURIComponent(t)}`}>
                <Image src={photo.src} alt="" fill sizes="(max-width:640px) 100vw, 400px" />
                <span><strong>{t}</strong>{TYPE_NOTES[t]}</span>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
