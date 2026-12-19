import { developerTools } from "../tools/catalog.ts";

export { developerTools };
export function getDeveloperTool(slug: string) {
  return developerTools.find((tool) => tool.slug === slug);
}
