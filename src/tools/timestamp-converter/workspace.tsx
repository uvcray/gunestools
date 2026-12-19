"use client";

import { DeveloperUtilityWorkspace as BaseWorkspace } from "@/components/developer-utility-workspace";

export function TimestampConverterWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} slug="timestamp-converter" />;
}
