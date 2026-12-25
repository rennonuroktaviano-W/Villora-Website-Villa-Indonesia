import type { Metadata } from "next";
import { connection } from "next/server";
import { Catalog } from "@/components/Catalog";
import { destinations, facilities, getVillas, types } from "@/services/villas";

export const metadata: Metadata = {
  title: "Semua villa",
  description: "Saring villa menurut destinasi, model, harga, jumlah tamu, dan fasilitas.",
  alternates: { canonical: "/villa" },
};

export default async function VillasPage() {
  await connection(); // hasil filter dari URL ikut dirender di server
  return (
    <div className="wrap page">
      <h1>Semua villa</h1>
      <Catalog villas={getVillas()} destinations={destinations} types={types} facilities={facilities} />
    </div>
  );
}
