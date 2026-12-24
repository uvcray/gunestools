"use client";

import { LoaderCircle } from "lucide-react";
import { useLocale } from "next-intl";

export function FileLoadingBanner({ label, detail }: { label?: string; detail?: string }) {
  const locale = useLocale();
  const text = label ?? (locale === "tr" ? "Yükleniyor…" : "Loading…");

  return (
    <div className="el-file-loading" role="status" aria-live="polite">
      <LoaderCircle className="el-spin" size={16} aria-hidden="true" />
      <span>
        <strong>{text}</strong>
        {detail ? <small>{detail}</small> : null}
      </span>
    </div>
  );
}
