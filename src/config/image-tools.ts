import { imageTools } from "../tools/catalog";

export { imageTools };
export function getImageTool(slug: string) {
  return imageTools.find((tool) => tool.slug === slug);
}
