"use client";

import { DeveloperUtilityWorkspace } from "@/components/developer-utility-workspace";

export function Sha256HashWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <DeveloperUtilityWorkspace locale={locale} slug="sha256-hash" />;
}
