"use client";

import { PdfUtilityWorkspace } from "@/components/pdf-utility-workspace";

export function PdfTextExtractorWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <PdfUtilityWorkspace locale={locale} slug="pdf-text-extractor" />;
}
