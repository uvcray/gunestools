"use client";

import { CalculatorWorkspace as BaseWorkspace } from "@/components/calculator-workspace";

export function DateDifferenceCalculatorWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} slug="date-difference-calculator" />;
}
