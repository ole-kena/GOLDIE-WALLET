import test from "node:test";
import assert from "node:assert/strict";
import { formatTokenUnits } from "./shasta-token";

test("formats token base units without floating-point loss", () => {
  assert.equal(formatTokenUnits(1234567n, 6), "1.234567");
  assert.equal(formatTokenUnits(5n, 6), "0.000005");
  assert.equal(formatTokenUnits(900n, 0), "900");
});

test("rejects invalid token decimal values", () => {
  assert.throws(() => formatTokenUnits(1n, -1));
  assert.throws(() => formatTokenUnits(1n, 31));
});
