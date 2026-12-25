import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

export const MODELS = ["Tropis", "Tepi pantai", "Modern", "Pegunungan", "Keluarga", "Tradisional"];
const NUMBERS = {
  harga_biasa: "priceWeekday", harga_akhir_pekan: "priceWeekend", maks_tamu: "guests",
  kamar_tidur: "bedrooms", kamar_mandi: "bathrooms", luas_bangunan: "buildingArea", luas_tanah: "landArea",
};
const TEXTS = ["nama", "area", "provinsi", "destinasi", "model", "fasilitas", "sekitar", "deskripsi"];

export function parseCsv(source) {
  const text = source.replace(/^\uFEFF/, "").replace(/^sep=.\r?\n/i, "");
  const header = text.split(/\r?\n/, 1)[0];
  const separator = header.includes(";") ? ";" : ",";
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') { cell += '"'; i++; }
      else quoted = false;
    } else if (c === '"' && cell === "") quoted = true;
    else if (c === separator) { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (c !== "\r") cell += c;
  }
  if (cell || row.length) rows.push([...row, cell]);
  const names = (rows.shift() ?? []).map((n) => n.trim().toLowerCase());
  const missing = [...TEXTS, ...Object.keys(NUMBERS)].filter((n) => !names.includes(n));
  if (missing.length) throw new Error(`Kolom tidak ditemukan di villa.csv: ${missing.join(", ")}`);
  return rows
    .map((cells, i) => ({ line: i + 2, ...Object.fromEntries(names.map((n, j) => [n, (cells[j] ?? "").trim()])) }))
    .filter((r) => names.some((n) => r[n]));
}

/** Menerima 1500000, 1.500.000, atau Rp 1.500.000. Selain itu null. */
export function parseNumber(value) {
  const text = value.replace(/^rp\.?\s*/i, "").replace(/\s*m(2|²)$/i, "").trim();
  if (!/^(\d+|\d{1,3}([.,]\d{3})+)$/.test(text)) return null;
  return Number(text.replace(/[.,]/g, "")) || null;
}

const slugify = (name) => name.normalize("NFKD").toLowerCase()
  .replace(/^villa\s+/, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const list = (value) => [...new Set(value.split("|").map((x) => x.trim()).filter(Boolean))];

function photoAlt(file, name) {
  const label = path.parse(file).name.replace(/^\d+[\s._-]*/, "").replace(/[-_]+/g, " ").trim();
  return label ? `${label[0].toUpperCase()}${label.slice(1)} di ${name}` : `Foto ${name}`;
}

async function checkPhotos(folder, name) {
  let files;
  try { files = await fs.readdir(folder); } catch { return { photos: [], errors: [`folder foto "${name}" belum ada`] }; }
  const errors = files.filter((f) => /\.hei[cf]$/i.test(f)).map((f) => `foto ${f} masih HEIC, ubah ke JPG`);
  const photos = files.filter((f) => /\.(jpe?g|png|webp)$/i.test(f))
    .sort((a, b) => a.localeCompare(b, "id", { numeric: true }));
  if (photos.length < 3 || photos.length > 12) errors.push(`jumlah foto ${photos.length}, harus 3 sampai 12`);
  for (const file of photos) {
    try { await sharp(await fs.readFile(path.join(folder, file))).stats(); } catch { errors.push(`foto ${file} rusak atau tidak bisa dibaca`); }
  }
  return { photos, errors };
}

export async function readVillas(sourceDir) {
  let source;
  const buffer = await fs.readFile(path.join(sourceDir, "villa.csv"));
  // Excel lama menyimpan CSV sebagai Windows-1252, bukan UTF-8.
  try { source = new TextDecoder("utf-8", { fatal: true }).decode(buffer); } catch { source = new TextDecoder("windows-1252").decode(buffer); }
  const errors = [];
  const items = [];
  const seen = new Map();
  for (const row of parseCsv(source)) {
    if (/^contoh/i.test(row.nama)) continue;
    const fail = (message) => errors.push(`Baris ${row.line} (${row.nama || "tanpa nama"}): ${message}`);
    for (const key of TEXTS) if (!row[key]) fail(`${key} masih kosong`);
    const model = MODELS.find((m) => m.toLowerCase() === row.model.toLowerCase());
    if (row.model && !model) fail(`model "${row.model}" tidak dikenal. Pilihan: ${MODELS.join(", ")}`);
    const numbers = {};
    for (const [key, field] of Object.entries(NUMBERS)) {
      numbers[field] = parseNumber(row[key]);
      if (numbers[field] === null) fail(`${key} harus angka lebih dari 0, isinya "${row[key]}"`);
    }
    if (!row.nama) continue;
    const slug = slugify(row.nama);
    if (!slug) { fail("nama harus memuat huruf atau angka"); continue; }
    if (seen.has(slug)) fail(`nama sama dengan baris ${seen.get(slug)}`);
    seen.set(slug, row.line);
    if (/[<>:"/\\|?*]|\.$/.test(row.nama)) { fail('nama tidak boleh memuat < > : " / \\ | ? * atau diakhiri titik'); continue; }
    const folder = path.join(sourceDir, "foto", row.nama);
    const { photos, errors: photoErrors } = await checkPhotos(folder, row.nama);
    photoErrors.forEach(fail);
    items.push({
      files: photos.map((f) => path.join(folder, f)),
      villa: {
        slug, name: row.nama, area: row.area, province: row.provinsi, destination: row.destinasi, type: model,
        ...numbers, description: row.deskripsi, facilities: list(row.fasilitas), nearby: list(row.sekitar),
        photos: photos.map((f, i) => ({ src: `/foto-villa/${slug}/${i + 1}.webp`, alt: photoAlt(f, row.nama) })),
      },
    });
  }
  if (!items.length && !errors.length) errors.push("villa.csv belum berisi villa. Baris CONTOH dilewati.");
  return { items, errors };
}

export async function writeVillas(items, projectDir) {
  const web = path.join(projectDir, "web");
  const target = path.join(web, "public", "foto-villa");
  const temp = `${target}.baru`;
  await fs.rm(temp, { recursive: true, force: true });
  for (const { files, villa } of items) {
    const folder = path.join(temp, villa.slug);
    await fs.mkdir(folder, { recursive: true });
    for (const [i, file] of files.entries()) {
      await sharp(await fs.readFile(file)).rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 78 }).toFile(path.join(folder, `${i + 1}.webp`));
    }
  }
  await fs.rm(target, { recursive: true, force: true });
  await fs.rename(temp, target);
  const json = `${JSON.stringify(items.map((x) => x.villa), null, 2)}\n`;
  await fs.writeFile(path.join(web, "src", "data", "villas.json"), json);
  await fs.writeFile(path.join(projectDir, "flutter", "assets", "data", "villas.json"), json);
}
