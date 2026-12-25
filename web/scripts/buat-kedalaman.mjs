// Membuat peta kedalaman untuk foto utama tiap villa, dipakai efek foto 3D di kartu.
// Butuh alat tambahan yang tidak ikut dipasang:
//   npm install --no-save @huggingface/transformers
//   node scripts/buat-kedalaman.mjs
import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import sharp from "sharp";

const web = path.resolve(import.meta.dirname, "..");
// MODUL dan MODEL bisa diisi bila alat atau modelnya sudah ada di folder lain.
const require = createRequire(process.env.MODUL ?? import.meta.url);
const { env, pipeline, RawImage } = await import(pathToFileURL(require.resolve("@huggingface/transformers")).href);
if (process.env.MODEL) { env.localModelPath = process.env.MODEL; env.allowRemoteModels = false; }

const file = path.join(web, "src/data/villas.json");
const villas = JSON.parse(await fs.readFile(file, "utf8"));
const target = path.join(web, "public/3d/kedalaman");
await fs.rm(target, { recursive: true, force: true });
await fs.mkdir(target, { recursive: true });
const known = {};
const estimate = await pipeline("depth-estimation", "onnx-community/depth-anything-v2-small", { dtype: "q8" });
for (const villa of villas) {
  const { src } = villa.photos[0];
  const input = src.startsWith("/")
    ? await fs.readFile(path.join(web, "public", src))
    : Buffer.from(await (await fetch(`${src}?w=1000&q=80&fm=jpg`)).arrayBuffer());
  const { data, info } = await sharp(input).resize(1000).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { depth } = await estimate(new RawImage(new Uint8ClampedArray(data), info.width, info.height, 3));
  await sharp(Buffer.from(depth.data), { raw: { width: depth.width, height: depth.height, channels: depth.channels } })
    .resize(512).blur(1.2).webp({ quality: 80 }).toFile(path.join(target, `${villa.slug}.webp`));
  known[villa.slug] = src;
  console.log(villa.slug, depth.width, depth.height);
}
await fs.writeFile(path.join(web, "src/data/kedalaman.json"), JSON.stringify(known, null, 2) + "\n");
