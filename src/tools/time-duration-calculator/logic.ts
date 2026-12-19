function parseTime(value: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours <= 23 && minutes <= 59 ? hours * 60 + minutes : null;
}

export function timeDuration(start: string, end: string) {
  const from = parseTime(start);
  const to = parseTime(end);
  if (from === null || to === null) return null;
  let duration = to - from;
  if (duration < 0) duration += 1_440;
  return { hours: Math.floor(duration / 60), minutes: duration % 60 };
}
