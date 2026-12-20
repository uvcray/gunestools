export type FileSizeFormatOptions = {
  kilobyteDecimals?: number;
  megabyteDecimals?: number;
};

export function formatFileSize(
  bytes: number,
  { kilobyteDecimals = 1, megabyteDecimals = 2 }: FileSizeFormatOptions = {},
): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(kilobyteDecimals)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(megabyteDecimals)} MB`;
}

export function downloadBlob(blob: Blob, filename: string, revokeDelayMs = 1000): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), revokeDelayMs);
}

export function downloadText(
  value: string,
  filename: string,
  mimeType = "text/plain",
  revokeDelayMs = 1000,
): void {
  downloadBlob(new Blob([value], { type: mimeType }), filename, revokeDelayMs);
}
