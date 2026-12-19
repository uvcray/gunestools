"use client";

import { PdfToolWorkspace } from "@/components/pdf-tool-workspace";

export function PdfRotateWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <PdfToolWorkspace locale={locale} slug="pdf-rotate" />;
}
