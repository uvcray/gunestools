"use client";

import { TextCleanerWorkspace as BaseWorkspace } from "@/components/text-cleaner-workspace";

export function TextCleanerWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} />;
}
