const symbols = "!@#$%^&*()-_=+[]{};:,.?";
const ambiguous = new Set("0O1lI");

function randomInt(max: number) {
  if (max <= 0) throw new Error("range");
  const range = 0x100000000;
  const limit = Math.floor(range / max) * max;
  const data = new Uint32Array(1);
  let value: number;
  do {
    crypto.getRandomValues(data);
    value = data[0];
  } while (value >= limit);
  return value % max;
}

function secureShuffle<T>(items: T[]) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export function generatePasswords(
  length: number,
  count: number,
  groups: string[],
  excludeAmbiguous = true,
): string[] {
  const selectedGroups = excludeAmbiguous
    ? groups.map((group) => [...group].filter((character) => !ambiguous.has(character)).join(""))
    : groups;
  if (!selectedGroups.length || selectedGroups.some((group) => !group.length)) {
    throw new Error("groups");
  }
  const characters = selectedGroups.join("");
  const safeLength = Math.max(selectedGroups.length, Math.min(128, length));
  const safeCount = Math.max(1, Math.min(100, count));
  return Array.from({ length: safeCount }, () => {
    const result = selectedGroups.map((group) => group[randomInt(group.length)]);
    while (result.length < safeLength) result.push(characters[randomInt(characters.length)]);
    return secureShuffle(result).join("");
  });
}
