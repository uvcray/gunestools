"use client";
/* eslint-disable @typescript-eslint/no-explicit-any -- pdf-lib low-level PDF object APIs are dynamically typed; inputs are validated before use. */
import { useRef, useState } from "react";
import { useGlobalFileDrop } from "@/lib/global-file-drop";
import {
  FILE_LIMITS,
  validatePdfMetadata,
  hasPdfSignature,
  validatePdfPageCount,
} from "@/lib/file-validation";
import { Download, FilePlus2, LoaderCircle } from "lucide-react";
import { downloadBlob } from "@/lib/browser-files";
type Props = { locale: "en" | "tr" };
const labels = {
  en: {
    upload: "Choose a PDF",
    level: "Compression",
    low: "Low (images max 2200 px, quality 80%)",
    mid: "Recommended (max 1600 px, quality 70%)",
    high: "High (max 1100 px, quality 55%)",
    run: "Compress",
    working: "Compressing…",
    local:
      "The file stays on your device. Embedded images are recompressed; text, links and page layout are preserved.",
    error: "Could not process this PDF. Encrypted or damaged PDFs may not be supported.",
    noGain: "No size reduction was achieved. This PDF may contain no eligible large images.",
    success: "images recompressed",
    download: "Download compressed PDF",
    cancel: "Cancel processing",
    cancelled: "Processing cancelled.",
  },
  tr: {
    upload: "PDF seç",
    level: "Sıkıştırma",
    low: "Düşük (görseller en fazla 2200 px, kalite %80)",
    mid: "Önerilen (en fazla 1600 px, kalite %70)",
    high: "Yüksek (en fazla 1100 px, kalite %55)",
    run: "Küçült",
    working: "Sıkıştırılıyor…",
    local:
      "Dosya bilgisayarından çıkmaz. PDF içindeki görseller yeniden sıkıştırılır; metin, bağlantılar ve sayfa düzeni korunur.",
    error: "PDF işlenemedi. Şifreli veya hasarlı PDF'ler desteklenmeyebilir.",
    noGain: "Boyut azalması sağlanamadı. PDF içinde uygun büyük görsel bulunmayabilir.",
    success: "görsel yeniden sıkıştırıldı",
    download: "Küçültülmüş PDF'i indir",
    cancel: "İşlemi iptal et",
    cancelled: "İşlem iptal edildi.",
  },
};
const fmt = (n: number) =>
  n > 1048576 ? (n / 1048576).toFixed(2) + " MB" : Math.round(n / 1024) + " KB";
const name = (v: any) => (v && typeof v.toString === "function" ? v.toString() : null);
function num(v: any) {
  return v && typeof v.asNumber === "function" ? v.asNumber() : null;
}
function filterOf(dict: any, PDFArray: any, PDFName: any) {
  let f = dict.lookup(PDFName.of("Filter"));
  if (f instanceof PDFArray) {
    if (f.size() !== 1) return null;
    f = f.lookup(0);
  }
  return name(f);
}
function components(dict: any, PDFArray: any, PDFName: any) {
  const cs = dict.lookup(PDFName.of("ColorSpace")),
    n = name(cs);
  if (n === "/DeviceRGB") return 3;
  if (n === "/DeviceGray") return 1;
  if (cs instanceof PDFArray && name(cs.lookup(0)) === "/ICCBased") {
    const p = cs.lookup(1),
      c = p?.dict ? num(p.dict.lookup(PDFName.of("N"))) : null;
    return c === 1 || c === 3 ? c : null;
  }
  return null;
}
async function inflate(bytes: Uint8Array) {
  const ds = new DecompressionStream("deflate");
  const copy = bytes.slice();
  return new Uint8Array(
    await new Response(
      new Blob([copy.buffer as ArrayBuffer]).stream().pipeThrough(ds),
    ).arrayBuffer(),
  );
}
function unfilter(data: Uint8Array, cols: number, colors: number) {
  const row = cols * colors,
    stride = row + 1;
  if (data.length % stride) return null;
  const rows = data.length / stride,
    out = new Uint8Array(rows * row);
  for (let r = 0; r < rows; r++) {
    const ft = data[r * stride],
      src = r * stride + 1,
      dst = r * row,
      prev = dst - row;
    for (let i = 0; i < row; i++) {
      const x = data[src + i],
        a = i >= colors ? out[dst + i - colors] : 0,
        b = r ? out[prev + i] : 0,
        c = r && i >= colors ? out[prev + i - colors] : 0;
      let v = 0;
      if (ft === 0) v = x;
      else if (ft === 1) v = x + a;
      else if (ft === 2) v = x + b;
      else if (ft === 3) v = x + ((a + b) >> 1);
      else if (ft === 4) {
        const p = a + b - c,
          pa = Math.abs(p - a),
          pb = Math.abs(p - b),
          pc = Math.abs(p - c);
        v = x + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c);
      } else return null;
      out[dst + i] = v & 255;
    }
  }
  return out;
}
async function decode(
  stream: any,
  filter: string,
  comps: number,
  w: number,
  h: number,
  PDFName: any,
  PDFArray: any,
  PDFDict: any,
) {
  const bytes = stream.contents;
  if (filter === "/DCTDecode")
    return await createImageBitmap(
      new Blob([bytes.slice().buffer as ArrayBuffer], { type: "image/jpeg" }),
    );
  let raw = await inflate(bytes);
  let parms = stream.dict.lookup(PDFName.of("DecodeParms"));
  if (parms instanceof PDFArray) parms = parms.size() ? parms.lookup(0) : null;
  const pred = parms instanceof PDFDict ? num(parms.lookup(PDFName.of("Predictor"))) || 1 : 1;
  if (pred >= 10) {
    const cols = num(parms.lookup(PDFName.of("Columns"))) || 1,
      clr = num(parms.lookup(PDFName.of("Colors"))) || 1;
    if (clr !== comps || cols !== w) return null;
    const decoded = unfilter(raw, cols, clr);
    if (!decoded) return null;
    raw = new Uint8Array(decoded);
  } else if (pred !== 1) return null;
  if (raw.length < w * h * comps) return null;
  const rgba = new Uint8ClampedArray(w * h * 4);
  for (let i = 0, j = 0; i < w * h; i++, j += 4) {
    if (comps === 3) {
      rgba[j] = raw[i * 3];
      rgba[j + 1] = raw[i * 3 + 1];
      rgba[j + 2] = raw[i * 3 + 2];
    } else rgba[j] = rgba[j + 1] = rgba[j + 2] = raw[i];
    rgba[j + 3] = 255;
  }
  return new ImageData(rgba, w, h);
}
async function recompress(
  src: ImageBitmap | ImageData,
  w: number,
  h: number,
  maxPx: number,
  q: number,
) {
  const scale = Math.min(1, maxPx / Math.max(w, h)),
    nw = Math.max(1, Math.round(w * scale)),
    nh = Math.max(1, Math.round(h * scale));
  const canvas = new OffscreenCanvas(nw, nh),
    ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, nw, nh);
  ctx.imageSmoothingQuality = "high";
  if (src instanceof ImageData) {
    const tmp = new OffscreenCanvas(w, h);
    tmp.getContext("2d")!.putImageData(src, 0, 0);
    ctx.drawImage(tmp, 0, 0, nw, nh);
  } else {
    ctx.drawImage(src, 0, 0, nw, nh);
    src.close();
  }
  const blob = await canvas.convertToBlob({ type: "image/jpeg", quality: q });
  return { bytes: new Uint8Array(await blob.arrayBuffer()), w: nw, h: nh };
}
export function PdfCompressorWorkspace({ locale }: Props) {
  const t = labels[locale];
  const cancelRef = useRef(false);
  const [file, setFile] = useState<File | null>(null);
  const [level, setLevel] = useState("mid");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<Blob | null>(null);
  const [report, setReport] = useState("");
  const [error, setError] = useState("");
  useGlobalFileDrop((files) => {
    if (!files[0]) return;
    setFile(files[0]);
    setResult(null);
    setReport("");
    setError("");
  }, !busy);
  const run = async () => {
    if (!file || busy) return;
    cancelRef.current = false;
    const metadata = validatePdfMetadata(file);
    if (!metadata.ok || !(await hasPdfSignature(file))) {
      setError(t.error);
      return;
    }
    setBusy(true);
    setError("");
    setResult(null);
    setReport("");
    try {
      const { PDFDocument, PDFName, PDFRawStream, PDFArray, PDFDict, PDFBool } = await import(
        "pdf-lib"
      );
      const presets: any = {
          low: { max: 2200, q: 0.8 },
          mid: { max: 1600, q: 0.7 },
          high: { max: 1100, q: 0.55 },
        },
        preset = presets[level];
      const doc = await PDFDocument.load(await file.arrayBuffer(), { updateMetadata: false });
      if (!validatePdfPageCount(doc.getPageCount()).ok) throw new Error("page-limit");
      const ctx = doc.context,
        entries = ctx.enumerateIndirectObjects(),
        images = entries.filter(
          ([, o]) =>
            o instanceof PDFRawStream && name(o.dict.lookup(PDFName.of("Subtype"))) === "/Image",
        );
      let replaced = 0;
      for (let i = 0; i < images.length; i++) {
        if (cancelRef.current) break;
        setProgress(`Image ${i + 1}/${images.length}`);
        const [ref, st] = images[i] as any;
        try {
          const d = st.dict,
            f = filterOf(d, PDFArray, PDFName),
            c = components(d, PDFArray, PDFName),
            w = num(d.lookup(PDFName.of("Width"))),
            h = num(d.lookup(PDFName.of("Height"))),
            bpc = num(d.lookup(PDFName.of("BitsPerComponent"))),
            mask = d.lookup(PDFName.of("ImageMask")),
            sm = d.lookup(PDFName.of("SMask"));
          const hasMask = d.get(PDFName.of("Mask")) !== undefined,
            hasDecode = d.get(PDFName.of("Decode")) !== undefined,
            hasMatte = sm?.dict?.get(PDFName.of("Matte")) !== undefined;
          if (
            !["/DCTDecode", "/FlateDecode"].includes(f || "") ||
            !c ||
            !w ||
            !h ||
            w * h > FILE_LIMITS.imagePixels ||
            bpc !== 8 ||
            (mask instanceof PDFBool && mask.asBoolean()) ||
            hasMask ||
            hasDecode ||
            hasMatte ||
            st.contents.length < 20 * 1024
          )
            continue;
          const bmp = await decode(st, f!, c, w, h, PDFName, PDFArray, PDFDict);
          if (!bmp) continue;
          try {
            if (cancelRef.current) break;
            const out = await recompress(bmp, w, h, preset.max, preset.q);
            if (cancelRef.current) break;
            if (out.bytes.length >= st.contents.length * 0.95) continue;
            const nd: any = {
              Type: "XObject",
              Subtype: "Image",
              Width: out.w,
              Height: out.h,
              BitsPerComponent: 8,
              Filter: "DCTDecode",
              Length: out.bytes.length,
              ColorSpace: c === 3 ? d.get(PDFName.of("ColorSpace")) : "DeviceRGB",
            };
            const smRef = d.get(PDFName.of("SMask"));
            if (smRef) nd.SMask = smRef;
            const intent = d.get(PDFName.of("Intent"));
            if (intent) nd.Intent = intent;
            ctx.assign(ref, ctx.stream(out.bytes, nd));
            replaced++;
          } finally {
            if (bmp instanceof ImageBitmap) bmp.close();
          }
        } catch {}
      }
      if (cancelRef.current) {
        setReport(t.cancelled);
        return;
      }
      setProgress("Saving…");
      const bytes = await doc.save({ useObjectStreams: true });
      if (cancelRef.current) {
        setReport(t.cancelled);
        return;
      }
      if (bytes.length >= file.size) {
        setReport(t.noGain);
        return;
      }
      setResult(new Blob([bytes.slice().buffer as ArrayBuffer], { type: "application/pdf" }));
      setReport(
        `${replaced} ${t.success} · ${fmt(file.size)} → ${fmt(bytes.length)} · ${Math.round((1 - bytes.length / file.size) * 100)}%`,
      );
    } catch {
      setError(t.error);
    } finally {
      setBusy(false);
      setProgress("");
    }
  };
  return (
    <div className="workspace-card pdf-workspace">
      <label className="pdf-upload">
        <FilePlus2 size={26} />
        <strong>{file ? file.name : t.upload}</strong>
        <input
          type="file"
          accept="application/pdf,.pdf"
          disabled={busy}
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null);
            setResult(null);
            setReport("");
            setError("");
          }}
        />
      </label>
      <div className="pdf-settings">
        <label>
          {t.level}
          <select value={level} onChange={(e) => setLevel(e.target.value)}>
            <option value="low">{t.low}</option>
            <option value="mid">{t.mid}</option>
            <option value="high">{t.high}</option>
          </select>
        </label>
      </div>
      <div className="pdf-actions">
        <button className="primary-button" disabled={!file || busy} onClick={run}>
          {busy ? (
            <>
              <LoaderCircle size={15} className="spin" />
              {t.working}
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
            }}
          >
            {t.cancel}
          </button>
        ) : null}
        {result ? (
          <button
            className="primary-button"
            onClick={() => {
              downloadBlob(result, file!.name.replace(/\.pdf$/i, "") + "-kucuk.pdf");
            }}
          >
            <Download size={15} />
            {t.download}
          </button>
        ) : null}
      </div>
      {progress ? <p className="pdf-status">{progress}</p> : null}
      {report ? <p className="pdf-status">{report}</p> : null}
      {error ? (
        <p className="pdf-error" role="alert">
          {error}
        </p>
      ) : null}
      <p className="calc-local-note">{t.local}</p>
    </div>
  );
}
