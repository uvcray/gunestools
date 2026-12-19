"use client";

import { PdfToolWorkspace as BaseWorkspace } from "@/components/pdf-tool-workspace";

export function PdfSplitterWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} slug="pdf-splitter" />;
}
