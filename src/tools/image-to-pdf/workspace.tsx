"use client";

import { PdfToolWorkspace } from "@/components/pdf-tool-workspace";

export function ImageToPdfWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <PdfToolWorkspace locale={locale} slug="image-to-pdf" />;
}
