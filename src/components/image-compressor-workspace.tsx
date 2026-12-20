"use client";

import { useEffect, useRef, useState } from "react";
import { Download, FileArchive, FilePlus2, LoaderCircle, Trash2, XCircle } from "lucide-react";
import { downloadBlob, formatFileSize } from "@/lib/browser-files";
import {
  FILE_LIMITS,
  hasCommonImageSignature,
  validateImageDimensions,
  validateZipMetadata,
  validateFileSize,
} from "@/lib/file-validation";

type Entry = {
  id: string;
  file: File;
  url: string;
  blob?: Blob;
  outName?: string;
  status: string;
  progress: number;
};
type Props = { locale: "en" | "tr" };

const words = {
  en: {
    upload: "Drop images or a ZIP file here, or click to choose",
    adding: "Loading files into your browser…",
    hint: "JPEG and PNG keep their format. WebP, GIF and BMP images are converted to JPEG. ZIP archives are supported.",
    target: "Target size",
    force: "Process files already below the target",
    start: "Start compression",
    cancel: "Cancel processing",
    zip: "Download all as ZIP",
    clear: "Clear list",
    wait: "Processing…",
    pending: "Waiting",
    done: "Done",
    small: "Smallest result; target not reached",
    failed: "Could not process this image",
    cancelled: "Cancelled",
    download: "Download",
    remove: "Remove",
    local: "All processing happens in your browser. Files are never uploaded.",
    error: "Could not read this file or ZIP archive. Check its format and size.",
  },
  tr: {
    upload: "Görselleri veya ZIP dosyasını buraya bırak ya da seç",
    adding: "Dosyalar tarayıcıya yükleniyor…",
    hint: "JPEG ve PNG biçimleri korunur. WebP, GIF ve BMP görselleri JPEG formatına dönüştürülür. ZIP arşivleri desteklenir.",
    target: "Hedef boyut",
    force: "Hedef boyutun altındaki dosyaları da işle",
    start: "Sıkıştırmayı başlat",
    cancel: "İşlemi iptal et",
    zip: "Tümünü ZIP indir",
    clear: "Listeyi temizle",
    wait: "İşleniyor…",
    pending: "Bekliyor",
    done: "Tamamlandı",
    small: "En düşük boyut elde edildi; hedefe ulaşılamadı",
    failed: "Görsel işlenemedi",
    cancelled: "İptal edildi",
    download: "İndir",
    remove: "Kaldır",
    local: "Tüm işlemler tarayıcında yapılır. Dosyalar sunucuya yüklenmez.",
    error: "Dosya veya ZIP arşivi okunamadı. Formatını ve boyutunu kontrol et.",
  },
};
const imageTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/bmp"]);
const imageMimeByExtension: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  bmp: "image/bmp",
};
function imageMime(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  return imageTypes.has(file.type) ? file.type : (imageMimeByExtension[extension] ?? "");
}
function safeName(value: string) {
  return (
    value
      .split(/[\\/]/)
      .pop()
      ?.split("")
      .filter((character) => character.charCodeAt(0) >= 32)
      .join("")
      .trim() || "image"
  );
}
function outputExtension(mime: string) {
  return mime === "image/jpeg" ? "jpg" : mime === "image/png" ? "png" : "webp";
}
async function decode(file: Blob) {
  if (typeof createImageBitmap !== "function") throw new Error("image-decoder-unavailable");
  const bitmap = await createImageBitmap(file);
  if (!validateImageDimensions(bitmap.width, bitmap.height).ok) {
    bitmap.close();
    throw new Error("image-pixels");
  }
  return bitmap;
}
async function encode(bitmap: ImageBitmap, scale: number, quality: number, mime: string) {
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("canvas-context");
  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  if (mime === "image/jpeg") {
    context.fillStyle = "#fff";
    context.fillRect(0, 0, width, height);
  }
  context.drawImage(bitmap, 0, 0, width, height);
  try {
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (value) => (value ? resolve(value) : reject(new Error("canvas-encode"))),
        mime,
        quality,
      ),
    );
    if (blob.type !== mime) throw new Error("format-not-supported");
    return blob;
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

type ImageWorkerResponse =
  | { id: number; type: "ready" | "closed" }
  | { id: number; type: "encoded"; blob: Blob }
  | { id: number; type: "error"; message: string };

type ImageWorkerPayload =
  | { type: "init"; bitmap: ImageBitmap }
  | { type: "encode"; scale: number; quality: number; mime: string }
  | { type: "close" };

type ImageWorkerRequest = ImageWorkerPayload & { id: number };

type OffscreenEncoder = {
  encode: (scale: number, quality: number, mime: string) => Promise<Blob | null>;
  close: () => void;
};

async function createOffscreenEncoder(bitmap: ImageBitmap): Promise<OffscreenEncoder | null> {
  if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined") return null;

  let worker: Worker;
  try {
    worker = new Worker(new URL("../workers/image-compressor.worker.ts", import.meta.url), {
      type: "module",
    });
  } catch {
    return null;
  }

  let requestId = 0;
  const pending = new Map<
    number,
    { resolve: (value: ImageWorkerResponse) => void; reject: (error: Error) => void }
  >();

  let failed = false;
  worker.onmessage = (event: MessageEvent<ImageWorkerResponse>) => {
    const response = event.data;
    const request = pending.get(response.id);
    if (!request) return;
    pending.delete(response.id);
    if (response.type === "error") request.reject(new Error(response.message));
    else request.resolve(response);
  };
  worker.onerror = () => {
    failed = true;
    pending.forEach(({ reject }) => reject(new Error("image-worker-failed")));
    pending.clear();
    worker.terminate();
  };

  const send = (message: ImageWorkerPayload, transfer: Transferable[] = []) =>
    new Promise<ImageWorkerResponse>((resolve, reject) => {
      if (failed) {
        reject(new Error("image-worker-failed"));
        return;
      }
      const id = ++requestId;
      pending.set(id, { resolve, reject });
      worker.postMessage({ ...message, id } as ImageWorkerRequest, transfer);
    });

  try {
    const ready = await send({ type: "init", bitmap }, [bitmap]);
    if (ready.type !== "ready") throw new Error("image-worker-init-failed");
  } catch {
    worker.terminate();
    return null;
  }

  return {
    encode: async (scale, quality, mime) => {
      try {
        const response = await send({ type: "encode", scale, quality, mime });
        return response.type === "encoded" ? response.blob : null;
      } catch {
        failed = true;
        worker.terminate();
        pending.clear();
        return null;
      }
    },
    close: () => {
      worker.terminate();
      pending.clear();
    },
  };
}

export function ImageCompressorWorkspace({ locale }: Props) {
  const t = words[locale];
  const [items, setItems] = useState<Entry[]>([]);
  const itemsRef = useRef<Entry[]>([]);
  const cancelRef = useRef(false);
  const [target, setTarget] = useState(6);
  const [force, setForce] = useState(false);
  const [busy, setBusy] = useState(false);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [zipBusy, setZipBusy] = useState(false);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);
  useEffect(() => () => itemsRef.current.forEach((item) => URL.revokeObjectURL(item.url)), []);

  const add = async (incoming: FileList | File[]) => {
    if (busy || adding) return;
    setAdding(true);
    setError("");
    const pending: Entry[] = [];
    let pendingBytes = itemsRef.current.reduce((sum, item) => sum + item.file.size, 0);
    try {
      for (const file of Array.from(incoming)) {
        const isZip =
          file.name.toLowerCase().endsWith(".zip") ||
          ["application/zip", "application/x-zip-compressed"].includes(file.type);
        if (isZip) {
          if (!validateFileSize(file, FILE_LIMITS.zipBytes).ok) throw new Error("zip-size");
          const JSZip = (await import("jszip")).default;
          const archive = await JSZip.loadAsync(await file.arrayBuffer());
          // Match the simpler V5 import behavior: unrelated archive contents must not
          // make an otherwise valid image ZIP fail validation.
          const images = Object.values(archive.files).filter(
            (entry) =>
              !entry.dir &&
              ["jpg", "jpeg", "png", "webp", "gif", "bmp"].includes(
                entry.name.split(".").pop()?.toLowerCase() ?? "",
              ),
          );
          const imageExpandedBytes = images.reduce(
            (sum, entry) =>
              sum +
              Number(
                (entry as unknown as { _data?: { uncompressedSize?: number } })._data
                  ?.uncompressedSize ?? 0,
              ),
            0,
          );
          if (!validateZipMetadata(file, images.length, imageExpandedBytes).ok)
            throw new Error("zip-limits");
          if (images.length > FILE_LIMITS.zipImageEntries) throw new Error("zip-count");
          for (const entry of images) {
            const blob = await entry.async("blob");
            if (
              !validateFileSize(blob, FILE_LIMITS.imageBytes).ok ||
              !(await hasCommonImageSignature(blob))
            )
              throw new Error("image-signature");
            const bitmap = await decode(blob);
            bitmap.close();
            const fileName = safeName(entry.name);
            const extension = fileName.split(".").pop()?.toLowerCase() ?? "";
            const extracted = new File([blob], fileName, {
              type: imageMimeByExtension[extension] ?? blob.type,
            });
            pendingBytes += extracted.size;
            pending.push({
              id: crypto.randomUUID(),
              file: extracted,
              url: URL.createObjectURL(extracted),
              status: t.pending,
              progress: 0,
            });
          }
        } else {
          const resolvedType = imageMime(file);
          if (!resolvedType || !validateFileSize(file, FILE_LIMITS.imageBytes).ok)
            throw new Error("image-type-or-size");
          if (!(await hasCommonImageSignature(file))) throw new Error("image-signature");
          const bitmap = await decode(file);
          bitmap.close();
          pendingBytes += file.size;
          const normalizedFile =
            file.type === resolvedType ? file : new File([file], file.name, { type: resolvedType });
          pending.push({
            id: crypto.randomUUID(),
            file: normalizedFile,
            url: URL.createObjectURL(normalizedFile),
            status: t.pending,
            progress: 0,
          });
        }
        if (
          itemsRef.current.length + pending.length > FILE_LIMITS.zipImageEntries ||
          pendingBytes > FILE_LIMITS.zipExpandedBytes
        )
          throw new Error("queue-limits");
      }
      setItems((current) => [...current, ...pending]);
    } catch {
      pending.forEach((item) => URL.revokeObjectURL(item.url));
      setError(t.error);
    } finally {
      setAdding(false);
    }
  };

  const updateEntry = (id: string, patch: Partial<Entry>) =>
    setItems((current) => current.map((item) => (item.id === id ? { ...item, ...patch } : item)));

  const process = async () => {
    const queue = itemsRef.current;
    if (!queue.length || busy) return;
    cancelRef.current = false;
    setBusy(true);
    setError("");
    const safeTarget = Number.isFinite(target) ? Math.min(100, Math.max(0.2, target)) : 6;
    const targetBytes = safeTarget * 1048576;
    try {
      for (const item of queue) {
        if (cancelRef.current) break;
        if (item.blob) continue;
        updateEntry(item.id, { status: t.wait, progress: 0 });
        let bitmap: ImageBitmap | null = null;
        let offscreenEncoder: OffscreenEncoder | null = null;
        try {
          const sourceMime = imageMime(item.file);
          const convertToJpeg =
            sourceMime === "image/gif" || sourceMime === "image/bmp" || sourceMime === "image/webp";
          const outputMime = convertToJpeg ? "image/jpeg" : sourceMime;

          if (item.file.size <= targetBytes && !force && !convertToJpeg) {
            updateEntry(item.id, {
              status: t.done,
              blob: item.file,
              outName: safeName(item.file.name),
              progress: 100,
            });
            continue;
          }
          bitmap = await decode(item.file);
          offscreenEncoder = await createOffscreenEncoder(bitmap);
          if (offscreenEncoder) bitmap = null;
          else {
            if (bitmap.width > 0 && bitmap.height > 0) bitmap.close();
            bitmap = await decode(item.file);
          }
          const encodeImage = async (scale: number, quality: number, mime: string) => {
            const output = await offscreenEncoder?.encode(scale, quality, mime);
            if (output) return output;
            if (!bitmap) bitmap = await decode(item.file);
            return encode(bitmap, scale, quality, mime);
          };
          let scale = 1;
          let best: Blob | null = null;
          const isPng = outputMime === "image/png";
          for (let attempt = 0; attempt < 8 && !best && !cancelRef.current; attempt++) {
            let low = 0.3;
            let high = 0.95;
            let candidate: Blob | null = null;
            const iterations = isPng ? 1 : 7;
            for (let iteration = 0; iteration < iterations && !cancelRef.current; iteration++) {
              const quality = isPng ? 1 : (low + high) / 2;
              const output = await encodeImage(scale, quality, outputMime);
              updateEntry(item.id, {
                progress: Math.min(
                  96,
                  Math.round(((attempt * iterations + iteration + 1) / (8 * iterations)) * 100),
                ),
              });
              if (output.size <= targetBytes) {
                candidate = output;
                if (!isPng) low = quality;
                else break;
              } else if (!isPng) high = quality;
            }
            if (candidate) best = candidate;
            else scale *= isPng ? 0.8 : 0.75;
            if (scale < 0.08) break;
          }
          if (cancelRef.current) updateEntry(item.id, { status: t.cancelled, progress: 0 });
          else {
            let result = best;
            let status = t.done;
            if (!result) {
              result = await encodeImage(Math.max(0.05, scale), isPng ? 1 : 0.3, outputMime);
              status = t.small;
            }
            if (!convertToJpeg && item.file.size <= targetBytes && result.size >= item.file.size)
              result = item.file;
            const originalName = safeName(item.file.name);
            const dot = originalName.lastIndexOf(".");
            const base = (dot > 0 ? originalName.slice(0, dot) : originalName) || "image";
            updateEntry(item.id, {
              status,
              blob: result,
              outName: base + "." + outputExtension(outputMime),
              progress: 100,
            });
          }
        } catch {
          updateEntry(item.id, { status: t.failed, progress: 0 });
        } finally {
          offscreenEncoder?.close();
          bitmap?.close();
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const downloadAll = async () => {
    const ready = itemsRef.current.filter((item) => item.blob);
    if (!ready.length || zipBusy) return;
    setZipBusy(true);
    try {
      const JSZip = (await import("jszip")).default;
      const archive = new JSZip();
      ready.forEach((item, index) =>
        archive.file(
          `${String(index + 1).padStart(2, "0")}-${safeName(item.outName || item.file.name)}`,
          item.blob!,
        ),
      );
      downloadBlob(
        await archive.generateAsync({ type: "blob" }),
        "raykit-compressed-images.zip",
        15000,
      );
    } catch {
      setError(t.error);
    } finally {
      setZipBusy(false);
    }
  };
  const removeItem = (id: string) => {
    const item = itemsRef.current.find((entry) => entry.id === id);
    if (item) URL.revokeObjectURL(item.url);
    setItems((current) => current.filter((entry) => entry.id !== id));
  };
  const clear = () => {
    cancelRef.current = true;
    itemsRef.current.forEach((item) => URL.revokeObjectURL(item.url));
    setItems([]);
  };

  return (
    <div className="workspace-card image-workspace">
      <div
        role="button"
        tabIndex={busy ? -1 : 0}
        aria-label={t.upload}
        aria-disabled={busy || adding}
        className={`pdf-upload image-compressor-upload${isDragging ? " is-dragging" : ""}`}
        onClick={(event) => {
          if (!busy && !adding && !(event.target instanceof HTMLInputElement))
            event.currentTarget.querySelector<HTMLInputElement>('input[type="file"]')?.click();
        }}
        onKeyDown={(event) => {
          if (!busy && !adding && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            event.currentTarget.querySelector<HTMLInputElement>('input[type="file"]')?.click();
          }
        }}
        onDragEnterCapture={(event) => {
          event.preventDefault();
          event.stopPropagation();
          if (!busy && !adding) setIsDragging(true);
        }}
        onDragOverCapture={(event) => {
          event.preventDefault();
          event.stopPropagation();
          if (!busy && !adding) event.dataTransfer.dropEffect = "copy";
        }}
        onDragLeave={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null))
            setIsDragging(false);
        }}
        onDropCapture={(event) => {
          event.preventDefault();
          event.stopPropagation();
          setIsDragging(false);
          if (!busy && !adding && event.dataTransfer.files.length)
            void add(event.dataTransfer.files);
        }}
      >
        <FilePlus2 size={26} />
        <strong>{t.upload}</strong>
        <span>{t.hint}</span>
        <input
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,.zip,application/zip,application/x-zip-compressed"
          disabled={busy || adding}
          onChange={(event) => {
            if (event.target.files) void add(event.target.files);
            event.currentTarget.value = "";
          }}
        />
      </div>
      {adding ? (
        <p className="image-compressor-loading" role="status">
          <LoaderCircle className="spin" size={15} />
          {t.adding}
        </p>
      ) : null}
      <div className="pdf-settings">
        <label>
          {t.target} (MB)
          <input
            type="number"
            min="0.2"
            max="100"
            step="0.5"
            value={target}
            disabled={busy || adding}
            onChange={(event) => setTarget(Number(event.target.value))}
          />
        </label>
        <label className="image-check">
          <input
            type="checkbox"
            checked={force}
            disabled={busy || adding}
            onChange={(event) => setForce(event.target.checked)}
          />
          {t.force}
        </label>
      </div>
      {items.map((item) => (
        <div className="pdf-file-row" key={item.id}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={item.url}
            alt=""
            width="42"
            height="42"
            style={{ objectFit: "cover", borderRadius: 6 }}
          />
          <span className="image-compressor-file-info">
            {item.file.name}
            <small style={{ display: "block" }}>
              {formatFileSize(item.file.size, { kilobyteDecimals: 0 })}
              {item.blob ? " → " + formatFileSize(item.blob.size, { kilobyteDecimals: 0 }) : ""}
            </small>
            <span className="image-compressor-progress" aria-label={`${item.progress}%`}>
              <span style={{ width: `${item.progress}%` }} />
            </span>
          </span>
          <small>{item.status}</small>
          {item.blob ? (
            <button
              type="button"
              onClick={() => downloadBlob(item.blob!, item.outName || "image", 15000)}
              aria-label={t.download}
            >
              <Download size={15} />
            </button>
          ) : null}
          <button
            type="button"
            disabled={busy || adding}
            onClick={() => removeItem(item.id)}
            aria-label={t.remove}
          >
            <Trash2 size={15} />
          </button>
        </div>
      ))}
      <div className="pdf-actions">
        <button
          className="primary-button"
          disabled={!items.length || busy || adding}
          onClick={() => void process()}
        >
          {busy ? (
            <>
              <LoaderCircle className="spin" size={15} />
              {t.wait}
            </>
          ) : (
            t.start
          )}
        </button>
        {busy ? (
          <button
            className="secondary-button"
            onClick={() => {
              cancelRef.current = true;
            }}
          >
            <XCircle size={15} />
            {t.cancel}
          </button>
        ) : null}
        <button
          className="primary-button"
          disabled={!items.some((item) => item.blob) || zipBusy}
          onClick={() => void downloadAll()}
        >
          {zipBusy ? (
            <>
              <LoaderCircle className="spin" size={15} />
              {t.wait}
            </>
          ) : (
            <>
              <FileArchive size={15} />
              {t.zip}
            </>
          )}
        </button>
        <button
          className="secondary-button"
          disabled={!items.length || busy || adding}
          onClick={clear}
        >
          {t.clear}
        </button>
      </div>
      {error ? (
        <p className="image-error" role="alert">
          {error}
        </p>
      ) : null}
      <p className="calc-local-note">{t.local}</p>
    </div>
  );
}
