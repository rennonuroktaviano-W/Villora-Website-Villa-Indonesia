import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import type { Rect } from "./kit";

export const RIPPLES = 5;
type Look = { deep: string; shallow: string; body: number; wave: number; far: number; width: number };

const vertexShader = /* glsl */ `
uniform mat4 textureMatrix;
varying vec4 vReflect; varying vec3 vWorld;
void main() {
  vReflect = textureMatrix * vec4(position, 1.0);
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`;
const fragmentShader = /* glsl */ `
uniform sampler2D tDiffuse; uniform vec3 color;
uniform vec3 deep; uniform vec3 shallow; uniform float body; uniform float wave; uniform float far;
uniform vec3 sunDir; uniform vec3 sunColor; uniform vec3 ambient; uniform vec3 haze; uniform float time;
uniform vec3 ripples[${RIPPLES}];
varying vec4 vReflect; varying vec3 vWorld;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float surface(vec2 p) {
  float h = noise(p * 0.9 + time * vec2(0.35, 0.22)) + 0.5 * noise(p.yx * 2.1 - time * vec2(0.4, 0.3)) + 0.22 * noise(p * 4.7 + time * vec2(-0.6, 0.7));
  h *= wave;
  for (int i = 0; i < ${RIPPLES}; i++) {
    float age = ripples[i].z;
    if (age > 3.0) continue;
    float d = distance(p, ripples[i].xy) - age * 1.5;
    h += exp(-d * d * 5.0) * cos(d * 11.0) * 0.07 * (1.0 - age / 3.0);
  }
  return h;
}
void main() {
  vec2 p = vWorld.xz;
  vec3 toEye = cameraPosition - vWorld;
  float range = length(toEye);
  vec3 view = toEye / range;
  float e = 0.03 + range * 0.0012;
  float h = surface(p);
  float calm = 1.0 / (1.0 + range * 0.02);
  vec3 n = normalize(vec3((h - surface(p + vec2(e, 0))) / e * calm, 1.0, (h - surface(p + vec2(0, e))) / e * calm));
  vec2 uv = vReflect.xy / vReflect.w + n.xz * vec2(0.35, 0.5) * calm;
  vec3 mirror = texture2D(tDiffuse, uv).rgb;
  float fresnel = 0.02 + 0.98 * pow(1.0 - max(dot(n, view), 0.0), 5.0);
  float depth = smoothstep(0.0, far, range);
  vec3 tint = mix(shallow, deep, depth) * (ambient + sunColor * max(sunDir.y, 0.0) * 0.3183);
  float glint = pow(max(dot(reflect(-sunDir, n), view), 0.0), 700.0) * 60.0;
  float cover = mix(body, 1.0, depth * step(0.5, body));
  gl_FragColor = vec4(tint * cover * (1.0 - fresnel) + mirror * fresnel + sunColor * glint * fresnel, cover * (1.0 - fresnel) + fresnel);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb = mix(gl_FragColor.rgb, haze, smoothstep(140.0, 620.0, range) * 0.85);
}`;

/** Permukaan air yang memantulkan villa, bergelombang, dan bereaksi saat disentuh. */
export function createWater([x0, z0, x1, z1]: Rect, y: number, look: Look, camera: T.Camera) {
  const uniforms = {
    tDiffuse: { value: null }, color: { value: null }, textureMatrix: { value: null },
    deep: { value: new T.Color(look.deep) }, shallow: { value: new T.Color(look.shallow) }, body: { value: look.body }, wave: { value: look.wave }, far: { value: look.far },
    sunDir: { value: new T.Vector3(0, 1, 0) }, sunColor: { value: new T.Vector3() }, ambient: { value: new T.Vector3(1, 1, 1) }, haze: { value: new T.Color() }, time: { value: 0 },
    ripples: { value: Array.from({ length: RIPPLES }, () => new T.Vector3(0, 0, 9)) },
  };
  const mesh = new Reflector(new T.PlaneGeometry(x1 - x0, z1 - z0), {
    textureWidth: look.width, textureHeight: Math.round(look.width * 0.6), clipBias: 0.002, multisample: 0,
    shader: { name: "Air", uniforms, vertexShader, fragmentShader },
  });
  const material = mesh.material as T.ShaderMaterial;
  Object.assign(material, { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
  // Pantulan hanya memuat villa, pohon besar, dan langit (lapisan 1) supaya ringan.
  mesh.getReflectionCamera(camera).layers.set(1);
  let next = 0;
  return {
    mesh, uniforms: material.uniforms,
    ripple(x: number, z: number) { material.uniforms.ripples.value[next++ % RIPPLES].set(x, z, 0); },
    step(dt: number) { material.uniforms.time.value += dt; for (const r of material.uniforms.ripples.value) r.z += dt; },
  };
}
export type Water = ReturnType<typeof createWater>;
