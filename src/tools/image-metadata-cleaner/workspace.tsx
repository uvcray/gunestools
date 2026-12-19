"use client";

import { ImageMetadataWorkspace } from "@/components/image-metadata-workspace";

export function ImageMetadataCleanerWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <ImageMetadataWorkspace locale={locale} slug="image-metadata-cleaner" />;
}
