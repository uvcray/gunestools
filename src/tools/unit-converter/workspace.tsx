"use client";

import { UnitConverterWorkspace as BaseWorkspace } from "@/components/unit-converter-workspace";

export function UnitConverterWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} />;
}
