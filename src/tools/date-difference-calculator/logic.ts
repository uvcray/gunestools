import { parseIsoDate } from "../../lib/date-utils.ts";

export function dateDifference(start: string, end: string): number | null {
  const a = parseIsoDate(start);
  const b = parseIsoDate(end);
  return a === null || b === null ? null : Math.abs(b - a) / 86_400_000;
}
