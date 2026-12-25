import depths from "@/data/kedalaman.json";
import type { Villa } from "@/types/villa";

/** Alamat peta kedalaman foto utama, atau kosong bila fotonya sudah diganti sejak peta dibuat. */
export function photoDepth(villa: Villa): string | undefined {
  const known = (depths as Record<string, string>)[villa.slug];
  return known === villa.photos[0].src ? `/3d/kedalaman/${villa.slug}.webp` : undefined;
}
