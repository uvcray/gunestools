export type SearchGapInput = {
  term: string;
  searches: number;
  results: number;
  clicks: number;
};

export type SearchGapClass =
  | "possible-typo"
  | "synonym-gap"
  | "not-in-catalog"
  | "no-click"
  | "index-gap";

export type SearchGapFinding = {
  term: string;
  searches: number;
  results: number;
  clicks: number;
  classification: SearchGapClass | null;
  suggestedMatch: string | null;
  similarity: number | null;
};

export function normalizeSearchTerm(value: string) {
  return value
    .toLocaleLowerCase("tr-TR")
    .replace(/ı/g, "i")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function editSimilarity(left: string, right: string) {
  if (left === right) return 1;
  if (!left || !right) return 0;
  const previous = Array.from({ length: right.length + 1 }, (_, index) => index);
  for (let i = 1; i <= left.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= right.length; j += 1) {
      current[j] = Math.min(
        current[j - 1] + 1,
        previous[j] + 1,
        previous[j - 1] + (left[i - 1] === right[j - 1] ? 0 : 1),
      );
    }
    for (let j = 0; j <= right.length; j += 1) previous[j] = current[j];
  }
  return 1 - previous[right.length] / Math.max(left.length, right.length);
}

function tokenSimilarity(left: string, right: string) {
  const a = new Set(left.split(" ").filter(Boolean));
  const b = new Set(right.split(" ").filter(Boolean));
  const intersection = [...a].filter((token) => b.has(token)).length;
  const union = new Set([...a, ...b]).size;
  return union ? intersection / union : 0;
}

export function parseSearchGapRows(source: string): SearchGapInput[] {
  const rows = source
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  if (!rows.length) throw new Error("At least one search row is required");
  return rows.map((row, index) => {
    const parts = row.includes("\t") ? row.split("\t") : row.split("|");
    if (parts.length !== 4)
      throw new Error(`Row ${index + 1} must contain term, searches, results, and clicks`);
    const [term, rawSearches, rawResults, rawClicks] = parts.map((part) => part.trim());
    const searches = Number(rawSearches);
    const results = Number(rawResults);
    const clicks = Number(rawClicks);
    if (!term || ![searches, results, clicks].every(Number.isSafeInteger)) {
      throw new Error(`Row ${index + 1} contains invalid values`);
    }
    if (searches < 0 || results < 0 || clicks < 0 || clicks > searches) {
      throw new Error(`Row ${index + 1} has inconsistent counts`);
    }
    return { term, searches, results, clicks };
  });
}

export function analyzeSearchGaps(
  rows: SearchGapInput[],
  catalog: string[] = [],
): SearchGapFinding[] {
  if (!Array.isArray(rows) || !rows.length) throw new Error("At least one search row is required");
  const normalizedCatalog = catalog
    .map((item) => ({ label: item.trim(), normalized: normalizeSearchTerm(item) }))
    .filter((item) => item.label && item.normalized);
  return rows.map((row) => {
    if (
      !row.term.trim() ||
      ![row.searches, row.results, row.clicks].every(Number.isSafeInteger) ||
      row.searches < 0 ||
      row.results < 0 ||
      row.clicks < 0 ||
      row.clicks > row.searches
    ) {
      throw new Error("Search metrics are invalid");
    }
    const normalized = normalizeSearchTerm(row.term);
    const ranked = normalizedCatalog
      .map((item) => ({
        ...item,
        similarity: editSimilarity(normalized, item.normalized),
        tokens: tokenSimilarity(normalized, item.normalized),
      }))
      .sort((a, b) => b.similarity - a.similarity || b.tokens - a.tokens);
    const best = ranked[0];
    let classification: SearchGapClass | null = null;
    if (row.results > 0 && row.clicks === 0) {
      classification = "no-click";
    } else if (row.results === 0 && normalizedCatalog.length) {
      if (best && best.similarity === 1) {
        classification = "index-gap";
      } else if (best && best.similarity >= 0.55) {
        classification = "possible-typo";
      } else if (best && best.tokens > 0) {
        classification = "synonym-gap";
      } else {
        classification = "not-in-catalog";
      }
    }
    return {
      term: row.term,
      searches: row.searches,
      results: row.results,
      clicks: row.clicks,
      classification,
      suggestedMatch:
        row.results === 0 && best && best.similarity >= 0.55 && best.similarity <= 1
          ? best.label
          : null,
      similarity: best ? best.similarity : null,
    };
  });
}
