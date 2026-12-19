"use client";

import { ImageMetadataWorkspace } from "@/components/image-metadata-workspace";

export function HeicToJpgWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <ImageMetadataWorkspace locale={locale} slug="heic-to-jpg" />;
}
