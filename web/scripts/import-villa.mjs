import path from "node:path";
import { readVillas, writeVillas } from "./villa-import.mjs";

const project = path.resolve(import.meta.dirname, "../..");
try {
  const { items, errors } = await readVillas(path.join(project, "data-villa"));
  if (errors.length) {
    console.error(`Belum bisa diimpor, ada ${errors.length} hal yang perlu diperbaiki:\n- ${errors.join("\n- ")}`);
    process.exitCode = 1;
  } else if (process.argv.includes("--cek")) {
    console.log(`${items.length} villa siap diimpor.`);
  } else {
    await writeVillas(items, project);
    console.log(`${items.length} villa sudah masuk ke web dan aplikasi.`);
  }
} catch (error) {
  console.error(`Gagal: ${error.message}`);
  process.exitCode = 1;
}
