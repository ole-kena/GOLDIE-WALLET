import { base58 } from "@scure/base";
import { isValidTronAddress } from "./tron";

const UINT256_MAX = (BigInt("1") << BigInt("256")) - BigInt("1");

export type Trc20TransferPreview = {
  network: "TRON SHASTA TESTNET";
  tokenSymbol: string;
  tokenContract: string;
  recipient: string;
  displayAmount: string;
  rawAmount: string;
  decimals: number;
  functionSelector: "a9059cbb";
  calldata: string;
  broadcastEnabled: false;
};

export function parseTokenAmount(amount: string, decimals: number): bigint {
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 30) {
    throw new Error("Unsupported token decimals.");
  }
  const value = amount.trim();
  if (!/^(?:0|[1-9]\d*)(?:\.\d+)?$/.test(value)) {
    throw new Error("Enter a valid positive token amount.");
  }
  const [whole, fraction = ""] = value.split(".");
  if (fraction.length > decimals) {
    throw new Error(`This token supports up to ${decimals} decimal places.`);
  }
  const combined = `${whole}${fraction.padEnd(decimals, "0")}`;
  const raw = BigInt(combined || "0");
  if (raw <= BigInt("0") || raw > UINT256_MAX) {
    throw new Error("Token amount is outside the supported range.");
  }
  return raw;
}

export function buildTrc20TransferPreview(input: {
  tokenContract: string;
  tokenSymbol: string;
  decimals: number;
  recipient: string;
  amount: string;
}): Trc20TransferPreview {
  if (!isValidTronAddress(input.tokenContract)) {
    throw new Error("Invalid token contract address.");
  }
  if (!isValidTronAddress(input.recipient)) {
    throw new Error("Invalid recipient TRON address.");
  }
  const rawAmount = parseTokenAmount(input.amount, input.decimals);
  const recipientBytes = base58.decode(input.recipient).slice(1, 21);
  const recipientWord = Array.from(recipientBytes, (byte) => byte.toString(16).padStart(2, "0")).join("").padStart(64, "0");
  const amountWord = rawAmount.toString(16).padStart(64, "0");
  return {
    network: "TRON SHASTA TESTNET",
    tokenSymbol: input.tokenSymbol,
    tokenContract: input.tokenContract,
    recipient: input.recipient,
    displayAmount: input.amount.trim(),
    rawAmount: rawAmount.toString(),
    decimals: input.decimals,
    functionSelector: "a9059cbb",
    calldata: `a9059cbb${recipientWord}${amountWord}`,
    broadcastEnabled: false
  };
}
