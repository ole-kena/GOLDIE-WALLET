# GOLDIE WALLET

**Your crypto. Your control.**

A web-based, native self-custody USDT wallet. Initial network target: TRON (TRC20).

## Product decisions

- Product: USDT wallet
- Platform: responsive web application
- Custody: native self-custody; users control their own keys
- Audience: global, subject to applicable local laws
- Initial network: TRON (TRC20)
- Development network: TRON Shasta testnet

## Milestone 01 — Wallet foundation

Implemented in the browser-side wallet core:

- BIP39 12-word English recovery phrase generation and validation
- BIP44 TRON account derivation at `m/44'/195'/0'/0/0`
- TRON Base58Check address generation and validation
- AES-256-GCM encryption for a 32-byte private key
- PBKDF2-HMAC-SHA-256 password derivation (310,000 iterations)
- Local browser storage for encrypted wallet records only
- Automated tests for deterministic derivation, address checksums, encryption round-trip, wrong-password rejection, and weak-password rejection

The wallet core does not call a backend and does not transmit secrets. The browser UI does not yet expose wallet creation, import, recovery, or transfers. No real funds or mainnet transactions are enabled.

## Development

Requirements: Node.js 20.9+.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Validation:

```bash
npm test
npm run lint
npm run build
```

## Planned architecture

- Next.js + TypeScript web application
- Browser-side wallet core and local signing
- Backend limited to public blockchain data, indexing, and notifications
- PostgreSQL only for non-secret application data
- TRON Shasta testnet integration before any mainnet capability

## Security principles

- Never send private keys, seed phrases, or recovery material to the backend.
- Never log or transmit wallet secrets to analytics or customer support.
- Use established cryptographic libraries; do not invent cryptography.
- Keep recovery phrases out of persistent browser storage.
- Show the network, recipient, amount, and fees before transaction approval.
- Test recovery and transaction signing independently before enabling transfers.
- A compromised browser or malicious injected script can still steal secrets while a wallet is unlocked; encryption at rest is not a substitute for a secure application and device.
- Do not use real funds with this prototype.

## Regulatory note

A non-custodial wallet can still trigger legal obligations depending on its features and operating jurisdictions. Obtain jurisdiction-specific legal and compliance review before public release.
