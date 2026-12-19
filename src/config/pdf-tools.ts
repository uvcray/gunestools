import { pdfTools } from "../tools/catalog";

export { pdfTools };
export function getPdfTool(slug: string) {
  return pdfTools.find((tool) => tool.slug === slug);
}
