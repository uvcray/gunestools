export function convertByFactor(value: number, fromFactor: number, toFactor: number): number {
  return (value * fromFactor) / toFactor;
}

export function convertTemperature(
  value: number,
  from: "°C" | "°F" | "K",
  to: "°C" | "°F" | "K",
): number {
  const celsius = from === "°C" ? value : from === "°F" ? ((value - 32) * 5) / 9 : value - 273.15;
  return to === "°C" ? celsius : to === "°F" ? (celsius * 9) / 5 + 32 : celsius + 273.15;
}
