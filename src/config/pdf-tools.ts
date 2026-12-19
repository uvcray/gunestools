import { pdfTools } from "../tools/catalog.ts";

export { pdfTools };
export function getPdfTool(slug: string) {
  return pdfTools.find((tool) => tool.slug === slug);
}
