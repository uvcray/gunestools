"use client";
import { useEffect, useRef, useState } from "react";
import { CloudUpload } from "lucide-react";
import { useTranslations } from "next-intl";
import { dispatchGlobalFileDrop } from "@/lib/global-file-drop";

export function GlobalFileDropzone() {
  const t = useTranslations("GlobalDrop");
  const [active, setActive] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const depth = useRef(0);

  useEffect(() => {
    const hasFiles = (event: DragEvent) =>
      Boolean(event.dataTransfer && Array.from(event.dataTransfer.types).includes("Files"));
    const enter = (event: DragEvent) => {
      if (!hasFiles(event)) return;
      depth.current += 1;
      setActive(true);
    };
    const over = (event: DragEvent) => {
      if (!hasFiles(event)) return;
      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
    };
    const leave = (event: DragEvent) => {
      if (!hasFiles(event)) return;
      depth.current = Math.max(0, depth.current - 1);
      if (depth.current === 0) setActive(false);
    };
    const drop = (event: DragEvent) => {
      if (!hasFiles(event)) return;
      depth.current = 0;
      setActive(false);
      event.preventDefault();
      const files = Array.from(event.dataTransfer?.files ?? []);
      if (files.length) {
        setAnnouncement(t("dropped", { count: files.length }));
        dispatchGlobalFileDrop(files, event.target);
      }
    };
    document.addEventListener("dragenter", enter);
    document.addEventListener("dragover", over);
    document.addEventListener("dragleave", leave);
    document.addEventListener("drop", drop);
    document.documentElement.dataset.globalDropReady = "true";
    return () => {
      document.removeEventListener("dragenter", enter);
      document.removeEventListener("dragover", over);
      document.removeEventListener("dragleave", leave);
      document.removeEventListener("drop", drop);
      delete document.documentElement.dataset.globalDropReady;
    };
  }, [t]);

  return (
    <>
      <div className="ui-sr-only" role="status" aria-live="polite">
        {active ? t("title") : announcement}
      </div>
      {active ? (
        <div className="global-file-drop-overlay" aria-hidden="true">
          <div className="global-file-drop-panel">
            <CloudUpload size={34} />
            <strong>{t("title")}</strong>
            <span>{t("description")}</span>
          </div>
        </div>
      ) : null}
    </>
  );
}
