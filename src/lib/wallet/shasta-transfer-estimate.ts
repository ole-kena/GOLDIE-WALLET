import { base58 } from "@scure/base";
import { isValidTronAddress } from "./tron";

const SHASTA_API = "https://api.shasta.trongrid.io";

type ShastaApiResponse = {
  result?: {
    result?: unknown;
    message?: unknown;
  };
  energy_required?: unknown;
  energy_used?: unknown;
  message?: unknown;
};

export type ShastaEnergyEstimate = {
  energyRequired: number;
  source: "estimateenergy" | "triggerconstantcontract";
  resultMessage: string;
};

function asApiResponse(value: unknown): ShastaApiResponse {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return {};
  return value as ShastaApiResponse;
}

function apiMessage(data: ShastaApiResponse): string {
  const nestedMessage = data.result?.message;
  return String(nestedMessage || data.message || "");
}

function addressParameter(address: string): string {
  if (!isValidTronAddress(address)) throw new Error("Invalid TRON address.");
  return Array.from(base58.decode(address).slice(1, 21), (byte) => byte.toString(16).padStart(2, "0")).join("").padStart(64, "0");
}

function isPositiveSafeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

async function postSimulation(path: string, body: Record<string, unknown>): Promise<{ response: Response; data: ShastaApiResponse }> {
  const response = await fetch(`${SHASTA_API}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(12_000)
  });
  let data: ShastaApiResponse = {};
  try {
    data = asApiResponse(await response.json() as unknown);
  } catch {
    // A missing or invalid JSON body is handled by the response checks below.
  }
  return { response, data };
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
  const body = {
    owner_address: input.ownerAddress,
    contract_address: input.tokenContract,
    function_selector: "transfer(address,uint256)",
    parameter: `${recipientWord}${amountWord}`,
    visible: true
  };

  const primary = await postSimulation("/wallet/estimateenergy", body);
  if (primary.response.ok && primary.data.result?.result === true && isPositiveSafeInteger(primary.data.energy_required)) {
    return {
      energyRequired: primary.data.energy_required,
      source: "estimateenergy",
      resultMessage: "Shasta estimateenergy simulation succeeded. This is not a broadcast or guarantee of success."
    };
  }

  // Public nodes may disable estimateenergy. Fall back only for endpoint/support failures,
  // not for a contract execution failure such as insufficient token balance.
  const primaryMessage = apiMessage(primary.data);
  const endpointUnavailable =
    [404, 405, 501].includes(primary.response.status) ||
    /not found|not supported|disabled|not enabled|unknown endpoint|method not allowed/i.test(primaryMessage);

  if (!primary.response.ok && !endpointUnavailable) {
    throw new Error(`Shasta energy estimation returned HTTP ${primary.response.status}.`);
  }
  if (primary.response.ok && primary.data.result?.result !== true && !endpointUnavailable) {
    throw new Error(primaryMessage || "Shasta could not simulate this transfer. Check the contract and sender token balance.");
  }

  const fallback = await postSimulation("/wallet/triggerconstantcontract", body);
  if (!fallback.response.ok) {
    throw new Error(`Shasta constant-call simulation returned HTTP ${fallback.response.status}.`);
  }
  if (fallback.data.result?.result !== true || !isPositiveSafeInteger(fallback.data.energy_used)) {
    const message = apiMessage(fallback.data);
    throw new Error(message || "Shasta could not simulate this transfer. Check the contract and sender token balance.");
  }

  return {
    energyRequired: fallback.data.energy_used,
    source: "triggerconstantcontract",
    resultMessage: "Shasta constant-call simulation succeeded. This is not a broadcast or guarantee of success."
  };
}
