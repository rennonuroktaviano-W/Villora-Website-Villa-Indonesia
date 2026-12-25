export type Photo = { src: string; alt: string };

export type Villa = {
  slug: string;
  name: string;
  area: string;
  province: string;
  destination: string;
  type: string;
  /** Harga per malam, Minggu sampai Kamis. */
  priceWeekday: number;
  /** Harga per malam, Jumat dan Sabtu. */
  priceWeekend: number;
  guests: number;
  bedrooms: number;
  bathrooms: number;
  buildingArea: number;
  landArea: number;
  description: string;
  facilities: string[];
  nearby: string[];
  photos: Photo[];
};
