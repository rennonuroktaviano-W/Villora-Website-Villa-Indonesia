"use client";
import { useSearchParams } from "next/navigation";
import type { Villa } from "@/types/villa";
import { filterVillas, readFilters } from "@/utils/filter";
import { formatPrice } from "@/utils/price";
import { SyncedInput } from "./SyncedInput";
import { VillaCard } from "./VillaCard";

type Props = { villas: Villa[]; destinations: string[]; types: string[]; facilities: string[] };
const PRICES = [1500000, 2000000, 3000000, 5000000];

export function Catalog({ villas, destinations, types, facilities }: Props) {
  const params = useSearchParams();
  const filters = readFilters(params);
  const result = filterVillas(villas, filters);

  // Filter disimpan di URL supaya hasil pencarian bisa dibagikan.
  const update = (change: (p: URLSearchParams) => void) => {
    const next = new URLSearchParams(window.location.search);
    change(next);
    const query = next.toString();
    window.history.replaceState(null, "", query ? `/villa?${query}` : "/villa");
  };
  const set = (key: string, value: string) => update((p) => (value ? p.set(key, value) : p.delete(key)));
  const toggleFacility = (name: string) => update((p) => {
    const now = p.getAll("fasilitas");
    const rest = now.includes(name) ? now.filter((x) => x !== name) : [...now, name];
    p.delete("fasilitas");
    rest.forEach((x) => p.append("fasilitas", x));
  });

  return (
    <div className="catalog">
      <form className="filters" onSubmit={(e) => e.preventDefault()}>
        <label>Cari nama atau daerah
          <SyncedInput id="q" type="search" value={filters.q} onValue={(v) => set("q", v)} placeholder="Contoh: Ubud" />
        </label>
        <label>Destinasi
          <select id="destinasi" value={filters.destination} onChange={(e) => set("destinasi", e.target.value)}>
            <option value="">Semua destinasi</option>
            {destinations.map((d) => <option key={d}>{d}</option>)}
          </select>
        </label>
        <label>Model villa
          <select id="model" value={filters.type} onChange={(e) => set("model", e.target.value)}>
            <option value="">Semua model</option>
            {types.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <label>Harga per malam
          <select id="maks" value={filters.maxPrice || ""} onChange={(e) => set("maks", e.target.value)}>
            <option value="">Semua harga</option>
            {PRICES.map((p) => <option key={p} value={p}>Sampai {formatPrice(p)}</option>)}
          </select>
        </label>
        <label>Jumlah tamu
          <SyncedInput id="tamu" type="number" min="1" max="30" value={filters.guests ? String(filters.guests) : ""} onValue={(v) => set("tamu", v)} placeholder="Bebas" />
        </label>
        <details open={filters.facilities.length > 0}>
          <summary>Fasilitas{filters.facilities.length > 0 && ` (${filters.facilities.length})`}</summary>
          {facilities.map((f) => (
            <label key={f} className="check">
              <input type="checkbox" checked={filters.facilities.includes(f)} onChange={() => toggleFacility(f)} />{f}
            </label>
          ))}
        </details>
      </form>
      <section aria-label="Hasil pencarian">
        <div className="result-bar">
          <p role="status">{result.length} villa ditemukan</p>
          <label>Urutkan
            <select id="urut" value={filters.sort} onChange={(e) => set("urut", e.target.value)}>
              <option value="">Pilihan awal</option>
              <option value="termurah">Harga termurah</option>
              <option value="termahal">Harga termahal</option>
              <option value="terbesar">Kapasitas terbesar</option>
            </select>
          </label>
        </div>
        {result.length > 0 ? (
          <div className="grid">{result.map((v) => <VillaCard key={v.slug} villa={v} />)}</div>
        ) : (
          <div className="empty">
            <h2>Belum ada villa yang cocok</h2>
            <p>Coba naikkan batas harga atau kurangi fasilitas yang dipilih.</p>
            <button type="button" className="button" onClick={() => window.history.replaceState(null, "", "/villa")}>Hapus semua filter</button>
          </div>
        )}
      </section>
    </div>
  );
}
