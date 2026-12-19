"use client";

import { GeneratorDeveloperWorkspace as BaseWorkspace } from "@/components/generator-developer-workspace";

export function UrlEncoderDecoderWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} slug="url-encoder-decoder" />;
}
