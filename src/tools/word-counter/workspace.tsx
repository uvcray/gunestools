"use client";

import { TextToolWorkspace } from "@/components/text-tool-workspace";

export function WordCounterWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <TextToolWorkspace locale={locale} slug="word-counter" />;
}
