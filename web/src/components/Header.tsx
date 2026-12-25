"use client";
import Link from "next/link";
import { useFavorites } from "@/hooks/useFavorites";

export function Header() {
  const { favorites } = useFavorites();
  return (
    <header className="header"><div className="wrap">
      <Link href="/" className="logo">Villora</Link>
      <nav aria-label="Menu utama">
        <Link href="/villa">Semua villa</Link>
        <Link href="/favorit">Favorit{favorites.length > 0 && ` (${favorites.length})`}</Link>
      </nav>
    </div></header>
  );
}
