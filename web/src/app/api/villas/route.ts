import { getVillas } from "@/services/villas";

export const dynamic = "force-static";

// Dibaca aplikasi Flutter.
export const GET = () => Response.json(getVillas());
