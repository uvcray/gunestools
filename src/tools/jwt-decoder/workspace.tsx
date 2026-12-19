"use client";

import { DeveloperUtilityWorkspace as BaseWorkspace } from "@/components/developer-utility-workspace";

export function JwtDecoderWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} slug="jwt-decoder" />;
}
