"use client";

import { GeneratorDeveloperWorkspace } from "@/components/generator-developer-workspace";

export function UrlEncoderDecoderWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <GeneratorDeveloperWorkspace locale={locale} slug="url-encoder-decoder" />;
}
