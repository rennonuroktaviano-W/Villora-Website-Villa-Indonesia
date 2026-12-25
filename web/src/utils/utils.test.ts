import assert from "node:assert/strict";
import { test } from "node:test";
import data from "../data/villas.json" with { type: "json" };
import { filterVillas, readFilters } from "./filter.ts";
import { estimateStay } from "./price.ts";

const rates = { priceWeekday: 100, priceWeekend: 150 };
const find = (query: string) => filterVillas(data, readFilters(new URLSearchParams(query)));

test("Kamis sampai Minggu berarti satu malam biasa dan dua malam akhir pekan", () => {
  assert.deepEqual(estimateStay(rates, "2026-12-24", "2026-12-27"), { weekday: 1, weekend: 2, nights: 3, total: 400 });
});
test("tanggal kosong atau terbalik tidak menghasilkan estimasi", () => {
  assert.equal(estimateStay(rates, "", "2026-12-27"), null);
  assert.equal(estimateStay(rates, "2026-12-27", "2026-12-27"), null);
});
test("filter digabung", () => {
  const r = find("destinasi=Bali&tamu=8&maks=4000000");
  assert.deepEqual(r.map((v) => v.slug), ["sawah-putih"]);
});
test("pencarian teks dan fasilitas", () => {
  assert.equal(find("q=samosir")[0].slug, "tepi-samosir");
  assert.ok(find("fasilitas=Bathtub").every((v) => v.facilities.includes("Bathtub")));
});
test("urut termurah", () => {
  const p = find("urut=termurah").map((v) => v.priceWeekday);
  assert.deepEqual(p, [...p].sort((a, b) => a - b));
});
test("slug unik dan data Flutter sama", async () => {
  assert.equal(new Set(data.map((v) => v.slug)).size, data.length);
  const { readFile } = await import("node:fs/promises");
  const mobile = await readFile(new URL("../../../flutter/assets/data/villas.json", import.meta.url), "utf8");
  assert.deepEqual(JSON.parse(mobile), data);
});
