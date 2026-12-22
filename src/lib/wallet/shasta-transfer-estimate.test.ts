import test from "node:test";
import assert from "node:assert/strict";
import { estimateShastaTrc20Transfer } from "./shasta-transfer-estimate";
import { privateKeyToTronAddress } from "./tron";

const validAddress = privateKeyToTronAddress(new Uint8Array(32).fill(1));
const input = {
  ownerAddress: validAddress,
  tokenContract: validAddress,
  recipient: validAddress,
  rawAmount: "1000000"
};

test("rejects invalid addresses before making a network request", async () => {
  await assert.rejects(() => estimateShastaTrc20Transfer({
    ownerAddress: "bad",
    tokenContract: "bad",
    recipient: "bad",
    rawAmount: "1"
  }), /sender wallet address/);
});

test("rejects malformed or out-of-range base-unit amounts", async () => {
  await assert.rejects(() => estimateShastaTrc20Transfer({ ...input, rawAmount: "0" }), /base-unit amount/);
  await assert.rejects(() => estimateShastaTrc20Transfer({ ...input, rawAmount: "1e8" }), /base-unit amount/);
});

test("uses estimateenergy when the Shasta node supports it", async () => {
  const originalFetch = globalThis.fetch;
  const paths: string[] = [];
  globalThis.fetch = (async (url: RequestInfo | URL) => {
    paths.push(String(url));
    return new Response(JSON.stringify({ result: { result: true }, energy_required: 24680 }), { status: 200 });
  }) as typeof fetch;
  try {
    const result = await estimateShastaTrc20Transfer(input);
    assert.equal(result.energyRequired, 24680);
    assert.equal(result.source, "estimateenergy");
    assert.equal(paths.length, 1);
    assert.match(paths[0], /wallet\/estimateenergy$/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("falls back to triggerconstantcontract when estimateenergy is unavailable", async () => {
  const originalFetch = globalThis.fetch;
  const paths: string[] = [];
  globalThis.fetch = (async (url: RequestInfo | URL) => {
    paths.push(String(url));
    if (String(url).endsWith("/wallet/estimateenergy")) {
      return new Response(JSON.stringify({ result: { result: false, message: "endpoint is not enabled" } }), { status: 200 });
    }
    return new Response(JSON.stringify({ result: { result: true }, energy_used: 13579 }), { status: 200 });
  }) as typeof fetch;
  try {
    const result = await estimateShastaTrc20Transfer(input);
    assert.equal(result.energyRequired, 13579);
    assert.equal(result.source, "triggerconstantcontract");
    assert.equal(paths.length, 2);
    assert.match(paths[1], /wallet\/triggerconstantcontract$/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("does not hide a contract execution failure behind the fallback", async () => {
  const originalFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = (async () => {
    calls += 1;
    return new Response(JSON.stringify({ result: { result: false, message: "REVERT: insufficient balance" } }), { status: 200 });
  }) as typeof fetch;
  try {
    await assert.rejects(() => estimateShastaTrc20Transfer(input), /insufficient balance/);
    assert.equal(calls, 1);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
