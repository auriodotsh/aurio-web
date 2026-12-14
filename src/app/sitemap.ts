import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/app", "/app/launch", "/app/points", "/app/burn", "/app/maker", "/app/docs"].map((path) => ({
    url: `https://aurio.sh${path}`,
  }));
}
