"use client";

import { ImageToolWorkspace } from "@/components/image-tool-workspace";

export function ImageCropperWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <ImageToolWorkspace locale={locale} slug="image-cropper" />;
}
