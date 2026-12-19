"use client";

import { ImageMetadataWorkspace as BaseWorkspace } from "@/components/image-metadata-workspace";

export function ImageMetadataCleanerWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} slug="image-metadata-cleaner" />;
}
