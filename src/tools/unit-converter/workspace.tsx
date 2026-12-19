"use client";

import { UnitConverterWorkspace } from "@/components/unit-converter-workspace";

export function UnitConverterWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <UnitConverterWorkspace locale={locale} />;
}
