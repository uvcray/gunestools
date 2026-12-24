export type ProfitabilityInput = {
  grossRevenue: number;
  productCost: number;
  adSpend: number;
  sessions: number;
  orders: number;
  canceledOrders: number;
  returnedOrders: number;
  canceledAndReturnedOrders: number;
  vatRate: number;
  commissionRate: number;
  discountRate: number;
  paymentRate: number;
};

export type BreakEvenInput = {
  previousCvr: number;
  previousUnitContribution: number;
  newUnitContribution: number;
};

function finiteNonNegative(value: number, name: string) {
  if (!Number.isFinite(value) || value < 0)
    throw new Error(`${name} must be a finite non-negative number`);
}

function rate(value: number, name: string) {
  finiteNonNegative(value, name);
  if (value > 1) throw new Error(`${name} must not exceed 1`);
}

export function calculateProfitability(input: ProfitabilityInput) {
  for (const key of [
    "grossRevenue",
    "productCost",
    "adSpend",
    "sessions",
    "orders",
    "canceledOrders",
    "returnedOrders",
    "canceledAndReturnedOrders",
  ] as const) {
    finiteNonNegative(input[key], key);
  }
  for (const key of ["vatRate", "commissionRate", "discountRate", "paymentRate"] as const)
    rate(input[key], key);
  if (
    !Number.isInteger(input.sessions) ||
    !Number.isInteger(input.orders) ||
    !Number.isInteger(input.canceledOrders) ||
    !Number.isInteger(input.returnedOrders) ||
    !Number.isInteger(input.canceledAndReturnedOrders)
  ) {
    throw new Error("Order and session counts must be whole numbers");
  }
  if (input.sessions <= 0 || input.orders > input.sessions)
    throw new Error("Sessions must be positive and orders cannot exceed sessions");
  if (
    input.canceledOrders > input.orders ||
    input.returnedOrders > input.orders ||
    input.canceledAndReturnedOrders > Math.min(input.canceledOrders, input.returnedOrders)
  ) {
    throw new Error("Cancellation, return, and overlap counts are inconsistent");
  }
  if (input.discountRate >= 1 || input.vatRate >= 1)
    throw new Error("VAT and discount rates must be below 100%");
  const discountAmount = input.grossRevenue * input.discountRate;
  const collectedGrossRevenue = input.grossRevenue - discountAmount;
  const revenueExVat = collectedGrossRevenue / (1 + input.vatRate);
  const commissionCost = collectedGrossRevenue * input.commissionRate;
  const paymentCost = collectedGrossRevenue * input.paymentRate;
  const contributionBeforeAds = revenueExVat - input.productCost - commissionCost - paymentCost;
  const poas = input.adSpend === 0 ? null : contributionBeforeAds / input.adSpend;
  const netOrders =
    input.orders - input.canceledOrders - input.returnedOrders + input.canceledAndReturnedOrders;
  return {
    discountAmount,
    collectedGrossRevenue,
    revenueExVat,
    commissionCost,
    paymentCost,
    contributionBeforeAds,
    poas,
    breakEvenPoas: 1,
    netOrders,
    netCvr: netOrders / input.sessions,
  };
}

export function calculateBreakEvenCvr(input: BreakEvenInput) {
  rate(input.previousCvr, "previousCvr");
  finiteNonNegative(input.previousUnitContribution, "previousUnitContribution");
  if (!Number.isFinite(input.newUnitContribution))
    throw new Error("newUnitContribution must be finite");
  if (input.newUnitContribution <= 0) return { reachable: false as const, requiredCvr: null };
  const requiredCvr =
    (input.previousCvr * input.previousUnitContribution) / input.newUnitContribution;
  if (!Number.isFinite(requiredCvr) || requiredCvr > 1) {
    return { reachable: false as const, requiredCvr: null };
  }
  return {
    reachable: true as const,
    requiredCvr,
  };
}
