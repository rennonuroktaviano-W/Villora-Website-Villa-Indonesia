"use client";
import { useSyncExternalStore } from "react";

const KEY = "villora:favorit";
const EVENT = "villora:favorit-berubah";

// Cadangan bila localStorage diblokir browser.
let memory = "[]";
function read() {
  try { return localStorage.getItem(KEY) ?? "[]"; } catch { return memory; }
}
function parse(raw: string): string[] {
  try {
    const value = JSON.parse(raw);
    return Array.isArray(value) ? value : [];
  } catch { return []; }
}
function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(EVENT, callback);
  };
}

export function useFavorites() {
  const favorites = parse(useSyncExternalStore(subscribe, read, () => "[]"));
  const toggle = (slug: string) => {
    const now = parse(read());
    memory = JSON.stringify(now.includes(slug) ? now.filter((s) => s !== slug) : [...now, slug]);
    try { localStorage.setItem(KEY, memory); } catch { /* tetap di memori */ }
    window.dispatchEvent(new Event(EVENT));
  };
  return { favorites, toggle };
}
