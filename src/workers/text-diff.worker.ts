import { diffLines, validateDiffInput } from "../tools/text-diff/logic.ts";

type DiffRequest = { id: number; leftText: string; rightText: string };
type DiffResponse =
  | { id: number; rows: ReturnType<typeof diffLines> }
  | { id: number; error: true };

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<DiffRequest>) => void) | null;
  postMessage: (message: DiffResponse) => void;
};

scope.onmessage = (event) => {
  const { id, leftText, rightText } = event.data;
  try {
    if (!validateDiffInput(leftText, rightText).ok) {
      scope.postMessage({ id, error: true });
      return;
    }
    scope.postMessage({ id, rows: diffLines(leftText, rightText) });
  } catch {
    scope.postMessage({ id, error: true });
  }
};
