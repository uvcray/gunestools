import { developerTools } from "../tools/catalog";

export { developerTools };
export function getDeveloperTool(slug: string) {
  return developerTools.find((tool) => tool.slug === slug);
}
