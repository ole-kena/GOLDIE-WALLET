import test from "node:test";
import assert from "node:assert/strict";
import { sunToTrx } from "./shasta";

test("converts SUN to TRX with six decimal places", () => {
  assert.equal(sunToTrx(1_000_000), "1.000000");
  assert.equal(sunToTrx(125_500), "0.125500");
  assert.equal(sunToTrx(0), "0.000000");
});

test("rejects invalid SUN balances", () => {
  assert.throws(() => sunToTrx(-1));
  assert.throws(() => sunToTrx(1.5));
});
