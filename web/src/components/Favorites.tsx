"use client";
import Link from "next/link";
import { useFavorites } from "@/hooks/useFavorites";
import type { Villa } from "@/types/villa";
import { VillaCard } from "./VillaCard";

export function Favorites({ villas }: { villas: Villa[] }) {
  const { favorites } = useFavorites();
  const saved = villas.filter((v) => favorites.includes(v.slug));
  if (!saved.length) return (
    <div className="empty">
      <h2>Belum ada villa tersimpan</h2>
      <p>Tekan ikon hati pada villa yang kamu suka. Daftarnya tersimpan di perangkat ini.</p>
      <Link className="button" href="/villa">Lihat semua villa</Link>
    </div>
  );
  return <div className="grid">{saved.map((v) => <VillaCard key={v.slug} villa={v} />)}</div>;
}
