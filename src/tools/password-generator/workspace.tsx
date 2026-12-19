"use client";

import { GeneratorDeveloperWorkspace } from "@/components/generator-developer-workspace";

export function PasswordGeneratorWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <GeneratorDeveloperWorkspace locale={locale} slug="password-generator" />;
}
