"use client";

import { ImageToolWorkspace } from "@/components/image-tool-workspace";

export function ImageConverterWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <ImageToolWorkspace locale={locale} slug="image-converter" />;
}
