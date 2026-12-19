"use client";

import { PdfUtilityWorkspace as BaseWorkspace } from "@/components/pdf-utility-workspace";

export function TextToPdfWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} slug="text-to-pdf" />;
}
