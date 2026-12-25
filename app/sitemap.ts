import type { MetadataRoute } from "next";
import { projects, siteUrl } from "@/lib/constants";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: siteUrl }, ...projects.map(({ slug }) => ({ url: `${siteUrl}/projects/${slug}` }))];
}
