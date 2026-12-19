"use client";

import { DeveloperUtilityWorkspace } from "@/components/developer-utility-workspace";

export function JwtDecoderWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <DeveloperUtilityWorkspace locale={locale} slug="jwt-decoder" />;
}
