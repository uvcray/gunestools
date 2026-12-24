"use client";

import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Download, Info, ShieldCheck } from "lucide-react";
import { downloadBlob } from "@/lib/browser-files";

export type KpiTone = "neutral" | "positive" | "negative" | "warning";
export type AlertTone = "info" | "success" | "warning" | "danger";

export function SectionCard({
  title,
  subtitle,
  actions,
  children,
  className = "",
  ariaLive,
}: {
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  ariaLive?: "polite" | "assertive";
}) {
  return (
    <section className={`ui-card${className ? ` ${className}` : ""}`} aria-live={ariaLive}>
      {title || subtitle || actions ? (
        <div className="ui-card-head">
          <div>
            {title ? <h3 className="ui-card-title">{title}</h3> : null}
            {subtitle ? <p className="ui-card-subtitle">{subtitle}</p> : null}
          </div>
          {actions ? <div className="ui-toolbar">{actions}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}

export function KpiGrid({ children }: { children: ReactNode }) {
  return <div className="ui-kpi-grid">{children}</div>;
}

export function KpiCard({
  label,
  value,
  hint,
  tone = "neutral",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: KpiTone;
}) {
  return (
    <div className="ui-kpi-card" data-tone={tone}>
      <span className="ui-kpi-label">{label}</span>
      <strong className="ui-kpi-value">{value}</strong>
      {hint ? <span className="ui-kpi-hint">{hint}</span> : null}
    </div>
  );
}

export function AlertBanner({
  tone = "info",
  role = "status",
  children,
}: {
  tone?: AlertTone;
  role?: "status" | "alert";
  children: ReactNode;
}) {
  const Icon =
    tone === "success"
      ? CheckCircle2
      : tone === "warning" || tone === "danger"
        ? AlertTriangle
        : Info;
  return (
    <div className="ui-alert" data-tone={tone} role={role}>
      <Icon size={16} aria-hidden="true" />
      <div>{children}</div>
    </div>
  );
}

export function StatusBadge({
  tone = "neutral",
  children,
}: {
  tone?: "neutral" | "low" | "medium" | "high" | "success" | "warning" | "danger";
  children: ReactNode;
}) {
  return (
    <span className="ui-badge" data-tone={tone}>
      {children}
    </span>
  );
}

export type BarDatum = {
  id: string;
  label: string;
  value: number;
  formattedValue: string;
  tone?: KpiTone;
};

export function BarBreakdown({ items, ariaLabel }: { items: BarDatum[]; ariaLabel: string }) {
  const maxAbs = Math.max(...items.map((item) => Math.abs(item.value)), 0);
  if (!items.length || maxAbs === 0) return null;

  return (
    <div className="ui-bar-list" role="list" aria-label={ariaLabel}>
      {items.map((item) => {
        const widthPct = Math.min(100, Math.max(2, (Math.abs(item.value) / maxAbs) * 100));
        return (
          <div className="ui-bar-row" role="listitem" key={item.id}>
            <span className="ui-bar-label">{item.label}</span>
            <div className="ui-bar-track" aria-hidden="true">
              <div
                className="ui-bar-fill"
                data-tone={item.tone ?? "neutral"}
                style={{ width: `${widthPct}%` }}
              />
            </div>
            <span className="ui-bar-value">{item.formattedValue}</span>
          </div>
        );
      })}
    </div>
  );
}

export function MethodologyNote({
  localText,
  noteText,
  disclaimerText,
}: {
  localText: string;
  noteText?: string;
  disclaimerText?: string;
}) {
  return (
    <aside className="ui-methodology">
      <div className="ui-methodology-row">
        <ShieldCheck size={15} aria-hidden="true" />
        <span>{localText}</span>
      </div>
      {noteText ? <div>{noteText}</div> : null}
      {disclaimerText ? <div>{disclaimerText}</div> : null}
    </aside>
  );
}

export function ExportButton({
  label,
  filename,
  content,
  mimeType = "text/plain;charset=utf-8",
  disabled = false,
}: {
  label: string;
  filename: string;
  content: string;
  mimeType?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      className="secondary-button"
      disabled={disabled || !content}
      onClick={() => {
        downloadBlob(new Blob([content], { type: mimeType }), filename);
      }}
    >
      <Download size={14} aria-hidden="true" />
      {label}
    </button>
  );
}
