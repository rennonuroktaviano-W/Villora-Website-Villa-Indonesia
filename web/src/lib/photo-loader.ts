type Input = { src: string; width: number; quality?: number };

// Unsplash mengecilkan foto di CDN-nya. Foto villa sendiri sudah dikecilkan saat impor.
export default function photoLoader({ src, width, quality }: Input) {
  if (src.startsWith("/")) return `${src}?w=${width}`;
  return `${src}?w=${width}&q=${quality ?? 70}&auto=format&fit=crop`;
}
