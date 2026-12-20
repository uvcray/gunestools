export type DiffRow = { kind: "same" | "added" | "removed"; text: string };

export const MAX_DIFF_TOTAL_CHARS = 200_000;
export const MAX_DIFF_LINES_PER_INPUT = 1_000;

export type DiffValidation =
  | { ok: true }
  | { ok: false; reason: "too-many-characters" | "too-many-lines" };

function countLines(text: string): number {
  if (text === "") return 0;
  let lines = 1;
  for (let index = 0; index < text.length; index++) {
    if (text.charCodeAt(index) === 10) lines++;
  }
  return lines;
}

export function validateDiffInput(leftText: string, rightText: string): DiffValidation {
  if (leftText.length + rightText.length > MAX_DIFF_TOTAL_CHARS) {
    return { ok: false, reason: "too-many-characters" };
  }
  if (
    countLines(leftText) > MAX_DIFF_LINES_PER_INPUT ||
    countLines(rightText) > MAX_DIFF_LINES_PER_INPUT
  ) {
    return { ok: false, reason: "too-many-lines" };
  }
  return { ok: true };
}

/** Myers shortest-edit-script diff, preserving unchanged lines after insertions/deletions. */
export function diffLines(leftText: string, rightText: string): DiffRow[] {
  if (leftText === rightText) {
    return leftText === "" ? [] : leftText.split("\n").map((text) => ({ kind: "same", text }));
  }
  if (leftText === "") {
    return rightText.split("\n").map((text) => ({ kind: "added", text }));
  }
  if (rightText === "") {
    return leftText.split("\n").map((text) => ({ kind: "removed", text }));
  }
  const left = leftText.split("\n");
  const right = rightText.spl¶»§q«^