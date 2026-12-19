"use client";

import { CalculatorWorkspace } from "@/components/calculator-workspace";

export function DateDifferenceCalculatorWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <CalculatorWorkspace locale={locale} slug="date-difference-calculator" />;
}
