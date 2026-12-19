export type TextStats = {
  words: number;
  chars: number;
  noSpaces: number;
  sentences: number;
  paragraphs: number;
};

export function countTextStats(value: string): TextStats {
  const trimmed = value.trim();
  return {
    words: (value.match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu) || []).length,
    chars: Array.from(value).length,
    noSpaces: Array.from(value.replace(/\s/gu, "")).length,
    sentences: (value.match(/[^.!?…]+[.!?…]+|[^.!?…]+$/gu) || []).filter((sentence) =>
      sentence.trim(),
    ).length,
    paragraphs: trimmed
      ? trimmed.split(/\n\s*\n/).filter((paragraph) => paragraph.trim()).length
      : 0,
  };
}
