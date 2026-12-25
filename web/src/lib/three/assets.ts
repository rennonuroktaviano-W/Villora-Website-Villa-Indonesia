import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

/** Pemuat berkas 3D. Tiap berkas hanya diunduh sekali per adegan. */
export function createAssets(sharpness: number) {
  const kept = new Map<string, Promise<unknown>>();
  const textures = new T.TextureLoader();
  const models = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const once = <V>(key: string, load: () => Promise<V>) => {
    if (!kept.has(key)) kept.set(key, load());
    return kept.get(key) as Promise<V>;
  };
  return {
    texture: (path: string, { color = false, repeat = true, flip = true } = {}) => once(path, async () => {
      const t = await textures.loadAsync(`/3d/${path}`);
      if (color) t.colorSpace = T.SRGBColorSpace;
      if (repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = sharpness; }
      t.flipY = flip;
      return t;
    }),
    light: (path: string) => once(path, async () => {
      const t = await textures.loadAsync(`/3d/${path}`);
      t.flipY = false; t.channel = 1; t.generateMipmaps = false; t.minFilter = T.LinearFilter;
      return t;
    }),
    sky: (path: string) => once(path, async () => {
      const t = await new HDRLoader().loadAsync(`/3d/${path}`);
      t.mapping = T.EquirectangularReflectionMapping;
      return t;
    }),
    model: (id: string) => once(id, async () => (await models.loadAsync(`/3d/benda/${id}.glb`)).scene),
    json: <V>(path: string) => once(path, async () => (await fetch(`/3d/${path}`)).json() as Promise<V>),
    async dispose() {
      for (const value of await Promise.allSettled(kept.values())) if (value.status === "fulfilled" && value.value instanceof T.Texture) value.value.dispose();
    },
  };
}
export type Assets = ReturnType<typeof createAssets>;
