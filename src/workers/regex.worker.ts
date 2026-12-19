import { matchRegex } from "../tools/regex-tester/logic.ts";

type RegexRequest = { pattern: string; flags: string; text: string };
type RegexResponse = { matches: ReturnType<typeof matchRegex> } | { error: true };

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<RegexRequest>) => void) | null;
  postMessage: (message: RegexResponse) => void;
};

scope.onmessage = (event) => {
  const { pattern, flags, text } = event.data;
  try {
    scope.postMessage({ matches: matchRegex(pattern, flags, text) });
  } catch {
    scope.postMessage({ error: true });
  }
};
