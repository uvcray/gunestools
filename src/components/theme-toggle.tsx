"use client";

import { useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useLocale } from "next-intl";

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const locale = useLocale();
  const mounted = useSyncExternalStore(subscribe, getClientSnapshot, getServerSnapshot);
  if (!mounted) return <div className="theme-toggle" aria-hidden="true" />;

  const current = theme ?? "system";
  const next = current === "system" ? "light" : current === "light" ? "dark" : "system";
  const labels = {
    tr: { system: "sistem", light: "açık", dark: "koyu" },
    en: { system: "system", light: "light", dark: "dark" },
  } as const;
  const language = locale === "tr" ? "tr" : "en";
  const currentLabel =
    labels[language][current as keyof typeof labels.en] ?? labels[language].system;
  const nextLabel = labels[language][next];
  const Icon = current === "system" ? Monitor : (resolvedTheme ?? current) === "dark" ? Moon : Sun;
  const ariaLabel =
    language === "tr"
      ? `Tema: ${currentLabel}. ${nextLabel} tema tercihine geç.`
      : `Theme: ${currentLabel}. Switch to ${nextLabel} theme preference.`;

  return (
    <button
      className="theme-toggle"
      type="button"
      onClick={() => setTheme(next)}
      aria-label={ariaLabel}
      title={ariaLabel}
    >
      <Icon size={18} strokeWidth={1.8} />
    </button>
  );
}
