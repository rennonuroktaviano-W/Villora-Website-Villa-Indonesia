"use client";
import { useEffect, useRef } from "react";
import type { depthPhoto } from "@/lib/three/depth-photo";

type Stage = ReturnType<typeof depthPhoto>;
type Props = { children: React.ReactNode; className: string; depth?: string };

/** Memiringkan kartu dan membuat fotonya 3D mengikuti kursor. Di layar sentuh foto bergerak saat kartunya di tengah layar. */
export function Tilt({ children, className, depth }: Props) {
  const card = useRef<HTMLElement>(null);
  const stage = useRef<Stage | null>(null);
  const inside = useRef(false);

  async function enter() {
    const host = card.current?.querySelector<HTMLElement>(".card-photo");
    const image = host?.querySelector("img");
    if (!depth || !host || !image || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    inside.current = true;
    try {
      stage.current = (await import("@/lib/three/depth-photo")).depthPhoto();
      if (inside.current) await stage.current.show(host, image.currentSrc || image.src, depth);
    } catch (error) { console.warn("Foto 3D tidak tersedia:", error); }
  }
  function leave() {
    inside.current = false;
    const host = card.current?.querySelector<HTMLElement>(".card-photo");
    if (host) stage.current?.hide(host);
  }
  const actions = useRef({ enter, leave });
  useEffect(() => { actions.current = { enter, leave }; });
  useEffect(() => {
    if (!card.current || !depth || !matchMedia("(hover: none)").matches) return;
    // Garis tipis di tengah layar: hanya satu kartu yang bisa menyentuhnya.
    const watcher = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) actions.current.enter(); else actions.current.leave(); }, { rootMargin: "-45% 0px -54%" });
    watcher.observe(card.current);
    return () => { watcher.disconnect(); actions.current.leave(); };
  }, [depth]);

  return (
    <article
      ref={card}
      className={className}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") enter(); }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const box = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - box.left) / box.width - 0.5, y = (e.clientY - box.top) / box.height - 0.5;
        e.currentTarget.style.setProperty("--x", String(x));
        e.currentTarget.style.setProperty("--y", String(y));
        stage.current?.steer(x, y);
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.setProperty("--x", "0"); e.currentTarget.style.setProperty("--y", "0");
        if (e.pointerType === "mouse") leave();
      }}
    >
      {children}
    </article>
  );
}
