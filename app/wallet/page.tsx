import "./wallet.css";
import WalletClient from "./wallet-client";

export const metadata = {
  title: "Create wallet — GOLDIE WALLET",
  description: "Create or import a self-custody TRON wallet."
};

export default function WalletPage() {
  return <WalletClient />;
}
