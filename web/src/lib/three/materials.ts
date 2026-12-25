/** Bahan bangunan. `tile` adalah lebar satu ulangan tekstur dalam meter, `tint` pengali warna. */
export type Surface = {
  tex?: string; tile: number; tint: [number, number, number];
  rough?: number; metal?: number; bump?: number;
  /** Memantulkan langit. */
  gloss?: boolean;
  /** Warna rata-rata, dipakai saat menghitung pantulan cahaya. */
  albedo: [number, number, number];
};

export const surfaces: Record<string, Surface> = {
  plester: { tex: "white_stucco", tile: 2.5, tint: [1, 1, 1], albedo: [0.76, 0.72, 0.66] },
  dinding: { tex: "white_stucco", tile: 2.5, tint: [0.98, 0.93, 0.84], albedo: [0.75, 0.67, 0.55] },
  beton: { tex: "concrete_wall_008", tile: 4, tint: [1, 1, 1], albedo: [0.36, 0.345, 0.32] },
  batuKapur: { tex: "marble_01", tile: 2.4, tint: [1, 1, 1], rough: 0.9, gloss: true, albedo: [0.56, 0.48, 0.37] },
  granit: { tex: "granite_tile", tile: 2.4, tint: [1, 1, 1], gloss: true, albedo: [0.09, 0.095, 0.1] },
  batuAlam: { tex: "rock_wall_15", tile: 2.6, tint: [1, 1, 1], bump: 1.3, albedo: [0.22, 0.175, 0.135] },
  batuGelap: { tex: "plastered_stone_wall", tile: 3, tint: [1, 1, 1], albedo: [0.12, 0.118, 0.1] },
  jati: { tex: "wood_floor_deck", tile: 2.2, tint: [1, 1, 1], gloss: true, albedo: [0.3, 0.185, 0.105] },
  kayuDinding: { tex: "wood_plank_wall", tile: 2.4, tint: [1, 1, 1], albedo: [0.26, 0.155, 0.085] },
  kayuGelap: { tex: "dark_wooden_planks", tile: 2.2, tint: [1, 1, 1], albedo: [0.11, 0.072, 0.048] },
  ilalang: { tex: "thatch_roof_angled", tile: 3, tint: [1, 1, 1], rough: 1, bump: 1.8, albedo: [0.25, 0.195, 0.135] },
  genteng: { tex: "clay_roof_tiles_02", tile: 3.2, tint: [1, 1, 1], bump: 1.4, albedo: [0.36, 0.135, 0.07] },
  sirap: { tex: "roof_slates_03", tile: 3, tint: [1, 1, 1], bump: 1.4, albedo: [0.12, 0.125, 0.13] },
  rumput: { tex: "leafy_grass", tile: 3.5, tint: [1, 1, 1], rough: 1, albedo: [0.095, 0.15, 0.045] },
  pasir: { tex: "coast_sand_01", tile: 4, tint: [1, 1, 1], rough: 1, albedo: [0.58, 0.5, 0.385] },
  kolam: { tex: "kolam", tile: 1.6, tint: [1, 1, 1], rough: 0.5, gloss: true, albedo: [0.25, 0.55, 0.58] },
  logam: { tile: 1, tint: [0.022, 0.021, 0.02], rough: 0.6, gloss: true, albedo: [0.04, 0.04, 0.04] },
  kain: { tile: 1, tint: [0.82, 0.79, 0.73], rough: 1, albedo: [0.8, 0.77, 0.7] },
  lampu: { tile: 1, tint: [1, 0.86, 0.66], rough: 1, albedo: [0.9, 0.8, 0.6] },
};

export type DayTime = "pagi" | "sore" | "malam";
type Sky = {
  /** Arah matahari atau bulan dari villa. Kamera menghadap ke arah z negatif. */
  sun: [number, number, number]; sunColor: [number, number, number]; exposure: number; lamp: number; horizon: string; sky: number;
  /** Warna cahaya langit rata-rata, hasil pengukuran file HDR. */
  tone: [number, number, number];
  /** Terang foto langit di layar. */
  photo: number;
};
export const skies: Record<DayTime, Sky> = {
  pagi: { sun: [-0.52, 0.74, 0.62], sunColor: [11, 10.2, 8.8], exposure: 0.46, lamp: 0.25, horizon: "#b4c4d2", sky: 1, tone: [0.85, 1, 1.49], photo: 1.15 },
  sore: { sun: [0.52, 0.12, -0.85], sunColor: [6, 3.1, 1.3], exposure: 0.6, lamp: 0.95, horizon: "#e6cfae", sky: 1, tone: [0.76, 1.02, 1.47], photo: 1 },
  malam: { sun: [0.4, 0.25, -0.88], sunColor: [0.5, 0.62, 0.85], exposure: 0.36, lamp: 1.5, horizon: "#2f3f4f", sky: 0.55, tone: [0.6, 1.05, 1.7], photo: 0.5 },
};
/** Letak matahari di foto langit (0 sampai 1 dari kiri), hasil pengukuran file HDR. */
export const SUN_U = { pagi: 0.5952, sore: 0.6001, malam: 0.6001 } as const;
/** Sudut putar foto langit supaya mataharinya sesuai arah `sun`. */
export function skyTurn(time: DayTime) {
  const [x, , z] = skies[time].sun;
  return (SUN_U[time] - 0.5) * Math.PI * 2 - Math.atan2(z, x);
}
/** Batas terang peta cahaya; nilai disimpan sebagai akar kuadrat agar bayangan tetap halus. */
export const LIGHT_RANGE = 8;
/** Skala dasar model dari Poly Haven, karena beberapa dipindai berukuran kecil. */
export const itemScale: Record<string, number> = {
  rock_07: 7, rock_09: 11, potted_plant_04: 2.6, shrub_04: 4.2, shrub_03: 2.4, calathea_orbifolia_01: 1.3, fern_02: 1.5, anthurium_botany_01: 1.2,
};
export const villaFile = (type: string) => type.toLowerCase().replaceAll(" ", "-");
