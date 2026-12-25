import * as T from "three";
import { createKit, type Kit, type Rect } from "./kit.ts";

export type Setting = "taman" | "laut" | "gunung";
type Model = { setting: Setting; build: (k: Kit) => void };

const LAWN: Rect = [-24, -18, 24, 18];
const posts = (k: Kit, xs: number[], zs: number[], h: number, y: number, size = 0.22, name = "kayuGelap|") =>
  xs.forEach((x) => zs.forEach((z) => k.box(name, size, h, size, x, y, z)));
const scatter = (k: Kit, kind: string, spots: [number, number, number?][], y = 0) => spots.forEach(([x, z, s]) => k.plant(kind, x, z, s, y));

export const villaModels: Record<string, Model> = {
  Tropis: {
    setting: "taman",
    build(k) {
      const pool: Rect = [-5.4, 3, 4, 6.4];
      k.plate("rumput", LAWN, 0, 0.02, [[-5.75, 2.65, 4.35, 6.75]], 0.3);
      k.plate("batuKapur", [-8, -9.4, 7.2, 1], 0.45, 0.45);
      k.box("batuKapur", 5, 0.24, 0.8, -0.7, 0, 1.4);
      k.room("dinding", [-6, -8.4, 5.2, -1.8], 0.45, 3.2, {
        front: [{ a: 0.7, b: 6.6, y1: 2.8, panels: 4 }, { a: 7.6, b: 10.5, y1: 2.8, panels: 2 }],
        right: [{ a: 1.4, b: 4.6, y1: 2.7 }], left: [{ a: 1.6, b: 5, y1: 2.7 }],
      }, "jati", "kayuDinding");
      k.wall("dinding", [1.2, -2], [1.2, -8.2], 0.45, 3.1, [], "dinding", 0.14);
      posts(k, [-7.4, -4.1, -0.7, 2.9, 6.6], [0.4], 2.9, 0.45);
      posts(k, [-7.4, 6.6], [-4.4, -8.9], 2.9, 0.45);
      k.box("kayuGelap", 14.6, 0.26, 0.2, -0.4, 3.2, 0.4);
      k.hip("ilalang", 17.4, 13.2, 6.2, 1.4, 4.7, -0.4, 3.2, -4.2, 0.4);
      k.box("ilalang", 6.6, 0.5, 1.7, -0.4, 8.2, -4.2);
      k.plate("jati", [-8, 1.8, 9.4, 8.2], 0.16, 0.16, [[-5.75, 2.65, 4.35, 6.75]]);
      k.pool(pool, 0.12, "batuKapur");
      k.item("sofa_03", -3, 0.47, -6.6); k.item("modern_arm_chair_01", -0.6, 0.47, -5.2, -1.2); k.item("mid_century_lounge_chair", -5, 0.47, -4.8, 1.3);
      k.bed(3.2, 0.47, -7);
      k.pendant(-2.6, 2.6, -5, 26, 0.75); k.pendant(3.2, 2.7, -5.4, 16, 0.65);
      k.lamp(-4.1, 2.9, 0.1, 7); k.lamp(2.9, 2.9, 0.1, 7);
      k.lounger(6.2, 0.16, 3.6, 0.2); k.lounger(7.7, 0.16, 3.9, 0.2);
      k.item("outdoor_table_chair_set_01", -6.6, 0.45, -0.5, 0.7);
      k.lantern(5, 0.17, 7.2); k.lantern(-6.6, 0.17, 7.2); k.lantern(-3, 0.45, 0.5); k.lantern(1.7, 0.45, 0.5);
      // Bale di samping
      k.plate("batuKapur", [10.6, -4.6, 14.8, -0.4], 0.4, 0.4);
      posts(k, [11, 14.4], [-4.2, -0.8], 2.5, 0.4, 0.18);
      k.hip("ilalang", 6, 6, 0.4, 0.4, 2.7, 12.7, 2.8, -2.5, 0.32);
      k.box("kain", 2.6, 0.3, 2.4, 12.7, 0.75, -2.6); k.box("jati", 2.8, 0.35, 2.6, 12.7, 0.4, -2.6);
      k.pendant(12.7, 2.3, -2.5, 8, 0.4);
      scatter(k, "palem", [[-10.5, 2.5, 1.1], [-12.5, -6, 1.25], [10.5, 5.2, 0.95], [9.4, -9.5, 1.3], [16.6, -7, 1.15], [-9, -13, 1.35], [3, -14, 1.2], [-17, 1, 1.05], [19, 1, 1.2]]);
      scatter(k, "shrub_04", [[-9, -1, 1], [-9.2, -4, 1.2], [8.4, -6.8, 1.1], [8.6, -1.4, 0.8], [10, 1.4, 0.9], [-10, 7.6, 0.8], [15.8, 1, 1.1]]);
      scatter(k, "calathea_orbifolia_01", [[-8.8, 0.8, 1.6], [-8.9, 2.6, 1.4], [8, 0.6, 1.6], [9.8, 7.4, 1.5], [-8.8, 6, 1.4], [10.2, 0, 1.3]]);
      scatter(k, "fern_02", [[-9.4, 5, 1.5], [9.9, 2.6, 1.4], [-9.6, 3.6, 1.3], [9.8, 6.2, 1.5], [-8.7, -2.4, 1.5]]);
      scatter(k, "anthurium_botany_01", [[-8.6, 7, 1.6], [10.4, 3.8, 1.6], [7.9, 1.4, 1.4]]);
      k.item("rock_07", 10.6, 0, 8.2, 1, 1.2); k.item("rock_09", -9.8, 0, 8.6, 0.4, 1.2);
    },
  },

  "Tepi pantai": {
    setting: "laut",
    build(k) {
      k.plate("jati", [-8, -7.4, 8, 5.4], 1.5, 0.16, [[2.6, 1, 7.2, 4.4]]);
      for (const x of [-7.4, -3.7, 0, 3.7, 7.4]) for (const z of [-6.8, -2.6, 0.6, 4.8]) k.post("kayuGelap|", 0.15, 3.6, x, -2.2, z);
      k.room("kayuDinding", [-5.6, -6.6, 5, -0.6], 1.5, 3, {
        front: [{ a: 0.5, b: 5.7, y1: 2.65, panels: 4 }, { a: 6.5, b: 10.1, y1: 2.65, panels: 3 }],
        right: [{ a: 0.8, b: 5, y1: 2.6 }], left: [{ a: 1, b: 5.2, y1: 2.6 }],
      }, "jati", "kayuDinding", "plester");
      k.wall("plester", [0.7, -0.8], [0.7, -6.4], 1.5, 2.9, [], "plester", 0.12);
      k.gable("ilalang", 12, 13.6, 4, -0.3, 4.2, -2.9, { turned: true, thick: 0.38 });
      for (const x of [-5.55, 4.95]) k.pediment("kayuDinding", 9.6, 3.2, x, 4.45, -2.9, true);
      posts(k, [-6.6, -0.3, 6], [2.1], 2.95, 1.5, 0.2);
      k.pool([2.6, 1, 7.2, 4.4], 1.46, "jati", 1.2);
      k.block("jati", new T.Vector3(2.2, 0, 4.8), new T.Vector3(1, 0, 0), new T.Vector3(0, 0, 1), 0, 5.4, 0.1, 1.36, -0.12, 0);
      for (const x of [2.2, 7.6]) k.box("jati", 0.12, 1.26, 4.2, x, 0.1, 2.7);
      k.plate("jati", [2.2, 0.6, 7.6, 4.8], 0.1, 0.1);
      for (let i = 0; i < 6; i++) k.box("jati", 1.8, 0.07, 0.36, -5.6, 1.2 - i * 0.24, 5.6 + i * 0.34);
      posts(k, [-6.45, -4.75], [5.5, 7.5], 2.6, -1.4, 0.1, "jati|");
      for (const x of [-7.9, 7.9]) { for (let i = 0; i < 8; i++) k.box("kayuGelap|", 0.07, 1, 0.07, x, 1.5, -7 + i * 1.7); k.box("jati", 0.09, 0.07, 12.4, x, 2.5, -1); }
      k.item("sofa_03", -3, 1.52, -5.2); k.item("modern_arm_chair_01", -0.6, 1.52, -3.6, -1.3); k.bed(2.9, 1.52, -5.2);
      k.pendant(-2.6, 3.5, -3.6, 24, 0.7); k.pendant(2.9, 3.6, -3.4, 16, 0.6); k.lamp(-0.3, 4.2, 1.2, 9);
      k.lounger(-3.6, 1.5, 3.4, 0.1); k.lounger(-2.2, 1.5, 3.4, 0.1); k.parasol(-2.9, 1.5, 2.4);
      k.item("outdoor_table_chair_set_01", 0.2, 1.5, 1.2, 0.5);
      k.lantern(-7.4, 1.5, 5); k.lantern(1.7, 1.5, 5); k.lantern(7.6, 1.5, 5); k.lantern(-6.2, 1.5, 0);
      k.item("potted_plant_04", 5.8, 1.5, -0.2, 0, 1.6); k.item("potted_plant_04", -6.4, 1.5, -0.2, 1, 1.6);
      scatter(k, "palem", [[-19, -12, 1.2], [-22, -9, 1], [-16.5, -15, 1.35], [-25, -14, 1.25], [-20, -18, 1.1], [-29, -11, 1.15], [-13.5, -19, 1.05]], 0.5);
      scatter(k, "shrub_04", [[-20, -14, 1.4], [-23.5, -12, 1.5], [-17.5, -17, 1.4], [-26, -13, 1.6]], 0.5);
    },
  },

  Modern: {
    setting: "taman",
    build(k) {
      const pool: Rect = [-8.6, 3.2, 3.6, 6.6];
      const hole: Rect = [-8.95, 2.85, 3.95, 6.95];
      k.plate("rumput", LAWN, 0, 0.02, [hole], 0.3);
      k.plate("batuKapur", [-10, -9, 10, 8.4], 0.2, 0.2, [hole]);
      k.pool(pool, 0.16, "granit");
      k.room("beton", [-8.4, -7.8, 4.4, -0.6], 0.2, 3, {
        front: [{ a: 0.5, b: 8.7, y1: 2.8, panels: 5 }, { a: 9.4, b: 12.4, y1: 2.8, panels: 2 }],
        left: [{ a: 1, b: 6, y1: 2.8 }], right: [],
      }, "batuKapur");
      k.box("batuAlam", 1, 3.1, 8.6, 5.1, 0.2, -4.2);
      k.room("plester", [-2.6, -8.2, 9.4, 1.6], 3.3, 3, {
        front: [{ a: 0.6, b: 6.8, y1: 2.75, panels: 4 }, { a: 8, b: 11.4, y1: 2.75, panels: 2 }],
        right: [{ a: 1, b: 5.4, y1: 2.75 }], left: [{ a: 5, b: 9, y1: 2.75 }],
      }, "jati");
      k.plate("plester", [-3.2, -8.8, 10.2, 3], 6.62, 0.3);
      k.plate("plester", [-2.8, -8.4, 9.6, 2.9], 3.3, 0.28);
      for (let i = 0; i < 15; i++) k.box("kayuDinding|", 0.07, 2.95, 0.16, 4.2 + i * 0.09, 3.3, 1.75);
      posts(k, [9.2], [2.5], 2.85, 0.2, 0.18, "logam");
      k.plate("jati", [-8.4, -7.8, -2.8, -0.6], 3.34, 0.12);
      k.plate("beton", [-8.6, -8, -2.6, -0.4], 3.24, 0.24);
      k.glass.push({ points: [[-8.4, 3.3], [-2.8, 3.3], [-2.8, 4.3], [-8.4, 4.3]].map(([x, y]) => new T.Vector3(x, y, -0.6)), normal: new T.Vector3(0, 0, 1) });
      k.box("logam", 5.6, 0.05, 0.06, -5.6, 4.3, -0.6);
      k.item("sofa_03", -5.6, 0.22, -5.8, 0, 1.1); k.item("mid_century_lounge_chair", -2.9, 0.22, -4, -1.2); k.item("modern_arm_chair_01", -7.4, 0.22, -3.6, 1.2);
      k.item("outdoor_table_chair_set_01", 2, 0.22, -4.4, 0.4); k.bed(0.8, 3.34, -5.6);
      k.pendant(-5.4, 2.4, -4.2, 26, 0.5); k.pendant(1.8, 2.4, -4.2, 18, 0.5); k.pendant(0.6, 5.5, -3, 24, 0.5); k.lamp(7.2, 5.8, -2.6, 18); k.lamp(7.4, 2.9, 0.4, 14); k.lamp(2.4, 2.9, 0.8, 8);
      k.lounger(6, 0.2, 5, 0.1); k.lounger(7.4, 0.2, 5, 0.1); k.parasol(6.7, 0.2, 3.9);
      k.item("planter_box_01", -9.3, 0.2, -1.2, Math.PI / 2, 1.2); k.lantern(4.7, 0.2, 7.6); k.lantern(-9.6, 0.2, 7.6);
      scatter(k, "palem", [[-13, -3, 1.2], [12.6, -5, 1.35], [13.4, 3.4, 1], [-12, -11, 1.4], [5, -13, 1.35], [17, -10, 1.2], [-17, 3, 1.1]]);
      scatter(k, "shrub_04", [[-11.4, -6, 1.2], [11.4, -1, 1], [11.6, -8, 1.3], [-11.2, 1, 0.9], [11.6, 6.4, 0.9]]);
      scatter(k, "fern_02", [[-11, 3, 1.5], [-11, 5, 1.6], [-10.9, 7, 1.5], [11, 2, 1.6], [11, 4.4, 1.5], [11.1, 8, 1.6]]);
      scatter(k, "calathea_orbifolia_01", [[-11.2, -2, 1.7], [11.2, 0.6, 1.6], [-11.1, 4, 1.4], [11.2, 3.2, 1.4]]);
    },
  },

  Pegunungan: {
    setting: "gunung",
    build(k) {
      k.plate("rumput", LAWN, 0, 0.02, [], 0.3);
      k.plate("jati", [-6.4, -9.6, 7.4, 4.6], 0.55, 0.18);
      posts(k, [-6, -2, 2, 7], [-9, -4, 0, 4.2], 0.5, 0, 0.24);
      k.gable("sirap", 11.4, 11.4, 9, 0.5, 0.55, -4, { thick: 0.26, under: "kayuDinding" });
      // Muka kaca segitiga dengan rangka kayu
      const z = 0.6;
      const height = 9, half = 5.7, cx = 0.5, base = 0.55;
      const edge = (y: number) => half * (1 - (y - base) / height);
      const tri = [new T.Vector3(cx - half, base, z), new T.Vector3(cx + half, base, z), new T.Vector3(cx, base + height, z)];
      k.glass.push({ points: tri, normal: new T.Vector3(0, 0, 1) });
      for (const x of [-3.4, -1.7, 0, 1.7, 3.4]) k.box("kayuDinding|", 0.14, height * (1 - Math.abs(x) / half), 0.16, cx + x, base, z);
      for (const y of [3.3, 6]) k.box("kayuDinding", edge(y) * 2, 0.18, 0.18, cx, y, z);
      k.box("kayuDinding", half * 2, 0.14, 0.18, cx, base, z);
      k.pediment("kayuDinding", 11.4, 9, 0.5, 0.55, -9.2);
      k.plate("jati", [-4.6, -9.1, 5.6, 0.5], 0.6, 0.04);
      k.plate("kayuDinding", [-2.4, -9.1, 3.4, -4], 3.5, 0.2);
      k.box("logam", 5.8, 0.05, 0.05, 0.5, 4.5, -4); for (let i = 0; i < 9; i++) k.box("logam", 0.03, 1, 0.03, -2.2 + i * 0.68, 3.5, -4);
      k.box("batuAlam", 1.1, 6.6, 1, 4.6, 3, -7);
      k.item("sofa_03", -0.6, 0.62, -3.4, 0.2, 1.05); k.item("mid_century_lounge_chair", 2.7, 0.62, -2.6, -0.8); k.bed(0.5, 3.52, -7.4);
      k.pendant(0.5, 5.2, -2.4, 34, 2.4); k.pendant(-1.6, 2.6, -6, 14, 0.6); k.pendant(2.4, 2.6, -6, 14, 0.6); k.lamp(0.5, 6.4, -6.6, 16);
      k.item("outdoor_table_chair_set_01", -4, 0.56, 2.7, 0.6); k.lounger(4.6, 0.55, 2.6, 0.25); k.lounger(6, 0.55, 2.9, 0.25);
      k.lantern(-6, 0.55, 4.2); k.lantern(2.3, 0.55, 4.2); k.lantern(7, 0.55, 4.2);
      k.box("jati", 3.4, 0.2, 0.7, 0.2, 0.18, 5); k.box("batuGelap", 3.4, 0.14, 0.9, 0.2, 0, 5.7);
      k.item("stone_fire_pit", -8.8, 0, 6.4, 0, 1.3); k.fires.push([-8.8, 0.25, 6.4]); k.lamp(-8.8, 0.75, 6.4, 14);
      k.box("jati", 2.4, 0.42, 0.5, -11.3, 0, 5.9, 1.4); k.box("jati", 2.4, 0.42, 0.5, -8.2, 0, 9.1, 0.15);
      scatter(k, "cemara", [[-11, -4, 1.1], [-13.5, -1, 0.95], [-9.6, -9, 1.3], [-14.6, -8, 1.45], [10.4, -3.6, 1.15], [12.8, 0.4, 0.95], [10.6, -9.6, 1.4], [15, -6, 1.3], [16.4, 3.6, 0.9], [-17.6, 2.6, 1.05], [-4.6, -14, 1.35], [2, -15.6, 1.5], [7, -14, 1.3], [-19.6, -5, 1.4], [20.4, -3, 1.25], [-12, -15, 1.5], [13.6, -14.4, 1.5]]);
      scatter(k, "fern_02", [[-7.4, 1, 1.6], [-7.3, -2, 1.7], [8.4, 1.4, 1.6], [8.4, -1.4, 1.5], [8.6, 5.6, 1.5], [-6, 6, 1.4], [4.4, 5.8, 1.5]]);
      scatter(k, "shrub_04", [[9.6, 4, 0.9], [-7.8, -5, 1.1], [9, -6, 1.1], [-15, 7, 0.9]]);
      k.item("rock_07", 9.4, 0, 7.4, 1, 1.6); k.item("rock_09", -13.4, 0, 9, 0.4, 1.5); k.item("rock_09", 6.6, 0, 6.6, 2, 0.9);
    },
  },

  Keluarga: {
    setting: "taman",
    build(k) {
      const hole: Rect = [-8.35, 4.05, 2.35, 8.15];
      k.plate("rumput", LAWN, 0, 0.02, [hole], 0.3);
      k.plate("batuKapur", [-10.4, 1.6, 4.4, 9.2], 0.15, 0.15, [hole]);
      k.pool([-8, 4.4, 2, 7.8], 0.12, "batuKapur");
      k.plate("batuKapur", [-9.4, -9.6, 10.8, 1.6], 0.3, 0.3);
      // Sayap kiri dua lantai
      k.room("plester", [-8.6, -8.6, -1.6, -0.4], 0.3, 3.1, { front: [{ a: 0.7, b: 6.3, y1: 2.6, panels: 4 }], left: [{ a: 2, b: 6, y0: 0.9, y1: 2.5 }] }, "batuKapur");
      k.room("plester", [-8.6, -8.6, -1.6, -0.4], 3.4, 2.9, { front: [{ a: 0.8, b: 3, y1: 2.4, panels: 2 }, { a: 4, b: 6.2, y1: 2.4, panels: 2 }], left: [{ a: 2, b: 6, y0: 0.9, y1: 2.4 }], right: [{ a: 1.4, b: 3.6, y0: 0.9, y1: 2.4 }] });
      k.plate("batuKapur", [-8.8, -0.4, -1.4, 1], 3.42, 0.2);
      for (let i = 0; i <= 24; i++) k.box("logam", 0.025, 0.95, 0.025, -8.7 + i * 0.3, 3.42, 0.94);
      k.box("logam", 7.4, 0.05, 0.06, -5.1, 4.37, 0.94);
      posts(k, [-8.4, -1.8], [0.7], 2.95, 0.3, 0.32, "plester");
      k.hip("genteng", 9.4, 10.4, 0.02, 2.6, 2.7, -5.1, 6.3, -4.4, 0.16, "plester");
      // Sayap kanan satu lantai
      k.room("plester", [-1.6, -8.2, 9.8, -1.8], 0.3, 3.1, { front: [{ a: 0.9, b: 5.6, y1: 2.6, panels: 3 }, { a: 6.8, b: 10.6, y1: 2.6, panels: 3 }], right: [{ a: 1.4, b: 4.6, y0: 0.9, y1: 2.5 }] }, "batuKapur");
      posts(k, [1.6, 5.6, 9.8], [0.9], 2.75, 0.3, 0.3, "plester");
      k.box("kayuDinding", 11.6, 0.26, 0.3, 4.3, 3.05, 0.9);
      k.hip("genteng", 13.2, 11.2, 4.6, 0.02, 2.5, 4.4, 3.35, -3.5, 0.16, "kayuDinding");
      k.item("sofa_03", -5.2, 0.32, -6.4, 0, 1.1); k.item("modern_arm_chair_01", -7.4, 0.32, -4, 1.1); k.item("outdoor_table_chair_set_01", 1.6, 0.32, -5, 0.3); k.item("sofa_03", 7.2, 0.32, -6.4); k.bed(-5.1, 3.44, -6.6);
      k.pendant(-5.1, 2.5, -4, 24, 0.6); k.pendant(1.6, 2.5, -4.8, 20, 0.6); k.pendant(7, 2.5, -4.8, 20, 0.6); k.pendant(-5.1, 5.3, -3.6, 22, 0.7); k.lamp(3.6, 3, 0, 9); k.lamp(7.7, 3, 0, 9); k.lamp(-5.1, 3.1, 0.3, 8);
      k.item("outdoor_table_chair_set_01", 7.4, 0.3, -0.2, 0.9);
      k.lounger(-9.4, 0.15, 5.4, Math.PI / 2); k.lounger(-9.4, 0.15, 7, Math.PI / 2); k.parasol(3.4, 0.15, 7.2); k.lounger(3.4, 0.15, 5, 0); k.lantern(-9.8, 0.15, 2.2); k.lantern(3.9, 0.15, 2.2); k.lantern(0, 0.3, 1.2);
      for (let i = 0; i < 5; i++) k.box("batuKapur", 1.5, 0.08, 0.7, 7.4, 0, 2.6 + i * 1.1);
      scatter(k, "palem", [[-13, 1, 1.15], [13, -6, 1.3], [-12.6, -8, 1.35], [12.6, 4, 1], [2, -13, 1.35], [-7, -14, 1.25], [18, -1, 1.15]]);
      scatter(k, "shrub_04", [[11.6, -1, 1.1], [11.8, -3.6, 1.2], [-10.8, -3, 1.2], [-10.8, -6, 1.3], [10.4, 2.6, 0.9], [-11.6, 3.6, 0.9]]);
      scatter(k, "calathea_orbifolia_01", [[5.6, 2.2, 1.6], [9.2, 2.2, 1.6], [-11, 1.8, 1.6], [10.6, 0.8, 1.6], [5.4, 4, 1.3]]);
      scatter(k, "fern_02", [[5.5, 3.2, 1.5], [9.3, 3.6, 1.6], [9.4, 5, 1.5], [5.4, 6, 1.6], [-11.4, 6, 1.6], [-11.2, 8, 1.5]]);
      scatter(k, "anthurium_botany_01", [[9.2, 6.4, 1.7], [5.5, 7.6, 1.7], [-11.4, 4.8, 1.6]]);
    },
  },

  Tradisional: {
    setting: "gunung",
    build(k) {
      const hole: Rect = [8.65, 2.65, 13.35, 7.35];
      k.plate("rumput", LAWN, 0, 0.02, [hole], 0.3);
      k.plate("batuGelap", [-9.4, -10, 9.4, 3], 0.35, 0.35); k.plate("batuKapur", [-8.6, -9.4, 8.6, 2.2], 0.7, 0.35);
      k.box("batuGelap", 4.4, 0.18, 1.2, 0, 0, 3.6); k.box("batuGelap", 3.8, 0.35, 0.5, 0, 0.35, 2.4);
      k.room("kayuDinding", [-5, -8.4, 5, -3], 0.7, 3.1, {
        front: [{ a: 0.8, b: 2.9, y0: 0.5, y1: 2.5, panels: 2 }, { a: 3.9, b: 6.1, y1: 2.6, open: true }, { a: 7.1, b: 9.2, y0: 0.5, y1: 2.5, panels: 2 }],
        left: [{ a: 1.6, b: 3.8, y0: 0.6, y1: 2.4 }], right: [{ a: 1.6, b: 3.8, y0: 0.6, y1: 2.4 }],
      }, "batuKapur", "kayuGelap", "kayuDinding");
      posts(k, [-7.8, -4, 0, 4, 7.8].filter((x) => x !== 0), [1.5], 2.6, 0.7, 0.26);
      posts(k, [-7.8, 7.8], [-2, -5.4, -8.8], 2.6, 0.7, 0.26);
      posts(k, [-2.6, 2.6], [-1.6], 3.9, 0.7, 0.32);
      for (const x of [-7.8, -4, 4, 7.8]) k.box("batuGelap", 0.46, 0.3, 0.46, x, 0.7, 1.5);
      k.box("kayuGelap", 16.4, 0.3, 0.26, 0, 3.3, 1.5); k.box("kayuGelap", 0.26, 0.3, 11, -7.8, 3.3, -3.8); k.box("kayuGelap", 0.26, 0.3, 11, 7.8, 3.3, -3.8);
      k.hip("genteng", 19.4, 14.6, 9.4, 5.6, 1.7, 0, 3.4, -3.7, 0.18, "kayuDinding");
      k.hip("genteng", 9.6, 5.8, 5.6, 0.5, 3.9, 0, 5.1, -3.7, 0.18, "kayuGelap");
      k.box("kayuGelap", 6, 0.34, 0.6, 0, 9, -3.7);
      k.item("sofa_03", -5.6, 0.72, -1.4, 0.5); k.item("outdoor_table_chair_set_01", 5.4, 0.72, -0.8, 0.6); k.item("mid_century_lounge_chair", -3.4, 0.72, 0.3, -1.9);
      k.bed(2.8, 0.72, -6.8);
      k.pendant(0, 2.9, -1.2, 24, 0.9); k.pendant(-5.6, 2.7, -0.6, 12, 0.5); k.pendant(5.6, 2.7, -0.6, 12, 0.5); k.pendant(0, 2.9, -5.6, 22, 0.6);
      k.lantern(-2.4, 0.35, 2.7); k.lantern(2.4, 0.35, 2.7); k.lantern(-9, 0.35, 2.6); k.lantern(9, 0.35, 2.6);
      k.pool([9, 3, 13, 7], 0.1, "batuGelap", 0.9);
      for (let i = 0; i < 6; i++) k.box("batuGelap", 1.7, 0.08, 0.75, Math.sin(i * 0.7) * 0.4, 0, 5 + i * 1.1);
      scatter(k, "palem", [[-13, -2, 1.25], [14.4, -3, 1.2], [-11.6, -12, 1.35], [11, -12.6, 1.4], [-17, 4, 1.1], [18, 5.6, 1.1]]);
      scatter(k, "shrub_04", [[-10.8, 0, 1.1], [-11, -4, 1.3], [11, -1, 1.1], [11.2, -5, 1.3], [-6, 5.4, 0.8]]);
      scatter(k, "calathea_orbifolia_01", [[-3.4, 4.4, 1.5], [3.4, 4.4, 1.5], [-8, 4.4, 1.6], [7.4, 4.6, 1.5], [14.2, 4, 1.6]]);
      scatter(k, "fern_02", [[-4.6, 4.8, 1.6], [4.8, 4.6, 1.6], [-9.6, 4.4, 1.5], [7.8, 6.6, 1.6], [14.2, 6, 1.5], [10, 8.2, 1.5]]);
      scatter(k, "anthurium_botany_01", [[-2.6, 5.4, 1.5], [2.7, 5.6, 1.5], [12, 8.2, 1.7], [-6.9, 4.4, 1.6]]);
      k.item("rock_07", 13.9, 0, 7.8, 1, 1.1); k.item("rock_09", -12, 0, 5.4, 2, 1.3);
    },
  },
};

export function buildVilla(type: string) {
  const model = villaModels[type] ?? villaModels.Modern;
  const kit = createKit();
  model.build(kit);
  return { kit, setting: model.setting };
}
