export type CvrSegmentInput = { segment: string; sessions: number; orders: number };
export type CvrEffectRow = {
  segment: string;
  previousShare: number;
  currentShare: number;
  previousCvr: number;
  currentCvr: number;
  mixEffect: number;
  performanceEffect: number;
};
export type CvrDecomposition = {
  previousCvr: number;
  currentCvr: number;
  change: number;
  mixEffect: number;
  performanceEffect: number;
  rows: CvrEffectRow[];
};

function validatePeriod(rows: CvrSegmentInput[], label: string) {
  if (!rows.length) throw new Error(`${label}: at least one segment is required`);
  const seen = new Set<string>();
  for (const row of rows) {
    const name = row.segment.trim();
    if (!name) throw new Error(`${label}: segment name is required`);
    const key = name.toLowerCase();
    if (seen.has(key)) throw new Error(`${label}: segment names must be unique`);
    seen.add(key);
    if (!Number.isInteger(row.sessions) || row.sessions <= 0)
      throw new Error(`${label}: sessions must be a positive whole number`);
    if (!Number.isInteger(row.orders) || row.orders < 0 || row.orders > row.sessions)
      throw new Error(`${label}: orders must be a whole number between zero and sessions`);
  }
}

export function decomposeCvrChange(
  previous: CvrSegmentInput[],
  current: CvrSegmentInput[],
): CvrDecomposition {
  validatePeriod(previous, "Previous period");
  validatePeriod(current, "Current period");
  const totalPreviousSessions = previous.reduce((sum, row) => sum + row.sessions, 0);
  const totalCurrentSessions = current.reduce((sum, row) => sum + row.sessions, 0);
  const previousCvr = previous.reduce((sum, row) => sum + row.orders, 0) / totalPreviousSessions;
  const currentCvr = current.reduce((sum, row) => sum + row.orders, 0) / totalCurrentSessions;
  const previousByName = new Map(previous.map((row) => [row.segment.trim().toLowerCase(), row]));
  const currentByName = new Map(current.map((row) => [row.segment.trim().toLowerCase(), row]));
  const namesByKey = new Map<string, string>();
  for (const row of [...previous, ...current]) {
    const trimmed = row.segment.trim();
    const key = trimmed.toLowerCase();
    if (!namesByKey.has(key)) namesByKey.set(key, trimmed);
  }
  const rows = [...namesByKey.entries()].map(([key, segment]) => {
    const before = previousByName.get(key);
    const after = currentByName.get(key);
    const previousShare = before ? before.sessions / totalPreviousSessions : 0;
    const currentShare = after ? after.sessions / totalCurrentSessions : 0;
    const previousSegmentCvr = before ? before.orders / before.sessions : previousCvr;
    const currentSegmentCvr = after ? after.orders / after.sessions : previousSegmentCvr;
    return {
      segment,
      previousShare,
      currentShare,
      previousCvr: previousSegmentCvr,
      currentCvr: after ? currentSegmentCvr : previousSegmentCvr,
      mixEffect: (currentShare - previousShare) * (previousSegmentCvr - previousCvr),
      performanceEffect: after ? currentShare * (currentSegmentCvr - previousSegmentCvr) : 0,
    };
  });
  const mixEffect = rows.reduce((sum, row) => sum + row.mixEffect, 0);
  const performanceEffect = rows.reduce((sum, row) => sum + row.performanceEffect, 0);
  return {
    previousCvr,
    currentCvr,
    change: currentCvr - previousCvr,
    mixEffect,
    performanceEffect,
    rows,
  };
}
