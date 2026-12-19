"use client";

import { DeveloperUtilityWorkspace } from "@/components/developer-utility-workspace";

export function RegexTesterWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <DeveloperUtilityWorkspace locale={locale} slug="regex-tester" />;
}
