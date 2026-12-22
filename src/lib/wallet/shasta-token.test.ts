import test from "node:test";
import assert from "node:assert/strict";

function formatUnits(raw: bigint, decimals: number): string {
  if (raw < 0n || !Number.isInteger(decimals) || decimals < 0 || decimals > 30) throw new Error("Invalid token amount.");
  if (decimals === 0) return raw.toString();
  const digits = raw.toString().padStart(decimals + 1, "0");
  return `${digits.slice(0, -decimals)}.${digits.slice(-decimals)}`;
}

test("formats token base units without floating-point loss", () => {
  assert.equal(formatUnits(1234567n, 6), "1.234567");
  assert.equal(formatUnits(5n, 6), "0.000005");
  assert.equal(formatUnits(900n, 0), "900");
});

test("rejects invalid token decimal values", () => {
  assert.throws(() => formatUnits(1n, -1));
  assert.throws(() => formatUnits(1n, 31));
});
