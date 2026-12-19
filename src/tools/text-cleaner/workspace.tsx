"use client";

import { TextCleanerWorkspace } from "@/components/text-cleaner-workspace";

export function TextCleanerWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <TextCleanerWorkspace locale={locale} />;
}
