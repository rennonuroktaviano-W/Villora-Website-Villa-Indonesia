import Image from "next/image";
import Link from "next/link";
import { Hero } from "@/components/Hero";
import { IslandMap } from "@/components/IslandMap";
import { VillaCard } from "@/components/VillaCard";
import { destinations, getVillas, types } from "@/services/villas";

const villas = getVillas();
const summarize = (list: typeof villas) => ({ count: list.length, from: Math.min(...list.map((v) => v.priceWeekday)) });
const models = types.map((type) => ({ type, ...summarize(villas.filter((v) => v.type === type)) }));
const places = destinations.map((name) => ({ name, ...summarize(villas.filter((v) => v.destination === name)) }));

// Satu villa per destinasi lebih dulu, sisanya mengikuti urutan data.
const first = villas.filter((v, i) => villas.findIndex((x) => x.destination === v.destination) === i);
const featured = [...new Set([...first, ...villas])].slice(0, 6);
const closing = villas.at(-1)!.photos[0];

export default function Home() {
  return (
    <>
      <Hero models={models} destinations={destinations} />
      <section className="wrap band">
        <div className="section-head"><h2>Villa pilihan</h2><Link href="/villa">Lihat {villas.length} villa</Link></div>
        <div className="feature-grid">{featured.map((v) => <VillaCard key={v.slug} villa={v} />)}</div>
      </section>
      <IslandMap places={places} />
      <section className="closing">
        <Image src={closing.src} alt={closing.alt} fill sizes="100vw" />
        <div className="wrap">
          <h2>Bandingkan harga, kamar, dan fasilitasnya</h2>
          <Link className="button" href="/villa">Buka semua villa</Link>
        </div>
      </section>
    </>
  );
}
