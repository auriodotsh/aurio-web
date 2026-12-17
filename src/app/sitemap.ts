import type { MetadataRoute } from "next";
import { SITE } from "@/lib/meta";

/** Waitlist mode: the one page. The other pages redirect to it (see src/proxy.ts). */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE }];
}
