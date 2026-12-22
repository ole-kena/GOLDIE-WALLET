import { base58 } from "@scure/base";
import { isValidTronAddress } from "./tron";

const SHASTA_API = "https://api.shasta.trongrid.io";

type ConstantCall = { result?: { result?: boolean }; constant_result?: string[] };

function addressParameter(address: string): string {
  if (!isValidTronAddress(address)) throw new Error("Invalid TRON address.");
  const decoded = base58.decode(address);
  return Array.from(decoded.slice(1, 21), (byte) => byte.toString(16).padStart(2, "0")).join("").padStart(64, "0");
}

function decodeUint(value: string): bigint {
  if (!/^[0-9a-fA-F]{1,64}$/.test(value)) throw new Error("Token contract returned invalid numeric data.");
  return BigInt(`0x${value}`);
}

function decodeString(value: string): string {
  if (!/^(?:[0-9a-fA-F]{2})+$/.test(value)) throw new Error("Token contract returned invalid text data.");
  let textHex = value;
  if (value.length >= 128 && decodeUint(value.slice(0, 64)) === 32n) {
    const length = decodeUint(value.slice(64, 128));
    if (length > 256n || 128n + length * 2n > BigInt(value.length)) {
      throw new Error("Token contract returned invalid text length.");
    }
    textHex = value.slice(128, 128 + Number(length) * 2);
  }
  const bytes = textHex.match(/.{2}/g)?.map((part) => Number.parseInt(part, 16)) ?? [];
  return new TextDecoder().decode(new Uint8Array(bytes)).replace(/\0+$/g, "").trim();
}

async function callConstant(contractAddress: string, ownerAddress: string, selector: string, parameter = ""): Promise<string> {
  const response = await fetch(`${SHASTA_API}/wallet/triggerconstantcontract`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      owner_address: ownerAddress,
      contract_address: contractAddress,
      function_selector: selector,
      parameter,
      visible: true
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(12_000)
  });
  if (!response.ok) throw new Error(`Shasta API returned HTTP ${response.status}.`);
  const data = await response.json() as ConstantCall;
  if (data.result?.result !== true || !data.constant_result?.[0]) {
    throw new Error("Token contract call failed. Check the contract address and testnet account.");
  }
  return data.constant_result[0];
}

export function formatTokenUnits(raw: bigint, decimals: number): string {\n  if (raw < 0n || !Number.isInteger(decimals) || decimals < 0 || decimals > 30) throw new Error("Invalid token amount.");\n  if (decimals === 0) return raw.toString();\n  const digits = raw.toString().padStart(decimals + 1, "0");\n  return `${digits.slice(0, -decimals)}.${digits.slice(-decimals)}`;\n}\n\nexport type ShastaTokenBalance = {
  contractAddress: string;
  symbol: string;
  decimals: number;
  rawBalance: string;
  formattedBalance: string;
};

export async function getShastaTokenBalance(ownerAddress: string, contractAddress: string): Promise<ShastaTokenBalance> {
  if (!isValidTronAddress(ownerAddress)) throw new Error("Invalid wallet address.");
  if (!isValidTronAddress(contractAddress)) throw new Error("Invalid token contract address.");

  const parameter = addressParameter(ownerAddress);
  const [symbolData, decimalsData, balanceData] = await Promise.all([
    callConstant(contractAddress, ownerAddress, "symbol()"),
    callConstant(contractAddress, ownerAddress, "decimals()"),
    callConstant(contractAddress, ownerAddress, "balanceOf(address)", parameter)
  ]);

  const symbol = decodeString(symbolData);
  const decimalsValue = decodeUint(decimalsData);
  const rawBalance = decodeUint(balanceData);
  if (!symbol || decimalsValue > 30n) throw new Error("Token contract returned unsupported metadata.");
  const decimals = Number(decimalsValue);
  const digits = rawBalance.toString().padStart(decimals + 1, "0");
  const formattedBalance = decimals === 0
    ? digits
    : `${digits.slice(0, -decimals)}.${digits.slice(-decimals)}`.replace(/\.?(0+)$/, (match, zeros: string) => match.includes(".") ? "" : match);

  return { contractAddress, symbol, decimals, rawBalance: rawBalance.toString(), formattedBalance };
}
