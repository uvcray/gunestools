"use client";

import { TextToolWorkspace as BaseWorkspace } from "@/components/text-tool-workspace";

export function WordCounterWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} slug="word-counter" />;
}
