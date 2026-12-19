"use client";

import { PdfCompressorWorkspace as BaseWorkspace } from "@/components/pdf-compressor-workspace";

export function PdfCompressorWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} />;
}
