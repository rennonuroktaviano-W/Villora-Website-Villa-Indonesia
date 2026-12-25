type Input = { src: string; width: number; quality?: number };

// Unsplash mengecilkan foto di CDN-nya sendiri, jadi server Next.js tidak ikut memproses.
export default function unsplashLoader({ src, width, quality }: Input) {
  return `${src}?w=${width}&q=${quality ?? 70}&auto=format&fit=crop`;
}
