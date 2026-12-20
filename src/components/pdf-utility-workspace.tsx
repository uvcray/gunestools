"use client";
import { useState } from "react";
import { Download, FilePlus2, LoaderCircle, Copy } from "lucide-react";
import notoSansLatin from "@fontsource/noto-sans/files/noto-sans-latin-400-normal.woff2";
import notoSansLatinExt from "@fontsource/noto-sans/files/noto-sans-latin-ext-400-normal.woff2";
import {
  FILE_LIMITS,
  hasPdfSignature,
  validatePdfMetadata,
  validatePdfPageCount,
} from "@/lib/file-validation";
import { normalizePdfPageText } from "@/tools/pdf-text-extractor/logic";
import { wrapTextToWidth } from "@/tools/text-to-pdf/logic";
type Locale = "en" | "tr";
type Props = { slug: "pdf-text-extractor" | "text-to-pdf"; locale: Locale };
const words = {
  en: {
    choose: "Choose a PDF",
    extract: "Extract text",
    download: "Download TXT",
    copy: "Copy all",
    text: "Plain text",
    chooseTextFile: "Load a .txt file",
    placeholder: "Write or paste your text here…",
    create: "Create PDF",
    working: "Processing…",
    local: "Files are processed locally in your browser.",
    error: "The file is invalid, encrypted, damaged or exceeds the supported limits.",
    empty: "No selectable text was found. Scanned PDFs require OCR, which is not included.",
    page: "Page",
    size: "Page size",
    a4: "A4",
    letter: "Letter",
    orientation: "Orientation",
    portrait: "Portrait",
    landscape: "Landscape",
    fontSize: "Font size",
    margin: "Margin (mm)",
    limit: "PDF limit: 50 MB and 500 pages.",
  },
  tr: {
    choose: "PDF dosyası seç",
    extract: "Metni çıkar",
    download: "TXT indir",
    copy: "Tümünü kopyala",
    text: "Düz metin",
    chooseTextFile: "TXT dosyası yükle",
    placeholder: "Metnini buraya yaz veya yapıştır…",
    create: "PDF oluştur",
    working: "İşleniyor…",
    local: "Dosyalar tarayıcında yerel olarak işlenir.",
    error: "Dosya geçersiz, şifreli, hasarlı veya desteklenen sınırları aşıyor.",
    empty:
      "Seçilebilir metin bulunamadı. Taranmış PDF'ler OCR gerektirir ve bu özellik henüz dahil değildir.",
    page: "Sayfa",
    size: "Sayfa boyutu",
    a4: "A4",
    letter: "Letter",
    orientation: "Yön",
    portrait: "Dikey",
    landscape: "Yatay",
    fontSize: "Yazı boyutu",
    margin: "Kenar boşluğu (mm)",
    limit: "PDF sınırı: 50 MB ve 500 sayfa.",
  },
};
function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob),
    a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function PdfUtilityWorkspace({ slug, locale }: Props) {
  const t = words[locale];
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<string[]>([]);
  const [selected, setSelected] = useState(0);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [size, setSize] = useState<"a4" | "letter">("a4");
  const [orientation, setOrientation] = useState<"portrait" | "landscape">("portrait");
  const [fontSize, setFontSize] = useState(11);
  const [margin, setMargin] = useState(18);
  const extract = async () => {
    if (!file || busy) return;
    setBusy(true);
    setError("");
    setPages([]);
    try {
      if (!validatePdfMetadata(file).ok || !(await hasPdfSignature(file))) throw Error("pdf");
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
        import.meta.url,
      ).toString();
      const pdf = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) })
        .promise;
      if (!validatePdfPageCount(pdf.numPages).ok) throw Error("pages");
      const result: string[] = [];
      try {
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          result.push(
            normalizePdfPageText(content.items),
          );
          page.cleanup();
        }
      } finally {
        await pdf.destroy();
      }
      setPages(result);
      setSelected(0);
    } catch {
      setError(t.error);
    } finally {
      setBusy(false);
    }
  };
  const create = async () => {
    if (!text.trim() || busy) return;
    setBusy(true);
    setError("");
    try {
      const [{ PDFDocument }, fontkit, latin, ext] = await Promise.all([
        import("pdf-lib"),
        import("@pdf-lib/fontkit").then((x) => x.default),
        fetch(notoSansLatin)
          .then((r) => r.arrayBuffer())
          .then((x) => new Uint8Array(x)),
        fetch(notoSansLatinExt)
          .then((r) => r.arrayBuffer())
          .then((x) => new Uint8Array(x)),
      ]);
      const pdf = await PDFDocument.create();
      pdf.registerFontkit(fontkit);
      const fonts = [
        await pdf.embedFont(latin, { subset: false }),
        await pdf.embedFont(ext, { subset: false }),
      ];
      const sets = [
        new Set<number>(fontkit.create(latin).characterSet),
        new Set<number>(fontkit.create(ext).characterSet),
      ];
      const width = size === "a4" ? 595.28 : 612,
        height = size === "a4" ? 841.89 : 792;
      const pageWidth = orientation === "portrait" ? width : height,
        pageHeight = orientation === "portrait" ? height : width;
      const pad = margin * 2.83465;
      let page = pdf.addPage([pageWidth, pageHeight]),
        y = pageHeight - pad;
      const maxWidth = pageWidth - pad * 2;
      const lines = text.replace(/\r\n?/g, "\n").split("\n");
      for (const raw of lines) {
        const wrappedLines = wrapTextToWidth(raw, maxWidth, (candidate) => {
          const font = sets[0].has(Array.from(candidate)[0]?.codePointAt(0) ?? 0)
            ? fonts[0]
            : fonts[1];
          return font.widthOfTextAtSize(candidate, fontSize);
        });

        if (wrappedLines.length === 0) {
          if (y < pad + fontSize) {
            page = pdf.addPage([pageWidth, pageHeight]);
            y = pageHeight - pad;
          }
          y -= fontSize * 1.55;
          continue;
        }

        for (const line of wrappedLines) {
          if (y < pad + fontSize) {
            page = pdf.addPage([pageWidth, pageHeight]);
            y = pageHeight - pad;
          }
          const font = Array.from(line).every((c) => sets[0].has(c.codePointAt(0) ?? 0))
            ? fonts[0]
            : fonts[1];
          page.drawText(line, { x: pad, y, size: fontSize, font });
          y -= fontSize * 1.55;
        }
      }
      if (pdf.getPageCount() > FILE_LIMITS.pdfPages) throw Error("page-limit");
      const bytes = await pdf.save();
      save(
        new Blob([bytes.slice().buffer as ArrayBuffer], { type: "application/pdf" }),
        "raykit-document.pdf",
      );
    } catch {
      setError(t.error);
    } finally {
      setBusy(false);
    }
  };
  const extracted = pages.map((p, i) => `--- ${t.page} ${i + 1} ---\n${p}`).join("\n\n");
  return (
    <div className="workspace-card pdf-workspace">
      {slug === "pdf-text-extractor" ? (
        <>
          <label className="pdf-upload">
            <FilePlus2 size={24} />
            <strong>{file?.name ?? t.choose}</strong>
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </label>
          <div className="pdf-actions">
            <button className="primary-button" disabled={!file || busy} onClick={extract}>
              {busy ? <LoaderCircle className="spin" size={15} /> : null}
              {t.extract}
            </button>
            {pages.length > 0 ? (
              <>
                <button
                  className="secondary-button"
                  onClick={() => navigator.clipboard.writeText(extracted)}
                >
                  <Copy size={15} />
                  {t.copy}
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
                  {t.download}
                </button>
              </>
            ) : null}
          </div>
          {pages.length > 0 ? (
            <>
              <label className="calc-field">
                <span>{t.page}</span>
                <select value={selected} onChange={(e) => setSelected(Number(e.target.value))}>
                  {pages.map((_, i) => (
                    <option key={i} value={i}>
                      {t.page} {i + 1}
                    </option>
                  ))}
                </select>
              </label>
              <pre className="result-text">{pages[selected] || t.empty}</pre>
            </>
          ) : null}
        </>
      ) : (
        <>
          <label className="calc-field">
            <span>{t.chooseTextFile}</span>
            <input
              type="file"
              accept=".txt,text/plain"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (file) setText(await file.text());
              }}
            />
          </label>
          <label className="calc-field">
            <span>{t.text}</span>
            <textarea
              className="tool-textarea"
              rows={12}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t.placeholder}
            />
          </label>
          <div className="calc-fields">
            <label className="calc-field">
              <span>{t.size}</span>
              <select value={size} onChange={(e) => setSize(e.target.value as "a4" | "letter")}>
                <option value="a4">{t.a4}</option>
                <option value="letter">{t.letter}</option>
              </select>
            </label>
            <label className="calc-field">
              <span>{t.orientation}</span>
              <select
                value={orientation}
                onChange={(e) => setOrientation(e.target.value as "portrait" | "landscape")}
              >
                <option value="portrait">{t.portrait}</option>
                <option value="landscape">{t.landscape}</option>
              </select>
            </label>
            <label className="calc-field">
              <span>{t.fontSize}</span>
              <input
                type="number"
                min="8"
                max="24"
                value={fontSize}
                onChange={(e) =>
                  setFontSize(Math.min(24, Math.max(8, Number(e.target.value) || 8)))
                }
              />
            </label>
            <label className="calc-field">
              <span>{t.margin}</span>
              <input
                type="number"
                min="5"
                max="40"
                value={margin}
                onChange={(e) => setMargin(Math.min(40, Math.max(5, Number(e.target.value) || 5)))}
              />
            </label>
          </div>
          <button className="primary-button" disabled={!text.trim() || busy} onClick={create}>
            {busy ? <LoaderCircle className="spin" size={15} /> : <Download size={15} />}
            {t.create}
          </button>
        </>
      )}
      {error ? (
        <p className="pdf-error" role="alert">
          {error}
        </p>
      ) : null}
      <p className="calc-local-note">
        {t.local} {t.limit}
      </p>
    </div>
  );
}
