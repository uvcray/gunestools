"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import {
  FILE_LIMITS,
  hasCommonImageSignature,
  validateImageDimensions,
  validateFileSize,
} from "@/lib/file-validation";
import { Download, ImagePlus, Copy, Check } from "lucide-react";
import { formatFileSize } from "@/lib/browser-files";

type Props = { slug: string; locale: "en" | "tr" };
const text = {
  en: {
    upload: "Choose an image",
    uploadHint:
      "PNG, JPEG, WebP, GIF or BMP. GIF and BMP can be converted to JPEG. Animated GIFs use the first frame. Maximum file size 20 MB.",
    input: "Image",
    output: "Processed image",
    dimensions: "Dimensions",
    fileSize: "File size",
    width: "Width (px)",
    height: "Height (px)",
    keepRatio: "Keep aspect ratio",
    quality: "Quality",
    format: "Output format",
    compress: "Compress image",
    convert: "Convert image",
    process: "Process image",
    download: "Download image",
    processing: "Processing…",
    replace: "Choose another image",
    errorType: "Choose a PNG, JPEG, WebP, GIF or BMP image.",
    errorSize: "The image must be smaller than 20 MB and 40 megapixels.",
    errorProcess: "The image could not be processed. Try another format or image.",
    success: "Your image is ready.",
    cropX: "Crop X",
    cropY: "Crop Y",
    cropWidth: "Crop width",
    cropHeight: "Crop height",
    pickColor: "Click the image to pick a color.",
    hex: "HEX",
    rgb: "RGB",
    copy: "Copy",
    copied: "Copied",
    local: "Your image is processed locally in this browser. It is not uploaded.",
    cropHint: "Crop values are measured in pixels from the image's top-left corner.",
  },
  tr: {
    upload: "Görsel seç",
    uploadHint:
      "PNG, JPEG, WebP, GIF veya BMP. GIF ve BMP JPEG formatına dönüştürülebilir. Animasyonlu GIF'lerde yalnızca ilk kare kullanılır. En fazla 20 MB.",
    input: "Görsel",
    output: "İşlenmiş görsel",
    dimensions: "Boyutlar",
    fileSize: "Dosya boyutu",
    width: "Genişlik (px)",
    height: "Yükseklik (px)",
    keepRatio: "En-boy oranını koru",
    quality: "Kalite",
    format: "Çıktı formatı",
    compress: "Görseli sıkıştır",
    convert: "Görseli dönüştür",
    process: "Görseli işle",
    download: "Görseli indir",
    processing: "İşleniyor…",
    replace: "Başka görsel seç",
    errorType: "PNG, JPEG, WebP, GIF veya BMP formatında bir görsel seç.",
    errorSize: "Görsel 20 MB ve 40 megapiksel sınırlarının altında olmalı.",
    errorProcess: "Görsel işlenemedi. Başka bir format veya görsel dene.",
    success: "Görselin hazır.",
    cropX: "Kırpma X",
    cropY: "Kırpma Y",
    cropWidth: "Kırpma genişliği",
    cropHeight: "Kırpma yüksekliği",
    pickColor: "Renk seçmek için görselin üzerine tıkla.",
    hex: "HEX",
    rgb: "RGB",
    copy: "Kopyala",
    copied: "Kopyalandı",
    local: "Görselin bu tarayıcıda yerel olarak işlenir. Sunucuya yüklenmez.",
    cropHint: "Kırpma değerleri görselin sol üst köşesinden itibaren piksel cinsindendir.",
  },
};
const allowed = new Set(["image/png", "image/jpeg", "image/webp", "image/gif", "image/bmp"]);
const formats = {
  PNG: { mime: "image/png", ext: "png" },
  JPEG: { mime: "image/jpeg", ext: "jpg" },
};
const supportedOutput = new Set(["PNG", "JPEG"]);
function NumberField({
  label,
  value,
  onChange,
  max,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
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
        onChange={(e) => onChange(Number(e.target.value))}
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
function CropPreview({
  src,
  width,
  height,
  crop,
  onChange,
  locale,
}: {
  src: string;
  width: number;
  height: number;
  crop: { x: number; y: number; w: number; h: number };
  onChange: (v: { x: number; y: number; w: number; h: number }) => void;
  locale: "en" | "tr";
}) {
  const drag = useRef<{
    mode: string;
    startX: number;
    startY: number;
    initial: typeof crop;
  } | null>(null);
  const update = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const rect = e.currentTarget.getBoundingClientRect(),
      dx = ((e.clientX - drag.current.startX) / rect.width) * width,
      dy = ((e.clientY - drag.current.startY) / rect.height) * height,
      base = drag.current.initial;
    const next = { ...base };
    if (drag.current.mode === "move") {
      next.x = Math.max(0, Math.min(width - base.w, base.x + dx));
      next.y = Math.max(0, Math.min(height - base.h, base.y + dy));
    } else {
      if (drag.current.mode.includes("e"))
        next.w = Math.max(1, Math.min(width - base.x, base.w + dx));
      if (drag.current.mode.includes("s"))
        next.h = Math.max(1, Math.min(height - base.y, base.h + dy));
      if (drag.current.mode.includes("w")) {
        const right = base.x + base.w;
        next.x = Math.max(0, Math.min(right - 1, base.x + dx));
        next.w = right - next.x;
      }
      if (drag.current.mode.includes("n")) {
        const bottom = base.y + base.h;
        next.y = Math.max(0, Math.min(bottom - 1, base.y + dy));
        next.h = bottom - next.y;
      }
    }
    onChange({
      x: Math.round(next.x),
      y: Math.round(next.y),
      w: Math.round(next.w),
      h: Math.round(next.h),
    });
  };
  const begin = (e: React.PointerEvent<HTMLElement>, mode: string) => {
    e.preventDefault();
    e.stopPropagation();
    drag.current = { mode, startX: e.clientX, startY: e.clientY, initial: { ...crop } };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  return (
    <div
      className="crop-stage"
      onPointerMove={update}
      onPointerUp={() => {
        drag.current = null;
      }}
      onPointerCancel={() => {
        drag.current = null;
      }}
    >
      <img src={src} alt={locale === "tr" ? "Kırpma kaynağı" : "Crop source"} draggable={false} />
      <div
        className="crop-selection"
        style={{
          left: (crop.x / width) * 100 + "%",
          top: (crop.y / height) * 100 + "%",
          width: (crop.w / width) * 100 + "%",
          height: (crop.h / height) * 100 + "%",
        }}
        onPointerDown={(e) => begin(e, "move")}
      >
        <span className="crop-handle nw" onPointerDown={(e) => begin(e, "nw")} />
        <span className="crop-handle ne" onPointerDown={(e) => begin(e, "ne")} />
        <span className="crop-handle sw" onPointerDown={(e) => begin(e, "sw")} />
        <span className="crop-handle se" onPointerDown={(e) => begin(e, "se")} />
      </div>
    </div>
  );
}
export function ImageToolWorkspace({ slug, locale }: Props) {
  const t = text[locale];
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
  const [crop, setCrop] = useState({ x: 0, y: 0, w: 0, h: 0 });
  const [output, setOutput] = useState("");
  const [outputSize, setOutputSize] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [color, setColor] = useState<{ hex: string; rgb: string } | null>(null);
  const [copied, setCopied] = useState("");
  const imageRef = useRef<HTMLImageElement>(null);
  const outputRef = useRef<HTMLImageElement>(null);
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
    setColor(null);
    setCopied("");
    if (!file) return;
    if (!allowed.has(file.type) || !validateFileSize(file, FILE_LIMITS.imageBytes).ok) {
      setError(file.size > FILE_LIMITS.imageBytes ? t.errorSize : t.errorType);
      return;
    }
    if (!(await hasCommonImageSignature(file))) {
      setError(t.errorType);
      return;
    }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      if (!validateImageDimensions(image.naturalWidth, image.naturalHeight).ok) {
        URL.revokeObjectURL(url);
        setError(t.errorSize);
        return;
      }
      setSrc(url);
      setName(file.name.replace(/\.[^.]+$/, "") || "image");
      setSize(file.size);
      setWidth(image.naturalWidth);
      setHeight(image.naturalHeight);
      setTargetWidth(image.naturalWidth);
      setTargetHeight(image.naturalHeight);
      setCrop({ x: 0, y: 0, w: image.naturalWidth, h: image.naturalHeight });
      setStatus(t.success);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      setError(t.errorType);
    };
    image.src = url;
  };
  const updateWidth = (next: number) => {
    setTargetWidth(next);
    if (keepRatio && width > 0) setTargetHeight(Math.max(1, Math.round((next * height) / width)));
  };
  const updateHeight = (next: number) => {
    setTargetHeight(next);
    if (keepRatio && height > 0) setTargetWidth(Math.max(1, Math.round((next * width) / height)));
  };
  const process = async () => {
    if (!src) return;
    setBusy(true);
    setError("");
    setStatus("");
    try {
      const image = await decodeImage(src);
      const canvas = document.createElement("canvas");
      let mime = formats[format].mime;
      let q = quality / 100;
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
        if (!validateImageDimensions(canvas.width, canvas.height).ok) throw new Error("size");
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("canvas");
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      } else if (slug === "image-cropper") {
        const x = Math.max(0, Math.min(width - 1, Math.round(crop.x))),
          y = Math.max(0, Math.min(height - 1, Math.round(crop.y)));
        const w = Math.max(1, Math.min(width - x, Math.round(crop.w))),
          h = Math.max(1, Math.min(height - y, Math.round(crop.h)));
        if (!validateImageDimensions(w, h).ok) throw new Error("size");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("canvas");
        ctx.drawImage(image, x, y, w, h, 0, 0, w, h);
      } else {
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("canvas");
        ctx.drawImage(image, 0, 0);
        if (slug === "image-compressor") mime = formats[format].mime;
        if (slug === "image-converter") q = 0.92;
      }
      const blob = await canvasBlob(canvas, mime, q);
      canvas.width = 0;
      canvas.height = 0;
      const url = URL.createObjectURL(blob);
      setOutput(url);
      setOutputSize(blob.size);
      setStatus(t.success);
    } catch {
      setError(t.errorProcess);
    } finally {
      setBusy(false);
    }
  };
  const pickColor = (event: MouseEvent<HTMLImageElement>) => {
    const img = imageRef.current;
    if (!img) return;
    const rect = img.getBoundingClientRect();
    const x = Math.min(
      width - 1,
      Math.max(0, Math.floor(((event.clientX - rect.left) / rect.width) * width)),
    );
    const y = Math.min(
      height - 1,
      Math.max(0, Math.floor(((event.clientY - rect.top) / rect.height) * height)),
    );
    const canvas = document.createElement("canvas");
    canvas.width = 1;
    canvas.height = 1;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    ctx.drawImage(img, x, y, 1, 1, 0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    const hex =
      "#" +
      [r, g, b]
        .map((v) => v.toString(16).padStart(2, "0"))
        .join("")
        .toUpperCase();
    setColor({
      hex,
      rgb: a < 255 ? `rgba(${r}, ${g}, ${b}, ${(a / 255).toFixed(2)})` : `rgb(${r}, ${g}, ${b})`,
    });
  };
  const copyValue = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      window.setTimeout(() => setCopied(""), 1400);
    } catch {
      setError(t.errorProcess);
    }
  };
  const download = () => {
    if (!output) return;
    const ext = formats[format].ext;
    const link = document.createElement("a");
    link.href = output;
    link.download = `${name}-explore.${ext}`;
    link.click();
  };
  const fileSize = formatFileSize;
  return (
    <div className="workspace-card image-workspace">
      {!src ? (
        <label className="image-upload">
          <ImagePlus size={27} />
          <strong>{t.upload}</strong>
          <span>{t.uploadHint}</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif,image/bmp"
            disabled={busy}
            onChange={(e) => {
              void onFile(e.target.files?.[0]);
            }}
          />
        </label>
      ) : (
        <>
          <div className="image-file-summary">
            <span>{name}</span>
            <small>
              {width} × {height} px · {fileSize(size)}
            </small>
            <label className="image-replace">
              {t.replace}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                disabled={busy}
                onChange={(e) => {
                  void onFile(e.target.files?.[0]);
                }}
              />
            </label>
          </div>
          {slug === "image-resizer" ? (
            <div className="image-controls">
              <NumberField label={t.width} value={targetWidth} onChange={updateWidth} max={12000} />
              <NumberField
                label={t.height}
                value={targetHeight}
                onChange={updateHeight}
                max={12000}
              />
              <label className="image-check">
                <input
                  type="checkbox"
                  checked={keepRatio}
                  onChange={(e) => setKeepRatio(e.target.checked)}
                />
                {t.keepRatio}
              </label>
            </div>
          ) : null}
          {slug === "image-compressor" || slug === "image-converter" ? (
            <div className="image-controls">
              <label className="image-field">
                <span>{t.format}</span>
                <select
                  value={format}
                  disabled={busy}
                  onChange={(e) => setFormat(e.target.value as keyof typeof formats)}
                >
                  {Object.keys(formats).map((f) => (
                    <option key={f} disabled={!supportedOutput.has(f)}>
                      {f}
                      {supportedOutput.has(f) ? "" : " (not supported)"}
                    </option>
                  ))}
                </select>
              </label>
              {slug === "image-compressor" ? (
                <label className="image-field">
                  <span>
                    {t.quality}: {quality}%
                  </span>
                  <input
                    type="range"
                    min="10"
                    max="100"
                    value={quality}
                    disabled={busy}
                    onChange={(e) => setQuality(Number(e.target.value))}
                  />
                </label>
              ) : null}
            </div>
          ) : null}
          {slug === "image-cropper" ? (
            <>
              <div className="image-controls four-fields">
                <NumberField
                  label={t.cropX}
                  value={crop.x}
                  onChange={(v) => setCrop((p) => ({ ...p, x: v }))}
                  max={width}
                />
                <NumberField
                  label={t.cropY}
                  value={crop.y}
                  onChange={(v) => setCrop((p) => ({ ...p, y: v }))}
                  max={height}
                />
                <NumberField
                  label={t.cropWidth}
                  value={crop.w}
                  onChange={(v) => setCrop((p) => ({ ...p, w: v }))}
                  max={width}
                />
                <NumberField
                  label={t.cropHeight}
                  value={crop.h}
                  onChange={(v) => setCrop((p) => ({ ...p, h: v }))}
                  max={height}
                />
              </div>
              <p className="image-hint">{t.cropHint}</p>
            </>
          ) : null}
          {slug === "color-picker" ? <p className="image-hint">{t.pickColor}</p> : null}
          <div className="image-preview-grid">
            <div>
              <span className="workspace-label">{t.input}</span>
              <div className="image-preview-frame">
                {slug === "image-cropper" ? (
                  <CropPreview
                    src={src}
                    width={width}
                    height={height}
                    crop={crop}
                    onChange={setCrop}
                    locale={locale}
                  />
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */ <img
                    ref={imageRef}
                    src={src}
                    alt={locale === "tr" ? "Seçilen görsel" : "Selected image"}
                    onClick={slug === "color-picker" ? pickColor : undefined}
                    className={slug === "color-picker" ? "image-clickable" : ""}
                  />
                )}
              </div>
            </div>
            {output ? (
              <div>
                <span className="workspace-label">{t.output}</span>
                <div className="image-preview-frame">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    ref={outputRef}
                    src={output}
                    alt={locale === "tr" ? "İşlenmiş sonuç" : "Processed result"}
                  />
                </div>
                <small className="image-output-size">{fileSize(outputSize)}</small>
              </div>
            ) : null}
          </div>
          {slug === "color-picker" && color ? (
            <div className="color-values">
              <div>
                <span>{t.hex}</span>
                <strong>{color.hex}</strong>
                <button onClick={() => copyValue(color.hex, "hex")}>
                  {copied === "hex" ? <Check size={14} /> : <Copy size={14} />}{" "}
                  {copied === "hex" ? t.copied : t.copy}
                </button>
              </div>
              <div>
                <span>{t.rgb}</span>
                <strong>{color.rgb}</strong>
                <button onClick={() => copyValue(color.rgb, "rgb")}>
                  {copied === "rgb" ? <Check size={14} /> : <Copy size={14} />}{" "}
                  {copied === "rgb" ? t.copied : t.copy}
                </button>
              </div>
            </div>
          ) : null}
          {slug !== "color-picker" ? (
            <div className="image-actions">
              <button className="primary-button" onClick={process} disabled={busy}>
                {slug === "image-compressor"
                  ? t.compress
                  : slug === "image-converter"
                    ? t.convert
                    : busy
                      ? t.processing
                      : t.process}
              </button>
              {output ? (
                <button className="primary-button" onClick={download}>
                  <Download size={15} />
                  {t.download}
                </button>
              ) : null}
            </div>
          ) : null}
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
      <p className="calc-local-note">{t.local}</p>
    </div>
  );
}
