import { degrees, PDFDocument } from "pdf-lib";
import JSZip from "jszip";

type InputFile = { name: string; buffer: ArrayBuffer };
type ProcessRequest = {
  id: number;
  type: "process";
  slug: "pdf-merger" | "pdf-splitter" | "pdf-rotate";
  files: InputFile[];
  angle: number;
  pdfPagesLimit: number;
  zipEntriesLimit: number;
};
type CancelRequest = { id: number; type: "cancel" };
type WorkerRequest = ProcessRequest | CancelRequest;

type WorkerResponse =
  | { id: number; type: "result"; blob: Blob }
  | { id: number; type: "cancelled" }
  | { id: number; type: "error"; message: string };

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<WorkerRequest>) => void) | null;
  postMessage: (message: WorkerResponse) => void;
};

const cancelled = new Set<number>();

function checkCancelled(id: number) {
  if (cancelled.has(id)) throw new Error("cancelled");
}

function hasPdfSignature(bytes: Uint8Array) {
  return new TextDecoder().decode(bytes.slice(0, 5)) === "%PDF-";
}

async function transform(request: ProcessRequest): Promise<Blob> {
  const files = request.files.map((file) => ({
    name: file.name,
    bytes: new Uint8Array(file.buffer),
  }));

  if (request.slug === "pdf-merger") {
    if (files.length < 2) throw new Error("files");
    const merged = await PDFDocument.create();
    let totalPages = 0;

    for (const file of files) {
      checkCancelled(request.id);
      if (!hasPdfSignature(file.bytes)) throw new Error("format");
      const source = await PDFDocument.load(file.bytes);
      checkCancelled(request.id);
      const pageCount = source.getPageCount();
      if (pageCount > request.pdfPagesLimit) throw new Error("pages");
      totalPages += pageCount;
      if (totalPages > request.pdfPagesLimit) throw new Error("pages");
      const pages = await merged.copyPages(source, source.getPageIndices());
      checkCancelled(request.id);
      pages.forEach((page) => merged.addPage(page));
    }

    const bytes = await merged.save({ useObjectStreams: true });
    checkCancelled(request.id);
    return new Blob([bytes.slice().buffer as ArrayBuffer], { type: "application/pdf" });
  }

  if (request.slug === "pdf-splitter") {
    const zip = new JSZip();
    let splitPageCount = 0;

    for (const file of files) {
      checkCancelled(request.id);
      if (!hasPdfSignature(file.bytes)) throw new Error("format");
      const source = await PDFDocument.load(file.bytes);
      checkCancelled(request.id);
      if (source.getPageCount() > request.pdfPagesLimit) throw new Error("pages");

      for (let index = 0; index < source.getPageCount(); index++) {
        checkCancelled(request.id);
        splitPageCount++;
        if (splitPageCount > request.zipEntriesLimit) throw new Error("pages");
        const part = await PDFDocument.create();
        const [page] = await part.copyPages(source, [index]);
        checkCancelled(request.id);
        part.addPage(page);
        const output = await part.save({ useObjectStreams: true });
        checkCancelled(request.id);
        zip.file(
          file.name.replace(/\.pdf$/i, "") + "-page-" + (index + 1) + ".pdf",
          output,
        );
      }
    }

    const blob = await zip.generateAsync({ type: "blob" });
    checkCancelled(request.id);
    return blob;
  }

  if (request.slug === "pdf-rotate") {
    if (files.length !== 1) throw new Error("files");
    const file = files[0];
    if (!hasPdfSignature(file.bytes)) throw new Error("format");
    const doc = await PDFDocument.load(file.bytes);
    checkCancelled(request.id);
    if (doc.getPageCount() > request.pdfPagesLimit) throw new Error("pages");
    doc.getPages().forEach((page) =>
      page.setRotation(degrees((page.getRotation().angle + request.angle + 360) % 360)),
    );
    const output = await doc.save({ useObjectStreams: true });
    checkCancelled(request.id);
    return new Blob([output.slice().buffer as ArrayBuffer], { type: "application/pdf" });
  }

  throw new Error("tool");
}

scope.onmessage = async (event) => {
  const request = event.data;
  if (request.type === "cancel") {
    cancelled.add(request.id);
    return;
  }

  try {
    const blob = await transform(request);
    checkCancelled(request.id);
    scope.postMessage({ id: request.id, type: "result", blob });
  } catch (error) {
    if (cancelled.has(request.id) || (error instanceof Error && error.message === "cancelled")) {
      scope.postMessage({ id: request.id, type: "cancelled" });
    } else {
      scope.postMessage({
        id: request.id,
        type: "error",
        message: error instanceof Error ? error.message : "pdf-processing-failed",
      });
    }
  } finally {
    cancelled.delete(request.id);
  }
};
