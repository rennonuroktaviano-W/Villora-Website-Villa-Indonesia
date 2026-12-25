"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { destinationPoints } from "@/lib/destinations";
import type { mountMapScene } from "@/lib/three/map-scene";
import { formatPrice } from "@/utils/price";

export type Place = { name: string; count: number; from: number };

export function IslandMap({ places }: { places: Place[] }) {
  const [active, setActive] = useState(places[0].name);
  const host = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLDivElement>(null);
  const scene = useRef<Awaited<ReturnType<typeof mountMapScene>> | null>(null);
  const latest = useRef(active);
  const place = places.find((p) => p.name === active)!;

  useEffect(() => {
    let cancelled = false;
    const pins = places.flatMap((p) => {
      const point = destinationPoints[p.name];
      return point ? [{ name: p.name, lon: point[0], lat: point[1], price: p.from }] : [];
    });
    if (!pins.length || !host.current) return;
    // Citra satelit baru diunduh saat petanya hampir terlihat.
    const watcher = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watcher.disconnect();
      load();
    }, { rootMargin: "700px" });
    watcher.observe(host.current);
    const load = () => import("@/lib/three/map-scene").then(async ({ mountMapScene }) => {
      if (cancelled || !host.current || !label.current) return;
      const mounted = await mountMapScene(host.current, { pins, active: latest.current, label: label.current, onSelect: setActive });
      if (cancelled || !host.current) { mounted.dispose(); return; }
      scene.current = mounted;
      mounted.setActive(latest.current);
      host.current.dataset.ready = "";
    }).catch((error) => console.warn("Peta 3D tidak tersedia:", error));
    return () => { cancelled = true; watcher.disconnect(); scene.current?.dispose(); scene.current = null; };
  }, [places]);
  useEffect(() => { latest.current = active; scene.current?.setActive(active); }, [active]);

  return (
    <section className="map">
      <div className="wrap map-head">
        <h2>Pilih pulau, lihat harganya</h2>
        <p>Makin tinggi menaranya, makin tinggi harga mulai di destinasi itu.</p>
      </div>
      <div ref={host} className="map-stage" role="img" aria-label="Peta 3D Indonesia dengan harga mulai tiap destinasi">
        <div ref={label} className="map-label" hidden={!destinationPoints[active]} aria-hidden="true">
          <strong>{place.name}</strong>{formatPrice(place.from)}
        </div>
      </div>
      <div className="wrap map-foot">
        <div className="places" role="group" aria-label="Destinasi">
          {places.map((p) => (
            <button key={p.name} type="button" aria-pressed={p.name === active} onClick={() => setActive(p.name)}>{p.name}</button>
          ))}
        </div>
        <p className="place-info" aria-live="polite">
          <span>{place.count} villa di {place.name}, mulai {formatPrice(place.from)}</span>
          <Link className="button" href={`/villa?destinasi=${encodeURIComponent(place.name)}`}>Buka {place.name}</Link>
        </p>
      </div>
    </section>
  );
}
