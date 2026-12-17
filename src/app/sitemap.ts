import type { MetadataRoute } from "next";
import { SITE } from "@/lib/meta";

/** Waitlist mode: the page and its privacy policy. Every other page redirects to / (see src/proxy.ts). */
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE }, { url: `${SITE}/privacy` }];
}
