"use client";

import { CsvConverterWorkspace as BaseWorkspace } from "@/components/csv-converter-workspace";

export function CsvJsonConverterWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} />;
}
