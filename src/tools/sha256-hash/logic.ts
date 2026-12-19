export async function sha256Hex(data: ArrayBuffer | Uint8Array): Promise<string> {
  const bytes = Uint8Array.from(data instanceof Uint8Array ? data : new Uint8Array(data));
  const digest = await crypto.subtle.digest("SHA-256", bytes.buffer);
  return [...new Uint8Array(digest)].map((value) => value.toString(16).padStart(2, "0")).join("");
}
