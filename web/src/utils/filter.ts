import type { Villa } from "@/types/villa";

export type Filters = {
  q: string; destination: string; type: string; guests: number; maxPrice: number;
  facilities: string[]; sort: string;
};

type Params = { get(name: string): string | null; getAll(name: string): string[] };

export const readFilters = (p: Params): Filters => ({
  q: p.get("q") ?? "",
  destination: p.get("destinasi") ?? "",
  type: p.get("model") ?? "",
  guests: Number(p.get("tamu")) || 0,
  maxPrice: Number(p.get("maks")) || 0,
  facilities: p.getAll("fasilitas"),
  sort: p.get("urut") ?? "",
});

export function filterVillas(villas: Villa[], f: Filters) {
  const words = f.q.toLowerCase().split(/\s+/).filter(Boolean);
  const result = villas.filter((v) => {
    const text = `${v.name} ${v.area} ${v.province} ${v.destination} ${v.type}`.toLowerCase();
    return (
      words.every((w) => text.includes(w)) &&
      (!f.destination || v.destination === f.destination) &&
      (!f.type || v.type === f.type) &&
      v.guests >= f.guests &&
      (!f.maxPrice || v.priceWeekday <= f.maxPrice) &&
      f.facilities.every((x) => v.facilities.includes(x))
    );
  });
  if (f.sort === "termurah") result.sort((a, b) => a.priceWeekday - b.priceWeekday);
  if (f.sort === "termahal") result.sort((a, b) => b.priceWeekday - a.priceWeekday);
  if (f.sort === "terbesar") result.sort((a, b) => b.guests - a.guests);
  return result;
}
