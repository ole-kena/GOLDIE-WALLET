"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getShastaAccount, sunToTrx } from "@/src/lib/wallet/shasta";
import { loadEncryptedWallet } from "@/src/lib/wallet";
import TokenPanel from "./token-panel";

export default function TestnetClient() {
  const [address, setAddress] = useState("");
  const [balance, setBalance] = useState<string | null>(null);
  const [accountExists, setAccountExists] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const wallet = loadEncryptedWallet();
    if (wallet?.address) setAddress(wallet.address);
  }, []);

  async function checkBalance() {
    if (!address) {
      setError("Create or import a wallet first on this browser.");
      return;
    }
    setBusy(true);
    setError("");
    setBalance(null);
    try {
      const account = await getShastaAccount(address.trim());
      setAccountExists(account.exists);
      setBalance(sunToTrx(account.balanceSun));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not reach TRON Shasta.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="testnet-shell">
      <nav className="wallet-nav">
        <Link className="brand" href="/"><span className="brand-lockup"><img className="brand-symbol" src="/goldie-symbol.svg" alt="" /><span className="brand-name"><img className="brand-wordmark" src="/goldie-wordmark.svg" alt="GOLDIE" /><i>WALLET</i></span></span></Link>
        <span className="nav-note">SHASTA · READ ONLY</span>
      </nav>
      <section className="testnet-panel">
        <div className="wallet-kicker">MILESTONE 03 / NETWORK CONNECTION</div>
        <h1 className="wallet-title">The test network.<br/><em>Connected carefully.</em></h1>
        <p className="wallet-copy">Check the public TRON Shasta testnet account balance. This screen only reads public blockchain data. It cannot sign or send transactions.</p>
        <div className="testnet-network">
          <span className="network-indicator" />
          <div><strong>TRON SHASTA</strong><small>TEST NETWORK · NOT MAINNET</small></div>
        </div>
        <label className="wallet-field">
          <span>YOUR TRON ADDRESS</span>
          <input value={address} onChange={(event) => setAddress(event.target.value)} placeholder="T..." autoComplete="off" spellCheck={false}/>
        </label>
        <button className="wallet-button wallet-primary testnet-button" onClick={checkBalance} disabled={busy || !address}>{busy ? "Checking Shasta..." : "Check testnet balance"}</button>
        {error && <p className="wallet-error" role="alert">{error}</p>}
        {balance !== null && (
          <div className="testnet-result">
            <small>PUBLIC ACCOUNT BALANCE</small>
            <strong>{balance} <i>TRX</i></strong>
            <p>{accountExists ? "Account data found on Shasta." : "No account data found yet. This address may need testnet funds before it appears."}</p>
          </div>
        )}
        {address && <TokenPanel walletAddress={address.trim()} />}
        <div className="wallet-warning"><strong>Safety</strong><span>Shasta is a test network. Test tokens have no real-world value. Do not send real USDT or mainnet assets here. This milestone does not enable transfers.</span></div>
        <Link className="testnet-back" href="/wallet">← Wallet setup</Link>
      </section>
    </main>
  );
}
