import type { MetadataRoute } from "next";
import { publicPaths } from "@/config/nav";
import { site } from "@/config/site";
export default function sitemap(): MetadataRoute.Sitemap { return publicPaths.map((p) => ({ url: site.url + (p === "/" ? "" : p) })); }
