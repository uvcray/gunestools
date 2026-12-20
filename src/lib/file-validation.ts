export const FILE_LIMITS = {
  pdfBytes: 50 * 1024 * 1024,
  imageBytes: 20 * 1024 * 1024,
  totalBytes: 100 * 1024 * 1024,
  fileCount: 20,
  pdfPages: 500,
  renderedPdfPages: 30,
  imagePixels: 40_000_000,
  zipBytes: 25 * 1024 * 1024,
  zipEntries: 100,
  zipExpandedBytes: 100 * 1024 * 1024,
  zipImageEntries: 50,
} as const;

export type ValidationResult =
  | { ok: true }
  | {
      ok: false;
      reason:
        | "empty"
        | "too-large"
        | "too-many"
        | "invalid-type"
        | "invalid-signature"
        | "too-many-pages"
        | "too-many-pixels";
    };

export function validateFileSize(
  file: Pick<File, "size">,
  maxBytes: number,
): ValidationResult {
  if (!Number.isSafeInteger(maxBytes) || maxBytes < 1) {
    return { ok: false, reason: "invalid-type" };
  }
  if (
    !Number.isSafeInteger(file.size) ||
    file.size <= 0 ||
    file.size > maxBytes
  ) {
    return { ok: false, reason: "too-large" };
  }
  return { ok: true };
}

export function validateFileCount(
  files: readonly File[],
  maxCount = FILE_LIMITS.fileCount,
  maxTotalBytes = FILE_LIMITS.totalBytes,
): ValidationResult {
  if (files.length === 0) return { ok: false, reason: "empty" };
  if (files.length > maxCount) return { ok: false, reason: "too-many" };
  if (files.some((file) => file.size <= 0)) {
    return { ok: false, reason: "too-large" };
  }
  if (files.reduce((sum, file) => sum + file.size, 0) > maxTotalBytes) {
    return { ok: false, reason: "too-large" };
  }
  return { ok: true };
}

export function validatePdfMetadata(
  file: Pick<File, "size" | "type" | "name">,
): ValidationResult {
  if (file.size <= 0 || file.size > FILE_LIMITS.pdfBytes) {
    return { ok: false, reason: "too-large" };
  }
  if (
    file.type !== "application/pdf" &&
    !file.name.toLowerCase().endsWith(".pdf")
  ) {
    return { ok: false, reason: "invalid-type" };
  }
  return { ok: true };
}

export async function hasPdfSignature(file: Blob): Promise<boolean> {
  const header = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
  return new TextDecoder().decode(header).includes("%PDF-");
}

export function validatePdfPageCount(pageCount: number): ValidationResult {
  if (!Number.isSafeInteger(pageCount) || pageCount < 1) {
    return { ok: false, reason: "empty" };
  }
  return pageCount > FILE_LIMITS.pdfPages
    ? { ok: false, reason: "too-many-pages" }
    : { ok: true };
}

export function validateImageDimensions(
  width: number,
  height: number,
): ValidationResult {
  if (
    !Number.isSafeInteger(width) ||
    !Number.isSafeInteger(height) ||
    width < 1 ||
    height < 1
  ) {
    return { ok: false, reason: "invalid-type" };
  }
  return width * height > FILE_LIMITS.imagePixels
    ? { ok: false, reason: "too-many-pixels" }
    : { ok: true };
}

export function validateZipMetadata(
  file: Pick<File, "size">,
  entryCount: number,
  expandedBytes: number,
): ValidationResult {
  if (file.size <= 0 || file.size > FILE_LIMITS.zipBytes) {
    return { ok: false, reason: "too-large" };
  }
  if (
    !Number.isSafeInteger(entryCount) ||
    entryCount < 0 ||
    entryCount > FILE_LIMITS.zipEntries
  ) {
    return { ok: false, reason: "too-many" };
  }
  if (
    !Number.isSafeInteger(expandedBytes) ||
    expandedBytes < 0 ||
    expandedBytes > FILE_LIMITS.zipExpandedBytes
  ) {
    return { ok: false, reason: "too-large" };
  }
  return { ok: true };
}

export async function hasCommonImageSignature(file: Blob): Promise<boolean> {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const ascii = (start: number, value: string) =>
    value
      .split("")
      .every(
        (character, index) => bytes[start + index] === character.charCodeAt(0),
      );

  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    ascii(1, "PNG") &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return true;
  }
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return true;
  }
  if (
    bytes.length >= 6 &&
    (ascii(0, "GIF87a") || ascii(0, "GIF89a"))
  ) {
    return true;
  }
  if (bytes.length >= 12 && ascii(0, "RIFF") && ascii(8, "WEBP")) {
    return true;
  }
  if (bytes.length >= 2 && ascii(0, "BM")) {
    return true;
  }
  if (
    bytes.length >= 4 &&
    ((ascii(0, "II") && bytes[2] === 0x2a && bytes[3] === 0x00) ||
      (ascii(0, "MM") && bytes[2] === 0x00 && bytes[3] === 0x2a))
  ) {
    return true;
  }
  return false;
}
