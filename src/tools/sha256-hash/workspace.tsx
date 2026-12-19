"use client";

import { DeveloperUtilityWorkspace as BaseWorkspace } from "@/components/developer-utility-workspace";

export function Sha256HashWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} slug="sha256-hash" />;
}
