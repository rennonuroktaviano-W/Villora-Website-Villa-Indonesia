import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FavoriteButton } from "@/components/FavoriteButton";
import { StayEstimate } from "@/components/StayEstimate";
import { VillaCard } from "@/components/VillaCard";
import { getSimilar, getVilla, getVillas } from "@/services/villas";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => getVillas().map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const villa = getVilla((await params).slug);
  if (!villa) return {};
  return {
    title: `${villa.name}, ${villa.area}`,
    description: villa.description,
    alternates: { canonical: `/villa/${villa.slug}` },
    openGraph: { images: [`${villa.photos[0].src}?w=1200&h=630&fit=crop`] },
  };
}

export default async function VillaPage({ params }: Props) {
  const villa = getVilla((await params).slug);
  if (!villa) notFound();
  const similar = getSimilar(villa);
  const specs = [
    ["Tamu", `Maks. ${villa.guests}`], ["Kamar tidur", villa.bedrooms], ["Kamar mandi", villa.bathrooms],
    ["Luas bangunan", `${villa.buildingArea} m²`], ["Luas tanah", `${villa.landArea} m²`],
  ];
  return (
    <div className="wrap page">
      <Link href="/villa" className="back">Kembali ke semua villa</Link>
      <div className="section-head">
        <div><h1>{villa.name}</h1><p>{villa.area}, {villa.province}</p></div>
        <FavoriteButton slug={villa.slug} name={villa.name} />
      </div>
      <div className={`gallery n${Math.min(villa.photos.length, 4)}`}>
        {villa.photos.slice(0, 4).map((p, i) => (
          <div key={p.src}><Image src={p.src} alt={p.alt} fill preload={i === 0} sizes={i ? "(max-width:640px) 80vw, 400px" : "(max-width:640px) 80vw, 800px"} /></div>
        ))}
      </div>
      {villa.photos.length > 4 && (
        <div className="more-photos" tabIndex={0} role="region" aria-label="Foto lainnya">
          {villa.photos.slice(4).map((p) => <div key={p.src}><Image src={p.src} alt={p.alt} fill sizes="280px" /></div>)}
        </div>
      )}
      <div className="detail">
        <div>
          <h2>Villa {villa.type.toLowerCase()}</h2>
          <p className="lead">{villa.description}</p>
          <dl className="specs">{specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          <h2>Fasilitas</h2>
          <ul className="facilities">{villa.facilities.map((f) => <li key={f}>{f}</li>)}</ul>
          <h2>Di sekitar villa</h2>
          <ul className="nearby">{villa.nearby.map((n) => <li key={n}>{n}</li>)}</ul>
        </div>
        <StayEstimate villa={villa} />
      </div>
      {similar.length > 0 && (
        <section className="similar">
          <h2>Villa lain yang mirip</h2>
          <div className="grid">{similar.map((v) => <VillaCard key={v.slug} villa={v} />)}</div>
        </section>
      )}
    </div>
  );
}
