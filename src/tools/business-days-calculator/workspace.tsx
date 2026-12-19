"use client";

import { CalculatorWorkspace as BaseWorkspace } from "@/components/calculator-workspace";

export function BusinessDaysCalculatorWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} slug="business-days-calculator" />;
}
