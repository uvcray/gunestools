"use client";

import { PdfToolWorkspace as BaseWorkspace } from "@/components/pdf-tool-workspace";

export function ImageToPdfWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} slug="image-to-pdf" />;
}
