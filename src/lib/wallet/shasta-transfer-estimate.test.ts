import test from "node:test";
import assert from "node:assert/strict";
import { estimateShastaTrc20Transfer } from "./shasta-transfer-estimate";
import { privateKeyToTronAddress } from "./tron";

test("rejects invalid addresses before making a network request", async () => {
  await assert.rejects(() => estimateShastaTrc20Transfer({
    ownerAddress: "bad",
    tokenContract: "bad",
    recipient: "bad",
    rawAmount: "1"
  }), /sender wallet address/);
});

test("rejects malformed or out-of-range base-unit amounts", async () => {
  const validAddress = privateKeyToTronAddress(new Uint8Array(32).fill(1));
  await assert.rejects(() => estimateShastaTrc20Transfer({
    ownerAddress: validAddress,
    tokenContract: validAddress,
    recipient: validAddress,
    rawAmount: "0"
  }), /base-unit amount/);
  await assert.rejects(() => estimateShastaTrc20Transfer({
    ownerAddress: validAddress,
    tokenContract: validAddress,
    recipient: validAddress,
    rawAmount: "1e8"
  }), /base-unit amount/);
});
