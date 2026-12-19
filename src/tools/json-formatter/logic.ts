export function formatJson(input: string, pretty = true): string {
  if (!input.trim()) throw new Error("empty");
  const parsed: unknown = JSON.parse(input);
  return JSON.stringify(parsed, null, pretty ? 2 : undefined);
}
