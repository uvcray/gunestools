"use client";

import { CalculatorWorkspace as BaseWorkspace } from "@/components/calculator-workspace";

export function CompoundInterestCalculatorWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} slug="compound-interest-calculator" />;
}
