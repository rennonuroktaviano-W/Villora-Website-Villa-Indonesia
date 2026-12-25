import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { getVillas } from "@/services/villas";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/villa", ...getVillas().map((v) => `/villa/${v.slug}`)].map((path) => ({ url: site.url + path }));
}
