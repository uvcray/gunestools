import { calculatorTools } from "../tools/catalog.ts";

export { calculatorTools };
export function getCalculatorTool(slug: string) {
  return calculatorTools.find((tool) => tool.slug === slug);
}
