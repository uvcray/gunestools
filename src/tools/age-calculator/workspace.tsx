"use client";

import { CalculatorWorkspace } from "@/components/calculator-workspace";

export function AgeCalculatorWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <CalculatorWorkspace locale={locale} slug="age-calculator" />;
}
