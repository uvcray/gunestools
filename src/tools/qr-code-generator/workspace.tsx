"use client";

import { GeneratorDeveloperWorkspace } from "@/components/generator-developer-workspace";

export function QrCodeGeneratorWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <GeneratorDeveloperWorkspace locale={locale} slug="qr-code-generator" />;
}
