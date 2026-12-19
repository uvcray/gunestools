"use client";

import { ImageToolWorkspace as BaseWorkspace } from "@/components/image-tool-workspace";

export function ImageConverterWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} slug="image-converter" />;
}
