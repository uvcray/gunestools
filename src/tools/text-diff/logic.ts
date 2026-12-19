export type DiffRow = { kind: "same" | "added" | "removed"; text: string };

/** Myers shortest-edit-script diff, preserving unchanged lines after insertions/deletions. */
export function diffLines(leftText: string, rightText: string): DiffRow[] {
  const left = leftText === "" ? [] : leftText.split("\n");
  const right = rightText === "" ? [] : rightText.split("\n");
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
