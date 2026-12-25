import * as T from "three";

const STEPS = 28;
/** Satu kanvas dipakai bergantian oleh semua kartu, jadi tidak membebani halaman. */
let shared: ReturnType<typeof create> | null = null;

function create() {
  const renderer = new T.WebGLRenderer({ antialias: false, alpha: true });
  const canvas = renderer.domElement;
  canvas.className = "photo-3d";
  canvas.setAttribute("aria-hidden", "true");
  const material = new T.ShaderMaterial({
    uniforms: { photo: { value: null }, depth: { value: null }, look: { value: new T.Vector2() }, cover: { value: new T.Vector2(1, 1) }, near: { value: 0 } },
    vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: /* glsl */ `
      uniform sampler2D photo; uniform sampler2D depth; uniform vec2 look; uniform vec2 cover; uniform float near; varying vec2 vUv;
      vec2 at(vec2 uv, float h) { return 0.5 + (uv - 0.5) * (1.0 - near * (h - 0.35)) + look * (h - 0.4); }
      void main() {
        vec2 uv = (vUv - 0.5) * cover + 0.5;
        // Sinar dari mata menembus lapisan foto sampai mengenai permukaan terdekat.
        float h = 1.0, last = 1.0, gap = 0.0, lastGap = 0.0;
        for (int i = 0; i <= ${STEPS}; i++) {
          h = 1.0 - float(i) / ${STEPS}.0;
          gap = texture2D(depth, at(uv, h)).r - h;
          if (gap >= 0.0) break;
          last = h; lastGap = gap;
        }
        float hit = mix(last, h, clamp(lastGap / min(lastGap - gap, -0.0001), 0.0, 1.0));
        gl_FragColor = texture2D(photo, at(uv, hit));
        #include <colorspace_fragment>
      }`,
  });
  const scene = new T.Scene(), camera = new T.Camera();
  scene.add(new T.Mesh(new T.PlaneGeometry(2, 2), material));
  const loader = new T.TextureLoader().setCrossOrigin("anonymous");
  const kept = new Map<string, Promise<T.Texture>>();
  const load = (url: string, color: boolean) => {
    if (!kept.has(url)) {
      const job = loader.loadAsync(url).then((t) => { if (color) t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = T.LinearFilter; return t; });
      job.catch(() => kept.delete(url));
      kept.set(url, job);
    }
    return kept.get(url)!;
  };

  let host: HTMLElement | null = null;
  const pointer = new T.Vector2(), look = material.uniforms.look.value as T.Vector2;
  let steered = false, last = 0;
  function frame(now: number) {
    const dt = Math.min((now - last) / 1000, 0.05), t = now / 1000;
    last = now;
    const drift = steered ? 0.25 : 1;
    const ease = 1 - Math.exp(-dt * 5);
    look.x += ((steered ? pointer.x * 0.08 : 0) + Math.sin(t * 0.8) * 0.03 * drift - look.x) * ease;
    look.y += ((steered ? -pointer.y * 0.055 : 0) + Math.cos(t * 0.65) * 0.014 * drift - look.y) * ease;
    material.uniforms.near.value += (0.09 - material.uniforms.near.value) * (1 - Math.exp(-dt * 1.6));
    renderer.render(scene, camera);
  }
  return {
    async show(next: HTMLElement, photoUrl: string, depthUrl: string) {
      if (host === next) return;
      host = next;
      canvas.style.opacity = "0";
      const [photo, depth] = await Promise.all([load(photoUrl, true), load(depthUrl, false)]);
      if (host !== next) return;
      const width = next.clientWidth, height = next.clientHeight, image = photo.image as HTMLImageElement;
      const box = width / height, own = image.width / image.height;
      material.uniforms.cover.value.set(Math.min(1, box / own), Math.min(1, own / box));
      material.uniforms.photo.value = photo; material.uniforms.depth.value = depth; material.uniforms.near.value = 0;
      look.set(0, 0); steered = false;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25));
      renderer.setSize(width, height, false);
      next.append(canvas);
      last = performance.now();
      frame(last);
      renderer.setAnimationLoop(frame);
      canvas.style.opacity = "1";
    },
    steer(x: number, y: number) { pointer.set(x, y); steered = true; },
    hide(from: HTMLElement) {
      if (host !== from) return;
      host = null;
      canvas.style.opacity = "0";
      setTimeout(() => { if (!host) { renderer.setAnimationLoop(null); canvas.remove(); } }, 350);
    },
  };
}
export const depthPhoto = () => (shared ??= create());
