"use client";

import { ImageToolWorkspace as BaseWorkspace } from "@/components/image-tool-workspace";

export function ImageCropperWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} slug="image-cropper" />;
}
