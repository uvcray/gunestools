import test from "node:test";
import assert from "node:assert/strict";
import { exportAnalysisRows, mapAnalysisColumns, parseAnalysisCsv } from "./logic.ts";

test("parses CSV headers and rows using the shared CSV parser", () => {
  assert.deepEqual(parseAnalysisCsv("channel,sessions\nSearch,120\nEmail,80"), {
    headers: ["channel", "sessions"],
    rows: [
      ["Search", "120"],
      ["Email", "80"],
    ],
  });
});

test("maps selected analysis fields to source columns", () => {
  assert.deepEqual(
    mapAnalysisColumns(["channel", "sessions", "orders"], {
      dimension: "channel",
      visits: "sessions",
    }),
    { dimension: 0, visits: 1 },
  );
});

test("rejects missing or duplicate CSV headers", () => {
  assert.throws(() => parseAnalysisCsv("channel,,orders\nSearch,1,2"), /empty/);
  assert.throws(() => parseAnalysisCsv("channel,channel\nSearch,Email"), /unique/);
});

test("exports only mapped columns with stable field names", () => {
  assert.equal(
    exportAnalysisRows(["channel", "sessions", "orders"], [["Search", "120", "12"]], {
      segment: "channel",
      visits: "sessions",
    }),
    "segment,visits\r\nSearch,120",
  );
});
