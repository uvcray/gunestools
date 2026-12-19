"use client";

import { CalculatorWorkspace } from "@/components/calculator-workspace";

export function CompoundInterestCalculatorWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <CalculatorWorkspace locale={locale} slug="compound-interest-calculator" />;
}
