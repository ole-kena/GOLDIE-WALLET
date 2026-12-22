import test from "node:test";
import assert from "node:assert/strict";
import { parseTokenAmount } from "./transfer-preview";

test("parses token amounts exactly without floating-point conversion", () => {
  assert.equal(parseTokenAmount("1.234567", 6).toString(), "1234567");
  assert.equal(parseTokenAmount("0.000001", 6).toString(), "1");
  assert.equal(parseTokenAmount("12", 6).toString(), "12000000");
  assert.equal(parseTokenAmount("9", 0).toString(), "9");
});

test("rejects zero, negative, malformed, and over-precision amounts", () => {
  for (const amount of ["0", "0.000000", "-1", "1e3", "1,000", ".5", "01"]) {
    assert.throws(() => parseTokenAmount(amount, 6));
  }
  assert.throws(() => parseTokenAmount("1.0000001", 6));
});

test("rejects unsupported decimals and values outside uint256", () => {
  assert.throws(() => parseTokenAmount("1", 31));
  assert.throws(() => parseTokenAmount("1", -1));
  assert.throws(() => parseTokenAmount("1".repeat(80), 0));
});
