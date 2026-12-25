"use client";
import { useFavorites } from "@/hooks/useFavorites";

export function FavoriteButton({ slug, name }: { slug: string; name: string }) {
  const { favorites, toggle } = useFavorites();
  const saved = favorites.includes(slug);
  return (
    <button type="button" className="heart" aria-pressed={saved} aria-label={`Simpan ${name}`} onClick={() => toggle(slug)}>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path d="M12 20.5S3.5 15.4 3.5 9.2A4.7 4.7 0 0 1 12 6.4a4.7 4.7 0 0 1 8.500 2.800c0 6.200-8.500 11.300-8.500 11.300Z" />
      </svg>
    </button>
  );
}
