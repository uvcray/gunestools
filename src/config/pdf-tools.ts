import { PdfMergerMeta } from "../tools/pdf-merger/meta.ts";
import { PdfSplitterMeta } from "../tools/pdf-splitter/meta.ts";
import { PdfCompressorMeta } from "../tools/pdf-compressor/meta.ts";
import { PdfEditorMeta } from "../tools/pdf-editor/meta.ts";
import { PdfTextExtractorMeta } from "../tools/pdf-text-extractor/meta.ts";
import { TextToPdfMeta } from "../tools/text-to-pdf/meta.ts";
import { PdfRotateMeta } from "../tools/pdf-rotate/meta.ts";
import { PdfToImageMeta } from "../tools/pdf-to-image/meta.ts";
import { ImageToPdfMeta } from "../tools/image-to-pdf/meta.ts";

export const pdfTools = [
  PdfMergerMeta,
  PdfSplitterMeta,
  PdfCompressorMeta,
  PdfEditorMeta,
  PdfTextExtractorMeta,
  TextToPdfMeta,
  PdfRotateMeta,
  PdfToImageMeta,
  ImageToPdfMeta,
] as const;

export function getPdfTool(slug: string) {
  return pdfTools.find((tool) => tool.slug === slug);
}
