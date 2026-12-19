export type FinancialTab = "percentage" | "discount" | "vat" | "tip";
export type VatMode = "add" | "extract";
export type FinancialResultKey =
  | "part"
  | "share"
  | "savings"
  | "final"
  | "vat"
  | "total"
  | "net"
  | "tip"
  | "perPerson";

export function calculateFinancialResults(
  tab: FinancialTab,
  amount: number,
  rate: number,
  people: number,
  vatMode: VatMode,
): Array<[FinancialResultKey, number]> {
  if (tab === "percentage") {
    return [
      ["part", (amount * rate) / 100],
      ["share", rate],
    ];
  }
  if (tab === "discount") {
    return [
      ["savings", (amount * rate) / 100],
      ["final", amount * (1 - rate / 100)],
    ];
  }
  if (tab === "vat") {
    return vatMode === "add"
      ? [
          ["vat", (amount * rate) / 100],
          ["total", amount * (1 + rate / 100)],
        ]
      : [
          ["vat", (amount * rate) / (100 + rate)],
          ["net", amount / (1 + rate / 100)],
        ];
  }
  return [
    ["tip", (amount * rate) / 100],
    ["total", amount * (1 + rate / 100)],
    ["perPerson", (amount * (1 + rate / 100)) / people],
  ];
}
