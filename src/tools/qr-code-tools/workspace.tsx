"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { GeneratorDeveloperWorkspace } from "@/components/generator-developer-workspace";
import { QrScannerWorkspace } from "@/components/qr-scanner-workspace";

export function QrToolsWorkspace({ locale }: { locale: "en" | "tr" }) {
  const t = useTranslations("QrToolsWorkspace");
  const [tab, setTab] = useState<"generate" | "scan">("generate");

  return (
    <div className="workspace-card gen-workspace qr-tools-workspace">
      <div className="gen-actions" role="tablist" aria-label="QR tools">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "generate"}
          className={tab === "generate" ? "primary-button" : "secondary-button"}
          onClick={() => setTab("generate")}
        >
          {t("generate")}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "scan"}
          className={tab === "scan" ? "primary-button" : "secondary-button"}
          onClick={() => setTab("scan")}
        >
          {t("scan")}
        </button>
      </div>
      {tab === "generate" ? (
        <GeneratorDeveloperWorkspace slug="qr-code-generator" locale={locale} embedded />
      ) : (
        <QrScannerWorkspace locale={locale} embedded />
      )}
    </div>
  );
}
