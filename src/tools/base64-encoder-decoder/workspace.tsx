"use client";

import { GeneratorDeveloperWorkspace as BaseWorkspace } from "@/components/generator-developer-workspace";

export function Base64EncoderDecoderWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} slug="base64-encoder-decoder" />;
}
