"use client";

import { useState } from "react";
import Link from "next/link";
import {
  createTronWallet,
  deriveTronWallet,
  encryptPrivateKey,
  saveEncryptedWallet
} from "@/src/lib/wallet";

type Mode = "start" | "backup" | "password" | "complete";

export default function WalletClient() {
  const [mode, setMode] = useState<Mode>("start");
  const [mnemonic, setMnemonic] = useState("");
  const [importPhrase, setImportPhrase] = useState("");
  const [privateKey, setPrivateKey] = useState<Uint8Array | null>(null);
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [backupConfirmed, setBackupConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function beginCreate() {
    setBusy(true);
    setError("");
    try {
      const wallet = await createTronWallet();
      setMnemonic(wallet.mnemonic);
      setPrivateKey(wallet.privateKey);
      setAddress(wallet.address);
      setBackupConfirmed(false);
      setMode("backup");
    } catch {
      setError("Wallet creation failed. Please try again in a secure browser.");
    } finally {
      setBusy(false);
    }
  }

  async function beginImport() {
    setBusy(true);
    setError("");
    try {
      const wallet = await deriveTronWallet(importPhrase);
      setPrivateKey(wallet.privateKey);
      setAddress(wallet.address);
      setMnemonic("");
      setMode("password");
    } catch {
      setError("That recovery phrase is not valid. Check all 12 words and their order.");
    } finally {
      setBusy(false);
    }
  }

  async function finishSetup() {
    if (!privateKey) {
      setError("Wallet session expired. Start again.");
      setMode("start");
      return;
    }
    if (password.length < 12) {
      setError("Use at least 12 characters for your wallet password.");
      return;
    }
    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      const encrypted = await encryptPrivateKey(privateKey, password);
      saveEncryptedWallet(address, encrypted);
      privateKey.fill(0);
      setPrivateKey(null);
      setMnemonic("");
      setImportPhrase("");
      setPassword("");
      setConfirmPassword("");
      setMode("complete");
    } catch {
      setError("Could not save the encrypted wallet on this device. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function cancelSetup() {
    privateKey?.fill(0);
    setPrivateKey(null);
    setMnemonic("");
    setImportPhrase("");
    setPassword("");
    setConfirmPassword("");
    setMode("start");
    setError("");
  }

  return (
    <main className="wallet-shell">
      <nav className="wallet-nav">
        <Link className="brand" href="/"><span className="brand-lockup"><img className="brand-symbol" src="/goldie-symbol.svg" alt="" /><span className="brand-name"><img className="brand-wordmark" src="/goldie-wordmark.svg" alt="GOLDIE" /><i>WALLET</i></span></span></Link>
        <span className="nav-note">TRON · TESTNET FOUNDATION</span>
      </nav>

      <section className="wallet-panel">
        <div className="wallet-kicker">SECURE WALLET SETUP / 01</div>
        {mode === "start" && (
          <>
            <h1 className="wallet-title">Your keys.<br/><em>Your responsibility.</em></h1>
            <p className="wallet-copy">Create a new wallet or import an existing recovery phrase. Your recovery phrase and private key are processed in this browser and are not sent to a GOLDIE server.</p>
            <div className="wallet-warning"><strong>Important</strong><span>Use a private device you control. Never share your recovery phrase with anyone, including GOLDIE support.</span></div>
            <div className="wallet-actions">
              <button className="wallet-button wallet-primary" onClick={beginCreate} disabled={busy}>{busy ? "Creating..." : "Create new wallet"}</button>
              <button className="wallet-button wallet-secondary" onClick={() => { setError(""); setMode("password"); }} disabled={busy}>Import existing wallet</button>
            </div>
          </>
        )}

        {mode === "backup" && (
          <>
            <h1 className="wallet-title">Save your<br/><em>recovery phrase.</em></h1>
            <p className="wallet-copy">Write these 12 words down in order and store them offline somewhere private. Anyone with this phrase can control your wallet.</p>
            <div className="phrase-grid">
              {mnemonic.split(" ").map((word, index) => <div className="phrase-word" key={index}><small>{String(index + 1).padStart(2, "0")}</small><span>{word}</span></div>)}
            </div>
            <div className="wallet-warning"><strong>Never</strong><span>Do not screenshot, email, message, or store this phrase in cloud notes. GOLDIE cannot recover it for you.</span></div>
            <label className="wallet-check"><input type="checkbox" checked={backupConfirmed} onChange={(event) => setBackupConfirmed(event.target.checked)}/><span>I have written down my 12 words and understand that losing them may mean losing access to my funds.</span></label>
            <div className="wallet-actions">
              <button className="wallet-button wallet-primary" disabled={!backupConfirmed} onClick={() => setMode("password")}>Continue to password</button>
              <button className="wallet-button wallet-secondary" onClick={cancelSetup}>Cancel</button>
            </div>
          </>
        )}

        {mode === "password" && (
          <>
            <h1 className="wallet-title">{privateKey ? "Protect your wallet." : "Import your wallet."}</h1>
            {!privateKey && <p className="wallet-copy">Enter your 12-word BIP39 English recovery phrase. It is used locally in this browser to derive your TRON address.</p>}
            {!privateKey && <label className="wallet-field"><span>12-WORD RECOVERY PHRASE</span><textarea value={importPhrase} onChange={(event) => setImportPhrase(event.target.value)} placeholder="word one word two word three ..." rows={4} autoComplete="off" spellCheck={false}/></label>}
            <p className="wallet-copy">Create a password of at least 12 characters. It encrypts your wallet key on this device.</p>
            <label className="wallet-field"><span>WALLET PASSWORD</span><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" placeholder="At least 12 characters"/></label>
            <label className="wallet-field"><span>CONFIRM PASSWORD</span><input type="password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} autoComplete="new-password" placeholder="Repeat your password"/></label>
            <div className="wallet-actions">
              <button className="wallet-button wallet-primary" disabled={busy} onClick={privateKey ? finishSetup : async () => { await beginImport(); }}>{busy ? "Securing..." : privateKey ? "Encrypt and save wallet" : "Import and continue"}</button>
              <button className="wallet-button wallet-secondary" onClick={cancelSetup}>Cancel</button>
            </div>
          </>
        )}

        {mode === "complete" && (
          <>
            <div className="wallet-success-mark">✓</div>
            <h1 className="wallet-title">Wallet secured.</h1>
            <p className="wallet-copy">Your encrypted wallet record has been saved in this browser. Your recovery phrase was not saved.</p>
            <div className="wallet-address"><small>TRON ADDRESS · TESTNET DEVELOPMENT</small><code>{address}</code></div>
            <div className="wallet-warning"><strong>Prototype status</strong><span>This is a wallet foundation only. It is not connected to TRON Shasta yet. Do not send real USDT or other funds to this address.</span></div>
            <Link className="wallet-button wallet-primary wallet-link" href="/wallet/testnet">Open Shasta testnet</Link>
          </>
        )}

        {error && <p className="wallet-error" role="alert">{error}</p>}
        <p className="wallet-footnote">GOLDIE WALLET · SELF-CUSTODY PROTOTYPE · NO MAINNET TRANSFERS</p>
      </section>
    </main>
  );
}
