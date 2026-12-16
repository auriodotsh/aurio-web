import type { MetadataRoute } from "next";
import { SITE } from "@/lib/meta";

/** The public pages. The app's own copy of the docs points at /docs, and coin pages come later. */
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/docs", "/risk", "/app", "/app/launch", "/app/points", "/app/burn", "/app/maker"].map(
    (path) => ({
      url: `${SITE}${path}`,
    }),
  );
}
