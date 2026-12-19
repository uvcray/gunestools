"use client";

import { GeneratorDeveloperWorkspace as BaseWorkspace } from "@/components/generator-developer-workspace";

export function PasswordGeneratorWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} slug="password-generator" />;
}
