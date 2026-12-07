import type { MetadataRoute } from "next";
import { KIND_LANDINGS, LANDING_KINDS } from "@/lib/sales/kinds";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const url = siteUrl();
  if (!url) return [];
  const kinds = LANDING_KINDS.map((kind) => KIND_LANDINGS[kind].path);
  return ["", ...kinds, "/ejemplos", "/aviso-legal", "/privacidad"].map((path) => ({
    url: `${url}${path}`,
    changeFrequency: "monthly",
    priority: path === "" ? 1 : kinds.includes(path) ? 0.8 : 0.5,
  }));
}
