"use client";

import { TextToolWorkspace as BaseWorkspace } from "@/components/text-tool-workspace";

export function CaseConverterWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} slug="case-converter" />;
}
