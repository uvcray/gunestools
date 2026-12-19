"use client";

import { DeveloperUtilityWorkspace } from "@/components/developer-utility-workspace";

export function TimestampConverterWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <DeveloperUtilityWorkspace locale={locale} slug="timestamp-converter" />;
}
