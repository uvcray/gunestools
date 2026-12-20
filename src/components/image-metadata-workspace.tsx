"use client";
import { useEffect, useState } from "react";
import { Download, FilePlus2, LoaderCircle } from "lucide-react";
import { FILE_LIMITS, validateFileSize, validateImageDimensions } from "@/lib/file-validation";
import { downloadBlob as save } from "@/lib/browser-files";
type Locale = "en" | "tr";
type Props = { slug: "image-metadata-cleaner" | "heic-to-jpg"; locale: Locale };
const copy = {
  en: {
    choose: "Choose an image",
    hint: "Images are decoded and re-encoded locally. EXIF, GPS and embedded metadata are not copied to the output.",
    heicHint:
      "HEIC/HEIF decoding depends on native browser support. Safari generally provides broader native support.",
    run: "Convert and clean",
    working: "Processing…",
    download: "Download JPG",
    local: "Your file stays in this browser.",
    error: "This image could not be decoded. Check the format, size and browser support.",
    success: "JPG created. Embedded metadata was not copied.",
    limit: "Maximum input size: 20 MB and 40 megapixels.",
  },
  tr: {
    choose: "Görsel seç",
    hint: "Görsel tarayıcıda çözülüp yeniden kodlanır. EXIF, GPS ve gömülü metadata çıktıya aktarılmaz.",
    heicHint:
      "HEIC/HEIF çözümleme tarayıcının yerel desteğine bağlıdır. Safari genellikle daha geniş yerel destek sunar.",
    run: "Dönüştür ve temizle",
    working: "İşleniyor…",
    download: "JPG indir",
    local: "Dosyan tarayıcıda kalır.",
    error: "Görsel çözümlenemedi. Formatı, boyutu ve tarayıcı desteğini kontrol et.",
    success: "JPG oluşturuldu. Gömülü metadata aktarılmadı.",
    limit: "Maksimum girdi: 20 MB ve 40 megapiksel.",
  },
};
export function ImageMetadataWorkspace({ slug, locale }: Props) {
  const t = copy[locale];
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [result, setResult] = useState<Blob | null>(null);
  const [preview, setPreview] = useState("");
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );
  const run = async () => {
    if (!file || busy) return;
    setBusy(true);
    setError("");
    setStatus("");
    setResult(null);
    try {
      if (!validateFileSize(file, FILE_LIMITS.imageBytes).ok) throw Error("size");
      const extension = file.name.toLowerCase().split(".").pop() ?? "";
      if (
        slug === "heic-to-jpg" &&
        !["heic", "heif"].includes(extension) &&
        !["image/heic", "image/heif"].includes(file.type)
      )
        throw Error("type");
      if (
        slug === "image-metadata-cleaner" &&
        !["image/jpeg", "image/png", "image/webp", "image/bmp", "image/gif"].includes(file.type) &&
        !["jpg", "jpeg", "png", "webp", "bmp", "gif"].includes(extension)
      )
        throw Error("type");
      if (slug === "heic-to-jpg") {
        const { heicTo } = await import("heic-to/csp");
        const blob = await heicTo({ blob: file, type: "image/jpeg", quality: 0.94 });
        const bitmap = await createImageBitmap(blob);
        try {
          if (!validateImageDimensions(bitmap.width, bitmap.height).ok) throw Error("dimensions");
        } finally {
          bitmap.close();
        }
        setResult(blob);
        setPreview(URL.createObjectURL(blob));
        setStatus(t.success);
      } else {
        const bitmap = await createImageBitmap(file);
        try {
          if (!validateImageDimensions(bitmap.width, bitmap.height).ok) throw Error("dimensions");
          const canvas = document.createElement("canvas");
          canvas.width = bitmap.width;
          canvas.height = bitmap.height;
          const context = canvas.getContext("2d");
          if (!context) throw Error("canvas");
          context.drawImage(bitmap, 0, 0);
          const blob = await new Promise<Blob>((resolve, reject) =>
            canvas.toBlob(
              (value) => (value ? resolve(value) : reject(Error("encode"))),
              "image/jpeg",
              0.94,
            ),
          );
          canvas.width = 0;
          canvas.height = 0;
          setResult(blob);
          setPreview(URL.createObjectURL(blob));
          setStatus(t.success);
        } finally {
          bitmap.close();
        }
      }
    } catch {
      setError(t.error);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="workspace-card image-workspace">
      <label className="image-upload">
        <FilePlus2 size={26} />
        <strong>{file?.name ?? t.choose}</strong>
        <span>{slug === "heic-to-jpg" ? t.heicHint : t.hint}</span>
        <input
          type="file"
          accept={
            slug === "heic-to-jpg"
              ? ".heic,.heif,image/heic,image/heif"
              : ".jpg,.jpeg,.png,.webp,.bmp,.gif,image/jpeg,image/png,image/webp,image/bmp,image/gif"
          }
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null);
            setResult(null);
            setError("");
            setStatus("");
          }}
        />
      </label>
      <p className="tool-hint">{t.limit}</p>
      <button className="primary-button" disabled={!file || busy} onClick={run}>
        {busy ? <LoaderCircle className="spin" size={15} /> : null}
        {t.run}
      </button>
      {error ? (
        <p className="image-error" role="alert">
          {error}
        </p>
      ) : null}
      {status ? (
        <p className="gen-status" role="status">
          {status}
        </p>
      ) : null}
      {preview ? (
        <div className="image-preview-frame">
          <img
            src={preview}
            alt="Cleaned JPG preview"
            style={{ maxWidth: "100%", maxHeight: 560, objectFit: "contain" }}
          />
        </div>
      ) : null}
      {result ? (
        <button
          className="primary-button"
          onClick={() =>
            save(
              result,
              (file?.name.replace(/\.[^.]+$/, "") || "image") +
                (slug === "heic-to-jpg" ? "-converted.jpg" : "-clean.jpg"),
            )
          }
        >
          <Download size={15} />
          {t.download}
        </button>
      ) : null}
      <p className="calc-local-note">{t.local}</p>
    </div>
  );
}
