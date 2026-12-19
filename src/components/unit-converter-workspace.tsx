"use client";
import { useMemo, useState } from "react";
import { convertByFactor, convertTemperature } from "@/tools/unit-converter/logic";
type Props = { locale: "en" | "tr" };
const groups = {
  length: [
    ["Meter", "m", 1],
    ["Kilometer", "km", 1000],
    ["Centimeter", "cm", 0.01],
    ["Millimeter", "mm", 0.001],
    ["Mile", "mi", 1609.344],
    ["Foot", "ft", 0.3048],
    ["Inch", "in", 0.0254],
  ],
  weight: [
    ["Kilogram", "kg", 1],
    ["Gram", "g", 0.001],
    ["Milligram", "mg", 0.000001],
    ["Pound", "lb", 0.45359237],
    ["Ounce", "oz", 0.028349523125],
  ],
  volume: [
    ["Liter", "L", 1],
    ["Milliliter", "mL", 0.001],
    ["Cubic meter", "m³", 1000],
    ["US gallon", "gal", 3.785411784],
  ],
  area: [
    ["Square meter", "m²", 1],
    ["Square kilometer", "km²", 1e6],
    ["Square foot", "ft²", 0.09290304],
    ["Hectare", "ha", 10000],
    ["Acre", "ac", 4046.8564224],
  ],
  speed: [
    ["Meters/second", "m/s", 1],
    ["Kilometers/hour", "km/h", 1 / 3.6],
    ["Miles/hour", "mph", 0.44704],
    ["Knot", "kn", 0.514444],
  ],
  temperature: [
    ["Celsius", "°C", 1],
    ["Fahrenheit", "°F", 1],
    ["Kelvin", "K", 1],
  ],
  data: [
    ["Byte", "B", 1],
    ["Kilobyte", "KB", 1000],
    ["Megabyte", "MB", 1e6],
    ["Gigabyte", "GB", 1e9],
    ["Kibibyte", "KiB", 1024],
    ["Mebibyte", "MiB", 1048576],
  ],
} as const;
type Group = keyof typeof groups;
const unitLabels: Record<"en" | "tr", Record<string, string>> = {
  en: {
    m: "Meter",
    km: "Kilometer",
    cm: "Centimeter",
    mm: "Millimeter",
    mi: "Mile",
    ft: "Foot",
    in: "Inch",
    kg: "Kilogram",
    g: "Gram",
    mg: "Milligram",
    lb: "Pound",
    oz: "Ounce",
    L: "Liter",
    mL: "Milliliter",
    "m³": "Cubic meter",
    gal: "US gallon",
    "m²": "Square meter",
    "km²": "Square kilometer",
    "ft²": "Square foot",
    ha: "Hectare",
    ac: "Acre",
    "m/s": "Meters/second",
    "km/h": "Kilometers/hour",
    mph: "Miles/hour",
    kn: "Knot",
    "°C": "Celsius",
    "°F": "Fahrenheit",
    K: "Kelvin",
    B: "Byte",
    KB: "Kilobyte",
    MB: "Megabyte",
    GB: "Gigabyte",
    KiB: "Kibibyte",
    MiB: "Mebibyte",
  },
  tr: {
    m: "Metre",
    km: "Kilometre",
    cm: "Santimetre",
    mm: "Milimetre",
    mi: "Mil",
    ft: "Fit",
    in: "İnç",
    kg: "Kilogram",
    g: "Gram",
    mg: "Miligram",
    lb: "Libre",
    oz: "Ons",
    L: "Litre",
    mL: "Mililitre",
    "m³": "Metreküp",
    gal: "ABD galonu",
    "m²": "Metrekare",
    "km²": "Kilometrekare",
    "ft²": "Fit kare",
    ha: "Hektar",
    ac: "Akre",
    "m/s": "Metre/saniye",
    "km/h": "Kilometre/saat",
    mph: "Mil/saat",
    kn: "Knot",
    "°C": "Santigrat",
    "°F": "Fahrenhayt",
    K: "Kelvin",
    B: "Bayt",
    KB: "Kilobayt",
    MB: "Megabayt",
    GB: "Gigabayt",
    KiB: "Kibibayt",
    MiB: "Mebibayt",
  },
};
const unitLabel = (code: string, locale: "en" | "tr") => unitLabels[locale][code] ?? code;
const names = {
  en: {
    category: "Measurement",
    length: "Length",
    weight: "Weight",
    volume: "Volume",
    area: "Area",
    speed: "Speed",
    temperature: "Temperature",
    data: "Digital storage",
    from: "From",
    to: "To",
    value: "Value",
    result: "Result",
    local: "Conversion runs locally in your browser.",
  },
  tr: {
    category: "Ölçü türü",
    length: "Uzunluk",
    weight: "Ağırlık",
    volume: "Hacim",
    area: "Alan",
    speed: "Hız",
    temperature: "Sıcaklık",
    data: "Dijital depolama",
    from: "Kaynak",
    to: "Hedef",
    value: "Değer",
    result: "Sonuç",
    local: "Dönüşüm tarayıcında yerel olarak yapılır.",
  },
};
export function UnitConverterWorkspace({ locale }: Props) {
  const t = names[locale];
  const [group, setGroup] = useState<Group>("length");
  const [value, setValue] = useState("1");
  const [from, setFrom] = useState("m");
  const [to, setTo] = useState("km");
  const list = groups[group];
  const convert = useMemo(() => {
    const n = Number(value);
    if (!value.trim() || !Number.isFinite(n)) return null;
    if (group === "temperature") {
      return convertTemperature(n, from as "°C" | "°F" | "K", to as "°C" | "°F" | "K");
    }
    const a = list.find((x) => x[1] === from);
    const b = list.find((x) => x[1] === to);
    return a && b ? convertByFactor(n, a[2], b[2]) : null;
  }, [value, from, to, group, list]);
  const changeGroup = (g: Group) => {
    setGroup(g);
    const items = groups[g];
    setFrom(items[0][1]);
    setTo(items[1][1]);
  };
  const fmt = (n: number) =>
    new Intl.NumberFormat(locale === "tr" ? "tr-TR" : "en-US", { maximumFractionDigits: 8 }).format(
      n,
    );
  return (
    <div className="workspace-card calculator-card">
      <div className="calc-fields">
        <label className="calc-field">
          <span>{t.category}</span>
          <select value={group} onChange={(e) => changeGroup(e.target.value as Group)}>
            {(Object.keys(groups) as Group[]).map((g) => (
              <option key={g} value={g}>
                {t[g]}
              </option>
            ))}
          </select>
        </label>
        <label className="calc-field">
          <span>{t.value}</span>
          <input
            type="number"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            step="any"
          />
        </label>
        <label className="calc-field">
          <span>{t.from}</span>
          <select value={from} onChange={(e) => setFrom(e.target.value)}>
            {list.map((x) => (
              <option key={x[1]} value={x[1]}>
                {unitLabel(x[1], locale)} ({x[1]})
              </option>
            ))}
          </select>
        </label>
        <label className="calc-field">
          <span>{t.to}</span>
          <select value={to} onChange={(e) => setTo(e.target.value)}>
            {list.map((x) => (
              <option key={x[1]} value={x[1]}>
                {unitLabel(x[1], locale)} ({x[1]})
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="calc-output">
        <div className="calc-output-heading">
          <span>{t.result}</span>
        </div>
        <div className="calc-result calc-result-primary">
          <span>
            {value || "0"} {from}
          </span>
          <strong>{convert === null ? "—" : fmt(convert) + " " + to}</strong>
        </div>
      </div>
      <p className="calc-local-note">{t.local}</p>
    </div>
  );
}
