"use client";

import { PdfToolWorkspace as BaseWorkspace } from "@/components/pdf-tool-workspace";

export function PdfMergerWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} slug="pdf-merger" />;
}
