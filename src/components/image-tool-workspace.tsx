"use client";

import { useEffect, useState } from "react";
import { useGlobalFileDrop } from "@/lib/global-file-drop";
import { useTranslations } from "next-intl";
import {
  FILE_LIMITS,
  hasCommonImageSignature,
  validateImageDimensions,
  validateFileSize,
} from "@/lib/file-validation";
import { Download, ImagePlus } from "lucide-react";
import { formatFileSize } from "@/lib/browser-files";
import { FileLoadingBanner } from "@/components/ui/file-loading-banner";
import { heightForWidth, widthForHeight } from "@/tools/image-resizer/logic";

type Props = { slug: string; locale: "en" | "tr" };

const allowed = new Set(["image/png", "image/jpeg", "image/webp", "image/gif", "image/bmp"]);
const heicExtensions = new Set(["heic", "heif"]);
const formats = {
  PNG: { mime: "image/png", ext: "png" },
  JPEG: { mime: "image/jpeg", ext: "jpg" },
};

function NumberField({
  label,
  value,
  onChange,
  max,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  max?: number;
}) {
  return (
    <label className="image-field">
      <span>{label}</span>
      <input
        type="number"
        min={1}
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

function canvasBlob(canvas: HTMLCanvasElement, mime: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Canvas export failed"))),
      mime,
      quality,
    ),
  );
}

async function decodeImage(src: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
}

export function ImageToolWorkspace({ slug, locale }: Props) {
  const t = useTranslations("ImageToolWorkspace");
  const [src, setSrc] = useState("");
  const [name, setName] = useState("image");
  const [size, setSize] = useState(0);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const [targetWidth, setTargetWidth] = useState(0);
  const [targetHeight, setTargetHeight] = useState(0);
  const [keepRatio, setKeepRatio] = useState(true);
  const [quality, setQuality] = useState(82);
  const [format, setFormat] = useState<keyof typeof formats>("JPEG");
  const [output, setOutput] = useState("");
  const [outputSize, setOutputSize] = useState(0);
  const [busy, setBusy] = useState(false);
  const [loadingFile, setLoadingFile] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  useEffect(
    () => () => {
      if (src) URL.revokeObjectURL(src);
    },
    [src],
  );
  useEffect(
    () => () => {
      if (output) URL.revokeObjectURL(output);
    },
    [output],
  );

  const onFile = async (file?: File) => {
    setError("");
    setStatus("");
    setOutput("");
    if (!file) return;
    if (!validateFileSize(file, FILE_LIMITS.imageBytes).ok) {
      setError(t("errorSize"));
      return;
    }
    const extension = file.name.toLowerCase().split(".").pop() ?? "";
    const isHeic =
      slug === "image-converter" &&
      (heicExtensions.has(extension) || ["image/heic", "image/heif"].includes(file.type));
    if (!isHeic && !allowed.has(file.type)) {
      setError(t("errorType"));
      return;
    }
    setLoadingFile(true);
    try {
      let inputBlob: Blob = file;
      if (isHeic) {
        const { heicTo } = await import("heic-to/csp");
        inputBlob = await heicTo({ blob: file, type: "image/jpeg", quality: 0.94 });
      } else if (!(await hasCommonImageSignature(file))) {
        setError(t("errorType"));
        setLoadingFile(false);
        return;
      }
      const url = URL.createObjectURL(inputBlob);
      const image = new Image();
      image.onload = () => {
        if (!validateImageDimensions(image.naturalWidth, image.naturalHeight).ok) {
          URL.revokeObjectURL(url);
          setError(t("errorSize"));
          setLoadingFile(false);
          return;
        }
        setSrc(url);
        setName(file.name.replace(/\.[^.]+$/, "") || "image");
        setSize(file.size);
        setWidth(image.naturalWidth);
        setHeight(image.naturalHeight);
        setTargetWidth(image.naturalWidth);
        setTargetHeight(image.naturalHeight);
        setStatus(t("success"));
        setLoadingFile(false);
      };
      image.onerror = () => {
        URL.revokeObjectURL(url);
        setError(t("errorType"));
        setLoadingFile(false);
      };
      image.src = url;
    } catch {
      setError(t("errorType"));
      setLoadingFile(false);
    }
  };

  useGlobalFileDrop((files) => {
    if (files[0]) void onFile(files[0]);
  }, !busy);

  const updateWidth = (next: number) => {
    setTargetWidth(next);
    if (keepRatio && width > 0) setTargetHeight(heightForWidth(next, width, height));
  };
  const updateHeight = (next: number) => {
    setTargetHeight(next);
    if (keepRatio && height > 0) setTargetWidth(widthForHeight(next, width, height));
  };

  const process = async () => {
    if (!src) return;
    setBusy(true);
    setError("");
    setStatus("");
    try {
      const image = await decodeImage(src);
      const canvas = document.createElement("canvas");
      const mime = formats[format].mime;
      const outputQuality = slug === "image-converter" ? 0.92 : quality / 100;
      if (slug === "image-resizer") {
        if (
          !Number.isSafeInteger(targetWidth) ||
          !Number.isSafeInteger(targetHeight) ||
          targetWidth < 1 ||
          targetHeight < 1 ||
          targetWidth > 12000 ||
          targetHeight > 12000
        )
          throw new Error("size");
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        if (!validateImageDimensions(canvas.width, canvas.height).ok) {
          throw new Error("size");
        }
      } else {
        canvas.width = width;
        canvas.height = height;
      }
      const context = canvas.getContext("2d");
      if (!context) throw new Error("canvas");
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await canvasBlob(canvas, mime, outputQuality);
      canvas.width = 0;
      canvas.height = 0;
      setOutput(URL.createObjectURL(blob));
      setOutputSize(blob.size);
      setStatus(t("success"));
    } catch {
      setError(t("errorProcess"));
    } finally {
      setBusy(false);
    }
  };

  const download = () => {
    if (!output) return;
    const link = document.createElement("a");
    link.href = output;
    link.download = `${name}-explore.${formats[format].ext}`;
    link.click();
  };

  return (
    <div className="workspace-card image-workspace">
      {loadingFile ? <FileLoadingBanner /> : null}
      {!src ? (
        <label className="image-upload">
          <ImagePlus size={27} />
          <strong>{t("upload")}</strong>
          <span>{t("uploadHint")}</span>
          <input
            type="file"
            accept={
              slug === "image-converter"
                ? "image/png,image/jpeg,image/webp,image/gif,image/bmp,.heic,.heif,image/heic,image/heif"
                : "image/png,image/jpeg,image/webp,image/gif,image/bmp"
            }
            disabled={busy || loadingFile}
            onChange={(event) => void onFile(event.target.files?.[0])}
          />
        </label>
      ) : (
        <>
          <div className="image-file-summary">
            <span>{name}</span>
            <small>
              {width} × {height} px · {formatFileSize(size)}
            </small>
            <label className="image-replace">
              {t("replace")}
              <input
                type="file"
                accept={
                  slug === "image-converter"
                    ? "image/png,image/jpeg,image/webp,image/gif,image/bmp,.heic,.heif,image/heic,image/heif"
                    : "image/png,image/jpeg,image/webp,image/gif,image/bmp"
                }
                disabled={busy}
                onChange={(event) => void onFile(event.target.files?.[0])}
              />
            </label>
          </div>
          {slug === "image-resizer" ? (
            <div className="image-controls">
              <NumberField
                label={t("width")}
                value={targetWidth}
                onChange={updateWidth}
                max={12000}
              />
              <NumberField
                label={t("height")}
                value={targetHeight}
                onChange={updateHeight}
                max={12000}
              />
              <label className="image-check">
                <input
                  type="checkbox"
                  checked={keepRatio}
                  onChange={(event) => setKeepRatio(event.target.checked)}
                />
                {t("keepRatio")}
              </label>
            </div>
          ) : null}
          {slug === "image-compressor" || slug === "image-converter" ? (
            <div className="image-controls">
              <label className="image-field">
                <span>{t("format")}</span>
                <select
                  value={format}
                  disabled={busy}
                  onChange={(event) => setFormat(event.target.value as keyof typeof formats)}
                >
                  {Object.keys(formats).map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
              {slug === "image-compressor" ? (
                <label className="image-field">
                  <span>
                    {t("quality")}: {quality}%
                  </span>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={quality}
                    disabled={busy}
                    onChange={(event) => setQuality(Number(event.target.value))}
                  />
                </label>
              ) : null}
            </div>
          ) : null}
          <div className="image-preview-grid">
            <div>
              <span className="workspace-label">{t("input")}</span>
              <div className="image-preview-frame">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt={locale === "tr" ? "Seçilen görsel" : "Selected image"} />
              </div>
            </div>
            {output ? (
              <div>
                <span className="workspace-label">{t("output")}</span>
                <div className="image-preview-frame">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={output} alt={locale === "tr" ? "İşlenmiş sonuç" : "Processed result"} />
                </div>
                <small className="image-output-size">{formatFileSize(outputSize)}</small>
              </div>
            ) : null}
          </div>
          <div className="image-actions">
            <button className="primary-button" onClick={process} disabled={busy}>
              {slug === "image-compressor"
                ? t("compress")
                : slug === "image-converter"
                  ? t("convert")
                  : t("process")}
            </button>
            {output ? (
              <button className="primary-button" onClick={download}>
                <Download size={15} />
                {t("download")}
              </button>
            ) : null}
          </div>
        </>
      )}
      {error ? (
        <p className="image-error" role="alert">
          {error}
        </p>
      ) : null}
      {status ? (
        <p className="image-status" role="status">
          {status}
        </p>
      ) : null}
      <p className="calc-local-note">{t("local")}</p>
    </div>
  );
}
