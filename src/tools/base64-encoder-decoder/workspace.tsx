"use client";

import { GeneratorDeveloperWorkspace } from "@/components/generator-developer-workspace";

export function Base64EncoderDecoderWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <GeneratorDeveloperWorkspace locale={locale} slug="base64-encoder-decoder" />;
}
