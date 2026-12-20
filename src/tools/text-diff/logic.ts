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
  const right = rightText.split("\n");
  const n = left.length;
  const m = right.length;
  const max = n + m;
  const frontier = new Map<number, number>([[1, 0]]);
  const trace: Map<number, number>[] = [];

  for (let distance = 0; distance <= max; distance++) {
    trace.push(new Map(frontier));
    for (let diagonal = -distance; diagonal <= distance; diagonal += 2) {
      let x: number;
      if (
        diagonal === -distance ||
        (diagonal !== distance &&
          (frontier.get(diagonal - 1) ?? Number.NEGATIVE_INFINITY) <
            (frontier.get(diagonal + 1) ?? Number.NEGATIVE_INFINITY))
      ) {
        x = frontier.get(diagonal + 1) ?? 0;
      } else {
        x = (frontier.get(diagonal - 1) ?? 0) + 1;
      }

      let y = x - diagonal;
      while (x < n && y < m && left[x] === right[y]) {
        x++;
        y++;
      }
      frontier.set(diagonal, x);

      if (x >= n && y >= m) {
        const rows: DiffRow[] = [];
        let backX = n;
        let backY = m;

        for (let d = trace.length - 1; d >= 0; d--) {
          const previous = trace[d];
          const k = backX - backY;
          const previousK =
            k === -d ||
            (k !== d &&
              (previous.get(k - 1) ?? Number.NEGATIVE_INFINITY) <
                (previous.get(k + 1) ?? Number.NEGATIVE_INFINITY))
              ? k + 1
              : k - 1;
          const previousX = previous.get(previousK) ?? 0;
          const previousY = previousX - previousK;

          while (backX > previousX && backY > previousY) {
            rows.push({ kind: "same", text: left[backX - 1] });
            backX--;
            backY--;
          }

          if (d === 0) break;
          if (backX === previousX) {
            rows.push({ kind: "added", text: right[backY - 1] });
            backY--;
          } else {
            rows.push({ kind: "removed", text: left[backX - 1] });
            backX--;
          }
        }

        return rows.reverse();
      }
    }
  }

  return [];
}
