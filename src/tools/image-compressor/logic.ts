export type ImageEncodingStatus = "done" | "small" | "cancelled";

export type ImageEncodingResult =
  | { blob: null; status: "cancelled" }
  | { blob: Blob; status: "done" | "small" };

type FindBestImageEncodingOptions = {
  targetBytes: number;
  mime: string;
  encode: (scale: number, quality: number, mime: string) => Promise<Blob>;
  isCancelled: () => boolean;
  onProgress?: (progress: number) => void;
};

export async function findBestImageEncoding({
  targetBytes,
  mime,
  encode,
  isCancelled,
  onProgress,
}: FindBestImageEncodingOptions): Promise<ImageEncodingResult> {
  const isPng = mime === "image/png";
  const iterations = isPng ? 1 : 7;
  let scale = 1;
  let best: Blob | null = null;

  for (let attempt = 0; attempt < 8 && !best && !isCancelled(); attempt++) {
    let low = 0.3;
    let high = 0.95;
    let candidate: Blob | null = null;

    for (let iteration = 0; iteration < iterations && !isCancelled(); iteration++) {
      const quality = isPng ? 1 : (low + high) / 2;
      const output = await encode(scale, quality, mime);
      onProgress?.(
        Math.min(96, Math.round(((attempt * iterations + iteration + 1) / (8 * iterations)) * 100)),
      );

      if (output.size <= targetBytes) {
        candidate = output;
        if (!isPng) low = quality;
        else break;
      } else if (!isPng) {
        high = quality;
      }
    }

    if (candidate) best = candidate;
    else scale *= isPng ? 0.8 : 0.75;

    if (scale < 0.08) break;
  }

  if (isCancelled()) return { blob: null, status: "cancelled" };
  if (best) return { blob: best, status: "done" };

  const fallback = await encode(Math.max(0.05, scale), isPng ? 1 : 0.3, mime);
  return { blob: fallback, status: "small" };
}
