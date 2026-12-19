"use client";

import { TextToolWorkspace } from "@/components/text-tool-workspace";

export function CaseConverterWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <TextToolWorkspace locale={locale} slug="case-converter" />;
}
