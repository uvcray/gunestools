"use client";

import { PdfUtilityWorkspace } from "@/components/pdf-utility-workspace";

export function TextToPdfWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <PdfUtilityWorkspace locale={locale} slug="text-to-pdf" />;
}
