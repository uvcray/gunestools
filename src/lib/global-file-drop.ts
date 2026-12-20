"use client";

import { useEffect } from "react";

export const GLOBAL_FILE_DROP_EVENT = "gunestools:global-file-drop";

type GlobalFileDropDetail = { files: File[]; target: EventTarget | null };

export function dispatchGlobalFileDrop(files: File[], target: EventTarget | null): void {
  if (typeof window === "undefined" || files.length === 0) return;
  window.dispatchEvent(
    new CustomEvent<GlobalFileDropDetail>(GLOBAL_FILE_DROP_EVENT, {
      detail: { files, target },
    }),
  );
}

export function useGlobalFileDrop(
  onFiles: (files: File[], target: EventTarget | null) => void,
  enabled = true,
): void {
  useEffect(() => {
    if (!enabled) return;
    const handleDrop = (event: Event) => {
      const detail = (event as CustomEvent<GlobalFileDropDetail>).detail;
      if (!Array.isArray(detail?.files) || !detail.files.every((file) => file instanceof File))
        return;
      onFiles(detail.files, detail.target ?? null);
    };
    window.addEventListener(GLOBAL_FILE_DROP_EVENT, handleDrop);
    return () => window.removeEventListener(GLOBAL_FILE_DROP_EVENT, handleDrop);
  }, [enabled, onFiles]);
}
