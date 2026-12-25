import * as T from "three";
import { createKit, type Kit } from "./kit.ts";

const columns = (k: Kit, xs: number[], zs: number[], h: number, y: number) =>
  xs.forEach((x) => zs.forEach((z) => k.box(0.16, h, 0.16, "dark", x, y, z)));

export const villaModels: Record<string, (k: Kit) => void> = {
  Tropis(k) {
    k.land();
    k.box(5.6, 0.3, 4, "stone", -1, 0, -1.7);
    k.box(4.4, 1.5, 2.8, "cream", -1, 0.3, -2);
    k.pane(1.9, 1.15, -1.9, 0.35, -0.58);
    k.pane(1.3, 1.15, 0.3, 0.35, -0.58);
    k.pane(1.6, 0.9, 1.22, 0.55, -2, 1);
    columns(k, [-3.6, -1, 1.6], [0.1], 1.55, 0.3);
    k.hip(6.6, 0.9, 5, 0.62, "thatch", -1, 1.8, -1.75);
    k.hip(4.1, 1.3, 3.1, 0.12, "thatch", -1, 2.7, -1.75);
    k.box(2.6, 0.12, 2.1, "wood", 3.6, 0, -2.4);
    columns(k, [2.6, 4.6], [-3.2, -1.6], 1.4, 0.1);
    k.hip(2.9, 1.1, 2.5, 0.05, "thatch", 3.6, 1.5, -2.4);
    k.lantern(3.6, 1.2, -2.4);
    k.box(6.4, 0.1, 3.6, "wood", -0.6, 0, 2.3);
    k.pool(4.6, 2, -0.8, 2.3);
    k.lounger(2.9, 1.7, 0.2);
    k.lounger(3.6, 1.9, 0.2);
    k.palm(-4.5, 1.3, 3.3, -0.6);
    k.palm(4.4, 0.6, 3.7, 0.7);
    k.palm(-4.4, -3.3, 4, 0.5);
    k.bush(-4.3, 3.2); k.bush(4.1, 3.3, 0.45); k.bush(1.9, -3.6); k.rock(3.1, 3.6, 0.35);
  },
  "Tepi pantai"(k) {
    k.slab(11, 9, 0.7, "sand", -1.1);
    k.slab(9.6, 7.6, 0.4, "rock", -1.5);
    k.slab(10.9, 4.9, 0.42, "sand", -0.42, 0, -2);
    k.water(10.4, 4.6, 0, -0.3, 2.1);
    k.box(5.6, 0.16, 4.4, "wood", 0.4, 0.7, -0.9);
    for (const x of [-2.1, 0.4, 2.9]) for (const z of [-2.7, -0.8, 1.1]) k.box(0.18, 1.5, 0.18, "dark", x, -0.8, z);
    k.box(3.9, 1.5, 2.6, "white", 0.4, 0.86, -1.6);
    k.pane(2.9, 1.15, 0.4, 0.9, -0.28);
    k.pane(1.5, 0.8, 2.37, 1.15, -1.6, 1);
    k.pane(1.5, 0.8, -1.57, 1.15, -1.6, -1);
    k.gable(5, 1.5, 3.7, "thatch", 0.4, 2.3, -1.4);
    for (const x of [-2.3, 3.1]) k.box(0.07, 0.5, 4.3, "white", x, 0.86, -0.9);
    k.box(1.1, 0.12, 3, "wood", 0.4, 0.45, 2.7);
    for (const z of [2, 3.9]) for (const x of [-0.05, 0.85]) k.box(0.14, 1.4, 0.14, "dark", x, -0.7, z);
    k.lantern(0.95, 0.75, 4); k.lantern(-0.15, 0.75, 4);
    const boat = k.put(new T.SphereGeometry(0.5, 10, 6, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2).scale(0.6, 0.6, 1.7), "red", 3.2, 0, 2.8);
    boat.rotation.y = 0.5;
    k.umbrella(-3.7, -0.7); k.lounger(-3.1, -0.9, 0.3); k.lounger(-4.3, -1, 0.3);
    k.palm(-4.3, -3.1, 3.6, 0.8); k.palm(4.4, -2.9, 4.1, -0.7); k.palm(4.6, -1, 2.9, 0.5);
    k.rock(4.7, 0.3, 0.5); k.rock(-4.8, 0.5, 0.45); k.bush(-2.8, -3.8);
  },
  Modern(k) {
    k.land();
    k.box(8.6, 0.12, 7, "stone", 0, 0, 0);
    k.box(5.4, 1.6, 3, "white", -1, 0.12, -1.9);
    k.pane(4.4, 1.3, -1, 0.17, -0.38);
    k.box(1.3, 1.6, 3.2, "wood", 2.4, 0.12, -1.9);
    k.box(4.7, 0.16, 4.5, "charcoal", 1.2, 1.72, -1.4);
    k.box(4.5, 1.5, 4.2, "white", 1.2, 1.88, -1.4);
    k.box(4.7, 0.14, 4.6, "white", 1.2, 3.38, -1.3);
    k.pane(3.5, 1.15, 1.2, 2.05, 0.72);
    k.pane(2.4, 1.15, 3.47, 2.05, -1.4, 1);
    k.box(3, 0.1, 3.2, "wood", -2.5, 1.72, -1.9);
    k.box(3, 0.45, 0.05, "glow", -2.5, 1.82, -0.35).userData.action = "light";
    k.box(0.14, 1.75, 0.14, "charcoal", 3.3, 0.12, 0.7);
    k.pool(5.6, 1.9, -0.4, 2.2);
    k.lounger(3.3, 1.9, -0.4); k.lounger(3.3, 2.8, -0.4);
    k.umbrella(4.1, 2.4, "white");
    k.palm(-4.4, 0.6, 3.6, -0.4); k.palm(4.6, -3.3, 4.2, 0.4);
    k.bush(-4.6, 3.1); k.bush(-4.5, -2.4, 0.5); k.bush(4.7, 0.4, 0.35); k.bush(-2.7, -3.9);
  },
  Pegunungan(k) {
    k.land();
    k.put(new T.ConeGeometry(2.6, 3.9, 7), "rock", -3, 1.7, -3).rotation.y = 0.4;
    k.put(new T.ConeGeometry(0.95, 1.4, 7), "white", -3, 3.02, -3).rotation.y = 0.4;
    k.put(new T.ConeGeometry(1.9, 2.6, 6), "rock", -0.6, 1.2, -3.7);
    k.box(4.6, 0.3, 4.8, "wood", 1, 0, -0.2);
    k.gable(4.1, 4, 3.5, "slate", 1, 0.3, -0.9);
    k.gable(3.3, 3.2, 0.12, "wood", 1, 0.32, 0.86);
    const front = k.gable(2.6, 2.5, 0.12, "glow", 1, 0.38, 0.93);
    front.userData.action = "light";
    k.box(0.09, 2.5, 0.12, "dark", 1, 0.32, 1); k.box(2.1, 0.09, 0.12, "dark", 1, 1, 1);
    k.box(0.4, 1.4, 0.4, "stone", 2, 2.4, -1.7);
    k.lounger(0, 1.7, 0); k.lounger(2, 1.7, 0);
    k.put(new T.ConeGeometry(0.28, 0.75, 6), "fire", -2.2, 0.4, 2.2).userData.action = "light";
    for (let i = 0; i < 7; i++) k.put(new T.DodecahedronGeometry(0.16), "stone", -2.2 + Math.cos(i * 0.9) * 0.55, 0.08, 2.2 + Math.sin(i * 0.9) * 0.55);
    k.box(1.2, 0.2, 0.25, "dark", -2.2, 0.05, 3.3); k.box(0.25, 0.2, 1.2, "dark", -3.4, 0.05, 2.2);
    k.pine(4.4, -3, 1.25); k.pine(4.5, -0.6); k.pine(4.3, 2.4, 0.85); k.pine(-4.6, 0.1, 1.1); k.pine(3, -3.6, 0.95); k.pine(-4.4, 3.4, 0.75);
    k.rock(3.2, 3.4, 0.4); k.rock(-0.6, 3.7, 0.3);
  },
  Keluarga(k) {
    k.land();
    k.box(6.2, 1.5, 2.6, "white", -0.6, 0, -2.3);
    k.gable(3.2, 1.2, 6.8, "tile", -0.6, 1.5, -2.3).rotation.y = Math.PI / 2;
    k.box(2.7, 2.2, 3.7, "cream", -2.8, 0, -1.8);
    k.gable(3.3, 1.4, 4.2, "tile", -2.8, 2.2, -1.8);
    k.pane(1.5, 0.8, -2.8, 1.25, 0.08); k.pane(1.7, 0.85, -2.8, 0.15, 0.08);
    k.pane(1.3, 0.9, -0.4, 0.35, -0.97); k.pane(1.3, 0.9, 1.6, 0.35, -0.97);
    k.box(4, 0.12, 1.2, "wood", 0.6, 0, -0.4);
    k.box(2.1, 1.3, 2.4, "white", 3.7, 0, -2.4); k.hip(2.6, 0.8, 2.9, 0.1, "tile", 3.7, 1.3, -2.4);
    k.box(1.5, 0.95, 0.08, "slate", 3.7, 0, -1.18);
    k.box(1.7, 0.05, 5, "stone", 3.9, 0, 1.9);
    k.box(0.95, 0.35, 1.9, "red", 3.9, 0.2, 1.1); k.box(0.85, 0.32, 1, "charcoal", 3.9, 0.55, 1);
    for (const x of [3.45, 4.35]) for (const z of [0.5, 1.7]) k.put(new T.CylinderGeometry(0.2, 0.2, 0.12, 10).rotateZ(Math.PI / 2), "charcoal", x, 0.2, z);
    k.pool(4, 1.9, -0.7, 2.4);
    k.umbrella(-3.6, 1.9); k.lounger(-3.7, 2.7, 0.5); k.lounger(2, 1.7, -0.3);
    k.palm(-4.7, 0.9, 3.2, -0.3); k.palm(2.2, -3.7, 3.8, 0.4);
    k.bush(-4.5, 3.6); k.bush(2.4, 3.6); k.bush(1, -0.1, 0.25); k.bush(-4.8, -3.4, 0.5);
  },
  Tradisional(k) {
    k.land();
    k.box(7.4, 0.25, 5.8, "stone", 0, 0, -1); k.box(6.7, 0.2, 5.1, "tile", 0, 0.25, -1);
    k.box(4.2, 1.6, 2.3, "wood", 0, 0.45, -1.9);
    for (const x of [-1.4, 1.4]) k.pane(0.9, 1, x, 0.75, -0.73);
    k.pane(0.9, 1.35, 0, 0.45, -0.73);
    columns(k, [-3, -1, 1, 3], [1.2], 1.6, 0.45); columns(k, [-3, 3], [-3.2, -1], 1.6, 0.45);
    k.hip(7.6, 0.75, 6, 0.62, "tile", 0, 2.05, -1);
    k.hip(4.7, 1.7, 3.7, 0.42, "tile", 0, 2.8, -1);
    k.box(2.3, 0.14, 0.22, "dark", 0, 4.45, -1); k.box(2, 0.2, 1.6, "tile", 0, 4.36, -1);
    for (const x of [-2, 0, 2]) k.lantern(x, 1.75, 1.2);
    k.box(1.8, 0.14, 0.6, "stone", 0, 0, 2.2);
    for (let i = 0; i < 3; i++) k.box(1, 0.06, 0.4, "stone", 0, 0, 2.85 + i * 0.55);
    k.pool(2.2, 1.3, -3.1, 3); k.rock(-1.6, 3.7, 0.25);
    k.box(1.3, 0.12, 0.6, "dark", 2.9, 0.4, 2.9); k.box(0.1, 0.4, 0.5, "dark", 2.4, 0, 2.9); k.box(0.1, 0.4, 0.5, "dark", 3.4, 0, 2.9);
    k.palm(4.6, 1.6, 3.5, 0.5); k.palm(-4.7, 0.4, 3.9, -0.4); k.palm(4.6, -3.6, 4.3, 0.3);
    k.bush(-4.6, -3.5, 0.55); k.bush(4.4, 3.5); k.bush(-4.6, 1.6, 0.35);
  },
};

export function buildVilla(type: string) {
  const kit = createKit();
  (villaModels[type] ?? villaModels.Modern)(kit);
  return kit;
}
