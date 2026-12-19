import test from "node:test";
import assert from "node:assert/strict";
import { csvToJson, encodeCsv, jsonToCsv, parseCsv } from "./logic.ts";

test("detects semicolon delimiters and strips a UTF-8 BOM", () => {
  assert.deepEqual(csvToJson("\uFEFFname;city\r\nAda;Istanbul"), [
    { name: "Ada", city: "Istanbul" },
  ]);
});

test("parses quoted delimiters, escaped quotes and embedded newlines", () => {
  assert.deepEqual(parseCsv('name,note\r\nAda,"hello, \"\"world\"\"\nagain"'), [
    ["name", "note"],
    ["Ada", 'hello, "world"\nagain'],
  ]);
});

test("rejects duplicate headers instead of overwriting values", () => {
  assert.throws(() => csvToJson("name,name\nAda,Grace"), /Duplicate CSV headers/);
});

test("neutralizes spreadsheet formulas in exported CSV cells", () => {
  const output = jsonToCsv('[{"a":"=1+1","b":"+SUM(A1:A2)","c":"-2","d":"@name","e":"safe"}]', ",");
  assert.equal(output, "a,b,c,d,e\r\n'=1+1,'+SUM(A1:A2),'-2,'@name,safe");
});

test("quotes fields containing separators, quotes and line breaks", () => {
  assert.equal(
    encodeCsv([["a", "b,c", 'say "hi"', "two\nlines"]], ","),
    'a,"b,c","say ""hi""","two\nlines"',
  );
});

test("rejects malformed quote placement instead of silently accepting it", () => {
  assert.throws(() => parseCsv('name,note\nAda,hello"world'), /Unexpected quote/);
  assert.throws(() => parseCsv('name,note\nAda,"hello"x'), /Unexpected character/);
});

test("rejects CSV input above the parser safety limit", () => {
  assert.throws(() => parseCsv("x".repeat(5 * 1024 * 1024 + 1)), /too large/);
});

test("rejects JSON arrays and objects above the converter limits", () => {
  assert.throws(
    () => jsonToCsv(JSON.stringify(Array.from({ length: 100001 }, () => ({ a: 1 }))), ","),
    /row limit/,
  );
  assert.throws(
    () =>
      jsonToCsv(
        JSON.stringify([Object.fromEntries(Array.from({ length: 1001 }, (_, i) => ["c" + i, i]))]),
        ",",
      ),
    /too many columns/,
  );
});

test("detects delimiters after a quoted multiline header", () => {
  assert.deepEqual(parseCsv('"name\nalias";city\nAda;Istanbul'), [
    ["name\nalias", "city"],
    ["Ada", "Istanbul"],
  ]);
});
