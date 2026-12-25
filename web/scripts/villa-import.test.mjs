import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import sharp from "sharp";
import { parseCsv, parseNumber, readVillas, writeVillas } from "./villa-import.mjs";

const HEADER = "nama;area;provinsi;destinasi;model;harga_biasa;harga_akhir_pekan;maks_tamu;kamar_tidur;kamar_mandi;luas_bangunan;luas_tanah;fasilitas;sekitar;deskripsi";
const ROW = 'Villa Uji;Ubud, Gianyar;Bali;Bali;tropis;Rp 1.500.000;1900000;6;3;2;200;450;Wi-Fi | AC;Pusat Ubud, 15 menit;"Teduh; dekat ""sawah"""';

async function setup(t, rows, photos = 5) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "villora-"));
  t.after(() => fs.rm(root, { recursive: true, force: true }));
  const source = path.join(root, "data-villa");
  const folder = path.join(source, "foto", "Villa Uji");
  for (const d of [folder, path.join(root, "web/src/data"), path.join(root, "flutter/assets/data")]) await fs.mkdir(d, { recursive: true });
  await fs.writeFile(path.join(source, "villa.csv"), `\uFEFF${[HEADER, ...rows].join("\r\n")}\r\n`);
  for (let i = 1; i <= photos; i++) {
    await sharp({ create: { width: 2400, height: 1200, channels: 3, background: "teal" } }).jpeg().toFile(path.join(folder, `${i}-kolam renang.jpg`));
  }
  return { root, source };
}

test("angka menerima format rupiah dan menolak yang meragukan", () => {
  assert.equal(parseNumber("Rp 1.500.000"), 1500000);
  assert.equal(parseNumber("200 m2"), 200);
  for (const bad of ["", "1,5 juta", "1.5", "0", "-5"]) assert.equal(parseNumber(bad), null);
});

test("impor lengkap menulis data dan foto kecil", async (t) => {
  const { root, source } = await setup(t, [`CONTOH ${ROW}`, ROW]);
  const { items, errors } = await readVillas(source);
  assert.deepEqual(errors, []);
  await writeVillas(items, root);
  const web = await fs.readFile(path.join(root, "web/src/data/villas.json"), "utf8");
  assert.equal(web, await fs.readFile(path.join(root, "flutter/assets/data/villas.json"), "utf8"));
  const [villa] = JSON.parse(web);
  assert.equal(villa.slug, "uji");
  assert.equal(villa.type, "Tropis");
  assert.equal(villa.priceWeekday, 1500000);
  assert.equal(villa.description, 'Teduh; dekat "sawah"');
  assert.equal(villa.photos.length, 5);
  assert.equal(villa.photos[0].alt, "Kolam renang di Villa Uji");
  const photo = await sharp(await fs.readFile(path.join(root, "web/public", villa.photos[0].src))).metadata();
  assert.equal(photo.width, 1600);
});

test("kesalahan disebut per baris", async (t) => {
  const { source } = await setup(t, [ROW.replace("tropis", "kastil").replace("1900000", "mahal"), ROW], 2);
  const text = (await readVillas(source)).errors.join("\n");
  for (const part of [/Baris 2.*kastil/, /Baris 2.*harga_akhir_pekan/, /Baris 3.*sama dengan baris 2/, /jumlah foto 2/]) assert.match(text, part);
});

test("CSV dengan pemisah koma juga terbaca", () => {
  const [row] = parseCsv(`${HEADER.replaceAll(";", ",")}\nVilla A,"Ubud, Gianyar"\n`);
  assert.equal(row.area, "Ubud, Gianyar");
});
