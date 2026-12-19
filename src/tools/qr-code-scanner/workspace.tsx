"use client";

import { QrScannerWorkspace } from "@/components/qr-scanner-workspace";

export function QrCodeScannerWorkspace({ locale }: { locale: "en" | "tr" }) {
  return <QrScannerWorkspace locale={locale} />;
}
