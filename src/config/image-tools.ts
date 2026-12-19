import { imageTools } from "../tools/catalog.ts";

export { imageTools };
export function getImageTool(slug: string) {
  return imageTools.find((tool) => tool.slug === slug);
}
