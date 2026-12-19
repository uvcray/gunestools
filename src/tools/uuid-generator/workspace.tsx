"use client";

import { GeneratorDeveloperWorkspace } from "@/components/generator-developer-workspace";

export function UuidGeneratorWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <GeneratorDeveloperWorkspace locale={locale} slug="uuid-generator" />;
}
