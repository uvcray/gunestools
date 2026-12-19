"use client";

import { ImageToolWorkspace } from "@/components/image-tool-workspace";

export function ColorPickerWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <ImageToolWorkspace locale={locale} slug="color-picker" />;
}
