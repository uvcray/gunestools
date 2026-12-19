"use client";

import { GeneratorDeveloperWorkspace as BaseWorkspace } from "@/components/generator-developer-workspace";

export function JsonFormatterWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} slug="json-formatter" />;
}
