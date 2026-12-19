"use client";

import { GeneratorDeveloperWorkspace as BaseWorkspace } from "@/components/generator-developer-workspace";

export function UuidGeneratorWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} slug="uuid-generator" />;
}
