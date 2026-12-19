"use client";

import { FinancialCalculatorsWorkspace as BaseWorkspace } from "@/components/financial-calculators-workspace";

export function FinancialCalculatorsWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} />;
}
