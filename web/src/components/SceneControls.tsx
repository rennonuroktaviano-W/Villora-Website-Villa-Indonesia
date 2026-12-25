"use client";
import type { DayTime } from "@/lib/three/villa-scene";

const TIMES: DayTime[] = ["pagi", "sore", "malam"];
type Props = { time: DayTime; onTime: (t: DayTime) => void; lamp: boolean; onLamp: () => void };

export function SceneControls({ time, onTime, lamp, onLamp }: Props) {
  return (
    <div className="controls">
      <div role="group" aria-label="Waktu">
        {TIMES.map((t) => (
          <button key={t} type="button" aria-pressed={time === t} onClick={() => onTime(t)}>{t[0].toUpperCase() + t.slice(1)}</button>
        ))}
      </div>
      <button type="button" className="lamp" aria-pressed={lamp} onClick={onLamp}>Lampu {lamp ? "nyala" : "mati"}</button>
    </div>
  );
}
