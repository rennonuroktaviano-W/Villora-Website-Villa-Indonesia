const idr = new Intl.NumberFormat("id-ID", {
  style: "currency", currency: "IDR", maximumFractionDigits: 0,
});
export const formatPrice = (value: number) => idr.format(value);

type Rates = { priceWeekday: number; priceWeekend: number };

/** Malam Jumat dan Sabtu memakai harga akhir pekan. Tanggal berformat YYYY-MM-DD. */
export function estimateStay(rates: Rates, checkIn: string, checkOut: string) {
  const start = Date.parse(checkIn);
  const end = Date.parse(checkOut);
  if (!(end > start)) return null;
  let weekday = 0;
  let weekend = 0;
  for (let day = start; day < end; day += 86_400_000) {
    const d = new Date(day).getUTCDay();
    if (d === 5 || d === 6) weekend++;
    else weekday++;
  }
  return {
    weekday, weekend, nights: weekday + weekend,
    total: weekday * rates.priceWeekday + weekend * rates.priceWeekend,
  };
}
