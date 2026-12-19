"use client";

import { CalculatorWorkspace as BaseWorkspace } from "@/components/calculator-workspace";

export function AgeCalculatorWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} slug="age-calculator" />;
}
