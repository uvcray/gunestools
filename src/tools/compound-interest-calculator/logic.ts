export type Frequency = "annual" | "quarterly" | "monthly" | "daily";

const frequencyPeriods: Record<Frequency, number> = {
  annual: 1,
  quarterly: 4,
  monthly: 12,
  daily: 365,
};

export function compoundInterest(
  principal: number,
  annualRatePercent: number,
  years: number,
  frequency: Frequency,
) {
  const periodsPerYear = frequencyPeriods[frequency];
  const periods = periodsPerYear * years;
  const finalAmount = principal * Math.pow(1 + annualRatePercent / 100 / periodsPerYear, periods);
  return { finalAmount, interest: finalAmount - principal };
}
