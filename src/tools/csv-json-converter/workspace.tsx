"use client";

import { CsvConverterWorkspace } from "@/components/csv-converter-workspace";

export function CsvJsonConverterWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <CsvConverterWorkspace locale={locale} />;
}
