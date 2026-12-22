"use client";

import { useState } from "react";
import { getShastaTokenBalance, type ShastaTokenBalance } from "@/src/lib/wallet/shasta-token";
import { buildTrc20TransferPreview, type Trc20TransferPreview } from "@/src/lib/wallet/transfer-preview";
import { estimateShastaTrc20Transfer, type ShastaEnergyEstimate } from "@/src/lib/wallet/shasta-transfer-estimate";

type Props = { walletAddress: string };

export default function TokenPanel({ walletAddress }: Props) {
  const [contract, setContract] = useState("");
  const [result, setResult] = useState<ShastaTokenBalance | null>(null);
  const [recipient, setRecipient] = useState("");
  const [amount, setAmount] = useState("");
  const [preview, setPreview] = useState<Trc20TransferPreview | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [previewError, setPreviewError] = useState("");
  const [estimate, setEstimate] = useState<ShastaEnergyEstimate | null>(null);
  const [estimating, setEstimating] = useState(false);

  async function checkToken() {
    setBusy(true); setError(""); setResult(null); setPreview(null); setEstimate(null);
    try { setResult(await getShastaTokenBalance(walletAddress, contract.trim())); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "Could not read this test token."); }
    finally { setBusy(false); }
  }

  function preparePreview() {
    setPreviewError(""); setPreview(null); setEstimate(null);
    try {
      if (!result) throw new Error("Read a test token contract first.");
      setPreview(buildTrc20TransferPreview({
        tokenContract: result.contractAddress, tokenSymbol: result.symbol, decimals: result.decimals,
        recipient: recipient.trim(), amount
      }));
    } catch (cause) {
      setPreviewError(cause instanceof Error ? cause.message : "Could not prepare this transfer preview.");
    }
  }

  async function estimateTransfer() {
    if (!preview) return;
    setEstimating(true); setPreviewError(""); setEstimate(null);
    try {
      setEstimate(await estimateShastaTrc20Transfer({
        ownerAddress: walletAddress, tokenContract: preview.tokenContract,
        recipient: preview.recipient, rawAmount: preview.rawAmount
      }));
    } catch (cause) {
      setPreviewError(cause instanceof Error ? cause.message : "Could not estimate this transfer.");
    } finally { setEstimating(false); }
  }

  return (
    <section className="token-panel">
      <div className="wallet-kicker">TRC20 / TEST TOKEN</div>
      <h2>Token balance</h2>
      <p className="wallet-copy">Enter a TRC20 contract address deployed on Shasta. We read its public symbol, decimals and balance. A matching symbol does not prove that a token is official USDT.</p>
      <label className="wallet-field">
        <span>TEST TOKEN CONTRACT ADDRESS</span>
        <input value={contract} onChange={(event) => { setContract(event.target.value); setResult(null); setPreview(null); setEstimate(null); }} placeholder="T..." autoComplete="off" spellCheck={false}/>
      </label>
      <button className="wallet-button wallet-primary testnet-button" onClick={checkToken} disabled={busy || !walletAddress || !contract.trim()}>{busy ? "Reading contract..." : "Read test token balance"}</button>
      {error && <p className="wallet-error" role="alert">{error}</p>}
      {result && <div className="testnet-result">
        <small>CONTRACT-REPORTED TOKEN BALANCE</small>
        <strong>{result.formattedBalance} <i>{result.symbol}</i></strong>
        <p>Decimals: {result.decimals}. Contract: <span className="token-address">{result.contractAddress}</span></p>
      </div>}
      {result && <div className="transfer-preview-form">
        <div className="wallet-kicker">MILESTONE 05 / PREVIEW ONLY</div>
        <h2>Prepare a transfer</h2>
        <p className="wallet-copy">This creates a local preview of a TRC20 transfer. It does not request your password, sign, or send anything.</p>
        <label className="wallet-field">
          <span>RECIPIENT TRON ADDRESS</span>
          <input value={recipient} onChange={(event) => { setRecipient(event.target.value); setPreview(null); setEstimate(null); }} placeholder="T..." autoComplete="off" spellCheck={false}/>
        </label>
        <label className="wallet-field">
          <span>AMOUNT ({result.symbol} · UP TO {result.decimals} DECIMALS)</span>
          <input inputMode="decimal" value={amount} onChange={(event) => { setAmount(event.target.value); setPreview(null); setEstimate(null); }} placeholder="0.00" autoComplete="off"/>
        </label>
        <button className="wallet-button wallet-primary testnet-button" onClick={preparePreview} disabled={!recipient.trim() || !amount.trim()}>Preview transfer</button>
        {previewError && <p className="wallet-error" role="alert">{previewError}</p>}
        {preview && <div className="transfer-preview-result" aria-live="polite">
          <small>LOCAL TRANSACTION PREVIEW</small>
          <strong>{preview.displayAmount} <i>{preview.tokenSymbol}</i></strong>
          <p><b>Network</b><span>{preview.network}</span></p>
          <p><b>Recipient</b><span className="token-address">{preview.recipient}</span></p>
          <p><b>Token contract</b><span className="token-address">{preview.tokenContract}</span></p>
          <p><b>Exact base units</b><span>{preview.rawAmount}</span></p>
          <p><b>TRC20 method</b><span>transfer(address,uint256)</span></p>
          <button className="wallet-button wallet-primary testnet-button" onClick={estimateTransfer} disabled={estimating}>{estimating ? "Estimating energy..." : "Estimate testnet energy"}</button>
          {estimate && <div className="testnet-result"><small>SHASTA ENERGY ESTIMATE</small><strong>{estimate.energyRequired.toLocaleString()} <i>ENERGY</i></strong><p>Simulation: {estimate.source === "estimateenergy" ? "EstimateEnergy endpoint" : "Constant-call fallback"}</p><p>{estimate.resultMessage}</p></div>}
          <div className="wallet-warning"><strong>Not sent</strong><span>This is only a preview and optional energy estimate. No transaction has been signed or broadcast. Actual resource availability and fees may differ. Verify the token contract and recipient independently before any future transfer.</span></div>
        </div>}
      </div>}
      <div className="wallet-warning"><strong>Unverified token</strong><span>This tool does not verify token identity. Anyone can deploy a token that reports the name or symbol “USDT”. Do not treat this balance as real USDT or send funds.</span></div>
    </section>
  );
}
