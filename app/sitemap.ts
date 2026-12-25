import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/constants";
import { siteFiles } from "@/lib/files";

export default function sitemap(): MetadataRoute.Sitemap {
  return siteFiles.map(({ path }) => ({ url: new URL(path, siteUrl).toString() }));
}
