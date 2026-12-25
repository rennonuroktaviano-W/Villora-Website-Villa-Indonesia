import Image from "next/image";
import Link from "next/link";
import type { Villa } from "@/types/villa";
import { formatPrice } from "@/utils/price";
import { FavoriteButton } from "./FavoriteButton";

export function VillaCard({ villa }: { villa: Villa }) {
  return (
    <article className="card">
      <div className="card-photo">
        <Image src={villa.photos[0].src} alt={villa.photos[0].alt} fill sizes="(max-width:640px) 100vw, (max-width:1000px) 50vw, 400px" />
        <FavoriteButton slug={villa.slug} name={villa.name} />
      </div>
      <h3><Link href={`/villa/${villa.slug}`}>{villa.name}</Link></h3>
      <p className="muted">{villa.area}</p>
      <p className="muted">{villa.type}, {villa.bedrooms} kamar, maks. {villa.guests} tamu</p>
      <p><strong>{formatPrice(villa.priceWeekday)}</strong> / malam</p>
    </article>
  );
}
