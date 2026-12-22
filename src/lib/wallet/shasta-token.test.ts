import test from "node:test";
import assert from "node:assert/strict";
import { formatTokenUnits } from "./shasta-token";

test("formats token base units without floating-point loss", () => {
  assert.equal(formatTokenUnits(BigInt("1234567"), 6), "1.234567");
  assert.equal(formatTokenUnits(BigInt("5"), 6), "0.000005");
  assert.equal(formatTokenUnits(BigInt("900"), 0), "900");
});

test("rejects invalid token decimal values", () => {
  assert.throws(() => formatTokenUnits(BigInt("1"), -1));
  assert.throws(() => formatTokenUnits(BigInt("1"), 31));
});
