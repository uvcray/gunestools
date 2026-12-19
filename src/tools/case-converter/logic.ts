export type CaseMode = "upper" | "lower" | "title" | "sentence";

export function convertCase(value: string, mode: CaseMode, locale: "en" | "tr"): string {
  const language = locale === "tr" ? "tr-TR" : "en-US";
  if (mode === "upper") return value.toLocaleUpperCase(language);
  if (mode === "lower") return value.toLocaleLowerCase(language);
  if (mode === "title") {
    return value
      .toLocaleLowerCase(language)
      .replace(/(^|[\s-])([\p{L}\p{N}])/gu, (match) => match.toLocaleUpperCase(language));
  }
  return value
    .toLocaleLowerCase(language)
    .replace(/(^\s*\p{L}|[.!?…]\s+\p{L})/gu, (match) => match.toLocaleUpperCase(language));
}
