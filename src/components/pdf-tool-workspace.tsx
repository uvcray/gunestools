"use client";

import { useRef, useState } from "react";
import {
  FILE_LIMITS,
  validateFileCount,
  validatePdfMetadata,
  hasPdfSignature,
  validatePdfPageCount,
  validateImageDimensions,
  hasCommonImageSignature,
} from "@/lib/file-validation";
import { Download, FilePlus2, FileText, LoaderCircle, Trash2 } from "lucide-react";
import { downloadBlob, formatFileSize } from "@/lib/browser-files";

type Props = { slug: string; locale: "en" | "tr" };
const copy = {
  en: {
    choose: "Choose files",
    pdfHint: "PDF files, up to 50 MB each. Maximum 20 files.",
    imageHint: "PNG, JPEG or WebP images. Maximum 20 files.",
    addMore: "Add more files",
    run: "Process files",
    working: "Processing…",
    download: "Download result",
    remove: "Remove",
    pages: "Pages",
    pageLimit: "PDF rendering is limited to 30 pages per file.",
    splitHint: "Each page will become a separate PDF inside a ZIP archive.",
    rotate: "Rotation",
    left: "Rotate 90° left",
    right: "Rotate 90° right",
    format: "Image format",
    png: "PNG",
    jpeg: "JPEG",
    quality: "JPEG quality",
    input: "Selected files",
    result: "Your result is ready",
    local: "Files are processed locally in your browser. They are not uploaded.",
    errorType: "One or more files have an unsupported or invalid format.",
    errorSize: "File size or file count exceeds the supported limit.",
    errorPassword:
      "This PDF may be encrypted or password protected. Remove the password and try again.",
    errorProcess:
      "Could not process these files. The PDF may be damaged, unsupported or contain restricted content.",
    empty: "Select files to get started.",
    total: "Total size",
    selectPdf: "Select PDF files",
    selectImages: "Select image files",
    pdf: "PDF",
    images: "Images",
    cancel: "Cancel processing",
    cancelled: "Processing cancelled.",
  },
  tr: {
    choose: "Dosya seç",
    pdfHint: "PDF dosyaları, her biri en fazla 50 MB. En fazla 20 dosya.",
    imageHint: "PNG, JPEG veya WebP görseller. En fazla 20 dosya.",
    addMore: "Dosya ekle",
    run: "Dosyaları işle",
    working: "İşleniyor…",
    download: "Sonucu indir",
    remove: "Kaldır",
    pages: "Sayfa",
    pageLimit: "PDF görüntüleme dosya başına 30 sayfayla sınırlıdır.",
    splitHint: "Her sayfa ZIP arşivinde ayrı bir PDF dosyası olarak hazırlanır.",
    rotate: "Döndürme",
    left: "Sola 90° döndür",
    right: "Sağa 90° döndür",
    format: "Görsel formatı",
    png: "PNG",
    jpeg: "JPEG",
    quality: "JPEG kalitesi",
    input: "Seçilen dosyalar",
    result: "Sonucun hazır",
    local: "Dosyaların tarayıcında yerel olarak işlenir. Sunucuya yüklenmez.",
    errorType: "Bir veya daha fazla dosyanın formatı desteklenmiyor veya dosya geçersiz.",
    errorSize: "Dosya boyutu veya dosya sayısı desteklenen sınırı aşıyor.",
    errorPassword: "PDF şifreli veya parola korumalı olabilir. Parolayı kaldırıp tekrar dene.",
    errorProcess:
      "Dosyalar işlenemedi. PDF hasarlı, desteklenmeyen veya kısıtlı içerik barındırıyor olabilir.",
    empty: "Başlamak için dosya seç.",
    total: "Toplam boyut",
    selectPdf: "PDF dosyalarını seç",
    selectImages: "Görsel dosyalarını seç",
    pdf: "PDF",
    images: "Görseller",
    cancel: "İşlemi iptal et",
    cancelled: "İşlem iptal edildi.",
  },
};
const MAX_TOTAL = FILE_LIMITS.totalBytes,
  MAX_FILES = FILE_LIMITS.fileCount;
async function canvasBlob(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Canvas export failed"))),
      type,
      quality,
    ),
  );
}
function isPdf(bytes: Uint8Array) {
  return new TextDecoder().decode(bytes.slice(0, 5)) === "%PDF-";
}
export function PdfToolWorkspace({ slug, locale }: Props) {
  const t = copy[locale];
  const cancelRef = useRef(false);
  const pdfWorkerRef = useRef<Worker | null>(null);
  const pdfWorkerRequestRef = useRef(0);
  const imageMode = slug === "image-to-pdf";
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [result, setResult] = useState<Blob | null>(null);
  const [resultName, setResultName] = useState("");
  const [angle, setAngle] = useState(90);
  const [format, setFormat] = useState<"png" | "jpeg">("png");
  const [quality, setQuality] = useState(88);
  const total = files.reduce((n, f) => n + f.size, 0);
  const addFiles = async (incoming: FileList | null) => {
    if (!incoming) return;
    setError("");
    setStatus("");
    setResult(null);
    const list = Array.from(incoming);
    const next = [...files, ...list];
    if (!validateFileCount(next, MAX_FILES, MAX_TOTAL).ok) {
      setError(t.errorSize);
      return;
    }
    const allowed = (
      await Promise.all(
        list.map(async (f) =>
          imageMode
            ? ["image/png", "image/jpeg", "image/webp"].includes(f.type) &&
              f.size <= FILE_LIMITS.imageBytes &&
              (await hasCommonImageSignature(f))
            : validatePdfMetadata(f).ok,
        ),
      )
    ).every(Boolean);
    if (!allowed) {
      setError(t.errorType);
      return;
    }
    setFiles(next);
  };
  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
    setResult(null);
    setError("");
  };
  const process = async () => {
    if (!files.length || busy) return;
    cancelRef.current = false;
    setBusy(true);
    setError("");
    setStatus("");
    setResult(null);
    try {
      const { PDFDocument, degrees } = await import("pdf-lib");
      const usePdfWorker =
        typeof Worker !== "undefined" &&
        ["pdf-merger", "pdf-splitter", "pdf-rotate"].includes(slug);
      if (!imageMode) {
        for (const file of files) {
          if (cancelRef.current) throw new Error("cancelled");
          if (!validatePdfMetadata(file).ok || !(await hasPdfSignature(file)))
            throw new Error("format");
          if (!usePdfWorker) {
            const inspected = await PDFDocument.load(await file.arrayBuffer());
            if (!validatePdfPageCount(inspected.getPageCount()).ok) throw new Error("pages");
          }
        }
      } else {
        for (const file of files) {
          if (cancelRef.current) throw new Error("cancelled");
          const bitmap = await createImageBitmap(file);
          const valid = validateImageDimensions(bitmap.width, bitmap.height);
          bitmap.close();
          if (!valid.ok) throw new Error("pages");
        }
      }
      let blob: Blob | null = null;
      let filename = "";
      let workerProcessed = false;

      if (usePdfWorker) {
        let worker: Worker | null = null;
        try {
          worker = new Worker(new URL("../workers/pdf-transform.worker.ts", import.meta.url), {
            type: "module",
          });
        } catch {
          worker = null;
        }

        if (worker) {
          const requestId = ++pdfWorkerRequestRef.current;
          pdfWorkerRef.current = worker;
          try {
            const buffers = await Promise.all(files.map((file) => file.arrayBuffer()));
            blob = await new Promise<Blob>((resolve, reject) => {
              worker!.onmessage = (
                event: MessageEvent<
                  | { id: number; type: "result"; blob: Blob }
                  | { id: number; type: "cancelled" }
                  | { id: number; type: "error"; message: string }
                >,
              ) => {
                const response = event.data;
                if (response.id !== requestId) return;
                if (response.type === "result") resolve(response.blob);
                else if (response.type === "cancelled") reject(new Error("cancelled"));
                else reject(new Error(response.message));
              };
              worker!.onerror = () => reject(new Error("worker-failed"));
              worker!.onmessageerror = () => reject(new Error("worker-failed"));
              worker!.postMessage(
                {
                  type: "process",
                  id: requestId,
                  slug,
                  files: files.map((file, index) => ({ name: file.name, buffer: buffers[index] })),
                  angle,
                  pdfPagesLimit: FILE_LIMITS.pdfPages,
                  zipEntriesLimit: FILE_LIMITS.zipEntries,
                },
                buffers,
              );
            });
            if (slug === "pdf-merger") {
              filename = `${files[0].name.replace(/\.pdf$/i, "")}-merged.pdf`;
            } else if (slug === "pdf-splitter") {
              filename = `${files[0].name.replace(/\.pdf$/i, "")}${files.length > 1 ? `-and-${files.length - 1}-more` : ""}-split-pages.zip`;
            } else {
              filename = `${files[0].name.replace(/\.pdf$/i, "")}-rotated.pdf`;
            }
            workerProcessed = true;
          } catch (workerError) {
            const message = workerError instanceof Error ? workerError.message : "";
            if (cancelRef.current || message === "cancelled") throw new Error("cancelled");
            if (
              message !== "worker-failed" &&
              !(workerError instanceof DOMException && workerError.name === "DataCloneError")
            ) {
              throw workerError;
            }
          } finally {
            if (pdfWorkerRef.current === worker) pdfWorkerRef.current = null;
            worker.terminate();
          }
        }
      }

      if (!workerProcessed && slug === "pdf-merger") {
        if (files.length < 2) throw new Error("files");
        const merged = await PDFDocument.create();
        let mergedPageCount = 0;
        for (const file of files) {
          if (cancelRef.current) throw new Error("cancelled");
          const bytes = new Uint8Array(await file.arrayBuffer());
          if (!isPdf(bytes)) throw new Error("format");
          const source = await PDFDocument.load(bytes);
          if (!validatePdfPageCount(source.getPageCount()).ok) throw new Error("pages");
          mergedPageCount += source.getPageCount();
          if (mergedPageCount > FILE_LIMITS.pdfPages) throw new Error("pages");
          const pages = await merged.copyPages(source, source.getPageIndices());
          pages.forEach((p) => merged.addPage(p));
        }
        const bytes = await merged.save({ useObjectStreams: true });
        blob = new Blob([bytes.slice().buffer as ArrayBuffer], { type: "application/pdf" });
        filename = `${files[0].name.replace(/\.pdf$/i, "")}-merged.pdf`;
      } else if (!workerProcessed && slug === "pdf-splitter") {
        const JSZip = (await import("jszip")).default;
        const zip = new JSZip();
        let splitPageCount = 0;
        for (let f = 0; f < files.length; f++) {
          if (cancelRef.current) throw new Error("cancelled");
          const bytes = new Uint8Array(await files[f].arrayBuffer());
          if (!isPdf(bytes)) throw new Error("format");
          const source = await PDFDocument.load(bytes);
          if (!validatePdfPageCount(source.getPageCount()).ok) throw new Error("pages");
          for (let i = 0; i < source.getPageCount(); i++) {
            if (cancelRef.current) throw new Error("cancelled");
            splitPageCount++;
            if (splitPageCount > FILE_LIMITS.zipEntries) throw new Error("pages");
            const part = await PDFDocument.create();
            const [page] = await part.copyPages(source, [i]);
            part.addPage(page);
            const out = await part.save({ useObjectStreams: true });
            zip.file(`${files[f].name.replace(/\.pdf$/i, "")}-page-${i + 1}.pdf`, out);
          }
        }
        blob = await zip.generateAsync({ type: "blob" });
        filename = `${files[0].name.replace(/\.pdf$/i, "")}${files.length > 1 ? `-and-${files.length - 1}-more` : ""}-split-pages.zip`;
      } else if (!workerProcessed && slug === "pdf-rotate") {
        if (files.length !== 1) throw new Error("files");
        const bytes = new Uint8Array(await files[0].arrayBuffer());
        if (!isPdf(bytes)) throw new Error("format");
        const doc = await PDFDocument.load(bytes);
        if (!validatePdfPageCount(doc.getPageCount()).ok) throw new Error("pages");
        doc
          .getPages()
          .forEach((page) =>
            page.setRotation(degrees((page.getRotation().angle + angle + 360) % 360)),
          );
        const out = await doc.save({ useObjectStreams: true });
        blob = new Blob([out.slice().buffer as ArrayBuffer], { type: "application/pdf" });
        filename = `${files[0].name.replace(/\.pdf$/i, "")}-rotated.pdf`;
      } else if (!workerProcessed && slug === "pdf-to-image") {
        if (files.length !== 1) throw new Error("files");
        const bytes = new Uint8Array(await files[0].arrayBuffer());
        if (!isPdf(bytes)) throw new Error("format");
        const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
        pdfjs.GlobalWorkerOptions.workerSrc = new URL(
          "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
          import.meta.url,
        ).toString();
        const pdf = await pdfjs.getDocument({ data: bytes }).promise;
        if (pdf.numPages > FILE_LIMITS.renderedPdfPages) {
          await pdf.destroy();
          throw new Error("pages");
        }
        const JSZip = (await import("jszip")).default;
        const zip = new JSZip();
        try {
          for (let pageNo = 1; pageNo <= pdf.numPages; pageNo++) {
            if (cancelRef.current) throw new Error("cancelled");
            const page = await pdf.getPage(pageNo);
            const viewport = page.getViewport({ scale: 1.5 });
            if (viewport.width * viewport.height > 40_000_000) {
              page.cleanup();
              throw new Error("pages");
            }
            const canvas = document.createElement("canvas");
            canvas.width = Math.ceil(viewport.width);
            canvas.height = Math.ceil(viewport.height);
            try {
              const ctx = canvas.getContext("2d");
              if (!ctx) throw new Error("canvas");
              await page.render({ canvasContext: ctx, viewport }).promise;
              const mime = format === "png" ? "image/png" : "image/jpeg";
              const image = await canvasBlob(canvas, mime, quality / 100);
              zip.file(`page-${pageNo}.${format}`, image);
            } finally {
              canvas.width = 0;
              canvas.height = 0;
              page.cleanup();
            }
          }
        } finally {
          await pdf.destroy();
        }
        if (cancelRef.current) throw new Error("cancelled");
        blob = await zip.generateAsync({ type: "blob" });
        filename = `${files[0].name.replace(/\.pdf$/i, "")}-pages-${format}.zip`;
      } else if (!workerProcessed && slug === "image-to-pdf") {
        const doc = await PDFDocument.create();
        for (const file of files) {
          if (cancelRef.current) throw new Error("cancelled");
          let bytes = new Uint8Array(await file.arrayBuffer());
          let image;
          if (file.type === "image/png") image = await doc.embedPng(bytes);
          else if (file.type === "image/jpeg") image = await doc.embedJpg(bytes);
          else {
            const url = URL.createObjectURL(file);
            try {
              const img = new Image();
              img.src = url;
              await img.decode();
              const canvas = document.createElement("canvas");
              canvas.width = img.naturalWidth;
              canvas.height = img.naturalHeight;
              const ctx = canvas.getContext("2d");
              if (!ctx) throw new Error("canvas");
              ctx.drawImage(img, 0, 0);
              const converted = await canvasBlob(canvas, "image/jpeg", 0.92);
              bytes = new Uint8Array(await converted.arrayBuffer());
              image = await doc.embedJpg(bytes);
            } finally {
              URL.revokeObjectURL(url);
            }
          }
          const scale = Math.min(1, 1440 / Math.max(image.width, image.height));
          const page = doc.addPage([image.width * scale, image.height * scale]);
          page.drawImage(image, {
            x: 0,
            y: 0,
            width: image.width * scale,
            height: image.height * scale,
          });
        }
        const out = await doc.save({ useObjectStreams: true });
        blob = new Blob([out.slice().buffer as ArrayBuffer], { type: "application/pdf" });
        filename = `${files[0].name.replace(/\.[^.]+$/, "")}-converted.pdf`;
      } else if (!workerProcessed) throw new Error("tool");
      if (!blob) throw new Error("process");
      if (cancelRef.current) {
        setStatus(t.cancelled);
        return;
      }
      setResult(blob);
      setResultName(filename);
      setStatus(t.result);
    } catch (err) {
      const message = err instanceof Error ? err.message : "";
      if (message === "cancelled") setStatus(t.cancelled);
      else setError(message.toLowerCase().includes("encrypt") ? t.errorPassword : t.errorProcess);
    } finally {
      setBusy(false);
    }
  };
  const isMulti = slug === "pdf-merger" || slug === "pdf-splitter" || imageMode;
  const canRun = files.length > 0 && (isMulti || files.length === 1);
  return (
    <div className="workspace-card pdf-workspace">
      <label className="pdf-upload">
        <FilePlus2 size={27} />
        <strong>{files.length ? t.addMore : imageMode ? t.selectImages : t.selectPdf}</strong>
        <span>{imageMode ? t.imageHint : t.pdfHint}</span>
        <input
          type="file"
          multiple={isMulti}
          disabled={busy}
          accept={imageMode ? "image/png,image/jpeg,image/webp" : "application/pdf,.pdf"}
          onChange={(e) => {
            void addFiles(e.target.files);
          }}
        />
      </label>
      {files.length ? (
        <div className="pdf-file-list">
          <div className="pdf-list-heading">
            <strong>
              {t.input} ({files.length})
            </strong>
            <span>
              {t.total}: {formatFileSize(total)}
            </span>
          </div>
          {files.map((file, index) => (
            <div className="pdf-file-row" key={`${file.name}-${index}`}>
              <FileText size={17} />
              <span>{file.name}</span>
              <small>{formatFileSize(file.size)}</small>
              <button
                type="button"
                disabled={busy}
                onClick={() => removeFile(index)}
                aria-label={t.remove}
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="pdf-empty">{t.empty}</p>
      )}
      {slug === "pdf-splitter" ? <p className="pdf-note">{t.splitHint}</p> : null}
      {slug === "pdf-rotate" ? (
        <div className="pdf-settings">
          <label>
            {t.rotate}
            <select value={angle} onChange={(e) => setAngle(Number(e.target.value))}>
              <option value={-90}>{t.left}</option>
              <option value={90}>{t.right}</option>
            </select>
          </label>
        </div>
      ) : null}
      {slug === "pdf-to-image" ? (
        <div className="pdf-settings">
          <label>
            {t.format}
            <select value={format} onChange={(e) => setFormat(e.target.value as "png" | "jpeg")}>
              <option value="png">{t.png}</option>
              <option value="jpeg">{t.jpeg}</option>
            </select>
          </label>
          {format === "jpeg" ? (
            <label>
              {t.quality}: {quality}%
              <input
                type="range"
                min="40"
                max="100"
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
              />
            </label>
          ) : null}
          <p>{t.pageLimit}</p>
        </div>
      ) : null}
      <div className="pdf-actions">
        <button className="primary-button" disabled={!canRun || busy} onClick={process}>
          {busy ? (
            <>
              <LoaderCircle size={15} className="spin" /> {t.working}
            </>
          ) : (
            t.run
          )}
        </button>
        {busy ? (
          <button
            className="secondary-button"
            onClick={() => {
              cancelRef.current = true;
              pdfWorkerRef.current?.postMessage({
                type: "cancel",
                id: pdfWorkerRequestRef.current,
              });
            }}
          >
            {t.cancel}
          </button>
        ) : null}
        {result ? (
          <button className="primary-button" onClick={() => downloadBlob(result, resultName, 1500)}>
            <Download size={15} />
            {t.download}
          </button>
        ) : null}
      </div>
      {error ? (
        <p className="pdf-error" role="alert">
          {error}
        </p>
      ) : null}
      {status ? (
        <p className="pdf-status" role="status">
          {status}
        </p>
      ) : null}
      <p className="calc-local-note">{t.local}</p>
    </div>
  );
}
