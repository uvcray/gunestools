export type RegexMatch = {
  match: string;
  index: number | undefined;
  groups: (string | undefined)[];
};

export function matchRegex(pattern: string, flags: string, text: string): RegexMatch[] {
  const safeFlags = flags.includes("g") ? flags : flags + "g";
  const expression = new RegExp(pattern, safeFlags);
  const matches: RegexMatch[] = [];
  for (const match of text.matchAll(expression)) {
    matches.push({ match: match[0], index: match.index, groups: match.slice(1) });
    if (matches.length >= 500) break;
  }
  return matches;
}
