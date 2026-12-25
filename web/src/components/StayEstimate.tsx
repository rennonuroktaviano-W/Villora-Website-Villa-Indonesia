"use client";
import { useState } from "react";
import type { Villa } from "@/types/villa";
import { site } from "@/lib/site";
import { estimateStay, formatPrice } from "@/utils/price";

export function StayEstimate({ villa }: { villa: Villa }) {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const stay = estimateStay(villa, checkIn, checkOut);
  const message = `Halo Villora, saya ingin bertanya tentang ${villa.name}` +
    (stay ? ` untuk ${checkIn} sampai ${checkOut} (${stay.nights} malam, estimasi ${formatPrice(stay.total)}).` : ".");
  return (
    <aside className="stay">
      <h2>Harga per malam</h2>
      <dl>
        <div><dt>Minggu sampai Kamis</dt><dd>{formatPrice(villa.priceWeekday)}</dd></div>
        <div><dt>Jumat dan Sabtu</dt><dd>{formatPrice(villa.priceWeekend)}</dd></div>
      </dl>
      <div className="dates">
        <label>Check-in<input id="checkin" type="date" value={checkIn} onChange={(e) => setCheckIn(e.target.value)} /></label>
        <label>Check-out<input id="checkout" type="date" min={checkIn} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} /></label>
      </div>
      <div role="status">
        {stay ? (
          <p className="total"><span>Estimasi {stay.nights} malam</span><strong>{formatPrice(stay.total)}</strong></p>
        ) : checkIn && checkOut ? (
          <p>Tanggal check-out harus setelah check-in.</p>
        ) : <p className="muted">Pilih tanggal untuk menghitung total.</p>}
      </div>
      {site.whatsapp ? (
        <a className="button" target="_blank" rel="noreferrer" href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`}>Tanya lewat WhatsApp</a>
      ) : <p className="muted">Pemesanan belum dibuka.</p>}
    </aside>
  );
}
