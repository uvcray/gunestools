import type { MetadataRoute } from "next";
import { absoluteSiteUrl } from "@/config/site";
import { toolCategories, toolRegistry } from "@/tools/registry";

const locales = ["en", "tr"] as const;
const translatedPaths = ["", "/about", "/privacy", "/terms"];
const toolListingPaths = [
  "/tools",
  "/tools/text",
  ...toolCategories
    .filter((category) => category.routePrefix !== "tools")
    .map((category) => "/" + category.routePrefix),
];

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const make = (path: string, priority: number) =>
    locales.map((locale) => ({
      url: absoluteSiteUrl("/" + locale + path),
      changeFrequency: "monthly" as const,
      priority,
      alternates: {
        languages: {
          en: absoluteSiteUrl("/en" + path),
          tr: absoluteSiteUrl("/tr" + path),
          "x-default": absoluteSiteUrl("/en" + path),
        },
      },
    }));

  const toolPaths = toolRegistry.map((tool) => "/" + tool.routePrefix + "/" + tool.slug);
  return [
    ...translatedPaths.flatMap((path) => make(path, path === "" ? 1 : 0.8)),
    ...toolListingPaths.flatMap((path) => make(path, 0.8)),
    ...toolPaths.flatMap((path) => make(path, 0.65)),
  ];
}
