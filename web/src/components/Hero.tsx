"use client";
import Link from "next/link";
import { useState } from "react";
import type { DayTime } from "@/lib/three/villa-scene";
import { formatPrice } from "@/utils/price";
import { SceneControls } from "./SceneControls";
import { VillaStage } from "./VillaStage";

type Model = { type: string; count: number; from: number };

export function Hero({ models, destinations }: { models: Model[]; destinations: string[] }) {
  const [index, setIndex] = useState(0);
  const [time, setTime] = useState<DayTime>("pagi");
  const [lamp, setLamp] = useState(true);
  const model = models[index];
  const toggleLamp = () => setLamp((on) => !on);
  return (
    <section className="hero" data-time={time}>
      <i className="orb" aria-hidden="true" />
      <VillaStage type={model.type} time={time} lamp={lamp} onLamp={toggleLamp} aside />
      <div className="wrap hero-body">
        <div className="hero-copy">
          <h1>Villa seperti apa yang kamu cari?</h1>
          <div className="models" role="group" aria-label="Model villa">
            {models.map((m, i) => (
              <button key={m.type} type="button" aria-pressed={i === index} onClick={() => setIndex(i)}>{m.type}</button>
            ))}
          </div>
          <p className="model-info" aria-live="polite">
            <span>{model.count} villa, mulai {formatPrice(model.from)} per malam</span>
            <Link href={`/villa?model=${encodeURIComponent(model.type)}`}>Lihat villa {model.type.toLowerCase()}</Link>
          </p>
        </div>
        <div className="hero-side">
          <p>Geser untuk memutar. Klik kolam, pohon, awan, atau rumahnya.</p>
          <SceneControls time={time} onTime={setTime} lamp={lamp} onLamp={toggleLamp} />
        </div>
        <form action="/villa" className="search">
          <input type="hidden" name="model" value={model.type} />
          <label>Destinasi
            <select name="destinasi" id="cari-destinasi"><option value="">Seluruh Indonesia</option>{destinations.map((d) => <option key={d}>{d}</option>)}</select>
          </label>
          <label>Jumlah tamu
            <input name="tamu" id="cari-tamu" type="number" min="1" max="30" placeholder="Bebas" />
          </label>
          <button className="button">Cari villa {model.type.toLowerCase()}</button>
        </form>
      </div>
    </section>
  );
}
