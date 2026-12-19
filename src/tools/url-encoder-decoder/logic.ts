import type { CodecMode } from "../base64-encoder-decoder/logic.ts";

export function convertUrl(input: string, mode: CodecMode): string {
  if (!input) throw new Error("empty");
  return mode === "encode" ? encodeURIComponent(input) : decodeURIComponent(input);
}
