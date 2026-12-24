"use client";
import { useRef, useState, type PointerEvent } from "react";
import { useGlobalFileDrop } from "@/lib/global-file-drop";
import { useTranslations } from "next-intl";
import {
  FILE_LIMITS,
  validatePdfMetadata,
  hasPdfSignature,
  validatePdfPageCount,
} from "@/lib/file-validation";
import { Download, FilePlus2, LoaderCircle, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import { FileLoadingBanner } from "@/components/ui/file-loading-banner";
import { downloadBlob as save } from "@/lib/browser-files";
import notoSansLatinExt from "@fontsource/noto-sans/files/noto-sans-latin-ext-400-normal.woff2";
export function PdfAdvancedWorkspace() {
  const t = useTranslations("PdfAdvancedWorkspace");
  const cancelRef = useRef(false);
  const insertUploadRef = useRef<HTMLLabelElement>(null);
  const [status, setStatus] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [insert, setInsert] = useState<File | null>(null);
  const [order, setOrder] = useState<number[]>([]);
  const [removed, setRemoved] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [loadingFile, setLoadingFile] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Blob | null>(null);
  const [signature, setSignature] = useState("");
  const [signatureImage, setSignatureImage] = useState("");
  const signatureCanvas = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);
  const [watermark, setWatermark] = useState("");
  const [addNumbers, setAddNumbers] = useState(false);
  const [startNumber, setStartNumber] = useState(1);
  const [position, setPosition] = useState<"left" | "center" | "right">("center");
  const load = async (f: File) => {
    setFile(null);
    setResult(null);
    setError("");
    setStatus("");
    setLoadingFile(true);
    try {
      const metadata = validatePdfMetadata(f);
      if (!metadata.ok || !(await hasPdfSignature(f))) {
        setError(t("format"));
        return;
      }
      const { PDFDocument } = await import("pdf-lib");
      const d = await PDFDocument.load(await f.arrayBuffer());
      if (!validatePdfPageCount(d.getPageCount()).ok) {
        setError(t("error"));
        return;
      }
      setFile(f);
      setOrder(d.getPageIndices());
      setRemoved([]);
    } catch {
      setError(t("error"));
    } finally {
      setLoadingFile(false);
    }
  };
  useGlobalFileDrop((files, target) => {
    if (!files[0] || busy) return;
    if (target instanceof Node && insertUploadRef.current?.contains(target)) {
      setInsert(files[0]);
      setError("");
      return;
    }
    void load(files[0]);
  }, !busy);
  const move = (i: number, delta: number) =>
    setOrder((prev) => {
      const next = [...prev],
        j = i + delta;
      if (j < 0 || j >= next.length) return prev;
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  const startDrawing = (event: PointerEvent<HTMLCanvasElement>) => {
    const canvas = event.currentTarget,
      rect = canvas.getBoundingClientRect(),
      context = canvas.getContext("2d");
    if (!context) return;
    drawing.current = true;
    canvas.setPointerCapture(event.pointerId);
    context.strokeStyle = "#111827";
    context.lineWidth = 2.5;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.beginPath();
    context.moveTo(
      ((event.clientX - rect.left) * canvas.width) / rect.width,
      ((event.clientY - rect.top) * canvas.height) / rect.height,
    );
  };
  const drawSignature = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const canvas = event.currentTarget,
      rect = canvas.getBoundingClientRect(),
      context = canvas.getContext("2d");
    if (!context) return;
    context.lineTo(
      ((event.clientX - rect.left) * canvas.width) / rect.width,
      ((event.clientY - rect.top) * canvas.height) / rect.height,
    );
    context.stroke();
  };
  const stopDrawing = () => {
    if (!drawing.current) return;
    drawing.current = false;
    if (signatureCanvas.current) setSignatureImage(signatureCanvas.current.toDataURL("image/png"));
    setSignature("");
  };
  const clearDrawing = () => {
    const canvas = signatureCanvas.current,
      context = canvas?.getContext("2d");
    if (canvas && context) context.clearRect(0, 0, canvas.width, canvas.height);
    setSignatureImage("");
  };
  const process = async () => {
    if (!file || busy) return;
    cancelRef.current = false;
    setBusy(true);
    setError("");
    setStatus("");
    try {
      const { PDFDocument, degrees, rgb } = await import("pdf-lib");
      const doc = await PDFDocument.load(await file.arrayBuffer());
      if (cancelRef.current) {
        setStatus(t("cancelled"));
        return;
      }
      if (!validatePdfPageCount(doc.getPageCount()).ok) throw Error("page-limit");
      let indices = order.filter((i) => !removed.includes(i));
      if (!indices.length || indices.length > FILE_LIMITS.pdfPages) throw Error("page-limit");
      if (insert) {
        const meta = validatePdfMetadata(insert);
        if (!meta.ok || !(await hasPdfSignature(insert))) throw Error("invalid-insert");
        const other = await PDFDocument.load(await insert.arrayBuffer());
        if (!validatePdfPageCount(other.getPageCount()).ok) throw Error("page-limit");
        const copied = await doc.copyPages(other, other.getPageIndices());
        const all = doc.getPages();
        copied.forEach((p) => doc.addPage(p));
        indices = [...indices, ...Array.from({ length: copied.length }, (_, i) => all.length + i)];
        if (indices.length > FILE_LIMITS.pdfPages) throw Error("page-limit");
      }
      const out = await PDFDocument.create();
      const pages = await out.copyPages(doc, indices);
      if (cancelRef.current) {
        setStatus(t("cancelled"));
        return;
      }
      pages.forEach((p) => out.addPage(p));
      if (signature.trim() || signatureImage || watermark.trim() || addNumbers) {
        const fontkit = (await import("@pdf-lib/fontkit")).default;
        const response = await fetch(notoSansLatinExt);
        if (!response.ok) throw Error("font");
        out.registerFontkit(fontkit);
        const font = await out.embedFont(new Uint8Array(await response.arrayBuffer()), {
          subset: false,
        });
        const signaturePng = signatureImage
          ? await out.embedPng(
              Uint8Array.from(atob(signatureImage.split(",")[1] ?? ""), (character) =>
                character.charCodeAt(0),
              ),
            )
          : null;
        const outputPages = out.getPages();
        for (let i = 0; i < outputPages.length; i++) {
          if (cancelRef.current) {
            setStatus(t("cancelled"));
            return;
          }
          const page = outputPages[i],
            { width, height } = page.getSize();
          if (signaturePng)
            page.drawImage(signaturePng, { x: width - 190, y: 44, width: 140, height: 48 });
          else if (signature.trim())
            page.drawText(signature.trim(), {
              x: width - 190,
              y: 48,
              size: 14,
              font,
              color: rgb(0.12, 0.18, 0.28),
            });
          if (watermark.trim())
            page.drawText(watermark.trim(), {
              x: width * 0.18,
              y: height * 0.52,
              size: 34,
              font,
              color: rgb(0.45, 0.48, 0.52),
              opacity: 0.22,
              rotate: degrees(-32),
              maxWidth: width * 0.68,
            });
          if (addNumbers) {
            const label = String(startNumber + i),
              w = font.widthOfTextAtSize(label, 9),
              x =
                position === "left" ? 36 : position === "right" ? width - w - 36 : (width - w) / 2;
            page.drawText(label, { x, y: 22, size: 9, font, color: rgb(0.25, 0.25, 0.25) });
          }
        }
      }
      const bytes = await out.save({ useObjectStreams: true });
      if (cancelRef.current) {
        setStatus(t("cancelled"));
        return;
      }
      setResult(new Blob([bytes.slice().buffer as ArrayBuffer], { type: "application/pdf" }));
    } catch {
      setError(t("error"));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="workspace-card pdf-workspace">
      <label className="pdf-upload">
        <FilePlus2 size={26} />
        <strong>{file ? t("add") : t("choose")}</strong>
        <input
          type="file"
          accept="application/pdf,.pdf"
          disabled={busy || loadingFile}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void load(f);
          }}
        />
      </label>
      {loadingFile ? <FileLoadingBanner /> : null}
      {file ? (
        <>
          <div className="pdf-list-heading">
            <strong>{file.name}</strong>
            <span>
              {order.length - removed.length} {t("pages")}
            </span>
          </div>
          <label className="pdf-upload" ref={insertUploadRef}>
            <span>{t("insert")}</span>
            <input
              type="file"
              accept="application/pdf,.pdf"
              disabled={busy}
              onChange={(e) => setInsert(e.target.files?.[0] ?? null)}
            />
          </label>
          <div className="pdf-file-list">
            {order.map((page, i) => (
              <div
                className="pdf-file-row"
                key={page}
                style={{ opacity: removed.includes(page) ? 0.4 : 1 }}
              >
                <span>
                  {t("pages")} {page + 1}
                </span>
                <button
                  type="button"
                  aria-label={t("up")}
                  disabled={busy || i === 0}
                  onClick={() => move(i, -1)}
                >
                  <ArrowUp size={15} />
                </button>
                <button
                  type="button"
                  aria-label={t("down")}
                  disabled={busy || i === order.length - 1}
                  onClick={() => move(i, 1)}
                >
                  <ArrowDown size={15} />
                </button>
                <button
                  type="button"
                  aria-label={t("remove")}
                  disabled={busy}
                  onClick={() =>
                    setRemoved((p) =>
                      p.includes(page) ? p.filter((x) => x !== page) : [...p, page],
                    )
                  }
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
          <div className="calc-fields">
            <label className="calc-field">
              <span>{t("signature")}</span>
              <input
                value={signature}
                onChange={(e) => {
                  setSignature(e.target.value);
                  if (e.target.value) clearDrawing();
                }}
                placeholder={t("signatureHint")}
              />
            </label>
            <div className="pdf-signature-pad">
              <span>{t("draw")}</span>
              <canvas
                ref={signatureCanvas}
                width={400}
                height={100}
                onPointerDown={startDrawing}
                onPointerMove={drawSignature}
                onPointerUp={stopDrawing}
                onPointerLeave={stopDrawing}
                aria-label={t("draw")}
              />
              <button type="button" className="text-button" onClick={clearDrawing}>
                {t("clearSignature")}
              </button>
            </div>
            <label className="calc-field">
              <span>{t("watermark")}</span>
              <input
                value={watermark}
                onChange={(e) => setWatermark(e.target.value)}
                placeholder={t("watermarkHint")}
              />
            </label>
            <label className="calc-field">
              <span>{t("start")}</span>
              <input
                type="number"
                min="0"
                max="999999"
                value={startNumber}
                onChange={(e) =>
                  setStartNumber(Math.max(0, Math.min(999999, Number(e.target.value) || 0)))
                }
              />
            </label>
            <label className="calc-field">
              <span>{t("position")}</span>
              <select
                value={position}
                onChange={(e) => setPosition(e.target.value as "left" | "center" | "right")}
              >
                <option value="left">{t("left")}</option>
                <option value="center">{t("center")}</option>
                <option value="right">{t("right")}</option>
              </select>
            </label>
          </div>
          <p className="tool-hint">{t("signatureNote")}</p>
          <label className="gen-checks">
            <input
              type="checkbox"
              checked={addNumbers}
              onChange={(e) => setAddNumbers(e.target.checked)}
            />
            {t("numbers")}
          </label>
        </>
      ) : (
        <p className="pdf-empty">{t("empty")}</p>
      )}
      <div className="pdf-actions">
        <button
          className="primary-button"
          disabled={!file || busy || order.every((i) => removed.includes(i))}
          onClick={process}
        >
          {busy ? (
            <>
              <LoaderCircle className="spin" size={15} />
              {t("working")}
            </>
          ) : (
            t("run")
          )}
        </button>
        {busy ? (
          <button
            className="secondary-button"
            onClick={() => {
              cancelRef.current = true;
            }}
          >
            {t("cancel")}
          </button>
        ) : null}
        {result ? (
          <button className="primary-button" onClick={() => save(result, "edited-document.pdf")}>
            <Download size={15} />
            {t("download")}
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
      <p className="calc-local-note">{t("local")}</p>
    </div>
  );
}
