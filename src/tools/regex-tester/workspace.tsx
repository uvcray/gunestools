"use client";

import { DeveloperUtilityWorkspace as BaseWorkspace } from "@/components/developer-utility-workspace";

export function RegexTesterWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} slug="regex-tester" />;
}
