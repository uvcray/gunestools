"use client";

import { PdfToolWorkspace } from "@/components/pdf-tool-workspace";

export function PdfToImageWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <PdfToolWorkspace locale={locale} slug="pdf-to-image" />;
}
