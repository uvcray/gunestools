"use client";

import { GeneratorDeveloperWorkspace } from "@/components/generator-developer-workspace";

export function JsonFormatterWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <GeneratorDeveloperWorkspace locale={locale} slug="json-formatter" />;
}
