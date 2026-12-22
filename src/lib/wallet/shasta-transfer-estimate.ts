import { base58 } from "@scure/base";
import { isValidTronAddress } from "./tron";

const SHASTA_API = "https://api.shasta.trongrid.io";

export type ShastaEnergyEstimate = {
  energyRequired: number;
  resultMessage: string;
};

function addressParameter(address: string): string {
  if (!isValidTronAddress(address)) throw new Error("Invalid TRON address.");
  return Array.from(base58.decode(address).slice(1, 21), (byte) => byte.toString(16).padStart(2, "0")).join("").padStart(64, "0");
}

export async function estimateShastaTrc20Transfer(input: {
  ownerAddress: string;
  tokenContract: string;
  recipient: string;
  rawAmount: string;
}): Promise<ShastaEnergyEstimate> {
  if (!isValidTronAddress(input.ownerAddress)) throw new Error("Invalid sender wallet address.");
  if (!isValidTronAddress(input.tokenContract)) throw new Error("Invalid token contract address.");
  if (!isValidTronAddress(input.recipient)) throw new Error("Invalid recipient TRON address.");
  if (!/^[1-9][0-9]*$/.test(input.rawAmount) || BigInt(input.rawAmount) >= (BigInt("1") << BigInt("256"))) {
    throw new Error("Invalid token base-unit amount.");
  }

  const recipientWord = addressParameter(input.recipient);
  const amountWord = BigInt(input.rawAmount).toString(16).padStart(64, "0");
  const response = await fetch(`${SHASTA_API}/wallet/estimateenergy`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      owner_address: input.ownerAddress,
      contract_address: input.tokenContract,
      function_selector: "transfer(address,uint256)",
      parameter: `${recipientWord}${amountWord}`,
      visible: true
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(12_000)
  });
  if (!response.ok) throw new Error(`Shasta energy estimation returned HTTP ${response.status}.`);
  const data = await response.json() as { result?: { result?: boolean; message?: string }; energy_required?: number; message?: string };
  if (data.result?.result !== true || !Number.isSafeInteger(data.energy_required) || (data.energy_required ?? 0) <= 0) {
    throw new Error(data.result?.message || data.message || "Shasta could not estimate this transfer. The contract may be unavailable or not support estimation.");
  }
  return { energyRequired: data.energy_required as number, resultMessage: "Shasta estimated the contract execution. This is not a broadcast or guarantee of success." };
}
