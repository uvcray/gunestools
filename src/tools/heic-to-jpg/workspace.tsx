"use client";

import { ImageMetadataWorkspace as BaseWorkspace } from "@/components/image-metadata-workspace";

export function HeicToJpgWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} slug="heic-to-jpg" />;
}
