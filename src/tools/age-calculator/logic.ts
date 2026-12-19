import { parseIsoDate } from "../../lib/date-utils.ts";

export function ageAt(birth: string, asOf: string) {
  const bornTime = parseIsoDate(birth);
  const asOfTime = parseIsoDate(asOf);
  if (bornTime === null || asOfTime === null || bornTime > asOfTime) return null;
  const born = new Date(bornTime);
  const to = new Date(asOfTime);
  const monthDifference =
    (to.getUTCFullYear() - born.getUTCFullYear()) * 12 + (to.getUTCMonth() - born.getUTCMonth());

  const dateAtMonthOffset = (offset: number) => {
    const year = born.getUTCFullYear() + Math.floor((born.getUTCMonth() + offset) / 12);
    const month = (born.getUTCMonth() + offset) % 12;
    const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    return Date.UTC(year, month, Math.min(born.getUTCDate(), lastDay));
  };

  let totalMonths = monthDifference;
  if (dateAtMonthOffset(totalMonths) > asOfTime) totalMonths--;
  const monthAnchor = dateAtMonthOffset(totalMonths);
  const days = (asOfTime - monthAnchor) / 86_400_000;

  return {
    years: Math.floor(totalMonths / 12),
    months: totalMonths % 12,
    days,
  };
}
