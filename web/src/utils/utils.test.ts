import assert from "node:assert/strict";
import { test } from "node:test";
import data from "../data/villas.json" with { type: "json" };
import type { Villa } from "../types/villa.ts";
import { filterVillas, readFilters } from "./filter.ts";
import { estimateStay } from "./price.ts";

const rates = { priceWeekday: 100, priceWeekend: 150 };
const base: Villa = { ...data[0], destination: "Bali", type: "Tropis", facilities: ["Wi-Fi"] };
const samples: Villa[] = [
  { ...base, slug: "a", name: "Villa A", area: "Ubud", guests: 8, priceWeekday: 5000000 },
  { ...base, slug: "b", name: "Villa B", area: "Canggu", guests: 8, priceWeekday: 3000000 },
  { ...base, slug: "c", name: "Villa C", area: "Samosir", destination: "Danau Toba", guests: 4, priceWeekday: 900000, facilities: ["Bathtub"] },
];
const find = (query: string) => filterVillas(samples, readFilters(new URLSearchParams(query)));

test("Kamis sampai Minggu berarti satu malam biasa dan dua malam akhir pekan", () => {
  assert.deepEqual(estimateStay(rates, "2026-12-24", "2026-12-27"), { weekday: 1, weekend: 2, nights: 3, total: 400 });
});
test("tanggal kosong atau terbalik tidak menghasilkan estimasi", () => {
  assert.equal(estimateStay(rates, "", "2026-12-27"), null);
  assert.equal(estimateStay(rates, "2026-12-27", "2026-12-27"), null);
});
test("filter digabung", () => {
  const r = find("destinasi=Bali&tamu=8&maks=4000000");
  assert.deepEqual(r.map((v) => v.slug), ["b"]);
});
test("pencarian teks dan fasilitas", () => {
  assert.deepEqual(find("q=samosir").map((v) => v.slug), ["c"]);
  assert.deepEqual(find("fasilitas=Bathtub").map((v) => v.slug), ["c"]);
});
test("urut termurah", () => {
  const p = find("urut=termurah").map((v) => v.slug);
  assert.deepEqual(p, ["c", "b", "a"]);
});
test("slug unik dan data Flutter sama", async () => {
  assert.equal(new Set(data.map((v) => v.slug)).size, data.length);
  const { readFile } = await import("node:fs/promises");
  const mobile = await readFile(new URL("../../../flutter/assets/data/villas.json", import.meta.url), "utf8");
  assert.deepEqual(JSON.parse(mobile), data);
});
