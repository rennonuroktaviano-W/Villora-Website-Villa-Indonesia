import type { Metadata } from "next";
import { Favorites } from "@/components/Favorites";
import { getVillas } from "@/services/villas";

export const metadata: Metadata = { title: "Villa favorit", robots: { index: false } };

export default function FavoritesPage() {
  return <div className="wrap page"><h1>Villa favorit</h1><Favorites villas={getVillas()} /></div>;
}
