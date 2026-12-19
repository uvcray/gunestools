"use client";

import { ImageToolWorkspace as BaseWorkspace } from "@/components/image-tool-workspace";

export function ColorPickerWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} slug="color-picker" />;
}
