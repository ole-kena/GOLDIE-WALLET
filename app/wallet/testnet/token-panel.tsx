"use client";

import { useState } from "react";
import { getShastaTokenBalance, type ShastaTokenBalance } from "@/src/lib/wallet/shasta-token";

type Props = { walletAddress: string };

export default function TokenPanel({ walletAddress }: Props) {
  const [contract, setContract] = useState("");
  const [result, setResult] = useState<ShastaTokenBalance | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function checkToken() {
    setBusy(true);
    setError("");
    setResult(null);
    try {
      setResult(await getShastaTokenBalance(walletAddress, contract.trim()));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not read this test token.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="token-panel">
      <div className="wallet-kicker">TRC20 / TEST TOKEN</div>
      <h2>Token balance</h2>
      <p className="wallet-copy">Enter a TRC20 contract address deployed on Shasta. We read its public symbol, decimals and balance. A matching symbol does not prove that a token is official USDT.</p>
      <label className="wallet-field">
        <span>TEST TOKEN CONTRACT ADDRESS</span>
        <input value={contract} onChange={(event) => setContract(event.target.value)} placeholder="T..." autoComplete="off" spellCheck={false}/>
      </label>
      <button className="wallet-button wallet-primary testnet-button" onClick={checkToken} disabled={busy || !walletAddress || !contract.trim()}>{busy ? "Reading contract..." : "Read test token balance"}</button>
      {error && <p className="wallet-error" role="alert">{error}</p>}
      {result && <div className="testnet-result">
        <small>CONTRACT-REPORTED TOKEN BALANCE</small>
        <strong>{result.formattedBalance} <i>{result.symbol}</i></strong>
        <p>Decimals: {result.decimals}. Contract: <span className="token-address">{result.contractAddress}</span></p>
      </div>}
      <div className="wallet-warning"><strong>Unverified token</strong><span>This tool does not verify token identity. Anyone can deploy a token that reports the name or symbol “USDT”. Do not treat this balance as real USDT or send funds.</span></div>
    </section>
  );
}
