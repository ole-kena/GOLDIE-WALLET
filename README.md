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

## Implemented foundation

- BIP39 12-word English recovery phrase generation and validation
- BIP44 TRON account derivation at `m/44'/195'/0'/0/0`
- TRON Base58Check address generation and validation
- AES-256-GCM encryption for a 32-byte private key
- PBKDF2-HMAC-SHA-256 password derivation (310,000 iterations)
- Local browser storage for encrypted wallet records only
- Browser UI for creating or importing a wallet, backing up a recovery phrase, setting a password, and displaying the public TRON address
- Read-only Shasta TRX and TRC20 token balance tools
- Local TRC20 transfer preview and Shasta energy simulation; no signing or broadcast
- Automated tests for wallet derivation, address checksums, encryption, exact token amount parsing, transfer preview, and energy simulation

Wallet key generation, derivation, and encryption are performed in the browser. The app does not send the recovery phrase or private key to a GOLDIE backend. Only encrypted wallet data is saved in this browser's local storage. The recovery phrase is shown once during creation and is not saved by the app.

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

## Security principles and prototype warning

- Never send private keys, seed phrases, or recovery material to the backend or to support.
- Never log or transmit wallet secrets to analytics or customer support.
- Use established cryptographic libraries; do not invent cryptography.
- Keep recovery phrases out of persistent browser storage.
- Show the network, recipient, amount, and fees before transaction approval.
- Test recovery and transaction signing independently before enabling transfers.
- A compromised browser, device, deployment pipeline, or malicious injected script can steal secrets while a wallet is unlocked. Encryption at rest does not protect against a compromised application or device.
- This prototype has not undergone an independent security audit. Do not use real funds or mainnet.
- Testnet token symbols do not prove token identity. Verify token contracts independently.

## Regulatory note

A non-custodial wallet can still trigger legal obligations depending on its features and operating jurisdictions. Obtain jurisdiction-specific legal and compliance review before public release.
