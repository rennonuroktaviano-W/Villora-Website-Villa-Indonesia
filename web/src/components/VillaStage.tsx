"use client";
import { useEffect, useRef, useState } from "react";
import type { DayTime, mountVillaScene } from "@/lib/three/villa-scene";

type Props = { type: string; time: DayTime; lamp: boolean; onLamp: () => void; aside?: boolean };

/** Pemandangan villa 3D. `aside` menggeser villa ke kanan di layar lebar. */
export function VillaStage({ type, time, lamp, onLamp, aside = false }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<ReturnType<typeof mountVillaScene> | null>(null);
  const latest = useRef({ type, time, lamp, onLamp });
  const shownType = useRef(type);
  const [failed, setFailed] = useState(false);

  useEffect(() => { latest.current = { type, time, lamp, onLamp }; });
  useEffect(() => {
    let cancelled = false;
    import("@/lib/three/villa-scene").then(({ mountVillaScene }) => {
      if (cancelled || !host.current) return;
      const now = latest.current;
      shownType.current = now.type;
      scene.current = mountVillaScene(host.current, {
        ...now, onError: () => setFailed(true), onLamp: () => latest.current.onLamp(),
        offset: aside ? (width) => (width > 900 ? [0.19, -0.03] : [0, 0]) : undefined,
        fitWidth: aside ? (width) => (width > 900 ? 30 : 21) : undefined,
      });
    }).catch((error) => { console.warn("Tampilan 3D tidak tersedia:", error); setFailed(true); });
    return () => { cancelled = true; scene.current?.dispose(); scene.current = null; };
  }, [aside]);
  useEffect(() => {
    if (!scene.current || shownType.current === type) return;
    shownType.current = type;
    scene.current.setType(type);
  }, [type]);
  useEffect(() => { scene.current?.setTime(time); }, [time]);
  useEffect(() => { scene.current?.setLamp(lamp); }, [lamp]);

  return (
    <div ref={host} className="stage" role="img" aria-label={`Pemandangan 3D villa model ${type.toLowerCase()}`}>
      {failed && <p className="stage-error">Tampilan 3D tidak didukung browser ini.</p>}
    </div>
  );
}
