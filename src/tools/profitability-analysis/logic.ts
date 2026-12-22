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
  for (const key of ["vatRate", "commissionRat¨¹ÁÉ•Ù¥½ÕÍÙÈ°€‰ÁÉ•Ù¥½ÕÍÙÈˆ¤ì(€™¥¹¥Ñ•9½¹9•…Ñ¥Ù”¡¥¹ÁÕĞ¹ÁÉ•Ù¥½ÕÍU¹¥Ñ½¹ÑÉ¥‰ÕÑ¥½¸°€‰ÁÉ•Ù¥½ÕÍU¹¥Ñ½¹ÑÉ¥‰ÕÑ¥½¸ˆ¤ì(€¥˜€ …9Õµ‰•È¹¥Í¥¹¥Ñ”¡¥¹ÁÕĞ¹¹•İU¹¥Ñ½¹ÑÉ¥‰ÕÑ¥½¸¤¤(€€€Ñ¡É½Ü¹•ÜÉÉ½È ‰¹•İU¹¥Ñ½¹ÑÉ¥‰ÕÑ¥½¸µÕÍĞ‰”™¥¹¥Ñ”ˆ¤ì(€¥˜€¡¥¹ÁÕĞ¹¹•İU¹¥Ñ½¹ÑÉ¥‰ÕÑ¥½¸€ğô€À¤É•ÑÕÉ¸ìÉ•…¡…‰±”è™…±Í”…Ì½¹ÍĞ°É•ÅÕ¥É•‘ÙÈè¹Õ±°ôì(€É•ÑÕÉ¸ì(€€€É•…¡…‰±”èÑÉÕ”…Ì½¹ÍĞ°(€€€É•ÅÕ¥É•‘ÙÈè€¡¥¹ÁÕĞ¹ÁÉ•Ù¥½ÕÍÙÈ€¨¥¹ÁÕĞ¹ÁÉ•Ù¥½ÕÍU¹¥Ñ½¹ÑÉ¥‰ÕÑ¥½¸¤€¼¥¹ÁÕĞ¹¹•İU¹¥Ñ½¹ÑÉ¥‰ÕÑ¥½¸°(€ôì)ô(