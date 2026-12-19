"use client";

import { CalculatorWorkspace } from "@/components/calculator-workspace";

export function TimeDurationCalculatorWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <CalculatorWorkspace locale={locale} slug="time-duration-calculator" />;
}
