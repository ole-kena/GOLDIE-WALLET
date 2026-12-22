import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GOLDIE WALLET — Your crypto. Your control.",
  description: "A secure, self-custody USDT wallet by GOLDIE."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
