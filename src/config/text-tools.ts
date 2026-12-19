import { WordCounterMeta } from "../tools/word-counter/meta.ts";
import { CaseConverterMeta } from "../tools/case-converter/meta.ts";
import { TextDiffMeta } from "../tools/text-diff/meta.ts";
import { TextCleanerMeta } from "../tools/text-cleaner/meta.ts";

export const textTools = [
  WordCounterMeta,
  CaseConverterMeta,
  TextDiffMeta,
  TextCleanerMeta,
] as const;

export type TextToolSlug = (typeof textTools)[number]["slug"];
export function getTextTool(slug: string) {
  return textTools.find((tool) => tool.slug === slug);
}
