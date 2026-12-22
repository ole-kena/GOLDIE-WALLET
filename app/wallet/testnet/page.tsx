import "./testnet.css";
import TestnetClient from "./testnet-client";

export const metadata = {
  title: "TRON Shasta — GOLDIE WALLET",
  description: "Read-only TRON Shasta testnet account status."
};

export default function TestnetPage() {
  return <TestnetClient />;
}
