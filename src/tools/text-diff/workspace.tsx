"use client";

import { TextToolWorkspace } from "@/components/text-tool-workspace";

export function TextDiffWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <TextToolWorkspace slug="text-diff" locale={locale} />;
}
