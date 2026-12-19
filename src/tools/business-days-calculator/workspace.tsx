"use client";

import { CalculatorWorkspace } from "@/components/calculator-workspace";

export function BusinessDaysCalculatorWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <CalculatorWorkspace locale={locale} slug="business-days-calculator" />;
}
