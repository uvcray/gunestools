export type UnixTimestamp = {
  milliseconds: number;
  seconds: number;
  iso: string;
};

export function parseUnixTimestamp(input: string): UnixTimestamp {
  const value = Number(input.trim());
  if (!Number.isFinite(value)) throw new Error("invalid-timestamp");
  const milliseconds = Math.abs(value) < 1e11 ? value * 1000 : value;
  const date = new Date(milliseconds);
  if (Number.isNaN(date.getTime())) throw new Error("invalid-timestamp");
  return {
    milliseconds,
    seconds: milliseconds / 1000,
    iso: date.toISOString(),
  };
}
