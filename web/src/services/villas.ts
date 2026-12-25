import data from "@/data/villas.json";
import type { Villa } from "@/types/villa";

// Satu-satunya pintu ke data villa. Ganti isi file ini saat backend sudah ada.
const villas: Villa[] = data;

export const getVillas = () => villas;
export const getVilla = (slug: string) => villas.find((v) => v.slug === slug);

export function getSimilar(villa: Villa, count = 3) {
  const score = (v: Villa) =>
    (v.destination === villa.destination ? 2 : 0) + (v.type === villa.type ? 1 : 0);
  return villas
    .filter((v) => v.slug !== villa.slug)
    .sort((a, b) => score(b) - score(a))
    .slice(0, count);
}

/** Data contoh memakai foto Unsplash, data hasil impor memakai foto sendiri. */
export const isSampleData = villas.some((v) => v.photos[0].src.startsWith("https://"));

const unique = (values: string[]) => [...new Set(values)];
export const destinations = unique(villas.map((v) => v.destination));
export const types = unique(villas.map((v) => v.type));
export const facilities = unique(villas.flatMap((v) => v.facilities));
