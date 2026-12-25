import * as T from "three";
import { createAssets } from "./assets";
import { buildGeometry, type Kit, type Plant } from "./kit";
import { LIGHT_RANGE, skies, skyTurn, surfaces, villaFile, type DayTime } from "./materials";
import { buildVilla, type Setting } from "./models";
import { dice, noise, palm, pine, ridge, terrain, tuft } from "./nature";
import { createStage, disposeTree, type StageOptions } from "./stage";
import { createWater, type Water } from "./water";

export type { DayTime };
type Options = {
  type: string; time: DayTime; lamp: boolean;
  offset?: StageOptions["offset"]; fitWidth?: StageOptions["fitWidth"]; onLamp: () => void; onError: () => void;
};
type Probes = { items: number[][]; plants: number[][] };
const TIMES: DayTime[] = ["pagi", "sore", "malam"];
const LAMP = new T.Vector3(1.25, 0.88, 0.5);

export function mountVillaScene(host: HTMLElement, options: Options) {
  const stage = createStage(host, {
    camera: [0, 4.1, 31], target: [0, 2.8, -1.5], fov: 34, fitWidth: options.fitWidth ?? (() => 21), yaw: 0.36, yawLimit: 0.85, offset: options.offset,
  });
  const { scene, root, camera, renderer, calm, canvas } = stage;
  const small = Math.min(innerWidth, innerHeight) < 600;
  const assets = createAssets(small ? 2 : 6);
  renderer.shadowMap.autoUpdate = false;
  canvas.style.transition = "opacity .5s";
  canvas.style.opacity = "0";
  root.visible = false;
  let disposed = false;

  const shared = {
    lightNext: { value: null as T.Texture | null }, lightLamp: { value: null as T.Texture | null }, blend: { value: 0 },
    lamp: { value: new T.Vector3() }, skyPower: { value: 1 }, wind: { value: 0 }, gust: { value: new T.Vector3() },
  };

  // Matahari atau bulan
  const sun = new T.DirectionalLight();
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
  sun.shadow.normalBias = 0.05;
  sun.shadow.bias = -0.0004;
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 20, bottom: -20, near: 1, far: 140 });
  sun.layers.enableAll();
  scene.add(sun, sun.target);

  // Kubah langit dari foto. Lapisan 1 dipakai pantulan air, jadi terangnya disesuaikan.
  const dome = (layer: number) => {
    const material = new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, toneMapped: false,
      uniforms: { now: { value: null }, next: { value: null }, turnNow: { value: 0 }, turnNext: { value: 0 }, blend: { value: 0 }, gain: { value: 1 }, haze: { value: new T.Color() } },
      vertexShader: "varying vec3 vDir; void main() { vDir = position; gl_Position = (projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0)).xyww; }",
      fragmentShader: /* glsl */ `
        uniform sampler2D now; uniform sampler2D next; uniform float turnNow; uniform float turnNext; uniform float blend; uniform float gain; uniform vec3 haze; varying vec3 vDir;
        vec3 look(sampler2D map, vec3 d, float turn) {
          float u = (atan(d.z, d.x) + turn) / 6.2831853 + 0.5, v = acos(clamp(d.y, -1.0, 1.0)) / 3.14159265;
          return textureLod(map, vec2(fract(u), 1.0 - min(v / 0.52, 0.965)), 0.0).rgb;
        }
        void main() {
          vec3 d = normalize(vDir);
          vec3 c = mix(look(now, d, turnNow), look(next, d, turnNext), blend) * gain;
          gl_FragColor = vec4(mix(haze * gain, c, smoothstep(-0.02, 0.05, d.y)), 1.0);
          #include <colorspace_fragment>
        }`,
    });
    const mesh = new T.Mesh(new T.SphereGeometry(800, 48, 24), material);
    mesh.frustumCulled = false;
    // Digambar paling akhir, jadi hanya bagian yang tidak tertutup yang dihitung.
    mesh.renderOrder = 9;
    mesh.layers.set(layer);
    scene.add(mesh);
    return material.uniforms;
  };
  const domes = [dome(0), dome(1)];

  /** Menyambungkan bahan ke peta cahaya, ke nilai cahaya per benda, atau ke angin. */
  function lit(material: T.MeshStandardMaterial, mode: "map" | "probe" | "plant", { probe, sway = 0, matte = mode === "plant", patchy = false }: { patchy?: boolean; probe?: { value: T.Vector3 }; sway?: number; matte?: boolean } = {}) {
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, shared, { probe: probe ?? { value: new T.Vector3() } });
      let light = T.ShaderChunk.lights_fragment_maps.replace("irradiance += getIBLIrradiance( geometryNormal );", {
        map: "",
        probe: "irradiance += probe * (0.8 + 0.35 * dot(geometryNormal, (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz)); float seen = clamp(dot(probe, vec3(0.45)) / skyPower, 0.0, 1.0);",
        plant: "irradiance += vProbe * (0.85 + 0.4 * dot(geometryNormal, (viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz)); float seen = 0.55;",
      }[mode]);
      if (mode === "map") {
        light = light.replace("vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;", /* glsl */ `
          vec3 lightNow = lightMapTexel.rgb * lightMapTexel.rgb, lightThen = texture2D(lightNext, vLightMapUv).rgb;
          float bulbs = texture2D(lightLamp, vLightMapUv).r;
          vec3 dayLight = mix(lightNow, lightThen * lightThen, blend) * ${LIGHT_RANGE.toFixed(1)};
          vec3 lightMapIrradiance = dayLight + bulbs * bulbs * ${LIGHT_RANGE.toFixed(1)} * lamp;
          float seen = clamp(dot(dayLight, vec3(0.45)) / skyPower, 0.0, 1.0);`);
      }
      if (patchy) shader.fragmentShader = shader.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
          vec3 spots = texture2D(map, vMapUv * 0.083).rgb; diffuseColor.rgb *= 0.45 + 5.2 * dot(spots, vec3(0.33)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.ggb * vec3(1.05, 0.92, 0.9), 0.4 * smoothstep(0.09, 0.2, spots.r));`);
      light = light.replace("radiance += iblRadiance;", "radiance += iblRadiance * seen;");
      // Permukaan kasar tidak perlu pantulan langit yang mahal dihitung.
      if (matte) light = light.replace("vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );", "vec3 iblRadiance = vec3(skyPower * 0.8);");
      if (mode === "plant") shader.fragmentShader = shader.fragmentShader.replace("#include <normal_fragment_begin>", T.ShaderChunk.normal_fragment_begin.replace("gl_FrontFacing ? 1.0 : - 1.0", "1.0"));
      shader.fragmentShader = shader.fragmentShader.replace("#include <lights_fragment_maps>", light)
        .replace("#include <common>", `#include <common>
          uniform sampler2D lightNext; uniform sampler2D lightLamp; uniform float blend; uniform vec3 lamp; uniform float skyPower; uniform vec3 probe; varying vec3 vProbe;`);
      shader.vertexShader = shader.vertexShader.replace("#include <common>", `#include <common>
          uniform float wind; uniform vec3 gust; varying vec3 vProbe; ${mode === "plant" ? "attribute vec3 aProbe;" : ""}`)
        .replace("#include <begin_vertex>", `#include <begin_vertex>
          ${mode === "plant" ? "vProbe = aProbe;" : "vProbe = vec3(0.0);"}
          #ifdef USE_INSTANCING
          vec3 root = instanceMatrix[3].xyz;
          float near = gust.z * exp(-distance(root.xz, gust.xy) * 0.35);
          float bend = position.y * position.y * ${sway.toFixed(5)};
          transformed.x += bend * (sin(wind * 1.1 + root.x) * 0.5 + sin(wind * 7.0) * near * 2.5) + ${sway > 0 ? "sin(wind * 2.6 + position.x * 3.0 + root.z) * length(position.xz) * 0.006" : "0.0"};
          transformed.z += bend * cos(wind * 0.9 + root.z) * 0.4;
          #endif`);
    };
    material.customProgramCacheKey = () => `${mode}${sway}${matte}${patchy}`;
    return material;
  }

  async function surface(name: string) {
    const s = surfaces[name];
    const [map, normalMap, arm] = s.tex ? await Promise.all([
      assets.texture(`tekstur/${s.tex}-warna.webp`, { color: true }), assets.texture(`tekstur/${s.tex}-normal.webp`), assets.texture(`tekstur/${s.tex}-arm.webp`),
    ]) : [null, null, null];
    const m = new T.MeshStandardMaterial({ map, normalMap, aoMap: arm, roughnessMap: s.rough === undefined ? arm : null, roughness: s.rough ?? 1, metalness: s.metal ?? 0 });
    m.color.setRGB(...s.tint);
    m.normalScale.setScalar(s.bump ?? 1);
    return m;
  }

  type Lantern = { material: T.MeshStandardMaterial | T.SpriteMaterial | T.ShaderMaterial; power: number };
  type Built = {
    group: T.Group; targets: T.Group; kit: Kit; setting: Setting; probes: Probes; materials: T.MeshStandardMaterial[]; waters: Water[]; lanterns: Lantern[];
    ridges: { material: T.ShaderMaterial; far: number }[]; itemProbes: { value: T.Vector3 }[]; plantProbes: { attribute: T.InstancedBufferAttribute; index: number[] }[]; lights: Record<DayTime | "lampu", T.Texture>;
  };
  let built: Built | null = null;

  function glow() {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d")!;
    const f = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    f.addColorStop(0, "rgba(255,226,170,1)"); f.addColorStop(0.18, "rgba(255,190,110,.42)"); f.addColorStop(0.5, "rgba(255,160,70,.1)"); f.addColorStop(1, "rgba(255,150,60,0)");
    g.fillStyle = f; g.fillRect(0, 0, 64, 64);
    return new T.CanvasTexture(c);
  }
  const glowMap = glow();

  async function build(type: string): Promise<Built> {
    const { kit, setting } = buildVilla(type);
    const file = villaFile(type);
    const group = new T.Group(), targets = new T.Group();
    const materials: T.MeshStandardMaterial[] = [], lanterns: Lantern[] = [], waters: Water[] = [];
    const itemProbes: Built["itemProbes"] = [], plantProbes: Built["plantProbes"] = [];
    const geometries = buildGeometry(kit);
    const [probes, lampMap, ...maps] = await Promise.all([
      assets.json<Probes>(`cahaya/${file}.json`), assets.light(`cahaya/${file}-lampu.webp`), ...TIMES.map((t) => assets.light(`cahaya/${file}-${t}.webp`)),
    ]);
    const lights = { ...Object.fromEntries(TIMES.map((t, i) => [t, maps[i]])), lampu: lampMap } as Built["lights"];
    lampMap.channel = 0;

    // Bangunan
    await Promise.all([...geometries].map(async ([name, geometry]) => {
      const m = lit(await surface(name), "map", { matte: !surfaces[name].gloss, patchy: name === "rumput" });
      if (name === "lampu") { m.emissive.setRGB(1, 0.66, 0.32); lanterns.push({ material: m, power: 3.2 }); }
      materials.push(m);
      const mesh = new T.Mesh(geometry, m);
      mesh.castShadow = name !== "rumput" && name !== "kolam" && name !== "lampu";
      mesh.receiveShadow = true;
      mesh.layers.enable(1);
      if (name === "rumput") mesh.renderOrder = 5;
      group.add(mesh);
      const area = new T.Mesh(geometry);
      // Teras tidak dihitung sebagai rumah, supaya klik di pinggir kolam tidak mematikan lampu.
      area.userData.action = /rumput|kolam|batuKapur|batuGelap|granit|jati/.test(name) ? "tanah" : "rumah";
      targets.add(area);
    }));

    // Kaca
    const panes: number[] = [], facing: number[] = [];
    for (const g of kit.glass) for (let i = 1; i < g.points.length - 1; i++) for (const p of [g.points[0], g.points[i], g.points[i + 1]]) { panes.push(p.x, p.y, p.z); facing.push(g.normal.x, g.normal.y, g.normal.z); }
    if (panes.length) {
      const geometry = new T.BufferGeometry();
      geometry.setAttribute("position", new T.Float32BufferAttribute(panes, 3));
      geometry.setAttribute("normal", new T.Float32BufferAttribute(facing, 3));
      const m = new T.MeshStandardMaterial({ color: "#05080a", roughness: 0.03, side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
      m.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace("#include <opaque_fragment>", `
          float edge = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 4.0);
          diffuseColor.a = 0.1 + 0.6 * edge;
          #include <opaque_fragment>`);
      };
      const mesh = new T.Mesh(geometry, m);
      mesh.layers.enable(1);
      group.add(mesh);
    }

    // Air
    for (const { rect, y } of kit.pools) {
      const water = createWater(rect, y, { deep: "#0a6f80", shallow: "#2aa7b0", body: 0.22, wave: 0.02, far: 400, width: small ? 384 : 720 }, camera);
      waters.push(water);
    }
    if (setting === "laut") waters.push(createWater([-900, -900, 900, 900], -0.35, { deep: "#04283c", shallow: "#0b7f86", body: 0.9, wave: 0.085, far: 95, width: small ? 384 : 640 }, camera));
    waters.forEach((w, i) => {
      group.add(w.mesh);
      const area = new T.Mesh(w.mesh.geometry);
      area.position.copy(w.mesh.position); area.rotation.copy(w.mesh.rotation);
      area.userData = { action: "air", index: i };
      targets.add(area);
    });

    // Perabot
    await Promise.all(kit.items.map(async ({ id, at, turn, size }, i) => {
      const object = (await assets.model(id)).clone(true);
      const probe = (itemProbes[i] = { value: new T.Vector3() });
      object.position.set(...at); object.rotation.y = turn; object.scale.setScalar(size);
      object.traverse((o) => {
        if (!(o instanceof T.Mesh)) return;
        const m = (o.material as T.MeshStandardMaterial).clone();
        if (m.transparent) { m.opacity = 0.25; m.depthWrite = false; }
        o.material = lit(m, "probe", { probe, matte: /rock|fire|sofa/.test(id) });
        o.castShadow = !m.transparent; o.receiveShadow = true;
      });
      group.add(object);
      if (id === "wooden_lantern_01") {
        const flame = new T.MeshStandardMaterial({ color: "#000", emissive: "#ffb257" });
        lanterns.push({ material: flame, power: 7 });
        const candle = new T.Mesh(new T.SphereGeometry(0.035, 8, 8), flame);
        candle.position.set(at[0], at[1] + 0.2, at[2]);
        const light = new T.SpriteMaterial({ map: glowMap, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, transparent: true });
        lanterns.push({ material: light, power: 0.5 });
        const halo = new T.Sprite(light);
        halo.position.copy(candle.position); halo.scale.setScalar(1.3);
        group.add(candle, halo);
      }
    }));
    for (const [x, y, z] of kit.fires) {
      const material = new T.ShaderMaterial({
        transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { wind: shared.wind, gain: { value: 1 } },
        vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: `uniform float wind; uniform float gain; varying vec2 vUv;
          float n(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3.0 - 2.0 * f); vec4 h = fract(sin(vec4(0, 1, 57, 58) + dot(i, vec2(1, 57))) * 43758.5); return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y); }
          void main() { vec2 p = vUv * 2.0 - vec2(1.0, 0.0); float w = n(vec2(vUv.x * 4.0, vUv.y * 3.0 - wind * 2.6)) * 0.6 + n(vec2(vUv.x * 9.0, vUv.y * 6.0 - wind * 4.5)) * 0.35;
            float f = smoothstep(0.0, 0.55, w + 0.55 - abs(p.x) * (1.0 + p.y * 1.1) - p.y * 0.75) * smoothstep(0.0, 0.12, vUv.y);
            gl_FragColor = vec4(mix(vec3(1.0, 0.2, 0.02), vec3(1.0, 0.75, 0.3), f * (1.2 - vUv.y)) * f * gain, f); }`,
      });
      for (const turn of [0, 1.05, 2.1]) {
        const flame = new T.Mesh(new T.PlaneGeometry(0.95, 1.35).translate(0, 0.62, 0), material);
        flame.position.set(x, y, z); flame.rotation.y = turn;
        flame.userData.fire = true;
        group.add(flame);
      }
    }

    await plants(kit, setting, group, targets, plantProbes, probes);
    const ridges = await surroundings(kit, setting, group);
    return { group, targets, kit, setting, probes, materials, waters, lanterns, ridges, itemProbes, plantProbes, lights };
  }

  async function plants(kit: Kit, setting: Setting, group: T.Group, targets: T.Group, plantProbes: Built["plantProbes"], probes: Probes) {
    const [barkMap, barkNormal, twig] = await Promise.all([assets.texture("tekstur/palm_bark-warna.webp", { color: true }), assets.texture("tekstur/palm_bark-normal.webp"), assets.texture("tekstur/ranting.webp", { color: true, repeat: false })]);
    // Tanaman latar mengisi bagian belakang dan samping taman.
    const all: (Plant & { probe: number })[] = kit.plants.map((p, i) => ({ ...p, probe: i }));
    const r = dice(11);
    const open = probes.plants.length;
    if (setting !== "laut") {
      const kind = setting === "taman" ? "palem-jauh" : "cemara";
      for (let i = 0; i < (small ? 14 : 34); i++) {
        const a = -Math.PI * (0.02 + 0.96 * ((i + r()) / (small ? 14 : 34))), d = 21 + r() * 9;
        const x = Math.cos(a) * d * 1.1, z = Math.sin(a) * d * 0.9;
        all.push({ kind: setting === "taman" ? "shrub_04" : "fern_02", x, y: ground(setting, x, z) - 0.1, z, size: (setting === "taman" ? 9 : 4) + r() * 4, turn: r() * 6.3, probe: open });
      }
      for (let i = 0; i < (small ? 40 : 66); i++) {
        const a = -Math.PI * (0.04 + 0.92 * ((i + r()) / (small ? 40 : 66))), d = 25 + r() * 34 + Math.abs(Math.cos(a)) * 6;
        const x = Math.cos(a) * d, z = Math.sin(a) * d * 0.95;
        all.push({ kind, x, y: ground(setting, x, z) - 0.1, z, size: 0.9 + r() * 0.75, turn: r() * 6.3, probe: open });
      }
    }
    const kinds = Map.groupBy(all, (p) => p.kind);
    const matrix = new T.Matrix4(), turn = new T.Quaternion(), up = new T.Vector3(0, 1, 0);
    const add = (geometry: T.BufferGeometry, material: T.Material, list: typeof all, near: boolean, base?: T.Matrix4) => {
      const own = geometry.clone();
      const attribute = new T.InstancedBufferAttribute(new Float32Array(list.length * 3), 3);
      own.setAttribute("aProbe", attribute);
      plantProbes.push({ attribute, index: list.map((p) => p.probe) });
      const mesh = new T.InstancedMesh(own, material, list.length);
      list.forEach((p, i) => {
        matrix.compose(new T.Vector3(p.x, p.y, p.z), turn.setFromAxisAngle(up, p.turn), new T.Vector3(p.size, p.size, p.size));
        if (base) matrix.multiply(base);
        mesh.setMatrixAt(i, matrix);
      });
      mesh.castShadow = near; mesh.receiveShadow = true; mesh.frustumCulled = false;
      if (/palem|cemara/.test(list[0].kind)) mesh.layers.enable(1);
      group.add(mesh);
    };
    await Promise.all([...kinds].map(async ([kind, list]) => {
      if (/palem|cemara/.test(kind)) {
        const isPalm = kind.startsWith("palem");
        const bark = lit(new T.MeshStandardMaterial({ map: barkMap, normalMap: barkNormal, roughness: 1, color: isPalm ? "#d8cfc0" : "#8d6f58" }), "plant", { sway: 0.0022 });
        const leaf = lit(new T.MeshStandardMaterial(isPalm
          ? { vertexColors: true, side: T.DoubleSide, roughness: 0.55 }
          : { vertexColors: true, side: T.DoubleSide, roughness: 0.9, map: twig, alphaTest: 0.35 }), "plant", { sway: 0.0022 });
        for (let v = 0; v < 3; v++) {
          const part = list.filter((_, i) => i % 3 === v);
          if (!part.length) continue;
          const tree = isPalm ? palm(v + 3, kind === "palem") : pine(v + 3);
          const near = kind === "palem" || part.some((p) => p.probe !== open);
          add(tree.wood, bark, part, near); add(tree.leaves, leaf, part, near);
          for (const p of part) {
            if (p.probe === open) continue;
            const area = new T.Mesh(new T.CylinderGeometry(1.7 * p.size, 0.5 * p.size, tree.height * 1.15 * p.size, 7));
            area.position.set(p.x + (isPalm ? 0.4 : 0), p.y + tree.height * 0.58 * p.size, p.z);
            area.userData.action = "pohon";
            targets.add(area);
          }
          tree.wood.dispose(); tree.leaves.dispose();
        }
        return;
      }
      const source = await assets.model(kind);
      source.updateMatrixWorld(true);
      source.traverse((o) => {
        if (!(o instanceof T.Mesh)) return;
        const m = (o.material as T.MeshStandardMaterial).clone();
        m.side = T.DoubleSide; m.alphaTest = 0.4; m.transparent = false;
        add(o.geometry, lit(m, "plant", { sway: 0.02 }), list, true, o.matrixWorld);
      });
    }));

    // Rumput
    if (setting === "laut") return;
    const blades = small ? 5000 : 15000, spots: [number, number][] = [];
    for (let i = 0; i < blades * 3 && spots.length < blades; i++) {
      const x = (r() - 0.5) * 46, z = 18 - r() ** 1.3 * 34;
      if (!kit.paved.some(([a, b, c, d]) => x > a - 0.06 && x < c + 0.06 && z > b - 0.06 && z < d + 0.06)) spots.push([x, z]);
    }
    const grass = lit(new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, roughness: 0.8 }), "plant", { sway: 0.4 });
    const own = tuft();
    const attribute = new T.InstancedBufferAttribute(new Float32Array(spots.length * 3), 3);
    own.setAttribute("aProbe", attribute);
    plantProbes.push({ attribute, index: spots.map(() => open) });
    const lawn = new T.InstancedMesh(own, grass, spots.length);
    const c = new T.Color();
    spots.forEach(([x, z], i) => {
      const s = 0.7 + r() * 0.8;
      lawn.setMatrixAt(i, matrix.compose(new T.Vector3(x, 0, z), turn.setFromAxisAngle(up, r() * 6.3), new T.Vector3(s, s, s)));
      lawn.setColorAt(i, c.setRGB(0.085 + r() * 0.06, 0.15 + r() * 0.07, 0.035 + r() * 0.025));
    });
    lawn.receiveShadow = true; lawn.frustumCulled = false;
    group.add(lawn);
  }

  /** Tinggi tanah di sekitar villa. */
  function ground(setting: Setting, x: number, z: number) {
    if (setting === "laut") {
      const d = Math.hypot((x + 23) / 15, (z + 15) / 9);
      return Math.max(-4, 1.1 - d * 1.35 + noise(x * 0.3 + z * 0.2, 4) * 0.35);
    }
    const out = Math.max(0, Math.max(Math.abs(x) - 23, Math.abs(z) - 17));
    const wave = noise(x * 0.05 + 9, 2) * noise(z * 0.06 + 4, 7);
    return -0.03 + Math.min(1, out / 14) * (setting === "gunung" ? wave * 11 - 2 - Math.max(0, z) * 0.06 : wave * 3 - 0.6);
  }

  async function surroundings(kit: Kit, setting: Setting, group: T.Group) {
    const sand = setting === "laut";
    const material = await surface(sand ? "pasir" : "rumput");
    const height = (x: number, z: number) => {
      const h = ground(setting, x, z);
      return !sand && Math.abs(x) < 23.6 && Math.abs(z) < 17.6 ? -3 : h;
    };
    const mesh = new T.Mesh(terrain(sand ? 140 : 420, sand ? 80 : 100, height, surfaces[sand ? "pasir" : "rumput"].tile), material);
    mesh.receiveShadow = true;
    mesh.renderOrder = 6;
    group.add(mesh);
    // Tanah luar memakai cahaya langit terbuka.
    const probe = { value: new T.Vector3() };
    lit(material, "probe", { probe, matte: true, patchy: !sand });
    group.userData.openProbe = probe;
    const layers = setting === "gunung" ? [[300, 44, 0, 0.04, 5], [450, 96, 4, 0.14, 3], [640, 170, 14, 0.32, 0]] : sand ? [[620, 34, -6, 0.72, 1]] : [[260, 16, -2, 0.03, 5], [430, 44, 0, 0.12, 3], [640, 74, 0, 0.3, 0]];
    return layers.map(([radius, tall, base, far, trees], i) => {
      const m = new T.ShaderMaterial({
        vertexColors: true, side: T.DoubleSide, toneMapped: false, uniforms: { tone: { value: new T.Color() }, haze: { value: new T.Color() } },
        vertexShader: "varying float vUp; varying vec3 vAt; void main() { vUp = color.r; vAt = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: `uniform vec3 tone; uniform vec3 haze; varying float vUp; varying vec3 vAt;
          float n(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3.0 - 2.0 * f); vec4 h = fract(sin(vec4(0, 1, 57, 58) + dot(i, vec2(1, 57))) * 43758.5); return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y); }
          void main() { float a = atan(vAt.z, vAt.x) * 60.0; float t = n(vec2(a * 7.0, vAt.y * 0.55)) * 0.5 + n(vec2(a * 17.0, vAt.y * 1.3)) * 0.5;
            gl_FragColor = vec4(mix(haze, tone * (0.8 + 0.4 * t), smoothstep(0.0, 0.9, vUp)), 1.0);
            #include <colorspace_fragment>
          }`,
      });
      const hill = new T.Mesh(ridge(radius, tall, base, 3 + i * 5, trees), m);
      hill.renderOrder = 7;
      group.add(hill);
      return { material: m, far };
    });
  }

  // Pergantian waktu
  const generator = new T.PMREMGenerator(renderer);
  const environments = new Map<DayTime, T.Texture>();
  const photos = new Map<DayTime, T.Texture>();
  /** Belahan bawah langit diganti warna tanah, supaya kaca dan logam memantulkan taman. */
  function groundBounce(light: T.DataTexture, time: DayTime) {
    const { data, width, height } = light.image as unknown as { data: Uint16Array; width: number; height: number };
    const { sky, sunColor, sun: at } = skies[time];
    const up = at[1] / Math.hypot(...at);
    const tone = [0.13, 0.14, 0.08].map((c, i) => T.DataUtils.toHalfFloat(c * (1 + (sunColor[i] * up) / Math.PI / sky)));
    for (let i = Math.floor(height * 0.51) * width; i < width * height; i++) for (let c = 0; c < 3; c++) data[i * 4 + c] = tone[c];
    light.needsUpdate = true;
  }
  async function prepareSky(time: DayTime) {
    if (photos.has(time)) return;
    const [photo, light] = await Promise.all([assets.texture(`langit/${time}.webp`, { color: true, repeat: false }), assets.sky(`langit/${time}.hdr`)]);
    if (disposed) return;
    groundBounce(light, time);
    photo.generateMipmaps = false; photo.minFilter = T.LinearFilter; photo.wrapS = T.RepeatWrapping;
    environments.set(time, generator.fromEquirectangular(light).texture);
    photos.set(time, photo);
  }

  let time: DayTime | null = null;
  let from: DayTime = options.time;
  let wanted = options.time;
  let fade = 1;
  let lamp = options.lamp;
  let lampNow = lamp ? 1 : 0;
  const mixed = { sun: new T.Vector3(), color: new T.Vector3(), exposure: 1, photo: 1, lamp: 1, sky: 1, haze: new T.Color() };
  const temp = new T.Vector3(), tone = new T.Vector3(), tint = new T.Color(), dark = new T.Color();

  function useTime(next: DayTime) {
    from = time ?? next;
    time = next;
    fade = from === next || calm ? 1 : 0;
    renderer.shadowMap.needsUpdate = true;
    for (const d of domes) { d.now.value = photos.get(from); d.next.value = photos.get(next); d.turnNow.value = skyTurn(from); d.turnNext.value = skyTurn(next); }
    if (built) {
      built.materials.forEach((m) => { m.lightMap = built!.lights[from]; m.needsUpdate = !m.userData.ready; m.userData.ready = true; });
      shared.lightNext.value = built.lights[next];
      shared.lightLamp.value = built.lights.lampu;
    }
    apply();
  }
  function blendProbe(values: number[] | undefined, res: T.Vector3, open = 0.6) {
    const a = TIMES.indexOf(from) * 3, b = TIMES.indexOf(time!) * 3, k = smooth(fade);
    if (!values) {
      const x = skies[from], y = skies[time!];
      return res.set(x.tone[0], x.tone[1], x.tone[2]).multiplyScalar(x.sky).lerp(tone.set(...y.tone).multiplyScalar(y.sky), k).multiplyScalar(Math.PI * open);
    }
    return res.set(values[a] + (values[b] - values[a]) * k, values[a + 1] + (values[b + 1] - values[a + 1]) * k, values[a + 2] + (values[b + 2] - values[a + 2]) * k)
      .multiplyScalar(Math.PI).addScaledVector(shared.lamp.value, values[9] * Math.PI);
  }
  const smooth = (t: number) => t * t * (3 - 2 * t);
  function apply() {
    if (!time || !built) return;
    const a = skies[from], b = skies[time], k = smooth(fade);
    const m = (x: number, y: number) => x + (y - x) * k;
    mixed.sun.set(...a.sun).normalize().lerp(temp.set(...b.sun).normalize(), k).normalize();
    mixed.color.set(...a.sunColor).lerp(temp.set(...b.sunColor), k);
    mixed.exposure = m(a.exposure, b.exposure); mixed.photo = m(a.photo, b.photo); mixed.lamp = m(a.lamp, b.lamp); mixed.sky = m(a.sky, b.sky);
    mixed.haze.set(a.horizon).lerp(tint.set(b.horizon), k);
    renderer.toneMappingExposure = mixed.exposure;
    sun.position.copy(mixed.sun).multiplyScalar(70);
    sun.color.setRGB(mixed.color.x, mixed.color.y, mixed.color.z);
    sun.intensity = 1;
    scene.environment = environments.get(k < 0.5 ? from : time)!;
    scene.environmentRotation.y = skyTurn(k < 0.5 ? from : time);
    scene.environmentIntensity = mixed.sky;
    shared.blend.value = k;
    shared.skyPower.value = mixed.sky;
    shared.lamp.value.copy(LAMP).multiplyScalar(mixed.lamp * lampNow);
    domes.forEach((d, i) => { d.blend.value = k; d.gain.value = mixed.photo / (i ? mixed.exposure : 1); d.haze.value.copy(mixed.haze); });
    scene.fog = scene.fog ?? new T.Fog("#fff", 45, 420);
    (scene.fog as T.Fog).color.copy(mixed.haze);
    for (const w of built.waters) {
      const u = w.uniforms;
      u.sunDir.value.copy(mixed.sun); u.sunColor.value.copy(mixed.color); u.ambient.value.setScalar(mixed.sky); u.haze.value.copy(mixed.haze).convertLinearToSRGB();
    }
    for (const l of built.lanterns) {
      if (l.material instanceof T.SpriteMaterial) l.material.opacity = Math.min(1, l.power * mixed.lamp * lampNow);
      else if (l.material instanceof T.MeshStandardMaterial) l.material.emissiveIntensity = (l.power * lampNow * 0.45) / mixed.exposure;
    }
    built.group.children.forEach((o) => { if (o.userData.fire) ((o as T.Mesh).material as T.ShaderMaterial).uniforms.gain.value = lampNow * (time === "pagi" ? 0.6 : 1); });
    built.ridges.forEach(({ material, far }) => {
      dark.set("#4b6340").multiplyScalar(m(from === "pagi" ? 1 : from === "sore" ? 0.55 : 0.12, time === "pagi" ? 1 : time === "sore" ? 0.55 : 0.12));
      material.uniforms.tone.value.copy(dark).lerp(mixed.haze, far);
      material.uniforms.haze.value.copy(dark).lerp(mixed.haze, Math.min(1, far + 0.25));
    });
    built.itemProbes.forEach((p, i) => blendProbe(built!.probes.items[i], p.value));
    blendProbe(undefined, built.group.userData.openProbe.value, 0.87);
    built.plantProbes.forEach(({ attribute, index }) => {
      index.forEach((i, n) => { blendProbe(built!.probes.plants[i], temp); attribute.setXYZ(n, temp.x, temp.y, temp.z); });
      attribute.needsUpdate = true;
    });
  }

  let round = 0;
  async function show(type: string) {
    const mine = ++round;
    if (built) canvas.style.opacity = "0";
    const [next] = await Promise.all([build(type), prepareSky(wanted), new Promise((done) => setTimeout(done, built ? 480 : 0))]);
    if (disposed || mine !== round) { disposeTree(next.group); return; }
    if (built) { scene.remove(built.group); root.clear(); disposeTree(built.group); built.waters.forEach((w) => w.mesh.dispose()); }
    built = next;
    scene.add(next.group);
    root.add(next.targets);
    time = null;
    useTime(wanted);
    renderer.shadowMap.needsUpdate = true;
    await renderer.compileAsync(scene, camera).catch(() => undefined);
    if (disposed || mine !== round) return;
    canvas.style.opacity = "1";
    host.dataset.ready = "";
  }

  stage.onPick((hit, kind) => {
    const data = hit?.object.userData;
    canvas.style.cursor = data && data.action !== "tanah" ? "pointer" : "grab";
    if (!built || !hit) return;
    if (data?.action === "air") {
      const water = built.waters[data.index], last = water.uniforms.ripples.value;
      if (kind === "click" || last.every((r: T.Vector3) => r.z > 0.35)) water.ripple(hit.point.x, hit.point.z);
    } else if (data?.action === "pohon") shared.gust.value.set(hit.object.position.x, hit.object.position.z, Math.max(shared.gust.value.z, kind === "click" ? 1.6 : 0.5));
    else if (data?.action === "rumah" && kind === "click") options.onLamp();
  });
  stage.onFrame((dt) => {
    if (!built) return;
    const target = lamp ? 1 : 0;
    const moving = fade < 1 || Math.abs(target - lampNow) > 0.002;
    if (fade < 1) { fade = Math.min(1, fade + dt / 1.4); renderer.shadowMap.needsUpdate = true; }
    lampNow = calm ? target : lampNow + (target - lampNow) * (1 - Math.exp(-dt * 7));
    if (moving) apply();
    if (!calm) shared.wind.value += dt;
    shared.gust.value.z *= Math.exp(-dt * 1.3);
    built.waters.forEach((w) => w.step(calm ? 0 : dt));
  });

  const report = (error: unknown) => {
    if (disposed) return;
    console.warn("Adegan villa gagal dimuat:", error);
    if (!built) options.onError();
  };
  show(options.type).catch(report);
  return {
    setType(type: string) { show(type).catch(report); },
    setTime(value: DayTime) {
      wanted = value;
      prepareSky(value).then(() => { if (!disposed && built && wanted === value && time !== value) useTime(value); }).catch(report);
    },
    setLamp(value: boolean) { lamp = value; },
    dispose() {
      disposed = true;
      built?.waters.forEach((w) => w.mesh.dispose());
      generator.dispose();
      environments.forEach((t) => t.dispose());
      glowMap.dispose();
      void assets.dispose();
      stage.dispose();
    },
  };
}
