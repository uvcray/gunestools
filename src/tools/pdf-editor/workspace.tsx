"use client";

import { PdfAdvancedWorkspace as BaseWorkspace } from "@/components/pdf-advanced-workspace";

export function PdfEditorWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} />;
}
