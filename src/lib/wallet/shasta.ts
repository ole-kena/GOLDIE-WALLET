import { isValidTronAddress } from "./tron";

const SHASTA_API = "https://api.shasta.trongrid.io";

export type ShastaAccount = {
  address: string;
  exists: boolean;
  balanceSun: number;
};

export async function getShastaAccount(address: string): Promise<ShastaAccount> {
  if (!isValidTronAddress(address)) throw new Error("Invalid TRON address.");

  const response = await fetch(`${SHASTA_API}/wallet/getaccount`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ address, visible: true }),
    cache: "no-store",
    signal: AbortSignal.timeout(12_000)
  });

  if (!response.ok) throw new Error(`Shasta API returned HTTP ${response.status}.`);

  const data: unknown = await response.json();
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Shasta returned an unexpected response.");
  }

  const account = data as { address?: unknown; balance?: unknown };
  if (account.balance !== undefined && typeof account.balance !== "number") {
    throw new Error("Shasta returned an invalid balance.");
  }

  return {
    address,
    exists: typeof account.address === "string" && account.address.length > 0,
    balanceSun: typeof account.balance === "number" ? account.balance : 0
  };
}

export function sunToTrx(sun: number): string {
  if (!Number.isSafeInteger(sun) || sun < 0) throw new Error("Invalid SUN balance.");
  return (sun / 1_000_000).toFixed(6);
}
