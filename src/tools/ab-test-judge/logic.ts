export type VariantInput = { visitors: number; conversions: number; revenue?: number };
export type AbTestInput = {
  control: VariantInput;
  treatment: VariantInput;
  plannedControlShare: number;
  relativeMde?: number;
  alpha?: number;
  power?: number;
};
export type AbTestResult = {
  controlRate: number;
  treatmentRate: number;
  absoluteLift: number;
  relativeLift: number | null;
  zScore: number;
  pValue: number;
  confidenceInterval: [number, number];
  srmChiSquare: number;
  srmPValue: number;
  srmDetected: boolean;
  requiredControl: number | null;
  requiredTreatment: number | null;
  earlyLook: boolean;
  controlRevenuePerVisitor: number | null;
  treatmentRevenuePerVisitor: number | null;
};
function validate(v: VariantInput, label: string) {
  if (!Number.isInteger(v.visitors) || v.visitors <= 0)
    throw Error(`${label}: visitors must be positive whole number`);
  if (!Number.isInteger(v.conversions) || v.conversions < 0 || v.conversions > v.visitors)
    throw Error(`${label}: conversions must be between zero and visitors`);
  if (v.revenue !== undefined && (!Number.isFinite(v.revenue) || v.revenue < 0))
    throw Error(`${label}: revenue must be non-negative`);
}
function erf(x: number) {
  const s = x < 0 ? -1 : 1,
    a = Math.abs(x),
    t = 1 / (1 + 0.3275911 * a);
  return (
    s *
    (1 -
      ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
        t *
        Math.exp(-a * a))
  );
}
const cdf = (z: number) => 0.5 * (1 + erf(z / Math.SQRT2));
function inv(p: number): number {
  const a = [
      -39.6968302866538, 220.946098424521, -275.928510446969, 138.357751867269, -30.6647980661472,
      2.50662827745924,
    ],
    b = [
      -54.4760987982241, 161.585836858041, -155.698979859887, 66.8013118877197, -13.2806815528857,
    ],
    c = [
      -0.00778489400243029, -0.322396458041136, -2.40075827716184, -2.54973253934373,
      4.37466414146497, 2.93816398269878,
    ],
    d = [0.00778469570904146, 0.32246712907004, 2.445134137143, 3.75440866190742];
  if (p <= 0 || p >= 1) throw Error("Invalid probability");
  if (p < 0.02425) {
    const q = Math.sqrt(-2 * Math.log(p));
    return (
      (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1)
    );
  }
  if (p > 0.97575) return -inv(1 - p);
  const q = p - 0.5,
    r = q * q;
  return (
    ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) /
    (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1)
  );
}
function sampleSize(p: number, mde: number, alpha: number, power: number, ratio: number) {
  if (p <= 0 || p >= 1 || p * (1 + mde) >= 1) return null;
  const p2 = p * (1 + mde),
    pooled = (p + p2) / 2,
    za = inv(1 - alpha / 2),
    zp = inv(power),
    delta = p2 - p;
  return Math.ceil(
    (za * Math.sqrt(pooled * (1 - pooled) * (1 + 1 / ratio)) +
      zp * Math.sqrt(p * (1 - p) + (p2 * (1 - p2)) / ratio)) **
      2 /
      delta ** 2,
  );
}
export function judgeAbTest(input: AbTestInput): AbTestResult {
  validate(input.control, "Control");
  validate(input.treatment, "Treatment");
  const share = input.plannedControlShare;
  if (!Number.isFinite(share) || share <= 0 || share >= 1)
    throw Error("Invalid planned control share");
  const alpha = input.alpha ?? 0.05,
    power = input.power ?? 0.8,
    mde = input.relativeMde ?? 0.1;
  if (!(alpha > 0 && alpha < 1) || !(power > 0.5 && power < 1) || !(mde > 0 && mde < 1))
    throw Error("Invalid alpha, power, or MDE");
  const c = input.control,
    t = input.treatment,
    cr = c.conversions / c.visitors,
    tr = t.conversions / t.visitors,
    lift = tr - cr;
  const pooled = (c.conversions + t.conversions) / (c.visitors + t.visitors),
    se = Math.sqrt(pooled * (1 - pooled) * (1 / c.visitors + 1 / t.visitors)),
    z = se ? lift / se : 0;
  const ciSe = Math.sqrt((cr * (1 - cr)) / c.visitors + (tr * (1 - tr)) / t.visitors),
    zc = inv(1 - alpha / 2),
    total = c.visitors + t.visitors,
    ec = total * share,
    et = total * (1 - share);
  const chi = (c.visitors - ec) ** 2 / ec + (t.visitors - et) ** 2 / et,
    srmP = Math.max(0, Math.min(1, 1 - erf(Math.sqrt(chi / 2)))),
    ratio = (1 - share) / share;
  const needC = sampleSize(cr, mde, alpha, power, ratio),
    needT = needC === null ? null : Math.ceil(needC * ratio);
  return {
    controlRate: cr,
    treatmentRate: tr,
    absoluteLift: lift,
    relativeLift: cr ? lift / cr : null,
    zScore: z,
    pValue: Math.max(0, Math.min(1, 2 * (1 - cdf(Math.abs(z))))),
    confidenceInterval: [lift - zc * ciSe, lift + zc * ciSe],
    srmChiSquare: chi,
    srmPValue: srmP,
    srmDetected: srmP < 0.001,
    requiredControl: needC,
    requiredTreatment: needT,
    earlyLook: needC !== null && (c.visitors < needC || t.visitors < needT!),
    controlRevenuePerVisitor: c.revenue === undefined ? null : c.revenue / c.visitors,
    treatmentRevenuePerVisitor: t.revenue === undefined ? null : t.revenue / t.visitors,
  };
}
