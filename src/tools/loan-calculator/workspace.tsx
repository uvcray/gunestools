"use client";

import { CalculatorWorkspace } from "@/components/calculator-workspace";

export function LoanCalculatorWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <CalculatorWorkspace locale={locale} slug="loan-calculator" />;
}
