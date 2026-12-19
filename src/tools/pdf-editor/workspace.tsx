"use client";

import { PdfAdvancedWorkspace } from "@/components/pdf-advanced-workspace";

export function PdfEditorWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <PdfAdvancedWorkspace locale={locale} />;
}
