import assert from "node:assert/strict";
import test from "node:test";
import { deriveTronWallet, isValidTronAddress, privateKeyToTronAddress } from "./tron";
import { decryptPrivateKey, encryptPrivateKey } from "./secure-storage";

const TEST_MNEMONIC = "abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon abandon about";

test("derives a deterministic, checksummed TRON address from a BIP39 phrase", async () => {
  const first = await deriveTronWallet(TEST_MNEMONIC);
  const second = await deriveTronWallet(TEST_MNEMONIC);

  assert.equal(first.address, second.address);
  assert.equal(first.privateKey.length, 32);
  assert.equal(isValidTronAddress(first.address), true);
  assert.equal(privateKeyToTronAddress(first.privateKey), first.address);
  assert.equal(isValidTronAddress("not-a-tron-address"), false);

  first.privateKey.fill(0);
  second.privateKey.fill(0);
});

test("rejects an invalid recovery phrase", async () => {
  await assert.rejects(() => deriveTronWallet("this is not a valid recovery phrase"));
});

test("encrypts and decrypts a private key, and rejects a wrong password", async () => {
  const wallet = await deriveTronWallet(TEST_MNEMONIC);
  const password = "correct horse battery staple";
  const encrypted = await encryptPrivateKey(wallet.privateKey, password);
  const restored = await decryptPrivateKey(encrypted, password);

  assert.deepEqual(restored, wallet.privateKey);
  await assert.rejects(() => decryptPrivateKey(encrypted, "wrong password"));

  wallet.privateKey.fill(0);
  restored.fill(0);
});

test("requires a strong local encryption password", async () => {
  const wallet = await deriveTronWallet(TEST_MNEMONIC);
  await assert.rejects(() => encryptPrivateKey(wallet.privateKey, "short"));
  wallet.privateKey.fill(0);
});
