import test from "node:test";
import assert from "node:assert/strict";
import { decodeJwt } from "./logic.ts";

function base64Url(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

test("decodes JWT header and payload without treating the signature as verified", () => {
  const token = [
    base64Url('{"alg":"HS256","typ":"JWT"}'),
    base64Url('{"sub":"42","name":"Gökhan"}'),
    "signature",
  ].join(".");
  assert.deepEqual(decodeJwt(token), {
    header: { alg: "HS256", typ: "JWT" },
    payload: { sub: "42", name: "Gökhan" },
  });
});

test("rejects tokens with missing segments or invalid JSON", () => {
  assert.throws(() => decodeJwt("one.two"));
  assert.throws(() => decodeJwt("e30.e30"));
  assert.throws(() => decodeJwt("bm90LWpzb24.e30.signature"));
});
