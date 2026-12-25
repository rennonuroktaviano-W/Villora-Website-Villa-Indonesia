import Image from "next/image";
import Link from "next/link";
import type { Villa } from "@/types/villa";
import { photoDepth } from "@/lib/photo-depth";
import { formatPrice } from "@/utils/price";
import { FavoriteButton } from "./FavoriteButton";
import { Tilt } from "./Tilt";

export function VillaCard({ villa }: { villa: Villa }) {
  return (
    <Tilt className="card" depth={photoDepth(villa)}>
      <div className="card-photo">
        <Image src={villa.photos[0].src} alt={villa.photos[0].alt} fill sizes="(max-width:640px) 100vw, (max-width:1000px) 50vw, 640px" />
        <span className="card-price"><strong>{formatPrice(villa.priceWeekday)}</strong> / malam</span>
      </div>
      <FavoriteButton slug={villa.slug} name={villa.name} />
      <h3><Link href={`/villa/${villa.slug}`}>{villa.name}</Link></h3>
      <p>{villa.area}</p>
      <p className="muted">{villa.type}, {villa.bedrooms} kamar, maks. {villa.guests} tamu</p>
    </Tilt>
  );
}
