import type { MetadataRoute } from "next";
import { CATEGORIES, PRODUCTS } from "@/lib/catalog";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://techfone.iq";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE, priority: 1 },
    { url: `${SITE}/c/all` },
    ...CATEGORIES.map((c) => ({ url: `${SITE}/c/${c.id}` })),
    ...PRODUCTS.map((p) => ({ url: `${SITE}/p/${p.slug}` })),
  ];
}
