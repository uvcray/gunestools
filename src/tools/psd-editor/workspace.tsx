"use client";

import { PsdEditorWorkspace as BaseWorkspace } from "@/components/psd-editor-workspace";

export function PsdEditorWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} />;
}
