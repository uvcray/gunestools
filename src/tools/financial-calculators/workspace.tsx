"use client";

import { FinancialCalculatorsWorkspace } from "@/components/financial-calculators-workspace";

export function FinancialCalculatorsWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <FinancialCalculatorsWorkspace locale={locale} />;
}
