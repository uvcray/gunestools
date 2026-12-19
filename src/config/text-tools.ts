import { textTools } from "../tools/catalog.ts";

export { textTools };
export type TextToolSlug = (typeof textTools)[number]["slug"];
export function getTextTool(slug: string) {
  return textTools.find((tool) => tool.slug === slug);
}
