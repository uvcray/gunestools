"use client";

import { useState } from "react";
import { useGlobalFileDrop } from "@/lib/global-file-drop";
import { useTranslations } from "next-intl";
import { Download, FilePlus2, LoaderCircle, Copy } from "lucide-react";
import {
  FILE_LIMITS,
  hasPdfSignature,
  validatePdfMetadata,
  validatePdfPageCount,
} from "@/lib/file-validation";
import { normalizePdfPageText } from "@/tools/pdf-text-extractor/logic";

type Props = { slug: "pdf-text-extractor"; locale: "en" | "tr" };

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function PdfUtilityWorkspace(_props: Props) {
  const t = useTranslations("PdfWorkspace");
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<string[]>([]);
  const [selected, setSelected] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const extract = async () => {
    if (!file || busy) return;
    setBusy(true);
    setError("");
    setPages([]);
    try {
      if (!validatePdfMetadata(file).ok || !(await hasPdfSignature(file))) {
        throw new Error("pdf");
      }
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
        import.meta.url,
      ).toString();
      const pdf = await pdfjs.getDocument({
        data: new Uint8Array(await file.arrayBuffer()),
      }).promise;
      if (!validatePdfPageCount(pdf.numPages).ok || pdf.numPages > FILE_LIMITS.pdfPages) {
        throw new Error("pages");
      }
      const result: string[] = [];
      try {
        for (let index = 1; index <= pdf.numPages; index++) {
          const page = await pdf.getPage(index);
          const content = await page.getTextContent();
          result.push(normalizePdfPageText(content.items));
          page.cleanup();
        }
      } finally {
        await pdf.destroy();
      }
      setPages(result);
      setSelected(0);
    } catch {
      setError(t("error"));
    } finally {
      setBusy(false);
    }
  };

  useGlobalFileDrop((files) => {
    if (files[0]) {
      setFile(files[0]);
      setPages([]);
      setSelected(0);
      setError("");
    }
  }, !busy);

  const extracted = pages
    .map((page, index) => `--- ${t("page")} ${index + 1} ---\n${page}`)
    .join("\n\n");

  return (
    <div className="workspace-card pdf-workspace">
      <label className="pdf-upload">
        <FilePlus2 size={24} />
        <strong>{file?.name ?? t("choose")}</strong>
        <input
          type="file"
          accept=".pdf,application/pdf"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
      </label>
      <div className="pdf-actions">
        <button className="primary-button" disabled={!file || busy} onClick={extract}>
          {busy ? <LoaderCircle className="spin" size={15} /> : null}
          {t("extract")}
        </button>
        {pages.length > 0 ? (
          <>
            <button
              className="secondary-button"
              onClick={() => void navigator.clipboard.writeText(extracted)}
            >
              <Copy size={15} />
              {t("copy")}
            </button>
            <button
              className="secondary-button"
              onClick={() =>
                save(
                  new Blob([extracted], { type: "text/plain;charset=utf-8" }),
                  file ? file.name.replace(/\.pdf$/i, "") + ".txt" : "extracted.txt",
                )
              }
            >
              <Download size={15} />
              {t("download")}
            </button>
          </>
        ) : null}
      </div>
      {pages.length > 0 ? (
        <>
          <label className="calc-field">
            <span>{t("page")}</span>
            <select
              value={selected}
              onChange={(event) => setSelected(Number(event.target.value))}
            >
              {pages.map((_, index) => (
                <option key={index} value={index}>
                  {t("page")} {index + 1}
                </option>
              ))}
            </select>
          </label>
          <pre className="result-text">{pages[selected] || t("empty")}</pre>
        </>
      ) : null}
      {error ? (
        <p className="pdf-error" role="alert">
          {error}
        </p>
      ) : null}
      <p className="calc-local-note">{t("local")} {t("limit")}</p>
    </div>
  );
}
