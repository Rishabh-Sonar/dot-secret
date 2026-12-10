import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const sandbox = {};
runInNewContext(readFileSync(new URL("../src/codec.js", import.meta.url), "utf8"), sandbox);
const { decodeDots, encodeText } = sandbox.DotSecretCodec;

test("A, B and Z use exactly 1, 2 and 26 dots", () => {
  assert.equal(encodeText("A"), ".");
  assert.equal(encodeText("B"), "..");
  assert.equal(encodeText("Z"), ".".repeat(26));
});
test("HI and HI BRO match the updated mapping", () => {
  assert.equal(encodeText("HI"), "........ .........");
  assert.equal(encodeText("HI BRO"), "........ ......... / .. .................. ...............");
});
test("HELLO WORLD uses a slash between words", () => {
  assert.equal(encodeText("HELLO WORLD"), "........ ..... ............ ............ ............... / ....................... ............... .................. ............ ....");
});
test("single and multiple words decode with slash separators", () => {
  assert.equal(decodeDots("........ ........."), "HI");
  assert.equal(decodeDots("........ ......... / .. .................. ..............."), "HI BRO");
});
test("leading, trailing and repeated whitespace normalize to one word boundary", () => {
  assert.equal(encodeText("  HI   BRO  "), "........ ......... / .. .................. ...............");
  assert.equal(decodeDots("   ........   .........   /   ..  .................. ...............   "), "HI BRO");
});
test("lowercase, digits, punctuation and Unicode round trip reversibly", () => {
  const input = "Hi, Zoe! 42 — café 😀";
  assert.equal(decodeDots(encodeText(input)), input);
});
test("empty input stays empty", () => {
  assert.equal(encodeText(""), "");
  assert.equal(decodeDots(""), "");
});
test("invalid tokens, 27-dot tokens and misplaced slashes are rejected", () => {
  for (const code of ["...x", ".".repeat(27), "/ ...", "... /", "... // ..."]) assert.throws(() => decodeDots(code));
});
test("long messages round trip", () => {
  const input = "DOT SECRET ".repeat(1000).trim();
  assert.equal(decodeDots(encodeText(input)), input);
});
