type InitRequest = { id: number; type: "init"; bitmap: ImageBitmap };
type EncodeRequest = {
  id: number;
  type: "encode";
  scale: number;
  quality: number;
  mime: string;
};
type CloseRequest = { id: number; type: "close" };
type WorkerRequest = InitRequest | EncodeRequest | CloseRequest;

type WorkerResponse =
  | { id: number; type: "ready" }
  | { id: number; type: "encoded"; blob: Blob }
  | { id: number; type: "closed" }
  | { id: number; type: "error"; message: string };

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<WorkerRequest>) => void) | null;
  postMessage: (message: WorkerResponse) => void;
};

let bitmap: ImageBitmap | null = null;

scope.onmessage = async (event) => {
  const request = event.data;
  try {
    if (request.type === "init") {
      bitmap?.close();
      bitmap = request.bitmap;
      scope.postMessage({ id: request.id, type: "ready" });
      return;
    }

    if (request.type === "close") {
      bitmap?.close();
      bitmap = null;
      scope.postMessage({ id: request.id, type: "closed" });
      return;
    }

    if (!bitmap || typeof OffscreenCanvas === "undefined") {
      throw new Error("offscreen-canvas-unavailable");
    }

    const width = Math.max(1, Math.round(bitmap.width * request.scale));
    const height = Math.max(1, Math.round(bitmap.height * request.scale));
    const canvas = new OffscreenCanvas(width, height);
    const context = canvas.getContext("2d");
    if (!context) throw new Error("canvas-context");

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    if (request.mime === "image/jpeg") {
      context.fillStyle = "#fff";
      context.fillRect(0, 0, width, height);
    }
    context.drawImage(bitmap, 0, 0, width, height);

    try {
      const blob = await canvas.convertToBlob({
        type: request.mime,
        quality: request.quality,
      });
      if (blob.type !== request.mime) throw new Error("format-not-supported");
      scope.postMessage({ id: request.id, type: "encoded", blob });
    } finally {
      canvas.width = 0;
      canvas.height = 0;
    }
  } catch (error) {
    scope.postMessage({
      id: request.id,
      type: "error",
      message: error instanceof Error ? error.message : "image-encoding-failed",
    });
  }
};
