"use client";
import { useState } from "react";
import type { DayTime } from "@/lib/three/villa-scene";
import { SceneControls } from "./SceneControls";
import { VillaStage } from "./VillaStage";

export function VillaMiniature({ type }: { type: string }) {
  const [time, setTime] = useState<DayTime>("sore");
  const [lamp, setLamp] = useState(true);
  const toggleLamp = () => setLamp((on) => !on);
  return (
    <section className="miniature" data-time={time}>
      <VillaStage type={type} time={time} lamp={lamp} onLamp={toggleLamp} />
      <div className="miniature-bar">
        <p>Miniatur model {type.toLowerCase()}. Ilustrasi, bukan bentuk asli villa ini.</p>
        <SceneControls time={time} onTime={setTime} lamp={lamp} onLamp={toggleLamp} />
      </div>
    </section>
  );
}
