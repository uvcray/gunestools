import { parseIsoDate } from "../../lib/date-utils.ts";

export function businessDaysBetween(start: string, end: string) {
  const a = parseIsoDate(start);
  const b = parseIsoDate(end);
  if (a === null || b === null) return null;
  const from = Math.min(a, b);
  const to = Math.max(a, b);
  let businessDays = 0;
  for (let day = from; day <= to; day += 86_400_000) {
    const weekday = new Date(day).getUTCDay();
    if (weekday !== 0 && weekday !== 6) businessDays++;
  }
  return { businessDays, calendarDays: (to - from) / 86_400_000 + 1 };
}
