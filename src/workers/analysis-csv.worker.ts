import { parseAnalysisCsv } from "@/tools/analysis/logic";

type Request = { id: number; source: string };
type Response =
  | { id: number; ok: true; headers: string[]; rows: string[][] }
  | { id: number; ok: false; error: "invalid-csv" };

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<Request>) => void) | null;
  postMessage: (message: Response) => void;
};

scope.onmessage = (event) => {
  const { id, source } = event.data;
  try {
    const parsed = parseAnalysisCsv(source);
    scope.postMessage({ id, ok: true, ...parsed });
  } catch {
    scope.postMessage({ id, ok: false, error: "invalid-csv" });
  }
};
