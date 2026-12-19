"use client";

import { QrScannerWorkspace as BaseWorkspace } from "@/components/qr-scanner-workspace";

export function QrCodeScannerWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <BaseWorkspace locale={locale} />;
}
