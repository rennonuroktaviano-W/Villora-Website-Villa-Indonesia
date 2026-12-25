"use client";

/** Memiringkan isi mengikuti kursor. Di layar sentuh tidak bergerak. */
export function Tilt({ children, className }: { children: React.ReactNode; className: string }) {
  return (
    <article
      className={className}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const box = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--x", String((e.clientX - box.left) / box.width - 0.5));
        e.currentTarget.style.setProperty("--y", String((e.clientY - box.top) / box.height - 0.5));
      }}
      onPointerLeave={(e) => { e.currentTarget.style.setProperty("--x", "0"); e.currentTarget.style.setProperty("--y", "0"); }}
    >
      {children}
    </article>
  );
}
