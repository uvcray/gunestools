export type TextCleanOptions = {
  trim: boolean;
  collapseSpaces: boolean;
  removeBlankLines: boolean;
  removeDuplicateLines: boolean;
  removeInvisibleControlCharacters: boolean;
};

export function cleanText(input: string, options: TextCleanOptions): string {
  let lines = input.replace(/\r\n?/g, "\n").split("\n");
  if (options.removeInvisibleControlCharacters) {
    lines = lines.map((line) =>
      line.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ""),
    );
  }
  if (options.trim) lines = lines.map((line) => line.trim());
  if (options.collapseSpaces) lines = lines.map((line) => line.replace(/[\t ]{2,}/g, " "));
  if (options.removeBlankLines) lines = lines.filter((line) => line.trim());
  if (options.removeDuplicateLines) {
    lines = lines.filter((line, index) => lines.indexOf(line) === index);
  }
  return lines.join("\n");
}
