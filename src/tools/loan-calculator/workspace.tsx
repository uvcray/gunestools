"use client";

import { CalculatorWorkspace as BaseWorkspace } from "@/components/calculator-workspace";

export function LoanCalculatorWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} slug="loan-calculator" />;
}
