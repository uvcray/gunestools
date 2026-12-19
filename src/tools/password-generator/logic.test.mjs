import test from "node:test";
import assert from "node:assert/strict";
import { generatePasswords } from "./logic.ts";

test("generates passwords with required character groups and requested length", () => {
  const groups = [
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
    "abcdefghijklmnopqrstuvwxyz",
    "0123456789",
    "!@#$%^&*",
  ];
  const [password] = generatePasswords(32, 1, groups, true);
  assert.equal(password.length, 32);
  assert.match(password, /[A-Z]/);
  assert.match(password, /[a-z]/);
  assert.match(password, /[2-9]/);
  assert.match(password, /[!@#$%^&*]/);
  assert.doesNotMatch(password, /[0O1lI]/);
});

test("clamps password length and count and rejects unusable groups", () => {
  assert.equal(generatePasswords(1, 0, ["abc"]).length, 1);
  assert.equal(generatePasswords(500, 101, ["abc"]).length, 100);
  assert.throws(() => generatePasswords(12, 1, [""]), /groups/);
});
