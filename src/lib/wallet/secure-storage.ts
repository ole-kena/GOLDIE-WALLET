const STORAGE_KEY = "goldie.wallet.encrypted.v1";
const PBKDF2_ITERATIONS = 310_000;
const encoder = new TextEncoder();

export type EncryptedSecret = {
  version: 1;
  algorithm: "AES-GCM";
  kdf: "PBKDF2-SHA-256";
  iterations: number;
  salt: string;
  iv: string;
  ciphertext: string;
};

export type StoredWallet = {
  version: 1;
  address: string;
  encryptedSecret: EncryptedSecret;
};

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function base64ToBytes(value: string): Uint8Array {
  const binary = atob(value);
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

async function deriveEncryptionKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const passwordBytes = new Uint8Array(encoder.encode(password));
  const saltBytes = new Uint8Array(salt);
  const material = await crypto.subtle.importKey("raw", passwordBytes.buffer, "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt: saltBytes.buffer, iterations: PBKDF2_ITERATIONS },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

export async function encryptPrivateKey(privateKey: Uint8Array, password: string): Promise<EncryptedSecret> {
  if (privateKey.length !== 32) throw new Error("Invalid private key length.");
  if (password.length < 12) throw new Error("Use a password with at least 12 characters.");

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveEncryptionKey(password, salt);
  const plaintext = new Uint8Array(privateKey);
  const ivBytes = new Uint8Array(iv);
  const ciphertext = await crypto.subtle.encrypt({ name: "AES-GCM", iv: ivBytes.buffer }, key, plaintext.buffer);

  return {
    version: 1,
    algorithm: "AES-GCM",
    kdf: "PBKDF2-SHA-256",
    iterations: PBKDF2_ITERATIONS,
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(ciphertext))
  };
}

export async function decryptPrivateKey(encrypted: EncryptedSecret, password: string): Promise<Uint8Array> {
  if (encrypted.version !== 1 || encrypted.algorithm !== "AES-GCM" || encrypted.kdf !== "PBKDF2-SHA-256") {
    throw new Error("Unsupported encrypted wallet format.");
  }
  if (encrypted.iterations !== PBKDF2_ITERATIONS) throw new Error("Unsupported key-derivation settings.");

  const salt = base64ToBytes(encrypted.salt);
  const iv = base64ToBytes(encrypted.iv);
  if (salt.length !== 16 || iv.length !== 12) throw new Error("Invalid encrypted wallet data.");

  const key = await deriveEncryptionKey(password, salt);
  const ivBytes = new Uint8Array(iv);
  const ciphertextBytes = new Uint8Array(base64ToBytes(encrypted.ciphertext));
  const plaintext = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: ivBytes.buffer },
    key,
    ciphertextBytes.buffer
  );
  const privateKey = new Uint8Array(plaintext);
  if (privateKey.length !== 32) {
    privateKey.fill(0);
    throw new Error("Invalid decrypted wallet key.");
  }
  return privateKey;
}

export function saveEncryptedWallet(address: string, encryptedSecret: EncryptedSecret): void {
  if (typeof window === "undefined") throw new Error("Wallet storage is only available in the browser.");
  const record: StoredWallet = { version: 1, address, encryptedSecret };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
}

export function loadEncryptedWallet(): StoredWallet | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;

  try {
    const record = JSON.parse(raw) as StoredWallet;
    if (
      record.version !== 1 ||
      typeof record.address !== "string" ||
      !record.encryptedSecret ||
      record.encryptedSecret.version !== 1
    ) return null;
    return record;
  } catch {
    return null;
  }
}

export function deleteEncryptedWallet(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
}
