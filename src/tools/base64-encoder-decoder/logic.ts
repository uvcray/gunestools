export type CodecMode = "encode" | "decode";

export function convertBase64(input: string, mode: CodecMode): string {
  if (!input) throw new Error("empty");
  if (mode === "encode") {
    const bytes = new TextEncoder().encode(input);
    let binary = "";
    bytes.forEach((byte) => {
      binary += String.fromCharCode(byte);
    });
    return btoa(binary);
  }
  const binary = atob(input.trim());
  const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}
