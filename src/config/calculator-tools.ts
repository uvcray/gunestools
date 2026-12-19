import { FinancialCalculatorsMeta } from "../tools/financial-calculators/meta.ts";
import { DateDifferenceCalculatorMeta } from "../tools/date-difference-calculator/meta.ts";
import { CompoundInterestCalculatorMeta } from "../tools/compound-interest-calculator/meta.ts";
import { UnitConverterMeta } from "../tools/unit-converter/meta.ts";
import { AgeCalculatorMeta } from "../tools/age-calculator/meta.ts";
import { LoanCalculatorMeta } from "../tools/loan-calculator/meta.ts";
import { BusinessDaysCalculatorMeta } from "../tools/business-days-calculator/meta.ts";
import { TimeDurationCalculatorMeta } from "../tools/time-duration-calculator/meta.ts";

export const calculatorTools = [
  FinancialCalculatorsMeta,
  DateDifferenceCalculatorMeta,
  CompoundInterestCalculatorMeta,
  UnitConverterMeta,
  AgeCalculatorMeta,
  LoanCalculatorMeta,
  BusinessDaysCalculatorMeta,
  TimeDurationCalculatorMeta,
] as const;

export function getCalculatorTool(slug: string) {
  return calculatorTools.find((tool) => tool.slug === slug);
}
