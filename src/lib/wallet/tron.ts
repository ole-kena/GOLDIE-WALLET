import { secp256k1 } from "@noble/curves/secp256k1";
import { sha256 } from "@noble/hashes/sha256";
import { keccak_256 } from "@noble/hashes/sha3";
import { base58 } from "@scure/base";
import { HDKey } from "@scure/bip32";
import { generateMnemonic, mnemonicToSeed, validateMnemonic } from "@scure/bip39";
import { wordlist } from "@scure/bip39/wordlists/english";

export const TRON_DERIVATION_PATH = "m/44'/195'/0'/0/0";
export const TRON_ADDRESS_PREFIX = 0x41;

export type GeneratedWallet = {
  mnemonic: string;
  address: string;
  privateKey: Uint8Array;
};

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function privateKeyToTronAddress(privateKey: Uint8Array): string {
  if (privateKey.length !== 32) throw new Error("Invalid private key length.");

  const publicKey = secp256k1.getPublicKey(privateKey, false).slice(1);
  const hash = keccak_256(publicKey);
  const payload = new Uint8Array(21);
  payload[0] = TRON_ADDRESS_PREFIX;
  payload.set(hash.slice(-20), 1);

  const firstHash = sha256(payload);
  const checksum = sha256(firstHash).slice(0, 4);
  const addressBytes = new Uint8Array(25);
  addressBytes.set(payload);
  addressBytes.set(checksum, 21);

  return base58.encode(addressBytes);
}

export function isValidTronAddress(address: string): boolean {
  try {
    const decoded = base58.decode(address);
    if (decoded.length !== 25 || decoded[0] !== TRON_ADDRESS_PREFIX) return false;
    const payload = decoded.slice(0, 21);
    const checksum = sha256(sha256(payload)).slice(0, 4);
    return checksum.every((byte, index) => byte === decoded[21 + index]);
  } catch {
    return false;
  }
}

export async function createTronWallet(): Promise<GeneratedWallet> {
  const mnemonic = generateMnemonic(wordlist, 128);
  const wallet = await deriveTronWallet(mnemonic);
  return { mnemonic, ...wallet };
}

export async function deriveTronWallet(mnemonicInput: string): Promise<Omit<GeneratedWallet, "mnemonic">> {
  const mnemonic = mnemonicInput.trim().toLowerCase().replace(/\s+/g, " ");
  if (!validateMnemonic(mnemonic, wordlist)) {
    throw new Error("Recovery phrase is not a valid BIP39 English phrase.");
  }

  const seed = await mnemonicToSeed(mnemonic);
  try {
    const root = HDKey.fromMasterSeed(seed);
    const child = root.derive(TRON_DERIVATION_PATH);
    if (!child.privateKey) throw new Error("Could not derive wallet key.");
    const privateKey = new Uint8Array(child.privateKey);
    return { privateKey, address: privateKeyToTronAddress(privateKey) };
  } finally {
    seed.fill(0);
  }
}

export function privateKeyFingerprint(privateKey: Uint8Array): string {
  return toHex(sha256(privateKey)).slice(0, 12);
}
