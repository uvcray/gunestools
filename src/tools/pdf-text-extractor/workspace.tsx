"use client";

import { PdfUtilityWorkspace as BaseWorkspace } from "@/components/pdf-utility-workspace";

export function PdfTextExtractorWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} slug="pdf-text-extractor" />;
}
