"use client";

import { ImageCompressorWorkspace as BaseWorkspace } from "@/components/image-compressor-workspace";

export function ImageCompressorWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} />;
}
